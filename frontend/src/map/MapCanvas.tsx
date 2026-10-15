import { memo, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import type { FeatureCollection } from 'geojson';
import type { CensusCutMeta, CensusUnitProperties } from '../domain/census';
import type { HistoricalEvent, HistoricalLayer, HistoricalPeriod } from '../domain/types';
import { CATEGORY_VISUALS, DATA_STATUS_LABEL } from '../domain/visualContract';
import { useElementSize, type PageLayout } from '../state/hooks';
import { CategoryGlyph } from '../components/CategoryGlyph';
import { patternId } from '../components/SvgDefs';
import { polylinesToPath, provincialLines } from './provinces';
import {
  MAJOR_MERIDIANS,
  MAJOR_PARALLELS,
  fitTransform,
  fmtLat,
  fmtLon,
  graticulePaths,
  makePath,
  makeProjection,
  mapPadding,
  unionBounds,
  type Bounds,
  type Padding,
} from './projection';

export interface RenderedLayer {
  layer: HistoricalLayer;
  fc: FeatureCollection;
}

export interface FocusRequest {
  /** Id de la unidad a encuadrar; `null` = ver todo el conjunto cargado. */
  id: string | null;
  nonce: number;
}

export interface MapCanvasProps {
  period: HistoricalPeriod;
  visibleLayers: HistoricalLayer[];
  renderedLayers: RenderedLayer[];
  loadingLayers: HistoricalLayer[];
  layerProblems: Array<{ layer: HistoricalLayer; message: string }>;
  onRetry: (layerId: string) => void;
  census: Record<string, CensusCutMeta>;
  events: HistoricalEvent[];
  eventsTotal: number;
  selectedEventId: string | null;
  onSelectEvent: (id: string | null) => void;
  selectedUnitId: string | null;
  onSelectUnit: (id: string | null) => void;
  onShowUnit: () => void;
  focusRequest: FocusRequest | null;
  description: string;
  reducedMotion?: boolean;
  /** Márgenes del encuadre (la composición reserva espacio a título, recorrido y regla temporal). */
  padding?: Padding;
  layout?: PageLayout;
  /** Franja derecha tapada por el cajón de detalle (px); el mapa se desplaza para que lo visible quede a la vista. */
  insetRight?: number;
  /** Abre las advertencias del corte en el panel de detalle. */
  onShowWarnings?: () => void;
}

const SEA_LABELS = [
  { text: 'Océano Pacífico', at: [-79.5, -40] as [number, number], rot: -82 },
  { text: 'Océano Atlántico Sur', at: [-48.5, -42] as [number, number], rot: 82 },
];

const PRECISION_RADIUS: Record<string, number> = { exact: 0, locality: 9, approximate: 16, region: 26 };

interface ShapeSet {
  layer: HistoricalLayer;
  items: Array<{ id: string; d: string; props: CensusUnitProperties | null }>;
}

const isCensus = (l: HistoricalLayer) => l.category === 'census_division_reconstruction';

export function MapCanvas(props: MapCanvasProps) {
  const {
    period, visibleLayers, renderedLayers, loadingLayers, layerProblems, onRetry, census, events, eventsTotal,
    selectedEventId, onSelectEvent, selectedUnitId, onSelectUnit, onShowUnit, focusRequest, description,
    reducedMotion = false, padding, layout = 'stacked', onShowWarnings, insetRight = 0,
  } = props;
  const [wrapRef, { width, height }] = useElementSize<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const tRef = useRef<ZoomTransform>(zoomIdentity);
  tRef.current = t;
  const [hoverId, setHoverId] = useState<string | null>(null);
  const coordRef = useRef<HTMLParagraphElement>(null);

  const projection = useMemo(() => makeProjection(width, height, padding ?? mapPadding(width, height)), [width, height, padding]);
  const pathGen = useMemo(() => makePath(projection), [projection]);
  const grat = useMemo(() => graticulePaths(projection), [projection]);

  /* Trazados: se calculan una sola vez por (geometría, proyección); el zoom no los recalcula. */
  const shapes: ShapeSet[] = useMemo(
    () =>
      renderedLayers.map(({ layer, fc }) => ({
        layer,
        items: fc.features.map((f) => ({
          id: String(f.properties?.id ?? ''),
          d: pathGen(f) ?? '',
          props: isCensus(layer) ? (f.properties as CensusUnitProperties) : null,
        })),
      })),
    [renderedLayers, pathGen],
  );
  /* Límites provinciales ACTUALES (de referencia) de cada corte: lados compartidos por unidades de provincias actuales distintas. */
  const provincePath = useMemo(
    () =>
      renderedLayers
        .filter(({ layer }) => isCensus(layer))
        .map(({ layer, fc }) => ({ id: layer.id, d: polylinesToPath(provincialLines(fc.features), (p) => projection(p) as [number, number] | null) })),
    [renderedLayers, projection],
  );
  const unitById = useMemo(() => {
    const m = new Map<string, ShapeSet['items'][number]>();
    for (const s of shapes) for (const i of s.items) m.set(i.id, i);
    return m;
  }, [shapes]);

  /* Fundido entre cortes: el corte anterior se desvanece mientras entra el nuevo. NO se interpola nada:
     son dos fotografías distintas que se superponen unos instantes. */
  const [leaving, setLeaving] = useState<ShapeSet[] | null>(null);
  const shownRef = useRef<{ key: string; sets: ShapeSet[] }>({ key: '', sets: [] });
  useEffect(() => {
    const key = shapes.map((x) => x.layer.id).join('|');
    const prev = shownRef.current;
    if (key === prev.key) {
      shownRef.current = { key, sets: shapes };
      return;
    }
    shownRef.current = { key, sets: shapes };
    if (reducedMotion || prev.sets.length === 0) {
      setLeaving(null);
      return;
    }
    setLeaving(prev.sets);
  }, [shapes, reducedMotion]);

  const boundsOf = (id: string): Bounds | null => {
    for (const { fc } of renderedLayers) {
      const f = fc.features.find((x) => x.properties?.id === id);
      if (f) return pathGen.bounds(f) as Bounds;
    }
    return null;
  };

  /* Unidades fuera del encuadre inicial: se anuncian, no se ocultan en silencio. */
  const outside = useMemo(() => {
    const out: string[] = [];
    for (const { layer, fc } of renderedLayers) {
      if (!isCensus(layer)) continue;
      for (const f of fc.features) {
        const p = f.properties as CensusUnitProperties;
        if (p.marco !== 'insular_o_antartico') continue;
        const [[x0, y0], [x1, y1]] = pathGen.bounds(f);
        if (x0 < 0 || y0 < 0 || x1 > width || y1 > height) out.push(p.nombre);
      }
    }
    return [...new Set(out)];
  }, [renderedLayers, pathGen, width, height]);

  /* Zoom y desplazamiento */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const behavior = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.12, 60])
      .extent([[0, 0], [width, height]])
      // La rueda solo acerca con Ctrl/⌘ (o el pellizco del trackpad): sin eso la página se desplaza con normalidad.
      .filter((e: Event) => {
        const ev = e as WheelEvent & MouseEvent;
        return ev.type === 'wheel' ? ev.ctrlKey || ev.metaKey : !ev.ctrlKey && !ev.button;
      })
      .translateExtent([[-width * 6, -height * 6], [width * 7, height * 7]])
      .on('zoom', (e) => setT(e.transform));
    zoomRef.current = behavior;
    select(svg).call(behavior);
    return () => {
      select(svg).on('.zoom', null);
    };
  }, [width, height]);

  const apply = (k: number, x: number, y: number): void => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.transform, zoomIdentity.translate(x, y).scale(k));
  };
  const zoomBy = (k: number): void => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.scaleBy, k);
  };
  const panBy = (dx: number, dy: number): void => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.translateBy, dx / t.k, dy / t.k);
  };
  const reset = () => apply(1, -insetRight / 2, 0);

  /* Al abrir o cerrar el cajón, la cámara se desliza para que el mapa siga centrado en la zona libre. */
  const prevInset = useRef(insetRight);
  const shiftFrame = useRef(0);
  useEffect(() => {
    const dx = (insetRight - prevInset.current) / 2;
    prevInset.current = insetRight;
    if (dx === 0 || !svgRef.current || !zoomRef.current) return;
    const sel = select(svgRef.current);
    const behavior = zoomRef.current;
    const move = (px: number) => sel.call(behavior.translateBy, -px / tRef.current.k, 0);
    cancelAnimationFrame(shiftFrame.current);
    if (reducedMotion) {
      move(dx);
      return;
    }
    const t0 = performance.now();
    let done = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 380);
      const eased = 1 - (1 - p) ** 3;
      move(dx * (eased - done));
      done = eased;
      if (p < 1) shiftFrame.current = requestAnimationFrame(step);
    };
    shiftFrame.current = requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insetRight]);
  useEffect(() => () => cancelAnimationFrame(shiftFrame.current), []);
  const region = { left: layout === 'overlay' ? (padding?.left ?? 0) - 24 : 0, right: insetRight };
  const viewAll = () => {
    const b = unionBounds(
      renderedLayers.flatMap(({ layer, fc }) =>
        layer.role === 'contemporary_reference' ? [] : fc.features.map((f) => pathGen.bounds(f) as Bounds),
      ),
    );
    if (!b) return reset();
    const f = fitTransform(b, width, height, 0.9, 60, region);
    apply(f.k, f.x, f.y);
  };

  /* Encuadrar la unidad elegida en la lista (o «ver todo») */
  const lastNonce = useRef(0);
  useEffect(() => {
    if (!focusRequest || focusRequest.nonce === lastNonce.current) return;
    lastNonce.current = focusRequest.nonce;
    if (focusRequest.id === null) {
      viewAll();
      return;
    }
    const b = boundsOf(focusRequest.id);
    if (!b) return;
    const f = fitTransform(b, width, height, 0.5, 60, region);
    apply(f.k, f.x, f.y);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 60;
    const handled = ({
      ArrowLeft: () => panBy(step, 0),
      ArrowRight: () => panBy(-step, 0),
      ArrowUp: () => panBy(0, step),
      ArrowDown: () => panBy(0, -step),
      '+': () => zoomBy(1.5),
      '=': () => zoomBy(1.5),
      '-': () => zoomBy(1 / 1.5),
      '0': reset,
      Escape: () => {
        onSelectEvent(null);
        onSelectUnit(null);
      },
    } as Record<string, () => void>)[e.key];
    if (handled) {
      e.preventDefault();
      handled();
    }
  };

  /* Selección por delegación: un solo manejador para cientos de trazados */
  const unitIdFrom = (target: EventTarget | null): string | null => {
    const el = (target as Element | null)?.closest?.('[data-unit-id]');
    return el ? el.getAttribute('data-unit-id') : null;
  };
  const onShapeClick = (e: React.MouseEvent) => {
    const id = unitIdFrom(e.target);
    if (id) onSelectUnit(id === selectedUnitId ? null : id);
  };
  const onSvgMove = (e: RPointerEvent<SVGSVGElement>) => {
    const out = coordRef.current;
    if (!out || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const ll = projection.invert?.([(e.clientX - r.left - t.x) / t.k, (e.clientY - r.top - t.y) / t.k]);
    out.textContent = ll && Number.isFinite(ll[0]) && Number.isFinite(ll[1]) ? `${Math.abs(ll[1]).toFixed(1)}° ${ll[1] < 0 ? 'S' : 'N'} · ${Math.abs(ll[0]).toFixed(1)}° ${ll[0] < 0 ? 'O' : 'E'}` : '';
  };
  const onSvgLeave = () => {
    if (coordRef.current) coordRef.current.textContent = '';
  };
  const onShapeMove = (e: RPointerEvent) => {
    if (e.pointerType === 'touch') return;
    const id = unitIdFrom(e.target);
    setHoverId((cur) => (cur === id ? cur : id));
  };

  const withData = renderedLayers.length > 0;
  const loading = !withData && loadingLayers.length > 0;
  const failed = !withData && layerProblems.length > 0;
  const selected = selectedUnitId ? unitById.get(selectedUnitId) : undefined;
  const hovered = hoverId && hoverId !== selectedUnitId ? unitById.get(hoverId) : undefined;
  const sel = selected?.props;

  const outsideNotice = outside.length > 0 && (
        <div className="map__outside" data-testid="map-outside" role="note">
          <span className="map__outside-long">
            Fuera del encuadre inicial, pero incluidas en el corte: <strong>{outside.join('; ')}</strong>.
          </span>
          <span className="map__outside-short" aria-hidden="true">
            {outside.length} {outside.length === 1 ? 'unidad' : 'unidades'} fuera del encuadre
          </span>
          <button type="button" className="link" onClick={viewAll}>Ver todo</button>
        </div>
  );

  return (
    <div className="map-frame">
    <div className="map" ref={wrapRef} data-testid="map">
      <svg
        ref={svgRef}
        className="map__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-roledescription="mapa interactivo"
        aria-label={description}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerMove={onSvgMove}
        onPointerLeave={onSvgLeave}
      >
        <rect width={width} height={height} className="map__sea" />
        <g transform={t.toString()} data-testid="map-world">
          <path d={grat.minor} className="map__grat" vectorEffect="non-scaling-stroke" />
          <path d={grat.major} className="map__grat map__grat--major" vectorEffect="non-scaling-stroke" />
          {leaving && (
            <g className="map__leaving" aria-hidden="true" data-testid="map-leaving" onAnimationEnd={() => setLeaving(null)}>
              {leaving.flatMap((s) => s.items.map((it) => <path key={`${s.layer.id}-${it.id}`} d={it.d} className="shape-ghost" vectorEffect="non-scaling-stroke" />))}
            </g>
          )}
          {shapes.map((s) => (
            <ShapeGroup key={s.layer.id} set={s} onClick={onShapeClick} onMove={onShapeMove} onLeave={() => setHoverId(null)} />
          ))}
          {provincePath.map((p) => (
            <path key={p.id} d={p.d} className="shape--prov" vectorEffect="non-scaling-stroke" data-testid="census-provinces" data-layer-ref={p.id} />
          ))}
          {selected && (
            <path d={selected.d} className="shape-selected" vectorEffect="non-scaling-stroke" data-testid="selected-shape" />
          )}
        </g>

        {/* Mares: nomenclatura geográfica fija; no es dato histórico. Se omiten en pantallas angostas. */}
        {width >= 640 && (
          <g className="map__seas" aria-hidden="true">
            {SEA_LABELS.map((l) => {
              const p = projection(l.at);
              if (!p) return null;
              const x = t.applyX(p[0]);
              const y = t.applyY(p[1]);
              return x > 20 && x < width - 20 && y > 40 && y < height - 40 ? (
                <text key={l.text} x={x} y={y} transform={`rotate(${l.rot} ${x} ${y})`} textAnchor="middle">{l.text}</text>
              ) : null;
            })}
          </g>
        )}

        {/* Rótulos de la retícula: fuera del grupo con zoom para mantener su tamaño */}
        <g className="map__labels" aria-hidden="true">
          {MAJOR_PARALLELS.map((lat) => {
            const p = projection([-76, lat]);
            if (!p) return null;
            const x = t.applyX(p[0]);
            const y = t.applyY(p[1]);
            return x > 0 && x < width - 40 && y > 24 && y < height - 24 ? (
              <text key={lat} x={Math.max(6, x)} y={y - 3}>{fmtLat(lat)}</text>
            ) : null;
          })}
          {MAJOR_MERIDIANS.map((lon) => {
            const p = projection([lon, -20]);
            if (!p) return null;
            const x = t.applyX(p[0]);
            const y = t.applyY(p[1]);
            // en escritorio la pila de avisos ocupa la esquina superior derecha: no se rotula debajo de ella
            const underStack = layout === 'overlay' && x > width - 480 && y < 150;
            return x > 24 && x < width - 24 && y > 8 && y < height - 24 && !underStack ? (
              <text key={lon} x={x + 3} y={Math.max(14, y)}>{fmtLon(lon)}</text>
            ) : null;
          })}
        </g>

        {/* Marcadores: solo acontecimientos con ubicación documentada */}
        <g className="map__events">
          {events.map((ev) => {
            if (ev.location.status !== 'documented') return null;
            const p = projection(ev.location.coordinates);
            if (!p) return null;
            const x = t.applyX(p[0]);
            const y = t.applyY(p[1]);
            const selectedEv = ev.id === selectedEventId;
            const r = PRECISION_RADIUS[ev.location.precision] ?? 0;
            return (
              <g
                key={ev.id}
                transform={`translate(${x} ${y})`}
                role="button"
                tabIndex={0}
                aria-pressed={selectedEv}
                aria-label={`${ev.title}, ${ev.actDate.label}, ${ev.location.placeName}. Ubicación ${ev.location.precision === 'exact' ? 'exacta' : 'aproximada'}.`}
                className="marker"
                data-selected={selectedEv}
                onClick={() => onSelectEvent(selectedEv ? null : ev.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onSelectEvent(selectedEv ? null : ev.id);
                  }
                }}
              >
                {r > 0 && <circle r={r} className="marker__uncertainty" />}
                <circle r={18} className="marker__hit" />
                <path d="M0 -9 9 0 0 9 -9 0Z" className="marker__shape" />
                {selectedEv && <circle r={14} className="marker__ring" />}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="map__top">
      <ul className="map__chips" aria-label="Capas visibles en el mapa">
        {renderedLayers.map(({ layer }) => (
          <li key={layer.id} className="map__chip" data-layer-chip={layer.id}>
            <CategoryGlyph category={layer.category} size={16} />
            <span>
              {census[layer.id] ? (
                <>
                  <strong>{census[layer.id]!.etiquetaCorta}</strong>
                </>
              ) : (
                <>
                  {layer.title}
                  {layer.role === 'contemporary_reference' && ' — referencia contemporánea, no es frontera histórica'}
                  {layer.uncertainty.kinds.includes('retrospective_reconstruction') && ' — reconstrucción'}
                  {layer.uncertainty.kinds.includes('nominal_not_effective') && ' — nominal'}
                </>
              )}
            </span>
          </li>
        ))}
        {provincePath.length > 0 && (
          <li className="map__chip map__chip--prov" data-testid="census-province-chip">
            <i className="map__chip-sw" aria-hidden="true" />
            <span>
              <strong>Línea gruesa: provincias actuales (referencia).</strong> No son las divisiones de la época; las líneas finas grises son las unidades del corte.
            </span>
          </li>
        )}
      </ul>

      {onShowWarnings && renderedLayers.some((r) => isCensus(r.layer)) && (
        <button type="button" className="map__warnings" onClick={onShowWarnings}>
          <span className="map__warnings-mark" aria-hidden="true">!</span>
          Leer las advertencias de este corte
        </button>
      )}

      {layout === 'stacked' && outsideNotice}
      </div>

      {layout === 'overlay' && outsideNotice}

      {loading && (
        <div className="map__empty map__empty--loading" role="status" data-testid="map-loading">
          <h2>Cargando {loadingLayers.length === 1 ? loadingLayers[0]!.title.toLowerCase() : 'capas'}…</h2>
          <p className="muted">Las geometrías se descargan solo para el corte seleccionado.</p>
        </div>
      )}

      {!withData && !loading && !failed && (
        <div className="map__empty" role="status" data-testid="map-empty">
          <h2>Cartografía pendiente de validación</h2>
          <p>
            «{period.title}» todavía no tiene capas con datos verificados. Por ahora el mapa muestra solo una
            retícula de latitud y longitud: <strong>no hay límites ni territorios históricos dibujados</strong>.
          </p>
          <p className="muted">
            {visibleLayers.length > 0
              ? `${visibleLayers.length} ${visibleLayers.length === 1 ? 'capa prevista' : 'capas previstas'} esperan datos: ${visibleLayers.map((l) => `${l.title} (${DATA_STATUS_LABEL[l.dataStatus].toLowerCase()})`).join('; ')}.`
              : 'No hay capas activas.'}
          </p>
        </div>
      )}

      {layerProblems.length > 0 && (
        <div className="map__error" role="alert" data-testid="map-error">
          {layerProblems.map((p) => (
            <p key={p.layer.id}>
              <strong>{p.layer.title}:</strong> {p.message}{' '}
              <button type="button" className="link" onClick={() => onRetry(p.layer.id)}>Reintentar</button>
            </p>
          ))}
        </div>
      )}

      <div className="map__bottom">
      {sel && (
        <div className="map__unit" data-testid="map-unit-card">
          <div>
            <strong>{sel.nombre}</strong>
            <span className="muted">
              {' '}· {sel.prov_nombre_actual ? `${sel.prov_nombre_actual} (provincia actual)` : `sin provincia actual (código ${sel.prov_cod})`}
            </span>
          </div>
          <div className="map__unit-actions">
            <button type="button" className="link" onClick={onShowUnit}>Ver atributos</button>
            <button type="button" className="link" onClick={() => onSelectUnit(null)} aria-label="Quitar selección">✕</button>
          </div>
        </div>
      )}
      {hovered?.props && !sel && (
        <p className="map__hover" aria-hidden="true">{hovered.props.nombre} · {hovered.props.prov_nombre_actual ?? 'sin provincia actual'}</p>
      )}

      {events.length === 0 && !withData && (
        <p className="map__note" data-testid="map-events-note">
          {eventsTotal === 0
            ? 'Acontecimientos: ninguno documentado todavía.'
            : 'Los acontecimientos de este período no tienen ubicación documentada; se listan en el panel.'}
        </p>
      )}
      </div>

      <p className="map__coords" ref={coordRef} aria-hidden="true" />
      <div className="map__controls" role="group" aria-label="Controles del mapa">
        <button type="button" onClick={() => zoomBy(1.5)} aria-label="Acercar">+</button>
        <button type="button" onClick={() => zoomBy(1 / 1.5)} aria-label="Alejar">−</button>
        <button type="button" onClick={reset} aria-label="Encuadre inicial">⌂</button>
        <button type="button" onClick={viewAll} aria-label="Ver todo el conjunto cargado" disabled={!withData}>⤢</button>
      </div>
      {layout === 'overlay' && withData && (
        <p className="map__hint" aria-hidden="true">Arrastrá para mover · Ctrl + rueda para acercar</p>
      )}
      <p className="sr-only">
        Con el mapa enfocado: flechas para desplazar, más y menos para acercar o alejar, cero para el encuadre inicial.
        Las unidades censales también se pueden recorrer en la pestaña Unidades del panel.
      </p>
    </div>
    </div>
  );
}

const ShapeGroup = memo(function ShapeGroup({
  set, onClick, onMove, onLeave,
}: {
  set: ShapeSet;
  onClick: (e: React.MouseEvent) => void;
  onMove: (e: RPointerEvent) => void;
  onLeave: () => void;
}) {
  const { layer, items } = set;
  const v = CATEGORY_VISUALS[layer.category];
  const isRef = layer.role === 'contemporary_reference';
  const halo = layer.uncertainty.kinds.includes('approximate_boundary') && !isCensus(layer);
  const nominal = layer.uncertainty.kinds.includes('nominal_not_effective') && !isCensus(layer);
  const interactive = isCensus(layer);
  return (
    <g
      data-layer-id={layer.id}
      data-category={layer.category}
      opacity={nominal ? 0.6 : 1}
      onClick={interactive ? onClick : undefined}
      onPointerMove={interactive ? onMove : undefined}
      onPointerLeave={interactive ? onLeave : undefined}
    >
      {items.map((it) => (
        <g key={it.id}>
          {halo && <path d={it.d} className="shape__halo" style={{ stroke: v.colorVar }} vectorEffect="non-scaling-stroke" />}
          <path
            d={it.d}
            data-feature-id={it.id}
            data-unit-id={interactive ? it.id : undefined}
            data-marco={it.props?.marco}
            data-approx={it.props?.flags?.includes('poligono_aproximado_segun_autor') ? 'true' : undefined}
            className={isRef ? 'shape shape--ref' : interactive ? 'shape shape--census' : 'shape'}
            style={isRef || interactive ? undefined : { fill: `url(#${patternId(layer.category)})`, stroke: v.colorVar }}
            strokeWidth={isRef || interactive ? undefined : v.strokeWidth}
            strokeDasharray={isRef || interactive ? undefined : v.strokeDasharray === 'none' ? undefined : v.strokeDasharray}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
    </g>
  );
});

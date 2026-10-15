import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import { CensusLayer, type CensusMapView } from '../map/CensusLayer';
import { outerRings, ringsToPath } from './outline';
import { polylinesToPath, type Polyline } from '../map/provinces';
import { graticulePaths, makeProjection, unionBounds, type Bounds } from '../map/projection';
import { useElementSize } from '../state/hooks';
import {
  MAX_K, MIN_K, easeInOutCubic, fitBounds, flightDuration, fromView, sameTransform, toView, zoomPath,
  type Insets, type Transform,
} from './camera';
import { focusTransform, resolveFocus, type FrameSpec } from './frames';
import type { AreasView, Settlement } from './layers';

/** Límites provinciales ACTUALES de referencia (derivados de la base censal de 2010; ver scripts/build-provincial-reference.mjs). */
export interface ProvinceReference {
  warning: string;
  lines: Polyline[];
  labels: Array<{ code: string; name: string; at: [number, number]; bbox: [[number, number], [number, number]] }>;
}

export type CameraState = 'idle' | 'flying' | 'framed' | 'free';

export interface StoryMapProps {
  census?: CensusMapView;
  freeExploration?: boolean;
  onToggleGuided?: () => void;
  /** Unidades de la capa de REFERENCIA (contorno actual, base censal de 1869). `null` mientras no hay geometría. */
  features: Feature[] | null;
  loadState: 'loading' | 'ready' | 'error';
  errorMessage?: string;
  onRetry: () => void;
  /** Identifica la escena: al cambiar, la cámara vuela al encuadre de la nueva escena. */
  sceneKey: string;
  frame: FrameSpec;
  /** Zonas tapadas por la interfaz; la cámara compone sobre el resto. */
  insets: Insets;
  reducedMotion: boolean;
  description: string;
  /** Rótulo propio del atlas sobre la unidad «Islas Malvinas» (solo en su hilo). */
  highlightMalvinas: boolean;
  compact: boolean;
  /** Referencia provincial actual (o `null` si aún no cargó). */
  provinces: ProvinceReference | null;
  showProvinces: boolean;
  /** ¿Se ofrece el interruptor de límites actuales? (la compilación pública solo lo ofrece si el autor aprobó ese componente) */
  provincesOffered?: boolean;
  onToggleProvinces: () => void;
  /** Contorno actual: `faint` en las escenas históricas (no debe dominar), `normal` en las modernas. */
  refTone: 'faint' | 'normal';
  /** Prototipo interno (manchas difusas sin respaldo; solo vista local de revisión): régimen de la escena y si está encendido. */
  areas: AreasView;
  areasOn: boolean;
  onToggleAreas: () => void;
  /** Ciudades de referencia (ubicación ACTUAL de la ciudad, no el sitio histórico). */
  settlements: Settlement[];
}

const SEA_LABELS = [
  { text: 'Océano Pacífico', at: [-79.5, -40] as [number, number], rot: -82 },
  { text: 'Océano Atlántico Sur', at: [-48.5, -42] as [number, number], rot: 82 },
];
/** Nomenclatura física actual para orientarse; no es dato histórico. */
const GEO_LABELS = [{ text: 'Río de la Plata', at: [-57.2, -34.9] as [number, number], rot: -12, minK: 2.2 }];

/** Tonos de las manchas: distinguen zonas entre sí; no codifican ningún dato. */
const AREA_TINTS = ['#e0a85a', '#d98a55', '#cdb865'];
/** El semi-eje de los datos es el del núcleo; el halo difuso se extiende más allá, sin borde. */
const BLOB_SPREAD = 1.7;

const FREE_TIP = 'Movés el mapa a mano: «Volver al encuadre» devuelve la cámara a lo que cuenta esta escena.';

interface Shapes {
  land: string;
  island: string;
  malvinas: string;
  bounds: Bounds | null;
  malvinasBox: Bounds | null;
}

export function StoryMap(props: StoryMapProps) {
  const { census, freeExploration = false, onToggleGuided, features, loadState, errorMessage, onRetry, sceneKey, frame, insets, reducedMotion, description, highlightMalvinas, compact, provinces, showProvinces, provincesOffered = true, onToggleProvinces, refTone, areas, areasOn, onToggleAreas, settlements } = props;
  const [wrapRef, { width, height }] = useElementSize<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const tRef = useRef<ZoomTransform>(zoomIdentity);
  tRef.current = t;
  const raf = useRef(0);
  const pointerFocus = useRef(false);
  const [camera, setCameraState] = useState<CameraState>('idle');
  const cameraRef = useRef<CameraState>('idle');
  const setCamera = useCallback((c: CameraState) => {
    cameraRef.current = c;
    setCameraState(c);
  }, []);

  const projection = useMemo(() => makeProjection(width, height, 24), [width, height]);
  const grat = useMemo(() => graticulePaths(projection), [projection]);

  /* Trazados: una sola vez por (geometría, proyección). Todo es la capa de referencia; nada más se dibuja.
     Se dibuja solo el CONTORNO exterior (sin divisiones interiores): ver outline.ts. */
  const shapes: Shapes = useMemo(() => {
    const path = geoPath(projection);
    const project = (p: [number, number]) => projection(p) as [number, number] | null;
    const rings = outerRings(features ?? []);
    const land = ringsToPath(rings.filter((r) => r.marco !== 'insular_o_antartico'), project);
    const island = ringsToPath(rings.filter((r) => r.marco === 'insular_o_antartico'), project);
    let malvinas = '';
    let malvinasBox: Bounds | null = null;
    const boxes: Bounds[] = [];
    for (const f of features ?? []) {
      const b = path.bounds(f) as Bounds;
      boxes.push(b);
      if ((f.properties as { nombre?: string } | null)?.nombre === 'Islas Malvinas') {
        malvinas = path(f) ?? '';
        malvinasBox = b;
      }
    }
    return { land, island, malvinas, bounds: unionBounds(boxes), malvinasBox };
  }, [features, projection]);

  const provPath = useMemo(
    () => (provinces ? polylinesToPath(provinces.lines, (p) => projection(p) as [number, number] | null) : ''),
    [provinces, projection],
  );
  const provBoxes = useMemo(
    () =>
      (provinces?.labels ?? []).flatMap((l) => {
        const a = projection(l.at);
        const b0 = projection(l.bbox[0]);
        const b1 = projection(l.bbox[1]);
        if (!a || !b0 || !b1) return [];
        return [{ name: l.name, at: a, size: Math.min(Math.abs(b1[0] - b0[0]), Math.abs(b1[1] - b0[1])) }];
      }),
    [provinces, projection],
  );

  /* Manchas de presencia indígena: elipses en píxeles a partir de semi-ejes en grados (ilustración; nunca un contorno) */
  const lobes = useMemo(
    () =>
      areas.groups.flatMap(({ group, state }, gi) =>
        group.lobes.flatMap((l, li) => {
          const c = projection([l.lon, l.lat]);
          const ex = projection([l.lon + l.rx, l.lat]);
          const ny = projection([l.lon, l.lat + l.ry]);
          if (!c || !ex || !ny) return [];
          return [{ key: `${group.id}-${li}`, region: group.region, gi, state, cx: c[0], cy: c[1], rx: Math.abs(ex[0] - c[0]) * BLOB_SPREAD, ry: Math.abs(ny[1] - c[1]) * BLOB_SPREAD, rot: l.rot, w: l.w }];
        }),
      ),
    [areas.groups, projection],
  );
  const areaLabels = useMemo(
    () =>
      areas.groups.map(({ group, state }) => ({ id: group.id, label: group.label, state, lonlat: [group.lobes[0]!.lon, group.lobes[0]!.lat] as [number, number] })),
    [areas.groups],
  );

  const focus = useMemo(() => resolveFocus(frame), [frame]);
  const ready = loadState === 'ready' && !!features && !!shapes.bounds;

  const overviewTransform = useCallback(
    (): Transform => (shapes.bounds ? fitBounds(shapes.bounds, width, height, insets, compact ? 0.98 : 0.94, 12) : { k: 1, x: 0, y: 0 }),
    [shapes.bounds, width, height, insets, compact],
  );
  const sceneTransform = useCallback(
    (): Transform => (focus ? focusTransform(focus, projection, width, height, insets) : overviewTransform()),
    [focus, projection, width, height, insets, overviewTransform],
  );

  /* ── Zoom y desplazamiento del usuario (d3-zoom) ── */
  const cancelFlight = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const behavior = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([MIN_K, MAX_K])
      .extent([[0, 0], [width, height]])
      // La escena no se desplaza como página: la rueda acerca y aleja; el clic derecho y Ctrl+clic no arrastran.
      .filter((e: Event) => {
        const ev = e as WheelEvent & MouseEvent;
        return ev.type === 'wheel' ? true : !ev.ctrlKey && !ev.button;
      })
      .translateExtent([[-width * 8, -height * 8], [width * 9, height * 9]])
      .on('start', (e) => {
        if (e.sourceEvent) {
          cancelFlight();
          setCamera('free');
        }
      })
      .on('zoom', (e) => setT(e.transform));
    zoomRef.current = behavior;
    select(svg).call(behavior);
    // La transformación vigente se conserva al redimensionar.
    select(svg).call(behavior.transform, tRef.current);
    return () => {
      select(svg).on('.zoom', null);
    };
  }, [width, height, cancelFlight, setCamera]);

  const apply = useCallback((tr: Transform) => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.transform, zoomIdentity.translate(tr.x, tr.y).scale(tr.k));
  }, []);

  /** Mueve la cámara: vuelo suave (zoom de van Wijk) o salto si hay movimiento reducido. */
  const flyTo = useCallback(
    (target: Transform, opts: { instant?: boolean; finish: CameraState; quick?: boolean } = { finish: 'framed' }) => {
      cancelFlight();
      const cur = tRef.current;
      const done = () => setCamera(opts.finish);
      if (opts.instant || reducedMotion || sameTransform({ k: cur.k, x: cur.x, y: cur.y }, target)) {
        apply(target);
        done();
        return;
      }
      const a = toView({ k: cur.k, x: cur.x, y: cur.y }, width, height, insets);
      const b = toView(target, width, height, insets);
      const path = zoomPath(a, b);
      const dur = opts.quick ? 520 : flightDuration(path.natural);
      const t0 = performance.now();
      setCamera('flying');
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        apply(p >= 1 ? target : fromView(path.at(easeInOutCubic(p)), width, height, insets));
        if (p < 1) raf.current = requestAnimationFrame(step);
        else {
          raf.current = 0;
          done();
        }
      };
      raf.current = requestAnimationFrame(step);
    },
    [apply, cancelFlight, height, insets, reducedMotion, setCamera, width],
  );
  useEffect(() => () => cancelFlight(), [cancelFlight]);

  /* La cámara sigue a la escena. La primera vez (y al terminar de cargar la geometría) se coloca sin animar. */
  const placed = useRef<{ key: string; ready: boolean } | null>(null);
  const targetRef = useRef<Transform>({ k: 1, x: 0, y: 0 });
  targetRef.current = sceneTransform();
  useEffect(() => {
    const prev = placed.current;
    placed.current = { key: sceneKey, ready };
    if (!ready) return;
    const firstWithGeometry = !prev || !prev.ready;
    if ((census || freeExploration) && !firstWithGeometry) { cancelFlight(); setCamera('free'); return; }
    flyTo(targetRef.current, { instant: firstWithGeometry, finish: 'framed' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey, ready, !!census, freeExploration]);

  /* Si cambian los márgenes (cajón, tamaño de ventana) y la cámara no fue movida a mano, se recompone. */
  const insetKey = `${insets.top}|${insets.right}|${insets.bottom}|${insets.left}|${width}|${height}`;
  const lastInset = useRef(insetKey);
  useEffect(() => {
    if (lastInset.current === insetKey) return;
    lastInset.current = insetKey;
    if (!ready || census || freeExploration || cameraRef.current === 'free') return;
    flyTo(targetRef.current, { finish: 'framed', quick: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insetKey]);

  const lastCensusFocus = useRef(0);
  useEffect(() => {
    const req = census?.focusRequest;
    if (!req || req.nonce === lastCensusFocus.current || !census?.fc) return;
    lastCensusFocus.current = req.nonce;
    const path = geoPath(projection);
    const selected = req.id ? census.fc.features.filter((f) => f.properties?.id === req.id) : census.fc.features;
    const bounds = unionBounds(selected.map((f) => path.bounds(f) as Bounds));
    if (bounds) flyTo(fitBounds(bounds, width, height, insets, 0.85, 60), { finish: 'free' });
  }, [census?.focusRequest, census?.fc, flyTo, projection, width, height, insets]);

  /* Controles */
  const zoomBy = (f: number) => {
    cancelFlight();
    setCamera('free');
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.scaleBy, f);
  };
  const panBy = (dx: number, dy: number) => {
    cancelFlight();
    setCamera('free');
    if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.translateBy, dx / tRef.current.k, dy / tRef.current.k);
  };
  // «Vista general» es una elección de la persona: la cámara queda libre y «Volver al encuadre» sigue disponible.
  const toOverview = () => flyTo(overviewTransform(), { finish: 'free' });
  const toScene = () => flyTo(sceneTransform(), { finish: 'framed' });
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.target !== e.currentTarget) return;
    // Las flechas mueven el mapa solo si se llegó a él con el teclado; tras un clic o arrastre con el puntero siguen navegando entre escenas.
    if (pointerFocus.current) return;
    const step = 70;
    const map: Record<string, () => void> = {
      ArrowLeft: () => panBy(step, 0), ArrowRight: () => panBy(-step, 0), ArrowUp: () => panBy(0, step), ArrowDown: () => panBy(0, -step),
      Escape: () => census?.onSelect(null),
      '+': () => zoomBy(1.5), '=': () => zoomBy(1.5), '-': () => zoomBy(1 / 1.5), '0': toScene,
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      e.stopPropagation();
      fn();
    }
  };

  /* Posición en pantalla de lo anclado al mapa */
  const at = (lonlat: [number, number]) => {
    const p = projection(lonlat);
    return p ? ([t.applyX(p[0]), t.applyY(p[1])] as [number, number]) : null;
  };
  const ringAt = focus && focus.ring ? at(focus.center) : null;
  const seaOpacity = Math.max(0, Math.min(1, (2.4 - t.k) / 1.2));
  const gratOpacity = Math.max(0.25, Math.min(1, 2.2 / t.k));
  const malvinasLabelAt =
    highlightMalvinas && shapes.malvinasBox
      ? ([t.applyX(shapes.malvinasBox[1][0]) + 16, t.applyY((shapes.malvinasBox[0][1] + shapes.malvinasBox[1][1]) / 2)] as [number, number])
      : null;

  const frameKind = focus ? 'focus' : 'overview';
  return (
    <div className="sx-map" ref={rootRef} data-testid="story-map" data-camera={camera} data-frame={frameKind} data-zoom={t.k.toFixed(3)} data-scene={sceneKey} data-insets={`${insets.top},${insets.right},${insets.bottom},${insets.left}`}>
      <div className="sx-map__wrap" ref={wrapRef}>
        <svg
          ref={svgRef}
          className="sx-map__svg"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-roledescription="mapa interactivo"
          aria-label={description}
          tabIndex={0}
          onKeyDown={onKey}
          onPointerDown={() => { pointerFocus.current = true; }}
          onBlur={() => { pointerFocus.current = false; }}
          data-testid="story-svg"
        >
          <defs>
            {/* Trama de grabado de tamaño fijo en pantalla (se contrarresta el zoom): textura, no dato. */}
            <pattern id="sx-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / t.k}) rotate(38)`}>
              <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(236 225 196 / 0.09)" strokeWidth="1" />
            </pattern>
            {/* Mancha difusa: núcleo más intenso y borde que se desvanece; el color solo distingue zonas, no es un dato */}
            {AREA_TINTS.map((c, i) => (
              <radialGradient key={i} id={`sx-blob-${i}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={c} stopOpacity="0.6" />
                <stop offset="30%" stopColor={c} stopOpacity="0.42" />
                <stop offset="62%" stopColor={c} stopOpacity="0.15" />
                <stop offset="100%" stopColor={c} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          <g transform={t.toString()} data-testid="story-world">
            <g className="sx-grat" style={{ opacity: gratOpacity }} aria-hidden="true">
              <path d={grat.minor} className="sx-grat__minor" vectorEffect="non-scaling-stroke" />
              <path d={grat.major} className="sx-grat__major" vectorEffect="non-scaling-stroke" />
            </g>
            {/* Capa de REFERENCIA: el contorno actual (base censal de 1869 fundida). No es ninguna frontera de época. */}
            <g className="sx-ref" data-testid="story-reference" data-layer-role="contemporary_reference" data-tone={refTone}>
              {/* El resplandor es decorativo y el trazo ancho es lo más caro de pintar: solo se dibuja en la vista general. */}
              {refTone === 'normal' && t.k < 2.5 && <path d={shapes.land + shapes.island} className="sx-ref__halo" vectorEffect="non-scaling-stroke" data-ref="halo" />}
              <path d={shapes.land} className="sx-ref__land" vectorEffect="non-scaling-stroke" data-ref="land" />
              <path d={shapes.island} className="sx-ref__land sx-ref__land--island" vectorEffect="non-scaling-stroke" data-ref="island" />
              {refTone === 'normal' && <path d={shapes.land} fill="url(#sx-hatch)" stroke="none" data-ref="hatch" />}
              {refTone === 'normal' && <path d={shapes.island} fill="url(#sx-hatch)" stroke="none" data-ref="hatch" />}
              {/* Presencia indígena: ilustración aproximada. Categoría propia: no es jurisdicción, ni frontera, ni referencia actual. */}
              {lobes.length > 0 && (
                <g className="sx-areas" data-testid="story-indigenous" data-on={areasOn} aria-hidden="true">
                  {lobes.map((l) => (
                    <ellipse
                      key={l.key}
                      className="sx-area"
                      data-region={l.region}
                      data-state={areasOn ? l.state : 'hidden'}
                      cx={l.cx}
                      cy={l.cy}
                      rx={l.rx}
                      ry={l.ry}
                      transform={`rotate(${l.rot} ${l.cx} ${l.cy})`}
                      fill={`url(#sx-blob-${l.gi % AREA_TINTS.length})`}
                      style={{ opacity: areasOn ? (l.state === 'full' ? l.w : l.state === 'dim' ? l.w * 0.42 : 0) : 0 }}
                    />
                  ))}
                </g>
              )}
              {!census && showProvinces && provPath && (
                <path d={provPath} className="sx-prov" data-tone={refTone} vectorEffect="non-scaling-stroke" data-ref="provincias" data-testid="story-provinces" />
              )}
              {highlightMalvinas && shapes.malvinas && (
                <path d={shapes.malvinas} className="sx-malvinas" vectorEffect="non-scaling-stroke" data-testid="story-malvinas" />
              )}
            </g>
            {census?.fc && <CensusLayer key={census.layerId} view={census} projection={projection} />}
            {census && showProvinces && provPath && <path d={provPath} className="sx-prov" vectorEffect="non-scaling-stroke" data-testid="census-provinces" pointerEvents="none" />}
          </g>

          <g className="sx-seas" aria-hidden="true" style={{ opacity: seaOpacity }}>
            {!compact &&
              SEA_LABELS.map((l) => {
                const p = at(l.at);
                return p ? <text key={l.text} x={p[0]} y={p[1]} transform={`rotate(${l.rot} ${p[0]} ${p[1]})`} textAnchor="middle">{l.text}</text> : null;
              })}
          </g>
          {showProvinces && t.k < 6 && settlements.length < 3 && !(areasOn && areaLabels.some((l) => l.state !== 'hidden')) && (
            <g className="sx-provlabels" aria-hidden="true" data-testid="story-province-labels">
              {provBoxes.map((b) => {
                if (b.size * t.k < (compact ? 80 : 64)) return null;
                const x = t.applyX(b.at[0]);
                const y = t.applyY(b.at[1]);
                return x > insets.left + 24 && x < width - insets.right - 24 && y > insets.top + 8 && y < height - insets.bottom - 8 ? <text key={b.name} x={x} y={y} textAnchor="middle">{b.name}</text> : null;
              })}
            </g>
          )}
          <g className="sx-geo" aria-hidden="true">
            {GEO_LABELS.map((l) => {
              const p = at(l.at);
              return p && t.k >= l.minK ? <text key={l.text} x={p[0]} y={p[1]} transform={`rotate(${l.rot} ${p[0]} ${p[1]})`} textAnchor="middle">{l.text}</text> : null;
            })}
          </g>

          {areaLabels.length > 0 && (
            <g className="sx-arealabels" aria-hidden="true" data-testid="story-indigenous-labels">
              {(() => {
                const placed: Array<[number, number]> = [];
                return areaLabels.flatMap((l) => {
                  const p = at(l.lonlat);
                  if (!p || !areasOn || l.state === 'hidden') return [];
                  if (p[0] < insets.left - 20 || p[0] > width - insets.right + 20 || p[1] < insets.top || p[1] > height - insets.bottom) return [];
                  if (placed.some(([x, y]) => Math.abs(x - p[0]) < 120 && Math.abs(y - p[1]) < 16)) return [];
                  placed.push(p);
                  return [<text key={l.id} x={p[0]} y={p[1]} textAnchor="middle" data-state={l.state} data-testid={`area-label-${l.id}`}>{l.label}</text>];
                });
              })()}
            </g>
          )}

          {settlements.length > 0 && (
            <g className="sx-settlements" data-testid="story-settlements" aria-hidden="true">
              {(() => {
                const placed: Array<[number, number]> = [];
                const drawn = settlements.flatMap((c) => {
                  const p = at([c.lon, c.lat]);
                  if (!p || p[0] < insets.left - 10 || p[0] > width - insets.right + 10 || p[1] < insets.top - 10 || p[1] > height - insets.bottom + 10) return [];
                  const isFocus = focus?.spec.pointId === c.pointId && focus.ring;
                  // Etiqueta solo si no pisa a otra ya puesta (las de la escena tienen prioridad por ir primero)
                  const clash = placed.some(([x, y]) => Math.abs(x - p[0]) < 74 && Math.abs(y - p[1]) < 14);
                  const showLabel = !isFocus && !clash;
                  if (showLabel) placed.push([p[0], p[1]]);
                  return [{ c, p, showLabel }];
                });
                // las de la escena se dibujan encima
                return [...drawn].sort((a, b) => Number(a.c.kind === 'scene') - Number(b.c.kind === 'scene')).map(({ c, p, showLabel }) => (
                  <g key={c.pointId} className="sx-city" data-kind={c.kind} data-testid={`settlement-${c.pointId}`} transform={`translate(${p[0]} ${p[1]})`}>
                    <circle r={c.kind === 'scene' ? 4.2 : 3} />
                    {showLabel && (p[0] > width - insets.right - 150
                      ? <text x={-8} y={4} textAnchor="end">{c.year ? `${c.name} · ${c.year}` : c.name}</text>
                      : <text x={8} y={4}>{c.year ? `${c.name} · ${c.year}` : c.name}</text>)}
                  </g>
                ));
              })()}
            </g>
          )}

          {malvinasLabelAt && (
            <text className="sx-malvinas-label" x={malvinasLabelAt[0]} y={malvinasLabelAt[1]} aria-hidden="true">Islas Malvinas</text>
          )}

          {/* Anillo de enfoque: tamaño fijo en pantalla. NO es un marcador de sitio ni un área: indica hacia dónde mira la cámara. */}
          {ringAt && focus && (
            <g className="sx-ring" transform={`translate(${ringAt[0]} ${ringAt[1]})`} data-testid="story-ring" aria-hidden="true">
              <circle r={38} className="sx-ring__pulse" />
              <circle r={38} className="sx-ring__line" />
              <text x={0} y={62} textAnchor="middle" className="sx-ring__label">{focus.label.replace(/ — .*$/, '').replace(/ \(.*\)$/, '')}</text>
              <text x={0} y={78} textAnchor="middle" className="sx-ring__sub">{focus.sub}</text>
            </g>
          )}
        </svg>
      </div>

      {census?.status === 'loading' && <p className="sx-map__status" role="status" data-testid="map-loading">Cargando divisiones censales…</p>}
      {census?.status === 'error' && <p className="sx-map__status" role="alert" data-testid="map-error">{census.error} <button type="button" className="sx-link" onClick={census.onRetry}>Reintentar</button></p>}
      {loadState === 'loading' && (
        <p className="sx-map__status" role="status" data-testid="story-map-loading">Cargando el contorno de referencia…</p>
      )}
      {loadState === 'error' && (
        <p className="sx-map__status sx-map__status--error" role="alert" data-testid="story-map-error">
          No se pudo cargar el contorno de referencia{errorMessage ? ` (${errorMessage})` : ''}. La historia se puede leer igual.{' '}
          <button type="button" className="sx-link" onClick={onRetry}>Reintentar</button>
        </p>
      )}

      {census?.selectedId && <div className="sx-census-selection" data-testid="map-unit-selected">
        <span>{census.fc?.features.find((f) => f.properties?.id === census.selectedId)?.properties?.nombre}</span>{' '}
        <button type="button" className="sx-link" onClick={census.onOpen}>Ver ficha de la unidad</button>{' '}
        <button type="button" className="sx-link" onClick={() => census.onSelect(null)}>Quitar selección</button>
      </div>}
      <div className="sx-map__controls" role="group" aria-label="Cámara del mapa" data-testid="story-controls">
        <button type="button" className="sx-ctl" onClick={() => zoomBy(1.5)} aria-label="Acercar"><span aria-hidden="true">+</span></button>
        <button type="button" className="sx-ctl" onClick={() => zoomBy(1 / 1.5)} aria-label="Alejar"><span aria-hidden="true">−</span></button>
        {__BUILD_MODE__ !== 'public' && areas.available && (
          <button
            type="button"
            role="switch"
            aria-checked={areasOn}
            className="sx-ctl sx-ctl--text sx-ctl--toggle sx-ctl--areas"
            onClick={onToggleAreas}
            aria-label="Prototipo interno: manchas de pueblos (sin respaldo documental)" data-testid="toggle-pueblos"
            title="Prototipo interno de diseño, sin respaldo documental: manchas difusas que NO son evidencia ni representan a ningún pueblo en ninguna fecha. Solo en la vista local de revisión."
          >
            <span className="sx-ctl__mark" aria-hidden="true" />
            <span className="sx-long">Prototipo: manchas de pueblos</span><span className="sx-short" aria-hidden="true">Prototipo</span>
          </button>
        )}
        {provincesOffered && (
          <button
            type="button"
            role="switch"
            aria-checked={showProvinces}
            className="sx-ctl sx-ctl--text sx-ctl--toggle"
            onClick={onToggleProvinces}
            disabled={!provinces}
            aria-label="Mostrar límites actuales" data-testid="toggle-limites"
            title="Divisiones provinciales de HOY, solo de referencia: nunca son fronteras de la época. No afecta a las capas históricas."
          >
            <span className="sx-ctl__mark" aria-hidden="true" />
            <span className="sx-long">Mostrar límites actuales</span><span className="sx-short" aria-hidden="true">Límites actuales</span>
          </button>
        )}
        <button type="button" className="sx-ctl sx-ctl--text" onClick={toOverview} data-testid="cam-overview" disabled={!ready}>
          Vista general
        </button>
        <button
          type="button"
          className="sx-ctl sx-ctl--text"
          onClick={toScene}
          data-testid="cam-scene"
          disabled={!ready || camera === 'framed'}
          title={camera === 'free' ? FREE_TIP : undefined}
        >
          Volver al encuadre
        </button>
        {onToggleGuided && <button type="button" className="sx-ctl sx-ctl--text" onClick={onToggleGuided} data-testid="guided-toggle" aria-pressed={!freeExploration} aria-label={freeExploration ? 'Volver al recorrido guiado' : 'Explorar sin narración'}><span className="sx-long">{freeExploration ? 'Volver al recorrido guiado' : 'Explorar sin narración'}</span><span className="sx-short">{freeExploration ? 'Leer' : 'Explorar'}</span></button>}
      </div>
      <p className="sr-only">
        Con el mapa enfocado: flechas para desplazar, más y menos para acercar o alejar, cero para volver al encuadre de la escena.
        La cámara mueve la vista; no dibuja fronteras.
      </p>
    </div>
  );
}

export const MemoStoryMap = memo(StoryMap);

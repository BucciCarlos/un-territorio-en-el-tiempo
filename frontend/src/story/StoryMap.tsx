import '../styles/mapBase.css';
import '../styles/mapa-historico.css';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import { EventGlyph } from './EventIcons';
import { CensusLayer, type CensusMapView } from '../map/CensusLayer';
import { TerritorialLayer, territorialLabelPoints, type TerritorialDrawing } from '../map/TerritorialLayer';
import { outerRings, ringsToPath } from './outline';
import { polylinesToPath, type Polyline } from '../map/provinces';
import { ContinuityReferenceLayer } from '../map/ContinuityReferenceLayer';
import type { ContinuityReference } from '../temporal/continuityReferences';
import type { FetchLike } from '../data/loader';
import { AttributionLayer } from '../map/AttributionLayer';
import { buildAttributionPaths, linesToPath } from '../map/attributionPaths';
import { shortName, type AttributionDoc } from '../domain/jurisdictions';
import { RIVER_TIERS, type GeoBase } from '../domain/geoBase';
import { PlacesLayer } from './PlacesLayer';
import { layoutPlaces, type PlaceLayerData } from './placesLayout';
import { layoutSites, type SiteMarker } from './sitesLayout';
import { SitesLayer } from './IndigenousSites';
import { graticulePaths, makeProjection, unionBounds, type Bounds } from '../map/projection';
import { useElementSize } from '../state/hooks';
import {
  MAX_K, MIN_K, easeInOutCubic, fitBounds, flightDuration, fromView, sameTransform, toView, zoomPath,
  type Insets, type Transform,
} from './camera';
import { focusTransform, resolveFocus, type FrameSpec } from './frames';
import type { AreasView, Settlement } from './layers';
import { ProvisionalCard } from './IndigenousInfo';
import type { AntesRegion } from './Antes';
import { BLOB_STOPS, renderAreasImage } from './areasRaster';
import { HistoricalLayers } from '../map/HistoricalLayers';
import { layoutHistorical } from '../map/historicalLayout';
import type { CapasHistoricas } from '../domain/territorios';
import { ESTUARIO_REFERENCE, type NarrativeProcess } from './mapa/narrativeProcesses';
import { layoutProcesses, NarrativeProcessLayer } from '../map/NarrativeProcessLayer';

/** Límites provinciales ACTUALES de referencia (derivados de la base censal de 2010; ver scripts/build-provincial-reference.mjs). */
export interface ProvinceReference {
  warning: string;
  lines: Polyline[];
  labels: Array<{ code: string; name: string; at: [number, number]; bbox: [[number, number], [number, number]] }>;
}

export type CameraState = 'idle' | 'flying' | 'framed' | 'free';

export interface StoryMapProps {
  antes?: { regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void };
  territory?: TerritorialDrawing[];
  census?: CensusMapView;
  freeExploration?: boolean;
  onToggleGuided?: () => void;
  /** Unidades de la capa de REFERENCIA (contorno contemporáneo aproximado, base censal de 2010). `null` mientras no hay geometría. */
  features: Feature[] | null;
  /** Referencia anterior solo para marcador insular y máscara provisional; separada del contorno actual. */
  legacyContextFeatures?: Feature[];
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
  /** Atribución administrativa del corte censal (reconstrucción retrospectiva; `null` si el corte no la tiene o aún no cargó). Es la representación principal del corte. */
  attribution?: AttributionDoc | null;
  /** E4: cómo se usa el portador para la fecha consultada (observación en la fecha del censo o referencia condicionada) y qué fecha se consulta. */
  attributionUse?: { uso: 'observacion_exacta' | 'referencia_condicionada'; fecha: string } | null;
  /** E19 · contrato parcial: grupos del portador que se dibujan (rellenos y líneas entre dos grupos dibujados). null/ausente = todo el archivo (legado). */
  attributionGroups?: ReadonlySet<string> | null;
  attributionContrato?: string | null;
  /** Límites actuales que NO caen sobre una línea histórica del corte (se agregan, secundarios); `null` si no corresponde. */
  currentExtra?: { lines: Polyline[]; omittedSegments: number; totalSegments: number } | null;
  /** Referencia provincial actual (o `null` si aún no cargó). */
  provinces: ProvinceReference | null;
  showProvinces: boolean;
  /** ¿Se ofrece el interruptor de límites actuales? (la compilación pública solo lo ofrece si el autor aprobó ese componente) */
  provincesOffered?: boolean;
  onToggleProvinces: () => void;
  /** Contorno actual: `faint` en las escenas históricas (no debe dominar), `normal` en las modernas. */
  refTone: 'faint' | 'normal';
  /** Prototipo interno (manchas difusas sin respaldo; solo vista local de revisión): régimen de la escena y si está activo en ella. */
  areas: AreasView;
  areasOn: boolean;
  /** Interruptores propios de la aplicación (p. ej. «Campeones del mundo»), que se ordenan al comienzo de la columna de controles. */
  controlsExtra?: ReactNode;
  /** Controles propios de la vista de revisión (p. ej. consulta documental de referencias de época), tras el interruptor de límites actuales. */
  reviewControls?: ReactNode;
  /** Cambia cuando se elige un documento de referencia: encuadra la vista general para ver el documento completo. */
  overviewRequest?: number;
  /** Ciudades de referencia (ubicación ACTUAL de la ciudad, no el sitio histórico). */
  settlements: Settlement[];
  /** Rectángulos de pantalla que la interfaz tapa (controles, leyenda, evidencia): ni marcadores ni rótulos se dibujan debajo. */
  obstacles?: Array<[number, number, number, number]>;
  /** Base geográfica FÍSICA actual (7A): costa, islas, lagos y ríos de Sudamérica. Siempre bajo cualquier capa histórica o temática; sin fronteras políticas. `null` mientras no cargó. */
  geoBase?: GeoBase | null;
  /** Localizaciones históricas de la escena (7B-1): referencias de hoy, fichas de región y el cauce actual resaltado, según su clase. Los datos vienen del catálogo. */
  placeLayer?: PlaceLayerData;
  /** Lugares indígenas documentados (7B-2): marcadores interactivos y, opcionalmente, el número de registros de comunidades por provincia. Sin polígonos, rutas ni áreas. */
  sites?: {
    markers: SiteMarker[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onCluster: (ids: string[]) => void;
    badges: Array<{ name: string; total: number; withCoordinates: number }> | null;
  };
  /** E18: capas históricas de la fecha (organizaciones con sede, asentamientos persistentes y vínculos esquemáticos). `null`/ausente: no se dibujan. */
  historical?: CapasHistoricas | null;
  processes?: readonly NarrativeProcess[];
  continuity?: {items: Array<ContinuityReference & {file:string}>;dataBase:string;fetchImpl?:FetchLike};
}

const SEA_LABELS = [
  { text: 'Océano Pacífico', at: [-79.5, -40] as [number, number], rot: -82 },
  { text: 'Océano Atlántico Sur', at: [-48.5, -42] as [number, number], rot: 82 },
];
/** Nomenclatura física actual para orientarse; no es dato histórico. */
const GEO_LABELS = [{ text: 'Río de la Plata', at: ESTUARIO_REFERENCE, rot: -12, minK: 2.2 }];

/** Tonos sobrios de las manchas: distinguen zonas entre sí; no codifican ningún dato (ni población, ni influencia, ni época). */
const AREA_TINTS = ['#c2a56f', '#b58a74', '#88a68f', '#8199ad'];
/** El semi-eje de los datos es el del núcleo; el halo se extiende poco más allá y llega a cero sin borde. */
const BLOB_SPREAD = 1.2;

/** Rótulos de regiones físicas de la base (7A): orientan, no son datos históricos. Rotación en grados según la proyección cónica; visibles en una banda de zoom. */
/** Alto que ocupan el rótulo y el subtítulo bajo el anillo de foco (y 62–78 del grupo del anillo, más el cuerpo de la letra). */
/** Rótulos provinciales visibles: se conserva la prioridad existente (la provincia más grande en pantalla gana) y se descartan los que pisarían
 *  a uno ya colocado. Estimación del ancho por carácter (mono 10.5 px + tracking), sin medir el DOM. */
/* UX-M1 · política de prioridad de rótulos (de mayor a menor; cada nivel se coloca ANTES y los siguientes no lo pisan):
 *   1. entidades del estado histórico aplicable a la fecha (atribución del resolutor);
 *   2. lugares documentados (ciudades, localizaciones): llegan como `obstacles`;
 *   3. referencias territoriales 7T aplicables a la fecha (`reserved`);
 *   4. nombres actuales de las divisiones («· hoy»), siempre los últimos y solo con el interruptor encendido.
 * Dentro de un nivel gana el de mayor tamaño en pantalla. En pantallas compactas el umbral de tamaño es menor y el número de rótulos por nivel se limita
 * (`opts.max`): antes, a 80 px de umbral, no se colocaba ninguno y el mapa quedaba sin nombres. Un rótulo que chocaría con uno ya colocado se descarta, nunca se encima. */
export interface LabelOptions { minSize?: number; max?: number; charW?: number }
export const COMPACT_LABEL = { minSize: 34, charW: 3.6 } as const;
export function visibleProvLabels(boxes: Array<{ name: string; at: [number, number]; size: number }>, t: { k: number; applyX: (x: number) => number; applyY: (y: number) => number }, compact: boolean | undefined, insets: { top: number; right: number; bottom: number; left: number }, width: number, height: number, reserved: Array<[number, number, number, number]> = [], opts: LabelOptions = {}) {
  const placed: Array<{ name: string; x: number; y: number }> = [];
  const rects: Array<[number, number, number, number]> = [...reserved];
  const minSize = opts.minSize ?? (compact ? COMPACT_LABEL.minSize : 64);
  const charW = opts.charW ?? (compact ? COMPACT_LABEL.charW : 4.2);
  for (const b of [...boxes].sort((a, c) => c.size - a.size)) {
    if (opts.max !== undefined && placed.length >= opts.max) break;
    if (b.size * t.k < minSize) continue;
    const x = t.applyX(b.at[0]);
    const y = t.applyY(b.at[1]);
    if (!(x > insets.left + 24 && x < width - insets.right - 24 && y > insets.top + 8 && y < height - insets.bottom - 8)) continue;
    const hw = b.name.length * charW + 6;
    const r: [number, number, number, number] = [x - hw, y - 9, x + hw, y + 5];
    if (rects.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) continue;
    rects.push(r);
    placed.push({ name: b.name, x, y });
  }
  return placed;
}

const UNLABELED_FILAS = new Set(['antartida-islas']);

/** Rectángulo que ocupa un rótulo colocado (misma estimación que `visibleProvLabels`). */
export const labelRect = (l: { name: string; x: number; y: number }, charW = 4.2): [number, number, number, number] => { const hw = l.name.length * charW + 6; return [l.x - hw, l.y - 9, l.x + hw, l.y + 5]; };

const RING_LABEL_RESERVE = 44;
const BASE_LABEL_VIEW: Record<string, { rot: number; minK: number; maxK: number }> = {
  'andes': { rot: -83, minK: 0.8, maxK: 3.2 },
  'patagonia': { rot: 0, minK: 0.8, maxK: 3.2 },
  'pampas': { rot: 0, minK: 0.8, maxK: 3.2 },
  'gran-chaco': { rot: 0, minK: 0.8, maxK: 3.2 },
  'altiplano': { rot: 0, minK: 0.8, maxK: 3.2 },
};

const FREE_TIP = 'Movés el mapa a mano: «Volver al encuadre» devuelve la cámara a lo que cuenta esta escena.';

interface Shapes {
  land: string;
  island: string;
  malvinas: string;
  bounds: Bounds | null;
  malvinasBox: Bounds | null;
}

export function StoryMap(props: StoryMapProps) {
  const { census, freeExploration = false, onToggleGuided, features, loadState, errorMessage, onRetry, sceneKey, frame, insets, reducedMotion, description, highlightMalvinas, compact, provinces, showProvinces, provincesOffered = true, onToggleProvinces, refTone, areas, areasOn, controlsExtra, reviewControls, settlements, obstacles = [], geoBase = null, placeLayer, sites } = props;
  // El modo temático ya llega con esta clave desde Story; no se modifica Campeones.
  const emphasizeReference = sceneKey === 'campeones';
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
    // Encuadre general continental/próximo: no se amplía al polo por la referencia 2010.
    // Todas las geometrías siguen dibujables; esto solo establece la cámara inicial.
    for (const f of features ?? []) {
      if (f.properties?.marco !== 'insular_o_antartico') boxes.push(path.bounds(f) as Bounds);
    }
    for (const f of props.legacyContextFeatures ?? features ?? []) {
      if (f.properties?.nombre === 'Islas Malvinas') {
        malvinas = path(f) ?? '';
        malvinasBox = path.bounds(f) as Bounds;
      }
    }
    return { land, island, malvinas, bounds: unionBounds(boxes), malvinasBox };
  }, [features, projection, props.legacyContextFeatures]);

  // No cambiar el recorte gráfico de las sombras indígenas al corregir la referencia actual.
  const areasMask = useMemo(() => ringsToPath(outerRings(props.legacyContextFeatures ?? []).filter(r => r.marco !== 'insular_o_antartico'), p => projection(p) as [number,number] | null), [props.legacyContextFeatures, projection]);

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

  /* Atribución administrativa del corte (R2-B2): rellenos y líneas entre jurisdicciones, generalizados a 1 px una sola vez por (datos, proyección). */
  // E4: el portador lo decide el resolutor temporal para CUALQUIER entrada (escena, acontecimiento o censo); ya no depende de estar mostrando un censo.
  const attr = props.attribution ?? null;
  const attrGroups = props.attributionGroups ?? null;
  const attrPaths = useMemo(() => (attr ? buildAttributionPaths(attr, (p) => projection(p) as [number, number] | null, attrGroups) : null), [attr, projection, attrGroups]);
  /* Con el interruptor encendido se AGREGAN los límites actuales que no caen sobre una línea histórica; nunca la sustituyen ni se duplican. */
  const currentExtra = useMemo(() => {
    const r = props.currentExtra;
    if (!attr || !r || !showProvinces) return null;
    return { d: linesToPath(r.lines, (p) => projection(p) as [number, number] | null), omitted: r.omittedSegments, total: r.totalSegments };
  }, [attr, props.currentExtra, showProvinces, projection]);
  /* Un grupo disperso (Antártida, Malvinas e islas) no se rotula en el mapa: su único punto «visible» cae sobre islas del extremo sur y engañaría. Consta en la leyenda y el panel. */
  const attrBoxes = useMemo(() => (attrPaths && attr ? attr.features.filter((f) => !UNLABELED_FILAS.has(f.properties.fila) && (!attrGroups || attrGroups.has(f.properties.id))).flatMap((f) => { const g = attrPaths.groups.find((x) => x.id === f.properties.id); return g?.label ? [{ name: shortName(f.properties.nombre), at: g.label.at, size: g.label.size, cat: f.properties.categoria }] : []; }) : []), [attrPaths, attr]);

  /* Base física (7A): una sola vez por (datos, proyección). Tierra y lagos con regla par-impar; ríos en tres escalones de importancia que se
     muestran según el zoom. Todo es geografía de HOY: no hay ninguna línea política. */
  const base = useMemo(() => {
    if (!geoBase) return null;
    const project = (p: [number, number]) => projection(p) as [number, number] | null;
    const toRings = (rs: Array<Array<[number, number]>>) => ringsToPath(rs.map((coords) => ({ coords, marco: '' })), project);
    const tiers = RIVER_TIERS.map((tier, i) => {
      const lo = i === 0 ? 0 : RIVER_TIERS[i - 1]!.maxRango;
      return { id: tier.id, minK: tier.minK, d: polylinesToPath(geoBase.rios.filter((r) => r.rango > lo && r.rango <= tier.maxRango).map((r) => r.linea), project) };
    });
    const labels = geoBase.referencias.flatMap((r) => {
      const p = project(r.at);
      const view = BASE_LABEL_VIEW[r.id];
      return p && view ? [{ id: r.id, text: r.rotulo, at: p, ...view }] : [];
    });
    return { land: toRings(geoBase.tierra), lakes: toRings(geoBase.lagos.flatMap((l) => l.rings)), tiers, labels };
  }, [geoBase, projection]);

  /* Cauce ACTUAL resaltado de un lugar (7B-1): solo el tramo de la base de 7A cercano a la región, con su rótulo. No es el recorrido del río en el siglo XVI. */
  const riverHL = useMemo(() => {
    const rv = placeLayer?.river;
    if (!rv || !geoBase) return null;
    const near = (q: [number, number]) => Math.hypot(q[0] - rv.near[0], q[1] - rv.near[1]);
    const lines = geoBase.rios.filter((r) => r.nombre === rv.name).flatMap((r) => {
      const segs: Array<Array<[number, number]>> = [];
      let cur: Array<[number, number]> = [];
      for (const q of r.linea) { if (near(q) <= rv.radiusDeg) cur.push(q); else { if (cur.length > 1) segs.push(cur); cur = []; } }
      if (cur.length > 1) segs.push(cur);
      return segs;
    });
    const all = lines.flat();
    if (all.length === 0) return null;
    const anchor = all.reduce((a, q) => (near(q) < near(a) ? q : a), all[0]!);
    return { d: polylinesToPath(lines, (q) => projection(q) as [number, number] | null), anchor, label: rv.label };
  }, [placeLayer?.river, geoBase, projection]);

  /* Manchas de presencia indígena: elipses en píxeles a partir de semi-ejes en grados (ilustración; nunca un contorno) */
  const lobes = useMemo(
    () =>
      areas.groups.flatMap(({ group, state }, gi) =>
        group.lobes.flatMap((l, li) => {
          const c = projection([l.lon, l.lat]);
          const ex = projection([l.lon + l.rx, l.lat]);
          const ny = projection([l.lon, l.lat + l.ry]);
          if (!c || !ex || !ny) return [];
          return [{ key: `${group.id}-${li}`, region: group.region, gi, state, cx: c[0], cy: c[1], rx: Math.abs(ex[0] - c[0]) * BLOB_SPREAD, ry: Math.abs(ny[1] - c[1]) * BLOB_SPREAD, rot: l.rot }];
        }),
      ),
    [areas.groups, projection],
  );
  const blurStd = Math.max(5, Math.min(width, height) * 0.014);
  // Imagen precalculada del esquema (núcleos suaves con borde difuminado): el zoom solo la transforma. Sin canvas, se dibuja en vectorial.
  const areasImage = useMemo(
    () => renderAreasImage(lobes.map((l) => ({ cx: l.cx, cy: l.cy, rx: l.rx, ry: l.ry, rot: l.rot, tint: l.gi })), areasMask, width, height, blurStd, AREA_TINTS),
    [lobes, areasMask, width, height, blurStd],
  );
  const focus = useMemo(() => resolveFocus(frame), [frame]);
  const ready = loadState === 'ready' && !!features && !!shapes.bounds;

  const overviewTransform = useCallback(
    (): Transform => (shapes.bounds ? fitBounds(shapes.bounds, width, height, insets, compact ? 0.98 : 0.94, 12) : { k: 1, x: 0, y: 0 }),
    [shapes.bounds, width, height, insets, compact],
  );
  const sceneTransform = useCallback(
    // 7D-S2: el rótulo del anillo cuelga ~80 px bajo el punto; en composición apilada se reserva ese alto para que no pise el texto de abajo.
    (): Transform => (focus ? focusTransform(focus, projection, width, height, compact ? { ...insets, bottom: insets.bottom + RING_LABEL_RESERVE } : insets) : overviewTransform()),
    [focus, projection, width, height, insets, overviewTransform, compact],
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
    if (req.id && census.omitted?.has(req.id)) return; // E11-F: la forma de esta unidad no se dibuja; la cámara no se mueve hacia un punto sin dibujo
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
  const overviewReq = useRef(props.overviewRequest ?? 0);
  useEffect(() => { if (props.overviewRequest && props.overviewRequest !== overviewReq.current) { overviewReq.current = props.overviewRequest; toOverview(); } });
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

  /* Tarjeta del esquema provisional: al pasar el cursor, al tocar (se fija) o desde el botón accesible de la leyenda. Es siempre el mismo
     texto general: ninguna mancha está asociada a un pueblo, una región ni una época. */
  const [areaTip, setAreaTip] = useState<{ x: number; y: number; pinned: boolean } | null>(null);
  const tipPoint = (e: ReactPointerEvent<SVGElement> | React.MouseEvent<SVGElement>) => {
    const r = rootRef.current?.getBoundingClientRect();
    return r ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
  };
  const areaTipOn = (e: ReactPointerEvent<SVGElement>) => {
    if (e.pointerType === 'touch') return; // en pantallas táctiles se abre al tocar
    const pt = tipPoint(e);
    if (pt) setAreaTip((cur) => (cur?.pinned ? cur : { ...pt, pinned: false }));
  };
  const areaTipOff = () => setAreaTip((cur) => (cur?.pinned ? cur : null));
  const areaTipPin = (e: React.MouseEvent<SVGElement>) => {
    const pt = tipPoint(e);
    if (pt) setAreaTip((cur) => (cur?.pinned ? null : { ...pt, pinned: true }));
  };
  useEffect(() => { if (!areasOn) setAreaTip(null); }, [areasOn, sceneKey]);
  useEffect(() => {
    if (!areaTip?.pinned) return;
    const off = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setAreaTip(null); };
    document.addEventListener('keydown', off);
    return () => document.removeEventListener('keydown', off);
  }, [areaTip?.pinned]);

  /* Posición en pantalla de lo anclado al mapa */
  const at = (lonlat: [number, number]) => {
    const p = projection(lonlat);
    return p ? ([t.applyX(p[0]), t.applyY(p[1])] as [number, number]) : null;
  };
  // Rótulos de la atribución administrativa: primero (representación principal); los de las divisiones actuales se colocan después, sin pisarlos.
  const attrLabels = attr && t.k < 6 && settlements.length < 3 && !areasOn ? visibleProvLabels(attrBoxes, t, compact, insets, width, height, obstacles, compact ? { max: 9 } : {}) : [];
  // Referencias territoriales 7T aplicables a la fecha (nivel 3): reservan su lugar para que los nombres actuales no las pisen.
  const terrPoints = useMemo(() => territorialLabelPoints(props.territory ?? [], projection), [props.territory, projection]); // una vez por (capas, proyección), no por cuadro de zoom
  const terrRects = terrPoints.map((p) => labelRect({ name: p.text, x: t.applyX(p.at[0]), y: t.applyY(p.at[1]) }));
  const ringAt = focus && focus.ring ? at(focus.center) : null;
  /* E19 · F4: el anillo de foco es una marca de pantalla pequeña (no un área): radio fijo de 16 px, sin relleno (estilo en mapa-historico.css). */
  const RING_R = 16, RING_GAP = RING_R + 22;
  const seaOpacity = Math.max(0, Math.min(1, (2.4 - t.k) / 1.2));
  const gratOpacity = Math.max(0.25, Math.min(1, 2.2 / t.k));
  /* E17: el rótulo del anillo de enfoque («Puerto Argentino / Stanley · referencia actual») cae por defecto DEBAJO del anillo; cuando no queda lugar libre (pantallas bajas o angostas:
     chocaba con el texto de la escena) pasa ARRIBA. Su caja se reserva antes que los rótulos de ciudades y el de «Islas Malvinas», para que no se superpongan. */
  const ringText0 = focus ? { label: focus.label.replace(/ — .*$/, '').replace(/ \(.*\)$/, ''), sub: focus.sub } : null;
  const mapBottom = height - insets.bottom;
  // Lugar libre bajo y sobre el anillo (zona de mapa que deja la interfaz). Dos líneas necesitan ~40 px; una sola, ~22 px.
  const overX = (o: [number, number, number, number]) => !!ringAt && o[0] < ringAt[0] + 90 && o[2] > ringAt[0] - 90;
  const floor = ringAt ? Math.min(mapBottom + 6, ...obstacles.filter((o) => overX(o) && o[1] > ringAt[1] + 20).map((o) => o[1])) : 0;
  const ceil = ringAt ? Math.max(insets.top - 6, ...obstacles.filter((o) => overX(o) && o[3] < ringAt[1] - 20).map((o) => o[3])) : 0;
  const roomBelow = ringAt ? floor - (ringAt[1] + RING_GAP) : 0;
  const roomAbove = ringAt ? ringAt[1] - RING_GAP - ceil : 0;
  const ringSide: 'below' | 'above' | null = !ringAt ? 'below' : !compact || roomBelow >= 40 ? 'below' : roomAbove >= 40 ? 'above' : roomBelow >= 22 ? 'below' : roomAbove >= 22 ? 'above' : null;
  // Si solo cabe una línea (pantallas angostas y bajas) se rotula el nombre y se omite la aclaración «referencia actual», que sigue en el texto de la escena.
  const ringTwoLines = !ringAt || !compact || (ringSide === 'below' ? roomBelow : roomAbove) >= 40;
  const ringText = ringText0 && ringSide ? { label: ringText0.label, sub: ringTwoLines ? ringText0.sub : '' } : null;
  const ringBelow = ringSide !== 'above';
  const ringLabelY = ringBelow ? RING_R + 24 : ringTwoLines ? -(RING_R + 44) : -(RING_R + 26);
  const ringSubY = ringBelow ? RING_R + 40 : -(RING_R + 26);
  const ringLabelBox: [number, number, number, number] | null = ringAt && ringText
    ? (() => {
        const w = Math.min(width - 8, Math.max(ringText.label.length * 9.6, ringText.sub.length * 7.4) + 12);
        // SVG y marca la línea base: reservar también el ascenso, no empezar la caja debajo del texto.
        return [ringAt[0] - w / 2, ringAt[1] + ringLabelY - 20, ringAt[0] + w / 2, ringAt[1] + (ringText.sub ? ringSubY : ringLabelY) + 6];
      })()
    : null;

  /* Ciudades de referencia: las de la escena se resuelven primero (tienen prioridad para su rótulo) y se dibujan encima. Cada rótulo prueba cuatro
     posiciones alrededor de su marcador y se omite si todas pisan a otro rótulo o a otro marcador. `boxes` también lo usan los rótulos de la base física. */
  const layout = (() => {
    const boxes: Array<[number, number, number, number]> = [...obstacles, ...(ringLabelBox ? [ringLabelBox] : [])];
    const hit = (b: [number, number, number, number]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const inView = (x: number, y: number, m = 10) => x >= insets.left - m && x <= width - insets.right + m && y >= insets.top - m && y <= height - insets.bottom + m;
    const covered = (x: number, y: number) => obstacles.some((o) => x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3]);
    const placed = settlements.flatMap((c) => {
      const p = at([c.lon, c.lat]);
      return p && inView(p[0], p[1]) && !covered(p[0], p[1]) ? [{ c, p }] : [];
    });
    placed.forEach(({ p }) => boxes.push([p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7]));
    /* E17: el rótulo «Islas Malvinas» prueba varias posiciones alrededor del archipiélago y reserva su caja: ya no pisa marcadores, el rótulo del anillo ni los nombres de ciudades. */
    let malvinasLabel: { x: number; y: number; anchor: 'start' | 'end' | 'middle' } | null = null;
    if (highlightMalvinas && shapes.malvinasBox) {
      const [[bx0, by0], [bx1, by1]] = shapes.malvinasBox;
      const x0 = t.applyX(bx0), x1 = t.applyX(bx1), y0 = t.applyY(by0), y1 = t.applyY(by1);
      const midY = (y0 + y1) / 2;
      const w = 118;
      const cands: Array<{ x: number; y: number; anchor: 'start' | 'end' | 'middle' }> = [
        { x: x1 + 16, y: midY, anchor: 'start' },
        { x: x1 + 16, y: Math.min(y0, midY) - 10, anchor: 'start' },
        { x: x0 - 16, y: midY, anchor: 'end' },
        { x: (x0 + x1) / 2, y: Math.min(y0, y1) - 14, anchor: 'middle' },
        { x: x1 + 16, y: Math.max(y0, y1) + 14, anchor: 'start' },
        { x: (x0 + x1) / 2, y: Math.max(y0, y1) + 22, anchor: 'middle' },
      ];
      const boxOf = (c: (typeof cands)[number]): [number, number, number, number] => c.anchor === 'start' ? [c.x - 2, c.y - 17, c.x + w, c.y + 6] : c.anchor === 'end' ? [c.x - w, c.y - 17, c.x + 2, c.y + 6] : [c.x - w / 2, c.y - 17, c.x + w / 2, c.y + 6];
      const fits = (c: (typeof cands)[number]) => { const b = boxOf(c); return b[0] >= 2 && b[2] <= width - 2 && !hit(b); };
      malvinasLabel = cands.find(fits) ?? cands[0]!;
      boxes.push(boxOf(malvinasLabel));
    }
    const ordered = [...placed].sort((a, b) => Number(b.c.kind === 'scene') - Number(a.c.kind === 'scene'));
    const labelled = new Map<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }>();
    for (const { c, p } of ordered) {
      if (focus?.spec.pointId === c.pointId && focus.ring) continue;
      const w = (c.name.length + (c.year ? c.year.length + 3 : 0)) * 6.5 + 6;
      const tries: Array<{ dx: number; dy: number; anchor: 'start' | 'end' | 'middle'; box: [number, number, number, number] }> = [
        { dx: 9, dy: 4, anchor: 'start', box: [p[0] + 8, p[1] - 9, p[0] + 9 + w, p[1] + 8] },
        { dx: -9, dy: 4, anchor: 'end', box: [p[0] - 9 - w, p[1] - 9, p[0] - 8, p[1] + 8] },
        { dx: 0, dy: -11, anchor: 'middle', box: [p[0] - w / 2, p[1] - 24, p[0] + w / 2, p[1] - 8] },
        { dx: 0, dy: 20, anchor: 'middle', box: [p[0] - w / 2, p[1] + 8, p[0] + w / 2, p[1] + 24] },
      ];
      const ok = tries.find((tr) => tr.box[0] >= 4 && tr.box[2] <= width - 4 && !hit(tr.box));
      if (!ok) continue;
      boxes.push(ok.box);
      labelled.set(c.pointId, { dx: ok.dx, dy: ok.dy, anchor: ok.anchor });
    }
    return { placed, labelled, boxes, malvinasLabel };
  })();

  const sequenceActive = (props.processes ?? []).some(p => p.sequenceSeat);
  /* Localizaciones (7B-1): referencias de hoy, fichas de región y rótulo del cauce actual, sin pisar controles, ciudades ni rótulos. */
  const placeShown = !placeLayer || census ? null : layoutPlaces({
    glyphs: placeLayer.glyphs,
    tags: sequenceActive ? placeLayer.tags.filter(t => t.current) : placeLayer.tags,
    at,
    obstacles,
    boxes: layout.boxes,
    view: { left: insets.left, top: insets.top, right: width - insets.right, bottom: height - insets.bottom },
    compact,
    river: riverHL ? { at: at(riverHL.anchor), label: riverHL.label } : undefined,
  });

  /* Lugares indígenas (7B-2): se proyectan, se agrupan los que se superponen y se rotulan sin pisar controles, ciudades ni fichas. Nunca dibujan un área. */
  const normName = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const siteShown = !sites || census ? null : layoutSites({
    markers: sites.markers,
    at,
    obstacles,
    boxes: placeShown?.boxes ?? layout.boxes,
    view: { left: insets.left, top: insets.top, right: width - insets.right, bottom: height - insets.bottom },
    compact,
  });
  /* E18 · capas 2, 3 y 5: después de las ciudades de la escena, las localizaciones y los lugares indígenas (que tienen prioridad de rótulo); sus
     marcadores se dibujan debajo de los de la escena. Con un corte censal, sin rótulos (las unidades y sus nombres ya ocupan el mapa). */
  const processLayout = layoutProcesses(props.processes ?? [], at, obstacles, [insets.left, insets.top, width - insets.right, height - insets.bottom], compact, [...(siteShown?.boxes ?? placeShown?.boxes ?? layout.boxes), ...attrLabels.map((l) => labelRect(l, compact ? COMPACT_LABEL.charW : 4.2))]);
  const cityUnder = new Set((props.historical?.ciudades ?? []).filter((c) => c.bajoAcontecimiento && c.estado !== 'antecedente').map((c) => c.puntoId));
  const histLayout = props.historical ? layoutHistorical({
    // Estos asientos ya tienen signos regionales en el énfasis: solo el par actual.
    // Se conserva intacta la consulta semántica y todas las demás ciudades vigentes.
    capas: (props.processes ?? []).some(p => p.sequenceSeat) ? { ...props.historical, ciudades: props.historical.ciudades.filter(c => !['barco-i', 'barco-ii', 'barco-iii'].includes(c.asentamiento)) } : props.historical,
    at,
    boxes: [...(siteShown?.boxes ?? placeShown?.boxes ?? layout.boxes), ...attrLabels.map((l) => labelRect(l, compact ? COMPACT_LABEL.charW : 4.2)), ...processLayout.boxes],
    obstacles,
    view: { left: insets.left, top: insets.top, right: width - insets.right, bottom: height - insets.bottom },
    compact,
    quiet: !!census,
  }) : null;
  const badgeItems = !sites?.badges || !provinces || census || t.k >= 5 ? [] : provinces.labels.flatMap((l) => {
    const agg = sites.badges!.find((b) => normName(b.name) === normName(l.name));
    const pt = agg ? at(l.at) : null;
    if (!agg || !pt || !Number.isFinite(pt[0]) || pt[0] < insets.left || pt[0] > width - insets.right || pt[1] < insets.top || pt[1] > height - insets.bottom) return [];
    const y = pt[1] + (showProvinces ? 16 : 0);
    const box: [number, number, number, number] = [pt[0] - 18, y - 10, pt[0] + 18, y + 10];
    if ((siteShown?.boxes ?? placeShown?.boxes ?? layout.boxes).some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) return [];
    return [{ name: agg.name, x: pt[0], y, total: agg.total, withCoordinates: agg.withCoordinates }];
  });

  /* Rótulos de regiones físicas de la base: tenues, solo en una banda de zoom, nunca con un corte censal y nunca sobre marcadores, rótulos o controles. */
  const baseLabels = !base || census ? [] : base.labels.flatMap((l) => {
    if (t.k < l.minK || t.k > l.maxK) return [];
    const x = t.applyX(l.at[0]);
    const y = t.applyY(l.at[1]);
    const w = l.text.length * 10 + 12;
    const box: [number, number, number, number] = l.rot === 0 ? [x - w / 2, y - 12, x + w / 2, y + 8] : [x - 12, y - w / 2, x + 8, y + w / 2];
    if (x < insets.left + 12 || x > width - insets.right - 12 || y < insets.top + 12 || y > height - insets.bottom - 12) return [];
    if (areasOn || (histLayout?.boxes ?? placeShown?.boxes ?? layout.boxes).some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) return [];
    if (ringAt && Math.hypot(ringAt[0] - x, ringAt[1] - y) < 120) return [];
    return [{ ...l, x, y }];
  });

  const frameKind = focus ? 'focus' : 'overview';
  return (
    <div className="sx-map" ref={rootRef} data-testid="story-map" data-camera={camera} data-frame={frameKind} data-zoom={t.k.toFixed(3)} data-scene={sceneKey} data-process-plan={(props.processes ?? []).map((p) => p.id).sort().join(' ')} data-geobase={base ? 'ready' : 'absent'} data-insets={`${insets.top},${insets.right},${insets.bottom},${insets.left}`}>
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
          onPointerDown={(e) => { pointerFocus.current = true; if (!(e.target as Element).classList?.contains('sx-area')) setAreaTip((cur) => (cur?.pinned ? null : cur)); }}
          onBlur={() => { pointerFocus.current = false; }}
          data-testid="story-svg"
        >
          <defs>
            {/* Trama de grabado de tamaño fijo en pantalla (se contrarresta el zoom): textura, no dato. */}
            <pattern id="sx-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / t.k}) rotate(38)`}>
              <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(236 225 196 / 0.09)" strokeWidth="1" />
            </pattern>
            {/* Mancha difusa: núcleo suave y caída progresiva hasta cero (sin borde). El color solo distingue zonas; no es un dato */}
            {AREA_TINTS.map((c, i) => (
              <radialGradient key={i} id={`sx-blob-${i}`} cx="50%" cy="50%" r="50%">
                {BLOB_STOPS.map(([o, a]) => <stop key={o} offset={`${o * 100}%`} stopColor={c} stopOpacity={a} />)}
              </radialGradient>
            ))}
            {/* Respaldo vectorial (sin canvas): el degradado se difumina hacia el contorno actual con una máscara. Es un recurso de COMPOSICIÓN,
                no una afirmación histórica: no significa que la presencia indígena terminara en las fronteras actuales. */}
            {lobes.length > 0 && !areasImage && (
              <>
                <filter id="sx-areas-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blurStd} /></filter>
                <mask id="sx-areas-mask" maskUnits="userSpaceOnUse" x={-width} y={-height} width={width * 3} height={height * 3}>
                  <g filter="url(#sx-areas-soft)"><path d={areasMask} fill="#fff" fillRule="evenodd" data-source-year="1869" /></g>
                </mask>
              </>
            )}
          </defs>
          <g transform={t.toString()} data-testid="story-world">
            <g className="sx-grat" style={{ opacity: gratOpacity }} aria-hidden="true">
              <path d={grat.minor} className="sx-grat__minor" vectorEffect="non-scaling-stroke" />
              <path d={grat.major} className="sx-grat__major" vectorEffect="non-scaling-stroke" />
            </g>
            {/* BASE FÍSICA (7A), capa inferior: tierra de Sudamérica como contexto tenue. Geografía actual de orientación: sin fronteras políticas y bajo todo lo demás. */}
            {base && (
              <g className="sx-base sx-base--land" data-testid="story-geobase" data-base-role="physical_base" data-tone={refTone} aria-hidden="true">
                <path d={base.land} className="sx-base__land" vectorEffect="non-scaling-stroke" data-base="tierra" />
              </g>
            )}
            {/* Capa de REFERENCIA: el contorno contemporáneo aproximado (base 2010 fundida). No es ninguna frontera de época. */}
            <g className="sx-ref" data-testid="story-reference" data-layer-role="contemporary_reference" data-attribution={attr ? 'true' : undefined} data-tone={refTone} data-emphasis={emphasizeReference ? 'theme' : showProvinces ? 'requested' : 'none'}>
              {/* El resplandor es decorativo y el trazo ancho es lo más caro de pintar: solo se dibuja en la vista general. */}
              {/* E18 · capa 1: silueta del territorio argentino actual, siempre (desde la primera escena), independiente del interruptor de límites
                  actuales y de los estados históricos. Solo tinte, sin trazo: no dibuja ninguna línea de frontera. Costa y ríos quedan encima. */}
              {!emphasizeReference && shapes.land && <path d={shapes.land} className="sx-silueta" data-ref="silhouette" data-testid="ref-silhouette" data-role="geographic_reference" />}
              {!emphasizeReference && shapes.island && <path d={shapes.island} className="sx-silueta sx-silueta--island" data-ref="silhouette-island" />}
              {emphasizeReference && t.k < 2.5 && <path d={shapes.land + shapes.island} className="sx-ref__halo" vectorEffect="non-scaling-stroke" data-ref="halo" />}
              <path d={shapes.land} className="sx-ref__land" vectorEffect="non-scaling-stroke" data-ref="land" />
              <path d={shapes.island} className="sx-ref__land sx-ref__land--island" vectorEffect="non-scaling-stroke" data-ref="island" />
              {emphasizeReference && <path d={shapes.land} fill="url(#sx-hatch)" stroke="none" data-ref="hatch" />}
              {emphasizeReference && <path d={shapes.island} fill="url(#sx-hatch)" stroke="none" data-ref="hatch" />}
              {/* BASE FÍSICA (7A), agua: lagos naturales y ríos principales, sobre el relleno del contorno y bajo marcadores, manchas y capas temáticas. Los ríos se
                  muestran por escalones de importancia según el zoom. Trazo actual: no indica el curso de un río en ninguna época. */}
              {base && (
                <g className="sx-base sx-base--water" data-testid="story-geobase-water" data-base-role="physical_base" data-tone={refTone} aria-hidden="true">
                  <path d={base.lakes} className="sx-base__lake" vectorEffect="non-scaling-stroke" data-base="lagos" />
                  {riverHL && <path d={riverHL.d} className="sx-place-river" vectorEffect="non-scaling-stroke" data-testid="place-river" />}
                  {base.tiers.map((tier) => t.k >= tier.minK && tier.d && <path key={tier.id} d={tier.d} className={`sx-base__river sx-base__river--${tier.id}`} vectorEffect="non-scaling-stroke" data-base="rios" data-tier={tier.id} />)}
                </g>
              )}
              {/* Presencia indígena: ilustración aproximada. Categoría propia: no es jurisdicción, ni frontera, ni referencia actual. */}
              {lobes.length > 0 && (
                <g className="sx-areas" data-testid="story-indigenous" data-on={areasOn} data-kind="esquema-provisional" data-render={areasImage ? 'imagen' : 'vectorial'} mask={areasImage ? undefined : 'url(#sx-areas-mask)'} aria-hidden="true">
                  {areasImage && <image className="sx-areas__img" href={areasImage} x={0} y={0} width={width} height={height} preserveAspectRatio="none" style={{ opacity: areasOn ? 1 : 0 }} />}
                  {lobes.map((l) => (
                    <ellipse
                      key={l.key}
                      className="sx-area"
                      data-state={areasOn ? 'full' : 'hidden'}
                      cx={l.cx}
                      cy={l.cy}
                      rx={l.rx}
                      ry={l.ry}
                      transform={`rotate(${l.rot} ${l.cx} ${l.cy})`}
                      fill={areasImage ? 'transparent' : `url(#sx-blob-${l.gi % AREA_TINTS.length})`}
                      style={{ opacity: areasOn ? 1 : 0, pointerEvents: areasOn ? 'all' : 'none' }}
                      onPointerEnter={areaTipOn}
                      onPointerMove={areaTipOn}
                      onPointerLeave={areaTipOff}
                      onClick={areaTipPin}
                    />
                  ))}
                </g>
              )}
              {!census && !attr && showProvinces && provPath && (
                <path d={provPath} className="sx-prov" data-tone={refTone} vectorEffect="non-scaling-stroke" data-ref="provincias" data-testid="story-provinces" />
              )}
              {highlightMalvinas && shapes.malvinas && (
                <path d={shapes.malvinas} className="sx-malvinas" vectorEffect="non-scaling-stroke" data-testid="story-malvinas" />
              )}
            </g>
            {attr && attrPaths && <AttributionLayer doc={attr} built={attrPaths} use={props.attributionUse ?? undefined} parcial={props.attributionContrato ?? null} />}
            {props.continuity && [...new Set(props.continuity.items.map(r=>r.corte))].map(corte=><ContinuityReferenceLayer key={corte} corte={corte} file={props.continuity!.items.find(r=>r.corte===corte)!.file} items={props.continuity!.items.filter(r=>r.corte===corte)} projection={projection} dataBase={props.continuity!.dataBase} fetchImpl={props.continuity!.fetchImpl}/>)}
            {census?.fc && <CensusLayer key={census.layerId} view={census} projection={projection} />}
            {/* Jerarquía del corte censal: 1) contorno de referencia del país, 2) límites provinciales ACTUALES (opcionales), 3) unidades estadísticas
                en trazo fino y tenue. Ninguna línea de este grupo es una frontera política de la época. */}
            {census?.fc && !showProvinces && <g className="sx-census-frame" data-quiet={attr ? 'true' : undefined} data-testid="census-frame" pointerEvents="none" aria-hidden="true"><path d={shapes.land} vectorEffect="non-scaling-stroke" /><path d={shapes.island} vectorEffect="non-scaling-stroke" className="sx-census-frame__island" /></g>}
            {census && showProvinces && provPath && !attr && <path d={provPath} className="sx-prov sx-prov--census" vectorEffect="non-scaling-stroke" data-testid="census-provinces" pointerEvents="none" />}
            {showProvinces && attr && currentExtra && currentExtra.d && <path d={currentExtra.d} className={census ? 'sx-prov sx-prov--census sx-prov--secondary' : 'sx-prov sx-prov--secondary'} vectorEffect="non-scaling-stroke" data-testid={census ? 'census-provinces' : 'story-provinces'} data-deduped={currentExtra.omitted} data-total={currentExtra.total} pointerEvents="none" />}
            {/* Política de época independiente del censo: siempre encima de sus subdivisiones. */}
            {props.territory && <TerritorialLayer drawings={props.territory} projection={projection} scale={t.k} currentReferenceEnabled={showProvinces} />}
          </g>

          <g className="sx-seas" aria-hidden="true" style={{ opacity: seaOpacity }}>
            {!compact &&
              SEA_LABELS.map((l) => {
                const p = at(l.at);
                if (!p) return null;
                const angle = l.rot * Math.PI / 180, w = l.text.length * 13, h = 26;
                const dx = (Math.abs(w * Math.cos(angle)) + Math.abs(h * Math.sin(angle))) / 2, dy = (Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle))) / 2;
                if (processLayout.boxes.some((o) => p[0] - dx < o[2] && p[0] + dx > o[0] && p[1] - dy < o[3] && p[1] + dy > o[1])) return null;
                return <text key={l.text} x={p[0]} y={p[1]} transform={`rotate(${l.rot} ${p[0]} ${p[1]})`} textAnchor="middle">{l.text}</text>;
              })}
          </g>
          {baseLabels.length > 0 && (
            <g className="sx-baselabels" aria-hidden="true" data-testid="story-geobase-labels">
              {baseLabels.map((l) => <text key={l.id} x={l.x} y={l.y} textAnchor="middle" transform={l.rot ? `rotate(${l.rot} ${l.x} ${l.y})` : undefined}>{l.text}</text>)}
            </g>
          )}
          {attr && t.k < 6 && settlements.length < 3 && !areasOn && (
            <g className="sx-attrlabels" aria-hidden="true" data-testid="attribution-labels">
              {attrLabels.map((l) => <text key={l.name} x={l.x} y={l.y} textAnchor="middle" data-cat={attrBoxes.find((b) => b.name === l.name)?.cat}>{l.name}</text>)}
            </g>
          )}
          {showProvinces && t.k < 6 && settlements.length < 3 && !areasOn && (
            <g className="sx-provlabels" data-secondary={attr ? 'true' : undefined} aria-hidden="true" data-testid="story-province-labels">
              {visibleProvLabels(attr ? provBoxes.filter((b) => !attrBoxes.some((a) => a.name.toLowerCase() === b.name.toLowerCase())).map((b) => ({ ...b, name: `${b.name} · hoy` })) : provBoxes, t, compact, insets, width, height, [...obstacles, ...attrLabels.map((l) => labelRect(l, compact ? COMPACT_LABEL.charW : 4.2)), ...terrRects], compact ? { max: 6 } : {}).map((l) => <text key={l.name} x={l.x} y={l.y} textAnchor="middle" data-current={attr ? 'true' : undefined}>{l.name}</text>)}
            </g>
          )}
          <g className="sx-geo" aria-hidden="true">
            {GEO_LABELS.map((l) => {
              const p = at(l.at);
              return p && t.k >= l.minK ? <text key={l.text} x={p[0]} y={p[1]} transform={`rotate(${l.rot} ${p[0]} ${p[1]})`} textAnchor="middle">{l.text}</text> : null;
            })}
          </g>

          {/* E19 · capas 2 (relaciones) y 3 (ciudades y sedes) debajo de los acontecimientos; sus rótulos van arriba, en la capa 6. */}
          {histLayout && <HistoricalLayers layout={histLayout} part="marcas" />}
          <NarrativeProcessLayer marks={processLayout.marks} existingGlyphs={new Set(settlements.filter((s) => s.icon).map((s) => s.pointId))} clip={[insets.left, insets.top, width - insets.right, height - insets.bottom]} obstacles={obstacles} />

          {settlements.length > 0 && (
            <g className="sx-settlements" data-testid="story-settlements" aria-hidden="true">
              {[...layout.placed].sort((a, b) => Number(a.c.kind === 'scene') - Number(b.c.kind === 'scene')).map(({ c, p }) => {
                const lab = layout.labelled.get(c.pointId);
                const site = c.clase === 'emplazamiento_comprobado';
                return (
                  <g key={c.pointId} className="sx-city" data-kind={c.kind} data-class={site ? 'emplazamiento' : 'referencia'} data-icon={c.icon ?? undefined} data-insignia={c.icon === 'batalla' && cityUnder.has(c.pointId) ? 'desplazada' : undefined} data-testid={`settlement-${c.pointId}`} transform={`translate(${p[0]} ${p[1]})`}>
                    {/* E19 · BT: sobre una ciudad vigente, el glifo de batalla es una INSIGNIA desplazada en pantalla (no ubica el campo de batalla); la ciudad queda visible debajo. */}
                    {c.icon === 'batalla' && cityUnder.has(c.pointId) ? <g transform="translate(11 -11) scale(0.8)"><line className="sx-city__leader" x1={-13} y1={13} x2={-5} y2={5} /><EventGlyph kind={c.icon} /></g>
                      : c.icon ? <EventGlyph kind={c.icon} /> : site ? <rect className="sx-city__dot" x={-4} y={-4} width={8} height={8} transform="rotate(45)" /> : <circle className="sx-city__dot" r={c.kind === 'scene' ? 4.2 : 3} />}
                    {lab && (
                      <text x={lab.dx} y={lab.dy} textAnchor={lab.anchor}>
                        {c.name}{c.year && <><tspan className="sx-city__sep">{' · '}</tspan><tspan className="sx-city__year">{c.year}</tspan></>}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {histLayout && <HistoricalLayers layout={histLayout} part="rotulos" />}
          {props.antes?.regiones.map((r) => {
            const p = at(r.coordenadas);
            if (!p) return null;
            const select = () => props.antes?.onSelect(r.id);
            return <g key={r.id} className="sx-antes-mark" transform={`translate(${p[0]} ${p[1]})`} role="button" tabIndex={0} aria-label={`${r.nombre}: referencia regional orientativa`} aria-pressed={props.antes?.selected === r.id} data-testid={`antes-mapa-${r.id}`} onClick={select} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); select(); } }}>
              <circle r={7} /><text x={12} y={4}>{r.nombre}</text>
            </g>;
          })}

          {placeShown?.river && riverHL && (
            <text className="sx-place-river__label" x={placeShown.river.x} y={placeShown.river.y} textAnchor={placeShown.river.anchor} aria-hidden="true" data-testid="place-river-label">{riverHL.label}</text>
          )}
          {placeShown && (
            <PlacesLayer compact={compact} markers={placeShown.markers} tags={placeShown.tags} pxPerMeter={(lat) => { const a = projection([0, lat]); const b = projection([0, lat + 0.001]); return a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) * t.k / 111.32 : 0; }} />
          )}

          {sites && (siteShown || badgeItems.length > 0) && (
            <SitesLayer singles={siteShown?.singles ?? []} clusters={siteShown?.clusters ?? []} selectedId={sites.selectedId} onSelect={sites.onSelect} onCluster={sites.onCluster} badges={badgeItems} />
          )}

          {layout.malvinasLabel && (
            <text className="sx-malvinas-label" x={layout.malvinasLabel.x} y={layout.malvinasLabel.y} textAnchor={layout.malvinasLabel.anchor} aria-hidden="true">Islas Malvinas</text>
          )}

          {/* Anillo de enfoque: tamaño fijo en pantalla. NO es un marcador de sitio ni un área: indica hacia dónde mira la cámara. */}
          {ringAt && focus && (
            <g className="sx-ring" transform={`translate(${ringAt[0]} ${ringAt[1]})`} data-testid="story-ring" aria-hidden="true">
              <circle r={RING_R} className="sx-ring__pulse" />
              <circle r={RING_R} className="sx-ring__line" data-radio-px={RING_R} />
              {ringText && <text x={0} y={ringLabelY} textAnchor="middle" className="sx-ring__label" data-testid="ring-label" data-side={ringBelow ? 'below' : 'above'}>{ringText.label}</text>}
              {ringText && ringText.sub && <text x={0} y={ringSubY} textAnchor="middle" className="sx-ring__sub">{ringText.sub}</text>}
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
      {__BUILD_MODE__ !== 'public' && areaTip && areasOn && (
        <div className="sx-areatip" data-pinned={areaTip.pinned} style={{ left: Math.max(10, Math.min(areaTip.x + 14, width - Math.min(320, width - 20) - 10)), top: Math.max(8, areaTip.y - 8) }} role="tooltip" data-testid="areas-tip">
          <ProvisionalCard />
          {areaTip.pinned && <button type="button" className="sx-link" onClick={() => setAreaTip(null)}>Cerrar</button>}
        </div>
      )}
      {/* Columna compacta de controles junto al borde derecho: primero las capas opcionales, después la cámara. Sin recuadro común. */}
      <div className="sx-map__controls" role="group" aria-label="Controles del mapa" data-testid="story-controls">
        {controlsExtra}
        {provincesOffered && (
          <button
            type="button"
            role="switch"
            aria-checked={showProvinces}
            className="sx-tog sx-ctl--toggle"
            onClick={onToggleProvinces}
            disabled={!provinces}
            aria-label="Mostrar límites actuales" data-testid="toggle-limites"
            title="Divisiones provinciales de HOY, solo de referencia: nunca son fronteras de la época. No afecta a las capas históricas."
          >
            <span className="sx-tog__icon" aria-hidden="true"><Icon><path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14" /></Icon></span>
            <span className="sx-tog__label"><span className="sx-long">Mostrar límites actuales</span><span className="sx-short" aria-hidden="true">Límites</span></span>
            <span className="sx-ctl__mark" aria-hidden="true" />
          </button>
        )}
        {reviewControls}
        <div className="sx-map__nav" role="group" aria-label="Cámara del mapa">
          <button type="button" className="sx-ctl" onClick={() => zoomBy(1.5)} aria-label="Acercar" data-tip="Acercar"><Icon><path d="M12 5v14M5 12h14" /></Icon></button>
          <button type="button" className="sx-ctl" onClick={() => zoomBy(1 / 1.5)} aria-label="Alejar" data-tip="Alejar"><Icon><path d="M5 12h14" /></Icon></button>
          <button type="button" className="sx-ctl" onClick={toOverview} data-testid="cam-overview" disabled={!ready} aria-label="Vista general" data-tip="Vista general"><Icon><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Icon></button>
          <button
            type="button"
            className="sx-ctl"
            onClick={toScene}
            data-testid="cam-scene"
            disabled={!ready || camera === 'framed'}
            aria-label="Volver al encuadre"
            data-tip={camera === 'free' ? 'Volver al encuadre de la escena' : 'Volver al encuadre'}
            title={camera === 'free' ? FREE_TIP : undefined}
          ><Icon><circle cx="12" cy="12" r="4" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /></Icon></button>
        </div>
        {onToggleGuided && (
          <button type="button" className="sx-ctl--read" onClick={onToggleGuided} data-testid="guided-toggle" aria-pressed={!freeExploration} aria-label={freeExploration ? 'Volver al recorrido guiado' : 'Explorar sin narración'} data-tip={freeExploration ? 'Volver al recorrido guiado' : 'Explorar sin narración'}>
            <span className="sx-read__icon" aria-hidden="true">{freeExploration ? <Icon><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" /></Icon> : <Icon><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Icon>}</span>
            <span className="sx-read__label">{freeExploration ? 'Volver al recorrido guiado' : 'Explorar sin narración'}</span>
          </button>
        )}
      </div>
      <p className="sr-only">
        Con el mapa enfocado: flechas para desplazar, más y menos para acercar o alejar, cero para volver al encuadre de la escena.
        La cámara mueve la vista; no dibuja fronteras.
      </p>
    </div>
  );
}

/** Iconos de trazo de los controles de cámara: decorativos; cada botón conserva su nombre accesible. */
function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>;
}

export const MemoStoryMap = memo(StoryMap);

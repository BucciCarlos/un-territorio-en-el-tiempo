/**
 * Escenas de la historia (Fases 6H–6J): la estructura narrativa 6G (7 capítulos, 20 escenas maestras y 10 pasos de Malvinas),
 * los destinos de cámara de 6I y los acontecimientos de 6C–6F (y las fichas 5D). Todo texto sale de esos paquetes; aquí solo se
 * elige qué se lee primero. PROPUESTA EN REVISIÓN: ninguna escena ni acontecimiento está aprobado. Donde falta información la
 * escena lo dice; no se completa ni se inventa.
 */
import type { EditorialData } from '../domain/editorial';
import type { NarrativePackage, NarrativeScene } from '../domain/narrative';
import type { EventRecord, EventState, NarrativeEventsPackage } from '../domain/narrativeEvents';
import type { GeoPoint, HumanDecision, NarrativeGeoPackage, SceneGeoClass } from '../domain/narrativeGeo';
import type { ChipCorrection, CorrectionGroup, NarrativeCorrectionsPackage, SceneCorrection } from '../domain/narrativeCorrections';
import { romanOf } from '../history/model';
import type { FrameSpec } from './frames';
import type { ResourcesPackage } from '../domain/resources';
import { settlementsFor } from './layers';
import { placeForScene, type PlacesPackage } from '../domain/places';

/** Un acontecimiento de la escena: se puede enfocar (cámara al destino 6I si lo hay) y abrir su ficha. */
export interface SceneEvent {
  key: string;
  id: string;
  pkg: string;
  title: string;
  /** Fecha tal como la escribe el paquete de origen (con sus reservas). */
  date: string;
  /** Año para el chip (o «·» si no se puede leer). */
  year: string;
  state: EventState;
  /** Síntesis corta para la escena (el texto completo está en la ficha). */
  synthesis: string;
  record: EventRecord;
  /** Destino de cámara 6I del acontecimiento (`null`: la cámara no se mueve). */
  frame: FrameSpec | null;
  /** Clase del destino 6I o motivo de su ausencia. */
  place: { label: string | null; note: string; noteShort: string; clase: GeoPoint['clase'] | 'sin_destino' | 'pendiente' };
  hasFicha: boolean;
  editorialId?: string;
  retained?: boolean;
  /** Intervención de 6L sobre este chip (fecha, síntesis o reserva propuestas). PROPUESTA: no aprobada. */
  correction?: ChipCorrection;
}

export interface SceneGeoInfo {
  clase: SceneGeoClass;
  modo: string;
  principalId: string | null;
  motivoSinAncla: string | null;
  decisiones: HumanDecision[];
}

export interface Scene {
  id: string;
  index: number;
  kind: 'master' | 'nested';
  chapterId: string;
  chapterOrder: number;
  chapterTitle: string;
  chapterShort: string;
  chapterCount: number;
  /** Gran período 5D (gp-1 … gp-7). */
  periodId: string;
  /** Orden del capítulo (1–7): decide la atmósfera visual. */
  tone: number;
  roman: string;
  /** «Capítulo 3 de 6 · …» (largo) y su versión corta para pantallas angostas. */
  kicker: string;
  kickerShort: string;
  /** Posición: «Escena 8 de 20» o «Paso 3 de 10». */
  position: string;
  /** Texto grande de la escena: año o rango de años. */
  display: string;
  displaySize: 'year' | 'span' | 'word';
  /** Fecha tal como la escribe 6G (con su precisión y reservas). */
  dateLine: string;
  title: string;
  synthesis: string;
  comprehension: string;
  expand: string;
  protagonists: string[];
  /** Acontecimientos de la escena (6G + 6C–6F + fichas 5D), sin duplicados. */
  events: SceneEvent[];
  map: NarrativeScene['map'];
  rights: string;
  review: Record<string, string>;
  place: { label: string | null; note: string; noteShort: string; framed: boolean };
  frame: FrameSpec;
  /** ¿Se muestran por defecto los límites provinciales ACTUALES de referencia? */
  provinces: boolean;
  /** Paso con contenido sobre una guerra: el recorrido avisa y ofrece saltarlo. */
  gate: { kind: 'guerra'; skipToId: string } | null;
  /** La escena tiene línea de tiempo tipográfica de símbolos patrios (pestaña «Símbolos»). */
  symbols: boolean;
  /** Lecturas ampliadas (6D) asociadas a la escena. */
  readings: string[];
  /** Recursos históricos (6O) que se consultan junto a la escena: documentos de época y fichas de evidencia (no son marcadores del mapa). */
  resources: string[];
  badge: string;
  /** Georreferenciación 6I de la escena (candidata). `null` si no se publicó. */
  geo: SceneGeoInfo | null;
  /** Dictamen editorial de 6L: A = versión textual acotada completa, B = pendiente (borrador), C = excluida. Nada está aprobado. */
  correction: SceneCorrectionInfo | null;
  /** Escena excluida de la propuesta pública por 6L: no se muestra su desarrollo ni sus acontecimientos. */
  excluded: boolean;
  /** Lugar histórico (7B-1) cuyo encuadre regional usa la escena; sus hipótesis, referencias y fuentes están en el catálogo de localizaciones. */
  placeId?: string;
  /** Secuencia documental construida solo con las unidades disponibles en este paquete. */
  continuitySteps?: Array<{ sceneId: string; title: string; shortTitle: string; date: string; order: number }>;
}

export interface SceneCorrectionInfo {
  grupo: CorrectionGroup;
  status: SceneCorrection['status'];
  /** Etiqueta corta visible junto a la escena. */
  label: string;
  /** Qué falta (solo B y C): texto de 6L sobre el problema pendiente. */
  pending: string | null;
}

/** E17: los rótulos de revisión existen solo en la vista de revisión; la compilación pública no los contiene (Vite elimina esta rama). */
const REVIEW_BUILD = __BUILD_MODE__ !== 'public';
const CORRECTION_LABEL: Record<CorrectionGroup, string> = REVIEW_BUILD
  ? {
      A: 'Texto corregido · en revisión',
      B: 'Borrador pendiente de revisión especializada',
      C: 'Escena excluida de la propuesta',
    }
  : { A: '', B: '', C: '' };
const REVIEW_BADGE: Record<CorrectionGroup | 'none', string> = REVIEW_BUILD
  ? {
      A: 'Propuesta en revisión · no aprobada',
      B: 'Borrador pendiente · no aprobada',
      C: 'Excluida de la propuesta · no aprobada',
      none: 'Propuesta en revisión · no aprobada',
    }
  : { A: '', B: '', C: '', none: '' };

const CHAPTER_SHORT: Record<string, string> = {
  'cap-1': 'Antes',
  'cap-2': 'Fundar',
  'cap-3': 'Revolución',
  'cap-4': 'Pactos',
  'cap-5': 'Estado',
  'cap-6': 'Estatutos',
  'cap-7': 'Malvinas',
};

/** Escenas donde los límites provinciales ACTUALES se muestran por defecto (en el resto están ocultos y se activan con «Mostrar límites actuales»). */
const PROVINCES_DEFAULT_CHAPTERS = new Set(['cap-6']);
const WAR_GATE_SCENE = 'malvinas-06';
const WAR_GATE_SKIP = 'malvinas-09';
/** Escenas con la línea de tiempo tipográfica de símbolos (6G: bandera, himno y sello en s07–s09). */
const SYMBOL_SCENES = new Set(['s07', 's08', 's09']);

const YEAR = /\b(1[4-9]\d\d|20\d\d)\b/;

/** Año grande o rango de la escena a partir de la fecha textual de 6G (que conserva sus reservas en la línea de fecha). */
export function bigDisplay(date: string): { display: string; size: Scene['displaySize'] } {
  const range = /^\s*(1[4-9]\d\d|20\d\d)\s*[–-]\s*(1[4-9]\d\d|20\d\d)/.exec(date);
  if (range) return { display: `${range[1]}–${range[2]}`, size: 'span' };
  const year = YEAR.exec(date);
  if (year) return { display: year[1]!, size: 'year' };
  if (/^antes/i.test(date.trim())) return { display: 'Antes', size: 'span' };
  return { display: '—', size: 'word' };
}

/** Año corto para la línea de tiempo. */
export const shortYear = (date: string) => YEAR.exec(date)?.[1] ?? (/^antes/i.test(date.trim()) ? 'Antes' : '·');

/** Nombre corto del punto: 6I agrega un calificativo tras « — » o «: » (p. ej. «Gaboto — referencia actual») que se muestra en el detalle. */
export const shortName = (name: string) => name.split(/ — |: /)[0]!.trim();

const CLASS_SUB: Record<GeoPoint['clase'], string> = {
  emplazamiento_comprobado: 'sitio comprobado',
  referencia_contextual: 'referencia actual',
  region_aproximada: 'región aproximada',
};
export const CLASS_NOTE: Record<GeoPoint['clase'], (name: string) => string> = {
  emplazamiento_comprobado: (n) => `Sitio histórico comprobado (punto representativo de un edificio o parque actual): ${n}. La cámara orienta; no señala el acto exacto.`,
  referencia_contextual: (n) => `Referencia actual: ${n}. Orienta la cámara; no es el emplazamiento histórico del hecho.`,
  region_aproximada: (n) => `Región aproximada: ${n}. Sin límites, ocupación ni posiciones dibujadas.`,
};
const CLASS_SHORT: Record<GeoPoint['clase'], string> = {
  emplazamiento_comprobado: 'Sitio comprobado (punto representativo).',
  referencia_contextual: 'Referencia actual, no el emplazamiento histórico.',
  region_aproximada: 'Región aproximada, sin límites.',
};

/** Ventana de la cámara a partir del zoom orientativo de 6I (propuesta de diseño, no precisión): 21° / zoom; más amplia si 6G pide «mantener» o una pausa. */
export function radiusFor(zoom: number | null, modo: string): number {
  const base = 21 / Math.max(1.5, zoom ?? 5);
  const r = modo === 'mantener' ? Math.max(base, 4) : modo.startsWith('pausa') ? base * 1.6 : base;
  return Math.round(Math.min(14, Math.max(1.2, r)) * 100) / 100;
}

/** Radio de un destino de acontecimiento: depende de la clase del punto (6I no da zoom por evento). */
export const eventRadius = (clase: GeoPoint['clase']) => (clase === 'emplazamiento_comprobado' ? 1.5 : clase === 'region_aproximada' ? 5 : 2.1);

export const pointFrame = (p: GeoPoint, radiusDeg: number): Extract<FrameSpec, { kind: 'point' }> => ({
  kind: 'point',
  pointId: p.id,
  center: [p.lon, p.lat],
  radiusDeg,
  ring: p.clase !== 'region_aproximada',
  placeLabel: shortName(p.name),
  sub: CLASS_SUB[p.clase],
  clase: p.clase,
  basis: `${CLASS_NOTE[p.clase](shortName(p.name))} Precisión: ${p.precision.replace(/_/g, ' ')}; método: ${p.metodo.replace(/_/g, ' ')}; confianza ${p.confianza}. ${p.justificacion}`,
});

/** Encuadres propios de acontecimientos sin coordenada (camara.json, `encuadresEventos`): vista regional centrada en el punto principal de la escena, sin marcador. */
export function encuadresRegionales(geo: NarrativeGeoPackage | undefined, sceneId: string): Record<string, FrameSpec> {
  const g = geo?.scenes[sceneId];
  const main = g?.principal ? geo?.points[g.principal] : undefined;
  if (!g || !main || !g.encuadresEventos) return {};
  return Object.fromEntries(Object.entries(g.encuadresEventos).filter(([, v]) => v.modo === 'encuadre_regional').map(([k, v]) => [k, {
    ...pointFrame(main, v.radioGrados), ring: false, placeLabel: 'Atlántico Sur', sub: 'vista regional',
    basis: `Vista regional del Atlántico Sur centrada en ${shortName(main.name)}: encuadre de navegación. No marca el acontecimiento ni implica límites ni soberanía.`,
  }]));
}

/** Síntesis corta: primera(s) oración(es) hasta ~`max` caracteres (sin cortar una oración a la mitad si puede evitarse). */
export function shortSynthesis(text: string | undefined, max = 230): string {
  const t = (text ?? '').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return end > max * 0.4 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' ')).trim()}…`;
}

function sceneEvent(rec: EventRecord, ed: EditorialData, geo: NarrativeGeoPackage | undefined, cor?: ChipCorrection, encuadre?: FrameSpec): SceneEvent {
  const edEvent = rec.editorialId ? ed.events.find((e) => e.id === rec.editorialId) : undefined;
  const cob = rec.cobertura ?? null;
  const pid = cob?.localizaciones[0];
  const point = pid && geo ? geo.points[pid] : undefined;
  let place: SceneEvent['place'];
  let frame: FrameSpec | null = null;
  if (rec.retained) {
    place = { label: null, note: 'Retenido: sin localización ni resumen hasta su verificación.', noteShort: 'Retenido: sin localización.', clase: 'sin_destino' };
  } else if (point) {
    frame = pointFrame(point, eventRadius(point.clase));
    place = { label: shortName(point.name), note: CLASS_NOTE[point.clase](shortName(point.name)), noteShort: CLASS_SHORT[point.clase], clase: point.clase };
  } else if (cob?.necesidad === 'localizacion_pendiente') {
    place = { label: null, note: 'Localización pendiente de investigación: la cámara se queda en la escena y no se propone un lugar.', noteShort: 'Localización pendiente.', clase: 'pendiente' };
  } else if (cob) {
    place = { label: null, note: 'Acto, norma o documento sin localización puntual: pausa documental; la cámara se queda en la escena.', noteShort: 'Pausa documental: sin localización puntual.', clase: 'sin_destino' };
  } else {
    place = { label: null, note: 'Sin localización asignada: la cámara se queda en la escena.', noteShort: 'Sin localización asignada.', clase: 'sin_destino' };
  }
  if (!frame && encuadre && !rec.retained) frame = encuadre;
  return {
    key: rec.key,
    id: rec.id,
    pkg: rec.pkg,
    title: edEvent?.title ?? rec.title,
    date: cor?.date ?? edEvent?.actDate.label ?? rec.date,
    year: shortYear(cor?.date ?? edEvent?.actDate.label ?? rec.date),
    state: rec.state,
    synthesis: rec.retained ? '' : shortSynthesis(cor?.summary ?? edEvent?.summary ?? rec.summary),
    record: rec,
    frame,
    place,
    hasFicha: !rec.retained,
    editorialId: rec.editorialId,
    retained: rec.retained,
    correction: cor,
  };
}

function geoFor(id: string, geo: NarrativeGeoPackage | undefined): { info: SceneGeoInfo; frame: FrameSpec; place: Scene['place'] } | null {
  const g = geo?.scenes[id];
  if (!geo || !g) return null;
  const decisiones = geo.decisiones.filter((d) => d.escena === id);
  const base: SceneGeoInfo = { clase: g.clase, modo: g.modo, principalId: g.principal, motivoSinAncla: g.motivoSinAncla, decisiones };
  if (!g.principal || g.clase === 'sin_respaldo') {
    return { info: base, frame: { kind: 'overview' }, place: { label: null, note: 'Pausa documental: esta escena no tiene un destino geográfico asignado; el mapa queda en la vista general y la escena se cuenta con texto y documentos.', noteShort: 'Pausa documental: sin destino en el mapa.', framed: false } };
  }
  const main = geo.points[g.principal]!;
  const label = shortName(main.name);
  // Encuadre conjunto (Atlántico Sur): una vista REGIONAL centrada en Malvinas que incluye el extremo sur del continente. Georgia del Sur y
  // Sandwich del Sur quedan más al este y fuera del encuadre: la capa de referencia no tiene su geometría y no se dibujan puntos sueltos en mar abierto.
  if (g.modo === 'encuadre_conjunto' && g.conjunto.length >= 2) {
    const others = g.conjunto.filter((p) => p !== g.principal).map((p) => shortName(geo.points[p]?.name ?? p));
    const frame: FrameSpec = { ...pointFrame(main, 9), ring: false, placeLabel: 'Atlántico Sur', sub: 'vista regional' };
    return {
      info: base,
      frame,
      place: { label: 'Atlántico Sur', note: `Vista regional del Atlántico Sur, centrada en ${label} y con el extremo sur del continente. ${others.join(' y ')} quedan más al este, fuera del encuadre: no hay geometría confiable de esos archipiélagos en el mapa de referencia. Sin límites ni soberanía codificados.`, noteShort: 'Vista regional, sin límites ni soberanía codificados.', framed: true },
    };
  }
  // El país entero como «región aproximada» es la vista general: se rotula como contexto, no como un destino
  if (g.principal === 'argentina') return { info: base, frame: { kind: 'overview' }, place: { label: 'Argentina actual', note: 'Vista general: el contorno actual del país como contexto (región aproximada). No es el territorio de la época.', noteShort: 'Vista general, contexto actual.', framed: false } };
  return { info: base, frame: pointFrame(main, radiusFor(g.zoom, g.modo)), place: { label, note: CLASS_NOTE[main.clase](label), noteShort: CLASS_SHORT[main.clase], framed: true } };
}

/**
 * Escenas de fundaciones: la cámara encuadra el CONJUNTO de ciudades de referencia que la escena (y las anteriores) nombran, para que se
 * lea la red y su avance. Usa solo puntos 6I; el rectángulo de la vista no es una geometría territorial y no se dibuja (regla de 6I
 * para el «encuadre conjunto»). Con menos de tres ciudades se conserva el destino de 6I de la escena.
 */
const SET_FRAME_CHAPTER = 'cap-2';

/** E19: ¿el asiento que marca este acontecimiento terminó antes del año `inicio`? Solo con datos estructurados del propio registro: un
 *  establecimiento efímero (`history.kind` «settlement» o «foundation-and-abandonment») o una fundación cuyo asiento se trasladó (relación con
 *  `originContinues: false`) antes de ese año. Sin año de escena no se descarta nada. */
function asientoTerminadoAntesDe(e: Scene['events'][number], inicio: number): boolean {
  if (!Number.isFinite(inicio)) return false;
  const h = e.record.history;
  if (!h) return false;
  const anioInicio = Number(/\d{4}/.exec(String(h.start ?? ''))?.[0] ?? NaN);
  if ((h.kind === 'settlement' || h.kind === 'foundation-and-abandonment') && anioInicio < inicio) return true;
  // Solo una fundación cuyo PROPIO asiento se trasladó después (el acontecimiento marca el sitio de origen, p. ej. Santa Fe la Vieja). Una
  // refundación que marca el sitio de destino (Santiago del Estero 1553) no se descarta.
  if (h.kind !== 'foundation-and-relocation') return false;
  return (h.relations ?? []).some((r) => r.originContinues === false && /traslad/i.test(String(r.type)) && Math.max(...[...String(r.date ?? '').matchAll(/\d{4}/g)].map((m) => Number(m[0])), -Infinity) < inicio);
}

function withSettlementFrames(scenes: Scene[]): Scene[] {
  return scenes.map((sc) => {
    if (sc.chapterId !== SET_FRAME_CHAPTER || sc.excluded) return sc;
    if (sc.events.some(e => e.record.history?.entities.length || e.record.history?.continuity) || (sc.frame.kind === 'point' && sc.frame.sub === 'contexto regional')) return sc;
    // E19: el conjunto no incluye asientos que ya no están vigentes al comienzo de la escena (p. ej. Sancti Spíritu, abandonado en 1529, o un asiento
    // de origen trasladado). Solo se descartan; no se agrega ni se mueve ningún punto.
    const inicio = Number(/\d{4}/.exec(sc.dateLine)?.[0] ?? NaN);
    const terminados = new Set(scenes.filter((x) => x.index < sc.index).flatMap((x) => x.events).filter((e) => asientoTerminadoAntesDe(e, inicio)).flatMap((e) => (e.frame?.kind === 'point' ? [e.frame.pointId] : [])));
    const todas = settlementsFor(scenes, sc.index);
    const cities = todas.filter((c) => c.kind === 'scene' || !terminados.has(c.pointId));
    // Si la escena ya tenía vista de conjunto, se conserva con las ciudades vigentes (al menos dos); no se cae al destino 6I por haber quitado un asiento terminado.
    if (cities.length < 3 && !(todas.length >= 3 && cities.length >= 2)) return sc;
    const lons = cities.map((c) => c.lon);
    const lats = cities.map((c) => c.lat);
    const half = Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats)) / 2;
    const frame: FrameSpec = {
      kind: 'point',
      pointId: `conjunto:${sc.id}`,
      center: [(Math.min(...lons) + Math.max(...lons)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2],
      radiusDeg: Math.round(Math.min(14, Math.max(3, half * 1.35 + 0.8)) * 100) / 100,
      ring: false,
      placeLabel: 'Ciudades de la escena',
      sub: 'vista de conjunto',
      clase: 'conjunto',
      basis: `Vista de conjunto de ${cities.length} ciudades de referencia actual. La ventana de la cámara no es un territorio ni una jurisdicción.`,
    };
    const place = {
      label: 'Vista de conjunto',
      note: `Vista de conjunto de ${cities.length} ciudades de referencia actual de esta escena y las anteriores. Orienta; no marca los sitios fundacionales ni delimita jurisdicciones.`,
      noteShort: 'Conjunto de ciudades actuales de referencia.',
      framed: true,
    };
    return { ...sc, frame, place };
  });
}

/**
 * Encuadre regional de un lugar histórico (7B-1): la cámara muestra la REGIÓN documentada del catálogo de localizaciones. Es una ayuda de navegación:
 * no dibuja un perímetro, no marca el sitio ni traza rutas. Las coordenadas del encuadre salen del catálogo, nunca del código.
 */
function withPlaceFrames(scenes: Scene[], places?: PlacesPackage): Scene[] {
  if (!places) return scenes;
  return scenes.map((sc) => {
    const pl = placeForScene(places, sc.id);
    if (!pl?.view || sc.excluded) return sc;
    const v = pl.view;
    const frame: FrameSpec = { kind: 'point', pointId: pl.id, center: v.center, radiusDeg: v.radiusDeg, ring: false, placeLabel: v.title, sub: 'región documentada', clase: 'region_documentada', basis: v.note };
    return { ...sc, frame, placeId: pl.id, place: { label: pl.title, note: v.note, noteShort: 'Región documentada: encuadre de navegación, sin límites históricos ni sitio.', framed: true } };
  });
}

export function buildScenes(ed: EditorialData, narrative: NarrativePackage, geoPkg?: NarrativeGeoPackage, evPkg?: NarrativeEventsPackage, corr?: NarrativeCorrectionsPackage, resPkg?: ResourcesPackage, placesPkg?: PlacesPackage): Scene[] {
  const scenes = withPlaceFrames(withSettlementFrames(buildBaseScenes(ed, narrative, geoPkg, evPkg, corr, resPkg)), placesPkg);
  for (const scene of scenes) {
    const group = scene.events.find(e => e.record.history?.continuity)?.record.history?.continuity?.group;
    if (!group) continue;
    scene.continuitySteps = scenes.flatMap(s => s.events.filter(e => e.record.history?.continuity?.group === group).map(e => ({ sceneId: s.id, title: e.title, shortTitle: e.record.history!.continuity!.label, date: e.date, order: e.record.history!.continuity!.order })))
      .filter((s, i, all) => all.findIndex(t => t.order === s.order) === i).sort((a,b) => a.order-b.order);
  }
  return scenes;
}

function buildBaseScenes(ed: EditorialData, narrative: NarrativePackage, geoPkg?: NarrativeGeoPackage, evPkg?: NarrativeEventsPackage, corr?: NarrativeCorrectionsPackage, resPkg?: ResourcesPackage): Scene[] {
  const chapterOf = new Map(narrative.chapters.map((c) => [c.id, c]));
  const masters = narrative.scenes.filter((s) => s.kind === 'master');
  const nested = narrative.scenes.filter((s) => s.kind === 'nested');

  return narrative.scenes.map((s, index): Scene => {
    const ch = chapterOf.get(s.chapterId)!;
    const ctx = s.cameraContext;
    const cp = ctx && geoPkg?.points[ctx.pointId];
    const g6i = cp && ctx ? { info: null, frame: { ...pointFrame(cp, ctx.radiusDeg), ring: false, placeLabel: ctx.label, sub: 'contexto regional', basis: ctx.note }, place: { label: ctx.label, note: ctx.note, noteShort: ctx.note, framed: true } } : geoFor(s.id, geoPkg);
    const sc = corr?.scenes[s.id];
    const excluded = sc?.grupo === 'C';
    // 6L: los chips del grupo C (y los de una escena excluida) quedan fuera; el resto lleva su corrección propuesta.
    const keys = excluded ? [] : (evPkg?.sceneEvents[s.id] ?? []).filter((k) => !corr?.chips[k]?.excluded);
    const encuadres = encuadresRegionales(geoPkg, s.id);
    const events = keys.map((k) => evPkg!.events[k]).filter((e): e is EventRecord => !!e).map((rec) => sceneEvent(rec, ed, geoPkg, corr?.chips[rec.key], encuadres[rec.key]));
    const text = sc?.propuesto ?? null;
    const correction: SceneCorrectionInfo | null = sc ? { grupo: sc.grupo, status: sc.status, label: CORRECTION_LABEL[sc.grupo], pending: sc.grupo === 'A' ? null : sc.problema } : null;
    const chapterCount = narrative.chapters.filter((c) => c.id !== 'cap-7').length;
    const chapterLabel = s.chapterId === 'cap-7' ? MALVINAS_THREAD : `Capítulo ${ch.order} de ${chapterCount}`;
    // E17: la numeración «Escena N de M» se reasigna en `labelSequence` con el orden cronológico REAL del recorrido (aquí es un valor provisional por orden de redacción).
    const position = s.kind === 'master' ? `Escena ${masters.findIndex((m) => m.id === s.id) + 1} de ${masters.length}` : `Paso ${nested.findIndex((m) => m.id === s.id) + 1} de ${nested.length}`;
    const place = g6i?.place ?? { label: null, note: 'Sin localización respaldada en el mapa: la escena se cuenta con texto y documentos (el detalle de la evidencia está en «Mapa y límites»).', noteShort: 'Sin localización respaldada en el mapa.', framed: false };
    return {
      id: s.id,
      index,
      kind: s.kind,
      chapterId: s.chapterId,
      chapterOrder: ch.order,
      chapterTitle: ch.title,
      chapterShort: CHAPTER_SHORT[ch.id] ?? ch.title,
      chapterCount,
      periodId: s.periodId,
      tone: ch.toneOrder ?? ch.order,
      roman: romanOf(ch.order),
      kicker: `${chapterLabel} · ${ch.title} · ${position}`,
      kickerShort: `${s.chapterId === 'cap-7' ? MALVINAS_THREAD : `Cap. ${ch.order} de ${chapterCount}`} · ${position}`,
      position,
      display: bigDisplay(text?.date.display ?? s.date.display).display,
      displaySize: bigDisplay(text?.date.display ?? s.date.display).size,
      dateLine: text?.date.display ?? s.date.display,
      title: text?.title ?? s.title,
      // E17: una escena retenida NO tiene narración: su aviso es una insignia de revisión (`correction`), nunca un párrafo de la historia.
      synthesis: excluded ? '' : (text?.lead ?? s.lead),
      comprehension: excluded ? '' : (text?.comprehension ?? s.comprehension),
      expand: excluded ? '' : (text?.expand ?? s.expand),
      protagonists: excluded ? [] : (text?.protagonists ?? s.protagonists),
      events,
      map: text?.map ?? s.map,
      rights: s.rights,
      review: s.review,
      place,
      frame: g6i?.frame ?? { kind: 'overview' },
      provinces: PROVINCES_DEFAULT_CHAPTERS.has(s.chapterId),
      gate: s.id === WAR_GATE_SCENE ? { kind: 'guerra', skipToId: WAR_GATE_SKIP } : null,
      symbols: !excluded && SYMBOL_SCENES.has(s.id),
      readings: excluded ? [] : (evPkg?.lecturas ?? []).filter((l) => l.sceneIds.includes(s.id)).map((l) => l.id),
      resources: excluded ? [] : (resPkg?.recursos ?? []).filter((r) => r.escenas.includes(s.id)).map((r) => r.id),
      badge: !REVIEW_BUILD || s.review.publication === 'approved' ? '' : REVIEW_BADGE[sc?.grupo ?? 'none'],
      geo: g6i?.info ?? null,
      correction,
      excluded,
    };
  });
}

/** Nombre del recorrido temático (no es un capítulo cronológico). */
export const MALVINAS_THREAD = 'Hilo de Malvinas';
const isThread = (s: Pick<Scene, 'chapterId'>) => s.chapterId === 'cap-7';

/**
 * E17: numeración coherente de capítulos y escenas, sobre el conjunto EFECTIVO de cada modalidad (en la compilación pública solo las escenas presentes).
 *  · Seis capítulos cronológicos: «Capítulo N de 6 · … · Escena k de T», donde k sigue el orden en que se recorre el atlas (`order`: ids en orden cronológico) y T cuenta
 *    solo las escenas de los capítulos cronológicos. Así «Siguiente» nunca salta de «Escena 20» a «Escena 42» ni vuelve atrás.
 *  · Un recorrido temático de Malvinas: sus diez pasos («Paso k de 10») y sus escenas de contexto («Escena de Malvinas k de 3») no se cuentan como capítulo ni como escenas del capítulo.
 */
export function labelSequence(scenes: Scene[], order: readonly string[]): Scene[] {
  const rank = new Map(order.map((id, i) => [id, i]));
  const byTime = (a: Scene, b: Scene) => (rank.get(a.id) ?? a.index) - (rank.get(b.id) ?? b.index);
  const main = scenes.filter((s) => !isThread(s)).sort(byTime);
  const steps = scenes.filter((s) => isThread(s) && s.kind === 'nested');
  const context = scenes.filter((s) => isThread(s) && s.kind === 'master');
  const position = new Map<string, string>();
  main.forEach((s, i) => position.set(s.id, `Escena ${i + 1} de ${main.length}`));
  steps.forEach((s, i) => position.set(s.id, `Paso ${i + 1} de ${steps.length}`));
  context.forEach((s, i) => position.set(s.id, `Escena de Malvinas ${i + 1} de ${context.length}`));
  return scenes.map((s) => {
    const pos = position.get(s.id) ?? s.position;
    const kicker = isThread(s) ? `${MALVINAS_THREAD} · ${s.chapterTitle} · ${pos}` : `Capítulo ${s.chapterOrder} de ${s.chapterCount} · ${s.chapterTitle} · ${pos}`;
    const kickerShort = isThread(s) ? `${MALVINAS_THREAD} · ${pos}` : `Cap. ${s.chapterOrder} de ${s.chapterCount} · ${pos}`;
    return pos === s.position && kicker === s.kicker ? s : { ...s, position: pos, kicker, kickerShort };
  });
}

export const sceneIndex = (scenes: Scene[], id: string | null | undefined) => scenes.findIndex((s) => s.id === id);

/** Enlaces: una escena (`s10`), un hito 5D antiguo (`pacto-pilar-1820`, abre su escena con el acontecimiento en foco) o un gran período 5D (`gp-3`). */
export function resolveSceneId(scenes: Scene[], id: string): { index: number; eventId: string | null } | null {
  const direct = sceneIndex(scenes, id);
  if (direct >= 0) return { index: direct, eventId: null };
  const byEvent = scenes.findIndex((s) => s.events.some((e) => (e.id === id || e.record.history?.aliases?.includes(id)) && !e.retained));
  if (byEvent >= 0) return { index: byEvent, eventId: scenes[byEvent]!.events.find((e) => e.id === id || e.record.history?.aliases?.includes(id))!.key };
  if (id === 'malvinas') return { index: Math.max(0, sceneIndex(scenes, 'malvinas-01')), eventId: null };
  const byPeriod = scenes.findIndex((s) => s.periodId === id);
  return byPeriod >= 0 ? { index: byPeriod, eventId: null } : null;
}

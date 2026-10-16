/**
 * LOCALIZACIONES HISTÓRICAS: contrato de datos, validación y representación (Fases 7A y 7B-1).
 *
 * Una localización es un lugar del relato (una ciudad, un sitio, una región) con una o varias HIPÓTESIS sobre dónde estuvo y, aparte, REFERENCIAS
 * CONTEMPORÁNEAS (lugares de hoy que orientan al visitante). Separar ambas cosas es el núcleo del contrato: una referencia de hoy nunca es el sitio histórico.
 *
 * Clases de hipótesis: sitio verificado · coordenada propuesta · región aproximada (documentada o no) · emplazamiento desconocido; pueden convivir varias
 * hipótesis rivales sobre el mismo lugar. Cada registro lleva ID, nombre, intervalo temporal, clase, fuentes (con su licencia), evidencia, precisión, advertencia
 * cuando corresponde, licencia y estado editorial.
 *
 * Reglas de honestidad (las hace cumplir `validatePlaces`): ninguna coordenada sin fuente ni licencia; una coordenada que no es un sitio verificado declara su
 * incertidumbre; una región no lleva un punto; un lugar desconocido no lleva coordenadas; solo una hipótesis puede estar «verificada»; una referencia contemporánea
 * advierte que no es el emplazamiento histórico; el encuadre de cámara de un lugar es una ayuda de navegación, nunca un perímetro; nada se aprueba por sí mismo.
 *
 * Los datos viven en `content/localizaciones.base.json` (→ `public/data/localizaciones/catalogo.json`); ningún componente visual trae coordenadas.
 */
export type PlaceHypothesisKind = 'sitio_verificado' | 'coordenada_propuesta' | 'region_aproximada' | 'emplazamiento_desconocido';
export type HypothesisStatus = 'verificada' | 'documentada' | 'propuesta' | 'en_disputa' | 'descartada';
export type PlaceReviewStatus = 'sin_revisar' | 'revisada_por_el_autor';
export type PlaceEditorialState = 'en_revision_local' | 'aprobada';

/** Una fuente del catálogo (se cita y se enlaza; no se reproduce). */
export interface PlaceSource {
  /** Cita legible. */
  cita: string;
  url?: string;
  /** Licencia o condición de reutilización de ESA fuente (o `sin_licencia_declarada`: se cita, no se reproduce). */
  licencia: string;
  /** Advertencias sobre la fuente (secundaria, colaborativa, pendiente de ficha, etc.). */
  nota?: string;
}

/** Referencia desde un registro a una fuente del catálogo. */
export interface PlaceSourceRef {
  ref: string;
  /** Qué aporta a este registro: «descripción textual», «coordenada», «hipótesis»… */
  aporta: string;
  locator?: string;
}

export interface PlaceInterval {
  label: string;
  startYear: number | null;
  endYear: number | null;
  precision: 'anual' | 'intervalo' | 'actual';
}

interface PlaceRecordCommon {
  id: string;
  name: string;
  interval: PlaceInterval;
  /** Qué dicen las fuentes (sin ir más allá). */
  evidence: string;
  /** Precisión realmente sustentada, en palabras. */
  precision: string;
  /** Advertencia que acompaña al registro cuando corresponde. */
  warning?: string;
  /** Licencia de los datos o fuentes en que se apoya el registro. */
  licencia: string;
  editorialState: PlaceEditorialState;
  sources: PlaceSourceRef[];
}

export interface PlaceHypothesis extends PlaceRecordCommon {
  kind: PlaceHypothesisKind;
  status: HypothesisStatus;
  /** [lon, lat] en grados decimales. Solo en `sitio_verificado` y `coordenada_propuesta`. */
  coordinates?: [number, number];
  /** Radio de incertidumbre en metros (obligatorio en `coordenada_propuesta`). */
  uncertaintyMeters?: number;
  /** Descripción del ámbito (obligatoria en `region_aproximada`); sin punto ni polígono. */
  regionDescription?: string;
  /** Por qué no se sabe dónde estuvo (obligatorio en `emplazamiento_desconocido`). */
  unknownReason?: string;
  /** Razonamiento de la hipótesis: de dónde sale y qué no permite concluir. */
  reasoning: string;
  /** Quién verificó (solo `sitio_verificado`): una persona, nunca una herramienta. */
  verifiedBy?: string;
  review: PlaceReviewStatus;
}

/** Lugar de HOY que orienta: nunca es el sitio histórico. */
export interface PlaceReference extends PlaceRecordCommon {
  kind: 'referencia_contemporanea';
  coordinates: [number, number];
  /** A qué orienta («la región del Barco I», «el centro urbano histórico consolidado»…). */
  refersTo: string;
  /** Contraste con otra fuente independiente. */
  crossCheck?: { fuente: string; coordinates: [number, number]; distanceMeters: number };
}

/** Encuadre de cámara del lugar: una AYUDA DE NAVEGACIÓN, no un perímetro histórico medido. */
export interface PlaceView {
  center: [number, number];
  radiusDeg: number;
  /** Rótulo del encuadre («Piedemonte tucumano»). */
  title: string;
  /** Subtítulo corto («región documentada»). */
  sub: string;
  /** Explicación completa; debe decir que es una ayuda de navegación y no un perímetro. */
  note: string;
  navigationAid: true;
  /** Accidente físico ya presente en la base de 7A que se resalta (solo su tramo cercano) y se rotula como cauce ACTUAL. */
  highlightRiver?: { name: string; label: string; near: [number, number]; radiusDeg: number };
}

export interface HistoricalPlace {
  id: string;
  name: string;
  /** Título corto de la escena sobre el mapa («El Barco I — Piedemonte tucumano»). */
  title: string;
  interval: PlaceInterval;
  /** Escenas del relato junto a las que se consulta. */
  sceneIds: string[];
  /** Pertenece a una secuencia de estados sucesivos (p. ej. El Barco I → II → III → Santiago). */
  sequence?: { id: string; order: number; label: string };
  view?: PlaceView;
  hypotheses: PlaceHypothesis[];
  references: PlaceReference[];
  /** Lo que falta contrastar antes de que el autor pueda aprobar el registro (solo en la vista de revisión; la compilación pública no lo trae). */
  pending?: string[];
  editorialState: PlaceEditorialState;
}

export interface PlacesPackage {
  schemaVersion: 2;
  status: 'localizaciones_en_revision_local' | 'compilacion_publica';
  publicable: boolean;
  publicationApproved: boolean;
  note?: string;
  sources: Record<string, PlaceSource>;
  places: HistoricalPlace[];
}

const KINDS: PlaceHypothesisKind[] = ['sitio_verificado', 'coordenada_propuesta', 'region_aproximada', 'emplazamiento_desconocido'];
const STATUSES: HypothesisStatus[] = ['verificada', 'documentada', 'propuesta', 'en_disputa', 'descartada'];
const isCoord = (c: unknown): c is [number, number] => Array.isArray(c) && c.length === 2 && Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[0] as number) <= 180 && Math.abs(c[1] as number) <= 90;
const SHA = /^[0-9a-f]{64}$/;
/** Ventana de Sudamérica de la base de 7A: una coordenada fuera de ella (p. ej. latitud y longitud intercambiadas) es un error de carga. */
const SOUTH_AMERICA = { west: -82, south: -58, east: -33, north: 13 };
const inSouthAmerica = (c: [number, number]) => c[0] >= SOUTH_AMERICA.west && c[0] <= SOUTH_AMERICA.east && c[1] >= SOUTH_AMERICA.south && c[1] <= SOUTH_AMERICA.north;

/** Distancia en metros entre dos coordenadas (haversine). */
export function distanceMeters(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.sqrt(h));
}

/** Verifica el contrato de las localizaciones. `mode`: la vista de revisión o la compilación pública (solo lo aprobado). Devuelve los problemas (vacía = correcta). */
export function validatePlaces(pkg: unknown, mode: 'review' | 'public' = 'review'): string[] {
  const out: string[] = [];
  const p = pkg as Partial<PlacesPackage> | null;
  if (!p || typeof p !== 'object') return ['El catálogo de localizaciones no es un objeto.'];
  if (p.schemaVersion !== 2) out.push('schemaVersion debe ser 2.');
  if (mode === 'review') {
    if (p.status !== 'localizaciones_en_revision_local' || p.publicable !== false || p.publicationApproved !== false) out.push('El catálogo debe declararse en revisión local, no publicable y no aprobado.');
  } else if (p.status !== 'compilacion_publica' || p.publicable !== true || p.publicationApproved !== true) out.push('El catálogo público debe declararse compilación pública, publicable y aprobada.');
  if (!p.sources || typeof p.sources !== 'object') out.push('Falta el catálogo de fuentes.');
  const sources = p.sources ?? {};
  for (const [id, s] of Object.entries(sources)) if (!s?.cita?.trim() || !s.licencia?.trim()) out.push(`fuente ${id}: lleva cita y licencia.`);
  if (!Array.isArray(p.places)) return [...out, 'Falta la lista «places».'];

  const checkCommon = (r: Partial<PlaceRecordCommon> & { id?: string }, w: string) => {
    if (!r?.id?.trim() || !r.name?.trim()) out.push(`${w}: falta id o nombre.`);
    if (!r?.interval?.label?.trim()) out.push(`${w}: falta el intervalo temporal.`);
    if (!r?.evidence?.trim()) out.push(`${w}: falta la evidencia.`);
    if (!r?.precision?.trim()) out.push(`${w}: falta la precisión.`);
    if (!r?.licencia?.trim()) out.push(`${w}: falta la licencia.`);
    if (!r?.editorialState) out.push(`${w}: falta el estado editorial.`);
    else if (mode === 'review' && r.editorialState !== 'en_revision_local') out.push(`${w}: en la vista de revisión el estado editorial es «en_revision_local».`);
    else if (mode === 'public' && r.editorialState !== 'aprobada') out.push(`${w}: en la compilación pública solo hay registros aprobados.`);
    if (!Array.isArray(r?.sources) || r.sources.length === 0) out.push(`${w}: ningún registro existe sin fuente.`);
    for (const s of r?.sources ?? []) {
      if (!s?.ref || !sources[s.ref]) out.push(`${w}: fuente «${s?.ref}» ausente del catálogo.`);
      if (!s?.aporta?.trim()) out.push(`${w}: cada fuente dice qué aporta.`);
    }
  };

  const placeIds = new Set<string>();
  for (const pl of p.places) {
    const w = `lugar ${pl?.id ?? '?'}`;
    if (!pl?.id || placeIds.has(pl.id)) out.push(`${w}: id ausente o repetido.`);
    placeIds.add(pl?.id);
    if (!pl?.name?.trim() || !pl?.title?.trim()) out.push(`${w}: falta el nombre o el título.`);
    if (!pl?.interval?.label?.trim()) out.push(`${w}: falta el intervalo temporal.`);
    if (!Array.isArray(pl?.sceneIds) || pl.sceneIds.length === 0) out.push(`${w}: falta sceneIds.`);
    if (mode === 'review' && !Array.isArray(pl?.pending)) out.push(`${w}: falta la lista «pending» (puede estar vacía).`);
    if (mode === 'public' && pl?.pending !== undefined) out.push(`${w}: la compilación pública no trae notas internas de revisión.`);
    if (mode === 'review' ? pl?.editorialState !== 'en_revision_local' : pl?.editorialState !== 'aprobada') out.push(`${w}: estado editorial inválido para este paquete.`);
    if (mode === 'public') {
      const a = (pl as unknown as { approval?: { sha256?: string } }).approval;
      if (!SHA.test(a?.sha256 ?? '')) out.push(`${w}: la compilación pública exige el registro de aprobación del lugar.`);
    }
    if (pl?.sequence && (!pl.sequence.id || !Number.isInteger(pl.sequence.order) || !pl.sequence.label)) out.push(`${w}: secuencia incompleta.`);
    if (pl?.view) {
      const v = pl.view;
      if (!isCoord(v.center) || !(v.radiusDeg >= 0.2 && v.radiusDeg <= 6)) out.push(`${w}: el encuadre necesita centro válido y un radio entre 0,2° y 6°.`);
      else if (!inSouthAmerica(v.center)) out.push(`${w}: el centro del encuadre cae fuera de Sudamérica (¿longitud y latitud intercambiadas? el orden es [longitud, latitud]).`);
      if (v.navigationAid !== true) out.push(`${w}: el encuadre debe declararse ayuda de navegación.`);
      if (!/ayuda de navegación/i.test(v.note ?? '') || !/no (es|delimita|mide|representa)/i.test(v.note ?? '')) out.push(`${w}: la nota del encuadre dice que es una ayuda de navegación y no un perímetro histórico medido.`);
      if (!v.title?.trim() || !v.sub?.trim()) out.push(`${w}: el encuadre lleva título y subtítulo.`);
      if (v.highlightRiver && (!v.highlightRiver.name || !isCoord(v.highlightRiver.near) || !/actual/i.test(v.highlightRiver.label))) out.push(`${w}: un río resaltado se rotula como cauce actual.`);
    }
    if (!Array.isArray(pl?.hypotheses) || pl.hypotheses.length === 0) { out.push(`${w}: necesita al menos una hipótesis.`); continue; }
    const hyIds = new Set<string>();
    let verified = 0;
    for (const h of pl.hypotheses) {
      const hw = `${w} / ${h?.id ?? '?'}`;
      checkCommon(h, hw);
      if (!h?.id || hyIds.has(h.id)) out.push(`${hw}: id ausente o repetido.`);
      hyIds.add(h?.id);
      if (!KINDS.includes(h?.kind)) { out.push(`${hw}: clase desconocida.`); continue; }
      if (!STATUSES.includes(h.status)) out.push(`${hw}: estado desconocido.`);
      if (!h.reasoning?.trim()) out.push(`${hw}: falta el razonamiento.`);
      const hasCoord = h.coordinates !== undefined;
      if (hasCoord && !isCoord(h.coordinates)) out.push(`${hw}: coordenada inválida.`);
      else if (hasCoord && !inSouthAmerica(h.coordinates!)) out.push(`${hw}: la coordenada cae fuera de Sudamérica (el orden es [longitud, latitud]).`);
      if (h.kind === 'sitio_verificado') {
        if (!hasCoord) out.push(`${hw}: un sitio verificado lleva coordenada.`);
        if (h.status !== 'verificada') out.push(`${hw}: un sitio verificado debe tener estado «verificada».`);
        if (!h.verifiedBy?.trim() || h.review !== 'revisada_por_el_autor') out.push(`${hw}: la verificación la hace una persona (verifiedBy) y la revisa el autor.`);
        if (!h.sources?.some((s) => sources[s.ref]?.url?.trim())) out.push(`${hw}: un sitio verificado cita al menos una fuente con URL verificable.`);
      }
      if (h.kind === 'coordenada_propuesta') {
        if (!hasCoord) out.push(`${hw}: una coordenada propuesta lleva coordenada.`);
        if (!(typeof h.uncertaintyMeters === 'number' && h.uncertaintyMeters > 0)) out.push(`${hw}: una coordenada propuesta declara su incertidumbre en metros.`);
        if (h.status === 'verificada') out.push(`${hw}: una coordenada propuesta no puede estar «verificada»: debe pasar a sitio verificado con una persona que lo verifique.`);
      }
      if (h.kind === 'region_aproximada') {
        if (hasCoord) out.push(`${hw}: una región aproximada no lleva punto: es un ámbito, no una ubicación.`);
        if (!h.regionDescription?.trim()) out.push(`${hw}: una región aproximada se describe con palabras.`);
        if (h.status === 'verificada') out.push(`${hw}: una región aproximada no se «verifica» como punto.`);
      }
      if (h.kind === 'emplazamiento_desconocido') {
        if (hasCoord || h.uncertaintyMeters !== undefined) out.push(`${hw}: un emplazamiento desconocido no lleva coordenadas ni radio.`);
        if (!h.unknownReason?.trim()) out.push(`${hw}: explicar por qué no se conoce el emplazamiento.`);
        if (h.status === 'verificada') out.push(`${hw}: un emplazamiento desconocido no puede estar «verificado».`);
      }
      if (h.status === 'documentada' && h.kind !== 'region_aproximada') out.push(`${hw}: solo una región puede estar «documentada».`);
      if (h.status === 'verificada') verified++;
    }
    if (verified > 1) out.push(`${w}: solo una hipótesis puede estar «verificada».`);
    if (verified === 1 && pl.hypotheses.some((h) => h.status === 'propuesta' || h.status === 'en_disputa')) out.push(`${w}: si una hipótesis está verificada, las demás deben figurar «descartada».`);
    const refIds = new Set<string>();
    for (const r of pl.references ?? []) {
      const rw = `${w} / ${r?.id ?? '?'}`;
      checkCommon(r, rw);
      if (!r?.id || refIds.has(r.id) || hyIds.has(r.id)) out.push(`${rw}: id ausente o repetido.`);
      refIds.add(r?.id);
      if (r?.kind !== 'referencia_contemporanea') out.push(`${rw}: una referencia es de clase «referencia_contemporanea».`);
      if (!isCoord(r?.coordinates)) out.push(`${rw}: una referencia lleva coordenada válida.`);
      else if (!inSouthAmerica(r.coordinates)) out.push(`${rw}: la coordenada cae fuera de Sudamérica (el orden es [longitud, latitud]).`);
      if (!r?.refersTo?.trim()) out.push(`${rw}: una referencia dice a qué orienta.`);
      if (r?.interval?.precision !== 'actual') out.push(`${rw}: el intervalo de una referencia es «actual»: no es de ninguna época histórica.`);
      if (!/no es (el|la|un|una)|no son (el|la|los|las)/i.test(r?.warning ?? '')) out.push(`${rw}: una referencia advierte que no es el emplazamiento histórico.`);
      if (r?.crossCheck && (!isCoord(r.crossCheck.coordinates) || !(r.crossCheck.distanceMeters >= 0) || Math.abs(distanceMeters(r.coordinates, r.crossCheck.coordinates) - r.crossCheck.distanceMeters) > 25)) out.push(`${rw}: la distancia de contraste no coincide con las coordenadas.`);
    }
  }
  return out;
}

/** Un marcador dibujable en el mapa (solo coordenadas con fuente: referencias de hoy, coordenadas propuestas y sitios verificados). */
export interface PlaceGlyph {
  placeId: string;
  hypothesisId: string;
  name: string;
  kind: PlaceHypothesisKind | 'referencia_contemporanea';
  status: HypothesisStatus | 'referencia';
  /** Dónde se dibuja; `null` si la clase no se ubica en el mapa (región o desconocido: se lista, no se dibuja). */
  at: [number, number] | null;
  /** Radio de incertidumbre en metros, solo si la fuente lo declara. */
  uncertaintyMeters: number | null;
  /** Rótulo corto junto al marcador. */
  label: string;
}

/** Cómo se dibujaría cada localización de la escena (sin geometrías inventadas): el trazado lo decide la clase, nunca el dato libre. */
export function placeGlyphs(pkg: PlacesPackage | undefined, sceneId: string | null): PlaceGlyph[] {
  if (!pkg || !sceneId) return [];
  return pkg.places
    .filter((pl) => pl.sceneIds.includes(sceneId))
    .flatMap((pl) => [
      ...pl.hypotheses
        .filter((h) => h.status !== 'descartada')
        .map((h): PlaceGlyph => ({
          placeId: pl.id,
          hypothesisId: h.id,
          name: pl.name,
          kind: h.kind,
          status: h.status,
          at: (h.kind === 'sitio_verificado' || h.kind === 'coordenada_propuesta') && h.coordinates ? h.coordinates : null,
          uncertaintyMeters: h.kind === 'coordenada_propuesta' || h.kind === 'sitio_verificado' ? h.uncertaintyMeters ?? null : null,
          label: pl.name,
        })),
      ...pl.references.map((r): PlaceGlyph => ({ placeId: pl.id, hypothesisId: r.id, name: r.name, kind: 'referencia_contemporanea', status: 'referencia', at: r.coordinates, uncertaintyMeters: null, label: r.name })),
    ]);
}

/** Rótulo de región de un estado de la secuencia: ficha anclada al encuadre (no a un sitio). */
export interface PlaceTag {
  placeId: string;
  order: number;
  /** «El Barco I», «Santiago del Estero». */
  short: string;
  title: string;
  sub: string;
  interval: string;
  at: [number, number];
  current: boolean;
  /** Estados anteriores al actual en la secuencia. */
  past: boolean;
}

/** Las fichas de región de TODA la secuencia a la que pertenece la escena: el estado actual destacado, los otros tenues. Vacío fuera de una secuencia. */
export function placeTags(pkg: PlacesPackage | undefined, sceneId: string | null): PlaceTag[] {
  if (!pkg || !sceneId) return [];
  const here = pkg.places.find((pl) => pl.sceneIds.includes(sceneId) && pl.view);
  if (!here) return [];
  const group = pkg.places.filter((pl) => pl.view && (here.sequence ? pl.sequence?.id === here.sequence.id : pl.id === here.id));
  return group
    .map((pl) => ({
      placeId: pl.id,
      order: pl.sequence?.order ?? 1,
      short: pl.sequence?.label ?? pl.name,
      title: pl.view!.title,
      sub: pl.view!.sub,
      interval: pl.interval.label,
      at: pl.view!.center,
      current: pl.id === here.id,
      past: (pl.sequence?.order ?? 0) < (here.sequence?.order ?? 0),
    }))
    .sort((a, b) => a.order - b.order);
}

/** El lugar (con encuadre) que corresponde a una escena. */
export const placeForScene = (pkg: PlacesPackage | undefined, sceneId: string | null | undefined): HistoricalPlace | null =>
  (pkg && sceneId ? pkg.places.find((pl) => pl.sceneIds.includes(sceneId) && pl.view) : null) ?? null;

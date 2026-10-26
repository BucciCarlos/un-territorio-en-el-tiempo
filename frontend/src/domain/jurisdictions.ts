/**
 * Atribución administrativa por corte censal (R2-B).
 *
 * Los archivos `geo/jurisdicciones/<corte>.json` agrupan, por unión, las unidades censales retrospectivas de un corte y declaran, para cada grupo,
 * su categoría administrativa, la norma que la respalda, cuatro dimensiones de certeza y sus limitaciones. NO son fronteras políticas de la época,
 * ni su contorno exterior es histórico, ni indican control efectivo. Si un archivo no cumple estas condiciones, no se dibuja.
 */
import type { Feature, MultiPolygon } from 'geojson';

export type AdminCategory = 'provincia' | 'territorio_nacional' | 'jurisdiccion_especial' | 'territorio_reclamado' | 'referencia_estadistica';
export type Certainty = 'alta' | 'media' | 'baja' | 'sin_dato';

/** Cortes que pueden tener atribución administrativa (1914 queda condicionado a la validación histórica de Los Andes). */
export const ATTRIBUTION_CUTS = [1869, 1895, 1947, 1960, 1991] as const;
export const attributionFile = (year: number) => `geo/jurisdicciones/${year}.json`;

export const CATEGORY_ORDER: AdminCategory[] = ['provincia', 'territorio_nacional', 'jurisdiccion_especial', 'territorio_reclamado', 'referencia_estadistica'];
export const CATEGORY_LABEL: Record<AdminCategory, string> = {
  provincia: 'Provincia',
  territorio_nacional: 'Territorio nacional',
  jurisdiccion_especial: 'Jurisdicción especial',
  territorio_reclamado: 'Espacio reclamado o sin organización',
  referencia_estadistica: 'Referencia estadística',
};
export const CERTAINTY_LABEL: Record<Certainty, string> = { alta: 'alta', media: 'media', baja: 'baja', sin_dato: 'sin dato' };

export interface AttributionRef { ref: string; relacion: string; para?: string[]; localizador?: string }
export interface AttributionProps {
  id: string; fila: string; nombre: string; detalle?: string;
  categoria: AdminCategory;
  certezaExistencia: Certainty; certeza: Certainty; certezaLimites: Certainty; controlEfectivo: 'no_representado';
  tipoEvidencia: string; etiqueta?: string;
  normas: AttributionRef[]; limitaciones: string[]; avisos: string[];
  unidades: number; unidadIds: string[]; areaKm2: number; rotuloEn: [number, number] | null;
}
export interface AttributionNorm { titulo: string; tipo: string; corte?: number; fecha: string; fechaDetalle?: string; url_oficial: string | null; textoOficialLeido: boolean; fichaOficialLeida: boolean; fechaVerificacion: string | null; nota?: string }
export interface AttributionArc { a: string; b: string; p: Array<[number, number]> }
export interface AttributionDoc {
  corte: number; label: string; warning: string;
  geometria: { tipo: string; descripcion: string; fronterasHistoricasAcreditadas: false; controlEfectivo: false };
  censo: { desde: string; hasta: string; fechaVerificada: boolean; nota?: string };
  attribution: string;
  categorias: Record<string, string>;
  certezas: Record<string, string>;
  dimensiones: Record<string, string>;
  limitaciones: Record<string, string>;
  normas: Record<string, AttributionNorm>;
  features: Array<Feature<MultiPolygon, AttributionProps>>;
  arcos: AttributionArc[];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const CERTAINTIES = ['alta', 'media', 'baja', 'sin_dato'];

/** Valida la forma y las garantías del archivo. Lanza con un mensaje si algo no se cumple: nada de esto se dibuja a medias. */
export function parseAttribution(json: unknown, expectedYear?: number): AttributionDoc {
  if (!isObj(json)) throw new Error('atribución: documento inválido');
  if (json.schemaVersion !== 1 || json.role !== 'administrative_attribution') throw new Error('atribución: versión o rol inesperado');
  if (expectedYear !== undefined && json.corte !== expectedYear) throw new Error(`atribución: el archivo corresponde al corte ${String(json.corte)}, no a ${expectedYear}`);
  const geo = json.geometria;
  if (!isObj(geo) || geo.fronterasHistoricasAcreditadas !== false || geo.controlEfectivo !== false) throw new Error('atribución: la capa no declara que son reconstrucciones sin fronteras acreditadas ni control efectivo');
  if (typeof json.warning !== 'string' || !json.warning.trim()) throw new Error('atribución: falta la leyenda de limitación');
  if (!Array.isArray(json.features) || !json.features.length) throw new Error('atribución: sin grupos');
  if (!Array.isArray(json.arcos)) throw new Error('atribución: sin arcos');
  const norms = isObj(json.normas) ? json.normas : {};
  const lims = isObj(json.limitaciones) ? json.limitaciones : {};
  const ids = new Set<string>();
  for (const f of json.features as unknown[]) {
    if (!isObj(f) || f.type !== 'Feature' || !isObj(f.geometry) || f.geometry.type !== 'MultiPolygon' || !isObj(f.properties)) throw new Error('atribución: grupo inválido');
    const p = f.properties;
    if (typeof p.id !== 'string' || ids.has(p.id)) throw new Error('atribución: identificador de grupo ausente o repetido');
    ids.add(p.id);
    if (!(CATEGORY_ORDER as string[]).includes(String(p.categoria))) throw new Error(`atribución: categoría desconocida en ${p.id}`);
    for (const k of ['certezaExistencia', 'certeza', 'certezaLimites']) if (!CERTAINTIES.includes(String(p[k]))) throw new Error(`atribución: ${k} inválida en ${p.id}`);
    if (p.controlEfectivo !== 'no_representado') throw new Error(`atribución: ${p.id} declara control efectivo`);
    for (const n of (p.normas as AttributionRef[] | undefined) ?? []) if (!norms[n.ref]) throw new Error(`atribución: norma sin ficha (${n.ref})`);
    for (const l of (p.limitaciones as string[] | undefined) ?? []) if (!lims[l]) throw new Error(`atribución: limitación sin texto (${l})`);
  }
  for (const a of json.arcos as unknown[]) if (!isObj(a) || !ids.has(String(a.a)) || !ids.has(String(a.b)) || !Array.isArray(a.p)) throw new Error('atribución: arco inválido');
  return json as unknown as AttributionDoc;
}

/** Nombre corto para el rótulo del mapa. */
export function shortName(nombre: string): string {
  return nombre.replace(/^Provincia (de la |del |de )/, '').replace(/^Territorio Nacional (de la |del |de )/, '').replace(/^Zona Militar de /, 'Z. M. de ');
}

/** ¿Qué grupo contiene una unidad censal? */
export function groupOfUnit(doc: AttributionDoc | null, unitId: string | null): AttributionProps | null {
  if (!doc || !unitId) return null;
  return doc.features.find((f) => f.properties.unidadIds.includes(unitId))?.properties ?? null;
}

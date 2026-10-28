/**
 * Contratos de los cortes censales (paquete 3B → `data/CONTRATO-DATOS.md`).
 * Solo describen campos que EXISTEN en los archivos: no se inventa ninguno
 * (no hay superficie, ocupación, control ni «cambio»).
 */

export const CENSUS_YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010] as const;

export type CensusFlag =
  | 'id_derivado'
  | 'nombre_incierto_segun_autor'
  | 'poligono_aproximado_segun_autor'
  | 'geometria_reparada_make_valid';

export const CENSUS_FLAGS: readonly CensusFlag[] = [
  'id_derivado',
  'nombre_incierto_segun_autor',
  'poligono_aproximado_segun_autor',
  'geometria_reparada_make_valid',
];

export type CensusMarco = 'continental_o_proximo' | 'insular_o_antartico';

/** Propiedades de cada Feature de `geo/censos/{año}.geojson`. */
export interface CensusUnitProperties {
  /** `{año}-{LINK_}` o derivado. Único en toda la serie, NO estable entre cortes. */
  id: string;
  anio: number;
  /** Nombre tal como figura en la fuente (sin normalizar). */
  nombre: string;
  /** Código INDEC de la provincia ACTUAL, o «99» (convención del autor). */
  prov_cod: string;
  prov_nombre_actual: string | null;
  link_original: string;
  /** Solo Capital Federal; en el resto `null` (no se infiere). */
  tipo_unidad: string | null;
  marco: CensusMarco;
  flags: CensusFlag[];
  /** Solo 1947. */
  terr1947?: string;
}

export interface CensusWarning {
  titulo: string;
  texto: string;
}

export interface CensusExcludedUnit {
  tipo: string;
  idx_original?: number;
  LINK_?: string;
  DEPTO?: string;
  PROV_COD?: string;
  detalle: string;
}

/** Unidad que figura en el corte pero cuya forma no se dibuja por insuficiente fidelidad de la simplificación web (E11-F). El registro se conserva. */
export interface CensusOmittedGeometry {
  id: string;
  nombre: string;
  detalle: string;
}

export interface CensusCutMeta {
  year: number;
  periodId: string;
  layerId: string;
  file: string;
  entities: number;
  bytes: number;
  tipoDivision: string;
  tituloVisible: string;
  /** Rótulo corto obligatorio junto al mapa. */
  etiquetaCorta: string;
  unidad: Record<string, string>;
  fuente: { id: string; titulo: string; autor: string; url: string; archivoOriginal: string };
  licencia: { nombre: string; url: string; atribucion: string };
  /** Códigos del catálogo `advertencias` aplicables a este corte. */
  advertencias: string[];
  limitacionesTecnicas: {
    excluidas: CensusExcludedUnit[];
    reparadas: string[];
    unidadesConDifAreaMayor5pct: number;
    componentesMenoresPerdidos: { n: number; area_total_km2: number; mayor_km2: number };
    /** Opcional (E11-F): unidades cuyo polígono no se dibuja ni se resalta; siguen en el listado y en su ficha. */
    geometriaOmitida?: CensusOmittedGeometry[];
  };
}

const NO_OMITTED: ReadonlySet<string> = new Set();

/** Identificadores de las unidades del corte cuya geometría no se dibuja. Sin omisiones devuelve siempre el mismo conjunto (identidad estable para `useMemo`). */
export const omittedGeometryIds = (cut: CensusCutMeta | null | undefined): ReadonlySet<string> => {
  const omitted = cut?.limitacionesTecnicas.geometriaOmitida;
  return omitted?.length ? new Set(omitted.map((u) => u.id)) : NO_OMITTED;
};

export interface CensusViewerMetadata {
  schemaVersion: 1;
  generatedOn: string;
  aviso: string;
  advertencias: Record<string, CensusWarning>;
  cortes: CensusCutMeta[];
}

/** Advertencias que el visor debe expresar SIEMPRE junto a un corte censal. */
export const ESSENTIAL_WARNINGS = [
  'RECONSTRUCCION_RETROSPECTIVA',
  'ESTADISTICA_NO_JURISDICCION',
  'NO_CONTROL_EFECTIVO',
  'NO_TERRITORIO_INDIGENA',
  'NO_FRONTERA_DE_EPOCA',
  'SIMPLIFICACION_WEB',
] as const;

/** Rótulos de interfaz para los flags; el significado completo está en las advertencias del paquete. */
export const CENSUS_FLAG_LABEL: Record<CensusFlag, { label: string; warning?: string; text: string }> = {
  id_derivado: {
    label: 'Identificador derivado',
    text: 'El código de la fuente (LINK_) estaba vacío o repetido; el identificador de esta unidad lo asignó el procesamiento.',
  },
  nombre_incierto_segun_autor: {
    label: 'Nombre incierto según el autor',
    warning: 'NOMBRE_INCIERTO_AUTOR',
    text: 'El nombre conserva el signo «?» del original.',
  },
  poligono_aproximado_segun_autor: {
    label: 'Polígono aproximado según el autor',
    warning: 'POLIGONO_APROXIMADO_AUTOR',
    text: 'El autor declara esta unidad como aproximada o artificial.',
  },
  geometria_reparada_make_valid: {
    label: 'Geometría reparada',
    text: 'Tras la simplificación se reparó la geometría de esta unidad (cambio registrado en la documentación de la fuente).',
  },
};

/**
 * Contratos de datos del atlas.
 *
 * Principios:
 *  1. Cada categoría histórica es una capa distinta. NO existe una propiedad
 *     única «territorio»: jurisdicción, control, presencia cultural, reclamo y
 *     acontecimiento son cosas diferentes y no se fusionan.
 *  2. Todo registro conserva período, categoría, fuente, licencia e
 *     incertidumbre (ver `Provenance`).
 *  3. Un dato sin validar puede existir en el contrato, pero la interfaz lo
 *     rotula como tal y la verificación de integridad impide publicarlo como
 *     validado si su evidencia es insuficiente.
 */

import type { CensusViewerMetadata } from './census';
import type { EditorialData, EditorialManifestFiles } from './editorial';
import type { NarrativePackage } from './narrative';
import type { NarrativeGeoPackage } from './narrativeGeo';
import type { NarrativeEventsPackage } from './narrativeEvents';
import type { NarrativeAreasPackage } from './narrativeAreas';
import type { PlacesPackage } from './places';
import type { NarrativeCorrectionsPackage } from './narrativeCorrections';
import type { ResourcesPackage } from './resources';
import type { EpiloguePackage } from './epilogue';
import type { SymbolCatalog } from '../symbols/model';

/* ───────────────────────── Categorías ───────────────────────── */

/** Las cinco naturalezas históricas que la interfaz distingue. */
export type HistoricalCategory =
  | 'administrative_jurisdiction' // quién tenía la competencia legal/administrativa (nominal)
  | 'census_division_reconstruction' // división estadística de un censo, reconstruida retrospectivamente (NO es jurisdicción)
  | 'territorial_control' // quién ejercía control efectivo (militar, político)
  | 'cultural_presence' // presencia y áreas culturales/lingüísticas
  | 'claimed_or_disputed' // territorios reclamados o en disputa
  | 'point_event'; // acontecimientos puntuales

export const HISTORICAL_CATEGORIES: readonly HistoricalCategory[] = [
  'census_division_reconstruction',
  'administrative_jurisdiction',
  'territorial_control',
  'cultural_presence',
  'claimed_or_disputed',
  'point_event',
] as const;

/* ───────────────────────── Evidencia ───────────────────────── */

/**
 * Nivel de respaldo de una fuente. Equivale a la escala A–D de
 * `research/historia/cronologia-verificada.md`.
 *  - primary_document  (A) texto de la norma o documento leído
 *  - academic          (B) bibliografía académica leída o confirmada
 *  - secondary         (C) fuente secundaria o divulgativa: orienta, NO basta para publicar
 *  - institutional     (D) relato institucional (p. ej. un organismo): requiere contraste
 *  - unverified            sin verificar o solo informe interno de trabajo
 */
export type EvidenceLevel =
  | 'primary_document'
  | 'academic'
  | 'secondary'
  | 'institutional'
  | 'unverified';

/* ───────────────────────── Licencias ───────────────────────── */

export type LicenseStatus =
  | 'verified' // texto de la licencia leído en la fuente oficial
  | 'pending' // sin confirmar: no se publican datos con este estado
  | 'none_declared' // la fuente externa no declara licencia reutilizable: solo admite referencia citada y enlazada; no es 'verified' ni acredita permiso
  | 'restricted'; // restringida (NC, ND u otra): prohibida en el frontend publicable

export interface LicenseInfo {
  /** Nombre legible, p. ej. «CC BY 2.5 AR». */
  name: string;
  status: LicenseStatus;
  url?: string;
  /** Texto exacto de atribución exigido por la licencia, si existe. */
  attribution?: string;
  /** Condiciones relevantes: compartir igual, no comercial, no obras derivadas. */
  conditions?: string[];
}

/* ───────────────────────── Fuentes ───────────────────────── */

export type SourceKind =
  | 'bibliographic' // obra solo citada; no es un insumo de datos de una capa
  | 'norm' // ley, decreto, tratado
  | 'academic' // artículo, libro, tesis
  | 'cartographic' // mapa o conjunto de datos geográficos
  | 'statistical' // censo, tabla estadística
  | 'institutional' // sitio o publicación de un organismo
  | 'internal_report'; // informe de trabajo del proyecto (no es fuente histórica)

export interface SourceReference {
  id: string;
  kind: SourceKind;
  title: string;
  /** Autoría o institución responsable. */
  author?: string;
  url?: string;
  /** Fecha de consulta ISO (AAAA-MM-DD). */
  accessedOn?: string;
  evidence: EvidenceLevel;
  license: LicenseInfo;
  /** Aclaraciones: qué dice y qué NO dice esta fuente. */
  note?: string;
  /** Marca de datos sintéticos (solo fixtures de test). Prohibido en datos publicables. */
  synthetic?: boolean;
}

/* ───────────────────────── Incertidumbre ───────────────────────── */

export type UncertaintyLevel = 'low' | 'medium' | 'high' | 'unknown';

export type UncertaintyKind =
  | 'approximate_boundary' // límites aproximados
  | 'imprecise_period' // fechas o períodos imprecisos
  | 'conflicting_sources' // fuentes contradictorias
  | 'retrospective_reconstruction' // reconstruido hacia atrás sobre el mapa actual
  | 'nominal_not_effective'; // jurisdicción nominal, sin control efectivo documentado

export interface Uncertainty {
  level: UncertaintyLevel;
  kinds: UncertaintyKind[];
  /** Explicación breve en lenguaje llano. Obligatoria si level != 'low'. */
  note?: string;
  /** Fuentes que se contradicen entre sí (ids de SourceReference). */
  conflictingSourceIds?: string[];
}

/* ───────────────────────── Validación ───────────────────────── */

export type ValidationStatus =
  | 'pending' // «Cartografía/dato pendiente de validación»
  | 'in_review' // en revisión por el equipo de investigación
  | 'not_applicable' // solo ranuras sin geometría, sin derivación y con dataStatus «no_data»
  | 'validated'; // validado: exige fuentes publicables

export interface ValidationState {
  status: ValidationStatus;
  /** Quién/qué validó, si aplica (rol, no nombre personal). */
  reviewedBy?: string;
  reviewedOn?: string;
}

/* ───────────────────────── Procedencia común ───────────────────────── */

/** Campos que TODO registro histórico conserva. */
export interface Provenance {
  /** Períodos a los que aplica. */
  periodIds: string[];
  category: HistoricalCategory;
  sourceIds: string[];
  license: LicenseInfo;
  uncertainty: Uncertainty;
  validation: ValidationState;
}

/* ───────────────────────── Tiempo ───────────────────────── */

export type TemporalPrecision = 'exact' | 'year' | 'decade' | 'century' | 'circa' | 'unknown';

export interface HistoricalDate {
  /** Año (negativo = a. C.). null si se desconoce. */
  year: number | null;
  /** Mes y día solo si la fuente los documenta. */
  month?: number;
  day?: number;
  precision: TemporalPrecision;
  /** Cómo se muestra, p. ej. «28 de enero de 1782» o «siglo XVI (aprox.)». */
  label: string;
}

/* ───────────────────────── Período ───────────────────────── */

/** `span`: lapso con duración. `snapshot`: corte en una fecha (p. ej. un censo). */
export type PeriodKind = 'span' | 'snapshot' | 'present';

export type TextStatus = 'pending' | 'drafted' | 'validated';

export interface HistoricalPeriod {
  id: string;
  title: string;
  kind: PeriodKind;
  /** Texto corto que se muestra en la línea temporal, p. ej. «1869». */
  shortLabel: string;
  start: HistoricalDate;
  end: HistoricalDate;
  /** Resumen breve. `null` mientras no haya texto redactado y validado. */
  summary: string | null;
  summaryStatus: TextStatus;
  /**
   * Estado de la evidencia cartográfica disponible. Habla de los DATOS, no de
   * los hechos históricos: qué se puede o no mostrar hoy y por qué.
   */
  coverageNote: string;
  /** Capas «disponibles» (ranuras) para este período. Pueden estar sin datos. */
  layerIds: string[];
  /** Categorías que este período prevé mostrar. */
  categories: HistoricalCategory[];
  sourceIds: string[];
  license: LicenseInfo;
  uncertainty: Uncertainty;
  validation: ValidationState;
}

/* ───────────────────────── Capa ───────────────────────── */

export type LayerGeometryKind = 'polygon' | 'line' | 'point';

/**
 * De dónde sale la geometría:
 *  - period_map: digitalizada de un mapa de época
 *  - retrospective_reconstruction: reconstruida hacia atrás sobre cartografía actual
 *  - derived_from_text: derivada de una norma con método documentado
 *  - contemporary_reference: cartografía actual, solo para orientar
 *  - none: la capa aún no tiene geometría
 */
export type LayerDerivation =
  | 'period_map'
  | 'retrospective_reconstruction'
  | 'derived_from_text'
  | 'contemporary_reference'
  | 'none';

/** Estado de los datos de una capa. */
export type LayerDataStatus =
  | 'no_data' // ranura vacía: no hay archivo
  | 'pending_validation' // hay datos o candidatos, aún sin validar
  | 'validated' // datos validados, publicables
  | 'blocked_license'; // existe material pero su licencia lo impide

export interface LayerGeometrySource {
  /** Ruta relativa a `public/data/` (GeoJSON estático). */
  href: string;
  kind: LayerGeometryKind;
  /** Fecha de los datos originales (exigida por varias licencias). */
  dataDate?: string;
}

export interface HistoricalLayer extends Provenance {
  id: string;
  title: string;
  /** Rol: capa histórica o referencia contemporánea. La referencia NUNCA es frontera histórica. */
  role: 'historical' | 'contemporary_reference';
  description: string;
  /** Qué representa y qué NO representa. */
  represents: string;
  doesNotRepresent: string;
  derivation: LayerDerivation;
  dataStatus: LayerDataStatus;
  /** `null` mientras la capa no tenga geometría. */
  geometry: LayerGeometrySource | null;
  /** Visible por defecto al seleccionar un período. */
  defaultVisible: boolean;
  /** Fuentes en evaluación, todavía NO incorporadas (no respaldan datos). */
  candidateSourceIds?: string[];
}

/* ───────────────────────── Región ───────────────────────── */

/**
 * Entidad territorial concreta dentro de una capa (una unidad con nombre).
 * Pertenece a UNA categoría; nunca mezcla jurisdicción con control.
 */
export interface HistoricalRegion extends Provenance {
  id: string;
  name: string;
  /** Otros nombres o grafías documentados. */
  alternativeNames?: string[];
  layerId: string;
  /** `properties.id` del Feature en el GeoJSON de la capa. */
  featureId: string;
  /** Texto descriptivo breve (opcional). */
  description?: string;
  start?: HistoricalDate;
  end?: HistoricalDate;
}

/* ───────────────────────── Acontecimiento ───────────────────────── */

export type LocationPrecision = 'exact' | 'locality' | 'approximate' | 'region';

/** Ubicación documentada. Si no hay, el evento NO se dibuja en el mapa. */
export type EventLocation =
  | {
      status: 'documented';
      /** [longitud, latitud] WGS84. */
      coordinates: [number, number];
      precision: LocationPrecision;
      placeName: string;
      /** Fuentes que respaldan específicamente la ubicación. */
      locationSourceIds: string[];
    }
  | {
      status: 'unlocated';
      reason: string;
    };

export interface HistoricalEvent extends Provenance {
  id: string;
  title: string;
  /** Fecha del acto (sanción, firma, batalla). */
  actDate: HistoricalDate;
  /** Fecha de efecto o aplicación, si difiere. */
  effectDate?: HistoricalDate;
  /** Qué tipo de hecho es, sin cambiar la categoría de capa (siempre point_event). */
  nature: 'legal_act' | 'treaty' | 'foundation' | 'military' | 'political' | 'other';
  summary: string;
  location: EventLocation;
  /** Debe ser 'point_event'. */
  category: 'point_event';
}

/* ───────────────────────── Paquete de datos ───────────────────────── */

/** Qué es esta compilación: la vista LOCAL de revisión (contenido provisional) o la compilación PÚBLICA (solo lo aprobado por el autor). */
export type BuildKind = 'review' | 'public';

export interface PublicationInfo {
  generatedOn: string;
  /** Cantidad de unidades aprobadas incluidas y su registro (`publicacion.json`). */
  units: number;
  record: string;
}

export interface AtlasManifest {
  schemaVersion: 1;
  /** Por defecto (ausente) se trata como vista local de revisión. */
  build?: BuildKind;
  publication?: PublicationInfo;
  /** Declaración visible: el estado de completitud del atlas. */
  completeness: 'architecture_only' | 'partial' | 'complete';
  statement: string;
  generatedOn: string;
  files: {
    periods: string;
    layers: string;
    events: string;
    regions: string;
    sources: string;
    /** Paquete de cortes censales (Fase 4A): metadatos del visor, integridad y trazabilidad de la sincronización. */
    census?: { viewerMetadata: string; integrity: string; sync: string };
    /** Paquete editorial PROVISIONAL (Fase 5D, desde 4C): en revisión, sin validar. */
    editorial?: EditorialManifestFiles;
    /** Estructura narrativa 6G (Fase 6H): propuesta en revisión. */
    narrative?: string;
    /** Destinos de cámara 6I (candidatos en revisión). */
    narrativeCamera?: string;
    /** Acontecimientos 6C–6F (candidatos en revisión). */
    narrativeEvents?: string;
    /** Áreas de presencia indígena (ilustración aproximada, 6M). */
    narrativeAreas?: string;
    /** Correcciones editoriales propuestas por 6L (6M). */
    narrativeCorrections?: string;
    /** Recursos históricos de 6O para la vista local de revisión (6P). */
    resources?: string;
    /** Límites provinciales actuales de referencia (componente opcional). */
    provincialReference?: string;
    /** Atribución administrativa por corte censal (componente opcional): año → archivo. Reconstrucción retrospectiva; no son fronteras de época. */
    jurisdicciones?: Record<string, string>;
    /** Catálogo de estados y fechas de estado, en su PROYECCIÓN pública (E7-P3): solo se declara si el componente aprobado trae ambos. */
    estados?: { catalogo: string; tiempos: string };
    /** Base geográfica física de Sudamérica (7A; componente opcional): costa, ríos y lagos actuales, sin fronteras. */
    geoBase?: string;
    /** Catálogo de localizaciones históricas (7A; todavía sin datos): hipótesis con fuentes, licencias e incertidumbre. Solo vista local de revisión. */
    places?: string;
    /** Fichas regionales de ANTES: solo declarado públicamente con aprobación propia. */
    antes?: string;
    /** Epílogo editorial (E8-E/E8-I). En la edición pública solo se declara si el autor aprobó su texto exacto. */
    epilogue?: string;
    /** Catálogo de fichas de símbolos históricos (E8-S/E8-I). En la edición pública solo trae el subconjunto aprobado, con sus imágenes. */
    symbols?: string;
  };
}

export interface AtlasData {
  manifest: AtlasManifest;
  periods: HistoricalPeriod[];
  layers: HistoricalLayer[];
  events: HistoricalEvent[];
  regions: HistoricalRegion[];
  sources: SourceReference[];
  /** Metadatos de los cortes censales (advertencias, rótulos, limitaciones). Ausente si no hay cortes. */
  census?: CensusViewerMetadata;
  /** Acontecimientos, relato y fuentes provisionales (en revisión). Ausente si el paquete no lo trae. */
  editorial?: EditorialData;
  /** Capítulos y escenas 6G (propuesta en revisión). Ausente si el paquete no lo trae. */
  narrative?: NarrativePackage;
  /** Destinos de cámara de la georreferenciación 6I (candidatos). Ausente si no se publican. */
  narrativeGeo?: NarrativeGeoPackage;
  /** Acontecimientos 6C–6F con símbolos y capa cultural (candidatos en revisión). */
  narrativeEvents?: NarrativeEventsPackage;
  /** Presencia indígena como ilustración aproximada (en revisión). */
  narrativeAreas?: NarrativeAreasPackage;
  /** Correcciones 6L propuestas (en revisión). */
  narrativeCorrections?: NarrativeCorrectionsPackage;
  /** Recursos históricos de 6O (en revisión local, no aprobados). */
  resources?: ResourcesPackage;
  /** Localizaciones históricas con hipótesis (7A). Ausente mientras no haya datos revisados por el autor. */
  places?: PlacesPackage;
  /** Texto del epílogo. Ausente = el recorrido no tiene epílogo (p. ej. una compilación pública sin aprobación de su texto). */
  epilogue?: EpiloguePackage;
  /** Fichas de símbolos históricos. Ausente = no hay fichas que mostrar. */
  symbols?: SymbolCatalog;
}

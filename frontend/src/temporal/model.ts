/** 6Q-A: contratos sin conexión al visor ni al empaquetado público de 6P. */
import type { LicenseInfo } from '../domain/types';
import type { FrameSpec } from '../story/frames';

/** Año documental: negativo = a. C.; sin año cero. Calendario gregoriano proléptico. */
export interface CalendarDay { year: number; month: number; day: number }
export interface TemporalDate {
  label: string;
  precision: 'day' | 'month' | 'year' | 'range' | 'unknown';
  /** Límites de incertidumbre de UNA fecha; null no significa vigencia ilimitada. */
  earliest: CalendarDay | null;
  latest: CalendarDay | null;
}
export interface TemporalInterval {
  start: TemporalDate;
  end: TemporalDate;
  /** Extremos inclusivos; abierto debe declararse, nunca deducirse de un vacío. */
  openStart: boolean;
  openEnd: boolean;
  basis: string;
}
export interface TemporalEvidence {
  eventDate?: TemporalDate;
  legalDate?: TemporalDate;
  effectiveDate?: TemporalDate;
  sceneInterval?: TemporalInterval;
  /** Etapa documentada de una entidad, sin deducir extinción por un cambio de dependencia. */
  entityInterval?: TemporalInterval;
  relationInterval?: TemporalInterval;
  censusReference?: TemporalDate;
  /** Independiente de fechas jurídicas, del censo y de la elaboración del archivo. */
  geometryValidity?: TemporalInterval;
  documentDate?: TemporalDate;
}

/** Ninguna función de 6Q-A concede aprobación. Las unidades se resolverán mediante 6P. */
export interface PublicationState {
  status: 'pending' | 'excluded';
  publicable: false;
  legacyUnitIds: string[];
  reason: string;
}
export interface EvidenceRef { sourceId: string; locator: string; supports: string }
export interface Provenance {
  evidence: EvidenceRef[];
  license: LicenseInfo;
  publication: PublicationState;
}
export interface GeographicPrecision {
  kind: 'site' | 'regional' | 'source-declared' | 'unknown';
  datum: string | null;
  errorMeters: number | null;
  note: string;
}
export type Representation =
  | { kind: 'none'; reason: string; documentSourceIds: string[] }
  | { kind: 'verified-geometry' | 'contextual-region' | 'historical-point'; geometryId: string };

export interface TemporalSource {
  id: string;
  title: string;
  url: string | null;
  license: LicenseInfo;
  /** Una fuente documental puede tener fecha distinta al período que describe. */
  documentDate: TemporalDate;
}
interface RecordBase extends Provenance {
  id: string;
  title: string;
  summary: string;
  limitations: string[];
  time: TemporalEvidence;
  representation: Representation;
  precision: GeographicPrecision;
}
export interface TerritorialEntity extends RecordBase {
  kind: 'territory';
  entityType: 'indigenous-presence' | 'jurisdiction' | 'province' | 'administration' | 'other';
  /** Nominal, control y presencia son afirmaciones distintas, incluso superpuestas. */
  claim: 'nominal' | 'documented-control' | 'documented-presence' | 'unspecified';
}
export interface SettlementEntity extends RecordBase {
  kind: 'settlement';
  /** Cada asiento temporal tiene ID propio; el nombre moderno no lo geocodifica. */
  continuityGroup: string | null;
}
export interface TemporalEvent extends RecordBase {
  kind: 'event';
  eventType: 'exploration' | 'foundation' | 'relocation' | 'legal' | 'political' | 'cultural' | 'other';
  entityIds: string[];
  thread: 'main' | 'malvinas' | 'cultural';
}
export interface HistoricalRelation extends Provenance {
  id: string;
  fromIds: string[];
  toIds: string[];
  /** null si la relación no remite a un acontecimiento identificado; no fabricar uno. */
  eventId: string | null;
  time: TemporalEvidence;
  description: string;
  sourceRelationType: string;
  originContinuity: 'continues' | 'ends-phase' | 'unknown';
  relationType: 'relocation' | 'division' | 'creation' | 'dependence' | 'succession' | 'other';
  /** Una relación de traslado no implica itinerario ni operación espacial. */
  spatialOperation: 'none';
}
export type LayerKind = 'historical-boundary' | 'nominal-jurisdiction' | 'documented-control'
  | 'indigenous-presence' | 'settlements' | 'expeditions-relocations' | 'census-divisions' | 'current-reference';
export interface GeometryRecord extends Provenance {
  id: string;
  resource: { href: string; format: 'geojson' };
  shape: 'point' | 'line' | 'polygon';
  role: LayerKind | 'contextual-region';
  quality: 'verified' | 'contextual' | 'candidate' | 'statistical-reconstruction' | 'current-reference';
  validity: TemporalInterval | null;
  precision: GeographicPrecision;
  interpretation: string;
}
interface LayerBase extends Provenance {
  id: string;
  title: string;
  time: TemporalEvidence;
  precision: GeographicPrecision;
  interpretation: { represents: string; doesNotRepresent: string };
  geometryIds: string[];
  recordIds: string[];
  defaultEnabled: false;
}
export interface HistoricalBoundaryLayer extends LayerBase { kind: 'historical-boundary' }
export interface NominalJurisdictionLayer extends LayerBase { kind: 'nominal-jurisdiction' }
export interface DocumentedControlLayer extends LayerBase { kind: 'documented-control' }
export interface IndigenousPresenceLayer extends LayerBase { kind: 'indigenous-presence' }
export interface SettlementsLayer extends LayerBase { kind: 'settlements' }
export interface ExpeditionsRelocationsLayer extends LayerBase { kind: 'expeditions-relocations' }
export interface CensusDivisionsLayer extends LayerBase {
  kind: 'census-divisions';
  time: TemporalEvidence & { censusReference: TemporalDate };
}
export interface CurrentReferenceLayer extends LayerBase { kind: 'current-reference' }
export type LayerDefinition = HistoricalBoundaryLayer | NominalJurisdictionLayer | DocumentedControlLayer
  | IndigenousPresenceLayer | SettlementsLayer | ExpeditionsRelocationsLayer | CensusDivisionsLayer | CurrentReferenceLayer;

export interface TemporalCatalog {
  sources: TemporalSource[];
  entities: Array<TerritorialEntity | SettlementEntity>;
  events: TemporalEvent[];
  relations: HistoricalRelation[];
  geometries: GeometryRecord[];
  layers: LayerDefinition[];
}

/** Cortes elegidos documentalmente, nunca inferidos del título de una capa. Solo revisión local. */
export interface TerritorialSnapshot {
  id: string;
  /** Una serie reemplaza su propio corte; control y jurisdicción pueden usar series independientes. */
  seriesId: string;
  cartographicDate: TemporalDate;
  layerIds: string[];
  allowEarlierReference: boolean;
  /** Reproducción documental contextual: nunca certifica vigencia geométrica. */
  referenceOnly?: boolean;
  limitations: string[];
}
export type TimelineEntry = {
  id: string;
  title: string;
  time: TemporalEvidence;
  anchor: TemporalDate;
  publication: PublicationState;
} & (
  | { kind: 'scene'; sceneId: string; frame: FrameSpec; thread: 'main' | 'malvinas' }
  | { kind: 'event'; eventId: string; sceneId?: string; thread: 'main' | 'malvinas' }
  | { kind: 'census'; periodId: string; layerId: string; referenceYear: number }
  | { kind: 'cultural'; eventId: string; optional: true }
  /** Cierre editorial del recorrido (R2-C/E8-E). No es una escena: sin intervalo, geometría ni estado territorial propios. */
  | { kind: 'epilogue'; epilogueId: string }
);

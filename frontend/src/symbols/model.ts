import type { TemporalDate } from '../temporal/model';

export interface SymbolSource {
  id: string;
  title: string;
  institution: string;
  url: string;
  checkedOn: string;
}

export interface SymbolAsset {
  id: string;
  file: string;
  pageUrl: string;
  permalink: string;
  fileUrl: string;
  author: string;
  repository: string;
  representation: 'photograph-of-original' | 'photograph-of-replica' | 'modern-reconstruction';
  representationLabel: string;
  representationDate: string;
  authenticity: string;
  generation: 'sourced-not-ai';
  alt: string;
  license: 'CC-BY-2.5' | 'CC-BY-4.0' | 'CC-BY-SA-3.0';
  licenseUrl: string;
  credit: string;
  changes: string;
  rights: { status: 'verified' | 'pending' | 'rejected'; evidenceUrl: string; statement: string; checkedOn: string };
  /** Restricción vigente sobre el ARCHIVO (p. ej. «sustituido» en Commons): mientras exista, la imagen no se distribuye ni se muestra. */
  restriction?: { kind: string; replacement?: string; checkedOn: string; note: string };
  checkedOn: string;
  sourcePageSha256: string;
  originalSha256: string;
  originalBytes: number;
  sha256: string;
  bytes: number;
  width: number;
  height: number;
}

export interface SymbolBinding {
  kind: 'event' | 'document';
  targetId: string;
  from: string;
  to: string;
  relation: 'documentary-context' | 'documentary-comparison';
}

/**
 * Dónde se ofrece el símbolo: una escena Y un acontecimiento o documento fechado de su asociación. La escena no basta ni se deduce de la cercanía
 * cronológica. `date` es el día del acontecimiento o documento (un día AAAA-MM-DD dentro de la ventana de la asociación).
 */
export interface SymbolPlacement {
  sceneId: string;
  kind: SymbolBinding['kind'];
  targetId: string;
  date: string;
  intent?: SymbolBinding['relation'];
  /** Acontecimiento de la escena tras el cual se muestra una comparación; solo ordena, no asocia. */
  afterEvent?: string;
}

export interface HistoricalSymbol {
  id: string;
  name: string;
  entity: string;
  category: 'military' | 'institutional' | 'historical-object' | 'naval' | 'provincial';
  period: {
    label: string;
    documentedFrom: string | null;
    documentedTo: string | null;
    basis: string;
    continuousUseAsserted: false;
  };
  context: string;
  warnings: string[];
  sourceIds: string[];
  bindings: SymbolBinding[];
  /** Propuesta de investigación: NO es una asociación y no viaja a lo público. */
  proposal?: { sceneIds: string[]; note: string };
  /** Colocaciones aprobables. Vacía = el símbolo permanece en el catálogo sin mostrarse. */
  placements: SymbolPlacement[];
  /** Por qué no está conectado (solo catálogo de investigación). */
  connectionNote?: string;
  assetId: string | null;
  referenceOnlyReason: string | null;
  publication: 'not-approved' | 'approved';
  /** Solo en la edición pública: versión exacta (hash) y fecha de la aprobación del autor. */
  approval?: { sha256: string; fecha: string };
}

export interface SymbolCatalog {
  schemaVersion: 1;
  phase: string;
  checkedOn: string;
  /** «not-approved»: catálogo de investigación completo (vista de revisión). «approved-subset»: solo lo aprobado, compuesto por la compuerta. */
  publication: 'not-approved' | 'approved-subset';
  priorResearch?: string[];
  sources: SymbolSource[];
  assets: SymbolAsset[];
  symbols: HistoricalSymbol[];
}

/** Scene ranges alone are deliberately insufficient: callers identify a dated episode or document. */
export interface SymbolContext {
  kind: SymbolBinding['kind'];
  targetId: string;
  date: TemporalDate;
  intent?: 'documentary-context' | 'documentary-comparison';
}

import type { ResearchDetail } from './historicalResearch';
/**
 * Acontecimientos de las investigaciones 6C–6F (Fase 6J), PROVISIONALES: candidatos en revisión, `publicable=false`.
 * «Corroborado» o «documentado con reservas» NO es aprobación. La localización de cámara sale de 6I (ver `narrativeGeo.ts`).
 */
export type EventState = 'ficha_5d' | 'corroborado' | 'condicionado' | 'documentado_con_reservas' | 'candidato' | 'retenido';

export interface EventSourceRef {
  ref: string;
  locators: string[];
  lectura: string | null;
}

export interface EventChild {
  id: string;
  title: string;
  date: string;
  summary: string;
  state: 'corroborado' | 'condicionado';
  place: string | null;
  sources: EventSourceRef[];
}

export interface EventCoverage {
  clase: string;
  localizaciones: string[];
  necesidad: string;
}

export interface EventRecord {
  key: string;
  id: string;
  pkg: string;
  title: string;
  date: string;
  state: EventState;
  summary?: string;
  context?: string | null;
  consequence?: string | null;
  importance?: string | null;
  place?: string | null;
  kind?: string;
  hilo?: string;
  extra?: string[];
  reservas?: string[];
  actors?: string[];
  sources?: EventSourceRef[];
  rights?: string;
  children?: EventChild[];
  marcador?: string | null;
  /** Hay ficha 5D (se muestra con su ficha propia). */
  editorialId?: string;
  /** 5D lo retiene como condicionado: se nombra, no se resume. */
  retained?: boolean;
  /** Evento de Malvinas que 6G no asignó y se agregó a la subescena que contiene su fecha. */
  agregadoPorFecha?: boolean;
  cobertura?: EventCoverage | null;
  history?: ResearchDetail;
  review: Record<string, string>;
}

export interface SourceEntry {
  /** Metadatos explícitos del catálogo; fecha de obra y edición se conservan por separado. */
  date?: string;
  version?: string;
  urlFicha?: string;
  urlDescarga?: string;
  title: string | null;
  author?: string;
  url?: string;
  lectura?: string;
  licencia?: string;
  cautela?: string;
  malformed?: boolean;
  missing?: boolean;
}

export interface SymbolMilestone {
  fecha: string;
  hecho: string;
  nota: string | null;
  fuentes: string[];
}

export interface SymbolRecord {
  id: string;
  nombre: string;
  creacion: Record<string, string>;
  hitos: SymbolMilestone[];
  representaciones: Array<{ id: string; fecha: string; estado: string; descripcion: string | null; fuente: string | null; imagenDisponible: false }>;
  relatoIncierto: string | null;
  cambiosGraficos: string | null;
  leyenda: string | null;
  fuentes: string[];
}

export interface ReadingSection {
  id: string;
  title: string;
  sceneIds: string[];
  eventIds: string[];
  paragraphs: Array<{ id: string; text: string; state: string; sources: EventSourceRef[] }>;
}

export interface NarrativeEventsPackage {
  schemaVersion: number;
  status: 'candidato_en_revision_humana' | 'compilacion_publica';
  publicable: boolean;
  publicationApproved: boolean;
  counts: Record<string, unknown>;
  events: Record<string, EventRecord>;
  sceneEvents: Record<string, string[]>;
  simbolos: SymbolRecord[];
  symbolPlacement: Array<{ eventId: string; placement: string; rule: string }>;
  cultural: {
    id: string;
    label: string;
    defaultEnabled: false;
    contexto: string;
    presentacion: string;
    eventos: EventRecord[];
  };
  lecturas: ReadingSection[];
  fuentes: Record<string, SourceEntry>;
}

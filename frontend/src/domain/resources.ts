/**
 * Recursos históricos de 6O incorporados SOLO a la vista local de revisión (Fase 6P): un facsímil de época y una ficha de evidencia.
 * `publicable=false`: la clase A/B de 6O es un resultado de investigación, no una aprobación. Nunca se georreferencian ni generan geometrías.
 */
export interface ResourceFile {
  path: string;
  bytes: number;
  sha256: string;
  sha1Commons: string;
  ancho: number;
  alto: number;
  tipo: string;
}

export interface HistoricalResource {
  id: string;
  origen6O?: string;
  clase6O?: 'A' | 'B';
  tipo: 'facsimil' | 'ficha_evidencia';
  titulo: string;
  autoria: string;
  fecha: string;
  /** Escenas junto a las que se consulta (no son marcadores del mapa). */
  escenas: string[];
  archivo: ResourceFile | null;
  ubicacion?: { enMapa: false; motivo: string; superficieDescrita: string };
  uso: string;
  explicacion: string;
  limites: string[];
  derechos: { estado: string; escaneo: string | null; url: string; atribucionRequerida: boolean; sugerencia: string; alcance: string };
  fuente: { url: string; consulta: string; evidencia: string };
  revisionPendiente?: string[];
  review: Record<string, string>;
}

export interface ResourcesPackage {
  schemaVersion: number;
  status: 'recursos_en_revision_local' | 'compilacion_publica';
  publicable: boolean;
  publicationApproved: boolean;
  note?: string;
  source?: string;
  inputsSha256?: Record<string, string>;
  counts?: { evaluados6O: number; clases6O: Record<string, number>; incorporados: number; descartadosCoD: number };
  recursos: HistoricalResource[];
}

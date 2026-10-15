/**
 * Correcciones editoriales PROPUESTAS por 6L (Fase 6M). Una propuesta del grupo A es una versión textual acotada lista para revisión
 * humana, NO una aprobación. B = borrador pendiente de revisión especializada; C = excluida.
 */
export type CorrectionGroup = 'A' | 'B' | 'C';
export type CorrectionStatus = 'propuesta_completa' | 'pendiente' | 'excluida';

export interface SceneCorrection {
  grupo: CorrectionGroup;
  status: CorrectionStatus;
  completa: boolean;
  problema: string | null;
  propuesto: {
    title: string;
    date: { display: string; precision: string };
    lead: string;
    expand: string;
    comprehension: string;
    protagonists: string[];
    map: { evidence: string; precision: string; camera: string };
  } | null;
}

export interface ChipCorrection {
  grupo: CorrectionGroup;
  status: CorrectionStatus;
  excluded: boolean;
  date?: string;
  summary?: string;
  reserva?: string;
}

export interface NarrativeCorrectionsPackage {
  schemaVersion: number;
  status: 'correcciones_propuestas_en_revision';
  publicable: false;
  publicationApproved: false;
  note: string;
  source: string;
  counts: { scenes: number; completas: number; pendientes: number; excluidas: number; chips: number; chipsExcluidos: number };
  scenes: Record<string, SceneCorrection>;
  chips: Record<string, ChipCorrection>;
}

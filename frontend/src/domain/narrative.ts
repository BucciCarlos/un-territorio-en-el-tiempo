/**
 * Estructura narrativa 6G (Fase 6H): 7 capítulos, 20 escenas maestras y 10 pasos de Malvinas.
 * PROPUESTA EN REVISIÓN: ningún gate está aprobado y nada es publicable. Solo estructura y textos de 6G, más el título y la fecha
 * textual de cada acontecimiento referido; las fichas y fuentes completas viven en los paquetes de origen.
 */
export interface NarrativeHecho {
  package: string;
  id: string;
  title: string;
  date: string;
  sourceIds: string[];
  tier: string | null;
  /** El acontecimiento tiene ficha en el paquete editorial 5D (se puede abrir). */
  editorialId?: string;
  /** 5D lo retiene como «condicionado»: se nombra, no se presenta como hecho establecido. */
  retained?: boolean;
}

export interface NarrativeScene {
  id: string;
  kind: 'master' | 'nested';
  chapterId: string;
  /** Gran período 5D al que pertenece (gp-1 … gp-7). */
  periodId: string;
  tier: string;
  title: string;
  date: { display: string; precision: string };
  lead: string;
  comprehension: string;
  expand: string;
  protagonists: string[];
  map: { evidence: string; precision: string; camera: string };
  rights: string;
  review: Record<string, string>;
  hechos: NarrativeHecho[];
  parentSceneId?: string;
  stepNumber?: number;
  sourceScene?: string;
  /** Encuadre de orientación: usa un punto 6I, nunca una geometría de jurisdicción. */
  cameraContext?: { pointId: string; radiusDeg: number; label: string; note: string };
}

export interface NarrativeChapter {
  id: string;
  order: number;
  /** Orden original (1–7) que decide la atmósfera visual cuando la compilación pública incluye solo algunos capítulos. */
  toneOrder?: number;
  title: string;
  period: string;
  sceneIds: string[];
}

export interface NarrativePackage {
  schemaVersion: number;
  status: 'propuesta_en_revision_humana' | 'compilacion_publica';
  publicationApproved: boolean;
  publicationEligible: boolean;
  asOf: string;
  note: string;
  source: string;
  counts: { chapters: number; masterScenes: number; nestedScenes: number; hechosReferidos: number };
  design: { mapRule: string; contemporaryReferenceRule: string };
  globalGates: { requiredHumanReviews: string[]; [k: string]: unknown };
  optionalLayers: Array<{ id: string; label: string; defaultEnabled: boolean; publicationEligible: boolean; integrated: boolean }>;
  chapters: NarrativeChapter[];
  /** Orden de lectura (30 escenas). */
  sequence: string[];
  scenes: NarrativeScene[];
}

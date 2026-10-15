/**
 * PROTOTIPO INTERNO DE DISEÑO (Fases 6M y 6P): manchas difusas, nunca polígonos ni fronteras. Autoría del frontend; sin localización
 * documental ni fuente cartográfica; no es evidencia de la presencia de ningún pueblo en ninguna fecha. Se conserva solo en la vista local
 * de revisión y queda EXCLUIDO de toda compilación pública (ver scripts/publish.mjs).
 */
export type AreaState = 'full' | 'dim' | 'hidden';

export interface AreaLobe {
  lon: number;
  lat: number;
  /** Semi-ejes en grados (no menos de `minRadiusDeg`): nunca una extensión precisa. */
  rx: number;
  ry: number;
  rot: number;
  /** Intensidad relativa del núcleo (0–1). */
  w: number;
}

export interface AreaGroup {
  id: string;
  region: string;
  label: string;
  detail: string;
  lobes: AreaLobe[];
}

export interface AreaRegime {
  defaultOn: boolean;
  states: Record<string, AreaState>;
  note: string;
}

export interface NarrativeAreasPackage {
  schemaVersion: number;
  status: 'ilustracion_aproximada_en_revision';
  publicable: false;
  publicationApproved: false;
  kind: 'illustrative_diffuse_areas';
  role: 'prototipo_interno_de_diseno';
  publicacion: 'excluida_de_toda_compilacion_publica';
  note: string;
  basis: string;
  warning: string;
  review: Record<string, string>;
  minRadiusDeg: number;
  regions: Record<string, string>;
  groups: AreaGroup[];
  /** Por escena: qué regiones se muestran, tenues u ocultas (para no superponer presencia indígena y jurisdicción colonial). */
  regimes: Record<string, AreaRegime>;
}

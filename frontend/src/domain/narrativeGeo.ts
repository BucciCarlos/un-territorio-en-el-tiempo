/**
 * Destinos de cámara de la Fase 6I (georreferenciación), CANDIDATOS en revisión: orientan la cámara, no son marcadores de
 * acontecimientos. Cada punto declara su clase y su precisión; una referencia actual NO es el emplazamiento histórico.
 */
export type PointClass = 'emplazamiento_comprobado' | 'referencia_contextual' | 'region_aproximada';
export type SceneGeoClass = PointClass | 'sin_respaldo';

export interface GeoPoint {
  id: string;
  name: string;
  lon: number;
  lat: number;
  clase: PointClass;
  metodo: string;
  precision: string;
  confianza: string;
  fuenteCoordenadas: string;
  licencia: string;
  atribucion: string;
  justificacion: string;
  errorMetros: number | null;
}

export interface SceneGeo {
  clase: SceneGeoClass;
  modo: string;
  center: [number, number] | null;
  zoom: number | null;
  principal: string | null;
  candidatos: string[];
  conjunto: string[];
  motivoSinAncla: string | null;
  eventosSinCoordenada: string[];
  /** Encuadre propio de un acontecimiento sin coordenada (sin marcador): solo cámara, nunca cambia el encuadre general de la escena. */
  encuadresEventos?: Record<string, { modo: string; radioGrados: number }>;
  instruccion: string;
}

export interface HumanDecision {
  id: string;
  prioridad: string;
  escena: string;
  titulo: string;
  hallazgo: string;
  decisionPropuesta: string;
  bloqueaPublicacion: boolean;
  estado: string;
}

export interface NarrativeGeoPackage {
  schemaVersion: number;
  status: 'candidato_en_revision_humana' | 'compilacion_publica';
  publicable: boolean;
  publicationApproved: boolean;
  counts: { scenes: number; points: number; decisionesPendientes: number; scenesByClass: Record<string, number> };
  points: Record<string, GeoPoint>;
  scenes: Record<string, SceneGeo>;
  anomaliasCsv6C: string[];
  decisiones: HumanDecision[];
}

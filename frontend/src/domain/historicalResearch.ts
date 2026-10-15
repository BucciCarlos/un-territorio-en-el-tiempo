/** Detalle documental de una unidad 6P de acontecimiento. No contiene cartografía. */
export interface ResearchRelation {
  id: string;
  from: Array<{ id: string; label: string }>;
  to: Array<{ id: string; label: string }>;
  type: string;
  date: string;
  originContinues: boolean;
  description: string;
  sourceIds: string[];
  spatialOperation: 'none';
}
export interface ResearchEntity {
  id: string; title: string; type: string; authority: string; seat: string;
  start: string; end: string; claim: string; precision: string; limitations: string;
  sourceIds: string[];
  representation: { kind: 'none'; reason: string };
}
export interface ResearchDetail {
  kind: string;
  fromResearch: string[];
  start: string; end: string; precision: string; locationPrecision: string;
  representation: { kind: 'none'; reason: string };
  entities: ResearchEntity[];
  relations: ResearchRelation[];
  expeditions: Array<{ id: string; origin: string; region: string; period: string; actors: string; outcome: string; limitations: string; route: 'none'; sourceIds: string[] }>;
  continuity?: { group: string; order: number; label: string };
  aliases?: string[];
  connections?: Array<{ origin: string; destination: string; date: string; type: string; direct: boolean; expeditionOrigin: string | null; actors: string[]; note: string; sourceIds: string[] }>;
  presence?: Array<{ people: string; evidence: string; period: string; location: string; precision: string; uncertainty: string; sourceIds: string[] }>;
}

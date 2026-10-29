export function canonicalHistoryKey(key: string): string;
export function normalizeHistory(): { records: any[]; sources: Record<string, any>; entities: any[]; seats: any[]; expeditions: any[]; relations: any[] };
/** E18-H (E16-D2): listas explícitas de actores por acontecimiento 6S, con origen (D2 = aprobada; E18 = examen) y fundamento. */
export const ACTORES_6S: Record<string, { origen: 'D2' | 'E18'; actors: string[]; fundamento: string }>;
/** Períodos de vigencia [desde, hasta] de las autoridades con nombre propio, para impedir actores anacrónicos. */
export const VIGENCIA_AUTORIDADES: Record<string, [number, number]>;
export const LOCALIZADORES_E16: Record<string, Record<string, string[]>>;
export const AJUSTES_ESCENAS_E16: Record<string, { lead: string }>;

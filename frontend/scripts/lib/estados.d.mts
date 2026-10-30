/** Tipos mínimos del catálogo de estados históricos (la implementación es JavaScript con comentarios). */
export const VIGENTE_AL_CIERRE: string;
export const ANTERIOR_AL_ALCANCE: string;
export function dayBefore(iso: string): string;
export function dayAfter(iso: string): string;
export function fechaBounds(f: any): { lo?: string | null; hi?: string | null; error?: string };
export function tramoDeEstado(estado: any, cambios: Map<string, any>, alcance: { desde: string; hasta: string }): any;
export function dentroCierto(t: any, d1: string, d2: string): boolean;
export function validateEstados(cat: any, ctx: { jur: any; eventos: Record<string, any> | null }): { errors: string[]; warnings: string[]; info: any };
export function buildEstadosDoc(cat: any, ctx: { jur: any; eventos: Record<string, any> | null; adyacencias?: Record<string, Array<[string, string]>> }): any;
export function adyacenciasDe(jur: any, leerGeo: (corte: string) => any): Record<string, Array<[string, string]>>;
export function aplicabilidadDeGrupo(o: { corte: string; regla: string; entidad: string; censo: { desde: string; hasta: string }; cambios: any[]; alcance: { desde: string; hasta: string }; politica: any; vecinas: Set<string> | null }): any;
export function stable(obj: unknown): string;
export const PLANOS: string[];

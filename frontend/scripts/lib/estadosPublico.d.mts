export const PROYECCION_VERSION: number;
export function formasDeNorma(ref: string): string[];
export function retenciones(estados: any, tiempos: any): { cambios: string[]; normas: string[]; eventos: string[] };
export function patronRestringido(ret: { normas: string[]; eventos: string[] }): RegExp;
export function proyectarEstados(estados: any, ret: any, pat: RegExp): any;
export function proyectarTiempos(tiempos: any, ret: any, pat: RegExp): any;
export function proyectarBytes(estadosBytes: Buffer, tiemposBytes: Buffer): { estados: Buffer; tiempos: Buffer; retenciones: { cambios: string[]; normas: string[]; eventos: string[] } };
export function verificarProyeccion(estadosBytes: Buffer, tiemposBytes: Buffer): string[];
/** Filtra registros y conexiones por las aprobaciones de sus dependencias. */
export function filtrarTerritorios(universo: any, registros: any, ok: (id: string) => boolean): { doc: any; omitidos: Record<string, number> };

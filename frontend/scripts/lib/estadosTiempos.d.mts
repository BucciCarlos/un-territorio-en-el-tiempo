/** Tipos mínimos de las fechas de estado (la implementación es JavaScript con comentarios). */
export const CRITERIOS: string[];
export const MOTIVOS_SIN_ESTADO: string[];
export const EPILOGOS: string[];
export function sha256(data: string | Buffer): string;
export function cotas(f: any): { lo: string | null; hi: string | null } | null;
export function fechaEstructuradaDeEvento(e: any): { tipo: 'dia' | 'mes' | 'anio'; valor: string } | { conflicto: string } | null;
export function ventanaDeGuerra(catalogo: any): { desde: string; hasta: string } | null;
export function validateTiempos(src: any, ctx: any): { errors: string[]; warnings: string[]; info: any };
export function buildTiemposDoc(src: any, ctx: any): any;
export function listaDeRevision(src: any, ctx: any): { lecturas: any[]; ordenNoMonotono: any[] };
export function stable(obj: unknown): string;
export const CAUSAS_INCERTIDUMBRE: string[];

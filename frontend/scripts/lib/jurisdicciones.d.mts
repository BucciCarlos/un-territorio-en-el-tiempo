/** Tipos mínimos de la atribución administrativa por corte (la implementación es JavaScript con comentarios). */
export const ORD: string[];
export function sha256(data: string | Buffer): string;
export function dateRange(s: string): [string, string] | null;
export function matches(sel: any, props: any): boolean;
export const DIMENSIONES: string[];
export function fundamentos(rule: any, table: any, dim: string): Array<{ x: any; doc: any }>;
export function certezaMaxima(rule: any, table: any, dim?: string): string;
export function avisosDe(rule: any, table: any): string[];
export function validateTable(table: any, featuresOf?: (corte: string) => any[] | null): { errors: string[]; warnings: string[]; assignments: Map<string, any> };
export function assignUnits(features: any[], reglas: any[]): { of: number[]; count: Map<string, number>; unassigned: string[]; overlapping: Map<string, string[]> };
export function buildCutDoc(table: any, corte: string, features: any[], inputBytes: Buffer): { doc: any; errors: string[]; report: Record<string, any>; assignment: ReturnType<typeof assignUnits> };
export function buildMatrixDoc(table: any): any;
export function stable(obj: unknown): string;

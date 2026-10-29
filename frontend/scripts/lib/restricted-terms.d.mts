export function normalizeForRestricted(text: string): string;
export function hasAnida(text: string): boolean;
export const OTHER_TERMS: {
  datos: RegExp;
  fuentesEditoriales: RegExp;
  distContenido: RegExp;
  sync: RegExp;
  estados: RegExp;
  seguro: RegExp;
};
export const OTHER_FILENAME_TERMS: RegExp;
export function restrictedHits(text: string, others?: RegExp): string[];
export function hasRestricted(text: string, others?: RegExp): boolean;

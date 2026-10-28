/**
 * Epílogo editorial «El recorrido continúa» (R2-C/E8-E, E8-I). Cierre del atlas: texto breve, sin geometría, jurisdicción ni estado territorial.
 * Es una UNIDAD editorial aprobable: la compilación pública solo lo contiene si el autor aprobó este texto exacto (hash vigente).
 */
export const EPILOGUE_ID = 'epilogo:malvinas-2026';
export const EPILOGUE_YEAR = 2026;

export interface EpiloguePackage {
  schemaVersion: 1;
  /** «propuesta_en_revision_humana» en la vista de revisión; «compilacion_publica» en la edición pública. */
  status: 'propuesta_en_revision_humana' | 'compilacion_publica';
  publicable?: false;
  publicationApproved: boolean;
  note?: string;
  id: string;
  kicker: string;
  year: number;
  title: string;
  paragraphs: string[];
  /** Solo en la edición pública: versión exacta (hash) y fecha de la aprobación del autor. */
  approval?: { sha256: string; fecha: string };
}

const DAY = /^\d{4}-\d{2}-\d{2}/;
export function validateEpilogue(pkg: EpiloguePackage, mode: 'review' | 'public'): string[] {
  const out: string[] = [];
  if (pkg.schemaVersion !== 1) out.push('versión de epílogo desconocida');
  if (pkg.id !== EPILOGUE_ID) out.push(`el epílogo debe usar el identificador «${EPILOGUE_ID}» (el de la entrada «sin estado» de E3)`);
  if (pkg.year !== EPILOGUE_YEAR) out.push(`el epílogo conserva la fecha ${EPILOGUE_YEAR}`);
  for (const [k, v] of [['kicker', pkg.kicker], ['title', pkg.title]] as const) if (typeof v !== 'string' || !v.trim()) out.push(`falta «${k}»`);
  if (!Array.isArray(pkg.paragraphs) || pkg.paragraphs.length < 1 || pkg.paragraphs.length > 6 || pkg.paragraphs.some((p) => typeof p !== 'string' || !p.trim())) out.push('el epílogo debe tener entre uno y seis párrafos con texto');
  if (/"(coordinates|features|geometry|geometries)"\s*:/.test(JSON.stringify(pkg))) out.push('el epílogo no tiene geometría');
  if (mode === 'review' && (pkg.status !== 'propuesta_en_revision_humana' || pkg.publicationApproved !== false)) out.push('en revisión el epílogo es una propuesta no aprobada');
  if (mode === 'public' && (pkg.status !== 'compilacion_publica' || pkg.publicationApproved !== true || !/^[a-f0-9]{64}$/.test(pkg.approval?.sha256 ?? '') || !DAY.test(pkg.approval?.fecha ?? ''))) {
    out.push('el epílogo público debe traer el registro de la aprobación del autor');
  }
  return out;
}

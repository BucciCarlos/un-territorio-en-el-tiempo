/**
 * Base geográfica FÍSICA de Sudamérica (Fase 7A): costas, islas, lagos naturales, ríos principales y rótulos de regiones físicas, de Natural Earth
 * (dominio público). Es una referencia de ORIENTACIÓN, siempre la geografía de HOY: no contiene fronteras políticas y no afirma que ninguna costa,
 * río o lago ocupara esa posición en una época histórica. Se genera con scripts/geo-base/build_base_fisica.py.
 */
export type GeoBasePoint = [number, number];

export interface GeoBaseSource {
  id: string;
  capa: 'tierra' | 'rios' | 'lagos' | 'referencias';
  urlDescarga: string;
  urlFicha: string;
  versionNaturalEarth: string;
  sha256Zip: string;
  sha256Shp: string;
  uso: string;
  cautela: string;
}

export interface GeoBaseReference {
  id: string;
  rotulo: string;
  nombreNaturalEarth: string;
  tipo: 'cordillera' | 'region_fisica' | 'meseta';
  at: GeoBasePoint;
}

export interface GeoBase {
  schemaVersion: 1;
  role: 'physical_base';
  label: string;
  warning: string;
  atribucion: string;
  licencia: { nombre: string; url: string; estado: string; verificadaEl: string; nota: string };
  alcance: { ventana: [number, number, number, number]; detalle: [number, number, number, number]; escala: string; fronterasPoliticas: false; embalses: false };
  proceso: string[];
  fuentes: GeoBaseSource[];
  /** Anillos de tierra (continente e islas); se rellenan con regla par-impar. */
  tierra: GeoBasePoint[][];
  lagos: Array<{ nombre: string | null; rings: GeoBasePoint[][] }>;
  /** `rango` es la escala de importancia de Natural Earth (1 = mayor). */
  rios: Array<{ nombre: string | null; rango: number; linea: GeoBasePoint[] }>;
  referencias: GeoBaseReference[];
  conteos: Record<string, number>;
}

const SHA = /^[0-9a-f]{64}$/;
const NE_HOST = /^https:\/\/(www\.naturalearthdata\.com|naturalearth\.s3\.amazonaws\.com)\//;
/** Campos que delatarían una capa política o administrativa (no pertenecen a una base física). */
const POLITICAL_KEYS = /"(admin|adm0_a3|iso_a2|iso_a3|sovereignt|subunit|geounit|formal_en|boundary|border|frontera|pais)"\s*:/i;

/** Verifica el contrato de la base física. Devuelve la lista de problemas (vacía = correcta). */
export function validateGeoBase(x: unknown): string[] {
  const out: string[] = [];
  const g = x as Partial<GeoBase> | null;
  if (!g || typeof g !== 'object') return ['La base geográfica no es un objeto.'];
  if (g.schemaVersion !== 1) out.push('schemaVersion debe ser 1.');
  if (g.role !== 'physical_base') out.push('role debe ser «physical_base».');
  if (!g.label?.trim() || !g.warning?.trim()) out.push('Falta la etiqueta o la advertencia de geografía actual.');
  if (!g.atribucion?.trim()) out.push('Falta la atribución.');
  if (!g.licencia?.nombre || !g.licencia.url || !g.licencia.estado || !g.licencia.verificadaEl) out.push('Falta la licencia con su URL, estado y fecha de verificación.');
  if (!Array.isArray(g.proceso) || g.proceso.length === 0) out.push('Falta el proceso de transformación.');
  if (!g.alcance || g.alcance.fronterasPoliticas !== false || g.alcance.embalses !== false || !Array.isArray(g.alcance.ventana) || g.alcance.ventana.length !== 4) {
    out.push('El alcance debe declarar la ventana y que no hay fronteras políticas ni embalses.');
  }
  if (!Array.isArray(g.fuentes) || g.fuentes.length === 0) out.push('Faltan las fuentes.');
  for (const f of g.fuentes ?? []) {
    const w = `fuente ${f?.id ?? '?'}`;
    if (!f?.id || !f.capa) out.push(`${w}: falta id o capa.`);
    if (!NE_HOST.test(f?.urlDescarga ?? '') || !NE_HOST.test(f?.urlFicha ?? '')) out.push(`${w}: las URL deben ser de Natural Earth.`);
    if (!/^\d+\.\d+\.\d+$/.test(f?.versionNaturalEarth ?? '')) out.push(`${w}: falta la versión de Natural Earth.`);
    if (!SHA.test(f?.sha256Zip ?? '') || !SHA.test(f?.sha256Shp ?? '')) out.push(`${w}: faltan los SHA-256 del recurso original.`);
    if (!f?.uso?.trim() || !f?.cautela?.trim()) out.push(`${w}: falta el uso o la cautela.`);
  }
  for (const k of ['tierra', 'lagos', 'rios', 'referencias'] as const) if (!Array.isArray(g[k]) || g[k]!.length === 0) out.push(`La capa «${k}» está vacía o ausente.`);
  const [w0, s0, e0, n0] = g.alcance?.ventana ?? [-180, -90, 180, 90];
  const inWin = (p: unknown) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && (p as number[])[0]! >= w0 - 1e-6 && (p as number[])[0]! <= e0 + 1e-6 && (p as number[])[1]! >= s0 - 1e-6 && (p as number[])[1]! <= n0 + 1e-6;
  const badRing = (r: unknown) => !Array.isArray(r) || r.length < 4 || !r.every(inWin);
  if ((g.tierra ?? []).some(badRing)) out.push('Hay anillos de tierra inválidos o fuera de la ventana.');
  if ((g.lagos ?? []).some((l) => !Array.isArray(l.rings) || l.rings.some(badRing))) out.push('Hay lagos inválidos o fuera de la ventana.');
  if ((g.rios ?? []).some((r) => !Number.isInteger(r.rango) || r.rango < 1 || r.rango > 9 || !Array.isArray(r.linea) || r.linea.length < 2 || !r.linea.every(inWin))) out.push('Hay ríos inválidos, sin rango o fuera de la ventana.');
  if ((g.referencias ?? []).some((r) => !r.rotulo || !inWin(r.at))) out.push('Hay rótulos de referencia inválidos.');
  const sans = JSON.stringify({ ...g, fuentes: undefined, licencia: undefined, proceso: undefined, alcance: undefined, warning: undefined, atribucion: undefined, label: undefined });
  if (POLITICAL_KEYS.test(sans)) out.push('La base física no puede traer campos de fronteras o divisiones políticas.');
  return out;
}

/** Escalones de visibilidad de los ríos según el zoom de la cámara (k = 1 es el encuadre general del país). */
export const RIVER_TIERS = [
  { id: 'a', maxRango: 4, minK: 0 },
  { id: 'b', maxRango: 6, minK: 1.25 },
  { id: 'c', maxRango: 9, minK: 2.6 },
] as const;

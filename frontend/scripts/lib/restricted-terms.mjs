/**
 * Detección de material cartográfico restringido «ANIDA» (E17-B).
 *
 * `/anida/i` daba falsos positivos con «Humanidades», «noticiashumanidades», «anidado»… y no atrapaba
 * variantes codificadas (`%41NIDA`, `&#65;NIDA`, `\\u0041NIDA`). Aquí «ANIDA» se reconoce solo como término,
 * identificador o recurso propio (delimitado por algo que no sea una letra) y tras normalizar la
 * codificación de URL, entidades HTML y escapes de JSON.
 *
 * Los demás términos restringidos (nc-nd, by-nc, ipums, indec_2022, departamentos_2022…) conservan su
 * comportamiento original: expresiones regulares sin normalizar, declaradas por cada punto de control.
 * No aprueba ni publica nada; es una compuerta de detección.
 */

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '' };

/** Un paso de decodificación: %XX, entidades numéricas/nombradas y escapes \\uXXXX / \\xXX. */
function decodeOnce(s) {
  let out = s;
  if (out.includes('%')) {
    out = out.replace(/(?:%[0-9a-fA-F]{2})+/g, (run) => {
      try { return decodeURIComponent(run); } catch { /* secuencia UTF-8 inválida: se decodifica byte a byte */ }
      return run.replace(/%([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    });
  }
  if (out.includes('&')) {
    out = out
      .replace(/&#x([0-9a-fA-F]{1,6});?/gi, (m, h) => safeChar(parseInt(h, 16), m))
      .replace(/&#(\d{1,7});?/g, (m, d) => safeChar(parseInt(d, 10), m))
      .replace(/&([a-zA-Z]{2,6});/g, (m, n) => (NAMED[n.toLowerCase()] ?? m));
  }
  if (out.includes('\\')) {
    out = out
      .replace(/\\u\{([0-9a-fA-F]{1,6})\}/g, (m, h) => safeChar(parseInt(h, 16), m))
      .replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => safeChar(parseInt(h, 16), m))
      .replace(/\\x([0-9a-fA-F]{2})/g, (m, h) => safeChar(parseInt(h, 16), m));
  }
  return out;
}
function safeChar(code, fallback) {
  try { return String.fromCodePoint(code); } catch { return fallback; }
}

/** Texto en forma canónica para comparar: decodificado, NFKC, sin caracteres invisibles ni marcas diacríticas. */
export function normalizeForRestricted(text) {
  let s = String(text ?? '');
  // Camino rápido: ASCII puro sin codificaciones; no hay nada que normalizar.
  if (!/[%&\\\u0080-\uffff]/.test(s)) return s;
  for (let i = 0; i < 5; i++) { const next = decodeOnce(s); if (next === s) break; s = next; }
  return s
    .normalize('NFKC')
    .replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')
    .normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
}

/**
 * «ANIDA» como palabra propia: a ambos lados no hay letras (`ANIDA`, `anida-capa-18`, `ANIDA_2020`,
 * `/datos/anida/x.shp`, `anida.zip`, `capa=anida&`). También `capaAnida` / `ANIDAcapa` (identificadores en
 * camelCase) y la forma espaciada `A.N.I.D.A` / `A N I D A`.
 * No: «Humanidades», «noticiashumanidades», «anidado», «anidados», «comunidades», «urbanidad».
 */
const ANIDA_PROPIO = /(?<![A-Za-z])anida(?![A-Za-z])/i;
const ANIDA_CAMEL = /(?<=[a-z])(?:Anida(?![a-z])|ANIDA(?![A-Za-z]))|(?<![A-Za-z])ANIDA(?![A-Z])/;
const ANIDA_ESPACIADA = /(?<![A-Za-z])a[\s._\-/]+n[\s._\-/]+i[\s._\-/]+d[\s._\-/]+a(?![A-Za-z])/i;

export function hasAnida(text) {
  const s = normalizeForRestricted(text);
  return ANIDA_PROPIO.test(s) || ANIDA_CAMEL.test(s) || ANIDA_ESPACIADA.test(s);
}

/** Conjuntos de otros términos (comportamiento original de cada control; sin `anida`). */
export const OTHER_TERMS = {
  /** Datos publicados y catálogos (data-integrity, inspect-dist, 7B2). */
  datos: /nc-nd|by-nc|ipums|departamentos_2022|indec_2022/i,
  /** Fuentes editoriales: se citan, por eso se tolera el término by-nc (se exige «solo se cita» aparte). */
  fuentesEditoriales: /nc-nd|ipums|departamentos_2022|indec_2022/i,
  /** Contenido servido por inspect-dist: incluye el marcador sintético. */
  distContenido: /nc-nd|by-nc|ipums|departamentos_2022|indec_2022|"synthetic"/i,
  /** sync-data (paquete cartográfico de origen). */
  sync: /nc-nd|by-nc|ipums|synthetic|"sintétic/i,
  /** Catálogo de estados. */
  estados: /nc-nd|by-nc|ipums/i,
  /** Textos justificativos de tiempos de estado. */
  seguro: /nc-nd|by-nc|ipums|research\/|ampliacion-concurso|R2-[A-Z]|pendiente de revisi/i,
};

/** Nombres de archivo sospechosos de inspect-dist (sin `anida`, que se evalúa con `hasAnida`). */
export const OTHER_FILENAME_TERMS = /ipums|indec|original|derived|provenance|node_modules|fixtures|synthetic|\.venv/i;

/** Lista de términos hallados (['anida', 'ipums'…]); vacía si el texto está limpio. */
export function restrictedHits(text, others = OTHER_TERMS.datos) {
  const s = String(text ?? '');
  const hits = [];
  if (hasAnida(s)) hits.push('anida');
  const m = s.match(new RegExp(others.source, others.flags.replace(/g/g, '')));
  if (m) hits.push(m[0].toLowerCase());
  return hits;
}

/** Equivalente de `regex.test(texto)` para un conjunto de otros términos más ANIDA. */
export const hasRestricted = (text, others = OTHER_TERMS.datos) => restrictedHits(text, others).length > 0;

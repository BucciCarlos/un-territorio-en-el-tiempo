/**
 * Proyección PÚBLICA del catálogo de estados y de las fechas de estado (R2-C / E7-P3).
 *
 * Los documentos de `public/data/estados/` son de REVISIÓN: llevan marcas internas (`derechos.publicable:false`, bloqueos, principios de trabajo), los títulos y
 * normas de los hechos con retención editorial y los identificadores de investigación. La compilación pública NO los copia: copia esta proyección, calculada de
 * forma pura y determinista a partir de ellos (los mismos bytes dan siempre los mismos bytes) y verificada con una guarda que falla si queda cualquier rastro
 * de lo retenido. Lo que NO hace la proyección: no inventa datos, no reescribe fechas ni certezas, no levanta ninguna retención y no esconde un bloqueo de
 * derechos: la licencia pendiente de los portadores se conserva tal cual (`license.status`), de modo que el componente sigue sin poder aprobarse hasta que el
 * autor la resuelva en la fuente. La aprobación recae sobre el hash de los bytes proyectados.
 */
export const PROYECCION_VERSION = 1;

const clone = (x) => JSON.parse(JSON.stringify(x));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NEUTRO_CAMBIO = 'Cambio de condición cuya norma está en revisión editorial';
const NEUTRO_LIMITACION = 'Limitación documental en revisión editorial: el detalle no se publica mientras dure la retención.';

/** Formas con que puede aparecer en un texto una norma retenida (número con y sin puntos, año) y sus identificadores. */
export function formasDeNorma(ref) {
  const m = /^(ley|decreto)-(\d+)-(\d{4})$/.exec(ref);
  if (!m) return [ref];
  const n = m[2];
  const miles = n.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return [ref, ...(m[1] === 'ley' ? [n.length >= 4 ? n : `ley-${n}`, miles, `Ley ${miles}`, `ley-${n}`] : [`${n}/${m[3]}`, `${n}-${m[3]}`, `Decreto ${n}/${m[3]}`]), ...(n.length >= 4 ? [] : [])];
}

/** Normas y claves retenidas, derivadas del propio catálogo (y de las entradas de fechas retenidas), nunca escritas a mano. */
export function retenciones(estados, tiempos) {
  const cambios = (estados.cambios ?? []).filter((c) => c.restricciones?.length);
  const normas = new Set(cambios.flatMap((c) => (c.fuentes ?? []).map((f) => f.ref)));
  const eventos = new Set(cambios.flatMap((c) => c.restricciones));
  for (const [k, t] of Object.entries(tiempos?.entradas ?? {})) if (t.retenido) eventos.add(k.replace(/^event:/, ''));
  for (const e of eventos) { const m = /^ret:(ley|decreto)-(\d+)-(\d{4})$/.exec(e); if (m) normas.add(`${m[1]}-${m[2]}-${m[3]}`); }
  return { cambios: cambios.map((c) => c.id), normas: [...normas].sort(), eventos: [...eventos].sort() };
}

/** Patrón que ninguna parte del documento proyectado puede contener. */
export function patronRestringido(ret) {
  const piezas = [...ret.normas.flatMap(formasDeNorma), ...ret.eventos, 'ret:ley', 'ret:decreto'];
  return new RegExp([...new Set(piezas)].filter((s) => s.length >= 4).map(esc).join('|'), 'i');
}

const renombrar = (value, mapa) => {
  if (Array.isArray(value)) return value.map((v) => renombrar(v, mapa));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [mapa.get(k) ?? k, renombrar(v, mapa)]));
  return typeof value === 'string' && mapa.has(value) ? mapa.get(value) : value;
};
const hayRastro = (doc, pat) => pat.test(JSON.stringify(doc));

export function proyectarEstados(estados, ret, pat) {
  const doc = clone(estados);
  const restringidas = new Set(ret.normas);
  const idsCambio = new Map(ret.cambios.map((id, i) => [id, `C-ret-${i + 1}`]));
  /* 1) cambios retenidos: sin título, notas, fechas legales, fuentes ni la propia retención */
  for (const c of doc.cambios) {
    delete c.restricciones;
    c.fuentes = (c.fuentes ?? []).filter((f) => !restringidas.has(f.ref));
    if (idsCambio.has(c.id)) {
      c.titulo = NEUTRO_CAMBIO;
      delete c.legal;
      if (c.fecha) delete c.fecha.nota;
      delete c.nota;
      if (c.geometria?.continuidad) c.geometria.continuidad = c.geometria.continuidad.map(({ localizador: _l, ...x }) => x);
    }
  }
  for (const n of ret.normas) delete doc.normas[n];
  /* 2) limitaciones que nombran lo retenido: texto neutro y clave neutra */
  const lim = new Map();
  for (const [k, v] of Object.entries(doc.limitaciones)) if (pat.test(k) || pat.test(String(v))) { lim.set(k, `lim-ret-${lim.size + 1}`); doc.limitaciones[k] = NEUTRO_LIMITACION; }
  /* 3) estados: sin fuentes retenidas, sin marcas de derechos de revisión y sin nombres ni motivos que citen la norma retenida */
  for (const s of doc.estados) {
    s.fuentes = (s.fuentes ?? []).filter((f) => !restringidas.has(f.ref));
    delete s.derechos;
    if (pat.test(s.nombre)) s.nombre = s.nombre.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (s.sinFundamento?.motivo && pat.test(s.sinFundamento.motivo)) s.sinFundamento = { ...s.sinFundamento, motivo: 'La norma que lo establece está en revisión editorial: no hay atribución ni delimitación legal publicada para este espacio.' };
  }
  for (const p of Object.values(doc.portadores)) delete p.derechos;
  delete doc.principios;
  /* 4) renombrar los identificadores que contienen la norma (cambios y limitaciones) en todo el documento */
  const mapa = new Map([...idsCambio, ...lim]);
  const salida = renombrar(doc, mapa);
  /* 5) lo que aún nombre lo retenido en un texto libre (conflictos, relaciones, notas) se reemplaza por un texto neutro; una CLAVE con el rastro no se puede reparar: falla */
  const NEUTRO_TEXTO = 'Detalle en revisión editorial.';
  const depurar = (v) => {
    if (Array.isArray(v)) return v.map(depurar);
    if (v && typeof v === 'object') {
      for (const k of Object.keys(v)) if (pat.test(k)) throw new Error('Proyección pública bloqueada: una clave del catálogo nombra una norma retenida');
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, depurar(x)]));
    }
    return typeof v === 'string' && pat.test(v) ? NEUTRO_TEXTO : v;
  };
  const limpio = depurar(salida);
  Object.assign(salida, limpio);
  salida.proyeccionPublica = { version: PROYECCION_VERSION, nota: 'Proyección pública del catálogo: sin marcas de revisión, sin normas ni títulos de hechos con retención editorial. No cambia fechas, certezas ni vigencias.' };
  if (hayRastro(salida, pat)) throw new Error('Proyección pública bloqueada: queda un rastro de una norma o hecho retenido en el catálogo de estados');
  return salida;
}

export function proyectarTiempos(tiempos, ret, pat) {
  const doc = clone(tiempos);
  const entradas = {};
  let quitadas = 0;
  for (const [k, t] of Object.entries(doc.entradas)) {
    if (t.retenido || pat.test(k)) { quitadas++; continue; }
    const e = { ...t };
    delete e.retenido; delete e.revision; delete e.nota;
    if (typeof e.fuente === 'string' && pat.test(e.fuente)) { delete e.fuente; e.justificacion = 'Fecha de la norma central de la entrada.'; }
    if (typeof e.justificacion === 'string' && pat.test(e.justificacion)) e.justificacion = 'Fecha de la norma central de la entrada.';
    entradas[k] = e;
  }
  doc.entradas = entradas;
  delete doc.inputsSha256;
  doc.counts = { ...doc.counts };
  delete doc.counts.retenidos;
  doc.counts.entradas -= quitadas; doc.counts.acontecimientos -= quitadas;
  doc.proyeccionPublica = { version: PROYECCION_VERSION, nota: 'Proyección pública de las fechas de estado: sin las entradas de hechos con retención editorial y sin notas de revisión.' };
  if (hayRastro(doc, pat)) throw new Error('Proyección pública bloqueada: queda un rastro de un hecho retenido en las fechas de estado');
  return doc;
}

const stable = (o) => JSON.stringify(o, null, 2) + '\n';
/** Entrada: bytes de revisión de los dos documentos. Salida: bytes públicos. Lanza (fail-closed) si no puede garantizar la proyección. */
export function proyectarBytes(estadosBytes, tiemposBytes) {
  const estados = JSON.parse(estadosBytes.toString('utf8'));
  const tiempos = JSON.parse(tiemposBytes.toString('utf8'));
  if (estados.proyeccionPublica || tiempos.proyeccionPublica) throw new Error('El documento ya es una proyección pública');
  const ret = retenciones(estados, tiempos);
  const pat = patronRestringido(ret);
  return {
    estados: Buffer.from(stable(proyectarEstados(estados, ret, pat))),
    tiempos: Buffer.from(stable(proyectarTiempos(tiempos, ret, pat))),
    retenciones: ret,
  };
}

/** Comprobación independiente sobre los bytes que de verdad viajan: ¿cumplen los dos archivos la proyección? */
export function verificarProyeccion(estadosBytes, tiemposBytes) {
  const out = [];
  let e, t;
  try { e = JSON.parse(estadosBytes.toString('utf8')); t = JSON.parse(tiemposBytes.toString('utf8')); } catch { return ['estados: JSON inválido']; }
  if (e.proyeccionPublica?.version !== PROYECCION_VERSION) out.push('estados/estados.json no es una proyección pública');
  if (t.proyeccionPublica?.version !== PROYECCION_VERSION) out.push('estados/tiempos.json no es una proyección pública');
  const txt = JSON.stringify(e) + JSON.stringify(t);
  for (const k of ['derechos', 'restricciones', 'principios', 'revision', 'retenido', 'inputsSha256']) if (new RegExp(`"${k}"\\s*:`).test(txt)) out.push(`la proyección conserva «${k}»`);
  if (/ret:(ley|decreto)-|"ley-(14037|23775|947)|decreto-905/i.test(txt)) out.push('la proyección conserva el rastro de una norma o hecho retenido');
  return out;
}

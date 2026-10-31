/**
 * Proyección PÚBLICA del catálogo de estados y de las fechas de estado (R2-C / E7-P3).
 *
 * Los documentos de `public/data/estados/` son de REVISIÓN: llevan marcas internas (`derechos.publicable:false`, bloqueos, principios de trabajo), los títulos y
 * normas de los hechos con retención editorial y los identificadores de investigación. La compilación pública NO los copia: copia esta proyección, calculada de
 * forma pura y determinista a partir de ellos (los mismos bytes dan siempre los mismos bytes) y verificada con una guarda que falla si queda cualquier rastro
 * de lo retenido. Lo que NO hace la proyección: no inventa datos, no reescribe fechas ni certezas, no levanta ninguna retención y no esconde un bloqueo de
 * derechos: la licencia de los portadores se conserva tal cual (`license.status`), de modo que una licencia pendiente sigue bloqueando el componente hasta que el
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

/* ───────────────────────── E19-F5 · Proyección pública de las capas territoriales históricas (E18/E19) ───────────────────────── */
/**
 * `territorios/historicos.json` es un documento de REVISIÓN (`publicable:false`, rutas internas del generador, principios de trabajo). La compilación
 * pública NO lo copia: emite una PROYECCIÓN calculada en dos pasos, ambos puros y deterministas:
 *
 *   1. `universoTerritorios`: el contenido APROBABLE del componente `component:territorios-historicos` (lo que el autor revisa y aprueba por hash):
 *      sin campos de revisión, con los cambios retenidos renombrados igual que en la proyección del catálogo de estados (`C-ret-N`) y sin ningún
 *      registro que dependa de una unidad sin versión aprobable (retenciones). Falla (fail-closed) si queda un rastro de lo retenido.
 *   2. `filtrarTerritorios`: dado el conjunto de unidades APROBADAS, conserva solo los registros cuyas dependencias declaradas (acontecimientos,
 *      puntos de cámara, lugares, escenas y el catálogo de estados) están aprobadas. Un registro con una dependencia sin aprobar se OMITE ENTERO:
 *      nunca se trunca (truncar el fin de una ubicación la haría persistir — el error de Gaboto/Santa Fe la Vieja en 1776). De las listas de
 *      referencias (acontecimientos que nombran una organización, escenas de una secuencia) quedan solo los elementos aprobados.
 *
 * No inventa ni reescribe fechas, vigencias, puntos ni textos: copia o quita. Lo omitido se cuenta (sin identificadores) en `proyeccionPublica.omitidos`.
 */
export const TERRITORIOS_PUBLICOS_VERSION = 1;
export const TERRITORIOS_ARCHIVO = 'territorios/historicos.json';
/** Campos del documento de revisión que nunca viajan (marcas de revisión, rutas internas del generador, principios de trabajo, inventario de otros componentes). */
export const TERRITORIOS_CAMPOS_DE_REVISION = ['status', 'publicable', 'publicationApproved', 'generadoDe', 'principios', 'recursosExistentes', 'counts'];
const TERRITORIOS_LISTAS = ['asentamientos', 'organizaciones', 'organizacionesSinUbicar', 'conexiones', 'redes', 'secuencias', 'acontecimientosVisuales', 'expediciones'];
/** Únicos campos de primer nivel con proyección declarada. Cualquier otro (p. ej. una lista nueva del generador) NO viaja hasta que se declare aquí
 *  con sus dependencias: no se publica nada cuya dependencia no se pueda filtrar. */
export const TERRITORIOS_CAMPOS_PROYECTADOS = ['schemaVersion', 'role', 'label', 'warning', 'traspasoAEstados', ...TERRITORIOS_LISTAS];
const CLAVE_DE_REGISTRO = { asentamientos: (r) => `asentamiento:${r.id}`, organizaciones: (r) => `organizacion:${r.entidad}`, organizacionesSinUbicar: (r) => `sinUbicar:${r.entidad}`, conexiones: (r) => `conexion:${r.id}`, acontecimientosVisuales: (r) => `visual:${r.evento}`, expediciones: (r) => `expedicion:${r.id}` };

/** Claves y textos (no números: las coordenadas no se comparan con el patrón de normas) que nombran lo retenido. */
export function rastroEnTextos(value, pat, path = '$') {
  if (Array.isArray(value)) { for (const [i, v] of value.entries()) { const r = rastroEnTextos(v, pat, `${path}[${i}]`); if (r) return r; } return null; }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) { if (pat.test(k)) return `${path}.${k}`; const r = rastroEnTextos(v, pat, `${path}.${k}`); if (r) return r; }
    return null;
  }
  return typeof value === 'string' && pat.test(value) ? path : null;
}

/** Retenciones del catálogo de estados (mismas que su proyección), a partir de los bytes de REVISIÓN; sin catálogo, solo las formas genéricas. */
export function retencionesDeBytes(estadosBytes, tiemposBytes) {
  if (!estadosBytes) return { cambios: [], normas: [], eventos: [] };
  const e = JSON.parse(estadosBytes.toString('utf8'));
  const t = tiemposBytes ? JSON.parse(tiemposBytes.toString('utf8')) : { entradas: {} };
  return retenciones(e, t);
}

/** Paso 1 · contenido aprobable (sin filtrar por aprobaciones). `aprobable(id)`: la unidad existe y tiene versión aprobable (no está denegada).
 *  Devuelve también, SIN publicarlo, qué registros quedaron fuera y por qué (`sinVersionAprobable`) y qué campos no tienen proyección (`sinProyeccion`). */
export function universoTerritorios(doc, ret, dependencias, aprobable) {
  const base = {};
  for (const k of TERRITORIOS_CAMPOS_PROYECTADOS) if (k in doc) base[k] = clone(doc[k]);
  const sinProyeccion = Object.keys(doc).filter((k) => !TERRITORIOS_CAMPOS_PROYECTADOS.includes(k) && !TERRITORIOS_CAMPOS_DE_REVISION.includes(k) && k !== 'proyeccionPublica').sort();
  const idsCambio = new Map(ret.cambios.map((id, i) => [id, `C-ret-${i + 1}`]));
  for (const o of [...(base.organizaciones ?? []), ...(base.organizacionesSinUbicar ?? [])]) {
    for (const c of o.catalogo?.cambios ?? []) if (idsCambio.has(c.cambio)) c.cambio = idsCambio.get(c.cambio);
  }
  const pat = patronRestringido(ret);
  const registros = dependencias(base).registros;
  // Un registro que, aun con los cambios renombrados, nombra lo retenido no tiene versión aprobable (no se «limpia» su texto).
  for (const [lista, clave] of Object.entries(CLAVE_DE_REGISTRO)) for (const r of base[lista] ?? []) {
    const rastro = rastroEnTextos(r, pat);
    if (rastro && registros[clave(r)]) registros[clave(r)].noAprobable.push(`${clave(r)}: nombra una norma o un hecho retenido (${rastro.replace(/^\$/, '')})`);
  }
  const { doc: universo, omitidos } = filtrarTerritorios(base, registros, aprobable);
  const quedan = new Set(Object.entries(CLAVE_DE_REGISTRO).flatMap(([lista, clave]) => (universo[lista] ?? []).map(clave)));
  const fuera = Object.entries(CLAVE_DE_REGISTRO).flatMap(([lista, clave]) => (base[lista] ?? []).map(clave)).filter((k) => !quedan.has(k)).map((k) => {
    const d = registros[k];
    const motivos = d.noAprobable.length ? d.noAprobable
      : d.todas.some((id) => !aprobable(id)) ? [`depende de unidades sin versión aprobable: ${d.todas.filter((id) => !aprobable(id)).join(', ')}`]
        : d.requiereAlguna && !d.alguna.some(aprobable) ? ['ningún acontecimiento aprobable la respalda'] : ['un extremo del vínculo no tiene versión aprobable'];
    return { registro: k, motivos };
  });
  const rastro = rastroEnTextos(universo, pat);
  if (rastro) throw new Error(`Proyección territorial bloqueada: ${rastro} nombra una norma o un hecho retenido`);
  return { universo, sinVersionAprobable: { cantidades: omitidos, registros: fuera }, sinProyeccion };
}

/** Paso 2 · filtrado por aprobación. `registros`: dependencias por registro calculadas sobre `universo` (ver `dependenciasTerritoriales`):
 *  `todas` (deben estar aprobadas todas), `alguna` + `requiereAlguna` (al menos una; la lista se filtra) y `referencias` (listas que se filtran). */
export function filtrarTerritorios(universo, registros, ok) {
  const doc = clone(universo);
  const omitidos = Object.fromEntries(TERRITORIOS_LISTAS.map((k) => [k, 0]));
  const pasa = (key) => {
    const d = registros[key];
    return !!d && !(d.noAprobable ?? []).length && d.todas.every(ok) && (!d.requiereAlguna || d.alguna.some(ok));
  };
  const quedan = (lista, key) => (doc[lista] ?? []).filter((r) => (pasa(key(r)) ? true : (omitidos[lista]++, false)));
  const evento = (k) => ok(`event:${k}`);
  doc.asentamientos = quedan('asentamientos', (a) => `asentamiento:${a.id}`);
  // Los metadatos visuales y esquemas se conservan enteros: todas sus citas y anclas requieren aprobación.
  doc.acontecimientosVisuales = quedan('acontecimientosVisuales', (a) => `visual:${a.evento}`);
  doc.expediciones = quedan('expediciones', (e) => `expedicion:${e.id}`);
  doc.organizaciones = quedan('organizaciones', (o) => `organizacion:${o.entidad}`).map((o) => ({ ...o, eventos: o.eventos.filter(evento) }));
  const orgs = new Set(doc.organizaciones.map((o) => o.entidad));
  for (const o of doc.organizaciones) if (o.sustituye && !orgs.has(o.sustituye)) delete o.sustituye;
  doc.organizacionesSinUbicar = quedan('organizacionesSinUbicar', (o) => `sinUbicar:${o.entidad}`).map((o) => ({ ...o, eventos: o.eventos.filter(evento) }));
  const asent = new Set(doc.asentamientos.map((a) => a.id));
  const extremo = (x) => !x || (x.asentamiento ? asent.has(x.asentamiento) : x.organizacion ? orgs.has(x.organizacion) : true);
  doc.conexiones = (doc.conexiones ?? []).filter((c) => (pasa(`conexion:${c.id}`) && extremo(c.origen) && extremo(c.destino) ? true : (omitidos.conexiones++, false)))
    .map((c) => ({ ...c, eventos: c.eventos.filter(evento) }));
  // Una red solo existe por sus vínculos: su ventana se recalcula con los que quedan (la misma regla del generador), no se hereda de vínculos omitidos.
  doc.redes = (doc.redes ?? []).flatMap((r) => {
    const cs = doc.conexiones.filter((c) => c.red === r.id);
    if (!cs.length) { omitidos.redes++; return []; }
    return [{ ...r, ventana: { ...r.ventana, desde: Math.min(...cs.map((c) => c.fecha.desde)), hasta: Math.max(...cs.map((c) => c.fecha.hasta)) } }];
  });
  doc.secuencias = (doc.secuencias ?? []).flatMap((s) => {
    const miembros = (s.miembros ?? []).filter((m) => pasa(`secuencia:${s.id}:${m.lugar}`)).map((m) => ({ ...m, escenas: (m.escenas ?? []).filter((e) => ok(`scene:${e}`)) }));
    if (!miembros.length) { omitidos.secuencias++; return []; }
    return [{ ...s, miembros, escenas: miembros.flatMap((m) => m.escenas) }];
  });
  const seqs = new Set(doc.secuencias.map((s) => s.id));
  for (const a of doc.asentamientos) if (a.secuencia && !seqs.has(a.secuencia)) delete a.secuencia;
  return { doc, omitidos };
}

const stableT = (o) => JSON.stringify(o, null, 2) + '\n';
/** Documento público final (o `null` si no queda ningún registro: entonces no viaja ningún archivo ni declaración). */
export function documentoPublicoTerritorios(universo, registros, ok) {
  const { doc, omitidos } = filtrarTerritorios(universo, registros, ok);
  if (!doc.asentamientos.length && !doc.organizaciones.length && !doc.organizacionesSinUbicar.length && !doc.conexiones.length && !doc.acontecimientosVisuales.length && !doc.expediciones.length) return null;
  doc.counts = {
    asentamientos: doc.asentamientos.length, asentamientosDibujables: doc.asentamientos.filter((a) => a.ubicaciones.some((u) => u.punto)).length,
    organizaciones: doc.organizaciones.length, organizacionesSinUbicar: doc.organizacionesSinUbicar.length,
    conexiones: doc.conexiones.length, conexionesDibujables: doc.conexiones.filter((c) => c.dibujable).length,
    acontecimientosVisuales: doc.acontecimientosVisuales.length, expediciones: doc.expediciones.length,
  };
  doc.proyeccionPublica = {
    version: TERRITORIOS_PUBLICOS_VERSION,
    nota: 'Proyección pública de las capas territoriales históricas: solo los registros cuyas dependencias (acontecimientos, puntos, lugares, escenas y catálogo de estados) aprobó el autor. Lo demás no forma parte de esta edición; no se trunca ni se deduce nada.',
    omitidos,
  };
  return Buffer.from(stableT(doc));
}

/**
 * Comprobación independiente sobre los bytes que de verdad viajan: proyección declarada, sin campos de revisión ni rastro de lo retenido, y TODA
 * referencia (de cualquier registro, incluidas las listas de acontecimientos y escenas) a una unidad aprobada. `dependencias(doc)` se recalcula sobre
 * el documento publicado: no se confía en el filtrado que lo produjo.
 */
export function verificarTerritorios(bytes, { aprobada, dependencias, ret }) {
  const out = [];
  let d;
  try { d = JSON.parse(bytes.toString('utf8')); } catch { return ['territorios: JSON inválido']; }
  if (d.proyeccionPublica?.version !== TERRITORIOS_PUBLICOS_VERSION) out.push(`${TERRITORIOS_ARCHIVO} no es una proyección pública`);
  for (const k of TERRITORIOS_CAMPOS_DE_REVISION.filter((x) => x !== 'counts')) if (k in d) out.push(`la proyección territorial conserva «${k}»`);
  for (const k of Object.keys(d)) if (![...TERRITORIOS_CAMPOS_PROYECTADOS, 'counts', 'proyeccionPublica'].includes(k)) out.push(`la proyección territorial lleva un campo sin proyección declarada «${k}»`);
  const rastro = rastroEnTextos(d, patronRestringido(ret));
  if (rastro) out.push(`la proyección territorial conserva el rastro de una norma o hecho retenido (${rastro})`);
  let dep;
  try { dep = dependencias(d); } catch (error) { return [...out, `territorios: estructura inválida (${error.message ?? error})`]; }
  for (const p of dep.problems) out.push(`territorios: ${p}`);
  for (const [key, r] of Object.entries(dep.registros)) {
    const falta = [...r.todas, ...r.alguna, ...(r.referencias ?? [])].filter((id) => !aprobada(id));
    if (falta.length) out.push(`territorios: ${key} viaja con dependencias no aprobadas (${[...new Set(falta)].join(', ')})`);
    if (r.requiereAlguna && !r.alguna.length) out.push(`territorios: ${key} viaja sin ningún acontecimiento aprobado que lo respalde`);
    if ((r.noAprobable ?? []).length) out.push(`territorios: ${key} viaja con una procedencia que no es una unidad aprobable (${r.noAprobable[0]})`);
  }
  return out;
}

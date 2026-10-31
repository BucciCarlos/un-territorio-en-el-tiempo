import { isEmptyLayerSlot } from './empty-layer-slot.mjs';

/** Dependencias efectivas de archivos redistribuidos. No interpreta rutas de archivos originales
 * (integrity/SYNC) como recursos públicos: solo sourceIds, layerIds, periodIds, geometry.href
 * y URL de fichas bibliográficas. La aprobación sigue perteneciendo a la unidad propietaria. */
export function componentDependencies(review, unit, units, markers) {
  const problems = [];
  const deps = new Set();
  const problem = (where, message) => problems.push(`${where}: ${message}`);
  const ownerOf = (path) => units.find((u) => u.componentFiles?.includes(path) || u.fileOf?.path === path);
  const localFile = (value, where) => {
    let path;
    try { path = decodeURIComponent(value).split(/[?#]/)[0]; } catch { problem(where, 'ruta inválida'); return; }
    if (!path || /(^\/|\\|(^|\/)\.\.?($|\/)|:)/.test(path) || /^(research|content|docs)\//.test(path)) {
      problem(where, `ruta interna no publicable: ${value}`); return;
    }
    if (!review.bytes.has(path)) { problem(where, `archivo referido ausente: ${path}`); return; }
    const owner = ownerOf(path);
    if (!owner) problem(where, `archivo referido sin unidad editorial: ${path}`);
    else if (owner.id !== unit.id) deps.add(owner.id);
  };
  const read = (path) => {
    try { return review.json(path); } catch { problem(path, 'JSON inválido'); return undefined; }
  };
  const index = (path) => {
    const data = read(path);
    if (!Array.isArray(data)) { problem(path, 'catálogo ausente o inválido'); return new Map(); }
    const out = new Map();
    for (const row of data) {
      if (!row?.id || out.has(row.id)) problem(path, `identificador ausente o repetido: ${row?.id}`);
      else out.set(row.id, row);
    }
    return out;
  };
  // Los otros componentes no consumen los catálogos globales, pero sus propios archivos
  // reciben exactamente los mismos controles de JSON, licencias y marcadores.
  const sources = unit.id === 'component:censos' ? index('sources.json') : new Map();
  const layers = unit.id === 'component:censos' ? index('layers.json') : new Map();
  const periods = unit.id === 'component:censos' ? index('periods.json') : new Map();
  const dataSources = new Set([...layers.values()].flatMap((l) => l.sourceIds ?? []));
  const license = (v, where, derivedData = true, ref = null) => {
    // «none_declared»: solo una fuente de sources.json que ninguna capa usa como insumo, con https y condiciones de «solo se cita» y «no se incorpora».
    const reference = v?.status === 'none_declared' && !!ref && ![...layers.values()].some((l) => (l.sourceIds ?? []).includes(ref.id) || (l.candidateSourceIds ?? []).includes(ref.id)) && /^https:\/\//.test(ref.url ?? '')
      && /solo se cita/i.test((v.conditions ?? []).join(' ')) && /no se incorpora/i.test((v.conditions ?? []).join(' '));
    if (!v || (v.status !== 'verified' && !reference) || !String(v.name ?? '').trim()) problem(where, 'licencia pendiente o incompleta');
    if (derivedData && /\bNC\b|\bND\b|non.?commercial|non.?derivatives|no.?comercial|sin.?derivadas/i.test(`${v?.name ?? ''} ${v?.url ?? ''}`)) problem(where, 'licencia incompatible con redistribución de datos derivados');
  };
  const visit = (v, where) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x, n) => visit(x, `${where}[${n}]`)); return; }
    if (v.validation?.status === 'not_applicable'
      && (!/^layers\.json\[\d+\]$/.test(where) || !isEmptyLayerSlot(v))) {
      problem(where, '«not_applicable» solo admite ranuras sin geometría, sin derivación y con dataStatus «no_data»');
    }
    // La licencia de una obra meramente citada no es permiso para redistribuir esa obra.
    // NC/ND bloquea datos derivados, sin declarar ilícita una referencia bibliográfica.
    const citationOnly = where.startsWith('sources.json[') && ['bibliographic', 'official_document'].includes(v.kind) && !dataSources.has(v.id);
    if ('license' in v) license(v.license, `${where}.license`, !citationOnly, where.startsWith('sources.json[') ? v : null);
    for (const [key, catalog] of [['sourceIds', sources], ['layerIds', layers], ['periodIds', periods]]) {
      if (!(key in v)) continue;
      if (!Array.isArray(v[key])) problem(where, `${key} debe ser una lista`);
      else for (const id of v[key]) if (!catalog.has(id)) problem(where, `${key}: referencia sin ficha ${id}`);
    }
    if (v.geometry?.href) localFile(v.geometry.href, `${where}.geometry.href`);
    // Se revisan también las propiedades de Features; solo los vértices se verifican por hash.
    for (const [key, child] of Object.entries(v)) if (key !== 'geometry' && key !== 'coordinates' && key !== 'bbox') visit(child, `${where}.${key}`);
  };
  for (const [name, catalog] of [['sources.json', sources], ['layers.json', layers], ['periods.json', periods]]) {
    for (const [id, row] of catalog) if (!row.license) license(row.license, `${name}:${id}.license`);
  }
  for (const [id, source] of sources) {
    const where = `sources.json:${id}`;
    if (source.kind === 'internal_report' || /research\/|ampliacion-concurso|6O-fuentes/.test(source.url ?? '')) problem(where, 'informe interno no sustituye una fuente pública');
    if (!String(source.url ?? '').trim()) problem(where, 'fuente sin URL verificable');
    else if (!/^https?:\/\//i.test(source.url)) localFile(source.url, where);
    else { try { const url = new URL(source.url); if (!url.hostname) throw new Error(); } catch { problem(where, 'URL inválida'); } }
    if (!String(source.title ?? '').trim()) problem(where, 'fuente sin título');
  }
  for (const path of unit.componentFiles) {
    const bytes = review.bytes.get(path);
    if (!bytes) { problem(path, 'archivo ausente'); continue; }
    const text = bytes.toString('utf8');
    for (const marker of markers) if (marker.test(text)) problem(path, `marcador de contenido de revisión ${marker}`);
    if (/\.(json|geojson)$/.test(path)) visit(read(path), path);
  }
  return { problems: [...new Set(problems)], deps: [...deps].sort() };
}

/**
 * E19-F5 · Dependencias DECLARADAS de cada registro de las capas territoriales históricas (`territorios/historicos.json`), en unidades del inventario.
 * Se derivan de las citas del PROPIO registro (recorrido completo: también fases de sede, extremos tipados, identidades y cualquier campo futuro),
 * nunca de su presencia en otra parte:
 *  · todo objeto con `procedencia` es un punto: su dueño es `point:<id>` (narrative/camara.json) o `place:<lugar>` (localizaciones/catalogo.json);
 *  · todo `segun` cita un dato: «<acontecimiento> › campo» → `event:<clave>` (y la relación citada si comparte id con otro acontecimiento);
 *    «alcance del catálogo de estados» → `component:estados`; la ventana derivada de una red no cita nada;
 *  · `origen.evento`, `evento`, la relación de un vínculo, las fuentes con clave de acontecimiento → `event:`; `lugarCatalogo` → `place:`;
 *    `catalogo` / `entidadEstados` → `component:estados`;
 *  · organización (con sede o sin ubicar): ALGUNO de los acontecimientos que la nombran (sus datos son idénticos en todos: el generador lo exige);
 *  · listas filtrables (`referencias`): los demás acontecimientos que registran la misma relación y las escenas de un miembro de secuencia.
 * Lo que NO es una unidad aprobable (un punto Georef incrustado, una fecha citada de una propuesta de investigación `AAAA-AAAA › …`, un texto
 * libre, una procedencia desconocida, un acontecimiento inexistente) se declara en `noAprobable`: el registro no tiene versión publicable hasta
 * que esa procedencia pase por una unidad aprobable. Nunca se publica «a medias».
 */
export function dependenciasTerritoriales(doc, review) {
  const registros = {};
  const events = review?.events?.events ?? {};
  const cameraPoints = review?.camera?.points;
  const places = review ? new Set((review.places?.places ?? []).map((x) => x.id)) : null;
  const uniq = (xs) => [...new Set(xs)].sort();
  const registro = (key, rec, { requiereAlguna = false, alguna = [], referencias = [], conOrigen = false } = {}) => {
    const todas = [];
    const no = [];
    const evento = (k, where) => {
      if (typeof k !== 'string' || !k) { no.push(`${where}: sin acontecimiento citado`); return; }
      if (review && !events[k]) { no.push(`${where}: no es un acontecimiento del inventario (${k})`); return; }
      todas.push(`event:${k}`);
    };
    const punto = (p, where) => {
      const { archivo, id } = p.procedencia ?? {};
      if (archivo === 'narrative/camara.json') {
        if (cameraPoints && !cameraPoints[id]) no.push(`${where}: punto de cámara inexistente (${id})`);
        else todas.push(`point:${id}`);
      } else if (archivo === 'localizaciones/catalogo.json') {
        const lugar = String(id ?? '').split('/')[0];
        if (places && !places.has(lugar)) no.push(`${where}: lugar inexistente (${lugar})`);
        else todas.push(`place:${lugar}`);
      } else no.push(`${where}: punto de una procedencia que no es una unidad aprobable (${archivo ?? 'sin archivo'})`);
    };
    const segun = (txt, where) => {
      const [cabeza, campo = ''] = String(txt).split(' › ');
      const k = cabeza.trim();
      if (events[k]) {
        todas.push(`event:${k}`);
        const rel = /^relacion:(\S+)/.exec(campo.trim());
        if (rel && events[rel[1]]) todas.push(`event:${rel[1]}`);
      } else if (k === 'alcance del catálogo de estados' || k === 'estados/estados.json') todas.push('component:estados');
      else if (k === 'primera y última fecha de los vínculos registrados de la red') { /* derivado: se recalcula al filtrar */ }
      else no.push(`${where}: fecha o dato citado de una fuente que no es una unidad aprobable («${k.slice(0, 60)}»)`);
    };
    const walk = (v, where) => {
      if (Array.isArray(v)) { v.forEach((x, n) => walk(x, `${where}[${n}]`)); return; }
      if (!v || typeof v !== 'object') return;
      if (v.procedencia && typeof v.procedencia === 'object') punto(v, where);
      for (const [k, x] of Object.entries(v)) {
        if (k === 'segun' && typeof x === 'string') segun(x, `${where}.segun`);
        else if (k === 'segun' && x && typeof x === 'object' && typeof x.evento === 'string') evento(x.evento, `${where}.segun`);
        walk(x, `${where}.${k}`);
      }
    };
    walk(rec, key);
    if (conOrigen) { if (typeof rec.origen?.evento === 'string') evento(rec.origen.evento, `${key}.origen`); else no.push(`${key}.origen: sin acontecimiento del inventario (${rec.origen?.tipo ?? 'sin origen'})`); }
    if (typeof rec.evento === 'string') evento(rec.evento, `${key}.evento`);
    if (key.startsWith('visual:')) {
      if (typeof rec.evento !== 'string' || !rec.evento) no.push(`${key}: sin acontecimiento de respaldo`);
      if (typeof rec.ancla !== 'string' || !rec.ancla) no.push(`${key}: sin ancla de cámara`);
      else punto({ procedencia: { archivo: 'narrative/camara.json', id: rec.ancla } }, `${key}.ancla`);
    }
    if (key.startsWith('expedicion:')) {
      if (!Array.isArray(rec.eventos) || !rec.eventos.length) no.push(`${key}: sin acontecimientos de respaldo`);
      else for (const k of rec.eventos) evento(k, `${key}.eventos`);
    }
    if (rec.relacion?.id && events[rec.relacion.id]) todas.push(`event:${rec.relacion.id}`);
    for (const f of rec.fuentes ?? []) if (events[f]) todas.push(`event:${f}`); // una fuente con clave de acontecimiento lo nombra
    if (rec.lugarCatalogo) punto({ procedencia: { archivo: 'localizaciones/catalogo.json', id: rec.lugarCatalogo } }, `${key}.lugarCatalogo`);
    if (rec.catalogo || rec.entidadEstados) todas.push('component:estados');
    const alg = [];
    for (const k of alguna) { if (review && !events[k]) no.push(`${key}: no es un acontecimiento del inventario (${k})`); else alg.push(`event:${k}`); }
    if (requiereAlguna && !alg.length) no.push(`${key}: ningún acontecimiento del inventario respalda sus datos`);
    registros[key] = { todas: uniq(todas), alguna: uniq(alg), requiereAlguna, referencias: uniq(referencias), noAprobable: [...new Set(no)] };
  };
  for (const a of doc.acontecimientosVisuales ?? []) registro(`visual:${a.evento}`, a);
  for (const e of doc.expediciones ?? []) registro(`expedicion:${e.id}`, e);
  for (const a of doc.asentamientos ?? []) registro(`asentamiento:${a.id}`, a, { conOrigen: true });
  for (const o of doc.organizaciones ?? []) registro(`organizacion:${o.entidad}`, o, { requiereAlguna: true, alguna: o.eventos ?? [] });
  for (const o of doc.organizacionesSinUbicar ?? []) registro(`sinUbicar:${o.entidad}`, o, { requiereAlguna: true, alguna: o.eventos ?? [] });
  for (const c of doc.conexiones ?? []) {
    const refs = (c.eventos ?? []).filter((k) => !review || events[k]).map((k) => `event:${k}`);
    registro(`conexion:${c.id}`, { ...c, eventos: undefined }, { referencias: refs });
    const extra = (c.eventos ?? []).filter((k) => review && !events[k]);
    if (extra.length) registros[`conexion:${c.id}`].noAprobable.push(`conexion:${c.id}: acontecimientos inexistentes (${extra.join(', ')})`);
  }
  for (const s of doc.secuencias ?? []) for (const m of s.miembros ?? []) {
    registro(`secuencia:${s.id}:${m.lugar}`, { lugarCatalogo: m.lugar }, { referencias: (m.escenas ?? []).map((e) => `scene:${e}`) });
  }
  return { registros, problems: [] };
}

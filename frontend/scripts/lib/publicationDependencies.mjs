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
  const license = (v, where, derivedData = true) => {
    if (!v || v.status !== 'verified' || !String(v.name ?? '').trim()) problem(where, 'licencia pendiente o incompleta');
    if (derivedData && /\bNC\b|\bND\b|non.?commercial|non.?derivatives|no.?comercial|sin.?derivadas/i.test(`${v?.name ?? ''} ${v?.url ?? ''}`)) problem(where, 'licencia incompatible con redistribución de datos derivados');
  };
  const visit = (v, where) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x, n) => visit(x, `${where}[${n}]`)); return; }
    // La licencia de una obra meramente citada no es permiso para redistribuir esa obra.
    // NC/ND bloquea datos derivados, sin declarar ilícita una referencia bibliográfica.
    const citationOnly = where.startsWith('sources.json[') && ['bibliographic', 'official_document'].includes(v.kind) && !dataSources.has(v.id);
    if ('license' in v) license(v.license, `${where}.license`, !citationOnly);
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

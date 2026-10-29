import { identities } from './identities.mjs';

/** Única representación normalizada, derivada de los catálogos de compatibilidad.
 * No consulta red, no infiere fechas, no unifica derechos ni decide aprobaciones. */
export const identityRegistry = identities;
const text = (value) => typeof value === 'string' && value.trim() ? value : null;
export const externalURL = (value) => {
  if (typeof value !== 'string') return null;
  try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password && !/^(localhost|127\.|0\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|\[(::1|::|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:))|\.(localhost|local|internal)$/.test(u.hostname) ? value : null; } catch { return null; }
};
/** Ruta del paquete público, nunca una ruta del sistema de archivos. La existencia,
 * propietario y aprobación siguen siendo obligatorios en componentDependencies (7P-B). */
export const publicAssetPath = (value) => {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(value)) return null;
  if (value.split('/').some(part => !part || part.startsWith('.')) || /^(research|content|docs|node_modules)\//.test(value)) return null;
  return /\.(json|geojson|pdf|png|jpe?g|svg)$/.test(value) ? value : null;
};
const metadataLabels = { name:'Nombre', nombre:'Nombre', status:'Estado declarado', url:'Enlace', attribution:'Atribución', conditions:'Condiciones', dates:'Fechas declaradas', accessedOn:'Consulta', downloadedOn:'Descarga', evidence:'Nivel de evidencia declarado', authorDateOrigin:'Origen de autor y fecha', journal:'Publicación', dataVersion:'Versión de datos', use:'Uso', caution:'Cautela', sha256Zip:'SHA-256 del ZIP', sha256Shp:'SHA-256 del SHP' };
const flatten = value => {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(flatten).filter(Boolean).join(' · ');
  if (typeof value === 'object') return Object.entries(value).map(([key,v]) => `${metadataLabels[key] ?? key}: ${flatten(v)}`).join(' · ');
  return String(value);
};
export function validateIdentities(registry = identities) {
  const errors = [], ids = new Set(), codes = new Set(), aliases = new Set();
  for (const r of registry) {
    if (!r.id || ids.has(r.id)) errors.push(`Identidad repetida: ${r.id}`); ids.add(r.id);
    if (r.code && (!/^(HIS|LEG|GEO|CEN|ARQ|DAT|INT)-\d{3}$/.test(r.code) || codes.has(r.code))) errors.push(`Código inválido o repetido: ${r.code}`);
    if (r.code) codes.add(r.code);
    for (const a of r.aliases) { if (aliases.has(a)) errors.push(`Alias repetido: ${a}`); aliases.add(a); }
  }
  return errors;
}
export function sourceRecords(data) {
  const records = [];
  const add = (alias, record, role) => { if (record) records.push({ alias, record, role }); };
  for (const r of data.sources ?? []) add(`general:${r.id}`, r, r.kind === 'internal_report' ? 'metodología interna' : r.kind === 'geographic_data' ? 'dato / geometría' : 'fuente general');
  for (const r of data.editorial?.sources ?? []) add(`editorial:${r.id}`, r, 'interpretación histórica');
  for (const [id, r] of Object.entries(data.narrativeEvents?.fuentes ?? {})) add(id, r, 'cita histórica');
  for (const [id, r] of Object.entries(data.places?.sources ?? {})) add(`lugares:${id}`, r, 'localización documentada');
  for (const r of data.resources?.recursos ?? []) add(`recurso:${r.id}`, r, 'obra / digitalización');
  for (const r of data.geoBase?.fuentes ?? []) add(`naturalearth:${r.id}`, { ...r, title: r.capa, license: data.geoBase.licencia, changes: data.geoBase.proceso, attribution: data.geoBase.atribucion, warning: data.geoBase.warning }, 'geometría física actual');
  for (const p of Object.values(data.narrativeGeo?.points ?? {})) add(`6I:${p.fuenteCoordenadas}@${p.id}`, { title:p.fuenteCoordenadas, licencia:p.licencia, attribution:p.atribucion, note:p.justificacion, changes:p.metodo }, 'procedencia de coordenada');
  return records;
}
/** Fuentes que respaldan un símbolo: las de sus hitos y las de cada representación histórica (`representaciones[].fuente`).
 *  Una representación sin `fuente` no aporta respaldo; una referencia a una ficha inexistente se conserva para que se informe como problema. */
export function symbolSourceRefs(symbol) {
  const refs = [];
  for (const h of symbol?.hitos ?? []) refs.push(...(h.fuentes ?? []));
  for (const r of symbol?.representaciones ?? []) if (r?.fuente) refs.push(r.fuente);
  return [...new Set(refs.map(x => x.ref ?? x))];
}
/** Relaciones técnicas explícitas; el localizador pertenece al uso, nunca a toda la obra. */
export function citationUses(data) {
  const uses = [];
  const add = (alias, unit, locators = [], note = null) => uses.push({ alias, unit, locators, note });
  const refs = (list, unit, ns = '') => { for (const r of list ?? []) add(ns + (r.ref ?? r), unit, r.locators ?? (r.aporta ? [r.aporta] : []), r.lectura ?? null); };
  const pkg = data.narrativeEvents;
  for (const [key, r] of Object.entries(pkg?.events ?? {})) {
    refs(r.sources, `event:${key}`);
    const historicalRefs = value => {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value.sourceIds)) refs(value.sourceIds, `event:${key}`);
      for (const child of Object.values(value)) if (child && typeof child === 'object') historicalRefs(child);
    };
    historicalRefs(r.history);
    for (const c of r.children ?? []) refs(c.sources, `child:${key}:${c.id}`);
  }
  // La asociación escena→acontecimiento orienta la consulta. No convierte las citas
  // de un acontecimiento todavía no aprobado en contenido propio de la escena 6P.
  for (const [sid, keys] of Object.entries(pkg?.sceneEvents ?? {})) for (const key of keys) {
    const start=uses.length; refs(pkg?.events?.[key]?.sources, `scene:${sid}`);
    for(const use of uses.slice(start)) use.relation='context';
  }
  for (const r of pkg?.cultural?.eventos ?? []) refs(r.sources, `cultural:${r.key}`);
  for (const r of pkg?.lecturas ?? []) for (const p of r.paragraphs) refs(p.sources, `paragraph:${r.id}:${p.id}`);
  for (const r of pkg?.simbolos ?? []) refs(symbolSourceRefs(r), `symbol:${r.id}`);
  for (const r of data.editorial?.events ?? []) {
    refs(r.sourceIds, `event:5D:${r.id}`, 'editorial:');
    for (const f of r.editorial?.fuentes ?? []) add(`editorial:${f.sourceId}`, `event:5D:${r.id}`, [f.locator ?? f.localizador].filter(Boolean));
  }
  for (const r of data.places?.places ?? []) for (const ref of [...r.hypotheses, ...r.references]) refs(ref.sources, `place:${r.id}`, 'lugares:');
  for (const r of data.resources?.recursos ?? []) add(`recurso:${r.id}`, `resource:${r.id}`);
  for (const r of data.sources ?? []) add(`general:${r.id}`, 'component:censos');
  for (const r of data.geoBase?.fuentes ?? []) add(`naturalearth:${r.id}`, 'component:base-geografica');
  for (const p of Object.values(data.narrativeGeo?.points ?? {})) add(`6I:${p.fuenteCoordenadas}@${p.id}`, `point:${p.id}`, [p.metodo, p.precision].filter(Boolean));
  return uses;
}
export function buildBibliography(data, registry = identities) {
  const errors = validateIdentities(registry);
  if (errors.length) throw new Error(errors.join('\n'));
  const identityByAlias = new Map(registry.flatMap(r => r.aliases.map(a => [a, r])));
  const entries = new Map(), byAlias = new Map();
  for (const { alias, record: r, role } of sourceRecords(data)) {
    const identity = identityByAlias.get(alias) ?? { id: `unresolved:${alias}`, code: null };
    const declaredURLs=[r.url,r.urlFicha,r.urlDescarga,r.fuente?.url,r.license?.url,r.derechos?.url].filter(Boolean);
    const internal = r.kind === 'internal_report' || /trabajo interno|informe interno/i.test(r.licencia ?? '') || declaredURLs.some(url => !externalURL(url) && !publicAssetPath(url));
    if (data.manifest?.build === 'public' && internal) throw new Error(`Fuente interna en paquete público: ${alias}`);
    // Solo sintaxis bibliográfica explícita «Apellido, ... (AAAA).» en cita.
    // Nunca extraer años de títulos históricos, intervalos, consultas ni del alias.
    const literalCitation = typeof r.cita === 'string' ? r.cita.match(/^(.+?,[^()]+?)\s+\((\d{4})\)\.\s+/) : null;
    const variant = {
      alias, title: text(r.title ?? r.cita ?? r.titulo), previewTitle: text(r.title ?? (literalCitation ? r.cita.slice(literalCitation[0].length) : r.cita) ?? r.titulo), author: text(r.author ?? r.autor ?? r.autoria) ?? literalCitation?.[1] ?? null,
      date: text(r.date ?? r.fecha ?? r.fecha_documento ?? r.publicationDate) ?? (r.dates ? JSON.stringify(r.dates) : null) ?? literalCitation?.[2] ?? null,
      urls: [...new Set([r.url, r.doi ? `https://doi.org/${r.doi.replace(/^https?:\/\/doi.org\//, '')}` : null, r.urlFicha, r.urlDescarga, r.fuente?.url, r.license?.url, r.derechos?.url].map(externalURL).filter(Boolean))],
      localAsset: !internal ? publicAssetPath(r.url) : null,
      license: r.license ?? r.licencia ?? r.derechos ?? null,
      attribution: r.license?.attribution ?? r.attribution ?? r.atribucion ?? r.derechos?.sugerencia ?? null,
      modifications: r.changes ?? r.proceso ?? null,
      warnings: [r.note, r.nota, r.cautela, r.warning, r.derechos?.alcance, ...(r.limites ?? [])].filter(Boolean),
      verification: r.lectura ?? r.reading_status ?? null,
      metadata: Object.fromEntries(Object.entries({ dates: r.dates, authorDateOrigin: literalCitation ? 'Transcripción literal de la cita bibliográfica original; sin cotejo nuevo' : undefined, doi: r.doi, journal: r.journal, evidence: r.evidence, accessedOn: r.accessedOn, downloadedOn: r.descargadoEl, sha256Zip: r.sha256Zip, sha256Shp: r.sha256Shp, dataVersion: r.versionNaturalEarth, use: r.uso, caution: r.cautela }).filter(([,v]) => v !== undefined)),
      edition: r.versionNaturalEarth ?? r.version ?? null,
      incomplete: !!r.missing || !!r.malformed || !text(r.title ?? r.cita ?? r.titulo), internal, role,
    };
    let entry = entries.get(identity.id);
    if (!entry) {
      entry = { id: identity.id, code: identity.code, type: identity.code?.split('-')[0] ?? 'SIN', variants: [], uses: [], issues: [], internal: false };
      entries.set(entry.id, entry);
    }
    if (entry.variants.some(v => v.alias === alias)) throw new Error(`Fuente duplicada: ${alias}`);
    entry.variants.push(variant); entry.internal ||= internal; byAlias.set(alias, entry);
  }
  for (const use of citationUses(data)) {
    let entry = byAlias.get(use.alias);
    if (!entry) {
      const identity = identityByAlias.get(use.alias) ?? { id: `unresolved:${use.alias}`, code: null };
      entry = entries.get(identity.id) ?? { id: identity.id, code: identity.code, type: identity.code?.split('-')[0] ?? 'SIN', variants: [], uses: [], issues: [], internal: false };
      entries.set(entry.id, entry); byAlias.set(use.alias, entry);
      entry.issues.push(`Referencia inexistente: ${use.alias}`);
    }
    if (!entry.uses.some(u => JSON.stringify(u) === JSON.stringify(use))) entry.uses.push(use);
  }
  for (const entry of entries.values()) {
    entry.variants.sort((a,b) => a.alias.localeCompare(b.alias));
    entry.title = (entry.variants.find(v => v.title && v.role !== 'procedencia de coordenada') ?? entry.variants.find(v => v.title))?.title ?? 'Referencia sin identificar';
    entry.author = entry.variants.find(v => v.author)?.author ?? null;
    entry.date = entry.variants.find(v => v.date)?.date ?? null;
    if (!entry.code) entry.issues.push('Identidad documental pendiente; no se asignó código de obra.');
    if (entry.variants.some(v => v.incomplete)) entry.issues.push('Ficha ausente o desalineada; no se reconstruyó.');
    if (entry.variants.some(v => !v.urls.length && !v.localAsset)) entry.issues.push('Recurso sin enlace público identificado.');
    if (entry.internal) entry.issues.push('Metodología interna; no equivale a una fuente histórica pública.');
    entry.searchText = [entry.code, entry.title, entry.author, ...entry.variants.flatMap(v => [v.alias, v.title, v.author])].filter(Boolean).join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
  }
  return { entries: [...entries.values()].sort((a,b) => (a.code ?? a.id).localeCompare(b.code ?? b.id)), byAlias };
}
export function validateBibliography(model, mode = 'review') {
  const problems=[];
  for(const entry of model.entries) for(const alias of new Set(entry.uses.map(u=>u.alias))) {
    const variant=entry.variants.find(v=>v.alias===alias);
    if(!variant) problems.push({entry:entry.id,alias,message:`Referencia inexistente: ${alias}`});
    else if(mode==='public' && variant.internal) problems.push({entry:entry.id,alias,message:`Fuente interna no publicable: ${alias}`});
    else if(mode==='public' && variant.incomplete) problems.push({entry:entry.id,alias,message:`Ficha bibliográfica ausente o desalineada: ${alias}`});
  }
  return problems;
}
export function bibliographyForUnit(model, unitId) {
  return model.entries.filter(e => e.uses.some(u => u.unit === unitId && u.relation !== 'context')).map(e => ({
    id: e.id, code: e.code,
    // Solo los recursos utilizados por ESTA unidad; nunca variantes ajenas por compartir obra.
    variants: e.variants.filter(v => e.uses.some(u => u.unit === unitId && u.relation !== 'context' && u.alias === v.alias)),
    uses: e.uses.filter(u => u.unit === unitId && u.relation !== 'context'),
  }));
}
export const displayMetadata = flatten;

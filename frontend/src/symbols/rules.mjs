/**
 * Reglas del catálogo de símbolos históricos, compartidas por la interfaz (catalog.ts) y por la compuerta de publicación (scripts/lib/publication.mjs).
 * JavaScript puro, sin dependencias del motor temporal: las fechas del catálogo son días ISO (AAAA-MM-DD).
 * Ninguna de estas reglas concede aprobación: la licencia de un archivo, la pertinencia histórica y la aprobación editorial son decisiones distintas.
 */
export const LICENSES = {
  'CC-BY-2.5': 'https://creativecommons.org/licenses/by/2.5/',
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-SA-3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
};
export const ASSET_DIR = 'simbolos/assets/';
export const MAX_ASSET_BYTES = 300_000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const sha256 = (value) => /^[a-f0-9]{64}$/.test(value);
const https = (value) => { try { return new URL(value).protocol === 'https:'; } catch { return false; } };
const nonempty = (...values) => values.every((value) => typeof value === 'string' && value.trim().length > 0);
const isDay = (value) => typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().startsWith(value);

/** Derechos sobre la fotografía o el vector mismo, no solo sobre el diseño de la enseña. Un archivo con restricción vigente no se distribuye. */
export function isRenderableAsset(asset) {
  return !!asset && !asset.restriction && asset.rights?.status === 'verified' && asset.generation === 'sourced-not-ai'
    && Object.prototype.hasOwnProperty.call(LICENSES, asset.license) && asset.licenseUrl === LICENSES[asset.license]
    && [asset.pageUrl, asset.permalink, asset.fileUrl, asset.rights.evidenceUrl].every(https)
    && nonempty(asset.author, asset.repository, asset.credit, asset.alt, asset.representationLabel,
      asset.representationDate, asset.authenticity, asset.changes, asset.rights.statement, asset.rights.checkedOn)
    && ['photograph-of-original', 'photograph-of-replica', 'modern-reconstruction'].includes(asset.representation)
    && /^[a-z0-9-]+\.(svg|webp)$/.test(asset.file)
    && [asset.sha256, asset.originalSha256, asset.sourcePageSha256].every(sha256)
    && Number.isInteger(asset.width) && asset.width > 0 && Number.isInteger(asset.height) && asset.height > 0
    && Number.isInteger(asset.bytes) && asset.bytes > 0 && asset.bytes <= MAX_ASSET_BYTES;
}

/**
 * Una colocación (símbolo en una escena) solo es válida si identifica el MISMO acontecimiento o documento que una asociación del símbolo, con la misma
 * intención, y con un día contenido en la ventana de esa asociación. La escena no basta, ni la cercanía cronológica.
 */
export function placementIssues(symbol, placement) {
  const out = [];
  if (!nonempty(placement.sceneId, placement.targetId) || !isDay(placement.date)) { out.push('colocación incompleta o con una fecha que no es un día AAAA-MM-DD'); return out; }
  const intent = placement.intent ?? 'documentary-context';
  const binding = (symbol.bindings ?? []).find((b) => b.kind === placement.kind && b.targetId === placement.targetId && b.relation === intent);
  if (!binding) out.push(`ninguna asociación del símbolo corresponde a ${placement.kind} «${placement.targetId}» con la intención «${intent}»`);
  else if (!(placement.date >= binding.from && placement.date <= binding.to)) out.push(`la fecha ${placement.date} queda fuera de la ventana documentada (${binding.from} – ${binding.to})`);
  return out;
}

/** `mode`: «review» (el catálogo completo de investigación, sin aprobar) o «public» (solo el subconjunto aprobado y compuesto por la compuerta). */
export function validateSymbolCatalog(catalog, mode = 'review') {
  const issues = [];
  const unique = (ids, type) => { if (new Set(ids).size !== ids.length || ids.some((id) => !String(id).trim())) issues.push(`Identificadores ${type} vacíos o duplicados.`); };
  if (catalog.schemaVersion !== 1) issues.push('Versión de catálogo desconocida.');
  if (mode === 'review' && catalog.publication !== 'not-approved') issues.push('El catálogo de investigación no concede aprobación pública.');
  if (mode === 'public' && catalog.publication !== 'approved-subset') issues.push('El catálogo público debe declararse como subconjunto aprobado.');
  unique(catalog.sources.map((source) => source.id), 'de fuente');
  unique(catalog.assets.map((asset) => asset.id), 'de imagen');
  unique(catalog.symbols.map((symbol) => symbol.id), 'de símbolo');
  const sources = new Set(catalog.sources.map((source) => source.id));
  for (const source of catalog.sources) {
    if (!https(source.url) || !nonempty(source.title, source.institution, source.checkedOn)) issues.push(`Fuente incompleta: ${source.id}.`);
  }
  for (const asset of catalog.assets) {
    if (!isRenderableAsset(asset) && !(mode === 'review' && asset.restriction && nonempty(asset.restriction.kind, asset.restriction.note))) issues.push(`Imagen sin expediente reutilizable completo: ${asset.id}.`);
    if (mode === 'public' && asset.restriction) issues.push(`Imagen con restricción vigente en una edición pública: ${asset.id}.`);
  }
  for (const symbol of catalog.symbols) {
    if (mode === 'review' && symbol.publication !== 'not-approved') issues.push(`Aprobación no acreditada: ${symbol.id}.`);
    if (mode === 'public' && (symbol.publication !== 'approved' || !sha256(symbol.approval?.sha256 ?? '') || !DAY.test(symbol.approval?.fecha ?? ''))) issues.push(`Símbolo sin registro de aprobación: ${symbol.id}.`);
    if (symbol.period.continuousUseAsserted !== false) issues.push(`Continuidad de uso no acreditada: ${symbol.id}.`);
    if (!nonempty(symbol.name, symbol.entity, symbol.context, symbol.period.label, symbol.period.basis)
      || !symbol.warnings.length || !symbol.sourceIds.length || symbol.sourceIds.some((id) => !sources.has(id))) issues.push(`Documentación incompleta: ${symbol.id}.`);
    if (symbol.assetId ? !catalog.assets.some((asset) => asset.id === symbol.assetId) : !symbol.referenceOnlyReason) issues.push(`Recurso o motivo ausente: ${symbol.id}.`);
    for (const value of [symbol.period.documentedFrom, symbol.period.documentedTo]) {
      if (value !== null && !/^-?\d{1,4}(-\d{2}(-\d{2})?)?$/.test(value)) issues.push(`Fecha inválida: ${symbol.id}.`);
    }
    for (const binding of symbol.bindings) {
      if (!['event', 'document'].includes(binding.kind) || !binding.targetId || !['documentary-context', 'documentary-comparison'].includes(binding.relation)
        || !isDay(binding.from) || !isDay(binding.to) || binding.from > binding.to) issues.push(`Asociación temporal inválida: ${symbol.id}.`);
    }
    for (const placement of symbol.placements ?? []) for (const issue of placementIssues(symbol, placement)) issues.push(`Colocación inválida (${symbol.id}): ${issue}.`);
    if (mode === 'public' && !(symbol.placements ?? []).length) issues.push(`Símbolo público sin colocación: ${symbol.id}.`);
  }
  return issues;
}

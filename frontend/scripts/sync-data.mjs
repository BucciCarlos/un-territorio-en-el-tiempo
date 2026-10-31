#!/usr/bin/env node
/**
 * Sincroniza un paquete censal explícito con frontend/public/data.
 * Para conservar la geometría activa 3B: ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b.
 * ../data contiene otra elaboración (5B.1); no es intercambiable con el baseline 3B.
 *
 *   node scripts/sync-data.mjs           escribe public/data (idempotente)
 *   node scripts/sync-data.mjs --check   no escribe: falla si public/data difiere de lo que se generaría
 *
 * - SOLO LEE ../data (nunca lo modifica) y solo una lista cerrada de archivos autorizados.
 * - Verifica nombres, tamaños, sha256 y conteos contra data/integrity.json y viewer-metadata.json.
 * - Copia los GeoJSON byte a byte (sin reescribirlos).
 * - Genera periods/layers/sources/manifest fusionando `content/*.base.json` (narrativa 3A) con el paquete.
 * - Es determinista: no usa la fecha actual.
 * Variable opcional: ATLAS_DATA_DIR para apuntar a otra copia del paquete.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexCensusSummaries } from './lib/censusSummaries.mjs';
import { OTHER_TERMS, hasRestricted } from './lib/restricted-terms.mjs';
import { reviewMarkerText } from './lib/review-markers.mjs';
import { isEmptyLayerSlot } from './lib/empty-layer-slot.mjs';
import { validateTable } from './lib/jurisdicciones.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(process.env.ATLAS_DATA_DIR ?? join(ROOT, '..', 'data'));
const OUT = join(ROOT, 'public', 'data');
const CHECK = process.argv.includes('--check');

export const YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010];
const CENSUS_CATEGORY = 'census_division_reconstruction';
/** Lista cerrada de archivos autorizados del paquete. Nada más se lee ni se copia. */
const AUTHORIZED = [
  ...YEARS.map((y) => `layers/${y}.geojson`),
  'layers.json', 'periods.json', 'sources.json', 'viewer-metadata.json', 'integrity.json',
];
/** Marcadores de material que NO debe llegar al frontend. */
// E17-B: «ANIDA» se detecta como término propio (scripts/lib/restricted-terms.mjs); el resto, como siempre.
const RESTRICTED = { test: (text) => hasRestricted(text, OTHER_TERMS.sync) };

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const problems = [];
const fail = (m) => problems.push(m);
const read = (rel) => {
  if (!AUTHORIZED.includes(rel)) throw new Error(`Archivo no autorizado: ${rel}`);
  const p = join(SRC, rel);
  if (!existsSync(p)) throw new Error(`Falta ${p}`);
  return readFileSync(p);
};
const json = (rel) => JSON.parse(read(rel).toString('utf8'));
const stable = (o) => JSON.stringify(o, null, 2) + '\n';

/* ── 1. Verificar el paquete de origen ── */
const integrityBuf = read('integrity.json');
const integrity = JSON.parse(integrityBuf.toString('utf8'));
const viewer = json('viewer-metadata.json');
if (integrity.schemaVersion !== 1 || viewer.schemaVersion !== 1) fail('schemaVersion inesperada (se espera 1)');

const entries = new Map(integrity.files.map((f) => [f.path, f]));
const files = new Map(); // rel → Buffer
for (const rel of AUTHORIZED.filter((r) => r !== 'integrity.json')) {
  const buf = read(rel);
  files.set(rel, buf);
  const e = entries.get(rel);
  if (!e) { fail(`${rel}: no figura en integrity.json`); continue; }
  if (e.bytes !== buf.length) fail(`${rel}: tamaño ${buf.length} ≠ integrity ${e.bytes}`);
  if (e.sha256 !== sha256(buf)) fail(`${rel}: sha256 no coincide con integrity.json`);
  if (rel.endsWith('.geojson') && RESTRICTED.test(buf.toString('utf8'))) fail(`${rel}: contiene un marcador de material restringido`);
}
// Las fuentes solo citadas no son recursos incorporados (misma regla que la vista de revisión: review-markers.mjs).
const idsDeCapas = new Set(json('layers.json').flatMap((l) => [...(l.sourceIds ?? []), ...(l.candidateSourceIds ?? [])]));
for (const rel of ['layers.json', 'periods.json', 'sources.json', 'viewer-metadata.json']) {
  const texto = rel === 'sources.json' ? reviewMarkerText(rel, files.get(rel).toString('utf8'), idsDeCapas)
    : files.get(rel).toString('utf8').replace(/no se usan los archivos (?:separados )?IPUMS ni la capa INDEC 2022 del paquete/i, '');
  if (RESTRICTED.test(texto)) {
    fail(`${rel}: contiene un marcador de material restringido`);
  }
}

const seenIds = new Set();
const layerInfo = {};
for (const y of YEARS) {
  const rel = `layers/${y}.geojson`;
  const fc = JSON.parse(files.get(rel).toString('utf8'));
  const e = entries.get(rel);
  const corte = viewer.cortes.find((c) => c.year === y);
  if (!corte) { fail(`${y}: falta en viewer-metadata.json`); continue; }
  if (fc.type !== 'FeatureCollection') fail(`${rel}: no es FeatureCollection`);
  if (fc.features.length !== e.features) fail(`${rel}: ${fc.features.length} features ≠ integrity ${e.features}`);
  if (fc.features.length !== corte.entities) fail(`${rel}: ${fc.features.length} features ≠ viewer-metadata ${corte.entities}`);
  const ids = new Set();
  for (const f of fc.features) {
    const id = f.properties?.id;
    if (typeof id !== 'string' || !id) { fail(`${rel}: feature sin properties.id`); continue; }
    if (f.id !== id) fail(`${rel}: Feature.id ≠ properties.id (${id})`);
    if (ids.has(id) || seenIds.has(id)) fail(`${rel}: id repetido ${id}`);
    ids.add(id); seenIds.add(id);
    if (f.properties.anio !== y) fail(`${rel}: ${id} con anio ${f.properties.anio}`);
    if (!f.geometry || !['Polygon', 'MultiPolygon'].includes(f.geometry.type)) fail(`${rel}: ${id} geometría no poligonal`);
  }
  layerInfo[y] = { features: fc.features.length, bbox: e.bbox };
}
if (YEARS.length !== viewer.cortes.length) fail('viewer-metadata.json: número de cortes ≠ 10');

const srcPeriods = json('periods.json');
const srcLayers = json('layers.json');
const srcSources = json('sources.json');
if (srcPeriods.length !== 10 || srcLayers.length !== 10) fail('periods/layers del paquete: se esperan 10 de cada uno');
for (const l of srcLayers) {
  if (l.category !== 'administrative_jurisdiction') fail(`${l.id}: categoría de origen inesperada (${l.category})`);
  if (l.dataStatus === 'validated' || l.validation?.status === 'validated') fail(`${l.id}: el origen la marca validada; no se eleva ni se acepta`);
  const y = Number(/(\d{4})$/.exec(l.id)?.[1]);
  if (l.geometry?.href !== `geo/censos/${y}.geojson`) fail(`${l.id}: geometry.href inesperado (${l.geometry?.href})`);
}
for (const p of srcPeriods) if (p.validation?.status === 'validated') fail(`${p.id}: marcado validado en el origen`);

if (problems.length) {
  console.error('✗ El paquete de origen no pasa la verificación:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}

/* ── 2. Generar la salida ── */
const outputs = new Map(); // ruta relativa a public/data → Buffer
for (const y of YEARS) outputs.set(`geo/censos/${y}.geojson`, files.get(`layers/${y}.geojson`));
outputs.set('census/viewer-metadata.json', files.get('viewer-metadata.json'));
outputs.set('census/integrity.json', integrityBuf);

const rb = (f) => JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));
const basePeriods = rb('periods.base.json');
const baseLayers = rb('layers.base.json');
const baseSources = rb('sources.base.json');
const cartographicTable = rb('jurisdicciones.base.json');
const cartographicSource = cartographicTable.geometria.fuente;
const metadataErrors = validateTable(cartographicTable).errors;
for (const l of baseLayers) if (l.validation?.status === 'not_applicable' && !isEmptyLayerSlot(l)) {
  metadataErrors.push(`${l.id}: not_applicable exige geometry null, derivation none y dataStatus no_data`);
}
if (metadataErrors.length) throw new Error('Metadatos editoriales inválidos: ' + metadataErrors.join('; '));
const manifest = rb('manifest.base.json');
const summaries = rb('censos-resumenes.base.json');
const documentaryEvidence = readFileSync(join(ROOT, 'content', 'censos-expediente-e7p2b.json'));
// Los borradores se vinculan a los bytes realmente examinados, no solo al año.
// No aportan una autorización: sus derechos propios siguen pendientes.
let summaryById;
try {
  const geometryHashes = new Map(YEARS.map(y => [y, sha256(files.get(`layers/${y}.geojson`))]));
  summaryById = indexCensusSummaries(summaries, YEARS, geometryHashes);
} catch (error) {
  console.error('✗ ' + error.message);
  process.exit(1);
}

const slotIds = basePeriods.find((p) => p.id === 'corte-1869').layerIds; // ranuras de un corte censal
const uniq = (a) => [...new Set(a)];

const censusLayers = srcLayers.map((l) => ({ ...l, category: CENSUS_CATEGORY }));
const importedPeriod = new Map(srcPeriods.map((p) => [p.id, p]));
const periods = [];
for (const bp of basePeriods) {
  if (!importedPeriod.has(bp.id)) periods.push(bp);
}
// Orden: narrativos previos al 1869, cortes (todos los del paquete), actualidad.
const narrativeBefore = basePeriods.filter((p) => p.kind === 'span');
const present = basePeriods.filter((p) => p.kind === 'present');
const cuts = srcPeriods
  .slice()
  .sort((a, b) => a.start.year - b.start.year)
  .map((p) => ({
    ...p,
    summary: summaryById.get(p.id).summary,
    summaryStatus: summaryById.get(p.id).summaryStatus,
    // La licencia del insumo permanece en capas/fuente/metadatos censales.
    // No se la traslada al nuevo texto del proyecto por inferencia.
    license: summaryById.get(p.id).license,
    layerIds: uniq([...p.layerIds, ...slotIds]),
    categories: uniq([CENSUS_CATEGORY, ...(basePeriods.find((b) => b.id === p.id)?.categories ?? basePeriods.find((b) => b.id === 'corte-1869').categories)]),
    // Los informes internos de disponibilidad no respaldan los datos de un corte.
    sourceIds: [...p.sourceIds],
  }));
const finalPeriods = [...narrativeBefore, ...cuts, ...present];

const layers = [
  ...censusLayers,
  ...baseLayers.map((l) => ({ ...l, periodIds: finalPeriods.filter((p) => p.layerIds.includes(l.id)).map((p) => p.id) })),
];
// La decisión de licencia corresponde al autor, no a la sincronización. Se traslada
// desde la misma fuente editorial usada por los derivados, conservando la ficha original.
const sources = [...baseSources, ...srcSources.map((s) => s.id === 'conicet-deptos-censales'
  ? { ...s, license: cartographicSource.license }
  : s)];

outputs.set('periods.json', Buffer.from(stable(finalPeriods)));
outputs.set('layers.json', Buffer.from(stable(layers)));
outputs.set('sources.json', Buffer.from(stable(sources)));
outputs.set('manifest.json', Buffer.from(stable(manifest)));

const sync = {
  schemaVersion: 1,
  note: 'Generado por scripts/sync-data.mjs. No editar a mano.',
  sourcePackage: { dir: relative(ROOT, SRC).split('\\').join('/'), generatedOn: integrity.generatedOn, integritySha256: sha256(integrityBuf), originalZipSha256: integrity.original.zip_sha256 },
  copiedVerbatim: [
    ...YEARS.map((y) => ({
      published: `geo/censos/${y}.geojson`, source: `layers/${y}.geojson`, bytes: files.get(`layers/${y}.geojson`).length,
      sha256: sha256(files.get(`layers/${y}.geojson`)), features: layerInfo[y].features, bbox: layerInfo[y].bbox,
    })),
    { published: 'census/viewer-metadata.json', source: 'viewer-metadata.json', bytes: files.get('viewer-metadata.json').length, sha256: sha256(files.get('viewer-metadata.json')) },
    { published: 'census/integrity.json', source: 'integrity.json', bytes: integrityBuf.length, sha256: sha256(integrityBuf) },
  ],
  mergedFrom: {
    'periods.json': { source: 'periods.json', sha256: sha256(files.get('periods.json')), base: 'content/periods.base.json', baseSha256: sha256(readFileSync(join(ROOT, 'content', 'periods.base.json'))), summaries: { path: 'content/censos-resumenes.base.json', sha256: sha256(readFileSync(join(ROOT, 'content', 'censos-resumenes.base.json'))) } },
    'layers.json': { source: 'layers.json', sha256: sha256(files.get('layers.json')), base: 'content/layers.base.json', baseSha256: sha256(readFileSync(join(ROOT, 'content', 'layers.base.json'))) },
    'sources.json': { source: 'sources.json', sha256: sha256(files.get('sources.json')), base: 'content/sources.base.json', baseSha256: sha256(readFileSync(join(ROOT, 'content', 'sources.base.json'))), licenseDecision: { source: 'content/jurisdicciones.base.json', sha256: sha256(readFileSync(join(ROOT, 'content/jurisdicciones.base.json'))) } },
  },
  documentaryEvidence: { path: 'content/censos-expediente-e7p2b.json', sha256: sha256(documentaryEvidence) },
  transformations: [
    `layers.json: category «administrative_jurisdiction» → «${CENSUS_CATEGORY}» en las 10 capas censales (el resto de los campos, sin cambios)`,
    `periods.json: se fusionan por id; layerIds = capa censal + ranuras 3A; categories = [${CENSUS_CATEGORY}, …categorías de 3A]`,
    'sources.json: se conserva la ficha conicet-deptos-censales del paquete; su licencia y atribución trasladan la decisión editorial expresa sobre el permiso del productor, con reserva de derechos de insumos previos',
    'periods.json: resúmenes específicos vinculados por hash a los diez GeoJSON examinados; textos drafted con derechos propios pendientes, sin elevar validación; los cortes conservan las fuentes del paquete, sin añadir informes internos de disponibilidad',
    'periods.json: cinco textos auxiliares aprobados por el autor, con referencias institucionales, primarias y académicas diferenciadas; los estados de validación se toman de content/periods.base.json y la aprobación editorial no sustituye la evidencia documental. Se conservan fechas y reservas; no se incorpora ninguna imagen ni geometría nueva',
    'layers.json: se identifica que los derechos pendientes de cinco ranuras vacías corresponden a sus textos del proyecto, sin atribuirlos a una cartografía de terceros inexistente en esas ranuras',
    'Los GeoJSON no se reescriben: copia byte a byte verificada con sha256',
    'Las diez capas censales conservan validation / dataStatus del origen: in_review / pending_validation (no se elevan a validadas)',
    'Las seis ranuras auxiliares sin geometría ni derivación y con dataStatus no_data usan validation not_applicable: no se declara cartografía validada; la validación de los textos de períodos es independiente',
  ],
  // E7-P2/C05: descripción pública de la misma exclusión; la ruta interna
  // research/cartografia-abierta/** se conserva aquí y en el expediente técnico.
  // No se incorpora ni se cambia la condición de ningún recurso de investigación.
  excluded: ['data/original/**', 'data/derived/**', 'data/provenance.json', 'IPUMS', 'INDEC 2022', 'capas ANIDA', 'Investigación cartográfica interna (no distribuida)'],
  totals: { geojsonFiles: YEARS.length, geojsonBytes: YEARS.reduce((n, y) => n + files.get(`layers/${y}.geojson`).length, 0), features: YEARS.reduce((n, y) => n + layerInfo[y].features, 0) },
};
outputs.set('census/SYNC.json', Buffer.from(stable(sync)));

/* ── 3. Escribir o comprobar ── */
if (CHECK) {
  const drift = [];
  for (const [rel, buf] of outputs) {
    const p = join(OUT, rel);
    if (!existsSync(p)) drift.push(`${rel}: falta`);
    else if (sha256(readFileSync(p)) !== sha256(buf)) drift.push(`${rel}: difiere de lo que generaría la sincronización`);
  }
  if (drift.length) {
    console.error('✗ public/data no está sincronizado:\n' + drift.map((d) => '  - ' + d).join('\n') + '\n  Ejecutar: npm run sync');
    process.exit(1);
  }
  console.log(`✓ public/data coincide con ${SRC} (${outputs.size} archivos verificados)`);
} else {
  for (const [rel, buf] of outputs) {
    const p = join(OUT, rel);
    // No reescribir geometrías ni artefactos idénticos de otros trabajos.
    if (existsSync(p) && sha256(readFileSync(p)) === sha256(buf)) continue;
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, buf);
  }
  console.log(`✓ Sincronizados ${outputs.size} archivos en public/data desde ${SRC}`);
  console.log(`  GeoJSON: ${sync.totals.geojsonFiles} archivos, ${(sync.totals.geojsonBytes / 1024).toFixed(0)} KiB, ${sync.totals.features} unidades`);
}

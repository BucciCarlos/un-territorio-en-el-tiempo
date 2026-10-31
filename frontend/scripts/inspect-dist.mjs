#!/usr/bin/env node
/**
 * Inspector de la VISTA LOCAL DE REVISIÓN (dist/). La compilación pública (dist-public/) se inspecciona con scripts/inspect-public.mjs.
 * Falla si el build contiene algo que no sea parte del atlas autorizado:
 * paquetes originales, shapefiles, IPUMS/INDEC 2022, ANIDA, datos sintéticos, derivados de 3B, sourcemaps…
 * y verifica los GeoJSON contra census/SYNC.json (sha256 + conteos).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { reviewMarkerText } from './lib/review-markers.mjs';
import { OTHER_FILENAME_TERMS, OTHER_TERMS, hasAnida, hasRestricted } from './lib/restricted-terms.mjs';

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (!existsSync(DIST)) {
  console.error('✗ No existe dist/. Ejecutar primero: npm run build');
  process.exit(1);
}
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(DIST).map((f) => relative(DIST, f).replaceAll('\\', '/')).sort();
const sha = (f) => createHash('sha256').update(readFileSync(join(DIST, f))).digest('hex');
const problems = [];
const bad = (m) => problems.push(m);

const YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010];
const ALLOWED_DATA = new Set([
  'data/manifest.json', 'data/periods.json', 'data/layers.json', 'data/sources.json', 'data/events.json', 'data/regions.json',
  'data/census/viewer-metadata.json', 'data/census/integrity.json', 'data/census/SYNC.json', 'data/geo/README.md',
  ...YEARS.map((y) => `data/geo/censos/${y}.geojson`),
  // Paquete editorial PROVISIONAL (Fase 5D, desde 4C): solo estos archivos, siempre «en revisión»
  ...['README', 'events', 'excluded', 'periods', 'sources', 'threads'].map((f) => `data/editorial/${f}.json`),
  // Estructura narrativa 6G (Fase 6H): propuesta en revisión; y límites provinciales actuales de referencia (derivados de la base 2010)
  'data/narrative/story.json', 'data/narrative/camara.json', 'data/narrative/eventos.json',
  'data/narrative/areas-originarias.json', 'data/narrative/correcciones.json',
  'data/recursos/catalogo.json', 'data/recursos/colton-1855.jpg',
  'data/geo/referencia/limites-provinciales-actuales.json',
  // Base geográfica física de Sudamérica (Fase 7A; Natural Earth, dominio público): un solo archivo, sin fronteras políticas
  'data/geo/base/base-fisica-sudamerica.json',
  // Localizaciones históricas de la fase 7B-1 (en revisión local): regiones, hipótesis sin punto y referencias de hoy
  'data/localizaciones/catalogo.json',
  // E1–E4: archivos territoriales presentes en la vista de revisión. Su publicación
  // sigue dependiendo de las unidades y verificaciones de publication.mjs.
  'data/estados/estados.json', 'data/estados/tiempos.json', 'data/jurisdicciones/matriz-estatus.json',
  // E18: capa histórica de revisión; su exclusión pública sigue en publication.mjs.
  'data/territorios/historicos.json',
  ...[1869, 1895, 1947, 1960, 1991].map((y) => `data/geo/jurisdicciones/${y}.json`),
  // E8-I: texto del epílogo (propuesta en revisión) y catálogo de fichas de símbolos con sus cuatro imágenes de investigación (derechos por archivo)
  'data/epilogo/epilogo.json', 'data/simbolos/catalogo.json',
  'data/simbolos/assets/andes-replica.webp', 'data/simbolos/assets/macha-sucre.webp', 'data/simbolos/assets/naval-1785.svg', 'data/simbolos/assets/buenos-aires-1997.svg',
]);

for (const f of files) {
  if (f.startsWith('data/')) {
    if (!ALLOWED_DATA.has(f)) bad(`archivo de datos no autorizado: ${f}`);
  } else if (!/^(index\.html|assets\/[\w.-]+\.(js|css|woff2))$/.test(f)) {
    bad(`archivo inesperado fuera de data/: ${f}`);
  }
  if (/\.(shp|dbf|prj|shx|sbn|sbx|cpg|zip|xlsx?|csv|map|py|sh|ipynb|kml|gpkg)$/i.test(f)) bad(`extensión no publicable: ${f}`);
  if (OTHER_FILENAME_TERMS.test(f) || hasAnida(f)) bad(`nombre de archivo sospechoso: ${f}`);
}
for (const y of YEARS) if (!files.includes(`data/geo/censos/${y}.geojson`)) bad(`falta el corte ${y}`);

const layerInputs = new Set(files.includes('data/layers.json') ? JSON.parse(readFileSync(join(DIST, 'data/layers.json'), 'utf8')).flatMap((l) => [...(l.sourceIds ?? []), ...(l.candidateSourceIds ?? [])]) : []);
// Marcadores de material restringido en los DATOS (SYNC.json enumera lo excluido y se omite).
for (const f of files.filter((x) => /^data\/.*\.(json|geojson)$/.test(x) && x !== 'data/census/SYNC.json' && x !== 'data/editorial/sources.json')) {
  const txt = reviewMarkerText(f.slice(5), readFileSync(join(DIST, f), 'utf8'), layerInputs);
  if (hasRestricted(txt, OTHER_TERMS.distContenido)) bad(`marcador de material restringido en ${f}`);
}
// Fuentes bibliográficas editoriales: se citan, no se reproducen. Una licencia NC declarada exige la condición «solo se cita».
if (files.includes('data/editorial/sources.json')) {
  for (const src of JSON.parse(readFileSync(join(DIST, 'data/editorial/sources.json'), 'utf8'))) {
    if (hasRestricted(JSON.stringify(src), OTHER_TERMS.fuentesEditoriales)) bad(`fuente editorial con marcador restringido: ${src.id}`);
    if (src.license?.status === 'restricted') bad(`fuente editorial con licencia restringida: ${src.id}`);
    if (/by-nc/i.test(src.license?.name ?? '') && !/solo se cita/i.test((src.license.conditions ?? []).join(' '))) bad(`fuente editorial NC sin la condición «solo se cita»: ${src.id}`);
  }
}
// El paquete editorial es provisional: nada «validado», ningún condicionado como hecho, ninguna ubicación.
if (files.includes('data/editorial/events.json')) {
  const evs = JSON.parse(readFileSync(join(DIST, 'data/editorial/events.json'), 'utf8'));
  for (const e of evs) {
    if (e.validation?.status === 'validated') bad(`editorial: ${e.id} figura validado`);
    if (e.editorial?.estado !== 'solida') bad(`editorial: ${e.id} no es sólido`);
    if (e.location?.status !== 'unlocated') bad(`editorial: ${e.id} trae ubicación`);
  }
  const pr = JSON.parse(readFileSync(join(DIST, 'data/editorial/periods.json'), 'utf8'));
  if (pr.some((p) => p.validation?.status === 'validated')) bad('editorial: período validado');
}
// La estructura narrativa 6G es una propuesta: nada aprobado ni publicable, sin coordenadas.
if (files.includes('data/narrative/story.json')) {
  const raw = readFileSync(join(DIST, 'data/narrative/story.json'), 'utf8');
  const n = JSON.parse(raw);
  if (n.publicationApproved !== false || n.publicationEligible !== false) bad('narrativa: declara publicación aprobada/elegible');
  if (n.scenes.some((sc) => Object.entries(sc.review).some(([k, v]) => (k === 'publication' ? v !== 'not_approved' : v === 'approved')))) bad('narrativa: una escena tiene un gate aprobado');
  if (/"coordinates"|"latitude"|"longitude"/.test(raw)) bad('narrativa: trae coordenadas');
  if (n.chapters.length !== 7 || n.scenes.length !== 54) bad(`narrativa: se esperaban 7 capítulos y 54 escenas (hay ${n.chapters.length} y ${n.scenes.length})`);
}
// Los destinos de cámara 6I son candidatos: nada publicable, sin marcadores exactos, sin rutas, sin decisiones resueltas.
if (files.includes('data/narrative/camara.json')) {
  const g = JSON.parse(readFileSync(join(DIST, 'data/narrative/camara.json'), 'utf8'));
  if (g.publicable !== false || g.publicationApproved !== false) bad('camara: declara publicable/aprobado');
  if (Object.keys(g.points).length !== 36) bad('camara: se esperaban 36 puntos');
  if (g.decisiones.some((d) => d.estado !== 'pendiente')) bad('camara: una decisión figura resuelta');
  if (/"(routes?|rutas?|polygons?|geometry|LineString)"\s*:/i.test(JSON.stringify(g))) bad('camara: trae rutas o geometrías');
}
// Los acontecimientos 6C–6F son candidatos: nada publicable ni aprobado, sin coordenadas ni imágenes, y la capa cultural apagada.
if (files.includes('data/narrative/eventos.json')) {
  const ev = JSON.parse(readFileSync(join(DIST, 'data/narrative/eventos.json'), 'utf8'));
  if (ev.publicable !== false || ev.publicationApproved !== false) bad('eventos: declara publicable/aprobado');
  if (JSON.stringify(ev).includes('"coordinates"')) bad('eventos: trae coordenadas');
  if (ev.cultural.defaultEnabled !== false) bad('eventos: la capa cultural debe estar apagada por defecto');
  if (Object.values(ev.events).some((e) => Object.entries(e.review ?? {}).some(([k, v]) => (k === 'publication' ? v !== 'not_approved' : v === 'approved')))) bad('eventos: un acontecimiento figura aprobado');
  if (ev.simbolos.some((s) => s.representaciones.some((r) => r.imagenDisponible !== false))) bad('eventos: un símbolo declara imagen disponible');
  if (/\.(png|jpe?g|gif|webp|svg)\b/i.test(JSON.stringify(ev.simbolos))) bad('eventos: los símbolos referencian imágenes');
}
// La vista local de revisión se declara como tal; nunca puede pasar por una compilación pública.
if (files.includes('data/manifest.json')) {
  const m = JSON.parse(readFileSync(join(DIST, 'data/manifest.json'), 'utf8'));
  if ((m.build ?? 'review') !== 'review') bad(`manifest: dist/ es la vista de revisión y declara build=${m.build}`);
  if (m.publication) bad('manifest: la vista de revisión no puede traer un registro de publicación');
}
// Recursos de 6O: nada aprobado, sin coordenadas, sin clases C/D y el facsímil idéntico al original de 6O.
if (files.includes('data/recursos/catalogo.json')) {
  const c = JSON.parse(readFileSync(join(DIST, 'data/recursos/catalogo.json'), 'utf8'));
  if (c.publicable !== false || c.publicationApproved !== false) bad('recursos: declara publicable/aprobado');
  if (/"(coordinates|lat|lon|latitude|longitude|geometry)"/i.test(JSON.stringify(c))) bad('recursos: trae coordenadas o geometrías');
  if (c.recursos.some((r) => !['A', 'B'].includes(r.clase6O))) bad('recursos: hay un recurso de clase C/D');
  if (c.recursos.some((r) => Object.entries(r.review).some(([k, v]) => (k === 'publication' ? v !== 'not_approved' : v === 'approved')))) bad('recursos: un recurso figura aprobado');
  for (const r of c.recursos) if (r.archivo && (!files.includes('data/recursos/' + r.archivo.path) || sha('data/recursos/' + r.archivo.path) !== r.archivo.sha256)) bad(`recursos: ${r.id} no coincide con su SHA-256`);
}
// Prototipo interno de manchas: sin polígonos, líneas ni geometrías, sin precisión artificial y sin aprobar.
if (files.includes('data/narrative/areas-originarias.json')) {
  const a = JSON.parse(readFileSync(join(DIST, 'data/narrative/areas-originarias.json'), 'utf8'));
  if (a.publicable !== false || a.publicationApproved !== false) bad('areas: declara publicable/aprobado');
  if (a.kind !== 'illustrative_diffuse_areas') bad('areas: debe declararse ilustración aproximada');
  if (a.role !== 'prototipo_interno_de_diseno' || a.publicacion !== 'excluida_de_toda_compilacion_publica') bad('areas: debe declararse prototipo interno excluido de la compilación pública');
  if (Object.values(a.regimes).some((r) => Object.values(r.states).some((v) => v !== 'full'))) bad('areas: una escena retira o atenúa una zona (la presencia colonial no prueba desaparición)');
  if (/"(coordinates|polygons?|geometry|geometries|LineString|Polygon|MultiPolygon)"/i.test(JSON.stringify(a))) bad('areas: trae polígonos o geometrías');
  if (a.groups.some((g) => g.lobes.some((l) => l.rx < a.minRadiusDeg || l.ry < a.minRadiusDeg))) bad('areas: un lóbulo es más pequeño que el mínimo (precisión artificial)');
  if (Object.entries(a.review).some(([k, v]) => (k === 'publication' ? v !== 'not_approved' : v === 'approved'))) bad('areas: una revisión figura aprobada');
}
// Las correcciones 6L son propuestas: 25 completas, 4 pendientes, s13 excluida y sin texto; nada aprobado.
if (files.includes('data/narrative/correcciones.json')) {
  const c = JSON.parse(readFileSync(join(DIST, 'data/narrative/correcciones.json'), 'utf8'));
  if (c.publicable !== false || c.publicationApproved !== false) bad('correcciones: declara publicable/aprobado');
  if (c.counts.completas !== 25 || c.counts.pendientes !== 4 || c.counts.excluidas !== 1) bad('correcciones: se esperaban 25 completas, 4 pendientes y 1 excluida');
  if (c.scenes.s13?.propuesto) bad('correcciones: s13 no puede traer texto de sustitución');
  if (JSON.stringify(c).includes('"coordinates"')) bad('correcciones: trae coordenadas');
}
// Los límites provinciales de referencia son de HOY y se rotulan como tales.
if (files.includes('data/geo/referencia/limites-provinciales-actuales.json')) {
  const r = JSON.parse(readFileSync(join(DIST, 'data/geo/referencia/limites-provinciales-actuales.json'), 'utf8'));
  if (r.role !== 'contemporary_reference' || !/no son fronteras de la época/i.test(r.warning)) bad('referencia provincial: debe declararse contemporánea y no histórica');
}
// La base geográfica física (7A) es de HOY, de una fuente declarada y verificable, y no trae fronteras ni embalses.
if (files.includes('data/geo/base/base-fisica-sudamerica.json')) {
  const root = resolve(DIST, '..');
  const bundle = buildSync({ stdin: { contents: "export * from './src/domain/geoBase.ts';", resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' }).outputFiles[0].text;
  const { validateGeoBase } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));
  const b = JSON.parse(readFileSync(join(DIST, 'data/geo/base/base-fisica-sudamerica.json'), 'utf8'));
  for (const m of validateGeoBase(b)) bad(`base geográfica: ${m}`);
  if (!/no es la de ninguna|no afirma|no (?:contiene|traza)/i.test(b.warning ?? '')) bad('base geográfica: la advertencia debe aclarar que es geografía actual');
}
// Las localizaciones (7B-1) cumplen su contrato, están en revisión local y ninguna hipótesis colonial trae coordenadas.
if (files.includes('data/localizaciones/catalogo.json')) {
  const root = resolve(DIST, '..');
  const bundle = buildSync({ stdin: { contents: "export * from './src/domain/places.ts';", resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' }).outputFiles[0].text;
  const { validatePlaces } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));
  const pk = JSON.parse(readFileSync(join(DIST, 'data/localizaciones/catalogo.json'), 'utf8'));
  for (const m of validatePlaces(pk, 'review')) bad(`localizaciones: ${m}`);
  if (pk.publicable !== false || pk.publicationApproved !== false) bad('localizaciones: declara publicable/aprobado');
  for (const pl of pk.places) for (const h of pl.hypotheses) if (h.coordinates || h.kind === 'sitio_verificado' || h.kind === 'coordenada_propuesta') bad(`localizaciones: ${pl.id}/${h.id} trae un emplazamiento colonial con coordenadas`);
  if (/"(polygon|polygons|geometry|LineString|route|ruta|rutas|trayecto)"\s*:/i.test(JSON.stringify(pk))) bad('localizaciones: trae geometrías o rutas');
  // Lugares indígenas (7B-2): sin punto = sin coordenadas; comunidades y Arroyo Seco 2 nunca llevan coordenadas; ningún territorio, área ni ruta.
  for (const pl of pk.places.filter((x) => x.layer === 'indigena')) {
    const pts = pl.references.filter((r) => r.coordinates);
    if (pl.indigenous.protection?.sensitive && pl.indigenous.protection.policy === 'retener_coordenada' && (pts.length || pl.hypotheses.some((h) => h.coordinates))) bad(`localizaciones: ${pl.id} es una coordenada retenida y trae coordenadas`);
    if ((pl.indigenous.category === 'comunidad_actual' || pl.indigenous.category === 'resumen_comunidades_actuales' || pl.indigenous.activation?.mode === 'sin_punto') && pts.length) bad(`localizaciones: ${pl.id} no debe llevar coordenadas`);
    if (pts.length > 1) bad(`localizaciones: ${pl.id} trae más de una referencia con punto`);
    if (pl.indigenous.category === 'resumen_comunidades_actuales' && /"(coordinates|lat|lon|centroid|centroide)"/i.test(JSON.stringify(pl.indigenous.aggregate ?? {}))) bad(`localizaciones: ${pl.id} agrega coordenadas o centroides`);
    if (/\b(territorio|área de influencia|ruta)\b.*\b(dibuja|traza)\b/i.test(pl.indigenous.periodSummary ?? '')) bad(`localizaciones: ${pl.id} sugiere un territorio dibujado`);
    if (pk.publicable === false && /(?:^|[^a-z])R2-[A-Z0-9]+-[A-Z0-9-]+/.test(JSON.stringify({ ...pl, indigenous: { ...pl.indigenous, r2Findings: undefined, reviewNotes: undefined, provenance: undefined, blockers: undefined } }))) bad(`localizaciones: ${pl.id} cita un hallazgo interno fuera de los campos de revisión`);
  }
}
// E19-F5 · la capa territorial histórica de la vista de revisión se declara como tal (nunca una proyección pública) y no trae polígonos ni itinerarios.
if (files.includes('data/territorios/historicos.json')) {
  const t = JSON.parse(readFileSync(join(DIST, 'data/territorios/historicos.json'), 'utf8'));
  if (t.role !== 'historical_territories_layers') bad('territorios: rol inesperado');
  if (t.publicable !== false || t.publicationApproved !== false || t.proyeccionPublica) bad('territorios: la vista de revisión declara la capa como publicable/aprobada o como proyección pública');
  if (/"(Polygon|MultiPolygon|LineString|coordinates|ruta|route|rutas|trayecto)"\s*:/.test(JSON.stringify(t))) bad('territorios: trae polígonos o itinerarios');
}
// Los datos publicados no declaran nada «validado».
for (const f of ['data/layers.json', 'data/periods.json']) {
  const arr = JSON.parse(readFileSync(join(DIST, f), 'utf8'));
  if (arr.some((x) => x.validation?.status === 'validated' || x.dataStatus === 'validated')) bad(`${f}: contiene registros «validados»`);
}

// Trazabilidad: sha256 y conteos
let geoBytes = 0;
let features = 0;
if (existsSync(join(DIST, 'data/census/SYNC.json'))) {
  const sync = JSON.parse(readFileSync(join(DIST, 'data/census/SYNC.json'), 'utf8'));
  for (const c of sync.copiedVerbatim) {
    const rel = `data/${c.published}`;
    if (!files.includes(rel)) { bad(`SYNC.json lista ${rel} pero no está en dist`); continue; }
    if (sha(rel) !== c.sha256) bad(`${rel}: sha256 distinto del registrado`);
    if (statSync(join(DIST, rel)).size !== c.bytes) bad(`${rel}: tamaño distinto del registrado`);
    if (c.features !== undefined) {
      const fc = JSON.parse(readFileSync(join(DIST, rel), 'utf8'));
      if (fc.features.length !== c.features) bad(`${rel}: ${fc.features.length} unidades ≠ ${c.features}`);
      features += fc.features.length;
      geoBytes += c.bytes;
    }
  }
} else bad('falta data/census/SYNC.json');

const size = (f) => statSync(join(DIST, f)).size;
const total = files.reduce((n, f) => n + size(f), 0);
const kb = (n) => (n / 1024).toFixed(0).padStart(6) + ' KiB';
console.log('Contenido de dist/:');
for (const f of files) console.log('  ' + kb(size(f)) + '  ' + f);
console.log(`  ${kb(total)}  TOTAL (${files.length} archivos) · GeoJSON ${kb(geoBytes)} · ${features} unidades`);

if (problems.length) {
  console.error('\n✗ El contenido publicable NO pasa la inspección:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('\n✓ Inspección superada: solo contenido autorizado, hashes y conteos coinciden, nada restringido ni «validado».');

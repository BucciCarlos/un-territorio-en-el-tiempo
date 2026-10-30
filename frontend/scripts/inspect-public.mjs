#!/usr/bin/env node
/**
 * Inspector de la COMPILACIÓN PÚBLICA (Fase 6P). Reconstruye, desde el contenido de revisión y el registro de aprobaciones, el paquete
 * que DEBERÍA haberse publicado y lo compara byte a byte con `dist-public/data`; busca fugas de contenido no aprobado en los datos y en
 * el código; y rechaza cualquier archivo que no sea parte de lo aprobado.
 *
 *   node scripts/inspect-public.mjs [--dist dist-public] [--ledger content/aprobaciones.json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, readLedgerFile, scanLeaks, sha256 } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : d; };
const DIST = opt('--dist', join(ROOT, 'dist-public'));
const paths = defaultPaths(ROOT);
const ledgerPath = opt('--ledger', paths.ledger);
const problems = [];
const bad = (m) => problems.push(m);
if (!existsSync(DIST)) { console.error(`✗ No existe ${DIST}. La compilación pública se genera con: npm run build:public`); process.exit(1); }
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(DIST).map((f) => relative(DIST, f).replaceAll('\\', '/')).sort();

const manifest = existsSync(join(DIST, 'data/manifest.json')) ? JSON.parse(readFileSync(join(DIST, 'data/manifest.json'), 'utf8')) : null;
if (!manifest) bad('falta data/manifest.json');
else {
  if (manifest.build !== 'public') bad(`manifest: build=${manifest.build} (se esperaba public)`);
  if (!manifest.publication) bad('manifest: falta el registro de publicación');
  if (!String(manifest.statement ?? '').trim()) bad('manifest: falta la declaración pública del autor');
}

// 1) Nada fuera de index.html, assets/ y data/
for (const f of files) {
  if (f.startsWith('data/')) continue;
  if (!/^(index\.html|assets\/[\w.-]+\.(js|css|woff2))$/.test(f)) bad(`archivo inesperado fuera de data/: ${f}`);
}

// 2) Reconstrucción esperada: lo publicado es EXACTAMENTE lo aprobado
const review = loadReview(paths.data);
const inventory = buildInventory(review);
const { ledger } = readLedgerFile(ledgerPath);
const evaluation = evaluate(inventory, ledger);
if (!evaluation.ok) bad('el registro de aprobaciones actual NO permite una compilación pública: ' + evaluation.blockers.join(' | '));
else {
  const recorded = manifest?.publication ? JSON.parse(readFileSync(join(DIST, 'data', manifest.publication.record), 'utf8')) : null;
  const expected = compose(review, inventory, evaluation, ledger, { generatedOn: recorded?.generatedOn });
  const dataFiles = new Map(files.filter((f) => f.startsWith('data/')).map((f) => [f.slice(5), readFileSync(join(DIST, f))]));
  for (const [rel, buf] of expected.files) {
    if (!dataFiles.has(rel)) bad(`falta lo aprobado: data/${rel}`);
    else if (sha256(dataFiles.get(rel)) !== sha256(buf)) bad(`data/${rel} no coincide con lo aprobado (hash distinto)`);
  }
  for (const rel of dataFiles.keys()) if (!expected.files.has(rel)) bad(`archivo NO aprobado en la compilación pública: data/${rel}`);
  for (const l of scanLeaks(dataFiles, inventory, evaluation, review)) bad(l);
}

// 3) El código no arrastra el prototipo de manchas ni rutas a paquetes de revisión
for (const f of files.filter((x) => /^assets\/.*\.js$/.test(x))) {
  const js = readFileSync(join(DIST, f), 'utf8');
  for (const needle of ['areas-originarias', 'Prototipo interno', 'manchas de pueblos', 'narrative/correcciones', 'Esquema visual provisional', 'Sin validación territorial', 'no es un área del mapa']) if (js.includes(needle)) bad(`${f}: el código público contiene «${needle}»`);
}

// 4) E8-I: ni el código ni las hojas de estilo arrastran el texto del epílogo o los datos de fichas de símbolos que NO están aprobados (aunque la interfaz no los muestre),
//    y ninguna imagen de símbolo viaja fuera de lo aprobado (solo data/simbolos/assets/<archivo aprobado>).
{
  const approvedIds = evaluation.approved;
  const ep = inventory.units.find((u) => u.kind === 'epilogue');
  const frags = [];
  if (ep && !approvedIds.has(ep.id)) frags.push(...ep.content.paragraphs, ep.content.title);
  const catalogOnly = (review.symbols?.symbols ?? []).filter((x) => !(x.placements ?? []).length || !approvedIds.has(`symbolcard:${x.id}`));
  for (const x of catalogOnly) frags.push(x.name, x.id, ...(x.connectionNote ? [x.connectionNote] : []));
  for (const a of review.symbols?.assets ?? []) if (!inventory.units.some((u) => u.kind === 'symbolcard' && approvedIds.has(u.id) && u.content.asset?.id === a.id)) frags.push(a.file);
  for (const f of files.filter((x) => /^(index\.html|assets\/.*\.(js|css))$/.test(x))) {
    const code = readFileSync(join(DIST, f), 'utf8');
    for (const frag of frags) if (code.includes(frag) || code.includes(JSON.stringify(frag).slice(1, -1))) bad(`${f}: el código público contiene «${String(frag).slice(0, 48)}», que no está aprobado`);
  }
  for (const f of files) {
    if (/\.(webp|svg|png|jpe?g|gif)$/i.test(f) && !f.startsWith('data/simbolos/assets/') && !f.startsWith('data/recursos/')) bad(`imagen fuera de lo aprobado: ${f}`);
  }
}

// 5) E19-F5 · capas territoriales históricas: solo su proyección pública (nunca el documento de revisión) y solo si el manifiesto la declara;
//    sin el componente aprobado no existe ningún archivo bajo data/territorios/ ni declaración que haga pedirlo al visor.
{
  const terr = files.filter((f) => f.startsWith('data/territorios/'));
  for (const f of terr) if (f !== 'data/territorios/historicos.json') bad(`archivo territorial no publicable: ${f}`);
  const declared = manifest?.files?.territorios;
  if (terr.includes('data/territorios/historicos.json')) {
    const doc = JSON.parse(readFileSync(join(DIST, 'data/territorios/historicos.json'), 'utf8'));
    if (!doc.proyeccionPublica) bad('data/territorios/historicos.json: es el documento de revisión, no su proyección pública');
    if (doc.publicable === false || doc.publicationApproved === false || doc.generadoDe || doc.principios) bad('data/territorios/historicos.json: conserva marcas o rutas de revisión');
    if (declared !== 'territorios/historicos.json') bad('manifest: la capa territorial viaja sin declararse');
  } else if (declared !== undefined) bad(`manifest: declara la capa territorial (${declared}) sin que viaje`);
}

console.log(`Contenido de ${relative(ROOT, DIST) || DIST}: ${files.length} archivos, ${files.filter((f) => f.startsWith('data/')).length} de datos.`);
if (problems.length) {
  console.error('\n✗ La compilación pública NO pasa la inspección:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('✓ Inspección pública superada: lo publicado es exactamente lo aprobado; no hay contenido de revisión ni prototipos.');

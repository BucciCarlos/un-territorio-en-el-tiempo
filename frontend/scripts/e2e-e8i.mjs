#!/usr/bin/env node
import { publicationSandbox } from './testing/publication-fixture.mjs';
/**
 * R2-C / E8-I — integración de símbolos históricos y epílogo. Navegador real (Chrome headless) y compilación pública REAL con aprobaciones SINTÉTICAS.
 *
 *  1. Vista de revisión (BASE_URL, p. ej. el servidor de desarrollo): fichas de s07 y s08, imágenes cargadas, créditos y licencias, sin desbordes a 1440 y 390 px.
 *  2. Compilación pública sin aprobar el epílogo ni las fichas: «publish build» pasa el inspector; no viaja ni un archivo ni una frase; #epilogo vuelve a la portada.
 *  3. Compilación pública con el epílogo y las cuatro fichas aprobadas (sintéticas): viajan solo las dos imágenes con derechos; el epílogo y las fichas se ven a 1440 y 390 px.
 *  4. Compilación pública con solo Andes: no viaja el archivo de Macha ni su nombre.
 *  5. El registro real de aprobaciones no se modificó.
 *
 *   BASE_URL=http://127.0.0.1:5199/ SHOTS_DIR=/ruta/capturas node scripts/e2e-e8i.mjs
 */
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { REQUIRED_SCOPES, buildInventory, defaultPaths, loadReview } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:5199/').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  — ' + detail : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + '.png') }); };
const EPILOGUE_TEXT = JSON.parse(readFileSync(join(ROOT, 'public/data/epilogo/epilogo.json'), 'utf8')).paragraphs;
const SYMBOLS = JSON.parse(readFileSync(join(ROOT, 'public/data/simbolos/catalogo.json'), 'utf8'));
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

async function open(base, hash, { w = 1440, h = 900, touch = false } = {}) {
  const p = await browser.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && p.errors.push('console: ' + m.text()));
  p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(base + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]', { timeout: 20000 });
  await sleep(500);
  return p;
}
async function symbolsTab(p) {
  await p.$eval('[data-testid=open-symbols]', (e) => e.click());
  await p.waitForSelector('[data-testid=symbols-view]');
  await sleep(500);
  // las imágenes son diferidas: se desplaza el panel hasta cada ficha para que carguen
  await p.$$eval('[data-testid=scene-symbol-cards] img', (imgs) => imgs.forEach((i) => i.scrollIntoView()));
  await sleep(700);
}
const cardsInfo = (p) => p.evaluate(() => ({
  ids: [...document.querySelectorAll('[data-symbol-id]')].map((e) => e.dataset.symbolId),
  imgs: [...document.querySelectorAll('[data-symbol-id] img')].map((i) => ({ id: i.closest('[data-symbol-id]').dataset.symbolId, loaded: i.complete && i.naturalWidth > 0, src: i.getAttribute('src'), w: Math.round(i.getBoundingClientRect().width) })),
  docOverflow: document.documentElement.scrollWidth - innerWidth,
  panelOverflow: (() => { const b = document.querySelector('[data-testid=drawer-panel]'); return b ? b.scrollWidth - b.clientWidth : null; })(),
  eyebrows: [...document.querySelectorAll('.e8-symbol__eyebrow')].map((e) => e.textContent),
}));

try {
  const realLedger = defaultPaths(ROOT).ledger;
  const ledgerBefore = readFileSync(realLedger, 'utf8');

  /* ───────── 1. Vista de revisión ───────── */
  for (const [label, w, h, touch] of [['1440', 1440, 900, false], ['390', 390, 844, true]]) {
    let p = await open(BASE, '#h=s08', { w, h, touch });
    await symbolsTab(p);
    let info = await cardsInfo(p);
    ok(`revisión ${label}: s08 ofrece solo la ficha de Andes, con su imagen cargada bajo simbolos/assets, sin desborde`, JSON.stringify(info.ids) === '["andes-1817"]' && info.imgs.length === 1 && info.imgs[0].loaded && /simbolos\/assets\/andes-replica\.webp$/.test(info.imgs[0].src) && info.docOverflow <= 0 && (info.panelOverflow ?? 0) <= 0 && p.errors.length === 0, JSON.stringify(info) + p.errors.join('|'));
    ok(`revisión ${label}: la ficha identifica la réplica y la licencia`, await p.evaluate(() => { const c = document.querySelector('[data-symbol-id=andes-1817]'); return /réplica/i.test(c.querySelector('figcaption').textContent) && /CC-BY-2\.5/.test(c.querySelector('figcaption').textContent) && /ALE!/.test(c.querySelector('figcaption').textContent) && /en revisión/.test(c.querySelector('.e8-symbol__eyebrow').textContent); }));
    await shot(p, `revision-${label}-s08-andes`);
    await p.close();
    p = await open(BASE, '#h=s07', { w, h, touch });
    await symbolsTab(p);
    info = await cardsInfo(p);
    ok(`revisión ${label}: s07 ofrece Rosario, sello y Macha (comparación), solo Macha con imagen, sin desborde`, JSON.stringify(info.ids) === '["rosario-1812","sello-1813","macha-sucre"]' && info.imgs.length === 1 && info.imgs[0].id === 'macha-sucre' && info.imgs[0].loaded && info.docOverflow <= 0 && (info.panelOverflow ?? 0) <= 0 && p.errors.length === 0, JSON.stringify(info) + p.errors.join('|'));
    ok(`revisión ${label}: Macha se presenta como comparación y no como prueba de la bandera de Rosario`, await p.evaluate(() => { const c = document.querySelector('[data-symbol-id=macha-sucre]'); return /no acredita el uso/.test(c.querySelector('[data-testid=symbol-comparison]')?.textContent ?? '') && /No demuestra que sea la bandera izada en Rosario/.test(c.textContent); }));
    await p.$eval('[data-symbol-id=macha-sucre]', (e) => e.scrollIntoView());
    await shot(p, `revision-${label}-s07-macha`);
    await p.close();
    for (const sid of ['s05', 's09', 's11']) {
      const q = await open(BASE, `#h=${sid}`, { w, h, touch });
      ok(`revisión ${label}: ${sid} no ofrece fichas por cercanía cronológica`, (await q.$$('[data-symbol-id]')).length === 0 && q.errors.length === 0, q.errors.join('|'));
      await q.close();
    }
  }

  /* ───────── 2–4. Compilación pública real con aprobaciones sintéticas ───────── */
  const SB = publicationSandbox(ROOT);
  const review = loadReview(defaultPaths(SB).data);
  const inv = buildInventory(review);
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const serve = (out) => createServer((req, res) => {
    let rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    if (rel.endsWith('/')) rel += 'index.html';
    const file = join(out, rel);
    if (!file.startsWith(out) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end('no');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  }).listen(0);
  const build = (tmp, ids, name) => {
    const ledgerPath = join(tmp, `${name}.json`);
    writeFileSync(ledgerPath, JSON.stringify({ schemaVersion: 1, declaracionPublica: 'Compilación de PRUEBA con unidades sintéticas; no es un contenido aprobado por el autor.', aprobaciones: ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind].map((s) => [s, true])), aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba' }; }) }));
    const out = join(tmp, name);
    return { out, run: spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', join(tmp, `${name}-staging`)], { cwd: SB, encoding: 'utf8', maxBuffer: 1 << 26 }) };
  };
  const BASE_IDS = ['component:censos', 'scene:s07', 'scene:s08', 'event:6D:h19-andes', 'event:6F:bandera-belgrano-rosario-1812', 'event:6F:sello-asamblea-1813'];
  const CARDS = ['symbolcard:rosario-1812', 'symbolcard:sello-1813', 'symbolcard:macha-sucre', 'symbolcard:andes-1817'];
  const tmp = mkdtempSync(join(tmpdir(), 'pub-e8i-'));
  const passed = (r) => r.run.status === 0 && /Inspección pública superada/.test(r.run.stdout);
  const failText = (r) => (r.run.status ? r.run.stderr.slice(-500) + r.run.stdout.slice(-400) : '');
  const dataFiles = (out) => walk(join(out, 'data')).map((f) => relative(join(out, 'data'), f).replaceAll('\\', '/'));
  const codeText = (out) => walk(out).filter((f) => /\.(js|css|html)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
  const leaks = (out, frags) => frags.filter((f) => codeText(out).includes(f) || codeText(out).includes(JSON.stringify(f).slice(1, -1)));

  const A = build(tmp, BASE_IDS, 'sin-aprobar');
  ok('2. pública con escenas aprobadas y SIN aprobar el epílogo ni las fichas: «publish build» pasa el inspector', passed(A), failText(A));
  if (A.run.status === 0) {
    const files = dataFiles(A.out);
    const manifest = JSON.parse(readFileSync(join(A.out, 'data/manifest.json'), 'utf8'));
    ok('2. no viaja ningún archivo de epílogo ni de símbolos, ni se declaran en el manifiesto', !files.some((f) => /^(epilogo|simbolos)\//.test(f)) && !manifest.files.epilogue && !manifest.files.symbols && !walk(A.out).some((f) => /\.(webp|svg)$/.test(f)), files.filter((f) => /epilogo|simbolos/.test(f)).join(','));
    const fragments = [...EPILOGUE_TEXT, 'El recorrido continúa', ...SYMBOLS.symbols.flatMap((s) => [s.name, `"${s.id}"`]), ...SYMBOLS.assets.map((a) => a.file)];
    const dataText = files.filter((f) => /\.json$/.test(f)).map((f) => readFileSync(join(A.out, 'data', f), 'utf8')).join('\n');
    ok('2. ni una frase del epílogo ni un dato de ficha está en el código ni en los datos distribuidos', leaks(A.out, fragments).length === 0 && fragments.filter((f) => dataText.includes(f)).length === 0, [...leaks(A.out, fragments), ...fragments.filter((f) => dataText.includes(f))].join(' | '));
    const srv = serve(A.out);
    const base = `http://127.0.0.1:${srv.address().port}/`;
    let p = await open(base, '#epilogo');
    ok('2. #epilogo sin aprobación vuelve a la portada; la regla no tiene el hito del epílogo', !!(await p.$('[data-testid=cover]')) && !(await p.$('[data-testid=epilogue]')) && !(await p.$('[data-entry-kind=epilogue]')) && p.errors.length === 0, p.errors.join('|'));
    await p.close();
    p = await open(base, '#h=s08');
    await symbolsTab(p);
    ok('2. s08 pública sin fichas aprobadas: la pestaña «Símbolos» no ofrece ninguna', (await p.$$('[data-symbol-id]')).length === 0 && p.errors.length === 0, p.errors.join('|'));
    await p.close();
    srv.close();
  }

  const B = build(tmp, [...BASE_IDS, ...CARDS, 'epilogue:main'], 'aprobado');
  ok('3. pública con el epílogo y las cuatro fichas aprobadas (sintético): «publish build» pasa el inspector', passed(B), failText(B));
  if (B.run.status === 0) {
    const files = dataFiles(B.out);
    ok('3. viajan exactamente el epílogo, el catálogo y las DOS imágenes con derechos verificados (Andes y Macha), no las otras dos', ['epilogo/epilogo.json', 'simbolos/catalogo.json', 'simbolos/assets/andes-replica.webp', 'simbolos/assets/macha-sucre.webp'].every((f) => files.includes(f)) && !files.some((f) => /naval-1785|buenos-aires-1997/.test(f)) && files.filter((f) => f.startsWith('simbolos/')).length === 3, files.filter((f) => /simbolos|epilogo/.test(f)).join(','));
    const cat = JSON.parse(readFileSync(join(B.out, 'data/simbolos/catalogo.json'), 'utf8'));
    ok('3. el catálogo público conserva autoría, licencia y condiciones de cada imagen, y no trae propuestas ni notas internas', cat.assets.every((a) => a.author && a.licenseUrl && a.credit && a.changes && a.rights.status === 'verified') && !/"proposal"|"connectionNote"|not-approved|Libertad Civil|Obligado|Pabellón naval/.test(JSON.stringify(cat)), '');
    const srv = serve(B.out);
    const base = `http://127.0.0.1:${srv.address().port}/`;
    for (const [label, w, h, touch] of [['1440', 1440, 900, false], ['390', 390, 844, true]]) {
      let p = await open(base, '#h=s08', { w, h, touch });
      await p.keyboard.press('End'); // Fin: el último hito de la cronología pública es el epílogo
      await p.waitForSelector('[data-testid=epilogue]');
      await sleep(600);
      const ep = await p.evaluate(() => ({ text: document.querySelector('[data-testid=epilogue]').textContent, hash: location.hash, overflow: document.documentElement.scrollWidth - innerWidth, review: !!document.querySelector('[data-testid=build-status]'), tickKind: document.querySelector('[data-testid=rail] [aria-current=step]')?.dataset.entryKind }));
      ok(`3. pública ${label}: el epílogo aprobado se ve completo, en la regla es el último hito, sin rótulos de revisión ni desborde`, EPILOGUE_TEXT.every((t) => ep.text.includes(t)) && ep.hash === '#epilogo' && ep.overflow <= 0 && !ep.review && ep.tickKind === 'epilogue' && p.errors.length === 0, JSON.stringify({ ...ep, text: undefined }) + p.errors.join('|'));
      await shot(p, `publica-${label}-epilogo`);
      await p.close();
      p = await open(base, '#h=s08', { w, h, touch });
      await symbolsTab(p);
      let info = await cardsInfo(p);
      ok(`3. pública ${label}: s08 muestra la ficha de Andes con su imagen cargada y sin «en revisión»`, JSON.stringify(info.ids) === '["andes-1817"]' && info.imgs.length === 1 && info.imgs[0].loaded && info.eyebrows.every((e) => !/revisión/.test(e)) && info.docOverflow <= 0 && p.errors.length === 0, JSON.stringify(info) + p.errors.join('|'));
      await shot(p, `publica-${label}-s08-andes`);
      await p.close();
      p = await open(base, '#h=s07', { w, h, touch });
      await symbolsTab(p);
      info = await cardsInfo(p);
      ok(`3. pública ${label}: s07 muestra Rosario, sello y Macha (comparación) con sus créditos, sin desborde`, JSON.stringify(info.ids) === '["rosario-1812","sello-1813","macha-sucre"]' && info.imgs.length === 1 && info.imgs[0].loaded && info.docOverflow <= 0 && p.errors.length === 0, JSON.stringify(info) + p.errors.join('|'));
      await shot(p, `publica-${label}-s07-fichas`);
      await p.close();
    }
    srv.close();
  }

  const C = build(tmp, [...BASE_IDS, 'symbolcard:andes-1817'], 'solo-andes');
  ok('4. pública con SOLO Andes aprobado: pasa el inspector', passed(C), failText(C));
  if (C.run.status === 0) {
    const files = dataFiles(C.out);
    const all = files.filter((f) => /\.json$/.test(f)).map((f) => readFileSync(join(C.out, 'data', f), 'utf8')).join('\n') + codeText(C.out);
    ok('4. viaja la imagen de Andes y no el archivo, el nombre ni la autoría de Macha', files.includes('simbolos/assets/andes-replica.webp') && !files.includes('simbolos/assets/macha-sucre.webp') && !/Macha|macha-sucre|Nsimean|Lsimean|macha-sucre\.webp/.test(all), '');
  }
  rmSync(tmp, { recursive: true, force: true });
  ok('5. el registro real de aprobaciones no se modificó (sigue vacío)', readFileSync(realLedger, 'utf8') === ledgerBefore && JSON.parse(ledgerBefore).aprobaciones.length === 0);
} catch (e) {
  ok('el E2E terminó sin excepciones', false, e.stack ?? e);
} finally {
  await browser.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} comprobaciones correctas`);
  if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ results }, null, 2));
  process.exit(failed.length ? 1 : 0);
}

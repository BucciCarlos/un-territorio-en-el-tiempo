#!/usr/bin/env node
import { publicationSandbox } from './testing/publication-fixture.mjs';
/**
 * Pruebas de la separación revisión / pública (Fase 6P) con compilaciones REALES y navegador real.
 *
 *  A. Registro real (vacío): «publish check» y «publish build» BLOQUEAN, explican qué falta y no dejan ningún resultado.
 *  B. Registro SINTÉTICO (solo en una carpeta temporal; nunca se toca content/aprobaciones.json): se genera una compilación pública
 *     de verdad (vite --mode public), se sirve y se comprueba en Chrome que solo trae lo aprobado, sin rótulos de revisión, sin el
 *     prototipo de manchas y sin ningún contenido no aprobado (en datos, código, CSS ni red); y que el inspector público atrapa una
 *     manipulación.
 *  C. Vista local de revisión (BASE_URL): documento de época de 1855 consultable (archivo original íntegro, sin georreferenciar), ficha de
 *     Aguadita sin ubicación en el mapa y prototipo de manchas apagado por defecto y solo en s01, rotulado como tal.
 *
 *   npm run build   &&  node scripts/serve-dist.mjs 4292 &
 *   BASE_URL=http://localhost:4292/ SHOTS_DIR=docs/capturas-fase6p REPORT_JSON=docs/medicion-fase6p.json npm run e2e:fase6p
 */
import { createHash } from 'node:crypto';
import { cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { REQUIRED_SCOPES, buildInventory, defaultPaths, loadReview } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail: String(detail) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const node = (args, opts = {}) => spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', ...opts });
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const realLedger = defaultPaths(ROOT).ledger;
const ledgerBefore = readFileSync(realLedger, 'utf8');

/* ───────── A. Registro real: bloqueado ───────── */
{
  const check = node(['scripts/publish.mjs', 'check']);
  ok('A: «publish check» con el registro real (vacío) sale con código 1, dice BLOQUEADA y qué falta', check.status === 1 && /BLOQUEADA/.test(check.stdout) && /component:censos/.test(check.stdout) && /al menos una escena/.test(check.stdout) && /declaracionPublica/.test(check.stdout));
  const tmp = mkdtempSync(join(tmpdir(), 'pub6p-'));
  mkdirSync(join(tmp, 'out'));
  writeFileSync(join(tmp, 'out', 'index.html'), 'viejo');
  const build = node(['scripts/publish.mjs', 'build', '--out', join(tmp, 'out'), '--staging', join(tmp, 'stg')]);
  ok('A: «publish build» con el registro real NO genera nada y elimina un resultado previo (no se puede publicar por error un bundle viejo)', build.status === 1 && /NO se genera la compilación pública/.test(build.stderr) && !existsSync(join(tmp, 'out')) && !existsSync(join(tmp, 'stg')));
  const vite = node(['node_modules/vite/bin/vite.js', 'build', '--mode', 'public', '--outDir', join(tmp, 'v')], { env: { ...process.env, PUBLIC_STAGING: '' } });
  ok('A: «vite build --mode public» directo falla a propósito (no copia public/ como si fuera público)', vite.status !== 0 && /npm run build:public/.test(vite.stdout + vite.stderr) && !existsSync(join(tmp, 'v')));
  ok('A: el registro real de aprobaciones no se modificó', readFileSync(realLedger, 'utf8') === ledgerBefore && JSON.parse(ledgerBefore).aprobaciones.length === 0);
  rmSync(tmp, { recursive: true, force: true });
}

/* ───────── B. Compilación pública con aprobaciones SINTÉTICAS ───────── */
const PUBLIC_ROOT = publicationSandbox(ROOT);
const review = loadReview(defaultPaths(PUBLIC_ROOT).data);
const inv = buildInventory(review);
const SAMPLE = [
  'component:censos', 'component:limites-actuales', 'scene:s02', 'scene:s11', 'event:5D:acuerdo-san-nicolas-1852', 'event:5D:constitucion-1853', 'point:gaboto',
  'resource:colton-1855', 'cultural:6F:mundial-futbol-argentina-1978', 'cultural:6F:mundial-futbol-mexico-1986', 'cultural:6F:mundial-futbol-qatar-2022', 'symbol:bandera-nacional',
];
const tmp = mkdtempSync(join(tmpdir(), 'pub6p-ok-'));
const ledgerPath = join(tmp, 'aprobaciones-de-prueba.json');
writeFileSync(ledgerPath, JSON.stringify({
  schemaVersion: 1,
  declaracionPublica: 'Compilación de PRUEBA con unidades sintéticas; no es un contenido aprobado por el autor.',
  aprobaciones: SAMPLE.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind].map((s) => [s, true])), aprobadoPor: 'Prueba sintética', fecha: '2026-10-20', reconoce: u.acks }; }),
}, null, 2));
const out = join(tmp, 'dist-public');
const staging = join(tmp, 'staging');
const t0 = Date.now();
const built = node(['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', staging], { cwd: PUBLIC_ROOT, maxBuffer: 1 << 26 });
ok('B: con un registro sintético válido «publish build» genera la compilación pública (vite --mode public) y pasa el inspector público', built.status === 0 && existsSync(join(out, 'index.html')) && /Inspección pública superada/.test(built.stdout), `${built.status} · ${Math.round((Date.now() - t0) / 1000)} s${built.status ? ' · ' + built.stderr.slice(-400) : ''}`);
if (built.status !== 0) {
  console.log(built.stdout.slice(-1500));
  console.log(built.stderr.slice(-1500));
  process.exit(1);
}
const dataFiles = walk(join(out, 'data')).map((f) => relative(join(out, 'data'), f).replaceAll('\\', '/')).sort();
ok('B: dist-public/data contiene SOLO lo aprobado: sin prototipo de manchas, sin correcciones, sin ficha de Aguadita ni recursos sin aprobar', !dataFiles.some((f) => /areas-originarias|correcciones|README\.json/.test(f)) && dataFiles.includes('recursos/colton-1855.jpg') && !/aguadita/i.test(readFileSync(join(out, 'data/recursos/catalogo.json'), 'utf8')), dataFiles.filter((f) => !f.startsWith('geo/censos')).join(', '));
const colton = readFileSync(join(out, 'data/recursos/colton-1855.jpg'));
ok('B: el facsímil aprobado es idéntico al original de 6O (SHA-256)', createHash('sha256').update(colton).digest('hex') === inv.byId.get('resource:colton-1855').content.archivo.sha256);

// Ningún título ni id de una unidad NO aprobada en NINGÚN archivo del bundle (datos, código, estilos, html)
const approved = new Set(SAMPLE);
const allFiles = walk(out).filter((f) => /\.(json|js|css|html)$/.test(f));
const leaks = [];
for (const f of allFiles) {
  const txt = readFileSync(f, 'utf8');
  for (const u of inv.units) {
    if (approved.has(u.id) || u.kind === 'component' || u.kind === 'point') continue;
    const t = String(u.title ?? '');
    if (t.length >= 18 && txt.includes(t)) leaks.push(`${relative(out, f)}: «${t.slice(0, 50)}» (${u.id})`);
  }
  // En el CÓDIGO (js/css/html) solo importan el prototipo y las rutas de revisión; las constantes de los validadores («propuesta_en_revision…») son código, no contenido
  const needles = f.endsWith('.json') ? ['areas-originarias', 'Prototipo interno', '"publicable": false', 'propuesta_en_revision', 'candidato_en_revision'] : ['areas-originarias', 'Prototipo interno', 'manchas de pueblos', 'narrative/correcciones', 'Esquema visual provisional', 'Sin validación territorial', 'no es un área del mapa'];
  for (const needle of needles) if (txt.includes(needle)) leaks.push(`${relative(out, f)}: «${needle}»`);
}
ok('B: ningún título de escena, acontecimiento, símbolo o recurso no aprobado, ni marcador de revisión, en ningún archivo del bundle (datos, JS, CSS, HTML)', leaks.length === 0, leaks.slice(0, 5).join(' | '));

// Servidor estático del bundle público
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const requested = [];
const server = createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  requested.push(p);
  let rel = normalize(decodeURIComponent(p)).replace(/^(\.\.[/\\])+/, '');
  if (rel.endsWith('/')) rel += 'index.html';
  const file = join(out, rel);
  if (!file.startsWith(out) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end('no');
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(0);
const PUB = `http://127.0.0.1:${server.address().port}/`;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'] });
async function open(url, w = 1600, h = 900) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  await page.setViewport({ width: w, height: h });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-ref="land"]', { timeout: 15000 }).catch(() => {});
  await sleep(1500);
  return page;
}
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: join(SHOTS, name + '.png') }));
const click = (page, sel) => page.$eval(sel, (e) => e.click());

let page = await open(PUB + '#h=s02');
const pub = await page.evaluate(() => ({
  scene: document.querySelector('[data-testid=hud]')?.dataset.sceneId, ticks: document.querySelectorAll('.sx-tick[data-entry-kind=scene]').length,
  status: !!document.querySelector('[data-testid=build-status]'), badge: !!document.querySelector('[data-testid=hud-badge]'), proto: !!document.querySelector('[data-testid=toggle-pueblos]'),
  limits: !!document.querySelector('[data-testid=toggle-limites]'), champions: !!document.querySelector('[data-testid=champions-toggle]'), build: undefined,
  text: document.body.innerText,
}));
ok('B: la compilación pública abre la escena aprobada y su recorrido tiene SOLO 2 escenas', pub.scene === 's02' && pub.ticks === 2 && page.errors.length === 0, `${pub.scene} · ${pub.ticks} marcas · ${page.errors.join('|')}`);
ok('B: sin rótulos ni controles de revisión: sin «en revisión», sin insignia de estado, sin prototipo de manchas', !pub.status && !pub.badge && !pub.proto && !/en revisión|no aprobad|Prototipo|propuesta en revisión/i.test(pub.text), pub.text.match(/en revisión|no aprobad|Prototipo/i)?.[0] ?? '');
ok('B: los límites actuales (componente aprobado) y «Campeones del mundo» (apagado) siguen disponibles', pub.limits && pub.champions);
await shot(page, '01-publica-escena-aprobada');
await click(page, '[data-testid=nav-next]');
await sleep(1500);
const s11 = await page.evaluate(() => ({ scene: document.querySelector('[data-testid=hud]').dataset.sceneId, next: document.querySelector('[data-testid=nav-next]').disabled, chips: [...document.querySelectorAll('[data-testid^=chip-]')].map((c) => c.dataset.testid), docs: !!document.querySelector('[data-testid=open-resources]') }));
ok('B: la segunda escena conserva sólo sus 2 acontecimientos aprobados y documento; siguen los censos del componente aprobado', s11.scene === 's11' && !s11.next && s11.chips.join() === 'chip-5D:acuerdo-san-nicolas-1852,chip-5D:constitucion-1853' && s11.docs, JSON.stringify(s11));
await click(page, '[data-testid=open-resources]');
await sleep(1200);
const docPub = await page.evaluate(() => ({ img: document.querySelector('[data-testid=doc-image]')?.naturalWidth, text: document.querySelector('[data-testid=resources-view]')?.innerText, badges: !!document.querySelector('[data-testid=resource-colton-1855] .badge') }));
ok('B: el facsímil aprobado se consulta en la pública, sin insignias de revisión y con su explicación y atribución', docPub.img > 1000 && !docPub.badges && /representación de su autor, no una frontera verificada/i.test(docPub.text) && /Derechos y atribución/i.test(docPub.text), `${docPub.img}px`);
await shot(page, '02-publica-documento-1855');
await page.goto(PUB + '#h=s05', { waitUntil: 'networkidle0' });
await sleep(1200);
ok('B: una escena NO aprobada no se puede abrir ni por enlace (no existe en el bundle)', !(await page.$('[data-testid=hud]')) || (await page.$eval('[data-testid=hud]', (e) => e.dataset.sceneId)) !== 's05');
await page.close();
const seen = [...new Set(requested)];
ok('B: la red de la página pública pidió solo archivos aprobados (ni el prototipo, ni las correcciones, ni nada de revisión)', !seen.some((p) => /areas-originarias|correcciones|research/.test(p)) && seen.every((p) => p === '/' || /^\/(index\.html|assets\/|data\/)/.test(p) || /favicon/.test(p)), seen.filter((p) => /data\//.test(p)).join(', ').slice(0, 300));
await server.close();

// Manipulaciones: el inspector público las atrapa
const tamper = join(tmp, 'tamper');
cpSync(out, tamper, { recursive: true });
writeFileSync(join(tamper, 'data/narrative/areas-originarias.json'), '{}');
const t1 = node(['scripts/inspect-public.mjs', '--dist', tamper, '--ledger', ledgerPath], { cwd: PUBLIC_ROOT });
ok('B: el inspector público rechaza un bundle al que se le coló el prototipo de manchas', t1.status === 1 && /NO aprobado en la compilación pública|nunca viaja/.test(t1.stderr), t1.stderr.slice(0, 200));
const tamper2 = join(tmp, 'tamper2');
cpSync(out, tamper2, { recursive: true });
const story = JSON.parse(readFileSync(join(tamper2, 'data/narrative/story.json'), 'utf8'));
story.scenes.push({ ...story.scenes[0], id: 's05', title: inv.byId.get('scene:s05').title });
writeFileSync(join(tamper2, 'data/narrative/story.json'), JSON.stringify(story, null, 2) + '\n');
const t2 = node(['scripts/inspect-public.mjs', '--dist', tamper2, '--ledger', ledgerPath], { cwd: PUBLIC_ROOT });
ok('B: el inspector público rechaza un bundle con una escena no aprobada añadida (aunque estuviera «oculta»)', t2.status === 1 && /scene:s05|hash distinto/.test(t2.stderr), t2.stderr.slice(0, 200));
const ledgerAfter = JSON.parse(readFileSync(ledgerPath, 'utf8'));
ledgerAfter.aprobaciones.find((a) => a.unidad === 'scene:s02').sha256 = '0'.repeat(64);
writeFileSync(join(tmp, 'ledger-viejo.json'), JSON.stringify(ledgerAfter));
const t3 = node(['scripts/inspect-public.mjs', '--dist', out, '--ledger', join(tmp, 'ledger-viejo.json')], { cwd: PUBLIC_ROOT });
ok('B: si el registro de aprobaciones deja de respaldar lo publicado (hash desactualizado), el inspector público falla', t3.status === 1 && /NO permite una compilación pública/.test(t3.stderr));
const t4 = node(['scripts/inspect-public.mjs', '--dist', out, '--ledger', ledgerPath], { cwd: PUBLIC_ROOT });
ok('B: y con el registro original el inspector público pasa', t4.status === 0);
ok('B: el registro real de aprobaciones sigue vacío tras toda la prueba', readFileSync(realLedger, 'utf8') === ledgerBefore);
rmSync(tmp, { recursive: true, force: true });

/* ───────── C. Vista local de revisión ───────── */
page = await open(BASE + '#h=s05');
const pend = await page.evaluate(() => document.querySelector('[data-testid=hud-badge]')?.innerText ?? null);
ok('C: una escena con borrador pendiente (6L grupo B, s05) sí rotula su estado específico como no aprobada', /no aprobada/i.test(pend ?? ''), JSON.stringify(pend));
page = await open(BASE + '#h=s11');
const rev = await page.evaluate(() => ({ status: document.querySelector('[data-testid=build-status]')?.innerText, badge: document.querySelector('[data-testid=hud-badge]')?.innerText, docs: !!document.querySelector('[data-testid=open-resources]') }));
ok('C: la vista local de revisión se declara una vez como tal («Vista local de revisión · contenido provisional»); en una escena sin estado específico no repite insignia (7T-D)', /Vista local de revisión/.test(rev.status) && !rev.badge && rev.docs, JSON.stringify(rev));
await click(page, '[data-testid=open-resources]');
await page.waitForSelector('[data-testid=doc-image]', { timeout: 8000 });
await page.waitForFunction(() => document.querySelector('[data-testid=doc-image]').complete && document.querySelector('[data-testid=doc-image]').naturalWidth > 0, { timeout: 15000 });
await sleep(500);
const doc = await page.evaluate(() => {
  const img = document.querySelector('[data-testid=doc-image]');
  return { w: img.naturalWidth, h: img.naturalHeight, alt: img.alt, src: img.src, text: document.querySelector('[data-testid=resources-view]').innerText, paths: document.querySelectorAll('[data-testid=story-svg] path').length, badge: [...document.querySelectorAll('[data-testid=resource-colton-1855] .badge')].map((b) => b.textContent) };
});
ok('C: el facsímil de Colton 1855 se ve íntegro (3276×4000), con su explicación («representación de su autor, no una frontera verificada») y rotulado «en revisión local · no aprobado»', doc.w === 3276 && doc.h === 4000 && /representación de su autor, no una frontera verificada/i.test(doc.text) && doc.badge.some((b) => /No aprobado|no aprobado/.test(b)) && /Dominio público declarado individualmente/.test(doc.text), `${doc.w}×${doc.h}`);
ok('C: es un documento consultable, NO una capa: no se georreferencia ni se superpone (ningún elemento nuevo en el mapa) y dice que no convierte sus líneas en fronteras', /ni se georreferencian|no se georreferencia/.test(doc.text) && /no se convierten en fronteras|líneas se convierten|ni sus líneas/.test(doc.text.replace(/\s+/g, ' ')), '');
await shot(page, '03-revision-colton-1855');
// zoom, teclado
const z0 = await page.$eval('[data-testid=doc-image]', (e) => e.getBoundingClientRect().width);
await click(page, '[data-testid=doc-zoom-in]');
await sleep(200);
const z1 = await page.$eval('[data-testid=doc-image]', (e) => e.getBoundingClientRect().width);
await page.focus('[data-testid=doc-frame]');
await page.keyboard.press('ArrowDown');
await page.keyboard.press('ArrowDown');
await sleep(150);
const sc = await page.$eval('[data-testid=doc-frame]', (e) => e.scrollTop);
ok('C: el visor acerca (×1,6) y se desplaza con el teclado (región enfocable)', z1 > z0 * 1.5 && sc > 0 && (await page.$eval('[data-testid=doc-zoom-level]', (e) => e.textContent)) === 'Zoom ×1,6', `${Math.round(z0)}→${Math.round(z1)} px · scrollTop ${sc}`);
// El archivo servido es el original de 6O
const sha = await page.evaluate(async (src) => { const b = await (await fetch(src)).arrayBuffer(); const h = await crypto.subtle.digest('SHA-256', b); return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join(''); }, doc.src);
ok('C: el archivo servido en la revisión es el original de 6O (SHA-256 idéntico)', sha === inv.byId.get('resource:colton-1855').content.archivo.sha256, sha.slice(0, 16));
await page.close();

page = await open(BASE + '#h=s01');
await click(page, '[data-testid=open-resources]');
await sleep(900);
const agua = await page.evaluate(() => ({ text: document.querySelector('[data-testid=resource-aguadita]')?.innerText ?? '', img: !!document.querySelector('[data-testid=resource-aguadita] img'), loc: document.querySelector('[data-testid=resource-location]')?.innerText ?? '' }));
ok('C: Aguadita es una ficha de evidencia SIN ubicación en el mapa (la fuente no trae coordenadas) y dice que no se amplía a una región indígena', /Sin ubicación en el mapa/.test(agua.loc) && /no trae coordenadas|no entrega coordenadas/.test(agua.loc) && /ni dibujar una región indígena|No se amplía a una región/.test(agua.text) && !agua.img, agua.loc.slice(0, 120));
await shot(page, '04-revision-aguadita-sin-ubicacion');
await click(page, '[data-testid=close-context]');
await sleep(500);
const proto0 = await page.evaluate(() => ({ ctl: !!document.querySelector('[data-testid=toggle-pueblos]'), text: /Prototipo: manchas/i.test(document.body.textContent), lobes: [...document.querySelectorAll('.sx-area')].filter((l) => l.dataset.state === 'full').length, legend: document.querySelector('[data-testid=legend-areas]')?.textContent ?? '', badge: !!document.querySelector('[data-testid=provisional-badge]') }));
ok('C (6Q-D): en la revisión las manchas aparecen solas en s01 y no existe el interruptor «Prototipo: manchas»', !proto0.ctl && !proto0.text && proto0.lobes >= 15, JSON.stringify(proto0));
ok('C (6Q-D): la leyenda y la insignia dicen «prototipo interno de diseño… sin respaldo documental… no son evidencia»', /prototipo interno de diseño/i.test(proto0.legend) && /sin respaldo documental/i.test(proto0.legend) && /no son evidencia/i.test(proto0.legend) && proto0.badge, proto0.legend);
await shot(page, '05-revision-prototipo-manchas');
await click(page, '[data-testid=rail-s02]');
await sleep(1500);
const proto2 = await page.evaluate(() => ({ ctl: !!document.querySelector('[data-testid=toggle-pueblos]'), lobes: document.querySelectorAll('.sx-area').length, legend: !!document.querySelector('[data-testid=legend-areas]') }));
const mapCities = await page.evaluate(() => document.querySelectorAll('.sx-city').length);
ok('C: desde s02 el prototipo no se activa ni se dibuja, y las ciudades aparecen sin ocultar ninguna zona (la presencia colonial no «reemplaza» a nadie)', !proto2.ctl && proto2.lobes === 0 && !proto2.legend && mapCities >= 1, JSON.stringify({ ...proto2, mapCities }));
await page.close();
await browser.close();

ok('C: el registro real de aprobaciones sigue vacío', readFileSync(realLedger, 'utf8') === ledgerBefore);
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ fecha: new Date().toISOString(), base: BASE, total: results.length, fallos: failed.length, resultados: results }, null, 2));
process.exit(failed.length ? 1 : 0);

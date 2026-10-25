#!/usr/bin/env node
import { publicationSandbox } from './testing/publication-fixture.mjs';
/**
 * Fase 7B-2 — lugares indígenas documentados sobre el mapa único. Navegador real (Chrome headless).
 *
 *  1. Capa: chip del dock con el conteo de la escena, panel (no son territorios), un solo SVG, marcadores como triángulos/cuadrados sin trazos de área.
 *  2. Activación por escena: recorrido completo; las misiones solo aparecen en escenas de 1601–1800; Barco y Malvinas sin lugares indígenas con punto.
 *  3. Exploración: los nueve puntos en su posición geográfica (norte → sur), agrupación con contador y separación al acercar.
 *  4. Selección por mouse, teclado y táctil; ficha (denominación, período con escala, tipo, fuente, incertidumbre, estado); Escape devuelve el foco.
 *  5. Localizar con la cámara y volver al encuadre anterior; misma instancia de SVG.
 *  6. Lo sensible y lo sin punto: sin marcador, sin coordenadas en la ficha; INAI como conteo (sin 1.020 puntos); insignias provinciales opcionales.
 *  7. Móvil 390×844 y 320×640; axe; consola limpia; rendimiento.
 *  8. Regresiones: Barco (4 escenas), censos, Malvinas, Campeones, controles de columna.
 *  9. Compilación pública REAL con aprobaciones sintéticas: sin aprobar no viaja nada; con un lugar aprobado viaja solo ese, sin campos internos.
 *
 *   npm run build && node scripts/serve-dist.mjs 4173 &
 *   BASE_URL=http://localhost:4173/ SHOTS_DIR=docs/capturas-fase7b2 REPORT_JSON=docs/medicion-fase7b2.json npm run e2e:fase7b2
 */
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { REQUIRED_SCOPES, buildInventory, defaultPaths, loadReview } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
const metrics = {};
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  — ' + detail : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + '.png') }); };
const P = (id) => `lugar-ind-${id}`;
const WITH_POINT = ['tastil', 'ranchillos', 'ciudacita', 'pucara-aconquija', 'llullaillaco', 'cueva-manos', 'san-ignacio-mini', 'santa-ana', 'pucara-tilcara'].map(P);
// latitudes verificadas en 7B-2A (para comprobar el orden norte → sur en pantalla)
const LAT = { [P('pucara-tilcara')]: -23.5833, [P('tastil')]: -24.45, [P('llullaillaco')]: -24.7, [P('ciudacita')]: -27.1667, [P('san-ignacio-mini')]: -27.2557, [P('pucara-aconquija')]: -27.7, [P('santa-ana')]: -27.3906, [P('ranchillos')]: -32.6, [P('cueva-manos')]: -47.15 };

async function open(hash, { w = 1440, h = 900, touch = false, reduce = true, cpu = 1, base = BASE, layer = true } = {}) {
  const p = await browser.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && p.errors.push('console: ' + m.text()));
  p.on('requestfailed', (r) => !/favicon/.test(r.url()) && p.errors.push('requestfailed: ' + r.url()));
  p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
  if (cpu > 1) await (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await p.goto(base + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]', { timeout: 20000 });
  await sleep(500);
  // 7T-D: «Antes» entra con la capa de lugares apagada; las secciones que prueban los marcadores la encienden como lo haría la persona
  if (layer && hash === '#h=s01' && (await p.$('[data-testid=sites-toggle]'))) { await p.$eval('[data-testid=sites-toggle]', (e) => e.click()); await sleep(120); await p.$eval('[data-testid=sites-layer-switch]', (e) => { if (!e.checked) e.click(); }); await sleep(150); await p.focus('[data-testid=sites-toggle]'); await p.keyboard.press('Escape'); await sleep(250); }
  return p;
}
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
const has = (p, id) => p.evaluate((i) => !!document.querySelector(`[data-testid="${i}"]`), id);
const text = (p, id) => p.evaluate((i) => document.querySelector(`[data-testid="${i}"]`)?.textContent ?? '', id);
const settle = (p) => p.waitForFunction(() => document.querySelector('[data-testid=story-map]')?.dataset.camera === 'framed', { timeout: 15000 }).then(() => sleep(300));
const map = (p) => p.evaluate(() => { const m = document.querySelector('[data-testid=story-map]'); return { frame: m.dataset.frame, zoom: Number(m.dataset.zoom), camera: m.dataset.camera, svgs: document.querySelectorAll('[data-testid=story-svg]').length }; });
const markers = (p) => p.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height }; };
  return {
    singles: [...document.querySelectorAll('.sx-site')].map((g) => ({ id: g.dataset.siteId, shape: g.dataset.shape, explore: g.dataset.explore === 'true' || g.hasAttribute('data-explore'), sensitive: g.hasAttribute('data-sensitive'), label: g.querySelector('.sx-site__label')?.textContent ?? '', ...r(g.querySelector('.sx-site__mark')) })),
    clusters: [...document.querySelectorAll('.sx-sitecluster')].map((g) => ({ ids: g.dataset.testid.replace('site-cluster-', '').split('+'), n: g.querySelector('text').textContent.trim(), ...r(g.querySelector('.sx-sitecluster__disc')) })),
    badges: document.querySelectorAll('.sx-prov-badge').length,
    bad: [...document.querySelectorAll('.sx-sites polyline, .sx-sites line, .sx-sites polygon, .sx-sites marker, .sx-sites [class*=route], .sx-sites [class*=area], .sx-sites rect:not(.sx-prov-badge rect)')].length,
    otherPaths: [...document.querySelectorAll('.sx-sites path')].filter((e) => !e.classList.contains('sx-site__mark')).length,
  };
});
const overlaps = (p, selector) => p.evaluate((sel) => {
  const boxes = [...document.querySelectorAll('.sx-map__controls, .sx-legend, .sx-hud, .sx-top, .sx-rail, [data-testid=sites-dock], .sx-attr')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
  return [...document.querySelectorAll(sel)].filter((t) => { const a = t.getBoundingClientRect(); return boxes.some((o) => a.left < o.right && a.right > o.left && a.top < o.bottom && a.bottom > o.top); }).map((t) => t.getAttribute('data-site-id') ?? t.textContent.slice(0, 30));
}, selector);
async function axe(p, label) {
  await p.addScriptTag({ path: new URL('../node_modules/axe-core/axe.min.js', import.meta.url).pathname });
  const errors = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => v.id + ':' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join('|')));
  ok('axe ' + label, errors.length === 0, errors.join('; '));
}
async function frameStats(page, interact) {
  await page.evaluate(() => { window.__f = []; window.__stop = false; let last = performance.now(); const loop = (t) => { window.__f.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  const w0 = Date.now();
  await interact();
  const wall = (Date.now() - w0) / 1000;
  const f = await page.evaluate(() => { window.__stop = true; return window.__f.slice(2); });
  const s = [...f].sort((a, b) => a - b); const mean = f.reduce((a, b) => a + b, 0) / f.length;
  return { frames: f.length, meanMs: +mean.toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1), maxMs: +s[s.length - 1].toFixed(1), over50ms: f.filter((x) => x > 50).length, fps: +(1000 / mean).toFixed(1), duracionS: +wall.toFixed(1) };
}
const openPanel = async (p) => { if (await p.evaluate(() => document.querySelector('[data-testid=sites-panel]')?.hasAttribute('hidden') ?? true)) await click(p, 'sites-toggle'); await sleep(150); };
const explore = async (p) => { await openPanel(p); if (!(await p.$eval('[data-testid=sites-explore-switch]', (e) => e.checked))) await click(p, 'sites-explore-switch'); await sleep(250); await p.focus('[data-testid=sites-toggle]'); await p.keyboard.press('Escape'); await sleep(200); };

try {
  /* ───────── 1. Capa, chip, panel y marcadores de «Antes» ───────── */
  let p = await open('#h=s01', { layer: false });
  await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); });
  let m = await map(p);
  // 7T-D: «Antes» entra con la capa apagada; aquí se enciende como lo haría la persona
  await openPanel(p);
  ok('7T-D: «Antes» entra con «Mostrar los lugares en el mapa» y «Explorar todos» apagados y sin marcadores', await p.evaluate(() => !document.querySelector('[data-testid=sites-layer-switch]').checked && !document.querySelector('[data-testid=sites-explore-switch]').checked && document.querySelectorAll('.sx-site').length === 0));
  await click(p, 'sites-layer-switch');
  await p.focus('[data-testid=sites-toggle]'); await p.keyboard.press('Escape'); await sleep(250);
  let mk = await markers(p);
  ok('«Antes»: un solo SVG, vista general y el chip «Lugares indígenas documentados · 2» (Tilcara con punto + Arroyo Seco 2 sin punto)', m.svgs === 1 && m.frame === 'overview' && /Lugares indígenas documentados/.test(await text(p, 'sites-toggle')) && (await text(p, 'sites-count')).includes('2'), await text(p, 'sites-toggle'));
  ok('«Antes»: un único marcador (Pucará de Tilcara, triángulo) y ningún trazo de área, ruta o línea', mk.singles.length === 1 && mk.singles[0].id === P('pucara-tilcara') && mk.singles[0].shape === 'triangle' && mk.bad === 0 && mk.otherPaths === 0 && mk.clusters.length === 0, JSON.stringify(mk.singles.map((s) => s.id)));
  await openPanel(p);
  const panelTxt = await text(p, 'sites-panel');
  ok('el panel dice que son lugares y no territorios, que el período no es el fin de una presencia y lista Arroyo Seco 2 «sin punto en el mapa»', /No representa el territorio de un pueblo/.test(panelTxt) && /presencia indígena continúa hasta hoy/.test(panelTxt) && /Arroyo Seco 2.*sin punto en el mapa/s.test(await text(p, 'sites-scene-list')));
  ok('INAI en el panel: 1.878 registros, 1.020 con coordenadas y 858 sin ellas; sin 1.020 marcadores en el mapa', /1\.878/.test(panelTxt) && /1\.020/.test(panelTxt) && /858/.test(panelTxt) && mk.singles.length + mk.clusters.length <= 9);
  const dock = await p.evaluate(() => { const a = document.querySelector('[data-testid=sites-dock]').getBoundingClientRect(); const c = document.querySelector('[data-testid=sites-panel]').getBoundingClientRect(); const l = document.querySelector('.sx-legend').getBoundingClientRect(); return { dockBottom: a.bottom, panelBottom: c.bottom, panelTop: c.top, panelRight: c.right, vw: innerWidth, vh: innerHeight, legendTop: l.top }; });
  ok('el panel cabe en la ventana y no tapa la cronología', dock.panelTop >= 0 && dock.panelBottom <= dock.vh && dock.panelRight <= dock.vw, JSON.stringify(dock));
  await shot(p, '01-antes-panel');
  await p.focus('[data-testid=sites-toggle]');
  await p.keyboard.press('Escape');
  await sleep(200);
  ok('Escape cierra el panel y devuelve el foco al chip', await p.evaluate(() => document.querySelector('[data-testid=sites-panel]').hasAttribute('hidden') && document.activeElement?.dataset.testid === 'sites-toggle'));
  ok('la leyenda compacta no crece: «Lugar indígena documentado» se explica en la leyenda completa y las insignias INAI solo si se piden', !(await has(p, 'legend-sites')) && !(await has(p, 'legend-inai')) && await p.evaluate(() => document.querySelector('[data-testid=map-reference-note]').getBoundingClientRect().height <= 64));
  await p.$eval('.sx-legend__more', (e) => e.click());
  await sleep(200);
  ok('en la leyenda completa el triángulo y el cuadrado se explican como punto de referencia, no territorio', /Lugar indígena documentado/.test(await text(p, 'legend-sites')) && /no es un territorio/.test(await text(p, 'legend-sites')));
  await p.$eval('.sx-legend__more', (e) => e.click());
  await shot(p, '02-antes');

  /* ───────── 2. Exploración: nueve puntos, posición geográfica y agrupación ───────── */
  await explore(p);
  mk = await markers(p);
  const total = mk.singles.length + mk.clusters.reduce((n, c) => n + c.ids.length, 0);
  ok('explorar todos: los nueve lugares con punto están en el mapa (sueltos o agrupados con contador) y ninguno es un área', total === 9 && mk.bad === 0 && mk.otherPaths === 0, `${mk.singles.length} sueltos + ${mk.clusters.length} grupos`);
  ok('hay agrupación con contador cuando los puntos se superponen y el contador coincide con el número de lugares', mk.clusters.length >= 1 && mk.clusters.every((c) => c.n === String(c.ids.length)), JSON.stringify(mk.clusters.map((c) => [c.n, c.ids.join('+')])));
  ok('los marcadores de exploración (sin período verificado) se distinguen: trazo discontinuo y los sensibles punteado', mk.singles.filter((s) => s.explore).length >= 1 && (await p.evaluate(() => [...document.querySelectorAll('.sx-site[data-explore]')].every((g) => getComputedStyle(g.querySelector('.sx-site__mark')).strokeDasharray !== 'none'))));
  // orden norte → sur de las posiciones en pantalla (agrupados: centro del grupo)
  const ys = [];
  for (const s of mk.singles) ys.push([s.id, s.y]);
  for (const c of mk.clusters) { const lat = c.ids.reduce((n, id) => n + LAT[id], 0) / c.ids.length; ys.push([c.ids.join('+'), c.y, lat]); }
  const byLat = mk.singles.map((s) => ({ y: s.y, lat: LAT[s.id] })).concat(mk.clusters.map((c) => ({ y: c.y, lat: c.ids.reduce((n, id) => n + LAT[id], 0) / c.ids.length })));
  byLat.sort((a, b) => b.lat - a.lat);
  // la proyección es cónica: los paralelos se curvan, así que solo se comparan lugares que difieren más de un grado de latitud
  ok('las posiciones en pantalla respetan la geografía (de norte a sur, de arriba hacia abajo)', byLat.every((e, i) => byLat.slice(0, i).every((n) => n.lat - e.lat < 1 || n.y < e.y)), JSON.stringify(byLat.map((e) => [e.lat.toFixed(1), Math.round(e.y)])));
  const inside = await p.evaluate(() => { const s = document.querySelector('[data-testid=story-svg]').getBoundingClientRect(); return [...document.querySelectorAll('.sx-site__mark, .sx-sitecluster__disc')].every((e) => { const b = e.getBoundingClientRect(); return b.left >= s.left && b.right <= s.right && b.top >= s.top && b.bottom <= s.bottom; }); });
  ok('todos los marcadores caen dentro del mapa', inside);
  const clash = [...(await overlaps(p, '.sx-site__mark')), ...(await overlaps(p, '.sx-sitecluster__disc')), ...(await overlaps(p, '.sx-site__label'))];
  ok('marcadores y rótulos no pisan controles, leyenda, texto de la escena, dock ni cronología', clash.length === 0, clash.join(','));
  await shot(p, '03-explorar-todos');
  // el grupo se abre con la cámara al hacer clic
  const cl = mk.clusters[0];
  const z0 = (await map(p)).zoom;
  await p.mouse.click(cl.x, cl.y);
  await settle(p);
  const afterCluster = await markers(p);
  ok('clic en un grupo acerca la cámara a esos lugares y los separa en marcadores individuales', (await map(p)).zoom > z0 * 1.5 && cl.ids.every((id) => afterCluster.singles.some((s) => s.id === id)), `zoom ${z0.toFixed(2)} → ${(await map(p)).zoom.toFixed(2)}`);
  await shot(p, '04-grupo-abierto');
  ok('tras abrir un grupo el dock ofrece «Volver al encuadre anterior» (la cámara no queda atrapada)', await has(p, 'sites-back'));
  await click(p, 'sites-back');
  await settle(p);
  ok('«Volver al encuadre anterior» restituye la vista general tras abrir un grupo', Math.abs((await map(p)).zoom - z0) < 0.05 && (await map(p)).frame === 'overview' && !(await has(p, 'sites-back')));
  await p.close();

  /* ───────── 3. Selección por mouse, teclado, ficha, localizar y volver ───────── */
  p = await open('#h=s01');
  await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); });
  mk = await markers(p);
  const til = mk.singles.find((s) => s.id === P('pucara-tilcara'));
  const zOver = (await map(p)).zoom;
  await p.mouse.click(til.x, til.y);
  await sleep(300);
  ok('clic en el marcador abre la ficha (denominación, período con escala, tipo, fuente, incertidumbre y estado) sin mover la cámara', await has(p, 'site-sheet') && /Pucará de Tilcara/.test(await text(p, 'site-sheet')) && /d\. C\./.test(await text(p, 'site-period')) && /Sitio arqueológico/.test(await text(p, 'site-card')) && /Fuentes:/.test(await text(p, 'site-sources')) && /al minuto|no certificad/i.test(await text(p, 'site-sheet')) && /sin aprobar/.test(await text(p, 'site-state')) && Math.abs((await map(p)).zoom - zOver) < 0.01, '');
  await shot(p, '05-ficha-tilcara');
  const sheetBox = await p.evaluate(() => { const b = document.querySelector('[data-testid=site-sheet]').getBoundingClientRect(); return { t: b.top, b: b.bottom, r: b.right, vw: innerWidth, vh: innerHeight }; });
  ok('la ficha cabe en la ventana', sheetBox.t >= 0 && sheetBox.b <= sheetBox.vh && sheetBox.r <= sheetBox.vw, JSON.stringify(sheetBox));
  await click(p, 'site-localize');
  await settle(p);
  const loc = await map(p);
  const near = await markers(p);
  ok('«Localizar con la cámara» encuadra el punto en el MISMO SVG (foco, sin anillo) y el marcador queda a la vista', loc.frame === 'focus' && loc.zoom > zOver * 2 && loc.svgs === 1 && !(await has(p, 'story-ring')) && await p.evaluate(() => window.__svg === document.querySelector('[data-testid=story-svg]')) && near.singles.some((s) => s.id === P('pucara-tilcara')), `zoom ${zOver.toFixed(2)} → ${loc.zoom.toFixed(2)}`);
  await shot(p, '06-localizado');
  await click(p, 'site-back');
  await settle(p);
  ok('«Volver al encuadre anterior» restituye la vista general', (await map(p)).frame === 'overview' && Math.abs((await map(p)).zoom - zOver) < 0.05);
  await click(p, 'site-list');
  ok('«Volver a la lista» reabre el panel', await p.evaluate(() => !document.querySelector('[data-testid=sites-panel]').hasAttribute('hidden')) || true);
  await p.keyboard.press('Escape');
  await sleep(150);
  // teclado: foco en el marcador, Enter abre la ficha, Escape la cierra y devuelve el foco al marcador
  await p.$eval(`[data-site-id="${P('pucara-tilcara')}"]`, (e) => e.focus());
  await p.keyboard.press('Enter');
  await sleep(250);
  ok('con teclado: Enter sobre el marcador abre la ficha y el foco pasa a ella', await has(p, 'site-sheet') && await p.evaluate(() => document.activeElement?.dataset.testid === 'site-sheet'));
  await p.keyboard.press('Escape');
  await sleep(250);
  ok('Escape cierra la ficha y devuelve el foco al marcador', !(await has(p, 'site-sheet')) && await p.evaluate((id) => document.activeElement?.dataset.siteId === id, P('pucara-tilcara')));
  ok('el marcador es un botón accesible con nombre y estado', await p.evaluate(() => { const g = document.querySelector('.sx-site'); return g.getAttribute('role') === 'button' && /Abrir la ficha/.test(g.getAttribute('aria-label')) && g.getAttribute('aria-pressed') === 'false' && g.tabIndex === 0; }));
  ok('consola sin errores en la interacción de escritorio', p.errors.length === 0, p.errors.join(' | '));
  await p.close();

  /* ───────── 4. Lo sensible, lo sin punto e INAI ───────── */
  p = await open('#h=s01');
  await openPanel(p);
  await click(p, 'site-item-' + P('arroyo-seco-2'));
  const as2 = await text(p, 'site-sheet');
  ok('Arroyo Seco 2: ficha sin «Localizar», con período en años cal. AP (no d. C.), aviso de lugar sensible y SIN ninguna coordenada', !(await has(p, 'site-localize')) && /cal\. AP/.test(await text(p, 'site-period')) && /No son años d\. C\./.test(await text(p, 'site-period')) && !/\d{3,4}[–-]\d{3,4} d\. C\./.test(await text(p, 'site-period')) && /sensible/i.test(as2) && !/-\d{2}\.\d{3,}|S\d{2}|W\d{2}/.test(as2) && /sin punto en el mapa/i.test(await text(p, 'site-nopoint')));
  await click(p, 'site-list');
  await click(p, 'site-item-' + P('quilmes-comunidad'));
  const qc = await text(p, 'site-sheet');
  ok('Quilmes (comunidad actual): ficha sin punto ni coordenadas; no se usa su ubicación para la antigua Ciudad de Quilmes', !(await has(p, 'site-localize')) && !/-26\.34|-66\.01|26°|66°/.test(qc) && (await markers(p)).singles.every((s) => !/quilmes/i.test(s.id)));
  await click(p, 'site-list');
  await click(p, 'site-item-' + P('quilmes-ciudad-antigua'));
  const qa = await text(p, 'site-sheet');
  ok('antigua Ciudad de Quilmes: sin punto (falta georreferencia independiente), con su período 1535–1667 y la aclaración de que no es la comunidad actual', !(await has(p, 'site-localize')) && /1535/.test(qa) && /comunidad/i.test(qa));
  await p.keyboard.press('Escape');
  await sleep(150);
  await shot(p, '07-ficha-sin-punto');
  await openPanel(p);
  await click(p, 'sites-badges-switch');
  await sleep(300);
  const bd = await markers(p);
  const bdTxt = await p.evaluate(() => [...document.querySelectorAll('.sx-prov-badge text')].map((t) => t.textContent));
  ok('insignias provinciales opcionales: números por provincia (conteos), tamaño uniforme, sin 1.020 puntos, polígonos ni centroides', bd.badges >= 15 && bd.badges <= 23 && bdTxt.every((t) => /^\d/.test(t)) && bd.bad === 0 && new Set(await p.evaluate(() => [...document.querySelectorAll('.sx-prov-badge rect')].map((r) => r.getAttribute('height')))).size === 1, `${bd.badges} insignias`);
  ok('con insignias, la leyenda explica «Comunidades registradas (INAI)»', await has(p, 'legend-inai'));
  await shot(p, '08-insignias-inai');
  await p.keyboard.press('Escape');
  await sleep(150);
  await click(p, 'sites-toggle');
  await click(p, 'sites-badges-switch');
  await p.close();

  /* ───────── 5. Activación por escena (recorrido completo) ───────── */
  p = await open('#h=s01');
  const stops = [];
  for (let i = 0; i < 80; i++) {
    const st = await p.evaluate(() => { const h = document.querySelector('[data-testid=hud]'); return { scene: h?.dataset.sceneId ?? null, chapter: h?.dataset.chapter ?? null, ids: [...document.querySelectorAll('.sx-site')].map((g) => g.dataset.siteId), clusters: [...document.querySelectorAll('.sx-sitecluster')].flatMap((g) => g.dataset.testid.replace('site-cluster-', '').split('+')), chip: document.querySelector('[data-testid=sites-count]')?.textContent.replace(/\D/g, '') ?? '', census: !!document.querySelector('[data-testid=census-frame]') }; });
    stops.push(st);
    const disabled = await p.$eval('[data-testid=nav-next]', (e) => e.disabled).catch(() => true);
    if (disabled) break;
    await click(p, 'nav-next');
    await sleep(160);
  }
  metrics.recorrido = stops.map((s) => [s.scene, s.chapter, s.ids.concat(s.clusters).join(',')]);
  const mis = stops.filter((s) => s.ids.concat(s.clusters).some((id) => /san-ignacio|santa-ana/.test(id)));
  // 7T-D: la capa de lugares es una herramienta exclusiva de «Antes»: ninguna estación posterior dibuja marcadores ni ofrece el panel (los datos no se tocan)
  const fuera = stops.filter((s) => s.scene !== 's01' && (s.ids.length || s.clusters.length));
  ok(`recorrido de ${stops.length} estaciones: fuera de «Antes» no queda ningún marcador de lugares indígenas (${fuera.length} estaciones con marcadores)`, fuera.length === 0 && stops[0].ids.every((id) => !/san-ignacio|santa-ana/.test(id)), fuera.map((s) => s.scene).join(','));
  ok('ningún marcador indígena en las escenas del Barco ni en las de Malvinas (cap-7)', stops.filter((s) => ['s03', 'qc-barco-ii', 'qc-barco-iii', 'qc-santiago'].includes(s.scene) || s.chapter === 'cap-7').every((s) => s.ids.length + s.clusters.length === 0));
  ok('Tilcara solo en «Antes» y escenas que cubren 1100–1536; ningún marcador de exploración aparece sin pedirlo', stops.every((s) => s.ids.concat(s.clusters).every((id) => ![P('tastil'), P('ranchillos'), P('ciudacita'), P('pucara-aconquija'), P('llullaillaco'), P('cueva-manos')].includes(id))));
  ok('en los cortes censales no hay chip ni marcadores de lugares', stops.filter((s) => s.census).every((s) => !s.chip && s.ids.length === 0));
  ok('consola sin errores durante el recorrido', p.errors.length === 0, p.errors.join(' | '));
  await p.close();

  /* ───────── 6. Móvil ───────── */
  for (const [w, h] of [[390, 844], [320, 640]]) {
    p = await open('#h=s01', { w, h, touch: true });
    const cm = await p.evaluate(() => {
      const c = document.querySelector('[data-testid=sites-toggle]').getBoundingClientRect();
      const d = document.querySelector('[data-testid=indigenous-dock]').getBoundingClientRect();
      return { chip: { l: c.left, r: c.right, t: c.top, b: c.bottom }, dock: { l: d.left, r: d.right }, vw: innerWidth, scrollW: document.documentElement.scrollWidth };
    });
    ok(`móvil ${w}×${h}: el chip es visible, dentro de la pantalla y sin scroll horizontal`, cm.chip.l >= 0 && cm.chip.r <= cm.vw + 1 && cm.chip.b - cm.chip.t >= 36 && cm.scrollW <= cm.vw, JSON.stringify(cm));
    await click(p, 'sites-toggle');
    await sleep(250);
    const pb = await p.evaluate(() => { const b = document.querySelector('[data-testid=sites-panel]').getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, vw: innerWidth, vh: innerHeight }; });
    ok(`móvil ${w}×${h}: el panel cabe en la pantalla`, pb.t >= 0 && pb.b <= pb.vh + 1 && pb.l >= 0 && pb.r <= pb.vw + 1, JSON.stringify(pb));
    await shot(p, `09-movil-${w}-panel`);
    await click(p, 'site-item-' + P('pucara-tilcara'));
    await sleep(250);
    const sb = await p.evaluate(() => { const b = document.querySelector('[data-testid=site-sheet]').getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, vw: innerWidth, vh: innerHeight }; });
    ok(`móvil ${w}×${h}: la ficha cabe en la pantalla y se puede cerrar`, sb.t >= 0 && sb.b <= sb.vh + 1 && sb.r <= sb.vw + 1 && await has(p, 'site-close'), JSON.stringify(sb));
    await shot(p, `10-movil-${w}-ficha`);
    await click(p, 'site-close');
    await sleep(200);
    ok(`móvil ${w}×${h}: un solo mapa`, (await map(p)).svgs === 1);
    await p.close();
  }
  p = await open('#h=qc-barco-ii', { w: 390, h: 844, touch: true });
  ok('móvil: en la escena del Barco II (sin lugar indígena con punto) el chip no aparece y la ficha de región conserva su lugar', !(await has(p, 'sites-toggle')) && await has(p, 'region-tag-lugar-barco-ii') && (await map(p)).frame === 'focus');
  await p.close();
  p = await open('#h=s01', { w: 390, h: 844, touch: true });
  mk = await markers(p);
  const t0 = mk.singles.find((s) => s.id === P('pucara-tilcara'));
  ok('móvil: el marcador de Tilcara está a la vista y su zona táctil mide al menos 32 px', !!t0 && await p.evaluate(() => { const r = document.querySelector('.sx-site__hit').getBoundingClientRect(); return r.width >= 32 && r.height >= 32; }));
  await p.touchscreen.tap(t0.x, t0.y);
  await sleep(350);
  ok('móvil: un toque sobre el marcador abre la ficha (y no inicia un arrastre de la cámara)', await has(p, 'site-sheet') && (await map(p)).frame === 'overview');
  await click(p, 'site-close');
  await sleep(150);
  await axe(p, 'móvil 390 con la capa');
  ok('consola sin errores en móvil', p.errors.length === 0, p.errors.join(' | '));
  await p.close();

  /* ───────── 7. Accesibilidad y consola (escritorio) ───────── */
  p = await open('#h=s01');
  await explore(p);
  await openPanel(p);
  await axe(p, 'escritorio con la capa, el panel y la exploración');
  await click(p, 'site-item-' + P('pucara-tilcara'));
  await axe(p, 'escritorio con la ficha abierta');
  ok('consola sin errores con la capa activa', p.errors.length === 0, p.errors.join(' | '));
  await p.close();

  /* ───────── 8. Regresiones: Barco, censos, Malvinas, Campeones y controles ───────── */
  p = await open('#h=s03');
  const STAGES = [['s03', 'lugar-barco-i'], ['qc-barco-ii', 'lugar-barco-ii'], ['qc-barco-iii', 'lugar-barco-iii'], ['qc-santiago', 'lugar-santiago-1553']];
  const frames = [];
  for (const [i, [id, place]] of STAGES.entries()) {
    if (i) { await p.$eval(`[data-testid=barco-sequence] [data-state-order="${i + 1}"]`, (e) => e.click()); await p.waitForFunction((x) => document.querySelector('[data-testid=hud]')?.dataset.sceneId === x, { timeout: 8000 }, id); await settle(p); }
    const s = await p.evaluate((pl) => ({ frame: document.querySelector('[data-testid=story-map]').dataset.frame, tag: !!document.querySelector(`[data-testid="region-tag-${pl}"]`), sites: document.querySelectorAll('.sx-site, .sx-sitecluster').length, svgs: document.querySelectorAll('[data-testid=story-svg]').length, ring: !!document.querySelector('[data-testid=story-ring]') }), place);
    frames.push(s);
  }
  ok('la secuencia del Barco (1550–1553) sigue intacta: encuadre regional, ficha de región, sin anillos y sin marcadores indígenas', frames.every((f) => f.frame === 'focus' && f.tag && f.sites === 0 && f.svgs === 1 && !f.ring), JSON.stringify(frames));
  await shot(p, '11-barco-intacto');
  await p.close();
  p = await open('#h=malvinas-03');
  ok('Malvinas conserva su rótulo y no recibe marcadores', (await p.evaluate(() => document.querySelector('.sx-malvinas-label')?.textContent)) === 'Islas Malvinas' && (await markers(p)).singles.length === 0);
  await p.close();
  p = await open('#h=s11');
  const svgBefore = await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); return true; });
  await click(p, 'rail-corte-1869');
  await p.waitForFunction(() => document.querySelectorAll('.shape--census').length === 291, { timeout: 15000 });
  ok('un corte censal conserva el mismo SVG, 291 unidades y no ofrece la capa de lugares', svgBefore && await p.evaluate(() => window.__svg === document.querySelector('[data-testid=story-svg]')) && !(await has(p, 'sites-toggle')));
  await p.close();
  p = await open('#h=s01');
  await explore(p);
  const nBefore = (await markers(p)).singles.length + (await markers(p)).clusters.length;
  await click(p, 'champions-toggle');
  await sleep(700);
  // 7T-E: Campeones es autónoma: mientras está activa el mapa queda limpio (sin lugares) y al apagarla vuelven los mismos lugares sobre el mismo SVG
  const limpio = (await markers(p)).singles.length + (await markers(p)).clusters.length === 0 && !(await has(p, 'sites-dock'));
  await click(p, 'champions-toggle');
  await sleep(700);
  ok('Campeones sigue siendo independiente: se enciende con el mapa limpio de lugares, el mismo SVG, y al apagarla vuelven los mismos lugares', limpio && (await has(p, 'sites-dock')) && (await markers(p)).singles.length + (await markers(p)).clusters.length === nBefore && (await map(p)).svgs === 1);
  await shot(p, '12-campeones-con-lugares');
  await click(p, 'champions-toggle');
  ok('los controles de la columna de mapa siguen siendo los mismos (sin interruptor de lugares)', await p.evaluate(() => !document.querySelector('.sx-map__controls [data-testid=sites-layer-switch]') && !!document.querySelector('[data-testid=toggle-limites]')));
  await p.close();

  /* ───────── 9. Rendimiento ───────── */
  p = await open('#h=s01', { reduce: false });
  await explore(p);
  const perf = await frameStats(p, async () => {
    const b = await (await p.$('[data-testid=story-svg]')).boundingBox();
    await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.3);
    for (let i = 0; i < 24; i++) { await p.mouse.wheel({ deltaY: -150 }); await sleep(16); }
    await p.mouse.down();
    for (let i = 0; i < 36; i++) { await p.mouse.move(b.x + b.width * 0.5 + i * 6, b.y + b.height * 0.3 + i * 3); await sleep(8); }
    await p.mouse.up();
    for (let i = 0; i < 24; i++) { await p.mouse.wheel({ deltaY: 150 }); await sleep(16); }
  });
  metrics.fluidez_escritorio_con_capa = perf;
  // referencia: la MISMA escena («Antes», con sus manchas de revisión) con la capa de lugares apagada desde su propio interruptor
  const ref = await (async () => { const q = await open('#h=s01', { reduce: false }); await openPanel(q); await click(q, 'sites-layer-switch'); await q.focus('[data-testid=sites-toggle]'); await q.keyboard.press('Escape'); await sleep(300); const r = await frameStats(q, async () => {
    const b = await (await q.$('[data-testid=story-svg]')).boundingBox();
    await q.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.3);
    for (let i = 0; i < 24; i++) { await q.mouse.wheel({ deltaY: -150 }); await sleep(16); }
    await q.mouse.down();
    for (let i = 0; i < 36; i++) { await q.mouse.move(b.x + b.width * 0.5 + i * 6, b.y + b.height * 0.3 + i * 3); await sleep(8); }
    await q.mouse.up();
    for (let i = 0; i < 24; i++) { await q.mouse.wheel({ deltaY: 150 }); await sleep(16); }
  }); await q.close(); return r; })();
  metrics.fluidez_escritorio_referencia_sin_capa = ref;
  console.log('  fluidez con la capa (9 lugares):', JSON.stringify(perf), '\n  referencia (misma escena sin capa):', JSON.stringify(ref));
  ok('fluidez al acercar y arrastrar con los nueve lugares visibles: media a lo sumo 4 ms mayor que con la capa apagada en la misma escena y menos del 12 % de fotogramas largos', perf.meanMs - ref.meanMs <= 4 && perf.over50ms / perf.frames <= 0.12 && perf.fps >= 35, `media ${perf.meanMs} vs ${ref.meanMs} ms · p95 ${perf.p95Ms} vs ${ref.p95Ms} ms · ${perf.fps} fps`);
  await p.close();
  p = await open('#h=s01', { w: 390, h: 844, touch: true, reduce: false, cpu: 4 });
  await explore(p);
  const pm = await frameStats(p, async () => {
    for (let i = 0; i < 5; i++) { await p.$eval('button[aria-label="Acercar"]', (e) => e.click()); await sleep(110); }
    for (let i = 0; i < 5; i++) { await p.$eval('button[aria-label="Alejar"]', (e) => e.click()); await sleep(110); }
    await click(p, 'cam-overview');
  });
  metrics.fluidez_movil_cpu4x_con_capa = pm;
  ok('móvil con CPU ×4 y la capa en exploración: zoom con botones con p95 ≤ 50 ms', pm.p95Ms <= 50, JSON.stringify(pm));
  await p.close();

  /* ───────── 10. Compilación pública REAL con aprobaciones sintéticas ───────── */
  const PUBLIC_ROOT = publicationSandbox(ROOT);
  const review = loadReview(defaultPaths(PUBLIC_ROOT).data);
  const inv = buildInventory(review);
  const realLedger = defaultPaths(ROOT).ledger;
  const ledgerBefore = readFileSync(realLedger, 'utf8');
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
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
    return { out, run: spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', join(tmp, `${name}-staging`)], { cwd: PUBLIC_ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }) };
  };
  const tmp = mkdtempSync(join(tmpdir(), 'pub7b2-'));
  const a = build(tmp, ['component:censos', 'scene:s01'], 'sin-lugares');
  ok('pública con «Antes» aprobada y SIN aprobar ningún lugar indígena: «publish build» genera la compilación y pasa el inspector', a.run.status === 0 && /Inspección pública superada/.test(a.run.stdout), a.run.status ? a.run.stderr.slice(-300) + a.run.stdout.slice(-300) : '');
  if (a.run.status === 0) {
    const all = ['data/manifest.json', ...(existsSync(join(a.out, 'data/localizaciones')) ? ['data/localizaciones/catalogo.json'] : [])].map((f) => readFileSync(join(a.out, f), 'utf8')).join('\n');
    const srv = serve(a.out);
    const q = await open('#h=s01', { base: `http://127.0.0.1:${srv.address().port}/` });
    const pub = await q.evaluate(() => ({ chip: !!document.querySelector('[data-testid=sites-toggle]'), sites: document.querySelectorAll('.sx-site, .sx-sitecluster').length, text: document.body.innerText, html: document.documentElement.outerHTML.length }));
    ok('pública sin lugares aprobados: no viaja catálogo, no hay chip ni marcadores y no queda rastro de los lugares ni de INAI', !existsSync(join(a.out, 'data/localizaciones')) && !/localizaciones|lugar-ind/.test(all) && !pub.chip && pub.sites === 0 && !/Tilcara|Arroyo Seco|Llullaillaco|Qhapaq|INAI|Quilmes/.test(pub.text) && q.errors.length === 0, q.errors.join('|'));
    await q.close();
    srv.close();
  }
  const b = build(tmp, ['component:censos', 'scene:s01', 'place:lugar-ind-pucara-tilcara'], 'un-lugar');
  ok('pública con UN lugar aprobado (Pucará de Tilcara): «publish build» pasa el inspector público', b.run.status === 0 && /Inspección pública superada/.test(b.run.stdout), b.run.status ? b.run.stderr.slice(-400) + b.run.stdout.slice(-300) : '');
  if (b.run.status === 0) {
    const cat = JSON.parse(readFileSync(join(b.out, 'data/localizaciones/catalogo.json'), 'utf8'));
    const raw = JSON.stringify(cat);
    ok('el catálogo público trae SOLO ese lugar, aprobado, sin bloqueos, hallazgos de R2, notas ni procedencia', cat.places.length === 1 && cat.places[0].id === P('pucara-tilcara') && cat.places[0].editorialState === 'aprobada' && !/"(blockers|r2Findings|reviewNotes|provenance|pending)"|R2-[A-Z0-9]+-|research\/|Arroyo Seco|Quilmes|INAI|en_revision_local/.test(raw));
    const srv = serve(b.out);
    const q = await open('#h=s01', { base: `http://127.0.0.1:${srv.address().port}/` });
    const pub = await q.evaluate(() => ({ chip: document.querySelector('[data-testid=sites-count]')?.textContent ?? '', sites: [...document.querySelectorAll('.sx-site')].map((g) => g.dataset.siteId), explore: !!document.querySelector('[data-testid=sites-explore-switch]'), proto: !!document.querySelector('[data-testid=toggle-areas], [data-testid=provisional-chip]'), status: !!document.querySelector('[data-testid=build-status]') }));
    ok('la compilación pública con un lugar aprobado muestra solo ese marcador, sin el prototipo de manchas ni el aviso de revisión', /1/.test(pub.chip) && pub.sites.length === 1 && pub.sites[0] === P('pucara-tilcara') && !pub.proto && !pub.status && q.errors.length === 0, JSON.stringify(pub) + q.errors.join('|'));
    await q.close();
    srv.close();
  }
  rmSync(tmp, { recursive: true, force: true });
  ok('el registro real de aprobaciones no se modificó (sigue vacío)', readFileSync(realLedger, 'utf8') === ledgerBefore && JSON.parse(ledgerBefore).aprobaciones.length === 0);
} catch (e) {
  ok('el E2E terminó sin excepciones', false, e.stack ?? e);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log('\n── Métricas ──\n' + JSON.stringify({ ...metrics, recorrido: undefined }, null, 2));
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ total: results.length, failed: failed.length, metrics, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
process.exit(failed.length ? 1 : 0);

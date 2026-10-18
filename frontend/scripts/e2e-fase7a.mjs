#!/usr/bin/env node
import { publicationSandbox } from './testing/publication-fixture.mjs';
/**
 * Fase 7A — base geográfica continua. Navegador real (Chrome headless).
 *
 *  1. Las 54 escenas sin censo: la base física está dibujada y visible en pantalla (cobertura medida punto por punto), siempre en el MISMO SVG.
 *  2. Sin límites políticos por error; rótulos físicos sin choques con marcadores, rótulos ni controles.
 *  3. Censos: las capas siguen sobre la base; el mismo nodo SVG sobrevive historia → censo → historia.
 *  4. Prioridad visual: la base no capta el puntero (manchas, marcadores y cámara siguen respondiendo).
 *  5. Malvinas y Campeones sin regresiones.
 *  6. Rendimiento: fluidez al acercar y desplazar CON y SIN base (escritorio y móvil con CPU ×4), carga, memoria, consola limpia.
 *  7. Móvil (390×844 y 320×640), movimiento reducido.
 *  8. Compilación pública REAL con aprobaciones sintéticas (carpeta temporal): sin aprobar el componente no viaja la base; aprobado, sí.
 *
 *   npm run build && node scripts/serve-dist.mjs 4173 &
 *   BASE_URL=http://localhost:4173/ SHOTS_DIR=docs/capturas-fase7a REPORT_JSON=docs/medicion-fase7a.json npm run e2e:fase7a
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
const BASE_FILE = 'data/geo/base/base-fisica-sudamerica.json';
const results = [];
const metrics = {};
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  — ' + detail : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + '.png') }); };

async function open(hash, { w = 1440, h = 900, touch = false, reduce = true, noBase = false, cpu = 1, base = BASE } = {}) {
  const p = await browser.newPage();
  p.errors = [];
  p.requests = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && p.errors.push('console: ' + m.text()));
  p.on('requestfailed', (r) => !/favicon/.test(r.url()) && !(noBase && r.url().includes('geo/base/')) && p.errors.push('requestfailed: ' + r.url()));
  p.on('response', (r) => { p.requests.push(r.url()); if (r.status() >= 400 && !/favicon/.test(r.url()) && !(noBase && r.url().includes('geo/base/'))) p.errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
  if (noBase) {
    await p.setRequestInterception(true);
    p.on('request', (r) => (r.url().includes('geo/base/') ? r.abort() : r.continue()));
  }
  if (cpu > 1) await (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const t0 = Date.now();
  await p.goto(base + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]', { timeout: 20000 });
  p.loadMs = Date.now() - t0;
  await sleep(450);
  return p;
}
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
const go = async (p, id) => { await click(p, 'rail-' + id); await p.waitForFunction((i) => i.startsWith('corte-') ? document.querySelector('[data-testid=story]')?.dataset.period === i : document.querySelector('[data-testid=hud]')?.dataset.sceneId === i, { timeout: 8000 }, id); await sleep(220); };
const state = (p) => p.evaluate(() => {
  const m = document.querySelector('[data-testid=story-map]');
  const land = document.querySelector('[data-base=tierra]');
  return { geobase: m?.dataset.geobase, frame: m?.dataset.frame, zoom: Number(m?.dataset.zoom), svgs: document.querySelectorAll('[data-testid=story-svg]').length, landLen: land?.getAttribute('d')?.length ?? 0, prov: document.querySelectorAll('.sx-prov').length, baseProv: document.querySelectorAll('.sx-base .sx-prov').length };
});
/** Fracción del SVG cubierta por la base de tierra y por el contorno actual (punto por punto con isPointInFill). */
const coverage = (p) => p.evaluate(() => {
  const svg = document.querySelector('[data-testid=story-svg]');
  const r = svg.getBoundingClientRect();
  const inv = (el) => el.getScreenCTM().inverse();
  const base = [...svg.querySelectorAll('[data-base=tierra]')].map((e) => [e, inv(e)]);
  const ref = [...svg.querySelectorAll('[data-ref=land], [data-ref=island]')].map((e) => [e, inv(e)]);
  const test = (list, x, y) => list.some(([e, m]) => e.isPointInFill(new DOMPoint(x, y).matrixTransform(m)));
  let n = 0, b = 0, f = 0, u = 0;
  for (let i = 0; i < 28; i++) for (let j = 0; j < 16; j++) {
    const x = r.left + ((i + 0.5) * r.width) / 28, y = r.top + ((j + 0.5) * r.height) / 16;
    const hb = test(base, x, y), hr = test(ref, x, y);
    n++; if (hb) b++; if (hr) f++; if (hb || hr) u++;
  }
  return { base: +(b / n).toFixed(3), ref: +(f / n).toFixed(3), union: +(u / n).toFixed(3) };
});
const overlap = (a, b, m = 0) => a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;
const labelClashes = (p) => p.evaluate(() => {
  const rect = (e) => e.getBoundingClientRect();
  const labels = [...document.querySelectorAll('[data-testid=story-geobase-labels] text')];
  const others = [...document.querySelectorAll('.sx-city, .sx-city text, [data-testid=story-ring], .sx-map__controls, .sx-legend, .sx-hud, .sx-top, .sx-rail, [data-testid=indigenous-dock], .sx-top__malvinas')].map(rect).filter((r) => r.width > 0);
  return labels.filter((l) => others.some((o) => { const a = rect(l); return a.left < o.right && a.right > o.left && a.top < o.bottom && a.bottom > o.top; })).map((l) => l.textContent);
});
/** Fotogramas durante una interacción: promedio, p95 y fotogramas largos. */
async function frameStats(page, interact) {
  await page.evaluate(() => { window.__f = []; window.__stop = false; let last = performance.now(); const loop = (t) => { window.__f.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  const m0 = await page.metrics(); const w0 = Date.now();
  await interact();
  const m1 = await page.metrics(); const wall = (Date.now() - w0) / 1000;
  const f = await page.evaluate(() => { window.__stop = true; return window.__f.slice(2); });
  const s = [...f].sort((a, b) => a - b); const mean = f.reduce((a, b) => a + b, 0) / f.length;
  return { frames: f.length, meanMs: +mean.toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1), maxMs: +s[s.length - 1].toFixed(1), over50ms: f.filter((x) => x > 50).length, fps: +(1000 / mean).toFixed(1), hiloPrincipalOcupado: +(((m1.TaskDuration - m0.TaskDuration) / wall) * 100).toFixed(0) + ' %', duracionS: +wall.toFixed(1) };
}
const zoomPanInteraction = (page, touch) => async () => {
  const box = await (await page.$('[data-testid=story-svg]')).boundingBox();
  if (touch) {
    for (let i = 0; i < 6; i++) { await click(page, 'cam-overview'); await page.$eval('button[aria-label="Acercar"]', (e) => e.click()); await sleep(110); }
    await page.touchscreen.touchStart(box.x + 200, box.y + 300);
    for (let i = 0; i < 30; i++) { await page.touchscreen.touchMove(box.x + 200 + i * 4, box.y + 300 + i * 3); await sleep(16); }
    await page.touchscreen.touchEnd();
    for (let i = 0; i < 6; i++) { await page.$eval('button[aria-label="Alejar"]', (e) => e.click()); await sleep(110); }
    return;
  }
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2);
  for (let i = 0; i < 28; i++) { await page.mouse.wheel({ deltaY: -160 }); await sleep(16); }
  await page.mouse.down();
  for (let i = 0; i < 40; i++) { await page.mouse.move(box.x + box.width * 0.6 + i * 6, box.y + box.height / 2 + i * 3); await sleep(8); }
  await page.mouse.up();
  for (let i = 0; i < 28; i++) { await page.mouse.wheel({ deltaY: 160 }); await sleep(16); }
};

try {
  const story = await (await fetch(BASE + 'data/narrative/story.json')).json();
  const sceneIds = story.scenes.map((s) => s.id);
  ok('hay 54 escenas en el paquete de revisión (7 capítulos)', sceneIds.length === 54 && story.chapters.length === 7);

  /* ───────── 1. Las 54 escenas: base visible, un solo SVG, sin límites políticos ───────── */
  let p = await open('#h=s01');
  const nodeId = await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); return true; });
  const s0 = await state(p);
  ok('s01: la base está cargada (una sola instancia de mapa) y trae trazado de tierra', s0.geobase === 'ready' && s0.svgs === 1 && s0.landLen > 8000, JSON.stringify(s0));
  await shot(p, '01-precolonial-escritorio');
  const per = [];
  let minUnionOverview = 1, minBaseGain = 1, allSameSvg = true, oneSvg = true, anyProv = false, anyClash = [], missing = [];
  for (const id of sceneIds) {
    await go(p, id);
    const st = await state(p);
    const cov = await coverage(p);
    const clash = await labelClashes(p);
    per.push({ id, frame: st.frame, zoom: +st.zoom.toFixed(2), ...cov });
    if (st.geobase !== 'ready' || st.landLen < 8000) missing.push(id);
    if (st.svgs !== 1) oneSvg = false;
    if (st.prov > 0 || st.baseProv > 0) anyProv = true;
    if (clash.length) anyClash.push(`${id}: ${clash.join(',')}`);
    if (!(await p.evaluate(() => window.__svg === document.querySelector('[data-testid=story-svg]')))) allSameSvg = false;
    if (st.frame === 'overview') { minUnionOverview = Math.min(minUnionOverview, cov.union); minBaseGain = Math.min(minBaseGain, +(cov.union - cov.ref).toFixed(3)); }
  }
  metrics.cobertura_por_escena = per;
  ok('las 54 escenas tienen la base dibujada (tierra con trazado, lagos y ríos principales)', missing.length === 0, missing.join(','));
  ok('en todas las escenas hay UN solo SVG de mapa y es el mismo nodo (sin mapas adicionales)', oneSvg && allSameSvg);
  const overviewScenes = per.filter((x) => x.frame === 'overview');
  const refOnly = Math.max(...overviewScenes.map((x) => x.ref));
  ok(`escenas en vista general (${overviewScenes.length}): el mapa nunca está vacío: el territorio dibujado pasa de ${(refOnly * 100).toFixed(0)} % de la pantalla (solo el contorno de la Argentina) a un mínimo de ${(minUnionOverview * 100).toFixed(0)} % con la base; la base suma al menos 10 puntos`, overviewScenes.length > 0 && minUnionOverview >= 0.15 && minBaseGain >= 0.1 && minUnionOverview >= 2.5 * refOnly, `mín. unión ${minUnionOverview} · mín. aporte de la base ${minBaseGain} · contorno solo ${refOnly}`);
  ok('ninguna escena activa límites políticos por sí sola (ni provincias, ni líneas dentro de la base)', !anyProv);
  ok('los rótulos físicos nunca pisan marcadores, rótulos de ciudad, anillo, controles, leyenda ni texto de la escena (54 escenas)', anyClash.length === 0, anyClash.slice(0, 4).join(' | '));
  ok('s01: consola sin errores tras recorrer las 54 escenas', p.errors.length === 0, p.errors.join(' | '));
  await go(p, 's05');
  await shot(p, '02-1776-escritorio');
  const sceneChips = await state(p);
  ok('s05: costa, territorio y ríos principales visibles (escalón a siempre; b y c según el zoom)', sceneChips.geobase === 'ready' && (await p.evaluate(() => !!document.querySelector('[data-base=rios][data-tier=a]') && !!document.querySelector('[data-base=lagos]'))));
  await go(p, 'qc-santiago');
  await shot(p, '03-barco-santiago-escritorio');
  ok('Ciudad del Barco / Santiago: la base orienta y no agrega pines, rutas ni marcadores (desde 7B-1 solo hay referencias de hoy rotuladas «actual»)', await p.evaluate(() => !document.querySelector('.sx-base circle, .sx-base rect, .sx-base polyline, .sx-base image, .sx-base use') && [...document.querySelectorAll('.sx-place')].every((e) => e.dataset.kind === 'referencia_contemporanea') && !document.querySelector('[data-testid=story-svg] polyline, [data-testid=story-svg] marker')));
  await p.close();

  /* ───────── 2. Leyenda, atribución y procedencia ───────── */
  p = await open('#h=s05');
  const leg = await p.evaluate(() => ({ row: document.querySelector('[data-testid=legend-geobase]')?.textContent ?? '', attr: document.querySelector('[data-testid=attr-geobase]')?.textContent ?? '', rowVisible: !!document.querySelector('[data-testid=legend-geobase]')?.getBoundingClientRect().width }));
  ok('leyenda y pie: declaran «costa y ríos actuales», Natural Earth, dominio público y que no son los de la época', /Costa y ríos actuales/.test(leg.row) && /Natural Earth.*dominio público/.test(leg.attr) && leg.rowVisible, `${leg.row} | ${leg.attr}`);
  await click(p, 'legend-toggle');
  await sleep(150);
  await shot(p, '04-leyenda-completa');
  ok('leyenda completa: aclara que no son los de la época', /no son los de la época/.test(await p.$eval('[data-testid=legend-geobase]', (e) => e.textContent)));
  await click(p, 'open-context');
  await p.waitForSelector('[data-testid=drawer]', { timeout: 5000 });
  const tabs = await p.$$('[role=tab]');
  for (const t of tabs) if ((await t.evaluate((e) => e.textContent)) === 'Mapa y límites') await t.click();
  await sleep(250);
  const notes = await p.evaluate(() => ({ t: document.querySelector('[data-testid=notes-geobase]')?.textContent ?? '', n: document.querySelectorAll('[data-testid=notes-geobase-sources] li').length, codes: [...document.querySelectorAll('[data-testid=notes-geobase-sources] .bib-code')].map(e=>e.dataset.code) }));
  ok('cajón «Mapa y límites»: procedencia de los 5 recursos (versión, licencia, cautelas) con códigos de Natural Earth', notes.n === 5 && /Dominio público/.test(notes.t) && /geografía física de HOY/.test(notes.t) && notes.codes.length === 5 && notes.codes.every(Boolean), `${notes.n} fuentes`);
  const codes=[...new Set(notes.codes)];let libraryLinks=[];
  for(const code of codes) {
    await p.$eval(`[data-testid=notes-geobase-sources] [data-code="${code}"]`, e=>e.click());
    await p.waitForSelector(`#fuente-${code}[data-highlighted=true]`);
    libraryLinks.push(...await p.$$eval(`#fuente-${code} a`, aa=>aa.map(a=>a.href)));
    await p.$eval('.bib-close',e=>e.click());
    await p.waitForSelector('[data-testid=bibliography]',{hidden:true});
  }
  ok('los códigos de los cinco recursos llevan a fichas con los enlaces originales y la licencia de Natural Earth', libraryLinks.length >= 6 && libraryLinks.every(l=>/^https:\/\/(www\.naturalearthdata\.com|naturalearth)/.test(l)), `${libraryLinks.length} enlaces`);
  await shot(p, '05-procedencia-cajon');
  await p.close();

  /* ───────── 3. Límites actuales opcionales, independientes de la base ───────── */
  p = await open('#h=s10');
  ok('s10: «Mostrar límites actuales» arranca apagado y no hay líneas provinciales', (await p.$eval('[data-testid=toggle-limites]', (e) => e.getAttribute('aria-checked'))) === 'false' && (await state(p)).prov === 0);
  const before = await p.$eval('[data-base=tierra]', (e) => e.getAttribute('d'));
  await click(p, 'toggle-limites');
  await sleep(500);
  const afterOn = await state(p);
  ok('al encenderlos aparecen solo las provincias actuales (fuera de la base) y la base no cambia', afterOn.prov > 0 && afterOn.baseProv === 0 && (await p.$eval('[data-base=tierra]', (e) => e.getAttribute('d'))) === before);
  await shot(p, '06-limites-actuales-encendidos');
  await click(p, 'toggle-limites');
  await p.close();

  /* ───────── 4. Censos sobre la base ───────── */
  p = await open('#p=corte-1869');
  await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); });
  await p.waitForFunction(() => document.querySelectorAll('.shape--census').length > 200, { timeout: 12000 });
  const c1 = await p.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const pos = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { units: document.querySelectorAll('.shape--census').length, baseThenRef: pos(q('[data-testid=story-geobase]'), q('[data-testid=story-reference]')), refThenUnits: pos(q('[data-testid=story-reference]'), q('.shape--census')), unitsThenFrame: pos(q('.shape--census'), q('[data-testid=census-frame]')), labels: !!q('[data-testid=story-geobase-labels]'), geobase: q('[data-testid=story-map]').dataset.geobase };
  });
  ok('corte 1869: 291 unidades censales se dibujan sobre el contorno y la base (base → contorno → unidades → marco), sin rótulos físicos', c1.units === 291 && c1.baseThenRef && c1.refThenUnits && c1.unitsThenFrame && !c1.labels && c1.geobase === 'ready', JSON.stringify(c1));
  await shot(p, '07-censo-1869');
  let censusOk = true;
  const counts = {};
  for (const y of [1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010]) {
    await go(p, `corte-${y}`).catch(async () => { await click(p, `rail-${y}`).catch(() => {}); });
    await p.waitForFunction((yy) => document.querySelector('[data-testid=story-map]')?.dataset.scene?.includes(String(yy)) && document.querySelectorAll('.shape--census').length > 100, { timeout: 12000 }, y).catch(() => { censusOk = false; });
    counts[y] = await p.evaluate(() => document.querySelectorAll('.shape--census').length);
  }
  ok('los diez cortes censales siguen funcionando sobre la base (1869–2010)', censusOk && Object.values(counts).every((n) => n > 100), JSON.stringify(counts));
  await shot(p, '08-censo-2010');
  await go(p, 's05').catch(() => {});
  const back = await p.evaluate(() => ({ same: window.__svg === document.querySelector('[data-testid=story-svg]'), svgs: document.querySelectorAll('[data-testid=story-svg]').length, census: document.querySelectorAll('.shape--census').length }));
  ok('historia → censos → historia: el mismo nodo SVG y ninguna unidad censal residual', back.same && back.svgs === 1 && back.census === 0, JSON.stringify(back));
  ok('censos: consola sin errores', p.errors.length === 0, p.errors.join(' | '));
  await p.close();

  /* ───────── 5. Prioridad visual: la base no capta el puntero ───────── */
  p = await open('#h=s01');
  const hits = await p.evaluate(() => {
    const out = { areaOk: false, baseHits: 0, samples: 0 };
    const ell = [...document.querySelectorAll('.sx-area')];
    for (const e of ell) {
      const r = e.getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (x > 10 && y > 100 && x < innerWidth - 10 && y < innerHeight - 160 && document.elementFromPoint(x, y) === e) { out.areaOk = true; break; }
    }
    const svg = document.querySelector('[data-testid=story-svg]').getBoundingClientRect();
    for (let i = 1; i < 24; i++) for (let j = 1; j < 14; j++) {
      const el = document.elementFromPoint(svg.left + (i * svg.width) / 24, svg.top + (j * svg.height) / 14);
      out.samples++;
      if (el?.closest('.sx-base')) out.baseHits++;
    }
    return out;
  });
  ok('s01: las manchas del esquema provisional siguen alcanzables con el puntero sobre la base y ningún punto de la pantalla responde a la base', hits.areaOk && hits.baseHits === 0, JSON.stringify(hits));
  await go(p, 's10');
  await click(p, 'toggle-limites');
  await sleep(300);
  const chip = await p.$('[data-testid^=chip-]');
  if (chip) {
    await chip.evaluate((e) => e.click());
    await sleep(900);
    const cam = await p.evaluate(() => ({ frame: document.querySelector('[data-testid=story-map]').dataset.frame, camera: document.querySelector('[data-testid=story-map]').dataset.camera, ring: !!document.querySelector('[data-testid=story-ring]'), base: document.querySelector('[data-testid=story-map]').dataset.geobase }));
    ok('s10: al elegir un acontecimiento la cámara sigue su destino y la base permanece', cam.base === 'ready' && ['framed', 'flying', 'idle'].includes(cam.camera), JSON.stringify(cam));
  }
  await p.close();

  /* ───────── 6. Malvinas y Campeones ───────── */
  p = await open('#h=malvinas-03');
  const mv = await p.evaluate(() => ({ hl: !!document.querySelector('[data-testid=story-malvinas]'), label: document.querySelector('.sx-malvinas-label')?.textContent, baseText: document.querySelectorAll('.sx-base text, .sx-baselabels text').length, geobase: document.querySelector('[data-testid=story-map]').dataset.geobase, falk: /falkland|georgias|sandwich/i.test(document.body.innerText), step: document.body.innerText.match(/PASO \d+ DE 10/i)?.[0] }));
  ok('Malvinas (paso 3 de 10): resaltado y rótulo propios del atlas intactos; la base no nombra ni colorea territorios; sin «Falkland» en pantalla', mv.hl && mv.label === 'Islas Malvinas' && mv.baseText === 0 && mv.geobase === 'ready' && !mv.falk && /PASO 3 DE 10/i.test(mv.step ?? ''), JSON.stringify(mv));
  await shot(p, '09-malvinas-03');
  for (let i = 1; i <= 10; i++) {
    await go(p, `malvinas-${String(i).padStart(2, '0')}`).catch(() => {});
  }
  ok('Malvinas: los diez pasos se recorren con la base cargada y sin errores', p.errors.length === 0 && (await state(p)).geobase === 'ready', p.errors.join('|'));
  await p.close();
  p = await open('#h=s05');
  await click(p, 'champions-toggle');
  await sleep(500);
  const ch = await p.evaluate(() => ({ stars: document.querySelectorAll('[data-testid=champions] .sx-star, [data-testid^=star-]').length, panel: !!document.querySelector('[data-testid=champions]'), geobase: document.querySelector('[data-testid=story-map]').dataset.geobase }));
  ok('Campeones: se enciende con la base cargada y sigue siendo independiente del mapa', ch.panel && ch.geobase === 'ready', JSON.stringify(ch));
  await shot(p, '10-campeones');
  await p.close();

  /* ───────── 7. Rendimiento: con y sin base ───────── */
  p = await open('#h=s05', { reduce: false });
  metrics.carga_inicial_escritorio = { ms: p.loadMs, heapMB: +((await p.metrics()).JSHeapUsedSize / 1048576).toFixed(1), nodos: (await p.metrics()).Nodes };
  const baseReq = p.requests.find((u) => u.includes('geo/base/'));
  const baseBytes = await (await fetch(BASE + BASE_FILE, { headers: { 'accept-encoding': 'identity' } })).arrayBuffer().then((b) => b.byteLength);
  metrics.base_bytes = baseBytes;
  ok('carga inicial: la base se pide una sola vez, pesa menos de 450 KiB sin comprimir y la carga completa no supera los 8 s', p.requests.filter((u) => u.includes('geo/base/')).length === 1 && baseBytes < 450 * 1024 && p.loadMs < 8000, `${baseReq?.replace(BASE, '')} · ${(baseBytes / 1024).toFixed(0)} KiB · ${p.loadMs} ms`);
  const withBase = await frameStats(p, zoomPanInteraction(p, false));
  metrics.fluidez_escritorio_con_base = withBase;
  await p.close();
  p = await open('#h=s05', { reduce: false, noBase: true });
  ok('sin base (control): el mapa funciona igual y se declara ausente', (await state(p)).geobase === 'absent');
  const noBase = await frameStats(p, zoomPanInteraction(p, false));
  metrics.fluidez_escritorio_sin_base = noBase;
  await p.close();
  console.log('  fluidez escritorio con base:', JSON.stringify(withBase), '\n  sin base:', JSON.stringify(noBase));
  ok('fluidez al acercar y desplazar (escritorio, render por software): la base suma menos de 3 ms de media por fotograma, a lo sumo un escalón de fotograma (≈17 ms) en el p95, ≥ 35 fps y menos del 12 % de fotogramas largos (> 50 ms)', withBase.meanMs - noBase.meanMs <= 3 && withBase.p95Ms - noBase.p95Ms <= 17.5 && withBase.over50ms / withBase.frames <= 0.12 && withBase.fps >= 35, `media ${withBase.meanMs} vs ${noBase.meanMs} ms · p95 ${withBase.p95Ms} vs ${noBase.p95Ms} ms · largos ${withBase.over50ms}/${withBase.frames} vs ${noBase.over50ms}/${noBase.frames}`);

  p = await open('#h=s05', { w: 390, h: 844, touch: true, reduce: false, cpu: 4 });
  const mWith = await frameStats(p, zoomPanInteraction(p, true));
  metrics.fluidez_movil_cpu4x_con_base = mWith;
  metrics.memoria_movil = { heapMB: +((await p.metrics()).JSHeapUsedSize / 1048576).toFixed(1), nodos: (await p.metrics()).Nodes };
  ok('móvil (CPU ×4): consola sin errores durante el zoom y el arrastre', p.errors.length === 0, p.errors.join('|'));
  await p.close();
  p = await open('#h=s05', { w: 390, h: 844, touch: true, reduce: false, cpu: 4, noBase: true });
  const mWithout = await frameStats(p, zoomPanInteraction(p, true));
  metrics.fluidez_movil_cpu4x_sin_base = mWithout;
  await p.close();
  console.log('  fluidez móvil CPU×4 con base:', JSON.stringify(mWith), '\n  sin base:', JSON.stringify(mWithout));
  ok('fluidez en móvil con CPU ×4: la base no empeora el p95 en más de 40 ms ni agrega más de 8 fotogramas largos', mWith.p95Ms - mWithout.p95Ms <= 40 && mWith.over50ms <= mWithout.over50ms + 8, `con ${mWith.p95Ms} ms (${mWith.over50ms} largos) · sin ${mWithout.p95Ms} ms (${mWithout.over50ms} largos)`);

  const heavy = {};
  for (const noBase of [false, true]) {
    p = await open('#h=s05', { w: 390, h: 844, reduce: false, cpu: 4, noBase });
    heavy[noBase ? 'sin' : 'con'] = await frameStats(p, zoomPanInteraction(p, false));
    await p.close();
  }
  metrics.fluidez_movil_cpu4x_rueda_con_base = heavy.con;
  metrics.fluidez_movil_cpu4x_rueda_sin_base = heavy.sin;
  console.log('  fluidez móvil CPU×4 (rueda y arrastre) con base:', JSON.stringify(heavy.con), '\n  sin base:', JSON.stringify(heavy.sin));
  ok('fluidez en pantalla chica con CPU ×4 (zoom con rueda y arrastre): la base suma menos de 8 ms de media y no más de dos escalones en el p95', heavy.con.meanMs - heavy.sin.meanMs <= 8 && heavy.con.p95Ms - heavy.sin.p95Ms <= 35, `media ${heavy.con.meanMs} vs ${heavy.sin.meanMs} ms · p95 ${heavy.con.p95Ms} vs ${heavy.sin.p95Ms} ms`);

  const cperf = {};
  for (const noBase of [false, true]) {
    p = await open('#p=corte-2010', { reduce: false, noBase });
    await p.waitForFunction(() => document.querySelectorAll('.shape--census').length > 400, { timeout: 20000 });
    cperf[noBase ? 'sin' : 'con'] = await frameStats(p, zoomPanInteraction(p, false));
    await p.close();
  }
  metrics.fluidez_escritorio_censo_2010_con_base = cperf.con;
  metrics.fluidez_escritorio_censo_2010_sin_base = cperf.sin;
  ok('capas censales (corte 2010, 527 unidades) con la base: media a lo sumo 3 ms mayor y p95 a lo sumo un escalón de fotograma mayor que sin ella', cperf.con.meanMs - cperf.sin.meanMs <= 3 && cperf.con.p95Ms - cperf.sin.p95Ms <= 17.5, `media ${cperf.con.meanMs} vs ${cperf.sin.meanMs} ms · p95 ${cperf.con.p95Ms} vs ${cperf.sin.p95Ms} ms`);

  /* ───────── 8. Móvil y movimiento reducido ───────── */
  for (const [w, h, label] of [[390, 844, 'movil'], [320, 640, 'movil-320']]) {
    p = await open('#h=s05', { w, h, touch: true });
    const m = await p.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const ctl = r('.sx-map__controls');
      return { hscroll: document.documentElement.scrollWidth > innerWidth, geobase: document.querySelector('[data-testid=story-map]').dataset.geobase, ctlInside: !!ctl && ctl.right <= innerWidth + 1 && ctl.left >= -1, legendRow: !!document.querySelector('[data-testid=legend-geobase]')?.getBoundingClientRect().width, labels: document.querySelectorAll('[data-testid=story-geobase-labels] text').length };
    });
    ok(`${label}: sin scroll horizontal, controles dentro de pantalla, base cargada; la fila extra de leyenda se oculta (no satura)`, !m.hscroll && m.ctlInside && m.geobase === 'ready' && !m.legendRow, JSON.stringify(m));
    await shot(p, `11-${label}-1776`);
    await go(p, 's01');
    await shot(p, `12-${label}-precolonial`);
    ok(`${label}: consola sin errores`, p.errors.length === 0, p.errors.join('|'));
    await p.close();
  }
  p = await open('#p=corte-1869', { w: 390, h: 844, touch: true });
  await shot(p, '13-movil-censo-1869');
  await p.close();
  p = await open('#h=malvinas-03', { w: 390, h: 844, touch: true });
  await shot(p, '14-movil-malvinas');
  await p.close();

  for (const reduce of [true, false]) {
    p = await open('#h=s05', { reduce });
    const cs = await p.evaluate(() => [...document.querySelectorAll('.sx-base, .sx-base *, .sx-baselabels, .sx-baselabels *')].map((e) => { const c = getComputedStyle(e); return { an: c.animationName, tr: c.transitionDuration, pe: c.pointerEvents }; }));
    ok(`movimiento ${reduce ? 'reducido' : 'normal'}: la base no tiene animaciones ni transiciones propias y no capta el puntero`, cs.length > 0 && cs.every((x) => x.an === 'none' && /^0s(, 0s)*$/.test(x.tr) && x.pe === 'none'), cs.length + ' elementos');
    await p.close();
  }

  /* ───────── 9. Zoom: el detalle de ríos y costas (capturas) ───────── */
  p = await open('#h=s05');
  for (let i = 0; i < 4; i++) { await p.$eval('button[aria-label="Acercar"]', (e) => e.click()); await sleep(80); }
  await sleep(300);
  const zs = await p.evaluate(() => ({ k: Number(document.querySelector('[data-testid=story-map]').dataset.zoom), tiers: [...document.querySelectorAll('[data-base=rios]')].map((e) => e.dataset.tier) }));
  ok('al acercar aparecen los ríos menores (escalones a, b y c)', zs.tiers.join('') === 'abc', JSON.stringify(zs));
  await shot(p, '15-zoom-rios');
  await p.close();

  /* ───────── 10. Compilación pública REAL con aprobaciones sintéticas ───────── */
  const PUBLIC_ROOT = publicationSandbox(ROOT);
  const review = loadReview(defaultPaths(PUBLIC_ROOT).data);
  const inv = buildInventory(review);
  const realLedger = defaultPaths(ROOT).ledger;
  const ledgerBefore = readFileSync(realLedger, 'utf8');
  const buildPublic = (ids, tag) => {
    const tmp = mkdtempSync(join(tmpdir(), `pub7a-${tag}-`));
    const ledgerPath = join(tmp, 'aprobaciones-de-prueba.json');
    writeFileSync(ledgerPath, JSON.stringify({
      schemaVersion: 1,
      declaracionPublica: 'Compilación de PRUEBA con unidades sintéticas; no es un contenido aprobado por el autor.',
      aprobaciones: ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind].map((s) => [s, true])), aprobadoPor: 'Prueba sintética', fecha: '2026-10-20', reconoce: u.acks }; }),
    }, null, 2));
    const out = join(tmp, 'dist-public');
    const r = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', join(tmp, 'staging')], { cwd: PUBLIC_ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
    return { tmp, out, r };
  };
  const serve = (dir) => {
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
    const srv = createServer((req, res) => {
      let rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
      if (rel.endsWith('/')) rel += 'index.html';
      const file = join(dir, rel);
      if (!file.startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end('no');
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
      createReadStream(file).pipe(res);
    }).listen(0);
    return { srv, url: `http://127.0.0.1:${srv.address().port}/` };
  };
  const BASE_IDS = ['component:censos', 'scene:s02'];
  for (const [withBase, tag] of [[false, 'sin'], [true, 'con']]) {
    const b = buildPublic(withBase ? [...BASE_IDS, 'component:base-geografica'] : BASE_IDS, tag);
    ok(`pública ${tag} base aprobada: «publish build» genera la compilación y pasa el inspector público`, b.r.status === 0 && /Inspección pública superada/.test(b.r.stdout), b.r.status ? b.r.stderr.slice(-300) : '');
    if (b.r.status === 0) {
      const has = existsSync(join(b.out, BASE_FILE));
      const manifest = JSON.parse(readFileSync(join(b.out, 'data/manifest.json'), 'utf8'));
      ok(`pública ${tag} base aprobada: ${withBase ? 'el archivo viaja idéntico y el manifiesto lo declara' : 'el archivo NO viaja ni se declara en el manifiesto'}`, withBase ? has && manifest.files.geoBase === 'geo/base/base-fisica-sudamerica.json' && readFileSync(join(b.out, BASE_FILE)).equals(readFileSync(join(PUBLIC_ROOT, 'public', BASE_FILE))) : !has && manifest.files.geoBase === undefined);
      const { srv, url } = serve(b.out);
      const q = await open('#h=s02', { base: url });
      const pub = await q.evaluate(() => ({ geobase: document.querySelector('[data-testid=story-map]').dataset.geobase, status: !!document.querySelector('[data-testid=build-status]'), land: !!document.querySelector('[data-base=tierra]'), text: document.body.innerText }));
      ok(`pública ${tag} base aprobada: ${withBase ? 'el mapa dibuja la base' : 'el mapa funciona sin pedir ni dibujar la base'}; sin rótulos de revisión y sin errores`, (withBase ? pub.geobase === 'ready' && pub.land && q.requests.some((u) => u.includes('geo/base/')) : pub.geobase === 'absent' && !pub.land && !q.requests.some((u) => u.includes('geo/base/'))) && !pub.status && !/en revisión|no aprobad|prototipo/i.test(pub.text) && q.errors.length === 0, `${JSON.stringify({ g: pub.geobase, land: pub.land })} ${q.errors.join('|')}`);
      if (withBase) await shot(q, '16-publica-con-base-aprobada-sintetica');
      await q.close();
      srv.close();
    }
    rmSync(b.tmp, { recursive: true, force: true });
  }
  ok('el registro real de aprobaciones no se modificó (sigue vacío)', readFileSync(realLedger, 'utf8') === ledgerBefore && JSON.parse(ledgerBefore).aprobaciones.length === 0);
} catch (e) {
  ok('el E2E terminó sin excepciones', false, e.stack ?? e);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log('\n── Métricas ──\n' + JSON.stringify({ ...metrics, cobertura_por_escena: undefined }, null, 2));
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ total: results.length, failed: failed.length, metrics, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
process.exit(failed.length ? 1 : 0);

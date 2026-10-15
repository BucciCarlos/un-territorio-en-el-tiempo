#!/usr/bin/env node
/**
 * Prueba en navegador REAL (Chrome/Chromium headless vía puppeteer-core) del atlas ya construido.
 *
 *   npm run build && npm run serve:dist &      # servidor con gzip en :4173
 *   npm run e2e                                # BASE_URL, CHROME_PATH, SHOTS_DIR, REPORT_JSON opcionales
 *
 * Comprueba: renderizado de los diez cortes, correspondencia clic ↔ unidad (hit-test real con
 * elementFromPoint), cambio rápido de período, fallo y reintento, teclado, y mide tiempos,
 * fluidez de zoom/desplazamiento, memoria y rendimiento móvil (CPU ×4 y red lenta).
 * Los números dependen de la máquina y usan render por software (sin GPU): son orientativos.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail: String(detail) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const metrics = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010];
const meta = await (await fetch(BASE + 'data/census/viewer-metadata.json')).json();
const entities = Object.fromEntries(meta.cortes.map((c) => [c.year, c.entities]));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'] });

async function open(w, h, { mobile = false, hash = '#p=corte-1869', cpu = 1, net = null } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const cdp = await page.createCDPSession();
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (net) await cdp.send('Network.emulateNetworkConditions', net);
  page.errors = errors;
  page.cdp = cdp;
  const t0 = Date.now();
  await page.goto(BASE + hash, { waitUntil: 'domcontentloaded' });
  const tShapes = await page.evaluate(
    () =>
      new Promise((res) => {
        const t = () => (document.querySelector('.shape--census') ? res(performance.now()) : requestAnimationFrame(t));
        t();
      }),
  );
  page.loadInfo = { wallMs: Date.now() - t0, firstShapesMs: Math.round(tShapes) };
  return page;
}

/** Hace clic en la parada de la línea de tiempo (por su etiqueta) y mide hasta tener `n` unidades. */
const gotoCut = (page, year, n = entities[year]) =>
  page.evaluate(
    (year, n) =>
      new Promise((res, rej) => {
        const t0 = performance.now();
        const stop = [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === String(year));
        if (!stop) return rej(new Error('sin parada ' + year));
        stop.click();
        const dl = t0 + 20000;
        const t = () => {
          const g = document.querySelectorAll('.shape--census');
          const layer = document.querySelector(`[data-layer-id="division-censal-${year}"]`);
          if (g.length === n && layer) return res(performance.now() - t0);
          if (performance.now() > dl) return rej(new Error(`timeout ${year}: ${g.length}/${n}`));
          requestAnimationFrame(t);
        };
        t();
      }),
    year,
    n,
  );

const shot = async (page, name) => SHOTS && (await page.screenshot({ path: join(SHOTS, name + '.png') }));
const heap = async (page) => {
  const m = await page.metrics();
  return { heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners };
};

/** Fotogramas durante una interacción: promedio, p95 y fotogramas largos. */
async function frameStats(page, interact) {
  await page.evaluate(() => {
    window.__f = [];
    window.__stop = false;
    let last = performance.now();
    const loop = (t) => {
      window.__f.push(t - last);
      last = t;
      if (!window.__stop) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  const m0 = await page.metrics();
  const w0 = Date.now();
  await interact();
  const m1 = await page.metrics();
  const wall = (Date.now() - w0) / 1000;
  const f = await page.evaluate(() => {
    window.__stop = true;
    return window.__f.slice(2);
  });
  const s = [...f].sort((a, b) => a - b);
  const mean = f.reduce((a, b) => a + b, 0) / f.length;
  return { frames: f.length, meanMs: +mean.toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1), maxMs: +s[s.length - 1].toFixed(1), over50ms: f.filter((x) => x > 50).length, fps: +(1000 / mean).toFixed(1),
    hiloPrincipalOcupado: +(((m1.TaskDuration - m0.TaskDuration) / wall) * 100).toFixed(0) + ' %', scriptS: +(m1.ScriptDuration - m0.ScriptDuration).toFixed(2), layoutS: +(m1.LayoutDuration - m0.LayoutDuration).toFixed(2), estiloS: +(m1.RecalcStyleDuration - m0.RecalcStyleDuration).toFixed(2), duracionS: +wall.toFixed(1) };
}

/* ───────────── 1. Escritorio: carga, diez cortes, hit-test, teclado ───────────── */
let page = await open(1440, 900);
metrics.carga_inicial_escritorio = { ...page.loadInfo, ...(await heap(page)) };
ok('escritorio: sin errores de consola al cargar', page.errors.length === 0, page.errors.join(' | '));
ok('escritorio: sin scroll horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await shot(page, 'escritorio-1869');

metrics.tiempo_hasta_corte_ms = {};
for (const y of YEARS) {
  const ms = await gotoCut(page, y);
  metrics.tiempo_hasta_corte_ms[y] = Math.round(ms);
  const bad = await page.evaluate(() => [...document.querySelectorAll('.shape--census')].filter((p) => !p.getAttribute('d') || /NaN|Infinity/.test(p.getAttribute('d'))).length);
  const layers = await page.evaluate(() => document.querySelectorAll('[data-layer-id^="division-censal"]').length);
  ok(`escritorio: corte ${y} → ${entities[y]} unidades, trazados válidos, una sola capa`, bad === 0 && layers === 1, `${Math.round(ms)} ms`);
}
metrics.memoria_tras_los_diez_cortes = await heap(page);
await page.cdp.send('HeapProfiler.collectGarbage');
metrics.memoria_tras_los_diez_cortes_y_gc = await heap(page);
const netCalls = await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.geojson')).map((r) => ({ f: r.name.split('/').pop(), enc: r.encodedBodySize, dec: r.decodedBodySize })));
metrics.red_geojson_por_corte = netCalls;

// Hit-test real. A zoom inicial muchas unidades miden menos de un píxel (ambiguo por resolución de pantalla),
// así que cada unidad se amplía (transform del grupo del mapa) hasta ~300 px y se comprueba que un punto
// interior, en el centro del mapa, devuelve ESA unidad con elementFromPoint.
await gotoCut(page, 2010);
await page.click('button[aria-label="Encuadre inicial"]');
const hit = await page.evaluate(() => {
  const svg = document.querySelector('.map__svg');
  const world = document.querySelector('[data-testid=map-world]');
  const r = svg.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
  const out = { total: 0, ok: 0, wrong: [], covered: 0, noPoint: 0, subpixelAtInitialZoom: 0 };
  const saved = world.getAttribute('transform');
  const ctm = svg.getScreenCTM();
  for (const el of document.querySelectorAll('.shape--census')) {
    out.total++;
    const b = el.getBBox();
    if (Math.max(b.width, b.height) < 2) out.subpixelAtInitialZoom++;
    const k = Math.min(60, 300 / Math.max(b.width, b.height, 0.01));
    // lleva el centro del bbox al punto (cx, cy) de pantalla
    const lx = (cx - ctm.e) / ctm.a, ly = (cy - ctm.f) / ctm.d;
    world.setAttribute('transform', `translate(${lx - k * (b.x + b.width / 2)} ${ly - k * (b.y + b.height / 2)}) scale(${k})`);
    // Punto interior lejos del borde: candidatos ordenados por cercanía al centro del bbox y
    // exigiendo que también sean interiores 3 px de pantalla alrededor (el trazo mide 0,8 px).
    const cand = [];
    for (let gx = 1; gx <= 19; gx++) for (let gy = 1; gy <= 19; gy++) cand.push([b.x + (b.width * gx) / 20, b.y + (b.height * gy) / 20]);
    cand.sort((p, q) => Math.hypot(p[0] - (b.x + b.width / 2), p[1] - (b.y + b.height / 2)) - Math.hypot(q[0] - (b.x + b.width / 2), q[1] - (b.y + b.height / 2)));
    const m = 3 / k;
    let pt = null;
    for (const [x, y] of cand) {
      if ([[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([dx, dy]) => el.isPointInFill(new DOMPoint(x + dx, y + dy)))) { pt = new DOMPoint(x, y); break; }
    }
    if (!pt) { out.noPoint++; continue; }
    const s = pt.matrixTransform(el.getScreenCTM());
    const hitEl = document.elementFromPoint(s.x, s.y);
    if (hitEl === el) out.ok++;
    else if (hitEl?.closest('.map__svg')) out.wrong.push(`${el.dataset.unitId} → ${hitEl.dataset?.unitId ?? hitEl.tagName}`);
    else out.covered++;
  }
  world.setAttribute('transform', saved);
  return out;
});
metrics.hit_test_2010_ampliado = { ...hit, wrong: hit.wrong.slice(0, 5) };
ok('hit-test 2010 (cada unidad ampliada): ninguna devuelve otra unidad', hit.wrong.length === 0, JSON.stringify({ ...hit, wrong: hit.wrong.slice(0, 3) }));
ok('hit-test 2010: ≥ 99 % de las unidades devuelven su propio trazado', hit.ok / (hit.total - hit.noPoint - hit.covered) >= 0.99, `${hit.ok}/${hit.total} (sin punto: ${hit.noPoint}, tapadas por controles: ${hit.covered}; ${hit.subpixelAtInitialZoom} unidades miden < 2 px al zoom inicial)`);

// Selección real con el ratón sobre una unidad grande y encuadre de la lista
await gotoCut(page, 1869);
const patagonia = await page.evaluate(() => {
  const el = document.querySelector('[data-unit-id="1869-99000"]');
  const b = el.getBBox();
  for (let gx = 1; gx <= 15; gx++) for (let gy = 1; gy <= 15; gy++) {
    const p = new DOMPoint(b.x + (b.width * gx) / 16, b.y + (b.height * gy) / 16);
    if (el.isPointInFill(p)) { const s = p.matrixTransform(el.getScreenCTM()); return { x: s.x, y: s.y }; }
  }
});
await page.mouse.click(patagonia.x, patagonia.y);
await page.waitForSelector('[data-testid=map-unit-card]');
const selName = await page.$eval('[data-testid=map-unit-card] strong', (e) => e.textContent);
ok('clic real sobre el mapa selecciona la unidad pulsada', selName === 'Patagonia resto', selName);
const dSel = await page.$eval('[data-testid=selected-shape]', (e) => e.getAttribute('d'));
const dOrig = await page.$eval('[data-unit-id="1869-99000"]', (e) => e.getAttribute('d'));
ok('el resalte coincide con el área representada', dSel === dOrig);
await shot(page, 'escritorio-1869-unidad');

// Teclado
await page.evaluate(() => document.querySelector('[role=radio][aria-checked=true]').focus());
await page.keyboard.press('ArrowRight');
const hdr = await page.$eval('.panel__title', (e) => e.textContent);
ok('teclado: ArrowRight en la línea de tiempo cambia de período', hdr === 'Corte censal 1895', hdr);
await page.keyboard.press('Home');
const hdr2 = await page.$eval('.panel__title', (e) => e.textContent);
ok('teclado: Inicio va al primer corte (1869)', hdr2 === 'Corte censal 1869', hdr2);
await page.keyboard.press('End');
ok('teclado: Fin va al último corte (2010)', (await page.$eval('.panel__title', (e) => e.textContent)) === 'Corte censal 2010');
await gotoCut(page, 1869);
// Fase 5A: en escritorio el detalle es un cajón cerrado por defecto; se abre con su pestaña del borde.
if ((await page.$eval('.panel__handle', (e) => e.getAttribute('aria-expanded'))) !== 'true') await page.click('.panel__handle');
await sleep(500);
await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].find((t) => /Unidades/.test(t.textContent)).click());
await page.focus('input[type=search]');
await page.keyboard.type('malvinas');
await page.keyboard.press('Tab'); // select de provincia
await page.keyboard.press('Tab'); // primer resultado
await page.keyboard.press('Enter');
await page.waitForSelector('[data-testid=unit-card]');
const card = await page.$eval('[data-testid=unit-card]', (e) => e.textContent);
ok('teclado: buscar → Tab → Enter abre la ficha de «Islas Malvinas» con sus advertencias', /Islas Malvinas/.test(card) && /Sin código en la fuente/.test(card) && /Identificador derivado/.test(card));

// Encuadre: 1947 con unidad antártica fuera del encuadre inicial (página nueva: sin zoom ni cajón heredados)
await page.close();
page = await open(1440, 900, { hash: '#p=corte-1947' });
await page.click('button[aria-label="Encuadre inicial"]');
await sleep(150);
const outside = await page.$eval('[data-testid=map-outside]', (e) => e.textContent);
ok('1947: el sector antártico fuera del encuadre se anuncia (no se oculta en silencio)', /Sector Antartico/.test(outside));
const frame = await page.evaluate(() => {
  const w = innerWidth, svg = document.querySelector('.map__svg').getBoundingClientRect();
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (const p of document.querySelectorAll('.shape--census[data-marco=continental_o_proximo]')) {
    const r = p.getBoundingClientRect(); minX = Math.min(minX, r.left); minY = Math.min(minY, r.top); maxX = Math.max(maxX, r.right); maxY = Math.max(maxY, r.bottom);
  }
  return { fillW: +((maxX - minX) / svg.width).toFixed(2), fillH: +((maxY - minY) / svg.height).toFixed(2), inside: minX >= svg.left - 1 && maxX <= svg.right + 1 && minY >= svg.top - 1 && maxY <= svg.bottom + 1 };
});
ok('1947: el continente ocupa el mapa y cabe en el encuadre (no queda diminuto)', frame.inside && Math.max(frame.fillW, frame.fillH) > 0.65, JSON.stringify(frame));
await shot(page, 'escritorio-1947-encuadre');
await page.click('button[aria-label="Ver todo el conjunto cargado"]');
await sleep(150);
const all = await page.evaluate(() => {
  const svg = document.querySelector('.map__svg').getBoundingClientRect();
  const ant = [...document.querySelectorAll('.shape--census[data-marco=insular_o_antartico]')].map((p) => p.getBoundingClientRect());
  return ant.every((r) => r.left >= svg.left - 2 && r.right <= svg.right + 2 && r.top >= svg.top - 2 && r.bottom <= svg.bottom + 2) && ant.length > 0;
});
ok('«Ver todo»: el sector antártico/insular queda completo dentro del mapa', all);
await shot(page, 'escritorio-1947-ver-todo');

// Fluidez de zoom y desplazamiento (escritorio)
await gotoCut(page, 2010);
await page.click('button[aria-label="Encuadre inicial"]');
const box = await (await page.$('.map__svg')).boundingBox();
metrics.fluidez_escritorio_2010 = await frameStats(page, async () => {
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  // Fase 5A: la rueda solo acerca con Ctrl (si no, desplaza la página del recorrido)
  await page.keyboard.down('Control');
  for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -180 }); await sleep(16); }
  await page.keyboard.up('Control');
  await page.mouse.down();
  for (let i = 0; i < 40; i++) { await page.mouse.move(box.x + box.width / 2 + i * 6, box.y + box.height / 2 + i * 3); await sleep(8); }
  await page.mouse.up();
  await page.keyboard.down('Control');
  for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: 180 }); await sleep(16); }
  await page.keyboard.up('Control');
});
console.log('  fluidez escritorio:', JSON.stringify(metrics.fluidez_escritorio_2010));
ok('escritorio: sin errores de consola tras toda la sesión', page.errors.length === 0, page.errors.join(' | '));
await page.close();

/* ───────────── 2. Cambio rápido de período (red lenta en 1895) ───────────── */
page = await open(1440, 900);
await page.setRequestInterception(true);
let delay1895 = true;
page.on('request', (req) => {
  if (req.url().endsWith('1895.geojson') && delay1895) setTimeout(() => req.continue().catch(() => {}), 1500);
  else req.continue().catch(() => {});
});
await page.evaluate(() => {
  const click = (y) => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === String(y)).click();
  window.__rapid = async () => { for (const y of [1895, 1914, 1947, 1914]) { click(y); await new Promise((r) => setTimeout(r, 25)); } };
});
await page.evaluate(() => window.__rapid());
await sleep(2600); // la respuesta tardía de 1895 llega mientras 1914 ya está en pantalla
const rapid = await page.evaluate(() => ({
  n: document.querySelectorAll('.shape--census').length,
  layers: [...document.querySelectorAll('[data-layer-id^="division-censal"]')].map((g) => g.dataset.layerId),
  title: document.querySelector('.panel__title')?.textContent,
}));
ok('cambio rápido 1895→1914→1947→1914 con 1895 retrasada: queda 1914 y solo 1914', rapid.n === entities[1914] && rapid.layers.length === 1 && rapid.layers[0] === 'division-censal-1914' && rapid.title === 'Corte censal 1914', JSON.stringify(rapid));
ok('cambio rápido: sin errores de consola', page.errors.length === 0, page.errors.join(' | '));
await page.close();

/* ───────────── 3. Fallo de carga y reintento ───────────── */
page = await open(1440, 900);
await page.setRequestInterception(true);
let failing = true;
page.on('request', (req) => (req.url().endsWith('1895.geojson') && failing ? req.abort('failed') : req.continue().catch(() => {})));
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1895').click());
await page.waitForSelector('[data-testid=map-error]');
ok('fallo de red: se informa el error con «Reintentar» y no se dibuja nada', (await page.$$('.shape--census')).length === 0 && !!(await page.$('[data-testid=map-error] button')));
await shot(page, 'escritorio-error-de-carga');
failing = false;
await page.click('[data-testid=map-error] button');
await page.waitForFunction((n) => document.querySelectorAll('.shape--census').length === n, { timeout: 10000 }, entities[1895]);
ok('reintento: el corte se carga tras restablecerse la red', true);
await page.close();

/* ───────────── 4. Móvil táctil con CPU ×4 y red lenta ───────────── */
const SLOW_4G = { offline: false, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 };
page = await open(390, 844, { mobile: true, cpu: 4, net: SLOW_4G });
metrics.carga_inicial_movil_cpu4x_red_lenta = { ...page.loadInfo, ...(await heap(page)) };
ok('móvil: sin errores de consola al cargar', page.errors.length === 0, page.errors.join(' | '));
ok('móvil: sin scroll horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const small = await page.$$eval('.stop, .timeline__step, .map__controls button, .panel__handle, .tabs button', (els) => els.filter((e) => e.offsetParent !== null).map((e) => [e.className || e.textContent, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w < 44 || h < 44));
ok('móvil: objetivos táctiles ≥ 44 px', small.length === 0, JSON.stringify(small));
await shot(page, 'movil-1869');
metrics.tiempo_hasta_corte_movil_ms = {};
for (const y of [1895, 1947, 2010]) metrics.tiempo_hasta_corte_movil_ms[y] = Math.round(await gotoCut(page, y));
await gotoCut(page, 1947);
await shot(page, 'movil-1947');
// toque real sobre una unidad
await gotoCut(page, 1869);
const tapPt = await page.evaluate(() => {
  const el = document.querySelector('[data-unit-id="1869-99000"]');
  const b = el.getBBox();
  for (let gx = 1; gx <= 15; gx++) for (let gy = 1; gy <= 15; gy++) {
    const p = new DOMPoint(b.x + (b.width * gx) / 16, b.y + (b.height * gy) / 16);
    if (el.isPointInFill(p)) { const s = p.matrixTransform(el.getScreenCTM()); const hit = document.elementFromPoint(s.x, s.y); if (hit === el) return { x: s.x, y: s.y }; }
  }
});
await page.touchscreen.tap(tapPt.x, tapPt.y);
await page.waitForSelector('[data-testid=map-unit-card]', { timeout: 5000 }).catch(() => {});
ok('móvil: un toque sobre el mapa selecciona la unidad', !!(await page.$('[data-testid=map-unit-card]')));
await shot(page, 'movil-1869-unidad');
await page.click('[data-testid=map-unit-card] button.link');
await sleep(300);
ok('móvil: «Ver atributos» abre la hoja con la ficha', !!(await page.$('[data-testid=unit-card]')));
// Fase 5A: la hoja se apoya DEBAJO del escenario fijo; no tapa el mapa ni la línea de tiempo.
const sheetGeo = await page.evaluate(() => ({ stageBottom: document.querySelector('[data-testid=stage]').getBoundingClientRect().bottom, sheetTop: document.querySelector('.panel').getBoundingClientRect().top, stageH: Math.round(document.querySelector('[data-testid=stage]').getBoundingClientRect().height) }));
ok('móvil: con la hoja abierta el escenario (mapa + línea de tiempo) queda a la vista sin ser tapado', sheetGeo.sheetTop >= sheetGeo.stageBottom - 1, JSON.stringify(sheetGeo));
await shot(page, 'movil-1869-ficha');
await page.click('.panel__handle');
await sleep(200);
metrics.fluidez_movil_cpu4x_2010 = null;
await gotoCut(page, 2010);
const mbox = await (await page.$('.map__svg')).boundingBox();
metrics.fluidez_movil_cpu4x_2010 = await frameStats(page, async () => {
  for (let i = 0; i < 6; i++) { await page.click('button[aria-label="Acercar"]'); await sleep(120); }
  await page.touchscreen.touchStart(mbox.x + 200, mbox.y + 200);
  for (let i = 0; i < 30; i++) { await page.touchscreen.touchMove(mbox.x + 200 + i * 4, mbox.y + 200 + i * 3); await sleep(16); }
  await page.touchscreen.touchEnd();
  for (let i = 0; i < 6; i++) { await page.click('button[aria-label="Alejar"]'); await sleep(120); }
});
console.log('  fluidez móvil (CPU ×4):', JSON.stringify(metrics.fluidez_movil_cpu4x_2010));
metrics.memoria_movil = await heap(page);
ok('móvil: sin errores de consola en toda la sesión', page.errors.length === 0, page.errors.join(' | '));
await page.close();

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log('\n── Métricas ──\n' + JSON.stringify(metrics, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ results, metrics }, null, 2));
process.exit(failed.length ? 1 : 0);

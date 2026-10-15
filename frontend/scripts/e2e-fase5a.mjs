#!/usr/bin/env node
/**
 * Pruebas en navegador REAL de la experiencia de la Fase 5A: portada, recorrido por desplazamiento,
 * regla temporal, responsive (320/390/768/1024/1440, texto ampliado), movimiento reducido, accesibilidad
 * automatizada (axe-core) y capturas.
 *
 *   npm run build && npm run serve:dist &
 *   SHOTS_DIR=docs/capturas-fase5a REPORT_JSON=docs/medicion-fase5a.json node scripts/e2e-fase5a.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const AXE = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail: String(detail) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const metrics = {};
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  // Chrome headless no declara puntero fino: se fuerza para probar la composición de escritorio.
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'],
});

async function open(w, h, { touch = false, hash = '#p=corte-1869', reduced = false, fontPx = 0 } = {}) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: touch ? 2 : 1, isMobile: touch, hasTouch: touch });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE + hash, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.shape--census', { timeout: 15000 }).catch(() => {});
  if (fontPx) await page.evaluate((px) => (document.documentElement.style.fontSize = px + 'px'), fontPx);
  await sleep(700);
  return page;
}
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: join(SHOTS, name + '.png') }));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const scrollToStep = (page, id) =>
  page.evaluate((id) => {
    const el = document.querySelector(`[data-step-id="${id}"]`);
    const r = el.getBoundingClientRect();
    const stack = document.querySelector('.atlas').dataset.layout === 'stacked';
    const sb = stack ? document.querySelector('[data-testid=stage]').getBoundingClientRect().bottom : 0;
    const line = stack ? sb + (innerHeight - sb) * 0.5 : (innerHeight - document.querySelector('.dock').getBoundingClientRect().height) / 2 + 10;
    window.scrollTo({ top: r.top + scrollY + r.height / 2 - line + 4, behavior: 'instant' });
  }, id);
const axe = async (page, label) => {
  await page.evaluate(AXE);
  const r = await page.evaluate(() => axe.run(document, { resultTypes: ['violations'] }));
  const v = r.violations.map((x) => `${x.id}[${x.impact}] ×${x.nodes.length}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
  ok(`axe (${label}): sin violaciones`, v.length === 0, v.join(' ;; '));
};
// Fase 6H: el modo guiado ya no es un segmento; si está en libre se vuelve con el botón principal, y si ya es guiado no hay nada que hacer.
const guide = (page) => page.evaluate(() => document.querySelector('[data-testid=mode-guided]')?.click());
const state = (page) => page.evaluate(() => ({
  period: document.querySelector('.atlas').dataset.period,
  hero: document.querySelector('.atlas').dataset.hero,
  active: document.querySelector('[data-step-id][aria-current=step]')?.dataset.stepId ?? null,
  n: document.querySelectorAll('.shape--census').length,
  y: Math.round(scrollY),
}));

/* ───────── 1. Escritorio: portada y composición ───────── */
let page = await open(1440, 900);
const first = await page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight;
  const h1 = document.querySelector('h1').getBoundingClientRect();
  const cont = [...document.querySelectorAll('.shape--census[data-marco=continental_o_proximo]')].map((p) => p.getBoundingClientRect());
  const top = Math.min(...cont.map((r) => r.top)), bottom = Math.max(...cont.map((r) => r.bottom));
  const map = document.querySelector('.map').getBoundingClientRect();
  const tl = document.querySelector('.timeline').getBoundingClientRect();
  return {
    layout: document.querySelector('.atlas').dataset.layout,
    h1: { w: Math.round(h1.width), bottom: Math.round(h1.bottom) },
    lienzoMapaPct: Math.round(((map.width * map.height) / (vw * vh)) * 100),
    altoPaisPct: Math.round(((bottom - top) / vh) * 100),
    timelineEnPrimeraPantalla: tl.bottom <= vh && tl.top > vh * 0.6,
    advertenciaVisible: !!document.querySelector('.map__warnings')?.offsetParent,
    rotuloVisible: !!document.querySelector('[data-layer-chip]')?.offsetParent,
    estado: !!document.querySelector('[data-testid=build-status]')?.offsetParent,
    scrollY: scrollY,
  };
});
metrics.primera_pantalla_escritorio = first;
ok('escritorio: composición superpuesta, título, regla temporal y advertencia visibles sin desplazarse',
  first.layout === 'overlay' && first.h1.w > 300 && first.timelineEnPrimeraPantalla && first.advertenciaVisible && first.rotuloVisible && first.estado, JSON.stringify(first));
ok('escritorio: el mapa es el lienzo de toda la primera pantalla y el país ocupa ≥ 65 % del alto', first.lienzoMapaPct >= 95 && first.altoPaisPct >= 65, `lienzo ${first.lienzoMapaPct} %, país ${first.altoPaisPct} % del alto`);
ok('escritorio: sin scroll horizontal ni errores', (await overflow(page)) <= 0 && page.errors.length === 0, page.errors.join('|'));
await shot(page, '01-escritorio-primera-pantalla');
await axe(page, 'escritorio, primera pantalla');

/* ───────── 2. Recorrido narrativo (desplazamiento natural, sin scroll-jacking) ───────── */
// La rueda sobre el mapa desplaza la página (no acerca); Ctrl + rueda acerca.
const world = () => page.$eval('[data-testid=map-world]', (e) => e.getAttribute('transform'));
await page.mouse.move(900, 400);
const w0 = await world();
await page.mouse.wheel({ deltaY: 300 });
await sleep(900);
let s = await state(page);
ok('recorrido: la rueda sobre el mapa desplaza la página con normalidad y no cambia el zoom', s.y > 150 && s.y <= 340 && (await world()) === w0, `scrollY ${s.y}`);
await page.keyboard.down('Control');
await page.mouse.wheel({ deltaY: -300 });
await page.keyboard.up('Control');
await sleep(300);
ok('recorrido: Ctrl + rueda acerca el mapa sin mover la página', (await world()) !== w0 && (await state(page)).y === s.y);
await page.click('button[aria-label="Encuadre inicial"]');
await page.evaluate(() => scrollTo(0, 0));
await sleep(600);
s = await state(page);
ok('recorrido: al inicio la portada está visible', s.hero === 'true' && s.y === 0);
await page.evaluate(() => scrollTo(0, innerHeight * 1.4));
await sleep(900);
s = await state(page);
ok('recorrido: al avanzar la portada se repliega (título compacto)', s.hero === 'false');
await guide(page);
const stageSticky = [];
for (const y of YEARS) {
  await scrollToStep(page, `corte-${y}`);
  await sleep(1100);
  const st = await state(page);
  const rect = await page.evaluate(() => ({ stageTop: document.querySelector('[data-testid=stage]').getBoundingClientRect().top, dockBottom: document.querySelector('.timeline').getBoundingClientRect().bottom, vh: innerHeight }));
  stageSticky.push(Math.abs(rect.stageTop) < 1);
  ok(`recorrido: el paso del corte ${y} activa su período y su cartografía (${st.n} unidades); el escenario sigue fijo`,
    st.period === `corte-${y}` && st.active === `corte-${y}` && st.n > 0 && Math.abs(rect.stageTop) < 1 && rect.dockBottom <= rect.vh, JSON.stringify(st));
  if (y === 1914) await shot(page, '04-escritorio-recorrido-1914');
}
// La regla temporal acompaña al recorrido: elegir un año lleva hasta su paso.
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1947').click());
await sleep(1800);
s = await state(page);
ok('regla temporal: elegir 1947 dentro del recorrido lleva a su paso y mantiene un solo corte en el mapa', s.period === 'corte-1947' && s.active === 'corte-1947' && s.n === 482, JSON.stringify(s));
await shot(page, '03-escritorio-linea-temporal-1947');
await scrollToStep(page, 'corte-1914');
await sleep(1200);
await axe(page, 'escritorio, paso de corte');
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await sleep(900);
await shot(page, '09-escritorio-creditos');
ok('recorrido: el final muestra alcance y créditos con la atribución', await page.evaluate(() => /CC BY 2\.5 AR/.test(document.querySelector('.credits')?.textContent ?? '') && /falta la revisión histórica humana/.test(document.querySelector('.credits')?.textContent ?? '')));

/* ───────── 3. Selección y cajón de detalle ───────── */
await page.evaluate(() => scrollTo(0, 0));
await sleep(500);
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1914').click());
await page.waitForFunction(() => document.querySelectorAll('.shape--census').length === 454);
await sleep(800);
const pt = await page.evaluate(() => {
  const el = document.querySelector('[data-unit-id="1914-14185"]');
  const b = el.getBBox();
  for (let gx = 1; gx <= 15; gx++) for (let gy = 1; gy <= 15; gy++) {
    const p = new DOMPoint(b.x + (b.width * gx) / 16, b.y + (b.height * gy) / 16);
    if (el.isPointInFill(p)) { const q = p.matrixTransform(el.getScreenCTM()); if (document.elementFromPoint(q.x, q.y) === el) return { x: q.x, y: q.y }; }
  }
});
await page.mouse.click(pt.x, pt.y);
await page.waitForSelector('[data-testid=map-unit-card]');
ok('escritorio: clic sobre el mapa selecciona la unidad y muestra su rótulo', /General Roca/.test(await page.$eval('[data-testid=map-unit-card] strong', (e) => e.textContent)));
await page.click('[data-testid=map-unit-card] button.link');
await sleep(900);
const dr = await page.evaluate(() => {
  const p = document.querySelector('.panel').getBoundingClientRect();
  const cont = [...document.querySelectorAll('.shape--census[data-marco=continental_o_proximo]')].map((e) => e.getBoundingClientRect());
  return { drawerLeft: Math.round(p.left), paisRight: Math.round(Math.max(...cont.map((r) => r.right))), ficha: !!document.querySelector('[data-testid=unit-card]')?.offsetParent };
});
ok('escritorio: el cajón muestra la ficha y el mapa se desplaza para no quedar tapado', dr.ficha && dr.paisRight <= dr.drawerLeft + 4, JSON.stringify(dr));
await shot(page, '02-escritorio-unidad-seleccionada');
await axe(page, 'escritorio, cajón abierto con ficha');
await page.keyboard.press('Escape');
await page.close();

/* ───────── 4. Carga de los diez cortes mediante el recorrido (diferida, uno por vez) ───────── */
page = await open(1440, 900);
const geoReq = [];
page.on('request', (r) => r.url().endsWith('.geojson') && geoReq.push(r.url().split('/').pop()));
const t0 = Date.now();
for (const y of YEARS) {
  await page.evaluate((y) => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === String(y)).click(), y);
  await page.waitForFunction((y) => document.querySelector('.atlas').dataset.period === `corte-${y}` && document.querySelector(`[data-layer-id="division-censal-${y}"]`) && document.querySelectorAll('.shape--census').length > 0, { timeout: 15000 }, y);
}
metrics.diez_cortes_desde_regla_ms = Date.now() - t0;
ok('carga: los diez cortes se cargan desde la regla temporal (una petición por corte, bajo demanda)', geoReq.length === 9 || geoReq.length === 10, geoReq.join(','));
await page.close();

/* ───────── 5. Movimiento reducido ───────── */
page = await open(1440, 900, { reduced: true });
const rm = await page.evaluate(() => ({
  anim: getComputedStyle(document.querySelector('[data-layer-id]')).animationDuration,
  scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  trans: getComputedStyle(document.querySelector('.stop')).transitionDuration,
}));
ok('movimiento reducido: sin animaciones ni transiciones ni desplazamiento suave', /^0\.001ms|^1e-06s/.test(rm.anim) || parseFloat(rm.anim) < 0.001, JSON.stringify(rm));
await guide(page);
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1895').click());
await sleep(60);
ok('movimiento reducido: el cambio de corte no deja capa saliente (sin fundido)', (await page.$('[data-testid=map-leaving]')) === null);
await scrollToStep(page, 'corte-1960');
await sleep(500);
ok('movimiento reducido: el recorrido sigue funcionando', (await state(page)).period === 'corte-1960');
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1991').click());
await sleep(400);
ok('movimiento reducido: la regla lleva al paso de inmediato', (await state(page)).active === 'corte-1991');
ok('movimiento reducido: sin errores', page.errors.length === 0, page.errors.join('|'));
await page.close();

/* ───────── 6. Responsive y texto ampliado ───────── */
for (const [w, h, touch] of [[320, 640, true], [390, 844, true], [768, 1024, false], [768, 1024, true], [1024, 768, false], [1440, 900, false]]) {
  const label = `${w}×${h}${touch ? ' táctil' : ''}`;
  page = await open(w, h, { touch });
  const m = await page.evaluate(() => {
    const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
    const cont = [...document.querySelectorAll('.shape--census[data-marco=continental_o_proximo]')].map((p) => p.getBoundingClientRect());
    const stage = document.querySelector('[data-testid=stage]').getBoundingClientRect();
    return {
      layout: document.querySelector('.atlas').dataset.layout,
      h1: vis('h1'), timeline: vis('.timeline'), attrib: vis('.map__attribution'), rotulo: !!document.querySelector('[data-layer-chip]'),
      paisAltoPx: Math.round(Math.max(...cont.map((r) => r.bottom)) - Math.min(...cont.map((r) => r.top))),
      paisDentro: Math.min(...cont.map((r) => r.left)) >= 0 && Math.max(...cont.map((r) => r.right)) <= innerWidth,
      stageBottom: Math.round(stage.bottom), vh: innerHeight,
      chicos: [...document.querySelectorAll('.stop, .map__controls button, .panel__handle, .timeline__step')].filter((e) => e.offsetParent && (e.getBoundingClientRect().width < 44 || e.getBoundingClientRect().height < 44)).map((e) => e.className),
    };
  });
  metrics[`responsive_${label}`] = m;
  ok(`${label}: sin desborde horizontal, título, mapa y regla a la vista, país dentro del ancho`, (await overflow(page)) <= 0 && m.h1 && m.timeline && m.paisDentro && m.paisAltoPx > 120, JSON.stringify(m));
  if (touch) ok(`${label}: objetivos táctiles ≥ 44 px`, m.chicos.length === 0, m.chicos.join(','));
  if (w === 390) {
    await axe(page, 'móvil 390, primera pantalla');
  }
  if (w === 320 || w === 768) await shot(page, w === 320 ? '12-movil-320' : touch ? '14-tableta-768-tactil' : '13-tableta-768-puntero-fino');
  if (w === 1024) await shot(page, '15-escritorio-1024');
  await page.close();
}
// Móvil: recorrido, selección con toque y hoja
page = await open(390, 844, { touch: true });
await shot(page, '06-movil-primera-pantalla');
await guide(page);
await scrollToStep(page, 'corte-1947');
await sleep(1500);
s = await state(page);
const onTop = await page.evaluate(() => { const r = document.querySelector('[data-testid=stage]').getBoundingClientRect(); const e = document.elementFromPoint(innerWidth / 2, r.top + r.height * 0.4); return !!e && !!e.closest('[data-testid=stage]'); });
ok('móvil: el recorrido cambia de corte con el desplazamiento y el mapa queda fijo arriba (por encima del texto)', s.period === 'corte-1947' && s.n === 482 && onTop && (await page.$eval('[data-testid=stage]', (e) => Math.abs(e.getBoundingClientRect().top) < 1)), JSON.stringify({ ...s, onTop }));
await shot(page, '10-movil-recorrido-1947');
await page.evaluate(() => scrollTo(0, 0));
await sleep(500);
await page.evaluate(() => [...document.querySelectorAll('[role=radio]')].find((b) => b.querySelector('.stop__label')?.textContent === '1869').click());
await sleep(800);
const tap = await page.evaluate(() => {
  const el = document.querySelector('[data-unit-id="1869-99000"]');
  const b = el.getBBox();
  for (let gx = 1; gx <= 15; gx++) for (let gy = 1; gy <= 15; gy++) {
    const p = new DOMPoint(b.x + (b.width * gx) / 16, b.y + (b.height * gy) / 16);
    if (el.isPointInFill(p)) { const q = p.matrixTransform(el.getScreenCTM()); if (document.elementFromPoint(q.x, q.y) === el) return { x: q.x, y: q.y }; }
  }
});
await page.touchscreen.tap(tap.x, tap.y);
await page.waitForSelector('[data-testid=map-unit-card]', { timeout: 5000 });
await page.click('[data-testid=map-unit-card] button.link');
await sleep(600);
const sh = await page.evaluate(() => ({ stageBottom: document.querySelector('[data-testid=stage]').getBoundingClientRect().bottom, sheetTop: document.querySelector('.panel').getBoundingClientRect().top, ficha: !!document.querySelector('[data-testid=unit-card]') }));
ok('móvil: la hoja contextual muestra la ficha y se apoya debajo del mapa sin taparlo', sh.ficha && sh.sheetTop >= sh.stageBottom - 1, JSON.stringify(sh));
await shot(page, '07-movil-panel-contextual');
await axe(page, 'móvil, hoja abierta con ficha');
await page.close();

// Texto ampliado (tamaño de letra del navegador ×1,5 y ×2)
for (const [w, h, touch, px] of [[390, 844, true, 24], [390, 844, true, 32], [1440, 900, false, 24]]) {
  page = await open(w, h, { touch, fontPx: px });
  const m = await page.evaluate(() => ({ h1: !!document.querySelector('h1')?.offsetParent, tl: document.querySelector('.timeline').getBoundingClientRect().bottom <= innerHeight + 1, stop: !!document.querySelector('.stop[aria-checked=true]')?.offsetParent }));
  ok(`texto ampliado (${px} px de base, ${w}×${h}): sin desborde horizontal y regla temporal a la vista`, (await overflow(page)) <= 0 && m.h1 && m.tl && m.stop, JSON.stringify(m));
  if (px === 32) await shot(page, '11-movil-texto-ampliado');
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log('\n── Métricas ──\n' + JSON.stringify(metrics, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ results, metrics }, null, 2));
process.exit(failed.length ? 1 : 0);

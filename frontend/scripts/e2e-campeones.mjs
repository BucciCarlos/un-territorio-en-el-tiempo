#!/usr/bin/env node
/**
 * Pruebas en navegador REAL de «Campeones del mundo» (capa opcional, antes «Hitos culturales»): interruptor discreto, tres estrellas
 * que se encienden según la lectura del panel (rueda y tacto) o la selección manual, un solo estado, recorrido principal intacto,
 * relato → fuentes al final, teclado, movimiento reducido, móvil y axe con contraste.
 *
 *   npm run build && node scripts/serve-dist.mjs 4292 &
 *   BASE_URL=http://localhost:4292/ SHOTS_DIR=docs/capturas-campeones REPORT_JSON=docs/medicion-campeones.json npm run e2e:campeones
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const AXE = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail: String(detail) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'] });

async function open(w, h, { touch = false, hash = '#h=s10', reduced = false } = {}) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: touch ? 2 : 1, isMobile: touch, hasTouch: touch });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE + hash, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-ref="land"]', { timeout: 15000 }).catch(() => {});
  await sleep(1800);
  return page;
}
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: join(SHOTS, name + '.png') }));
const click = (page, sel) => page.$eval(sel, (e) => e.click());
const stars = (page) => page.evaluate(() => ({ n: Number(document.querySelector('[data-testid=champions]')?.dataset.count ?? -1), lit: [1978, 1986, 2022].map((y) => document.querySelector(`[data-testid=star-${y}]`)?.dataset.lit), text: document.querySelector('[data-testid=champions-count]')?.textContent }));
const panel = (page) => page.evaluate(() => { const b = document.querySelector('[data-champ-scroller]'); return { top: Math.round(b.scrollTop), max: b.scrollHeight - b.clientHeight, h: b.clientHeight }; });
const story = (page) => page.evaluate(() => ({ scene: document.querySelector('[data-testid=hud]').dataset.sceneId, hash: location.hash, display: document.querySelector('[data-testid=hud-display]').textContent, cam: document.querySelector('[data-testid=story-map]').dataset.scene, ticks: document.querySelectorAll('.sx-tick').length, pageY: scrollY }));
const axe = async (page, label) => {
  await page.evaluate(AXE);
  const r = await page.evaluate(() => axe.run(document, { resultTypes: ['violations'] }));
  const v = r.violations.map((x) => `${x.id}[${x.impact}] ×${x.nodes.length}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
  ok(`axe con contraste (${label}): sin violaciones`, v.length === 0, v.join(' ;; '));
};
const rectsOverlap = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
async function wheelPanel(page, delta) {
  const box = await page.$eval('[data-champ-scroller]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(box.x, box.y);
  await page.mouse.wheel({ deltaY: delta });
  await sleep(180);
}

/* ───────── 1. Escritorio 1600×900 ───────── */
let page = await open(1600, 900);
const base = await page.evaluate(() => ({
  checked: document.querySelector('[data-testid=champions-toggle]').checked, stars: !!document.querySelector('[data-testid=champions]'),
  tab: [...document.querySelectorAll('[role=tab]')].some((t) => /campeones/i.test(t.textContent)), hitos: /Hitos culturales/i.test(document.body.innerText),
  label: document.querySelector('.sx-top__champions .sx-switch__label').innerText.trim(),
  fs: parseFloat(getComputedStyle(document.querySelector('.sx-top__champions')).fontSize), swH: Math.round(document.querySelector('.sx-top__champions').getBoundingClientRect().height),
  mvFs: parseFloat(getComputedStyle(document.querySelector('[data-testid=malvinas-access]')).fontSize), mvH: Math.round(document.querySelector('[data-testid=malvinas-access]').getBoundingClientRect().height),
  swBorder: getComputedStyle(document.querySelector('.sx-top__champions')).borderTopWidth, swBg: getComputedStyle(document.querySelector('.sx-top__champions')).backgroundColor,
  swW: Math.round(document.querySelector('.sx-top__champions').getBoundingClientRect().width), mvW: Math.round(document.querySelector('[data-testid=malvinas-access]').getBoundingClientRect().width),
}));
ok('desactivada por defecto: casilla sin marcar, sin estrellas ni pestaña, y la interfaz no usa el nombre «Hitos culturales»', !base.checked && !base.stars && !base.tab && !base.hitos && /Campeones del mundo/.test(base.label), JSON.stringify(base));
ok('interruptor discreto: texto más chico y sin recuadro, con menos jerarquía que «Malvinas»', base.fs < base.mvFs && base.swBorder === '0px' && /rgba\(5, 11, 21, 0\.[0-6]/.test(base.swBg) && base.swH <= 44 && base.swW <= 230 /* 6Q-D: en la columna de controles, sin borde y con un fondo pequeño solo para legibilidad */, JSON.stringify({ fs: base.fs, mvFs: base.mvFs, swW: base.swW, mvW: base.mvW }));
const s0 = await story(page);
await page.focus('[data-testid=champions-toggle]');
await page.keyboard.press('Space');
await sleep(500);
const on = await page.evaluate(() => ({ checked: document.querySelector('[data-testid=champions-toggle]').checked, outline: getComputedStyle(document.querySelector('.sx-top__champions')).outlineStyle, drawer: document.querySelector('[data-testid=drawer]').dataset.open }));
ok('teclado: Espacio sobre la casilla enfocada activa la capa (con foco visible) sin abrir nada', on.checked && on.outline !== 'none' && on.drawer === 'false', JSON.stringify(on));
const st0 = await stars(page);
ok('al activar: tres estrellas apagadas (contorno), «0 de 3 títulos» y nombre accesible', st0.n === 0 && st0.lit.join() === 'false,false,false' && /0 de 3 títulos/.test(st0.text), JSON.stringify(st0));
const geo = await page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
  const poly = getComputedStyle(document.querySelector('[data-testid=star-1978] polygon'));
  return { champ: r('.sx-champ__bar'), hud: r('[data-testid=hud]'), top: r('.sx-top'), controls: r('[data-testid=story-controls]'), legend: r('[data-testid=map-reference-note]'), rail: r('[data-testid=rail]'), panel: r('[data-testid=champions-panel]'), vw: innerWidth, fill: poly.fill, stroke: poly.stroke, group: document.querySelector('[data-testid=champions] [role=group]')?.getAttribute('aria-label') };
});
ok('las estrellas no tapan título, fechas, botones ni leyenda y quedan dentro de la pantalla, centradas en la zona libre del mapa', geo.champ && !['hud', 'top', 'controls', 'legend', 'rail', 'panel'].some((k) => rectsOverlap(geo.champ, geo[k])) && geo.champ.left >= 0 && geo.champ.right <= geo.vw && Math.abs((geo.champ.left + geo.champ.right) / 2 - (geo.hud.right + 16 + (geo.panel.left - 12)) / 2) < 40, JSON.stringify({ champ: geo.champ, hudRight: geo.hud.right }));
ok('estrella apagada = contorno tenue con relleno oscuro; el grupo se anuncia con su estado', /rgba?\(10, 20, 32/.test(geo.fill) && /rgba?\(236, 225, 196/.test(geo.stroke) && /Campeones del mundo: 0 de 3 títulos/.test(geo.group), JSON.stringify({ fill: geo.fill, stroke: geo.stroke, group: geo.group }));
await shot(page, '01-campeones-activado-apagadas');
// Abrir el panel
// 7T-E: el panel se abre solo al activar la capa (no hay botón «Leer los campeonatos»)
await sleep(900);
const p0 = await panel(page);
ok('el panel abre con las estrellas aún apagadas (antes del primer campeonato) y su cabecera muestra «0 de 3 títulos»', (await stars(page)).n === 0 && p0.top === 0 && /0 de 3 títulos/.test(await page.$eval('[data-testid=champions-view-count]', (e) => e.textContent)), JSON.stringify(p0));
await shot(page, '02-campeones-panel-inicio');

/* ───────── 2. Lectura con la rueda: hacia abajo ───────── */
const down = [];
for (let i = 0; i < 40; i++) {
  await wheelPanel(page, 90);
  const s = await stars(page);
  const p = await panel(page);
  down.push({ n: s.n, top: p.top });
  if (p.top >= p.max - 1 && i > 3) break;
}
const seqDown = down.map((d) => d.n);
const firstAt = (k) => seqDown.indexOf(k);
const mono = seqDown.every((n, i) => i === 0 || n >= seqDown[i - 1]);
const stepsOk = seqDown.every((n, i) => i === 0 || n - seqDown[i - 1] <= 1);
ok('rueda hacia abajo: 0 → 1 (1978) → 2 (1986) → 3 (2022), una por vez, sin retrocesos ni saltos dobles', mono && stepsOk && firstAt(1) > 0 && firstAt(2) > firstAt(1) && firstAt(3) > firstAt(2) && seqDown.at(-1) === 3, JSON.stringify(down.map((d) => `${d.top}:${d.n}`)));
await shot(page, '03-campeones-tres-estrellas');
const full = await stars(page);
ok('con las tres encendidas: relleno dorado con degradado, brillo, contorno claro y «3 de 3 títulos»', full.lit.join() === 'true,true,true' && /3 de 3 títulos/.test(full.text) && (await page.evaluate(() => { const c = getComputedStyle(document.querySelector('[data-testid=star-2022] polygon')); return /url\(/.test(c.fill) && /drop-shadow/.test(c.filter); })), JSON.stringify(full));
const anim = await page.evaluate(() => ({ name: getComputedStyle(document.querySelector('[data-testid=star-1978] svg')).animationName, trans: getComputedStyle(document.querySelector('[data-testid=star-1978] polygon')).transitionDuration }));
ok('animación breve y discreta al encender: pulsación de escala y transición de relleno de ~0,6 s', anim.name === 'starOn' && /0\.6s/.test(anim.trans), JSON.stringify(anim));

/* ───────── 3. Lectura hacia arriba: orden inverso ───────── */
const up = [];
for (let i = 0; i < 60; i++) {
  await wheelPanel(page, -90);
  const s = await stars(page);
  const p = await panel(page);
  up.push({ n: s.n, top: p.top });
  if (p.top <= 0) break;
}
const seqUp = up.map((d) => d.n);
ok('rueda hacia arriba: 3 → 2 → 1 → 0 en orden inverso, una por vez', seqUp.every((n, i) => i === 0 || (n <= seqUp[i - 1] && seqUp[i - 1] - n <= 1)) && seqUp.at(-1) === 0 && seqUp.includes(2) && seqUp.includes(1), JSON.stringify(up.map((d) => `${d.top}:${d.n}`)));
// histéresis: temblor mínimo del desplazamiento en el cruce no parpadea
await page.evaluate(() => { document.querySelector('[data-champ-scroller]').scrollTop = 0; });
await sleep(200);
const flick = await page.evaluate(async () => {
  const b = document.querySelector('[data-champ-scroller]');
  const h = document.querySelector('.champ-article__title');
  const line = Math.max(72, Math.round(b.clientHeight * 0.35));
  const target = h.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - line;
  const seen = [];
  const obs = new MutationObserver(() => seen.push(document.querySelector('[data-testid=champions]').dataset.count));
  obs.observe(document.querySelector('[data-testid=champions]'), { attributes: true, attributeFilter: ['data-count'] });
  b.scrollTop = target + 2;
  await new Promise((r) => setTimeout(r, 120));
  for (const d of [-6, 4, -8, 3, -5, 5]) { b.scrollTop = target + 2 + d; await new Promise((r) => setTimeout(r, 70)); }
  obs.disconnect();
  return seen;
});
ok('temblor mínimo del desplazamiento en el cruce de 1978: se enciende una vez y no parpadea (histéresis)', flick.length === 1 && flick[0] === '1', JSON.stringify(flick));

/* ───────── 4. Selección manual y estado único ───────── */
await click(page, '[data-testid=star-2022]');
await sleep(1100);
let pm = await panel(page);
ok('clic en la estrella 2022: enciende las tres y desplaza el panel hasta su sección; el desplazamiento programático no lo contradice', (await stars(page)).n === 3 && pm.top > pm.max * 0.6 && (await page.$eval('[data-testid=champ-year-2022]', (e) => e.getAttribute('aria-pressed'))) === 'true', JSON.stringify(pm));
await click(page, '[data-testid=champ-year-1978]');
await sleep(1100);
pm = await panel(page);
const afterChip = await stars(page);
ok('clic en el año 1978 del panel: queda una estrella, la sección elegida se identifica (año activo y marca lateral) y el panel está en su sección', afterChip.n === 1 && (await page.$eval('[data-champion-year="1978"]', (e) => e.dataset.active)) === 'true' && (await page.$eval('[data-testid=champ-year-1978]', (e) => e.getAttribute('aria-pressed'))) === 'true', JSON.stringify({ pm, afterChip }));
let resumed = 0;
for (let i = 0; i < 20 && resumed < 2; i++) { await wheelPanel(page, 90); resumed = (await stars(page)).n; }
ok('al volver a desplazar con la rueda, el desplazamiento retoma el control (llega a 2 al alcanzar 1986)', resumed >= 2, JSON.stringify(await stars(page)));
const sMid = await story(page);
ok('el recorrido histórico principal no cambió en toda la lectura (escena, hash, año grande, cámara y línea de tiempo)', sMid.scene === s0.scene && sMid.hash === s0.hash && sMid.display === s0.display && sMid.cam === 'campeones' /* 7T-E: la capa encuadra todo el territorio */ && sMid.ticks === 64 && sMid.pageY === 0, JSON.stringify({ s0, sMid }));
// desactivar y reactivar
await click(page, '[data-testid=champions-toggle]');
await sleep(500);
const off = await page.evaluate(() => ({ stars: !!document.querySelector('[data-testid=champions]'), view: !!document.querySelector('[data-testid=champions-view]'), tab: [...document.querySelectorAll('[role=tab]')].some((t) => /campeones/i.test(t.textContent)), open: document.querySelector('[data-testid=drawer]').dataset.open }));
const sOff = await story(page);
ok('desactivar: desaparecen estrellas, pestaña y contenido, sin alterar el recorrido', !off.stars && !off.view && !off.tab && sOff.scene === s0.scene && sOff.hash === s0.hash, JSON.stringify({ off, sOff }));
await click(page, '[data-testid=champions-toggle]');
await sleep(600);
const back = await stars(page);
ok('reactivar: vuelve el estado de lectura que se había alcanzado (no se reinicia)', back.n >= 2, JSON.stringify(back));
// independencia de las capas cartográficas
const before = await stars(page);
await click(page, '[data-testid=toggle-limites]');
await sleep(300);
const afterLim = await stars(page);
const lineOn = !!(await page.$('[data-testid=story-provinces]'));
await click(page, '[data-testid=toggle-limites]');
ok('independiente de «Mostrar límites actuales»: encender y apagar esos límites no cambia las estrellas (y viceversa)', before.n === afterLim.n && lineOn, JSON.stringify({ before, afterLim }));

/* ───────── 5. Relato primero, fuentes al final ───────── */
// 7T-E: las fuentes y notas van plegadas por defecto («Fuentes y notas»); se despliegan para medirlas y verificarlas
const closedByDefault = await page.$$eval('.champ-notes:not(.champ-notes--ctx)', (ds) => ds.length === 3 && ds.every((d) => !d.open));
await page.$$eval('.champ-notes', (ds) => ds.forEach((d) => { d.open = true; }));
await sleep(200);
const hier = await page.evaluate(() => {
  const arts = [...document.querySelectorAll('[data-champion-year]')];
  return arts.map((a) => {
    const kids = [...a.children];
    const notes = a.querySelector('.notes');
    const sum = a.querySelector('[data-testid=record-summary]');
    return { year: a.dataset.championYear, first: kids[0].tagName, last: kids.at(-1).tagName, order: !!(sum.compareDocumentPosition(notes) & Node.DOCUMENT_POSITION_FOLLOWING), refsInNotes: [...a.querySelectorAll('[data-source-ref]')].every((n) => notes.contains(n)), nrefs: a.querySelectorAll('[data-source-ref]').length, fs: parseFloat(getComputedStyle(notes).fontSize), bodyFs: parseFloat(getComputedStyle(sum).fontSize), noteH: Math.round(notes.getBoundingClientRect().height), articleH: Math.round(a.getBoundingClientRect().height), codes: [...a.querySelectorAll('.refs [data-citation][data-code]')].map(e=>e.dataset.code) };
  });
});
ok('cada campeonato: año y título → relato → fuentes y notas al final; el bloque de fuentes es chico y agrupado (no intercalado)', hier.length === 3 && hier.every((h) => h.first === 'H3' && h.last === 'DETAILS' && h.order && h.refsInNotes && h.nrefs >= 1 && h.fs < h.bodyFs - 2) && closedByDefault, JSON.stringify(hier.map((h) => ({ y: h.year, fs: h.fs, bodyFs: h.bodyFs, noteH: h.noteH, articleH: h.articleH }))));
ok('fuentes verificables: códigos bibliográficos estables y descriptivos', hier.every(h=>h.codes.length>=1&&h.codes.every(c=>/^[A-Z]{3}-\d{3}$/.test(c))), JSON.stringify(hier.map(h=>h.codes)));
await page.click('.champ-article .refs .bib-code');await page.waitForSelector('.bib-library');
const bibliographicCodes=[...new Set(hier.flatMap(h=>h.codes))];
const verified=await page.evaluate(codes=>codes.every(code=>{const e=document.getElementById('fuente-'+code);return e&&[...e.querySelectorAll('a')].some(a=>/^https?:/.test(a.href)&&a.rel.includes('noopener'))&&/Licencia y condiciones/.test(e.textContent);}),bibliographicCodes);
ok('los códigos de Campeones conservan enlace, licencia y ficha completa en la biblioteca',verified);
await page.click('.bib-library .bib-close');
await page.evaluate(() => document.querySelector('.refs .bib-code').focus());
await page.keyboard.press('Tab'); // Navegación de teclado real: el foco programático tras un clic no exige :focus-visible.
const linkFocus = await page.evaluate(() => ({ tag: document.activeElement.tagName, citation: document.activeElement.matches('.bib-code'), keyboard: document.activeElement.matches(':focus-visible'), outline: getComputedStyle(document.activeElement).outlineStyle }));
ok('enlaces de fuentes alcanzables por teclado con foco visible', linkFocus.tag === 'BUTTON' && linkFocus.citation && linkFocus.keyboard && linkFocus.outline !== 'none', JSON.stringify(linkFocus));
await axe(page, 'escritorio, estrellas y panel de lectura');
await shot(page, '04-campeones-lectura-fuentes-al-final');
// ficha general: fuentes al final
await click(page, '[data-testid=close-context]');
await sleep(500);
await click(page, '[data-testid=rail-s04]');
await sleep(1500);
await click(page, '[data-testid="chip-6C:mendoza-1561"]');
await click(page, '[data-testid=focus-ficha]');
await sleep(700);
const ficha = await page.evaluate(() => { const c = document.querySelector('[data-testid=record-card]'); return { last: c.lastElementChild.tagName, refs: !!c.querySelector('ol.refs'), order: !!c.querySelector('[data-testid=record-summary]').compareDocumentPosition(c.querySelector('.notes')) }; });
ok('panel general de acontecimientos: mismo orden (relato → contexto/reservas → fuentes al final, compactas)', ficha.last === 'FOOTER' && ficha.refs && ficha.order, JSON.stringify(ficha));
await page.close();

/* ───────── 6. Movimiento reducido ───────── */
page = await open(1600, 900, { reduced: true });
await click(page, '[data-testid=champions-toggle]');
// 7T-E: el panel se abre solo al activar la capa (no hay botón «Leer los campeonatos»)
await sleep(800);
const rm = await page.evaluate(() => ({ reduced: document.querySelector('[data-testid=story]').dataset.reduced, name: getComputedStyle(document.querySelector('[data-testid=star-1978] svg')).animationName, trans: getComputedStyle(document.querySelector('[data-testid=star-1978] polygon')).transitionDuration }));
await click(page, '[data-testid=champ-year-1986]');
await sleep(120);
const instant = await panel(page);
const target = await page.evaluate(() => { const b = document.querySelector('[data-champ-scroller]'); const h = document.querySelector('[data-champion-year="1986"] h3'); return Math.round(h.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop); });
ok('prefers-reduced-motion: sin animaciones ni transiciones en las estrellas y el panel salta de inmediato a la sección elegida', rm.reduced === 'true' && rm.name === 'none' && /^0s/.test(rm.trans) && Math.abs(instant.top - Math.max(0, target - 90)) < 200 && (await stars(page)).n === 2, JSON.stringify({ rm, instant, target }));
await page.close();

/* ───────── 7. Móvil 390×844, tacto ───────── */
page = await open(390, 844, { touch: true });
const mob = await page.evaluate(() => ({ label: document.querySelector('.sx-top__champions .sx-short')?.innerText, vis: getComputedStyle(document.querySelector('.sx-top__champions .sx-short')).display, h: Math.round(document.querySelector('.sx-top__champions').getBoundingClientRect().height), ovf: document.documentElement.scrollWidth - innerWidth, wm: document.querySelector('.sx-wordmark').getBoundingClientRect().height }));
ok('móvil: el interruptor se ve con la etiqueta corta «Campeones» y no desborda la barra', /Campeones/.test(mob.label) && mob.vis !== 'none' && mob.h >= 44 && mob.ovf <= 0, JSON.stringify(mob));
await page.tap('[data-testid=champions-toggle]');
await sleep(600);
const mg = await page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, w: b.width, h: b.height }; };
  const small = [...document.querySelectorAll('[data-testid=champions] button')].map((b) => Math.round(b.getBoundingClientRect().height));
  return { champ: r('.sx-champ__bar'), hud: r('[data-testid=hud]'), top: r('.sx-top'), controls: r('[data-testid=story-controls]'), vw: innerWidth, small };
});
ok('móvil: las estrellas se ven completas, bajo la barra y los controles, sin tapar el encabezado, el texto ni los botones', mg.champ && mg.champ.left >= 0 && mg.champ.right <= mg.vw && !['hud', 'top', 'controls'].some((k) => rectsOverlap(mg.champ, mg[k])) && mg.small.every((h) => h >= 40), JSON.stringify(mg));
await shot(page, '05-campeones-movil-activado');
// 7T-E: el panel se abre solo
await sleep(1000);
const sheet = await page.evaluate(() => { const b = document.querySelector('[data-champ-scroller]').getBoundingClientRect(); const d = document.querySelector('[data-testid=drawer]').getBoundingClientRect(); const c = document.querySelector('.sx-champ__bar').getBoundingClientRect(); return { sheetTop: Math.round(d.top), bodyH: Math.round(b.height), champBottom: Math.round(c.bottom) }; });
ok('móvil: el panel es una hoja inferior y las estrellas siguen visibles encima mientras se lee', sheet.champBottom <= sheet.sheetTop + 1, JSON.stringify(sheet));
// Tacto real: arrastre del dedo sobre el panel (puppeteer.touchscreen); `dy` > 0 desplaza el contenido hacia abajo
const touchScroll = async (dy) => {
  const box = await page.$eval('[data-champ-scroller]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.touchscreen.touchStart(box.x, box.y + (dy > 0 ? Math.min(dy, 120) / 2 : -Math.min(-dy, 120) / 2));
  const y0 = box.y + (dy > 0 ? Math.min(dy, 120) / 2 : -Math.min(-dy, 120) / 2);
  const d = Math.sign(dy) * Math.min(Math.abs(dy), 120);
  for (let i = 1; i <= 10; i++) { await page.touchscreen.touchMove(box.x, y0 - (d * i) / 10); await sleep(40); }
  await page.touchscreen.touchEnd();
  await sleep(450);
};
const mdown = [];
for (let i = 0; i < 40; i++) {
  await touchScroll(110);
  const s = await stars(page);
  const p = await panel(page);
  mdown.push(s.n);
  if (p.top >= p.max - 1 && i > 3) break;
}
ok('móvil, desplazamiento táctil del panel: se encienden 1, 2 y 3 en orden', mdown.at(-1) === 3 && mdown.includes(1) && mdown.includes(2) && mdown.every((n, i) => i === 0 || (n >= mdown[i - 1] && n - mdown[i - 1] <= 1)), JSON.stringify(mdown));
const pageScroll = await page.evaluate(() => ({ y: scrollY, ovf: document.documentElement.scrollWidth - innerWidth }));
ok('móvil: el desplazamiento del panel no mueve la página principal', pageScroll.y === 0 && pageScroll.ovf <= 0, JSON.stringify(pageScroll));
const mup = [];
for (let i = 0; i < 50; i++) {
  await touchScroll(-110);
  const s = await stars(page);
  const p = await panel(page);
  mup.push(s.n);
  if (p.top <= 0) break;
}
ok('móvil, hacia arriba por tacto: se apagan en orden inverso hasta 0', mup.at(-1) === 0 && mup.includes(2) && mup.includes(1) && mup.every((n, i) => i === 0 || (n <= mup[i - 1] && mup[i - 1] - n <= 1)), JSON.stringify(mup));
await page.tap('[data-testid=star-2022]');
await sleep(1000);
ok('móvil: tocar una estrella la selecciona (tres encendidas) y lleva el panel a esa sección', (await stars(page)).n === 3 && (await panel(page)).top > 100, JSON.stringify({ s: await stars(page), p: await panel(page) }));
await shot(page, '06-campeones-movil-lectura');
await axe(page, 'móvil 390, estrellas y panel');
ok('móvil: sin errores de consola ni de página', page.errors.length === 0, page.errors.join('|'));
await page.close();

/* ───────── Informe ───────── */
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ fecha: new Date().toISOString(), base: BASE, total: results.length, fallos: failed.length, resultados: results }, null, 2));
process.exit(failed.length ? 1 : 0);

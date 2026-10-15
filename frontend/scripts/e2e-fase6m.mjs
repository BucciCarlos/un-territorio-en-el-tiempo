#!/usr/bin/env node
/**
 * Pruebas en navegador REAL de la Fase 6M (jerarquía cartográfica: presencia indígena difusa, ciudades de referencia, «Mostrar límites actuales» independiente, correcciones 6L, guiado/libre, censos, Malvinas, móvil) sobre las de 6J (acontecimientos, cámara por 6I, símbolos, capa cultural apagada): portada, escenas, cámara (vuelo, recuperación,
 * movimiento reducido), navegación por botones, línea de tiempo y teclado, cajón de contexto, rigor cartográfico (qué se
 * dibuja y qué se descarga), responsive, texto ampliado, accesibilidad automatizada (axe-core CON contraste) y capturas.
 *
 *   npm run build && node scripts/serve-dist.mjs 4292 &
 *   BASE_URL=http://localhost:4292/ SHOTS_DIR=docs/capturas-fase6m REPORT_JSON=docs/medicion-fase6m.json npm run e2e:fase6m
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
const metrics = {};
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail: String(detail) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', // Chrome headless no declara puntero fino: se fuerza para probar la composición de escritorio del modo censal.
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'] });

async function open(w, h, { touch = false, hash = '', reduced = false, fontPx = 0, requests = null } = {}) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  if (requests) page.on('request', (r) => requests.push(r.url()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: touch ? 2 : 1, isMobile: touch, hasTouch: touch });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE + hash, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-ref="land"]', { timeout: 15000 }).catch(() => {});
  if (fontPx) await page.evaluate((px) => (document.documentElement.style.fontSize = px + 'px'), fontPx);
  await settle(page);
  return page;
}
const camera = (page) => page.$eval('[data-testid=story-map]', (e) => ({ camera: e.dataset.camera, zoom: Number(e.dataset.zoom), frame: e.dataset.frame, scene: e.dataset.scene }));
const settle = async (page, timeout = 6000) => {
  const t0 = Date.now();
  await sleep(150);
  while (Date.now() - t0 < timeout) {
    const c = await camera(page).catch(() => null);
    if (c && c.camera !== 'flying') break;
    await sleep(80);
  }
  await sleep(250);
};
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: join(SHOTS, name + '.png') }));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const scene = (page) => page.$eval('[data-testid=hud]', (e) => e.dataset.sceneId).catch(() => null);
const click = (page, sel) => page.$eval(sel, (e) => e.click());
const axe = async (page, label) => {
  await page.evaluate(AXE);
  const r = await page.evaluate(() => axe.run(document, { resultTypes: ['violations'] }));
  const v = r.violations.map((x) => `${x.id}[${x.impact}] ×${x.nodes.length}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
  ok(`axe con contraste (${label}): sin violaciones`, v.length === 0, v.join(' ;; '));
};

/* ───────── 1. Escritorio 1920×1080: portada ───────── */
const requests = [];
let page = await open(1920, 1080, { requests });
const cover = await page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight;
  const r = (s) => document.querySelector(s)?.getBoundingClientRect();
  const svg = r('[data-testid=story-svg]'), c = r('[data-testid=cover]'), land = r('[data-ref=land]');
  return {
    h1: document.querySelector('h1')?.textContent,
    mapaPct: Math.round((svg.width * svg.height) / (vw * vh) * 100),
    textoPct: Math.round((c.width * c.height) / (vw * vh) * 100),
    paisAltoPct: Math.round((land.height / vh) * 100),
    hayHud: !!document.querySelector('[data-testid=hud]'),
    hayCensales: document.querySelectorAll('.shape--census,[data-unit-id]').length,
    cta: document.querySelector('[data-testid=cover-start]')?.textContent.trim(),
    estado: !!document.querySelector('[data-testid=build-status]')?.offsetParent,
    leyenda: document.querySelector('[data-testid=map-reference-note]')?.textContent,
  };
});
metrics.portada_1920 = cover;
ok('portada: título, invitación a una historia y ningún tablero (sin unidades censales)', /un territorio en el tiempo/i.test(cover.h1) && /comenzar/i.test(cover.cta) && !cover.hayHud && cover.hayCensales === 0, JSON.stringify(cover));
ok('portada: el mapa ocupa toda la composición (≥ 95 %), el texto menos de un tercio y el país ≥ 60 % del alto', cover.mapaPct >= 95 && cover.textoPct <= 33 && cover.paisAltoPct >= 60, `mapa ${cover.mapaPct} %, texto ${cover.textoPct} %, país ${cover.paisAltoPct} % del alto`);
ok('portada: estado «en revisión» y aclaración «contorno de referencia, no frontera» visibles', cover.estado && /no es frontera de época/i.test(cover.leyenda) && /sin geometría verificada/i.test(cover.leyenda));
ok('portada: sin scroll horizontal ni errores', (await overflow(page)) <= 0 && page.errors.length === 0, page.errors.join('|'));
await shot(page, '01-escritorio-portada');
await axe(page, 'portada 1920');
const cartoReq = requests.filter((u) => /\.geojson/.test(u)).map((u) => u.replace(BASE, ''));
ok('portada: solo se descarga la silueta de referencia (1 geojson); nada de 5G ni de 5H', cartoReq.length === 1 && /1869\.geojson$/.test(cartoReq[0]) && !requests.some((u) => /research|cartografia-historica|editorial-v2|territorios-1884|provincias-actuales/i.test(u)), cartoReq.join(', '));

/* ───────── 2. Recorrido completo con botones: 30 escenas 6G ───────── */
await click(page, '[data-testid=cover-start]');
await settle(page);
const ids = [];
for (let i = 0; i < 30; i++) {
  ids.push(await scene(page));
  if (i < 29) {
    await click(page, '[data-testid=nav-next]');
    await settle(page);
  }
}
ok('navegación: «Siguiente» recorre las 30 escenas (7 capítulos: 20 escenas + 10 pasos de Malvinas) en orden y se deshabilita en la última',
  ids.length === 30 && ids[0] === 's01' && ids.at(-1) === 'malvinas-10' && new Set(ids).size === 30 && ids.indexOf('malvinas-01') === ids.indexOf('s18') - 1 && (await page.$eval('[data-testid=nav-next]', (b) => b.disabled)), ids.join(' '));
for (let i = 0; i < 29; i++) await click(page, '[data-testid=nav-prev]');
await settle(page);
ok('navegación: «Anterior» vuelve a la primera escena y se deshabilita', (await scene(page)) === 's01' && (await page.$eval('[data-testid=nav-prev]', (b) => b.disabled)));
const sc1 = await page.evaluate(() => ({
  kicker: document.querySelector('[data-testid=hud-kicker]').textContent, badge: document.querySelector('[data-testid=hud-badge]').textContent,
  prov: !!document.querySelector('[data-testid=story-provinces]'), pressed: document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked'),
}));
ok('6G: la escena 1 declara capítulo, «propuesta en revisión · no aprobada» y los límites actuales parten ocultos (interruptor «Mostrar límites actuales» apagado)', /Capítulo 1 de 7/.test(sc1.kicker) && /(propuesta en revisión|borrador pendiente) · no aprobada/i.test(sc1.badge) && !sc1.prov && sc1.pressed === 'false', JSON.stringify(sc1));

/* ───────── 3. Límites actuales de referencia: interruptor propio ───────── */
await click(page, '[data-testid=rail-s16]'); // capítulo 6: vista general y límites actuales encendidos por defecto
await settle(page);
const overviewK = (await camera(page)).zoom;
const pv = await page.evaluate(() => {
  const el = document.querySelector('[data-testid=story-provinces]');
  const cs = el && getComputedStyle(el);
  const labels = [...document.querySelectorAll('[data-testid=story-province-labels] text')].map((t) => t.textContent);
  const sw = document.querySelector('[data-testid=toggle-limites]');
  return { exists: !!el, width: cs && parseFloat(cs.strokeWidth), op: cs && parseFloat(cs.strokeOpacity), labels, legend: document.querySelector('[data-testid=legend-provinces]')?.textContent, checked: sw.getAttribute('aria-checked'), role: sw.getAttribute('role'), name: sw.getAttribute('aria-label') };
});
ok('límites actuales: donde se cuenta el paso de territorios a provincias (cap. 6) vienen encendidos, con rótulos y leyenda «divisiones actuales / nunca las de la época»; el control es un interruptor accesible',
  pv.exists && pv.width >= 1.2 && pv.op >= 0.7 && (pv.labels.includes('Buenos Aires') || pv.labels.includes('Córdoba')) && pv.labels.length >= 6 && /divisiones actuales/i.test(pv.legend) && /nunca las de la época/i.test(pv.legend) && pv.checked === 'true' && pv.role === 'switch' && /Mostrar límites actuales/.test(pv.name), JSON.stringify(pv));
await shot(page, '02-escritorio-limites-actuales-s16');
await click(page, '[data-testid=toggle-limites]');
await sleep(150);
ok('límites actuales: «Mostrar límites actuales» los apaga por completo (línea, rótulos y leyenda)', !(await page.$('[data-testid=story-provinces]')) && !(await page.$('[data-testid=legend-provinces]')) && !(await page.$('[data-testid=story-province-labels]')));
await click(page, '[data-testid=toggle-limites]');
await sleep(150);
ok('límites actuales: se vuelven a mostrar', !!(await page.$('[data-testid=story-provinces]')));

/* ───────── 4. Cámara: documentos 5D dentro de las escenas ───────── */
await click(page, '[data-testid=rail-s10]'); // 6I: destino Pilar actual (referencia contextual)
const flight = await page.evaluate(
  () => new Promise((resolve) => {
    const map = document.querySelector('[data-testid=story-map]');
    const t0 = performance.now(); const zs = []; const gaps = []; let last = t0;
    const step = (now) => {
      zs.push(Number(map.dataset.zoom)); gaps.push(now - last); last = now;
      if (map.dataset.camera !== 'flying' && now - t0 > 300) return resolve({ zs, gaps, ms: Math.round(now - t0) });
      if (now - t0 > 8000) return resolve({ zs, gaps, ms: 8000, timeout: true });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }),
);
const cam1 = await camera(page);
const maxGap = Math.max(...flight.gaps.slice(1));
const fps = Math.round((flight.gaps.length / flight.ms) * 1000);
metrics.vuelo_pilar = { ms: flight.ms, cuadros: flight.gaps.length, fps, maxGapMs: Math.round(maxGap), zoomInicial: overviewK, zoomFinal: cam1.zoom };
ok('cámara: al pasar de la vista general a la escena 10 la cámara VUELA hasta su destino 6I (Pilar actual, referencia contextual)', cam1.frame === 'focus' && cam1.camera === 'framed' && cam1.zoom > overviewK * 3 && new Set(flight.zs.map((z) => z.toFixed(2))).size > 5 && !flight.timeout, JSON.stringify(metrics.vuelo_pilar));
ok('cámara: el vuelo es fluido (sin cuadros de más de 120 ms) y dura entre 0,9 y 2,7 s', maxGap < 120 && flight.ms >= 800 && flight.ms <= 2700, `máx. intervalo ${Math.round(maxGap)} ms, ${flight.ms} ms, ${fps} cuadros/s (Chrome sin GPU, con provincias)`);
const ring = await page.evaluate(() => {
  const r = document.querySelector('[data-testid=story-ring] circle')?.getBoundingClientRect();
  const hud = document.querySelector('[data-testid=hud]').getBoundingClientRect();
  const rail = document.querySelector('[data-testid=rail]').getBoundingClientRect();
  return r && { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), right: Math.round(hud.right), railTop: Math.round(rail.top), label: document.querySelector('[data-testid=story-ring]').textContent, paths: document.querySelectorAll('[data-testid=story-ring] path').length };
});
ok('cámara: el anillo queda en la zona libre, rotulado «referencia actual» (no «emplazamiento») y sin trazados', ring && ring.cx > ring.right && ring.cy < ring.railTop && /Pilar/.test(ring.label) && /referencia actual/i.test(ring.label) && ring.paths === 0, JSON.stringify(ring));
const sceneK = cam1.zoom;
await click(page, '[data-testid="chip-5D:pacto-pilar-1820"]');
await settle(page);
const focusTxt = await page.$eval('[data-testid=hud-focus]', (e) => e.textContent);
ok('escena: el acontecimiento en foco muestra su fecha, título, síntesis y su destino 6I (referencia actual, no emplazamiento)', /23 de febrero de 1820/.test(focusTxt) && /terminar la guerra/.test(focusTxt) && /Referencia actual: Pilar/.test(focusTxt), focusTxt.slice(0, 120));
await shot(page, '03-escritorio-documento-en-foco-pilar');
await click(page, '[data-testid=focus-clear]');
await settle(page);
ok('cámara: «Volver a la escena» recupera el destino de la escena y su rótulo de referencia actual', Math.abs((await camera(page)).zoom - sceneK) / sceneK < 0.05 && /referencia actual/i.test(await page.$eval('[data-testid=story-ring]', (e) => e.textContent)));
await click(page, '[data-testid=rail-s11]');
await settle(page);
const ov11 = await camera(page);
ok('cámara: la escena 11 vuela a Santa Fe actual (referencia contextual) y lo rotula como tal', ov11.frame === 'focus' && /Referencia actual: Santa Fe.*no es el emplazamiento histórico/.test(await page.$eval('[data-testid=hud-place]', (e) => e.textContent)), JSON.stringify(ov11));
await click(page, '[data-testid=rail-s09]');
await settle(page);
const s09 = await camera(page);
ok('cámara: la escena 9 (sin destino en 6I) queda en la vista general, sin anillo y se declara pausa documental', s09.frame === 'overview' && !(await page.$('[data-testid=story-ring]')) && /Pausa documental/.test(await page.$eval('[data-testid=hud-place]', (e) => e.textContent)), JSON.stringify(s09));
await click(page, '[data-testid=rail-s04]');
await settle(page);
await click(page, '[data-testid="chip-6C:mendoza-1561"]');
await settle(page);
const mz = await page.evaluate(() => ({ ring: document.querySelector('[data-testid=story-ring]')?.textContent, focus: document.querySelector('[data-testid=hud-focus]')?.textContent, scene: document.querySelector('[data-testid=story-map]').dataset.scene }));
ok('cámara: un acontecimiento de 6C (Mendoza 1561) lleva la cámara a su destino 6I con su clase y muestra fecha y síntesis', /Mendoza/.test(mz.ring) && /referencia actual/.test(mz.ring) && /2 de marzo de 1561/.test(mz.focus) && /no es el emplazamiento histórico/.test(mz.focus) && mz.scene === 's04:6C:mendoza-1561', JSON.stringify(mz));
const ibatinScene = await page.$eval('[data-testid=story-map]', (e) => e.dataset.scene);
await click(page, '[data-testid="chip-6C:tucuman-ibatín-1565"]');
await sleep(300);
const ib = await page.evaluate(() => ({ scene: document.querySelector('[data-testid=story-map]').dataset.scene, note: document.querySelector('[data-testid=hud-focus-place]').textContent }));
ok('cámara: un acontecimiento sin localización 6I (Ibatín) no lleva la cámara a ningún lugar (vuelve al encuadre de la escena) y lo dice', ib.scene === 's04' && /Localización pendiente/.test(ib.note) && !(await page.$('[data-testid=story-ring] [data-x]')), JSON.stringify({ ...ib, antes: ibatinScene }));
await shot(page, '11-escritorio-lugar-de-referencia-s04');
await click(page, '[data-testid=rail-s11]');
await settle(page);
for (const id of ['acuerdo-san-nicolas-1852', 'constitucion-1853']) {
  await click(page, `[data-testid="chip-5D:${id}"]`);
  await settle(page);
  const c = await camera(page);
  ok(`cámara: ${id} se encuadra regionalmente (zoom ${c.zoom.toFixed(1)} × la vista general ${overviewK.toFixed(2)})`, c.frame === 'focus' && c.zoom > overviewK * 2.5, JSON.stringify(c));
}
await click(page, '[data-testid=rail-s12]');
await settle(page);
await click(page, '[data-testid="chip-5D:pacto-flores-1859"]');
await settle(page);
await shot(page, '04-escritorio-hito-1859-flores');
// recuperación tras mover la cámara
await click(page, '[aria-label="Acercar"]');
await sleep(200);
ok('cámara: acercar a mano pasa a cámara libre y habilita «Volver al encuadre»', (await camera(page)).camera === 'free' && !(await page.$eval('[data-testid=cam-scene]', (b) => b.disabled)));
await click(page, '[data-testid=cam-overview]');
await settle(page);
ok('cámara: «Vista general» recupera el encuadre completo del país', Math.abs((await camera(page)).zoom - overviewK) / overviewK < 0.02);
await click(page, '[data-testid=cam-scene]');
await settle(page);
ok('cámara: «Volver al encuadre» devuelve la cámara al lugar de la escena', (await camera(page)).zoom > overviewK * 2.5);
await page.mouse.move(1100, 450);
await page.mouse.down();
await page.mouse.move(1000, 400, { steps: 6 });
await page.mouse.up();
await sleep(200);
ok('cámara: arrastrar el mapa lo desplaza (cámara libre)', (await camera(page)).camera === 'free');
const kBefore = (await camera(page)).zoom;
await page.mouse.wheel({ deltaY: -400 });
await sleep(300);
ok('cámara: la rueda acerca el mapa', (await camera(page)).zoom > kBefore);
// navegación rápida: la cámara nunca bloquea; gana la última pulsación
await click(page, '[data-testid=rail-s09]');
await settle(page);
for (let i = 0; i < 4; i++) {
  await click(page, '[data-testid=nav-next]');
  await sleep(110);
}
await settle(page, 9000);
const rapid = await camera(page);
ok('navegación rápida: 4 pulsaciones seguidas durante el vuelo no bloquean ni dejan la cámara a medias', rapid.camera === 'framed' && rapid.scene === 's13' && (await scene(page)) === 's13', JSON.stringify(rapid));

/* ───────── 5. Capítulos, línea de tiempo y Malvinas ───────── */
await click(page, '[data-testid=rail-cap-6]');
await settle(page);
const per = await page.evaluate(() => ({
  tone: document.querySelector('[data-testid=story]').dataset.tone,
  display: document.querySelector('[data-testid=hud-display]').textContent,
  current: document.querySelector('[aria-current=step]')?.dataset.testid,
  passed: document.querySelectorAll('.sx-seg[data-passed=true]').length,
  ticks: document.querySelectorAll('.sx-tick').length,
  nested: document.querySelectorAll('.sx-tick[data-nested=true]').length,
  segs: document.querySelectorAll('.sx-seg').length,
  hash: location.hash,
}));
ok('capítulos: elegir el capítulo VI cambia atmósfera, fecha, marca y avance; la línea integra 7 capítulos, 30 escenas (10 de ellas pasos de Malvinas)', per.tone === '6' && /1951/.test(per.display) && per.current === 'rail-s16' && per.passed === 5 && per.segs === 7 && per.ticks === 30 && per.nested === 10 && per.hash === '#h=s16', JSON.stringify(per));
await page.keyboard.press('ArrowRight');
await sleep(300);
ok('teclado: → avanza a la escena siguiente', (await scene(page)) === 's17');
await page.keyboard.press('End');
await sleep(300);
ok('teclado: Fin salta al último paso de Malvinas', (await scene(page)) === 'malvinas-10');
await page.keyboard.press('Home');
await sleep(300);
ok('teclado: Inicio vuelve a la primera escena', (await scene(page)) === 's01');
await click(page, '[data-testid=malvinas-access]');
await settle(page);
const mv = await page.evaluate(() => ({ scene: document.querySelector('[data-testid=hud]').dataset.sceneId, frame: document.querySelector('[data-testid=story-map]').dataset.frame, hl: !!document.querySelector('[data-testid=story-malvinas]'), text: document.querySelector('[data-testid=hud]').textContent.replace(/1869/g, '') }));
ok('Malvinas: acceso propio desde la barra; cámara sobre la unidad rotulada; posiciones atribuidas por separado y sin banderas', mv.scene === 'malvinas-01' && mv.frame === 'focus' && mv.hl && /La Argentina reclama soberanía; la administración efectiva británica/.test(mv.text), mv.text.slice(0, 200));
await shot(page, '05-escritorio-malvinas-paso-1');
await click(page, '[data-testid=rail-malvinas-06]');
await settle(page);
ok('Malvinas: el paso de 1982 avisa que entra en el tiempo de una guerra y permite saltarlo', /entra en el tiempo de una guerra/i.test(await page.$eval('[data-testid=hud-gate]', (e) => e.textContent)));
await shot(page, '06-escritorio-malvinas-aviso-guerra');
await click(page, '[data-testid=gate-skip]');
await settle(page);
ok('Malvinas: «Saltar» lleva a «Volver a hablar» (paso 9)', (await scene(page)) === 'malvinas-09');

/* ───────── 5b. Símbolos, «Campeones del mundo» y Malvinas regional (6J) ───────── */
await click(page, '[data-testid=rail-s09]');
await settle(page);
await click(page, '[data-testid=open-symbols]');
await sleep(800);
const sym = await page.evaluate(() => ({ symbols: document.querySelectorAll('[data-symbol]').length, imgs: document.querySelectorAll('img,picture,canvas').length, note: document.querySelector('[data-testid=symbols-noimage]')?.textContent, text: document.querySelector('[data-testid=symbols-view]')?.textContent }));
ok('símbolos: bandera, himno y escudo con línea de tiempo tipográfica (1816, 1818, 1944, 1985, 2010), sin una sola imagen y explicando por qué', sym.symbols === 3 && sym.imgs === 0 && /ninguna tiene fidelidad, procedencia y derechos/.test(sym.note) && /1818-02-25/.test(sym.text) && /Decreto 10\.302\/44/.test(sym.text), JSON.stringify({ n: sym.symbols, imgs: sym.imgs }));
await shot(page, '08-escritorio-simbolos');
await page.keyboard.press('Escape');
await sleep(700);
const cultural0 = await page.evaluate(() => ({ checked: document.querySelector('[data-testid=champions-toggle]').checked, stars: !!document.querySelector('[data-testid=champions]'), ticks: document.querySelectorAll('.sx-tick').length, tab: [...document.querySelectorAll('[role=tab]')].some((t) => /campeones/i.test(t.textContent)) }));
await click(page, '[data-testid=champions-toggle]');
await sleep(400);
const sceneBeforeCult = await scene(page);
await click(page, '[data-testid=champions-open]');
await sleep(900);
const cult = await page.evaluate(() => ({ years: [...document.querySelectorAll('[data-champion-year]')].map((a) => a.dataset.championYear), ticks: document.querySelectorAll('.sx-tick').length, text: document.querySelector('[data-testid=champions-view]')?.textContent, imgs: document.querySelectorAll('img').length, scene: document.querySelector('[data-testid=hud]').dataset.sceneId, lit: document.querySelector('[data-testid=champions]').dataset.count }));
ok('Campeones del mundo: desactivada por defecto; al activarla ofrece 1978, 1986 y 2022 (con el contexto de la dictadura) sin tocar la historia territorial ni usar imágenes',
  !cultural0.checked && !cultural0.stars && !cultural0.tab && cultural0.ticks === 30 && cult.years.join() === '1978,1986,2022' && cult.lit === '0' && cult.ticks === 30 && /dictadura|terrorismo de Estado/.test(cult.text) && cult.imgs === 0 && cult.scene === sceneBeforeCult, JSON.stringify({ cultural0, cult: { years: cult.years, ticks: cult.ticks, lit: cult.lit, scene: cult.scene } }));
await shot(page, '09-escritorio-campeones-del-mundo');
await click(page, '[data-testid=champions-toggle]');
await page.keyboard.press('Escape');
await sleep(500);
ok('Campeones del mundo: se vuelve a apagar y desaparecen estrellas y pestaña', !(await page.$('[data-testid=champions]')) && !(await page.$('[data-testid=champions-view]')));
await click(page, '[data-testid=rail-malvinas-04]');
await settle(page);
const k04 = (await camera(page)).zoom;
await click(page, '[data-testid=rail-malvinas-10]');
await settle(page);
const m10 = await page.evaluate(() => ({ zoom: Number(document.querySelector('[data-testid=story-map]').dataset.zoom), ring: !!document.querySelector('[data-testid=story-ring]'), place: document.querySelector('[data-testid=hud-place]').textContent }));
ok('Malvinas 10: vista regional honesta (sin anillo ni puntos en mar abierto) que dice qué queda fuera del encuadre', m10.zoom < k04 / 2 && !m10.ring && /fuera del encuadre/.test(m10.place) && /no hay geometría confiable/.test(m10.place), JSON.stringify(m10).slice(0, 220));
await shot(page, '10-escritorio-malvinas-vista-regional');
await click(page, '[data-testid=rail-malvinas-07]');
await settle(page);
const war = await page.evaluate(() => ({ chips: document.querySelectorAll('[data-testid=hud-events] [data-testid^=chip-]').length, more: !!document.querySelector('[data-testid=chips-more]'), text: document.querySelector('[data-testid=hud]').textContent }));
ok('Malvinas 1982: tratamiento sobrio — acontecimientos con reservas, sin tropas ni trayectorias dibujadas (solo vista regional y puntos 6I)', war.chips === 6 && war.more && !/trayectoria|flecha/i.test(war.text), JSON.stringify({ chips: war.chips }));

/* ───────── 5c. Fase 6M: presencia indígena, ciudades, interruptores independientes, correcciones 6L ───────── */
const layerSnap = () => page.evaluate(() => ({
  lobes: [...document.querySelectorAll('.sx-area')].map((l) => `${l.dataset.region}:${l.dataset.state}`).join('|'),
  cities: [...document.querySelectorAll('.sx-city')].map((c) => c.dataset.testid).join('|'),
  areasOn: document.querySelector('[data-testid=toggle-pueblos]')?.getAttribute('aria-checked') ?? null,
  limitsOn: document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked'),
  hasLine: !!document.querySelector('[data-testid=story-provinces]'),
}));
// página nueva: sin elecciones previas de la persona, para medir los valores por defecto de s01
await page.close();
page = await open(1920, 1080, { hash: '#h=s01', requests });
const proto0 = await page.evaluate(() => ({ checked: document.querySelector('[data-testid=toggle-pueblos]').getAttribute('aria-checked'), label: document.querySelector('[data-testid=toggle-pueblos]').getAttribute('aria-label'), visible: [...document.querySelectorAll('.sx-area')].filter((l) => l.dataset.state !== 'hidden').length }));
ok('6P s01: el prototipo de manchas arranca APAGADO y rotulado «prototipo interno… sin respaldo documental» (no es evidencia)', proto0.checked === 'false' && proto0.visible === 0 && /prototipo interno.*sin respaldo documental/i.test(proto0.label), JSON.stringify(proto0));
await click(page, '[data-testid=toggle-pueblos]');
await sleep(500);
const s1 = await page.evaluate(() => {
  const g = document.querySelector('[data-testid=story-indigenous]');
  const ref = document.querySelector('[data-testid=story-reference]');
  const land = getComputedStyle(document.querySelector('[data-ref=land]'));
  return {
    ellipses: g.querySelectorAll('ellipse').length, paths: g.querySelectorAll('path,polygon,polyline').length,
    states: [...new Set([...g.querySelectorAll('ellipse')].map((e) => e.dataset.state))].join(), fill: g.querySelector('ellipse').getAttribute('fill'),
    labels: [...document.querySelectorAll('[data-testid=story-indigenous-labels] text')].map((t) => t.textContent),
    legend: document.querySelector('[data-testid=legend-areas]')?.textContent, tone: ref.dataset.tone, landDash: land.strokeDasharray, landOp: parseFloat(land.strokeOpacity),
    limits: document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked'), line: !!document.querySelector('[data-testid=story-provinces]'),
    areasSwitch: document.querySelector('[data-testid=toggle-pueblos]').getAttribute('aria-checked'), hist: document.querySelector('[data-testid=legend-historical]')?.textContent,
  };
});
metrics.s01_pueblos = s1;
ok('6M/6P s01: al pedir el prototipo se dibujan manchas difusas (elipses con degradado, sin trazados), rotuladas, con leyenda «prototipo interno de diseño… no son evidencia»', s1.ellipses >= 15 && s1.paths === 0 && s1.states === 'full' && /^url\(#sx-blob/.test(s1.fill) && s1.labels.length >= 5 && /prototipo interno de diseño/i.test(s1.legend) && /no son evidencia/i.test(s1.legend) && s1.areasSwitch === 'true', JSON.stringify({ ...s1, hist: undefined }));
ok('6M s01: el contorno actual es tenue (punteado, no domina) y los límites actuales están ocultos por defecto', s1.tone === 'faint' && s1.landDash !== 'none' && s1.landOp < 0.5 && s1.limits === 'false' && !s1.line, JSON.stringify({ tone: s1.tone, dash: s1.landDash, op: s1.landOp, limits: s1.limits }));
ok('6M s01: la leyenda separa categorías y declara que las jurisdicciones de época no se dibujan por falta de geometría verificada', /jurisdicciones de época/i.test(s1.hist) && /sin geometría verificada/i.test(s1.hist) && /no se dibujan/i.test(s1.hist), s1.hist);
await shot(page, '12-escritorio-pueblos-originarios-s01');
// independencia: encender y apagar los límites actuales no toca las capas históricas (y viceversa)
const before = await layerSnap();
await click(page, '[data-testid=toggle-limites]');
await sleep(250);
const on = await layerSnap();
const lineStyle = await page.$eval('[data-testid=story-provinces]', (e) => { const c = getComputedStyle(e); const alpha = (c.stroke.match(/[\d.]+/g) ?? []).map(Number)[3] ?? 1; return { w: parseFloat(c.strokeWidth), op: alpha * parseFloat(c.strokeOpacity), dash: c.strokeDasharray, tone: e.dataset.tone }; });
await shot(page, '13-escritorio-limites-actuales-tenues-s01');
await click(page, '[data-testid=toggle-limites]');
await sleep(250);
const off = await layerSnap();
ok('6M límites: encenderlos agrega SOLO líneas finas y tenues (≤ 0,9 px, opacidad ≤ 0,5, punteadas); apagarlos las quita por completo y conserva manchas, ciudades y leyenda histórica', before.hasLine === false && on.hasLine === true && off.hasLine === false && on.lobes === before.lobes && off.lobes === before.lobes && on.cities === before.cities && off.cities === before.cities && lineStyle.w <= 0.9 && lineStyle.op <= 0.5 && lineStyle.tone === 'faint' && lineStyle.dash !== 'none', JSON.stringify({ lineStyle, same: on.lobes === before.lobes }));
await click(page, '[data-testid=toggle-pueblos]');
await sleep(300);
const noAreas = await layerSnap();
ok('6M capas independientes: el prototipo apagado quita las manchas sin tocar los límites actuales ni las ciudades; son dos interruptores distintos', noAreas.areasOn === 'false' && /^(\w+:hidden\|?)+$/.test(noAreas.lobes) && noAreas.limitsOn === off.limitsOn && noAreas.cities === off.cities);
await click(page, '[data-testid=toggle-pueblos]');
await sleep(300);
// teclado real: Tab hasta el interruptor y Espacio
await page.focus('[data-testid=toggle-limites]');
await page.keyboard.press('Space');
await sleep(250);
const kb1 = await page.$eval('[data-testid=toggle-limites]', (e) => e.getAttribute('aria-checked'));
await page.keyboard.press('Enter');
await sleep(250);
const kb2 = await page.$eval('[data-testid=toggle-limites]', (e) => e.getAttribute('aria-checked'));
const focusRing = await page.$eval('[data-testid=toggle-limites]', (e) => { const c = getComputedStyle(e); return { outline: c.outlineStyle, w: parseFloat(c.outlineWidth), h: Math.round(e.getBoundingClientRect().height) }; });
ok('6M teclado: el interruptor se opera con Espacio y Enter, muestra foco visible y mide ≥ 44 px', kb1 === 'true' && kb2 === 'false' && focusRing.outline !== 'none' && focusRing.w >= 2 && focusRing.h >= 44, JSON.stringify({ kb1, kb2, focusRing }));
// persistencia entre escenas (límites actuales); el prototipo solo existe en s01
await click(page, '[data-testid=toggle-limites]'); // encender
const persist = [];
for (const id of ['s02', 's03', 's04']) {
  await click(page, '[data-testid=nav-next]');
  await settle(page);
  persist.push(await page.evaluate(() => ({ s: document.querySelector('[data-testid=hud]').dataset.sceneId, limits: document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked'), proto: !!document.querySelector('[data-testid=toggle-pueblos]'), line: !!document.querySelector('[data-testid=story-provinces]') })));
}
ok('6M persistencia: la elección de la persona (límites encendidos) se conserva al avanzar de s01 a s04, y el prototipo no se ofrece fuera de s01', persist.every((p) => p.limits === 'true' && p.line && !p.proto), JSON.stringify(persist));
// (el prototipo de manchas no se ofrece en s04)
await click(page, '[data-testid=toggle-limites]'); // límites apagados
await settle(page);
// s04: red de ciudades + regla de no superposición
const s4 = await page.evaluate(() => {
  const st = (r) => [...new Set([...document.querySelectorAll(`.sx-area[data-region=${r}]`)].map((e) => e.dataset.state))].join();
  const cities = [...document.querySelectorAll('.sx-city')].map((c) => ({ id: c.dataset.testid, kind: c.dataset.kind, text: c.textContent }));
  return {
    zonas: Object.fromEntries(['noa', 'cuyo', 'sierras', 'litoral', 'santiago', 'chaco', 'pampa', 'patagonia', 'tdf'].map((r) => [r, st(r)])),
    cities, ring: !!document.querySelector('[data-testid=story-ring]'), zoom: Number(document.querySelector('[data-testid=story-map]').dataset.zoom),
    legend: document.querySelector('[data-testid=map-reference-note]').textContent, display: document.querySelector('[data-testid=hud-display]').textContent,
  };
});
metrics.s04 = { ciudades: s4.cities.length, zoom: s4.zoom };
ok('6P s04: no se ofrece ni se dibuja el prototipo de manchas, y las ciudades no ocultan ni reemplazan a nadie (la presencia colonial no prueba desaparición)', s4.zonas.noa === '' && s4.zonas.chaco === '' && s4.cities.length >= 9, JSON.stringify(s4.zonas));
ok('6M s04: se ven las ciudades fundadas acumuladas (≥ 9) con su año, vista de conjunto sin anillo, y la leyenda aclara «ubicación actual, no el sitio histórico»; el intervalo corregido por 6L es 1561–1593',
  s4.cities.length >= 9 && s4.cities.some((c) => /Córdoba · 1573/.test(c.text)) && s4.cities.some((c) => c.kind === 'earlier') && !s4.ring && /ubicación actual, no el sitio histórico/.test(s4.legend) && /1561–1593/.test(s4.display), JSON.stringify({ n: s4.cities.length, display: s4.display }));
await shot(page, '14-escritorio-ciudades-s04');
// s05: pendiente (6L grupo B) y pueblos como capa opcional
await click(page, '[data-testid=nav-next]');
await settle(page);
const s5 = await page.evaluate(() => ({ pending: document.querySelector('[data-testid=hud-pending]')?.textContent, grupo: document.querySelector('[data-testid=hud-pending]')?.dataset.grupo, badge: document.querySelector('[data-testid=hud-badge]').textContent, tick: document.querySelector('[data-testid=rail-s05]').dataset.pending }));
ok('6M 6L: s05 (pendiente) se ve pendiente sin romper la escena — aviso «Qué falta», insignia de borrador y marca en la línea de tiempo —', s5.grupo === 'B' && /falta revisión especializada/.test(s5.pending) && /borrador pendiente/i.test(s5.badge) && s5.tick === 'B', JSON.stringify(s5));
await shot(page, '15-escritorio-escena-pendiente-s05');
await click(page, '[data-testid=rail-s13]');
await settle(page);
const s13 = await page.evaluate(() => ({ pending: document.querySelector('[data-testid=hud-pending]')?.dataset.grupo, synth: document.querySelector('[data-testid=hud-synthesis]').textContent, chips: document.querySelectorAll('[data-testid=hud-events]').length, tick: document.querySelector('[data-testid=rail-s13]').dataset.pending }));
ok('6M 6L: s13 sigue excluida — se muestra su título y fecha con aviso, sin desarrollo ni acontecimientos — y la navegación continúa', s13.pending === 'C' && /excluida de la propuesta pública/i.test(s13.synth) && s13.chips === 0 && s13.tick === 'C', JSON.stringify(s13));
await click(page, '[data-testid=nav-next]');
await settle(page);
ok('6M 6L: desde s13 se sigue a s14 sin romper el recorrido', (await scene(page)) === 's14');
await click(page, '[data-testid=rail-s02]');
await settle(page);
await click(page, '[data-testid="chip-6C:sancti-spiritu-1527"]');
await settle(page);
const sp = await page.$eval('[data-testid=hud-focus]', (e) => e.textContent);
ok('6M 6L chips: Sancti Spíritu lleva la fecha «1527» y la síntesis propuesta por 6L (Puerto Gaboto, fuerte de expedición), no la fecha «9 de mayo»', /1527/.test(sp) && /Puerto Gaboto/.test(sp) && !/9 de mayo/.test(sp), sp.slice(0, 160));
await click(page, '[data-testid=rail-malvinas-04]');
await settle(page);
const mv4 = await page.evaluate(() => ({ areasSwitch: !!document.querySelector('[data-testid=toggle-pueblos]'), tone: document.querySelector('[data-testid=story-reference]').dataset.tone, hist: document.querySelector('[data-testid=legend-historical]')?.textContent }));
ok('6M Malvinas: sin capa indígena ni jurisdicciones; contorno de referencia normal; se conservan las advertencias y reservas', !mv4.areasSwitch && mv4.tone === 'normal' && /no se dibujan/.test(mv4.hist), JSON.stringify(mv4));

/* ───────── 6. Cajón de contexto ───────── */
await click(page, '[data-testid=rail-s10]');
await settle(page);
await click(page, '[data-testid="chip-5D:pacto-pilar-1820"]');
await settle(page);
const kFrame = (await camera(page)).zoom;
await click(page, '[data-testid=open-context]');
await settle(page);
await sleep(700);
const dr = await page.evaluate(() => {
  const d = document.querySelector('[data-testid=drawer]').getBoundingClientRect();
  const ringEl = document.querySelector('[data-testid=story-ring] circle')?.getBoundingClientRect();
  return {
    open: document.querySelector('[data-testid=drawer]').dataset.open,
    left: Math.round(d.left), width: Math.round(d.width), vw: innerWidth,
    ringCx: ringEl && Math.round(ringEl.left + ringEl.width / 2),
    focusInside: document.querySelector('[data-testid=drawer]').contains(document.activeElement),
    tabs: [...document.querySelectorAll('[role=tab]')].map((t) => t.textContent),
    scene: !!document.querySelector('[data-testid=scene-tab]') || !!document.querySelector('[data-testid=hito-card]'),
    scrollLeft: document.querySelector('.sx').scrollLeft,
  };
});
ok('cajón: se abre a la derecha, recibe el foco, ofrece Escena · Ficha · Lectura · Período · Fuentes · Mapa y límites y la cámara recompone hacia la zona libre', dr.open === 'true' && dr.left + dr.width <= dr.vw + 1 && dr.focusInside && dr.tabs.join('|') === 'Escena|Ficha|Lectura|Período|Fuentes|Mapa y límites' && dr.ringCx < dr.left - 20 && dr.scrollLeft === 0, JSON.stringify(dr));
await shot(page, '07-escritorio-contexto-ficha');
await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].find((t) => t.textContent === 'Escena').click());
await sleep(200);
const sceneTab = await page.evaluate(() => ({
  gates: document.querySelector('[data-testid=scene-gates-note]')?.textContent, hechos: document.querySelectorAll('[data-testid=scene-hechos] [data-hecho-id]').length,
  review: [...document.querySelectorAll('[data-testid=scene-review] .badge')].map((b) => b.textContent),
}));
ok('cajón: «Escena» muestra los 5 hechos citados y el estado de revisión (todo pendiente / no aprobada)', /Ninguna revisión está aprobada/.test(sceneTab.gates) && sceneTab.hechos === 5 && sceneTab.review.length >= 4 && sceneTab.review.every((t) => /pendiente|no aprobada|no aplica/.test(t)), JSON.stringify(sceneTab));
await shot(page, '08-escritorio-contexto-escena');
await axe(page, 'escena con cajón abierto');
await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].find((t) => /Mapa/.test(t.textContent)).click());
const notes = await page.$eval('[data-testid=map-notes]', (e) => e.textContent);
ok('cajón: «Mapa y límites» declara las categorías (referencia actual, prototipo interno de manchas sin respaldo, jurisdicción de época sin geometría, ciudades), la evidencia de la escena y la atribución', /Límites actuales \(referencia\)/i.test(notes) && /no para decir cómo estaba dividido/.test(notes) && /Rodríguez|CC BY 2\.5/.test(notes) && /No se dibuja ninguna/.test(notes) && /Prototipo interno de diseño \(manchas\)/.test(notes) && /Evidencia geográfica de esta escena/.test(notes));
await page.keyboard.press('Escape');
await sleep(700);
const afterEsc = await page.evaluate(() => ({ open: document.querySelector('[data-testid=drawer]').dataset.open, focus: document.activeElement?.dataset.testid }));
ok('cajón: Escape lo cierra y devuelve el foco al botón que lo abrió', afterEsc.open === 'false' && afterEsc.focus === 'open-context');
await settle(page);
ok('cajón: al cerrarlo el zoom se restablece', Math.abs((await camera(page)).zoom - kFrame) / kFrame < 0.03, `${(await camera(page)).zoom} vs ${kFrame}`);

/* ───────── Rigor cartográfico en el DOM real ───────── */
const geom = await page.evaluate(() => {
  const svg = document.querySelector('[data-testid=story-svg]');
  const allowed = new Set([...svg.querySelectorAll('.sx-grat path, .sx-ref path')]);
  return {
    strange: [...svg.querySelectorAll('path')].filter((p) => !allowed.has(p)).length,
    capas: document.querySelectorAll('[data-layer-category],[data-layer-id],.marker,.shape--census').length,
    rol: document.querySelector('[data-testid=story-reference]').dataset.layerRole,
    otros: svg.querySelectorAll('polygon,polyline,rect').length,
  };
});
ok('rigor: los únicos trazados son contorno actual, límites actuales y retícula; ninguna capa histórica ni frontera (las manchas indígenas son elipses, las ciudades círculos de referencia)', geom.strange === 0 && geom.capas === 0 && geom.rol === 'contemporary_reference' && geom.otros <= 1, JSON.stringify(geom));
const textos = await page.evaluate(() => document.body.innerText);
ok('rigor: ningún acontecimiento condicionado figura como hecho (Salinas Grandes, alzamiento diaguita)', !/Diaguita|Salinas Grandes/.test(textos));
const reqs = requests.map((u) => u.replace(BASE, ''));
ok('red: solo se piden paquetes publicados, la silueta de 1869 y la referencia provincial; nada de research/ ni 5G', !reqs.some((u) => /research|cartografia-historica|editorial-v2|territorios-1884|provincias-actuales\.geojson|georef/i.test(u)) && new Set(reqs.filter((u) => /\.geojson/.test(u))).size === 1, reqs.filter((u) => /data\//.test(u)).join(', '));
metrics.nodos_dom = await page.evaluate(() => document.querySelectorAll('*').length);
await page.close();

/* ───────── 7. Movimiento reducido ───────── */
page = await open(1920, 1080, { hash: '#h=s10', reduced: true });
let sawFlying = false;
await page.evaluate(() => { window.__saw = false; new MutationObserver(() => { if (document.querySelector('[data-testid=story-map]').dataset.camera === 'flying') window.__saw = true; }).observe(document.querySelector('[data-testid=story-map]'), { attributes: true, attributeFilter: ['data-camera'] }); });
await click(page, '[data-testid="chip-5D:pacto-pilar-1820"]');
await sleep(500);
sawFlying = await page.evaluate(() => window.__saw);
const rm = await page.evaluate(() => ({
  reduced: document.querySelector('[data-testid=story]').dataset.reduced,
  anim: [...document.querySelectorAll('.sx *')].filter((e) => getComputedStyle(e).animationName !== 'none' && getComputedStyle(e).animationDuration !== '0s').length,
  trans: getComputedStyle(document.querySelector('.sx-drawer')).transitionDuration,
  display: document.querySelector('[data-testid=hud-display]').textContent,
}));
const cr = await camera(page);
ok('movimiento reducido: la cámara salta (nunca vuela), el año no corre y no queda ninguna animación activa', !sawFlying && cr.frame === 'focus' && cr.camera === 'framed' && rm.anim === 0 && /^0s/.test(rm.trans), JSON.stringify({ sawFlying, ...rm, camera: cr }));
await page.close();

/* ───────── 8. Responsive, texto ampliado y objetivos táctiles ───────── */
for (const [w, h, touch] of [[320, 568, true], [390, 844, true], [768, 1024, true], [1024, 768, false], [1366, 768, false], [1440, 900, false], [1920, 1080, false]]) {
  page = await open(w, h, { touch, hash: '#h=s10&e=pacto-pilar-1820' });
  const m = await page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const rect = (s) => document.querySelector(s)?.getBoundingClientRect();
    const hud = rect('[data-testid=hud]'), rail = rect('[data-testid=rail]'), next = rect('[data-testid=nav-next]'), prev = rect('[data-testid=nav-prev]'), top = rect('.sx-top');
    const inView = (r) => r.top >= 0 && r.bottom <= vh + 0.5 && r.left >= 0 && r.right <= vw + 0.5;
    const small = [...document.querySelectorAll('.sx button:not([disabled])')].filter((b) => b.offsetParent && !b.closest('[aria-hidden=true]')).map((b) => ({ t: (b.textContent || b.getAttribute('aria-label')).trim().slice(0, 24), r: b.getBoundingClientRect() })).filter((x) => x.r.height < 40 && x.r.width < 40);
    const land = rect('[data-ref=land]');
    return {
      wide: document.querySelector('[data-testid=story]').dataset.wide,
      mapaLibrePct: Math.round(((hud.top - top.bottom) / vh) * 100),
      navEnPantalla: inView(next) && inView(prev),
      hudSobreRail: hud.bottom > rail.top + 1,
      hudBajoBarra: hud.top < top.bottom - 1,
      mapaPct: Math.round((rect('[data-testid=story-svg]').width * rect('[data-testid=story-svg]').height) / (vw * vh) * 100),
      pequenos: small.map((s) => s.t),
      alturaBtn: Math.round(Math.min(next.height, prev.height)),
      ringVisible: (() => { const r = document.querySelector('[data-testid=story-ring] circle')?.getBoundingClientRect(); return !!r && r.top > 0 && r.bottom < vh && r.left >= 0 && r.right <= vw && !(r.left < hud.right && r.right > hud.left && r.top < hud.bottom && r.bottom > hud.top); })(),
    };
  });
  const ovf = await overflow(page);
  ok(`responsive ${w}×${h}: sin desborde; botones de navegación visibles y ≥ 44 px; el texto no tapa la línea temporal ni la barra; el anillo de enfoque se ve fuera del texto`,
    ovf <= 0 && m.navEnPantalla && !m.hudSobreRail && !m.hudBajoBarra && m.alturaBtn >= 44 && m.ringVisible && page.errors.length === 0 && (m.wide === 'true' || m.mapaLibrePct >= 24), JSON.stringify({ ovf, ...m, err: page.errors }));
  ok(`responsive ${w}×${h}: objetivos táctiles/clicables ≥ 40 px (ningún botón menor de 40×40)`, m.pequenos.length === 0, m.pequenos.join(', '));
  if (w === 320 || w === 390) await shot(page, `07-movil-${w}-hito-1820`);
  if (w === 768) await shot(page, '08-tableta-768-hito-1820');
  if (w === 1366) await shot(page, '09-portatil-1366-hito-1820');
  if (w === 390) {
    await axe(page, 'móvil 390, hito');
    await click(page, '[data-testid=open-context]');
    await sleep(900);
    await shot(page, '10-movil-390-contexto');
    const sheet = await page.evaluate(() => {
      const d = document.querySelector('[data-testid=drawer]').getBoundingClientRect();
      const rail = document.querySelector('[data-testid=rail]').getBoundingClientRect();
      return { open: document.querySelector('[data-testid=drawer]').dataset.open, bottomOk: d.bottom <= rail.top + 1, top: Math.round(d.top), vh: innerHeight };
    });
    ok('móvil: el contexto es una hoja inferior que no tapa la línea temporal', sheet.open === 'true' && sheet.bottomOk && sheet.top > 100, JSON.stringify(sheet));
    await axe(page, 'móvil 390, hoja de contexto');
  }
  await page.close();
}
for (const px of [24, 32]) {
  page = await open(1920, 1080, { hash: '#h=s10&e=pacto-pilar-1820', fontPx: px });
  const t = await page.evaluate(() => {
    const vh = innerHeight; const n = document.querySelector('[data-testid=nav-next]').getBoundingClientRect(); const rail = document.querySelector('[data-testid=rail]').getBoundingClientRect();
    return { nav: n.top >= 0 && n.bottom <= vh, rail: rail.bottom <= vh + 1, ovf: document.documentElement.scrollWidth - innerWidth };
  });
  ok(`texto ampliado (${px} px de base): la navegación sigue a la vista y no hay desborde`, t.nav && t.rail && t.ovf <= 0, JSON.stringify(t));
  await page.close();
}

/* ───────── 8b. Móvil 6M: interruptores en una fila, mapa libre, capas legibles ───────── */
for (const [w, h] of [[360, 740], [390, 844]]) {
  for (const hash of ['#h=s01', '#h=s04']) {
    page = await open(w, h, { touch: true, hash });
    const mm = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const ctl = r('[data-testid=story-controls]'), hud = r('[data-testid=hud]'), top = r('.sx-top');
      const lim = document.querySelector('[data-testid=toggle-limites]');
      const pue = document.querySelector('[data-testid=toggle-pueblos]');
      const vis = (e) => e && e.offsetParent && [...e.querySelectorAll('.sx-short')].some((x) => getComputedStyle(x).display !== 'none');
      const land = r('[data-ref=land]');
      return {
        filaUnica: Math.round(ctl.height) <= 48, ctlBajoBarra: ctl.top >= top.bottom - 1, ctlSobreTexto: ctl.bottom <= hud.top + 1,
        limH: Math.round(lim.getBoundingClientRect().height), limW: Math.round(lim.getBoundingClientRect().width), limTxt: lim.innerText.trim(), limName: lim.getAttribute('aria-label'),
        pueTxt: pue?.innerText.trim() ?? null, ok: vis(lim),
        mapaLibrePct: Math.round(((hud.top - ctl.bottom) / innerHeight) * 100), paisAltoPx: Math.round(land.height),
        ctlDentro: ctl.right <= innerWidth + 0.5 && ctl.left >= 0, ovf: document.documentElement.scrollWidth - innerWidth,
      };
    });
    ok(`6M móvil ${w}×${h} ${hash}: interruptores en una sola fila bajo la barra, dentro de la pantalla, ≥ 40 px, con etiqueta corta visible y nombre accesible «Mostrar límites actuales»; sin desborde ni errores`,
      mm.filaUnica && mm.ctlBajoBarra && mm.ctlDentro && mm.limH >= 40 && /Límites actuales/.test(mm.limTxt) && /Mostrar límites actuales/.test(mm.limName) && mm.ovf <= 0 && page.errors.length === 0, JSON.stringify({ ...mm, err: page.errors }));
    ok(`6M móvil ${w}×${h} ${hash}: el mapa conserva ≥ 20 % del alto libre entre los controles y el texto`, mm.mapaLibrePct >= 20, JSON.stringify({ libre: mm.mapaLibrePct, pais: mm.paisAltoPx }));
    if (w === 390) {
      await shot(page, `12-movil-390-${hash.slice(3)}`);
      await page.$eval('[data-testid=toggle-limites]', (e) => e.click());
      await sleep(250);
      const t = await page.evaluate(() => ({ line: !!document.querySelector('[data-testid=story-provinces]'), checked: document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked') }));
      ok(`6M móvil ${w}×${h} ${hash}: el toque en «Límites actuales» los muestra`, t.line && t.checked === 'true', JSON.stringify(t));
      await axe(page, `móvil 390 ${hash} con límites actuales`);
    }
    await page.close();
  }
}

/* ───────── 9. Teclado y accesibilidad (axe con contraste) ───────── */
page = await open(1920, 1080, { hash: '' });
await page.keyboard.press('Tab'); // enlace de salto
const skip1 = await page.evaluate(() => document.activeElement?.textContent);
ok('teclado: el primer Tab ofrece «Saltar al mapa»', /saltar al mapa/i.test(skip1), skip1);
let order = [];
for (let i = 0; i < 16; i++) {
  await page.keyboard.press('Tab');
  order.push(await page.evaluate(() => document.activeElement?.dataset.testid ?? document.activeElement?.textContent?.trim().slice(0, 20)));
}
ok('teclado: el orden de tabulación recorre barra, portada y controles de cámara sin trampas', order.includes('cover-start') && order.includes('malvinas-access') && order.includes('census-switch') && order.includes('toggle-limites'), order.join(' > '));
await page.keyboard.press('ArrowRight');
await sleep(250);
ok('teclado: → desde la portada entra a la primera escena', (await scene(page)) === 's01');
await axe(page, 'escena 1');
await click(page, '[data-testid=rail-s10]');
await click(page, '[data-testid="chip-5D:pacto-pilar-1820"]');
await settle(page);
await axe(page, 'escena 10 con documento en foco y anillo');
await page.keyboard.press('End');
await settle(page);
await axe(page, 'Malvinas');
await page.close();

/* ───────── 10. Divisiones censales: provincias más visibles, divisiones internas suaves, guiado principal ───────── */
page = await open(1440, 900, { hash: '' });
await click(page, '[data-testid=census-switch]');
await page.waitForSelector('.shape--census', { timeout: 15000 });
await sleep(900);
const cen = await page.evaluate(() => {
  const unit = document.querySelector('.shape--census:not([data-approx=true]):not([data-marco=insular_o_antartico])');
  const prov = document.querySelector('[data-testid=census-provinces]');
  const us = getComputedStyle(unit), ps = getComputedStyle(prov);
  const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const [ur, ug, ub] = rgb(us.stroke), [pr, pg, pb] = rgb(ps.stroke);
  const state = document.querySelector('[data-testid=mode-state]');
  return {
    n: document.querySelectorAll('.shape--census').length, hash: location.hash, story: !!document.querySelector('[data-testid=story]'),
    back: document.querySelector('[data-testid=census-switch]')?.textContent.trim(),
    unitW: parseFloat(us.strokeWidth), provW: parseFloat(ps.strokeWidth), unitRGB: [ur, ug, ub], provRGB: [pr, pg, pb],
    provLen: prov.getAttribute('d').length,
    chip: document.querySelector('[data-testid=census-province-chip]')?.textContent,
    guided: document.querySelector('.atlas').dataset.guided,
    stateBg: getComputedStyle(state).backgroundColor, stateText: state.textContent, free: document.querySelector('[data-testid=mode-free]')?.textContent.trim(), freeIsButtonLike: !!document.querySelector('[data-testid=mode-guided]'),
  };
});
const lightGray = Math.min(...cen.unitRGB) > 150 && Math.max(...cen.unitRGB) - Math.min(...cen.unitRGB) < 30;
ok('censos: se entra desde la historia y se dibujan 291 unidades de 1869', cen.n === 291 && cen.hash === '#p=corte-1869' && !cen.story && /volver a la historia/i.test(cen.back), JSON.stringify({ n: cen.n, hash: cen.hash }));
ok('censos: la línea provincial es gruesa y oscura (≥ 2 px) y las divisiones internas finas (≤ 0,35 px) y en gris claro: primero se lee la estructura provincial',
  cen.provW >= 2 && cen.unitW <= 0.35 && cen.provW / cen.unitW > 4 && lightGray && Math.max(...cen.provRGB) < 80 && cen.provLen > 300, JSON.stringify({ unitW: cen.unitW, provW: cen.provW, unit: cen.unitRGB, prov: cen.provRGB }));
ok('censos: se rotula que la línea gruesa son las provincias ACTUALES (referencia) y no las divisiones de la época', /provincias actuales \(referencia\)/i.test(cen.chip) && /líneas finas grises/i.test(cen.chip), cen.chip);
ok('censos: abre en recorrido guiado (modo principal) con estado dorado y «libre» como enlace discreto', cen.guided === 'true' && /Recorrido guiado/.test(cen.stateText) && /explorar sin texto/i.test(cen.free) && !cen.freeIsButtonLike, JSON.stringify({ guided: cen.guided, bg: cen.stateBg, free: cen.free }));
await shot(page, '09-censos-guiado-provincias');
// En guiado la rueda desplaza la página y el paso activo decide el corte
await click(page, '[data-testid=mode-free]');
await sleep(400);
const freeState = await page.evaluate(() => ({
  guided: document.querySelector('.atlas').dataset.guided, stateBg: getComputedStyle(document.querySelector('[data-testid=mode-state]')).backgroundColor,
  narrative: getComputedStyle(document.querySelector('.narrative')).display, hero: document.querySelector('.atlas').dataset.hero, text: document.querySelector('[data-testid=mode-state]').textContent,
  back: document.querySelector('[data-testid=mode-guided]')?.textContent.trim(), bgGuided: getComputedStyle(document.querySelector('[data-testid=mode-guided]')).backgroundColor,
}));
ok('censos: la exploración libre se NOTA: el estado cambia (deja de ser dorado), el recorrido se retira por completo (sin portada ni pasos: mapa a pantalla completa) y aparece «Volver al recorrido guiado» como botón principal',
  freeState.guided === 'false' && freeState.stateBg !== cen.stateBg && freeState.narrative === 'none' && freeState.hero === 'false' && /Exploración libre/.test(freeState.text) && /volver al recorrido guiado/i.test(freeState.back) && freeState.bgGuided === 'rgb(230, 196, 119)', JSON.stringify(freeState));
await shot(page, '10-censos-exploracion-libre');
// Diferencia funcional: en libre el desplazamiento NO cambia el corte; en guiado sí
const periodNow = () => page.$eval('.atlas', (e) => e.dataset.period);
const p0 = await periodNow();
await page.evaluate(() => scrollTo(0, innerHeight * 3));
await sleep(900);
const pFree = await periodNow();
await click(page, '[data-testid=mode-guided]');
await sleep(1200);
await page.evaluate(() => scrollTo(0, 0));
await sleep(300);
await page.evaluate(() => scrollTo(0, innerHeight * 4.5));
await sleep(1400);
const pGuided = await periodNow();
ok('censos: diferencia funcional — en libre el desplazamiento no cambia el corte; en guiado el recorrido sí lo cambia', pFree === p0 && pGuided !== p0, `${p0} → libre ${pFree} → guiado ${pGuided}`);
await click(page, '[data-testid=census-switch]');
await page.waitForSelector('[data-testid=cover]', { timeout: 5000 });
ok('censos: «Volver a la historia» regresa a la portada', !!(await page.$('[data-testid=cover]')));
await page.close();

/* ───────── Informe ───────── */
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ fecha: new Date().toISOString(), base: BASE, total: results.length, fallos: failed.length, metricas: metrics, resultados: results }, null, 2));
process.exit(failed.length ? 1 : 0);

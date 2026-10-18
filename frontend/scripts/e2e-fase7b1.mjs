#!/usr/bin/env node
import { publicationSandbox } from './testing/publication-fixture.mjs';
/**
 * Fase 7B-1 — Ciudad del Barco sobre el mapa único. Navegador real (Chrome headless).
 *
 *  1. Las cuatro escenas encuadran su región en el MISMO SVG: posiciones en pantalla coherentes con la geografía (norte-sur de las referencias),
 *     fichas de región, base de Natural Earth debajo, sin anillos, rutas, flechas ni pines históricos.
 *  2. Transición: el vuelo de la cámara entre regiones (con movimiento normal) aleja y acerca; la base y las fichas tenues siguen visibles; con movimiento
 *     reducido la cámara salta.
 *  3. Interacción: zoom y arrastre manual, «Volver al encuadre», vista general, cronología, navegación guiada, retroceso, selección de acontecimientos.
 *  4. Fuentes e incertidumbres en el cajón; separación entre región documentada, hipótesis y referencias de hoy.
 *  5. Sin choques de rótulos con controles, leyenda, HUD ni cronología; consola limpia; accesibilidad (axe).
 *  6. Móvil 390×844 y 320×640; rendimiento del zoom y arrastre sobre una escena del Barco.
 *  7. Compilación pública real con aprobaciones sintéticas: sin aprobar el lugar no viaja nada de él.
 *
 *   npm run build && node scripts/serve-dist.mjs 4173 &
 *   BASE_URL=http://localhost:4173/ SHOTS_DIR=docs/capturas-fase7b1 REPORT_JSON=docs/medicion-fase7b1.json npm run e2e:fase7b1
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
const STAGES = [
  { id: 's03', place: 'lugar-barco-i', title: 'El Barco I — Piedemonte tucumano', short: 'Piedemonte tucumano', year: '1550', order: 1 },
  { id: 'qc-barco-ii', place: 'lugar-barco-ii', title: 'El Barco II — Valle Calchaquí', short: 'Valle Calchaquí', year: '1551', order: 2 },
  { id: 'qc-barco-iii', place: 'lugar-barco-iii', title: 'El Barco III — Entorno del río Dulce', short: 'Entorno del río Dulce', year: '1552', order: 3 },
  { id: 'qc-santiago', place: 'lugar-santiago-1553', title: 'Santiago del Estero — Continuidad histórica y desplazamientos del emplazamiento', short: 'Santiago del Estero y el río Dulce', year: '1553', order: 4 },
];
// Orden norte → sur esperado de las referencias de hoy de cada región (latitudes verificadas en Georef/OSM/Wikidata el 2026-10-16)
const NORTH_TO_SOUTH = {
  s03: ['San Miguel de Tucumán', 'Monteros', 'Ibatín (yacimiento actual)', 'Concepción'],
  'qc-barco-ii': ['Angastaco', 'San Carlos', 'Cafayate'],
  'qc-barco-iii': ['Termas de Río Hondo', 'La Banda', 'Santiago del Estero'],
  'qc-santiago': ['La Banda', 'Plaza Libertad'],
};

async function open(hash, { w = 1440, h = 900, touch = false, reduce = true, cpu = 1, base = BASE } = {}) {
  const p = await browser.newPage();
  p.errors = [];
  p.requests = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && p.errors.push('console: ' + m.text()));
  p.on('requestfailed', (r) => !/favicon/.test(r.url()) && p.errors.push('requestfailed: ' + r.url()));
  p.on('response', (r) => { p.requests.push(r.url()); if (r.status() >= 400 && !/favicon/.test(r.url())) p.errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
  if (cpu > 1) await (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await p.goto(base + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]', { timeout: 20000 });
  await sleep(500);
  return p;
}
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
const settle = (p) => p.waitForFunction(() => document.querySelector('[data-testid=story-map]')?.dataset.camera === 'framed', { timeout: 15000 }).then(() => sleep(250));
const toStage = async (p, i) => {
  await p.$eval(`[data-testid=barco-sequence] [data-state-order="${i + 1}"]`, (e) => e.click());
  await p.waitForFunction((id) => document.querySelector('[data-testid=hud]')?.dataset.sceneId === id, { timeout: 8000 }, STAGES[i].id);
  await settle(p);
};
const snapshot = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const m = q('[data-testid=story-map]');
  const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const marks = [...document.querySelectorAll('.sx-place')].map((g) => ({ name: g.querySelector('text')?.textContent.replace(/\s*·\s*actual$/, '') ?? '', kind: g.dataset.kind, status: g.dataset.status, ...rect(g.querySelector('circle, rect')) }));
  return {
    frame: m.dataset.frame, camera: m.dataset.camera, zoom: Number(m.dataset.zoom), geobase: m.dataset.geobase, svgs: document.querySelectorAll('[data-testid=story-svg]').length,
    ring: !!q('[data-testid=story-ring]'), land: q('[data-base=tierra]')?.getAttribute('d')?.length ?? 0, water: !!q('[data-testid=story-geobase-water]'),
    tags: [...document.querySelectorAll('.sx-regiontag')].map((t) => ({ place: t.dataset.testid.replace('region-tag-', ''), current: t.dataset.current, past: t.dataset.past, text: t.textContent, ...rect(t) })),
    marks,
    bad: [...document.querySelectorAll('[data-testid=story-svg] polyline, [data-testid=story-svg] line, [data-testid=story-svg] marker, [data-testid=story-svg] [class*=route], [data-testid=story-svg] [class*=trayecto]')].filter((e) => !e.closest('defs')).length,
    placePaths: document.querySelectorAll('.sx-places path, .sx-places polygon, .sx-places polyline, .sx-places line').length,
    hist: document.querySelectorAll('.sx-place:not([data-kind=referencia_contemporanea])').length,
    settlementsBarco: [...document.querySelectorAll('.sx-city text')].filter((t) => /Barco|Santiago/.test(t.textContent)).length,
    hud: q('[data-testid=hud-place]')?.textContent ?? '', scene: q('[data-testid=hud]')?.dataset.sceneId, hash: location.hash,
    river: !!q('[data-testid=place-river]'), riverLabel: q('[data-testid=place-river-label]')?.textContent ?? '',
    legend: { region: q('[data-testid=legend-place-region]')?.textContent ?? '', ref: q('[data-testid=legend-place-ref]')?.textContent ?? '' },
  };
});
const overlaps = (p, selector) => p.evaluate((sel) => {
  const boxes = [...document.querySelectorAll('.sx-map__controls, .sx-legend, .sx-hud, .sx-top, .sx-rail, [data-testid=indigenous-dock], .sx-attr')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
  return [...document.querySelectorAll(sel)].filter((t) => { const a = t.getBoundingClientRect(); return boxes.some((o) => a.left < o.right && a.right > o.left && a.top < o.bottom && a.bottom > o.top); }).map((t) => t.textContent.slice(0, 40));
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

try {
  /* ───────── 1. Las cuatro escenas, sobre el mismo SVG ───────── */
  let p = await open('#h=s03');
  await p.evaluate(() => { window.__svg = document.querySelector('[data-testid=story-svg]'); window.__land = document.querySelector('[data-base=tierra]').getAttribute('d'); });
  const per = [];
  for (const [i, st] of STAGES.entries()) {
    if (i) await toStage(p, i);
    await sleep(300);
    const s = await snapshot(p);
    const sameNode = await p.evaluate(() => window.__svg === document.querySelector('[data-testid=story-svg]'));
    const landSame = await p.evaluate(() => window.__land === document.querySelector('[data-base=tierra]')?.getAttribute('d'));
    per.push({ id: st.id, zoom: s.zoom, tags: s.tags.length, marks: s.marks.map((m) => m.name) });
    const cur = s.tags.find((t) => t.current === 'true');
    ok(`${st.title}: la cámara encuadra la región (foco, ${s.zoom.toFixed(1)}× la vista general), sin anillo, en el mismo SVG, con la base de Natural Earth debajo`, s.frame === 'focus' && s.camera === 'framed' && s.zoom > 5 && !s.ring && s.svgs === 1 && sameNode && s.geobase === 'ready' && s.land > 8000 && landSame && s.water, JSON.stringify({ frame: s.frame, zoom: s.zoom, svgs: s.svgs, sameNode, land: s.land }));
    ok(`${st.id}: ficha de región «${st.short}» (${st.year} · región documentada · sin límites medidos) y rótulo del lugar en el HUD`, !!cur && cur.text.includes(st.short) && cur.text.includes(st.year) && /región documentada · sin límites medidos/.test(cur.text) && s.hud.includes(st.title) && /ayuda de navegación|encuadre de navegación/.test(s.hud), `${cur?.text} | ${s.hud.slice(0, 120)}`);
    ok(`${st.id}: sin rutas, flechas, polígonos, anillos ni pines históricos: solo referencias de hoy rotuladas «actual» y fichas de texto`, s.bad === 0 && s.placePaths === 0 && s.hist === 0 && s.marks.length >= 2 && s.marks.every((m) => m.kind === 'referencia_contemporanea' && m.status === 'referencia') && s.settlementsBarco === 0, `${s.marks.length} referencias`);
    const order = NORTH_TO_SOUTH[st.id];
    const ys = order.map((n) => s.marks.find((m) => m.name === n)?.t);
    ok(`${st.id}: las referencias de hoy están donde corresponde (orden norte → sur: ${order.join(' > ')})`, ys.every((y) => typeof y === 'number') && ys.every((y, k) => k === 0 || ys[k - 1] < y), JSON.stringify(ys));
    ok(`${st.id}: leyenda separa «región documentada» y «referencia actual (no es el sitio histórico)»`, /Región documentada/.test(s.legend.region) && /Referencia actual/.test(s.legend.ref));
    const clash = [...(await overlaps(p, '.sx-regiontag text')), ...(await overlaps(p, '.sx-place text')), ...(await overlaps(p, '.sx-place circle'))];
    ok(`${st.id}: las fichas y referencias no pisan controles, leyenda, texto de la escena ni cronología`, clash.length === 0, clash.join(','));
    if (st.id === 'qc-barco-iii' || st.id === 'qc-santiago') ok(`${st.id}: el cauce del Dulce se resalta como «cauce actual» (discontinuo) y solo en las escenas del Dulce`, s.river && /cauce actual/.test(s.riverLabel), s.riverLabel);
    else ok(`${st.id}: no se resalta ningún río`, !s.river);
    await shot(p, `0${i + 1}-${st.id}-escritorio`);
  }
  metrics.zoom_por_estado = per;
  const centers = per.map((x) => x.zoom.toFixed(2));
  ok('las cuatro regiones tienen encuadres propios (zoom y posición de las referencias distintos), siempre en el mismo mapa', new Set(per.map((x) => x.marks.join('|'))).size === 4, centers.join(' · '));
  ok('consola sin errores tras recorrer los cuatro estados', p.errors.length === 0, p.errors.join(' | '));

  /* ───────── 2. Posición de una misma referencia entre estados: el área mostrada CAMBIA ───────── */
  await toStage(p, 2);
  const s3 = await snapshot(p);
  await toStage(p, 3);
  const s4 = await snapshot(p);
  const lb3 = s3.marks.find((m) => m.name === 'La Banda');
  const lb4 = s4.marks.find((m) => m.name === 'La Banda');
  ok('La Banda aparece en el estado III y en Santiago pero en otra posición de pantalla: la cámara se movió sobre el mismo mapa (no son dos mapas)', !!lb3 && !!lb4 && Math.hypot(lb3.l - lb4.l, lb3.t - lb4.t) > 20 && s3.zoom !== s4.zoom, `${lb3?.l.toFixed(0)},${lb3?.t.toFixed(0)} → ${lb4?.l.toFixed(0)},${lb4?.t.toFixed(0)} · zoom ${s3.zoom.toFixed(1)} → ${s4.zoom.toFixed(1)}`);
  await p.close();

  /* ───────── 3. Continuidad: las fichas de los otros estados y el vuelo entre regiones ───────── */
  p = await open('#h=s03', { reduce: false });
  await settle(p);
  const tags1 = (await snapshot(p)).tags;
  ok('en el estado I se ven, tenues, las fichas de los estados II, III y Santiago dentro del mismo mapa (continuidad sin rutas)', tags1.filter((t) => t.current === 'false').length >= 2 && tags1.filter((t) => t.current === 'true').length === 1 && tags1.filter((t) => t.current === 'false').every((t) => /· 155\d/.test(t.text) && t.past === 'false'), tags1.map((t) => t.text).join(' | '));
  await shot(p, '05-continuidad-estado-I');
  await p.evaluate(() => { window.__trace = []; const m = document.querySelector('[data-testid=story-map]'); const iv = setInterval(() => window.__trace.push({ z: Number(m.dataset.zoom), c: m.dataset.camera, tags: document.querySelectorAll('.sx-regiontag').length, land: !!document.querySelector('[data-base=tierra]'), hist: document.querySelectorAll('.sx-place:not([data-kind=referencia_contemporanea])').length }), 40); window.__iv = iv; });
  await p.$eval('[data-testid=barco-sequence] [data-state-order="2"]', (e) => e.click());
  await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 'qc-barco-ii', { timeout: 8000 });
  await settle(p);
  const tr = await p.evaluate(() => { clearInterval(window.__iv); return window.__trace; });
  const zs = tr.map((x) => x.z);
  const flying = tr.filter((x) => x.c === 'flying');
  ok('el paso del Barco I al II es un VUELO continuo de la cámara (el zoom baja y sube a lo largo del vuelo), no un salto ni una ruta: la base y las fichas siguen dibujadas todo el tiempo', flying.length >= 5 && Math.min(...zs) < Math.min(zs[0], zs.at(-1)) && tr.every((x) => x.land) && tr.every((x) => x.hist === 0) && flying.some((x) => x.tags >= 2), `${flying.length} muestras en vuelo · zoom ${zs[0].toFixed(1)} → mín. ${Math.min(...zs).toFixed(1)} → ${zs.at(-1).toFixed(1)}`);
  metrics.vuelo_I_a_II = { muestras: tr.length, enVuelo: flying.length, zoomInicial: zs[0], zoomMinimo: Math.min(...zs), zoomFinal: zs.at(-1) };
  await p.close();
  p = await open('#h=s03', { reduce: true });
  await p.evaluate(() => { window.__seen = new Set(); const m = document.querySelector('[data-testid=story-map]'); window.__iv = setInterval(() => window.__seen.add(m.dataset.camera), 15); });
  await toStage(p, 1);
  const seen = await p.evaluate(() => { clearInterval(window.__iv); return [...window.__seen]; });
  ok('movimiento reducido: la cámara salta de región (nunca vuela)', !seen.includes('flying'), seen.join(','));
  await p.close();

  /* ───────── 4. Interacción: zoom y arrastre manual, restaurar el encuadre, cronología, guiada, retroceso, acontecimiento ───────── */
  p = await open('#h=qc-barco-iii');
  const k0 = (await snapshot(p)).zoom;
  const markBefore = (await snapshot(p)).marks.find((m) => m.name === 'Santiago del Estero');
  const box = await (await p.$('[data-testid=story-svg]')).boundingBox();
  await p.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2);
  for (let i = 0; i < 10; i++) { await p.mouse.wheel({ deltaY: -200 }); await sleep(20); }
  await p.mouse.down();
  for (let i = 0; i < 20; i++) { await p.mouse.move(box.x + box.width * 0.6 - i * 8, box.y + box.height / 2 + i * 4); await sleep(10); }
  await p.mouse.up();
  await sleep(200);
  const free = await snapshot(p);
  ok('zoom y arrastre manual: la cámara queda libre, la base y la ficha siguen dibujadas y «Volver al encuadre» se habilita', free.camera === 'free' && free.zoom > k0 * 1.5 && free.land > 8000 && !(await p.$eval('[data-testid=cam-scene]', (e) => e.disabled)), `zoom ${k0.toFixed(1)} → ${free.zoom.toFixed(1)}`);
  await shot(p, '06-barco-iii-zoom-manual');
  await click(p, 'cam-scene');
  await settle(p);
  const back = await snapshot(p);
  const markAfter = back.marks.find((m) => m.name === 'Santiago del Estero');
  ok('«Volver al encuadre» restaura exactamente el encuadre histórico (mismo zoom y misma posición de las referencias)', Math.abs(back.zoom - k0) < 0.01 && !!markBefore && !!markAfter && Math.hypot(markBefore.l - markAfter.l, markBefore.t - markAfter.t) < 1.5, `zoom ${back.zoom.toFixed(3)} (${k0.toFixed(3)}) · Δ ${markBefore && markAfter ? Math.hypot(markBefore.l - markAfter.l, markBefore.t - markAfter.t).toFixed(2) : '?'} px`);
  await click(p, 'cam-overview');
  await sleep(400);
  const ov = await snapshot(p);
  ok('«Vista general» muestra Sudamérica y la Argentina con la base de Natural Earth; luego se vuelve al encuadre', ov.zoom < k0 / 3 && ov.land > 8000, `zoom ${ov.zoom.toFixed(2)}`);
  await click(p, 'cam-scene');
  await settle(p);
  ok('tras la vista general se restaura otra vez el encuadre de la región', Math.abs((await snapshot(p)).zoom - k0) < 0.01);
  await click(p, 'nav-next');
  await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 'qc-santiago', { timeout: 8000 });
  await settle(p);
  await click(p, 'nav-prev');
  await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 'qc-barco-iii', { timeout: 8000 });
  await settle(p);
  await click(p, 'rail-s03');
  await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 's03', { timeout: 8000 });
  await settle(p);
  const viaRail = await snapshot(p);
  ok('navegación guiada (siguiente/anterior) y cronología (regla temporal) llevan la cámara de región en región y sincronizan el HUD y la URL', viaRail.scene === 's03' && viaRail.hash === '#h=s03' && viaRail.tags.some((t) => t.place === 'lugar-barco-i' && t.current === 'true'));
  await click(p, 'rail-qc-barco-ii');
  await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 'qc-barco-ii', { timeout: 8000 });
  await settle(p);
  const chip = await p.$('[data-testid^=chip-]');
  await chip.evaluate((e) => e.click());
  await sleep(500);
  const ev = await p.evaluate(() => ({ focus: document.querySelector('[data-testid=hud]').dataset.focus, frame: document.querySelector('[data-testid=story-map]').dataset.frame, tag: document.querySelector('[data-testid=region-tag-lugar-barco-ii]')?.dataset.current }));
  ok('selección manual del acontecimiento del estado: la cámara permanece en la región y el HUD pasa a «acontecimiento en foco»', ev.focus === 'event' && ev.frame === 'focus' && ev.tag === 'true', JSON.stringify(ev));
  await click(p, 'focus-clear');
  ok('interacciones: consola sin errores', p.errors.length === 0, p.errors.join('|'));
  await p.close();

  /* ───────── 5. Fuentes e incertidumbres ───────── */
  p = await open('#h=s03');
  await click(p, 'open-place');
  await p.waitForSelector('[data-testid=notes-place]', { timeout: 5000 });
  await sleep(250);
  const dr = await p.evaluate(() => {
    const n = document.querySelector('[data-testid=notes-place]');
    return { text: n.textContent, hyps: n.querySelectorAll('[data-testid^=place-hypothesis-]').length, refs: n.querySelectorAll('[data-testid^=place-reference-]').length, codes: [...n.querySelectorAll('[data-citation][data-code]')].map(e => e.dataset.code), pending: n.querySelectorAll('[data-testid=notes-place-pending] li').length, aid: document.querySelector('[data-testid=notes-place-aid]')?.textContent ?? '' };
  });
  ok('Barco I: el cajón lista 3 hipótesis, 4 referencias de hoy aparte, fuentes enlazadas, licencias y lo pendiente; avisa que el encuadre es una ayuda de navegación', dr.hyps === 3 && dr.refs === 4 && dr.codes.length > 0 && /Licencia/.test(dr.text) && dr.pending >= 1 && /ayuda de navegación: no es un perímetro histórico medido/.test(dr.aid) && /no se coloca ningún marcador de 1550 sobre Ibatín/.test(dr.text), `${dr.hyps} hipótesis · ${dr.refs} referencias · ${dr.codes.length} citas`);
  const sourceSelector = '[data-testid=notes-place] [data-citation="lugares:wikipedia-el-barco"]';
  await p.$eval(sourceSelector, e => { const d=e.closest('details'); if(d)d.open=true; e.scrollIntoView({block:'center'}); });
  const sourceCode=await p.$eval(sourceSelector,e=>e.dataset.code);
  await p.click(sourceSelector);await p.waitForSelector('.bib-library');
  ok('7F-B: la cita del Barco lleva a su ficha y conserva el enlace público',await p.$eval(`[id="fuente-${sourceCode}"]`,e=>e.dataset.highlighted==='true'&&[...e.querySelectorAll('a')].some(a=>/wikipedia/.test(a.href))));
  await p.click('.bib-library .bib-close');
  await shot(p, '07-cajon-fuentes-barco-i');
  await axe(p, 'Barco I con el cajón de fuentes');
  await p.close();

  /* ───────── 6. Móvil ───────── */
  for (const [w, h] of [[390, 844], [320, 640]]) {
    p = await open('#h=qc-barco-ii', { w, h, touch: true });
    const m = await p.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const ctl = r('.sx-map__controls');
      const tag = r('.sx-regiontag[data-current=true]');
      return { hscroll: document.documentElement.scrollWidth > innerWidth, ctlInside: !!ctl && ctl.right <= innerWidth + 1 && ctl.left >= -1, tag: !!tag && tag.left >= -1 && tag.right <= innerWidth + 1, marks: document.querySelectorAll('.sx-place').length, link: !!document.querySelector('[data-testid=open-place]'), legendRows: [...document.querySelectorAll('.sx-legend__row')].filter((e) => e.getBoundingClientRect().height > 0).length };
    });
    // A 320×640 el texto de la secuencia deja una franja de mapa de pocas decenas de píxeles (diseño de 6Q-D): ahí la ficha y los rótulos se omiten antes que pisar el texto; el HUD sigue nombrando y explicando el lugar.
    const small = h < 700;
    ok(`móvil ${w}×${h}: sin scroll horizontal, controles dentro de pantalla, enlace a fuentes${small ? ' (la zona libre del mapa es mínima: la ficha y los rótulos se omiten antes que pisar el texto)' : ', ficha y referencias dibujadas dentro de pantalla'}`, !m.hscroll && m.ctlInside && m.link && (small || (m.tag && m.marks >= 2)), JSON.stringify(m));
    const clash = [...(await overlaps(p, '.sx-regiontag text')), ...(await overlaps(p, '.sx-place text'))];
    ok(`móvil ${w}×${h}: las fichas y referencias no quedan bajo controles ni texto`, clash.length === 0, clash.join(','));
    await shot(p, `08-movil-${w}-barco-ii`);
    await p.$eval('[data-testid=barco-sequence] [data-state-order="3"]', (e) => { e.scrollIntoView({ block: 'center' }); e.click(); });
    await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId === 'qc-barco-iii', { timeout: 8000 });
    await settle(p);
    const s3m = await snapshot(p);
    ok(`móvil ${w}×${h}: la secuencia cambia de región con el mismo mapa`, s3m.svgs === 1 && s3m.scene === 'qc-barco-iii' && s3m.frame === 'focus' && s3m.land > 8000 && (small || s3m.tags.some((t) => t.place === 'lugar-barco-iii' && t.current === 'true')) && /Entorno del río Dulce/.test(s3m.hud));
    await shot(p, `09-movil-${w}-barco-iii`);
    if (w === 390) await axe(p, 'Barco móvil con fichas');
    ok(`móvil ${w}×${h}: consola sin errores`, p.errors.length === 0, p.errors.join('|'));
    await p.close();
  }

  /* ───────── 7. Rendimiento ───────── */
  p = await open('#h=qc-barco-iii', { reduce: false });
  const perf = await frameStats(p, async () => {
    const b = await (await p.$('[data-testid=story-svg]')).boundingBox();
    await p.mouse.move(b.x + b.width * 0.6, b.y + b.height / 2);
    for (let i = 0; i < 24; i++) { await p.mouse.wheel({ deltaY: -150 }); await sleep(16); }
    await p.mouse.down();
    for (let i = 0; i < 36; i++) { await p.mouse.move(b.x + b.width * 0.6 + i * 6, b.y + b.height / 2 + i * 3); await sleep(8); }
    await p.mouse.up();
    for (let i = 0; i < 24; i++) { await p.mouse.wheel({ deltaY: 150 }); await sleep(16); }
  });
  metrics.fluidez_escritorio_barco_iii = perf;
  const ref = await (async () => { const q = await open('#h=s05', { reduce: false }); const r = await frameStats(q, async () => {
    const b = await (await q.$('[data-testid=story-svg]')).boundingBox();
    await q.mouse.move(b.x + b.width * 0.6, b.y + b.height / 2);
    for (let i = 0; i < 24; i++) { await q.mouse.wheel({ deltaY: -150 }); await sleep(16); }
    await q.mouse.down();
    for (let i = 0; i < 36; i++) { await q.mouse.move(b.x + b.width * 0.6 + i * 6, b.y + b.height / 2 + i * 3); await sleep(8); }
    await q.mouse.up();
    for (let i = 0; i < 24; i++) { await q.mouse.wheel({ deltaY: 150 }); await sleep(16); }
  }); await q.close(); return r; })();
  metrics.fluidez_escritorio_s05_referencia = ref;
  console.log('  fluidez escritorio Barco III:', JSON.stringify(perf), '\n  referencia (s05, sin fichas):', JSON.stringify(ref));
  ok('fluidez al acercar y arrastrar sobre el Barco III (render por software): media a lo sumo 4 ms mayor que en una escena sin fichas y menos del 12 % de fotogramas largos', perf.meanMs - ref.meanMs <= 4 && perf.over50ms / perf.frames <= 0.12 && perf.fps >= 35, `media ${perf.meanMs} vs ${ref.meanMs} ms · p95 ${perf.p95Ms} vs ${ref.p95Ms} ms · largos ${perf.over50ms}/${perf.frames}`);
  ok('rendimiento: consola sin errores', p.errors.length === 0, p.errors.join('|'));
  await p.close();
  p = await open('#h=qc-barco-iii', { w: 390, h: 844, touch: true, reduce: false, cpu: 4 });
  const pm = await frameStats(p, async () => {
    for (let i = 0; i < 5; i++) { await p.$eval('button[aria-label="Acercar"]', (e) => e.click()); await sleep(110); }
    for (let i = 0; i < 5; i++) { await p.$eval('button[aria-label="Alejar"]', (e) => e.click()); await sleep(110); }
    await click(p, 'cam-scene');
  });
  metrics.fluidez_movil_cpu4x_barco_iii = pm;
  ok('móvil con CPU ×4: zoom con botones y restauración del encuadre con p95 ≤ 50 ms', pm.p95Ms <= 50, JSON.stringify(pm));
  await p.close();

  /* ───────── 8. Compilación pública REAL con aprobaciones sintéticas (sin aprobar el lugar) ───────── */
  const PUBLIC_ROOT = publicationSandbox(ROOT);
  const review = loadReview(defaultPaths(PUBLIC_ROOT).data);
  const inv = buildInventory(review);
  const realLedger = defaultPaths(ROOT).ledger;
  const ledgerBefore = readFileSync(realLedger, 'utf8');
  const tmp = mkdtempSync(join(tmpdir(), 'pub7b1-'));
  const ledgerPath = join(tmp, 'aprobaciones-de-prueba.json');
  const ids = ['component:censos', 'scene:qc-barco-ii'];
  writeFileSync(ledgerPath, JSON.stringify({ schemaVersion: 1, declaracionPublica: 'Compilación de PRUEBA con unidades sintéticas; no es un contenido aprobado por el autor.', aprobaciones: ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind].map((s) => [s, true])), aprobadoPor: 'Prueba sintética', fecha: '2026-10-20', reconoce: u.acks }; }) }, null, 2));
  const out = join(tmp, 'dist-public');
  const built = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', join(tmp, 'staging')], { cwd: PUBLIC_ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  ok('pública con la escena del Barco II aprobada y SIN aprobar su lugar: «publish build» genera la compilación y pasa el inspector', built.status === 0 && /Inspección pública superada/.test(built.stdout), built.status ? built.stderr.slice(-300) : '');
  if (built.status === 0) {
    const files = readFileSync(join(out, 'data/manifest.json'), 'utf8');
    const noPlaces = !existsSync(join(out, 'data/localizaciones')) && !/localizaciones|"places"/.test(files);
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
    const srv = createServer((req, res) => {
      let rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
      if (rel.endsWith('/')) rel += 'index.html';
      const file = join(out, rel);
      if (!file.startsWith(out) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end('no');
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
      createReadStream(file).pipe(res);
    }).listen(0);
    const q = await open('#h=qc-barco-ii', { base: `http://127.0.0.1:${srv.address().port}/` });
    const pub = await q.evaluate(() => ({ frame: document.querySelector('[data-testid=story-map]').dataset.frame, places: !!document.querySelector('[data-testid=story-places]'), tags: document.querySelectorAll('.sx-regiontag').length, text: document.body.innerText, status: !!document.querySelector('[data-testid=build-status]'), open: !!document.querySelector('[data-testid=open-place]') }));
    ok('pública sin lugar aprobado: no viaja catálogo ni encuadre regional, el mapa queda en la vista general y no hay rastro del Barco II geográfico', noPlaces && pub.frame === 'overview' && !pub.places && pub.tags === 0 && !pub.open && !pub.status && !/El Barco II — Valle Calchaquí|Piedemonte tucumano|Región documentada|Referencia actual|lugar-barco|Auditoría/.test(pub.text) && !q.requests.some((u) => /localizaciones/.test(u)) && q.errors.length === 0, JSON.stringify({ frame: pub.frame, noPlaces }));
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
console.log('\n── Métricas ──\n' + JSON.stringify(metrics, null, 2));
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ total: results.length, failed: failed.length, metrics, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
process.exit(failed.length ? 1 : 0);

#!/usr/bin/env node
/**
 * Cronología inferior continua (fase 7B, corrección visual). Navegador real.
 *   · capítulos I–VI una sola vez y en orden; censos, Malvinas y hitos de otro capítulo como tramos rotulados dentro de la misma línea;
 *   · ningún nombre cortado (capítulos y tramos), en escritorio y móvil; nombre completo al pasar o enfocar;
 *   · todos los hitos con año legible y sin solaparse; la línea se percibe continua; el capítulo activo mantiene su nombre a la vista al desplazar;
 *   · sin scroll horizontal de la página, sin errores de consola, accesibilidad (axe) y teclado.
 *
 *   BASE_URL=http://localhost:4173/ SHOTS_DIR=docs/capturas-cronologia npm run e2e:cronologia
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  — ' + detail : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const EXPECTED = ['I Antes', 'II Fundar', 'III Revolución', 'IV Pactos', 'V Estado', 'VI Estatutos'];

async function open(hash, w, h, touch = false) {
  const p = await browser.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && p.errors.push('console: ' + m.text()));
  p.on('requestfailed', (r) => !/favicon/.test(r.url()) && p.errors.push('requestfailed: ' + r.url()));
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-testid=rail] .sx-tick', { timeout: 20000 });
  await sleep(600);
  return p;
}
const shot = async (p, name, clipBottom = 0) => {
  if (!SHOTS) return;
  const vp = p.viewport();
  await p.screenshot({ path: join(SHOTS, name + '.png'), ...(clipBottom ? { clip: { x: 0, y: vp.height - clipBottom, width: vp.width, height: clipBottom } } : {}) });
};
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
async function axe(p, label) {
  await p.addScriptTag({ path: new URL('../node_modules/axe-core/axe.min.js', import.meta.url).pathname });
  const errors = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => v.id + ':' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join('|')));
  ok('axe ' + label, errors.length === 0, errors.join('; '));
}

/** Mide la regla: encabezados, rótulos, años y solapamientos (todo en coordenadas de pantalla; la regla se desplaza dentro de su contenedor). */
const measure = (p) => p.evaluate(() => {
  const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const rail = document.querySelector('[data-testid=rail]');
  const segs = [...rail.querySelectorAll('.sx-seg')];
  const heads = segs.map((s) => ({ text: (s.querySelector('.sx-seg__num').textContent + ' ' + s.querySelector('.sx-seg__label').textContent), chapter: s.dataset.chapter, r: rect(s), headR: rect(s.querySelector('.sx-seg__head')) }));
  const clipped = [...rail.querySelectorAll('.sx-seg__label, .sx-run__cap, .sx-seg__num')].filter((e) => e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1 || getComputedStyle(e).textOverflow === 'ellipsis' || getComputedStyle(e).overflow === 'hidden')).map((e) => e.textContent);
  const ticks = [...rail.querySelectorAll('.sx-tick')];
  const years = ticks.map((t) => { const y = t.querySelector('.sx-tick__year'); const cs = getComputedStyle(y); return { id: t.dataset.testid, text: y.textContent, shown: cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.5 && y.getBoundingClientRect().width > 0, r: rect(y), run: t.closest('.sx-run').dataset.run }; });
  const badYears = years.filter((y) => !/^(\d{4}|Antes)$/.test(y.text) || !y.shown).map((y) => y.id + ':' + y.text);
  let overlapYears = 0;
  for (let i = 1; i < years.length; i++) { const a = years[i - 1].r, b = years[i].r; if (Math.abs((a.t + a.b) / 2 - (b.t + b.b) / 2) < 6 && a.r > b.l + 0.5) overlapYears++; }
  const caps = [...rail.querySelectorAll('.sx-run__cap')].filter((c) => c.textContent.trim()).map((c) => ({ text: c.textContent, r: rect(c) }));
  let overlapCaps = 0;
  for (let i = 1; i < caps.length; i++) if (Math.abs(caps[i - 1].r.t - caps[i].r.t) < 3 && caps[i - 1].r.r > caps[i].r.l + 1) overlapCaps++;
  const headVsTicks = segs.filter((s) => { const h = rect(s.querySelector('.sx-seg__head')); const c = rect(s.querySelector('.sx-run__cap')); return h.b > c.t + 1; }).length;
  let gaps = 0;
  for (let i = 1; i < segs.length; i++) if (rect(segs[i]).l - rect(segs[i - 1]).r > 10) gaps++;
  const dups = (arr) => arr.length - new Set(arr).size;
  return {
    heads, clipped, years: years.length, badYears, overlapYears, caps: caps.map((c) => c.text), overlapCaps, headVsTicks, gaps,
    nums: heads.map((h) => h.text.split(' ')[0]), dupNums: dups(heads.map((h) => h.text.split(' ')[0])),
    lists: document.querySelectorAll('.sx-rail__list').length, groups: document.querySelectorAll('[data-testid=rail] [role=radiogroup]').length,
    hscroll: document.documentElement.scrollWidth > innerWidth, railR: rect(rail), unified: rail.dataset.unified,
    runs: { census: rail.querySelectorAll('.sx-run[data-run=census] .sx-tick').length, thread: rail.querySelectorAll('.sx-run[data-run=thread] .sx-tick').length },
  };
});

try {
  /* ───────── Escritorio ───────── */
  for (const [w, h] of [[1440, 900], [1100, 700], [768, 1024]]) {
    const p = await open('#h=s12', w, h);
    const m = await measure(p);
    ok(`${w}×${h}: capítulos I–VI una sola vez y en orden (${m.heads.map((x) => x.text).join(' · ')})`, JSON.stringify(m.heads.map((x) => x.text)) === JSON.stringify(EXPECTED) && m.dupNums === 0 && m.unified === 'true');
    ok(`${w}×${h}: una sola línea (una lista, un grupo de selección) con ${m.runs.census} cortes censales y ${m.runs.thread} hitos de Malvinas como tramos rotulados (${[...new Set(m.caps)].join(', ')})`, m.lists === 1 && m.groups === 1 && m.runs.census === 10 && m.runs.thread === 13 && new Set(m.caps).size === 3);
    ok(`${w}×${h}: ningún nombre cortado ni con puntos suspensivos (capítulos y rótulos de tramo)`, m.clipped.length === 0, m.clipped.join(','));
    ok(`${w}×${h}: los ${m.years} hitos muestran su año legible (cuatro dígitos o «Antes») y no se solapan; los rótulos tampoco; el nombre del capítulo no pisa los hitos`, m.years === 64 && m.badYears.length === 0 && m.overlapYears === 0 && m.overlapCaps === 0 && m.headVsTicks === 0, `${m.badYears.join(',')} · solapes ${m.overlapYears}/${m.overlapCaps}/${m.headVsTicks}`);
    ok(`${w}×${h}: la línea se lee continua (sin huecos de más de 10 px entre segmentos) y la página no se desplaza horizontalmente`, m.gaps === 0 && !m.hscroll, `huecos ${m.gaps}`);
    await shot(p, `0${[1440, 1100, 768].indexOf(w) + 1}-escritorio-${w}-regla-s12`, 230);
    ok(`${w}×${h}: consola sin errores`, p.errors.length === 0, p.errors.join('|'));
    await p.close();
  }

  /* ───────── Escritorio: puntos de la línea y nombre completo ───────── */
  let p = await open('#p=corte-1895', 1440, 900);
  await shot(p, '04-escritorio-censos-regla', 230);
  const act = await p.evaluate(() => ({ run: document.querySelector('.sx-tick[aria-current=step]').closest('.sx-run').dataset.run, seg: document.querySelector('.sx-seg[data-active=true]').dataset.chapter, cap: document.querySelector('.sx-tick[aria-current=step]').closest('.sx-run').querySelector('.sx-run__cap').textContent }));
  ok('el corte censal activo está dentro del tramo «Censos» del capítulo en curso (misma línea; no es otra cronología)', act.run === 'census' && act.cap === 'Censos' && act.seg === 'cap-5', JSON.stringify(act));
  await p.hover('[data-testid=rail-qc-barco-iii]');
  await sleep(250);
  const tip = await p.evaluate(() => { const t = document.querySelector('[data-testid=rail-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); return { text: t.textContent, inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= document.querySelector('[data-testid=rail]').getBoundingClientRect().top + 2 }; });
  ok('al pasar el cursor por un hito se ve su nombre completo (fecha, título y posición) sobre la regla, dentro de la pantalla', !!tip && /^1552 · Ciudad del Barco III: volver hacia el Dulce \(Escena 11 de 44\)$/.test(tip.text) && tip.inView, JSON.stringify(tip));
  await shot(p, '05-escritorio-nombre-completo-hover', 260);
  await p.mouse.move(5, 5);
  await sleep(150);
  ok('al salir el nombre desaparece', !(await p.$('[data-testid=rail-tip]')));
  // teclado: foco en un hito y flechas a lo largo de los tramos
  await p.focus('[data-testid=rail-corte-1895]');
  await sleep(150);
  ok('al enfocar con el teclado se ve el nombre del hito', await p.evaluate(() => /1895/.test(document.querySelector('[data-testid=rail-tip]')?.textContent ?? '')));
  await p.keyboard.press('ArrowRight');
  await sleep(400);
  const after = await p.evaluate(() => ({ hash: location.hash, cur: document.querySelector('.sx-tick[aria-current=step]').dataset.testid }));
  ok('las flechas avanzan hito a hito en el orden de la línea (1895 → 1914) y la URL se sincroniza', after.cur === 'rail-corte-1914' && /1914/.test(after.hash), JSON.stringify(after));
  await axe(p, 'cronología escritorio');
  // recorrer la línea: capítulo por capítulo
  const order = [];
  for (const id of ['rail-cap-1', 'rail-cap-2', 'rail-cap-3', 'rail-cap-4', 'rail-cap-5', 'rail-cap-6']) {
    await click(p, id);
    await sleep(350);
    order.push(await p.evaluate(() => document.querySelector('.sx-seg[data-active=true]')?.dataset.chapter));
  }
  ok('elegir cada capítulo de la regla activa su segmento, en orden (cap-1 … cap-6)', JSON.stringify(order) === JSON.stringify(['cap-1', 'cap-2', 'cap-3', 'cap-4', 'cap-5', 'cap-6']), order.join(','));
  ok('escritorio: consola sin errores tras recorrer la regla', p.errors.length === 0, p.errors.join('|'));
  await p.close();

  /* ───────── Móvil ───────── */
  for (const [w, h] of [[390, 844], [320, 640]]) {
    p = await open('#h=s16', w, h, true);
    const m = await measure(p);
    ok(`móvil ${w}×${h}: capítulos I–VI una vez y en orden; ningún nombre cortado ni abreviado a la fuerza; años legibles en los ${m.years} hitos`, JSON.stringify(m.heads.map((x) => x.text)) === JSON.stringify(EXPECTED) && m.clipped.length === 0 && m.years === 64 && m.badYears.length === 0 && m.overlapYears === 0 && m.overlapCaps === 0 && m.headVsTicks === 0, `${m.clipped.join(',')} ${m.badYears.join(',')}`);
    ok(`móvil ${w}×${h}: la página no se desplaza horizontalmente (solo la regla) y la regla cabe en pantalla`, !m.hscroll && m.railR.l >= -1 && m.railR.r <= w + 1, JSON.stringify(m.railR));
    const vis = await p.evaluate(() => {
      const rail = document.querySelector('[data-testid=rail]').getBoundingClientRect();
      const seg = document.querySelector('.sx-seg[data-active=true]');
      const head = seg.querySelector('.sx-seg__head').getBoundingClientRect();
      const act = document.querySelector('.sx-tick[aria-current=step]').getBoundingClientRect();
      return { head: seg.querySelector('.sx-seg__num').textContent + ' ' + seg.querySelector('.sx-seg__label').textContent, headIn: head.left >= rail.left - 1 && head.right <= rail.right + 1, actIn: act.left >= rail.left - 1 && act.right <= rail.right + 1 };
    });
    ok(`móvil ${w}×${h}: el hito activo queda a la vista y el capítulo en curso mantiene su nombre completo visible (${vis.head})`, vis.headIn && vis.actIn && vis.head === 'VI Estatutos', JSON.stringify(vis));
    // desplazar la regla hacia atrás: el nombre del capítulo en curso sigue visible mientras su tramo lo esté
    await p.evaluate(() => { document.querySelector('[data-testid=rail]').scrollLeft += 120; });
    await sleep(200);
    ok(`móvil ${w}×${h}: al desplazar la regla el nombre del capítulo acompaña a su tramo (no queda fuera de la vista)`, await p.evaluate(() => { const rail = document.querySelector('[data-testid=rail]').getBoundingClientRect(); const h = document.querySelector('.sx-seg[data-active=true] .sx-seg__head').getBoundingClientRect(); return h.left >= rail.left - 1 && h.right <= rail.right + 1; }));
    await shot(p, `06-movil-${w}-regla-s16`, 200);
    // tocar un hito lo activa y muestra su nombre; el HUD lo nombra completo
    await p.$eval('[data-testid=rail-corte-1914]', (e) => e.scrollIntoView({ inline: 'center' }));
    await p.tap('[data-testid=rail-corte-1914]');
    await sleep(500);
    const t = await p.evaluate(() => ({ hash: location.hash, tip: document.querySelector('[data-testid=rail-tip]')?.textContent ?? '', title: (document.querySelector('[data-testid=hud-display], .sx-census-title, h1')?.textContent ?? '') + ' ' + document.body.innerText.slice(0, 600) }));
    ok(`móvil ${w}×${h}: al tocar un hito se activa y su nombre completo queda visible (en la regla y en la escena)`, /1914/.test(t.hash) && /1914/.test(t.tip + t.title), JSON.stringify(t).slice(0, 220));
    await shot(p, `07-movil-${w}-censo-1914-regla`, 200);
    if (w === 390) await axe(p, 'cronología móvil');
    ok(`móvil ${w}×${h}: consola sin errores`, p.errors.length === 0, p.errors.join('|'));
    await p.close();
  }
  p = await open('#h=malvinas-03', 390, 844, true);
  await shot(p, '08-movil-390-malvinas-regla', 200);
  const mv = await p.evaluate(() => ({ cap: document.querySelector('.sx-tick[aria-current=step]').closest('.sx-run').querySelector('.sx-run__cap').textContent, seg: document.querySelector('.sx-seg[data-active=true] .sx-seg__label').textContent }));
  ok('Malvinas: su paso activo está en el tramo «Malvinas» del capítulo en curso (la regla no lo trata como otro mapa ni otra cronología)', mv.cap === 'Malvinas' && mv.seg === 'Revolución', JSON.stringify(mv));
  const hilo = await p.evaluate(() => ({ hud: document.querySelector('[data-testid=hud-kicker]').textContent, anuncio: document.querySelector('[data-testid=announcer]').textContent }));
  ok('el encabezado y el anuncio accesible identifican Malvinas como hilo, sin capítulo VII', /Hilo de Malvinas/.test(hilo.hud) && /Hilo de Malvinas/.test(hilo.anuncio) && !/Capítulo 7|Cap\. 7/.test(hilo.hud), JSON.stringify(hilo));
  await p.close();
} catch (e) {
  ok('el E2E terminó sin excepciones', false, e.stack ?? e);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ total: results.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
process.exit(failed.length ? 1 : 0);

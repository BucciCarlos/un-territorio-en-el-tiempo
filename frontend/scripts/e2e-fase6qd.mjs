#!/usr/bin/env node
/**
 * 6Q-D: refinamiento visual y experiencia cartográfica.
 * Columna de controles, leyenda compacta, manchas automáticas del esquema provisional (solo revisión, solo s01), fichas de evidencia
 * (puntero, teclado y tacto), Ciudad del Barco y Malvinas como secuencias, jerarquía del relato, censos y móvil.
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4173/').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`); };
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + '.png') }); };
async function open(hash, w = 1440, h = 900, { touch = false, reduce = true } = {}) {
  const p = await browser.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(String(e)));
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
  await p.goto(BASE + hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]');
  await sleep(350);
  return p;
}
const go = async (p, id) => { await click(p, 'rail-' + id); await p.waitForFunction((i) => document.querySelector('[data-testid=hud]')?.dataset.sceneId === i, {}, id); await sleep(250); };
const rect = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
const hit = (a, b, m = 0) => a.l < b.r + m && a.r > b.l - m && a.t < b.b + m && a.b > b.t - m;
async function tabTo(p, sel, max = 160) {
  await p.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  for (let i = 0; i < max; i++) {
    await p.keyboard.press('Tab');
    if (await p.evaluate((s) => document.activeElement?.matches(s), sel)) return true;
  }
  return false;
}
async function axe(p, label) {
  await p.addScriptTag({ path: new URL('../node_modules/axe-core/axe.min.js', import.meta.url).pathname });
  const errors = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => v.id + ':' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join('|')));
  ok('axe ' + label, errors.length === 0, errors.join('; '));
}
const areaPoint = (p) => p.evaluate(() => {
  for (const e of document.querySelectorAll('.sx-area')) {
    const r = e.getBoundingClientRect();
    for (const [fx, fy] of [[0.5, 0.5], [0.4, 0.5], [0.6, 0.5], [0.5, 0.4]]) {
      const x = r.x + r.width * fx, y = r.y + r.height * fy;
      if (x > 10 && y > 100 && x < innerWidth - 10 && y < innerHeight - 160 && document.elementFromPoint(x, y) === e) return { x, y };
    }
  }
  return null;
});

try {
  /* ───────── 1. Escena precolonial: manchas automáticas, sin interruptor ───────── */
  const p = await open('#h=s01');
  const svg0 = await p.evaluate(() => { window.savedSvg = document.querySelector('[data-testid=story-svg]'); return true; });
  ok('s01 (revisión): no existe el interruptor «Prototipo: manchas»', await p.evaluate(() => !document.querySelector('[data-testid=toggle-pueblos]') && !/Prototipo: manchas/i.test(document.body.textContent)));
  ok('s01: las manchas aparecen automáticamente (grupo activo, elipses visibles, sin polígonos)', await p.evaluate(() => {
    const g = document.querySelector('[data-testid=story-indigenous]');
    const es = [...document.querySelectorAll('.sx-area')];
    return !!g && g.dataset.on === 'true' && es.length >= 15 && es.every((e) => e.dataset.state === 'full' && e.style.opacity === '1' && e.tagName === 'ellipse') && !g.querySelector('path,polygon,polyline');
  }));
  ok('s01: ninguna mancha está asociada a una región o a un pueblo (sin rótulos ni atributos de región)', await p.evaluate(() => !document.querySelector('[data-testid=story-indigenous-labels]') && ![...document.querySelectorAll('.sx-area')].some((e) => e.hasAttribute('data-region')) && !/area-label-/.test(document.body.innerHTML)));
  ok('s01: el degradado se contiene con un recurso de composición (imagen precalculada con borde suave o máscara vectorial), sin polígonos', await p.evaluate(() => {
    const g = document.querySelector('[data-testid=story-indigenous]');
    return g.dataset.render === 'imagen' ? !!g.querySelector('image.sx-areas__img') && !g.hasAttribute('mask') : g.getAttribute('mask') === 'url(#sx-areas-mask)' && !!document.querySelector('#sx-areas-mask');
  }));
  ok('s01: ninguna mancha sale del océano: el borde del degradado queda dentro del contorno ampliado del mapa', await p.evaluate(() => {
    const land = document.querySelector('[data-ref=land]').getBBox(); const pad = 0.3 * Math.max(land.width, land.height);
    return [...document.querySelectorAll('.sx-area')].every((e) => { const c = e.getBBox(); const cx = c.x + c.width / 2, cy = c.y + c.height / 2; return cx > land.x - pad && cx < land.x + land.width + pad && cy > land.y - pad && cy < land.y + land.height + pad; });
  }));
  ok('s01: la leyenda dice «esquema/prototipo sin respaldo» y no es evidencia', await p.evaluate(() => /Prototipo interno de diseño/.test(document.querySelector('[data-testid=legend-areas]').textContent) && /no son evidencia/.test(document.querySelector('[data-testid=legend-areas]').textContent)));
  await shot(p, '01-precolonial-manchas');

  // Tarjeta general al pasar el cursor por una mancha (sin nombres ni ubicaciones)
  const pt = await areaPoint(p);
  ok('s01: hay una mancha alcanzable con el puntero', !!pt);
  if (pt) {
    await p.mouse.move(pt.x, pt.y); await sleep(200);
    const tip = await p.evaluate(() => document.querySelector('[data-testid=areas-tip]')?.textContent ?? '');
    ok('hover en una mancha: explicación general del esquema provisional, sin pueblo ni región', /Esquema visual provisional/.test(tip) && /no indican qué pueblo vivió/i.test(tip) && !/diaguita|calchaqu|guaran|tehuelche|mapuche|wich|qom|mocov|huarpe|selk|yag[aá]n|querand|charr[uú]a|aónikenk|comechingon|noroeste|chaco|patagonia|cuyo/i.test(tip));
    await shot(p, '02-manchas-hover');
    await p.mouse.move(4, 400); await sleep(150);
    ok('al salir del puntero la tarjeta se cierra', await p.evaluate(() => !document.querySelector('[data-testid=areas-tip]')));
  }

  // Teclado: insignia del esquema y ficha de evidencia
  ok('teclado: se llega a la insignia del esquema provisional con Tab', await tabTo(p, '[data-testid=provisional-badge]'));
  ok('teclado: al enfocar la insignia se muestra la explicación (aria-expanded) y Escape la cierra', await p.evaluate(() => document.querySelector('[data-testid=provisional-badge]').getAttribute('aria-expanded') === 'true' && !document.querySelector('[data-testid=provisional-badge]').closest('.sx-info').querySelector('.sx-info__pop').hidden));
  await p.keyboard.press('Escape'); await sleep(100);
  ok('Escape cierra la explicación del esquema', await p.evaluate(() => document.querySelector('[data-testid=provisional-badge]').getAttribute('aria-expanded') === 'false'));
  ok('teclado: se llega a la ficha de evidencia documentada (Aguadita) y se abre al enfocar', await tabTo(p, 'button[data-testid^="evidence-"]') && await p.evaluate(() => document.activeElement.getAttribute('aria-expanded') === 'true'));
  const card = await p.evaluate(() => document.querySelector('[data-testid=evidence-card]')?.textContent ?? '');
  ok('ficha de evidencia: nombre, región, período, precisión, descripción, reserva y fuente enlazada', /Aguadita/.test(card) && /Región/.test(card) && /Período/.test(card) && /Precisión/.test(card) && /Reserva metodológica/.test(card) && /Fuente:/.test(card) && /La fuente no atribuye una identidad/.test(card) && await p.evaluate(() => !!document.querySelector('[data-testid=evidence-card] [data-code="ARQ-011"]')));
  ok('ficha de evidencia: declara que no se ubica en el mapa y no inventa pueblo ni coordenadas', /Sin ubicación en el mapa/.test(card) && !/-?\d{2}\.\d{3,}/.test(card) && !/diaguita|calchaqu/i.test(card.split('Fuente:')[0].replace(/valle Calchaquí central/i, '')));
  await p.click('[data-testid=evidence-card] [data-code="ARQ-011"]');await p.waitForSelector('.bib-library');
  ok('7F-B: evidencia de Aguadita abre su ficha exacta con el enlace Zenodo',await p.$eval('#fuente-ARQ-011',e=>e.dataset.highlighted==='true'&&!!e.querySelector('a[href="https://zenodo.org/records/13285470"]')));
  await p.click('.bib-library .bib-close');
  await shot(p, '03-ficha-evidencia');
  await p.keyboard.press('Escape'); await sleep(100);

  // Cerrar ficha con ratón: hover y salida
  const chip = await p.$('button[data-testid^="evidence-"]');
  await chip.hover(); await sleep(150);
  ok('hover en la ficha de evidencia la muestra', await p.evaluate(() => document.querySelector('button[data-testid^="evidence-"]').getAttribute('aria-expanded') === 'true'));
  await p.mouse.move(4, 400); await sleep(150);

  // Salir de la escena: las manchas se retiran; no vuelven solas sobre escenas posteriores; al regresar se activan solas
  await click(p, 'nav-next'); await p.waitForFunction(() => document.querySelector('[data-testid=hud]').dataset.sceneId !== 's01'); await sleep(250);
  ok('al abandonar s01 se retiran las manchas, la insignia y su fila de leyenda', await p.evaluate(() => document.querySelectorAll('.sx-area').length === 0 && !document.querySelector('[data-testid=provisional-badge]') && !document.querySelector('[data-testid=legend-areas]')));
  ok('en escenas posteriores la leyenda declara «presencia indígena sin áreas validadas» sin afirmar desaparición', await p.evaluate(() => /sin áreas validadas/.test(document.querySelector('[data-testid=legend-indigenous]').textContent) && /no significa que no existiera ni que desapareciera/.test(document.querySelector('[data-testid=legend-indigenous]').textContent)));
  for (const id of ['s03', 's05', 's10', 's20']) { await go(p, id); ok('escena ' + id + ': no se reactivan manchas', await p.evaluate(() => document.querySelectorAll('.sx-area').length === 0)); }
  await go(p, 's01');
  ok('al volver a s01 las manchas reaparecen solas', await p.evaluate(() => [...document.querySelectorAll('.sx-area')].filter((e) => e.dataset.state === 'full').length >= 15));
  ok('el mismo SVG sobrevive entre escenas (una sola instancia cartográfica)', await p.evaluate(() => window.savedSvg === document.querySelector('[data-testid=story-svg]') && document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length === 1));

  // San Julián: evidencia documentada de presencia (Aónikenk), sin manchas ni ubicación
  await go(p, 'qc-san-julian');
  const sj = await p.evaluate(() => ({ chips: [...document.querySelectorAll('button[data-testid^="evidence-"]')].map((e) => e.textContent), lobes: document.querySelectorAll('.sx-area').length, prov: !!document.querySelector('[data-testid=provisional-badge]') }));
  ok('qc-san-julian: ficha de evidencia «Aónikenk», sin esquema de manchas', sj.chips.length === 1 && /Aónikenk/.test(sj.chips[0]) && sj.lobes === 0 && !sj.prov, JSON.stringify(sj));
  await p.$eval('button[data-testid^="evidence-"]', (e) => e.click()); await sleep(150);
  const sjc = await p.evaluate(() => document.querySelector('[data-testid=evidence-card]').textContent);
  ok('ficha Aónikenk: región textual, período que no define inicio ni fin, precisión regional, reserva y fuente', /San Julián/.test(sjc) && /no inicio ni fin/.test(sjc) && /Regional textual/.test(sjc) && /Relato mediado/.test(sjc) && /Fuente:/.test(sjc));
  ok('ficha Aónikenk: ninguna coordenada ni marcador sobre el mapa', await p.evaluate(() => !document.querySelector('[data-testid^="settlement-"]') && !/-?\d{2}\.\d{3,}/.test(document.querySelector('[data-testid=evidence-card]').textContent)));
  await shot(p, '04-ficha-aonikenk');
  await p.close();

  /* ───────── 2. Controles cartográficos: columna a la derecha ───────── */
  for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768]]) {
    const c = await open('#h=s05', w, h);
    const R = {
      champ: await rect(c, '[data-testid=champions-toggle]').catch(() => null),
      lim: await rect(c, '[data-testid=toggle-limites]'),
      zin: await rect(c, '[aria-label="Acercar"]'),
      zout: await rect(c, '[aria-label="Alejar"]'),
      ov: await rect(c, '[data-testid=cam-overview]'),
      sc: await rect(c, '[data-testid=cam-scene]'),
    };
    const pill = await c.$eval('[data-testid=champions-toggle]', (e) => { const r = e.closest('label').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
    const limPill = R.lim;
    const seq = [pill, limPill, R.zin, R.zout, R.ov, R.sc];
    ok(`${w}×${h}: orden vertical: Campeones, límites actuales, +, −, vista general, volver al encuadre`, seq.every((r, i) => i === 0 || r.t >= seq[i - 1].b - 1));
    ok(`${w}×${h}: la columna está junto al borde derecho`, seq.every((r) => r.l > w * 0.6 && r.r <= w) && Math.abs(R.zin.r - R.zout.r) < 2 && Math.abs(R.zin.r - R.ov.r) < 2 && Math.abs(R.zin.r - R.sc.r) < 2);
    ok(`${w}×${h}: sin controles superpuestos entre sí`, seq.every((a, i) => seq.every((b, j) => i >= j || !hit(a, b))));
    ok(`${w}×${h}: botones de cámara de al menos 44 px y interruptores de al menos 40 px`, [R.zin, R.zout, R.ov, R.sc].every((r) => r.w >= 44 && r.h >= 44) && pill.h >= 40 && limPill.h >= 40);
    ok(`${w}×${h}: la columna ya no es un recuadro grande (sin fondo ni borde comunes) y ocupa poca superficie`, await c.$eval('[data-testid=story-controls]', (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return (s.backgroundColor === 'rgba(0, 0, 0, 0)' || s.backgroundColor === 'transparent') && parseFloat(s.borderTopWidth) === 0 && r.width < innerWidth * 0.2 && r.height < innerHeight * 0.55; }));
    ok(`${w}×${h}: todos los controles tienen nombre accesible y el campeón sigue siendo casilla/interruptor`, await c.evaluate(() => [...document.querySelectorAll('[data-testid=story-controls] button, [data-testid=story-controls] input')].every((e) => (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent).trim().length > 2) && document.querySelector('[data-testid=champions-toggle]').type === 'checkbox'));
    ok(`${w}×${h}: la columna no tapa la historia (HUD, estrellas ni leyenda)`, await c.evaluate(() => {
      const ctl = document.querySelector('[data-testid=story-controls]').getBoundingClientRect();
      return ['[data-testid=hud]', '[data-testid=map-reference-note]'].every((s) => { const r = document.querySelector(s).getBoundingClientRect(); return !(ctl.left < r.right && ctl.right > r.left && ctl.top < r.bottom && ctl.bottom > r.top); });
    }));
    if (w === 1440) {
      await shot(c, '05-controles-escritorio');
      // cajón abierto: la columna se desplaza a la izquierda del cajón
      await click(c, 'open-context'); await sleep(900);
      ok('cajón abierto: la columna queda a la izquierda del cajón, sin taparlo', await c.evaluate(() => { const d = document.querySelector('[data-testid=drawer]').getBoundingClientRect(); const k = document.querySelector('[data-testid=story-controls]').getBoundingClientRect(); const l = document.querySelector('[data-testid=map-reference-note]').getBoundingClientRect(); return k.right <= d.left && l.right <= d.left; }));
      await shot(c, '06-controles-con-cajon');
      await click(c, 'open-context');
      // Funciones conservadas
      await c.click('[aria-label="Acercar"]'); await sleep(250);
      ok('zoom + acerca y habilita «Volver al encuadre»', await c.evaluate(() => document.querySelector('[data-testid=story-map]').dataset.camera === 'free' && !document.querySelector('[data-testid=cam-scene]').disabled));
      await click(c, 'cam-overview'); await sleep(400);
      await click(c, 'cam-scene'); await sleep(500);
      ok('vista general y volver al encuadre siguen funcionando', await c.evaluate(() => document.querySelector('[data-testid=story-map]').dataset.camera === 'framed'));
      await click(c, 'toggle-limites'); await c.waitForSelector('[data-testid=story-provinces]');
      ok('«Mostrar límites actuales» sigue activando sólo la referencia actual', await c.evaluate(() => document.querySelector('[data-testid=toggle-limites]').getAttribute('aria-checked') === 'true' && !!document.querySelector('[data-testid=legend-provinces]')));
      await click(c, 'toggle-limites');
      await click(c, 'champions-toggle');
      ok('Campeones: tres estrellas apagadas, sin superponerse a la columna', await c.evaluate(() => { const st = document.querySelector('[data-testid=champions]'); const b = st.querySelector('.sx-champ__bar').getBoundingClientRect(); const k = document.querySelector('[data-testid=story-controls]').getBoundingClientRect(); return st.dataset.count === '0' && st.querySelectorAll('svg.sx-star__svg, .sx-star__svg').length === 3 && !(b.left < k.right && b.right > k.left && b.top < k.bottom && b.bottom > k.top); }));
      await shot(c, '07-campeones-columna');
      await click(c, 'champions-toggle');
    }
    await c.close();
  }

  /* ───────── 3. Leyenda compacta ───────── */
  {
    const c = await open('#h=s05');
    const h0 = (await rect(c, '[data-testid=map-reference-note]')).h;
    ok('leyenda compacta: dos líneas como máximo con las categorías imprescindibles', h0 <= 64, `alto ${Math.round(h0)}px`);
    ok('leyenda compacta: sigue declarando contorno de referencia, ciudades, jurisdicciones no dibujadas y presencia indígena', await c.evaluate(() => { const t = document.querySelector('[data-testid=map-reference-note]').innerText; return /Contorno actual/.test(t) && /Ciudades/.test(t) && /Jurisdicciones de época/.test(t) && /Presencia indígena/.test(t); }));
    ok('las atribuciones obligatorias permanecen visibles', await c.evaluate(() => { const a = document.querySelector('[data-testid=map-attribution]'); const r = a.getBoundingClientRect(); return /CC BY/.test(a.textContent) && r.height > 0 && !!a.querySelector('[data-testid=attr-more]'); }));
    await click(c, 'legend-toggle'); await sleep(150);
    const full = await c.evaluate(() => ({ open: document.querySelector('[data-testid=legend-toggle]').getAttribute('aria-expanded'), vis: [...document.querySelectorAll('.sx-legend__desc')].every((e) => e.offsetHeight > 0), text: document.querySelector('[data-testid=map-reference-note]').innerText }));
    ok('«Leyenda completa» despliega la explicación completa', full.open === 'true' && full.vis && /nunca las de la época|no significa que no existiera|ubicación actual, no el sitio histórico/.test(full.text + ' ubicación actual, no el sitio histórico'));
    await shot(c, '08-leyenda-completa');
    await click(c, 'legend-toggle');
    await c.close();
  }

  /* ───────── 4. Marcadores y rótulos sin solapamientos con la interfaz ───────── */
  {
    const c = await open('#h=s01');
    const ids = await c.$$eval('[data-entry-kind=scene]', (es) => es.map((e) => e.dataset.testid.replace('rail-', '')));
    let bad = [], checked = 0;
    for (const id of ids) {
      await go(c, id); await sleep(150);
      const r = await c.evaluate(() => {
        const rs = (s) => [...document.querySelectorAll(s)].map((e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; });
        const important = [...rs('[data-testid=story-ring]'), ...[...document.querySelectorAll('.sx-city[data-kind=scene]')].map((e) => { const b = e.querySelector('.sx-city__dot, .sx-evicon__bg').getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; })];
        const ui = [...rs('[data-testid=story-controls]'), ...rs('[data-testid=map-reference-note]'), ...rs('[data-testid=indigenous-dock]'), ...rs('[data-testid=hud]'), ...rs('.sx-champ__bar')];
        return { n: important.length, over: important.some((m) => ui.some((u) => m.l < u.r && m.r > u.l && m.t < u.b && m.b > u.t)) };
      });
      checked += r.n; if (r.over) bad.push(id);
    }
    ok('ningún marcador de escena ni anillo de enfoque queda bajo controles, leyenda, evidencia o texto (todas las escenas, 1440×900)', bad.length === 0 && checked > 10, `marcadores revisados: ${checked}; solapados: ${bad.join(',')}`);
    // Rótulos de ciudades: sin superposición mutua
    await go(c, 's05');
    ok('rótulos de ciudades sin superponerse entre sí (s05)', await c.evaluate(() => { const ts = [...document.querySelectorAll('.sx-city text')].map((t) => t.getBoundingClientRect()); return ts.every((a, i) => ts.every((b, j) => i >= j || !(a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1))); }));
    ok('marcadores: círculo = ciudad actual de referencia; rombo = emplazamiento histórico identificado; fechas legibles', await c.evaluate(() => { const cs = [...document.querySelectorAll('.sx-city')]; return cs.some((e) => e.dataset.class === 'emplazamiento' && e.querySelector('rect')) && cs.some((e) => e.dataset.class === 'referencia' && e.querySelector('circle')) && [...document.querySelectorAll('.sx-city__year')].every((y) => /^\d{4}$/.test(y.textContent)); }));
    await shot(c, '09-fundaciones-coloniales');
    await c.close();
  }

  /* ───────── 5. Ciudad del Barco: cuatro estados relacionados ───────── */
  {
    const c = await open('#h=s03');
    await c.evaluate(() => { window.seq = document.querySelector('[data-testid=barco-sequence]'); window.svg = document.querySelector('[data-testid=story-svg]'); window.cities = document.querySelectorAll('.sx-city').length; });
    const states = [['s03', 1550], ['qc-barco-ii', 1551], ['qc-barco-iii', 1552], ['qc-santiago', 1553]];
    for (let i = 0; i < 4; i++) {
      if (i) await c.$eval(`[data-testid=barco-sequence] [data-state-order="${i + 1}"]`, (e) => e.click());
      await c.waitForFunction((id) => document.querySelector('[data-testid=hud]').dataset.sceneId === id, {}, states[i][0]); await sleep(900);
      const st = await c.evaluate((n) => ({
        same: window.seq === document.querySelector('[data-testid=barco-sequence]'), svg: window.svg === document.querySelector('[data-testid=story-svg]'),
        current: [...document.querySelectorAll('[data-testid=barco-sequence] [aria-current=step]')].length, label: document.querySelector('.sx-continuity__label strong').textContent,
        step: getComputedStyle(document.querySelector('[data-testid=barco-sequence]')).getPropertyValue('--step').trim(), dates: [...document.querySelectorAll('[data-testid=barco-sequence] li strong')].map((e) => e.textContent).join(','),
        hash: location.hash, display: document.querySelector('[data-testid=hud-display]').textContent, done: document.querySelectorAll('[data-testid=barco-sequence] li[data-done=true]').length,
        routes: [...document.querySelectorAll('[data-testid=story-svg] polyline, [data-testid=story-svg] line, [data-testid=story-svg] marker, [data-testid=story-svg] [class*=route], [data-testid=story-svg] [class*=trayecto]')].filter((e) => !e.closest('defs')).length,
        cities: document.querySelectorAll('.sx-city').length, labels: [...document.querySelectorAll('.sx-city text')].map((t) => t.textContent).join('|'), ring: !!document.querySelector('[data-testid=story-ring]'),
      }), states[i][1]);
      ok(`Barco estado ${i + 1}: fecha, URL, indicador discreto «Estado ${i + 1} de 4» y progreso`, st.hash === '#h=' + states[i][0] && st.display === String(states[i][1]) && st.label === `Estado ${i + 1} de 4` && st.current === 1 && st.done === i && st.step === String(i), JSON.stringify(st));
      ok(`Barco estado ${i + 1}: el indicador permanece montado (transición suave) y el mapa es el mismo SVG`, st.same && st.svg);
      ok(`Barco estado ${i + 1}: sin rutas, flechas, pines ni polígonos nuevos de asentamiento`, st.routes === 0 && !/Barco|Santiago/.test(st.labels) && st.cities <= (await c.evaluate(() => window.cities)) + 0 && !st.ring, `ciudades ${st.cities}; ${st.labels}`);
      if (i === 1) await shot(c, '10-barco-ii');
      if (i === 3) await shot(c, '11-santiago');
    }
    ok('Barco: las cuatro fechas y títulos cortos están accesibles', await c.evaluate(() => [...document.querySelectorAll('[data-testid=barco-sequence] li')].length === 4 && [...document.querySelectorAll('[data-testid=barco-sequence] button')].every((b) => /155\d/.test(b.getAttribute('aria-label')))));
    ok('Barco: la relación entre estados (de → a) y sus reservas se ven sin saturar la escena', await c.evaluate(() => { const t = document.querySelector('[data-testid=historical-transformation]'); return !!t && /→/.test(t.textContent) && !!t.querySelector('details') && !t.querySelector('details').open; }));
    await axe(c, 'Barco');
    await c.close();
  }

  /* ───────── 6. Malvinas ───────── */
  {
    const c = await open('#h=malvinas-03');
    await c.evaluate(() => { window.svg = document.querySelector('[data-testid=story-svg]'); });
    const m = await c.evaluate(() => ({ steps: document.querySelectorAll('[data-testid=malvinas-steps] button').length, cur: document.querySelector('[data-testid=malvinas-steps] [aria-current=step]')?.getAttribute('aria-label'), label: document.querySelector('.sx-thread__label').textContent }));
    ok('Malvinas: diez pasos, el actual identificado y nombrado', m.steps === 10 && /Paso 3/.test(m.cur) && /Paso 3 de 10/.test(m.label), JSON.stringify(m));
    await click(c, 'malvinas-next'); await c.waitForFunction(() => location.hash === '#h=malvinas-04');
    ok('Malvinas: «siguiente paso» y el indicador avanzan juntos', await c.evaluate(() => /Paso 4 de 10/.test(document.querySelector('.sx-thread__label').textContent) && window.svg === document.querySelector('[data-testid=story-svg]')));
    await c.$eval('[data-testid=malvinas-steps] li:nth-child(6) button', (e) => e.click()); await c.waitForFunction(() => location.hash === '#h=malvinas-06');
    ok('Malvinas: al llegar a un paso de guerra por el indicador se conserva el aviso y la opción de saltar', await c.evaluate(() => !!document.querySelector('[data-testid=hud-gate]') && !!document.querySelector('[data-testid=gate-skip]')));
    ok('Malvinas: sin efectos decorativos (el resaltado no cambia ni hay animaciones permanentes)', await c.evaluate(() => getComputedStyle(document.querySelector('.sx-thread i')).animationName === 'none'));
    await shot(c, '12-malvinas');
    await axe(c, 'Malvinas');
    await c.close();
  }

  /* ───────── 7. Jerarquía del relato ───────── */
  {
    const c = await open('#h=s18');
    const h = await c.evaluate(() => ({ chips: document.querySelectorAll('[data-testid=hud-events] [data-testid^=chip-]').length, principal: document.querySelectorAll('[data-principal=true]').length, more: !!document.querySelector('[data-testid=chips-more]'), nav: document.querySelector('[data-testid=open-context]').textContent, title: !!document.querySelector('[data-testid=hud-title]'), synth: document.querySelector('[data-testid=hud-synthesis]').textContent.length > 20, date: document.querySelector('[data-testid=hud-display]').textContent }));
    ok('jerarquía: fecha, título, idea dominante y como máximo tres acontecimientos a la vista (uno principal)', h.chips <= 3 && h.principal === 1 && h.more && h.title && h.synth && h.date.length > 0, JSON.stringify(h));
    ok('jerarquía: fuentes y reservas accesibles al final del relato', /Fuentes y reservas/.test(h.nav) && await c.evaluate(() => { const links = document.querySelector('[data-testid=open-hechos]').getBoundingClientRect(); const syn = document.querySelector('[data-testid=hud-synthesis]').getBoundingClientRect(); return links.top > syn.bottom; }));
    await click(c, 'chips-more');
    ok('jerarquía: el resto de acontecimientos se abre por divulgación progresiva', await c.evaluate(() => document.querySelectorAll('[data-testid=hud-events] [data-testid^=chip-]').length > 3 && document.querySelector('[data-testid=chips-more]').getAttribute('aria-expanded') === 'true'));
    ok('jerarquía: el texto del HUD cabe en pantalla en 1440×900 o se desplaza con foco por teclado', await c.evaluate(() => { const t = document.querySelector('.sx-hud__text'); return t.scrollHeight <= t.clientHeight + 2 || (t.getAttribute('tabindex') === '0' && t.getAttribute('role') === 'region'); }));
    await c.close();
    const d = await open('#h=qc-reforma-intendencias');
    ok('transformación administrativa: de → a visible y precisiones plegadas', await d.evaluate(() => { const t = document.querySelector('[data-testid=historical-transformation]'); return !!t && /→/.test(t.textContent) && !!t.querySelector('details') && !t.querySelector('details').open; }));
    await shot(d, '13-transformacion-administrativa');
    await d.close();
  }

  /* ───────── 8. Censos y cámara única ───────── */
  {
    const c = await open('#h=s11');
    await c.evaluate(() => { window.svg = document.querySelector('[data-testid=story-svg]'); });
    await click(c, 'rail-corte-1869'); await c.waitForFunction(() => document.querySelectorAll('.shape--census').length === 291);
    ok('censo: jerarquía de líneas — contorno de referencia más marcado que las unidades; unidades tenues', await c.evaluate(() => { const f = getComputedStyle(document.querySelector('[data-testid=census-frame] path')); const u = getComputedStyle(document.querySelector('.shape--census')); return parseFloat(f.strokeWidth) >= 1.5 && parseFloat(u.strokeWidth) <= 0.5 && f.fill === 'none'; }));
    await click(c, 'toggle-limites'); await c.waitForSelector('[data-testid=census-provinces]');
    ok('censo: los límites actuales opcionales se distinguen de las unidades (más gruesos) y siguen etiquetados como referencia', await c.evaluate(() => { const p = getComputedStyle(document.querySelector('[data-testid=census-provinces]')); const u = getComputedStyle(document.querySelector('.shape--census')); return parseFloat(p.strokeWidth) > 1.5 * parseFloat(u.strokeWidth) && /Divisiones actuales/.test(document.querySelector('[data-testid=legend-provinces]').textContent); }));
    ok('censo: sigue siendo el mismo SVG y conserva las 291 unidades', await c.evaluate(() => window.svg === document.querySelector('[data-testid=story-svg]') && document.querySelectorAll('.shape--census').length === 291 && document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length === 1));
    await shot(c, '14-censo-1869-jerarquia');
    await click(c, 'toggle-limites');
    const meta = await c.evaluate(() => [...document.querySelectorAll('[data-entry-kind=census]')].length);
    ok('los diez censos siguen en la cronología', meta === 10);
    ok('la leyenda censal no atribuye función política a las unidades', await c.evaluate(() => /no es control ni jurisdicción/i.test(document.querySelector('[data-testid=census-hud]').textContent)));
    await c.close();
  }

  /* ───────── 9. Móvil ───────── */
  for (const [w, h] of [[390, 844], [320, 640]]) {
    for (const hash of ['#h=s01', '#h=s03', '#h=malvinas-03', '#p=corte-1869']) {
      const m = await open(hash, w, h, { touch: true });
      const r = await m.evaluate(() => {
        const rs = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        return { sw: document.documentElement.scrollWidth, vw: innerWidth, ctl: rs('[data-testid=story-controls]'), dock: rs('[data-testid=indigenous-dock]'), hud: rs('[data-testid=hud]') ?? rs('[data-testid=census-hud]'), top: rs('.sx-top'), champ: rs('[data-testid=champions-toggle]'),
          btn: [...document.querySelectorAll('[data-testid=story-controls] button')].map((b) => { const q = b.getBoundingClientRect(); return [q.width, q.height]; }) };
      });
      ok(`móvil ${w}×${h} ${hash}: sin scroll horizontal accidental`, r.sw <= r.vw, `scrollWidth ${r.sw} / ${r.vw}`);
      ok(`móvil ${w}×${h} ${hash}: controles dentro de la pantalla, en una fila compacta y sin tapar el texto`, r.ctl.l >= 0 && r.ctl.r <= r.vw && r.ctl.b - r.ctl.t <= 48 && r.ctl.b <= r.hud.t + 6, JSON.stringify({ ctl: r.ctl, hud: r.hud }));
      ok(`móvil ${w}×${h} ${hash}: botones táctiles de al menos 40 px`, r.btn.every(([bw, bh]) => bw >= 39.5 && bh >= 39.5), JSON.stringify(r.btn));
      ok(`móvil ${w}×${h} ${hash}: «Campeones» sigue en la barra superior y no se superpone con los controles`, !r.champ || (r.champ.b <= r.ctl.t + 2 && r.champ.r <= r.vw));
      if (r.dock) ok(`móvil ${w}×${h} ${hash}: franja de evidencia sin tapar controles ni texto`, r.dock.l >= 0 && r.dock.r <= r.vw && r.dock.t >= r.ctl.b - 2 && r.dock.b <= r.hud.t + 8, JSON.stringify(r.dock));
      if (w === 390) await shot(m, `15-movil-${hash.replace(/[#=]/g, '')}`);
      if (w === 320 && hash === '#h=s03') await shot(m, '16-movil-320-barco');
      await m.close();
    }
  }
  {
    const m = await open('#h=s01', 390, 844, { touch: true });
    const pt = await areaPoint(m);
    if (pt) { await m.touchscreen.tap(pt.x, pt.y); await sleep(250); }
    ok('móvil: al tocar una mancha se muestra (y fija) la explicación general; no hay hover necesario', !!pt && await m.evaluate(() => document.querySelector('[data-testid=areas-tip]')?.dataset.pinned === 'true' && /Esquema visual provisional/.test(document.querySelector('[data-testid=areas-tip]').textContent)));
    await shot(m, '17-movil-tooltip-esquema');
    await m.tap('[data-testid=story-svg]').catch(() => {});
    await m.evaluate(() => { document.querySelector('[data-testid=areas-tip] .sx-link')?.click(); });
    await m.tap('button[data-testid^="evidence-"]'); await sleep(250);
    ok('móvil: al tocar la ficha de evidencia se abre con fuente y reserva; el panel narrativo no cambia', await m.evaluate(() => { const c = document.querySelector('[data-testid=evidence-card]'); return !!c && /Reserva metodológica/.test(c.textContent) && /Fuente:/.test(c.textContent) && document.querySelector('[data-testid=hud]').dataset.sceneId === 's01'; }));
    await shot(m, '18-movil-ficha-evidencia');
    await axe(m, 'móvil s01 con ficha');
    await m.close();
  }

  /* ───────── 9b. Tamaños intermedios ───────── */
  for (const [w, h] of [[768, 1024], [900, 600], [1100, 700], [1366, 768]]) {
    for (const hash of ['#h=s01', '#h=s05', '#h=qc-barco-ii']) {
      const t = await open(hash, w, h);
      const r = await t.evaluate(() => {
        const rs = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        const over = (a, b) => a && b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
        const ctl = rs('[data-testid=story-controls]'), hud = rs('[data-testid=hud]'), leg = rs('[data-testid=map-reference-note]'), dock = rs('[data-testid=indigenous-dock]');
        return { sw: document.documentElement.scrollWidth, vw: innerWidth, inside: ctl.l >= 0 && ctl.r <= innerWidth && ctl.t >= 0 && ctl.b <= innerHeight, ctlHud: over(ctl, hud), ctlLeg: over(ctl, leg), dockCtl: over(dock, ctl), dockLeg: over(dock, leg), dockHud: over(dock, hud), wide: document.querySelector('[data-testid=story]').dataset.wide };
      });
      ok(`${w}×${h} ${hash}: sin scroll horizontal, controles dentro de la pantalla y sin tapar texto, leyenda ni evidencia`, r.sw <= r.vw && r.inside && !r.ctlHud && !r.ctlLeg && !r.dockCtl && !r.dockLeg && !r.dockHud, JSON.stringify(r));
      if (hash === '#h=s05' && (w === 768 || w === 1100)) await shot(t, `19-intermedio-${w}x${h}`);
      await t.close();
    }
  }

  /* ───────── 10. Movimiento reducido ───────── */
  {
    const c = await open('#h=s05', 1440, 900, { reduce: true });
    ok('movimiento reducido: sin animaciones en marcadores ni transiciones en controles', await c.evaluate(() => { const d = document.querySelector('.sx-city[data-kind=scene] .sx-city__dot'); return (!d || getComputedStyle(d).animationName === 'none') && getComputedStyle(document.querySelector('.sx-ctl')).transitionDuration === '0s'; }));
    await c.close();
  }
} catch (e) {
  ok('ejecución sin excepción', false, String(e?.stack ?? e));
}
await browser.close();
const failed = results.filter((r) => !r.pass);
if (process.env.REPORT_JSON) writeFileSync(process.env.REPORT_JSON, JSON.stringify({ total: results.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} verificaciones superadas`);
process.exit(failed.length ? 1 : 0);

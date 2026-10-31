/** F6B: reutiliza el instrumento F6 y amplía controles/transiciones. Corrección del ensayo: recorte de controles desplazables y padding de créditos del riel, no cambia la aplicación. */
/**
 * E19 · F6 · capturas reales (Chrome headless) de las 54 escenas y de los puntos de control, en 1366×850, 390×844 y 360×640, sobre la compilación E19
 * propia servida en 127.0.0.1:4362, con comprobaciones automáticas por captura:
 *   · rótulos de mapa (SVG text) superpuestos entre sí (se ignoran rótulos rotados);
 *   · paneles de interfaz (HUD, leyenda, controles, riel, atribución, dock) que se pisan entre sí;
 *   · controles interactivos tapados por otro elemento (elementFromPoint) o fuera del viewport;
 *   · desborde horizontal de la página y de paneles;
 *   · leyenda legible: tipografía ≥ 11 px, dentro del viewport, ≤ 55 % de la altura, sin texto recortado sin desplazamiento, contraste ≥ 4,5.
 * Uso: node capturar.mjs <carpeta de salida> [escenas|puntos|todo] [filtro,separado,por,comas]
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/package.json');
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2]; const QUE = process.argv[3] ?? 'todo'; const only = process.argv[4] ? process.argv[4].split(',') : null;
mkdirSync(OUT, { recursive: true });
const BASE = process.env.ATLAS_VISUAL_BASE ?? 'http://127.0.0.1:4362/';
const ESCENAS = 's01 qc-solis qc-san-julian qc-caboto s02 qc-concesiones qc-peru qc-entradas s03 qc-barco-ii qc-barco-iii qc-santiago s04 qc-tucuman qc-ibatin qc-cordoba qc-red-norte qc-gobernaciones qc-santa-fe-traslado qc-ibatin-traslado s05 qc-intendencias qc-reforma-intendencias s06 s07 qc-provincias-revolucion s08 s09 s10 qc-autonomias s11 qc-jujuy s12 qc-estados qc-reforma-1860 qc-antes-censo s13 s14 s15 s16 s17 malvinas-01 s18 malvinas-02 malvinas-03 s19 malvinas-04 s20 malvinas-05 malvinas-06 malvinas-07 malvinas-08 malvinas-09 malvinas-10'.split(' ');
// Puntos de control: [nombre, hash]. «escena» = enlace narrativo; «fecha» = consulta directa del año dentro de la escena más cercana.
const PUNTOS = [["1516", "#h=qc-solis"], ["1527", "#h=s02"], ["1530", "#h=s02&fecha=1530"], ["1550", "#h=s03"], ["1551", "#h=qc-barco-ii"], ["1552", "#h=qc-barco-iii"], ["1553", "#h=qc-santiago"], ["1573", "#h=qc-cordoba"], ["1651", "#h=qc-santa-fe-traslado&fecha=1651"], ["1661", "#h=qc-santa-fe-traslado&fecha=1661"], ["1684", "#h=qc-ibatin-traslado&fecha=1684"], ["1685", "#h=qc-ibatin-traslado&fecha=1685"], ["1686", "#h=qc-ibatin-traslado&fecha=1686"], ["1776", "#h=s05"], ["1782", "#h=qc-intendencias&fecha=1782"], ["1783", "#h=qc-reforma-intendencias"], ["1784", "#h=qc-reforma-intendencias&fecha=1784"], ["1810", "#h=s06"], ["1812-batalla", "#h=s07&e=6D%3Ah08-tucuman"], ["1816", "#h=s09"], ["1820", "#h=qc-autonomias"], ["1834", "#h=qc-jujuy"], ["1852", "#h=s11&fecha=1852"], ["1859", "#h=s12&fecha=1859"], ["1862", "#h=s12"], ["1869", "#p=corte-1869"], ["1874", "#h=s14&fecha=1874"], ["1878", "#h=s14&fecha=1878"], ["1880", "#h=s14&fecha=1880"], ["1884", "#h=s14"], ["1895", "#p=corte-1895"], ["1914", "#p=corte-1914"], ["1947", "#p=corte-1947"], ["1951", "#h=s16&fecha=1951"], ["1957", "#h=s16&fecha=1957"], ["1960", "#p=corte-1960"], ["1982", "#h=malvinas-07&fecha=1982"], ["1983", "#h=malvinas-08&fecha=1983"], ["1990", "#h=s17"], ["1995", "#h=s17&fecha=1995"], ["2026", "#h=malvinas-10&fecha=2026"], ["red-santiago", "#h=qc-red-norte"], ["indigenas-1700", "#h=s05&fecha=1700"]];
const VIEWS = [['desk', 1366, 850, false], ['mob390', 390, 844, true], ['mob360', 360, 640, true]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CHECKS = `(() => {
  const vw = window.innerWidth, vh = window.innerHeight;
  // La caja completa de un hijo desplazable no es un control visible. Intersectar sus recortes antes del hit-test.
  const exposed = (el) => {
    const r = el.getBoundingClientRect(); let left=Math.max(0,r.left), top=Math.max(0,r.top), right=Math.min(vw,r.right), bottom=Math.min(vh,r.bottom);
    for (let p=el.parentElement;p && p!==document.body && p!==document.documentElement;p=p.parentElement) { const cs=getComputedStyle(p), b=p.getBoundingClientRect(); if (cs.visibility === 'hidden' || Number(cs.opacity)<0.05) return {left:0,right:0,top:0,bottom:0,width:0,height:0};
      if (/(hidden|auto|scroll|clip)/.test(cs.overflowX)) {left=Math.max(left,b.left);right=Math.min(right,b.right);}
      if (/(hidden|auto|scroll|clip)/.test(cs.overflowY)) {top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}
    }
    return {left,top,right,bottom,width:right-left,height:bottom-top};
  };
  const vis = (el) => { const r = exposed(el); const cs=getComputedStyle(el); return r.width>1 && r.height>1 && cs.display!=='none' && cs.visibility!=='hidden' && Number(cs.opacity)>0.05; };
  const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const R = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
  const out = { vw, vh };
  // 1 · rótulos de mapa superpuestos
  const svg = document.querySelector('[data-testid="story-svg"]');
  const textos = svg ? [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && vis(t) && !/rotate\\((?!0[ )])/.test(t.getAttribute('transform') || '')) : [];
  const rs = textos.map((t) => ({ t: t.textContent.trim().slice(0, 40), r: R(t) })).filter((x) => x.r.right > 0 && x.r.left < vw && x.r.bottom > 0 && x.r.top < vh);
  const sup = [];
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j]; const ar = inter(a.r, b.r); const menor = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
    if (menor > 0 && ar / menor > 0.25 && a.t !== b.t) sup.push([a.t, b.t, Math.round((ar / menor) * 100)]);
  }
  out.rotulos = { total: rs.length, superpuestos: sup.length, pares: sup.slice(0, 8) };
  // 2 · paneles de interfaz
  const PAN = { esquema: '[data-testid="esquema-direccion"]', hud: '[data-testid="hud"]', censo: '[data-testid="census-hud"]', leyenda: '[data-testid="map-reference-note"]', controles: '[data-testid="story-controls"]', dock: '[data-testid="indigenous-dock"]', atribucion: '[data-testid="map-attribution"]', riel: '.sx-rail', portada: '[data-testid="cover"]', epilogo: '[data-testid="epilogue"]' };
  const paneles = {};
  for (const [k, s] of Object.entries(PAN)) { const el = document.querySelector(s); if (el && vis(el)) { const r=R(el); if(k==='riel') {r.bottom-=parseFloat(getComputedStyle(el).paddingBottom);r.height=r.bottom-r.top;} paneles[k]={el,r}; } }
  const nombres = Object.keys(paneles); const pisados = [];
  for (let i = 0; i < nombres.length; i++) for (let j = i + 1; j < nombres.length; j++) { const a = paneles[nombres[i]].r, b = paneles[nombres[j]].r; const ar = inter(a, b); if (ar > 40) pisados.push([nombres[i], nombres[j], Math.round(ar)]); }
  out.paneles = { visibles: nombres, pisados, fueraDelViewport: nombres.filter((k) => { const r = paneles[k].r; return r.right > vw + 1 || r.left < -1 || r.bottom > vh + 1 || r.top < -1; }) };
  // 3 · controles tapados
  const ctr = [...document.querySelectorAll('button, [role="button"], a[href], input, select, [role="tab"], [role="switch"]')].filter((el) => vis(el) && !el.closest('[inert]') && !el.closest('[aria-hidden="true"]') && !el.closest('.sr-only'));
  const tapados = [], fuera = [], chicos = [], recortadosEnScroll = [];
  for (const el of ctr) {
    const r = exposed(el); const cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2;
    const raw=el.getBoundingClientRect(); if(el.closest('[data-testid="rail"]') && (raw.left<0 || raw.right>vw)) {recortadosEnScroll.push(el.getAttribute('data-testid'));continue;}
    const nombre = (el.getAttribute('data-testid') || el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40);
    if (r.right < 0 || r.left > vw || r.bottom < 0 || r.top > vh) { fuera.push(nombre); continue; }
    if (r.right > vw + 1 || r.left < -1) fuera.push(nombre);
    const top = document.elementFromPoint(cx, cy);
    if (top && !(el === top || el.contains(top) || top.contains(el) || top.closest('label') === el.closest('label') && top.closest('label'))) tapados.push([nombre, (top.getAttribute('data-testid') || top.className?.baseVal || top.className || top.tagName).toString().slice(0, 40)]);
    if (window.matchMedia('(pointer: coarse)').matches || vw < 600) { if (r.width < 24 || r.height < 24) chicos.push([nombre, Math.round(r.width), Math.round(r.height)]); }
  }
  out.controles = { total: ctr.length, tapados, fueraDelViewport: fuera, chicos, recortadosEnScroll };
  // 4 · desborde
  out.desborde = { pagina: document.documentElement.scrollWidth > vw + 1, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, vh };
  // 5 · leyenda
  const lg = document.querySelector('[data-testid="map-reference-note"]');
  if (lg && vis(lg)) {
    const lr = R(lg); const filas = [...lg.querySelectorAll('.sx-legend__row')].filter(vis);
    const rgb = (c) => { const m = c.match(/[\\d.]+/g)?.map(Number); return m ? { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 } : null; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const fondo = (el) => { let acc = null; const pila = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { pila.push(c); if (c.a >= 0.99) break; } } let base = { r: 20, g: 24, b: 30 }; for (const c of pila.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) }; return base; };
    const peor = { contraste: 99, fila: '' }; const chicas = []; const recortadas = [];
    for (const f of filas) {
      const cs = getComputedStyle(f); const fs = parseFloat(cs.fontSize); if (fs < 11) chicas.push([f.getAttribute('data-testid') || '', fs]);
      const col = rgb(cs.color); const bg = fondo(f); if (col) { const L1 = lum({ r: col.r, g: col.g, b: col.b }), L2 = lum(bg); const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); if (cr < peor.contraste) { peor.contraste = Math.round(cr * 100) / 100; peor.fila = f.getAttribute('data-testid') || ''; } }
      if (f.scrollWidth > f.clientWidth + 2) recortadas.push(f.getAttribute('data-testid') || '');
    }
    const cs = getComputedStyle(lg); const desplaza = /(auto|scroll)/.test(cs.overflowY) || /(auto|scroll)/.test(getComputedStyle(lg.querySelector('#sx-legend-rows') || lg).overflowY);
    out.leyenda = { filas: filas.length, rect: lr, alturaRel: Math.round((lr.height / vh) * 100) / 100, dentro: lr.left >= -1 && lr.right <= vw + 1 && lr.top >= -1 && lr.bottom <= vh + 1, tipografiaChica: chicas, contrastePeor: peor, recortadasHoriz: recortadas, desplazable: desplaza, textoCorto: filas.length ? filas.every((f) => f.textContent.trim().length > 0) : true };
  } else out.leyenda = null;
  // 6 · estado temporal visible
  const st = document.querySelector('[data-testid="story"]');
  out.estado = { consulta: st?.dataset.consulta ?? null, origen: st?.dataset.consultaOrigen ?? null, escena: st?.dataset.scene ?? null, ciudades: document.querySelectorAll('[data-testid^="hcity-"]').length, sedes: document.querySelectorAll('[data-testid^="horg-"]').length, sedesPosibles: document.querySelectorAll('.sx-horg[data-sede="posible"]').length, vinculos: document.querySelectorAll('[data-testid^="hlink-"]').length, atribucionGrupos: document.querySelectorAll('[data-testid="attribution-layer"] [data-group]').length, corte: document.querySelector('[data-testid="attribution-layer"]')?.getAttribute('data-corte') ?? null, marcadores: document.querySelectorAll('[data-testid^="settlement-"]').length, esquema: !!document.querySelector('[data-testid="esquema-direccion"]'), hud: document.querySelector('[data-testid="hud-title"]')?.textContent?.slice(0, 80) ?? null };
  return out;
})()`;

// Los nombres anuales de control consultan el año completo, no el ancla inicial del relato.
for (const p of PUNTOS) if (/^\d{4}$/.test(p[0]) && p[1].startsWith('#h=') && !p[1].includes('&fecha=')) p[1] += '&fecha=' + p[0];
const items = [];
if (QUE !== 'puntos') for (const id of ESCENAS) items.push({ tipo: 'escena', nombre: id, hash: `#h=${id}` });
if (QUE !== 'escenas') for (const [n, h] of PUNTOS) items.push({ tipo: 'punto', nombre: n, hash: h });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const informe = [];
for (const [vname, w, h, mobile] of VIEWS) {
  const page = await browser.newPage();
  const errs = []; const reqFail = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('requestfailed', (r) => r.failure()?.errorText !== 'net::ERR_ABORTED' && reqFail.push(r.url() + ': ' + r.failure()?.errorText));
  page.on('response', (r) => { if (r.status() >= 400) reqFail.push(`${r.status()} ${r.url()}`); });
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const it of items) {
    if (only && !only.includes(it.nombre)) continue;
    await page.goto('about:blank');
    await page.goto(BASE + it.hash, { waitUntil: 'networkidle0' });
    await page.evaluate(() => new Promise((res) => { const t0 = performance.now(); const t = () => { const m = document.querySelector('[data-testid="story-map"]'); if ((m && m.dataset.camera !== 'idle' && m.dataset.camera !== 'flying' && document.querySelector('[data-ref="land"]')) || performance.now() - t0 > 9000) res(); else requestAnimationFrame(t); }; t(); }));
    await sleep(450);
    const chk = await page.evaluate(CHECKS);
    const dir = `${OUT}/${it.tipo === 'escena' ? 'escenas' : 'puntos'}`; mkdirSync(dir, { recursive: true });
    const file = `${dir}/${it.nombre}-${vname}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 62 });
    informe.push({ vista: vname, tipo: it.tipo, nombre: it.nombre, hash: it.hash, archivo: file.replace(OUT + '/', ''), ...chk });
    console.log(vname, it.tipo, it.nombre, JSON.stringify({ rot: chk.rotulos.superpuestos, pis: chk.paneles.pisados.length, tap: chk.controles.tapados.length, des: chk.desborde.pagina, ley: chk.leyenda && chk.leyenda.contrastePeor.contraste }));
  }
  if (errs.length || reqFail.length) informe.push({ vista: vname, erroresPagina: errs.slice(0, 10), solicitudesFallidas: reqFail.slice(0, 10) });
  await page.close();
}
await browser.close();
writeFileSync(`${OUT}/informe-${QUE}.json`, JSON.stringify(informe, null, 1));
console.log('listo', informe.length);

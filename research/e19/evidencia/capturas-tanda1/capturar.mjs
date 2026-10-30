/**
 * E19 · tanda 1 · capturas de los pilotos A–E y del caso 1776 en escritorio (1366×850) y móvil (390×844, 360×640).
 * Uso: node capturar.mjs <e19|e18> [nombres,separados]
 *   e19 → instancia propia http://127.0.0.1:4341/ (vite de este árbol; la consulta directa `&fecha=` solo existe en E19);
 *   e18 → copia de `HEAD` (601705a, E18 estable) exportada con `git archive` a un directorio temporal y servida en http://127.0.0.1:4342/
 *         (se capturan únicamente los enlaces de escena, sin `&fecha=`). NOTA: el servidor 5230 sirve este mismo árbol de trabajo con recarga en
 *         caliente, por lo que durante E19 ya no muestra E18: no se usa para comparar.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/package.json');
const puppeteer = require('puppeteer-core');
const OUT = '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e19/evidencia/capturas-tanda1';
const which = process.argv[2] ?? 'e19';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const BASE = which === 'e18' ? 'http://127.0.0.1:4342/' : 'http://127.0.0.1:4341/';
const SHOTS = [
  // piloto A · Sancti Spíritu
  ['A-1527-s02', '#h=s02'], ['A-1529', '#h=s02&fecha=1529'], ['A-1530', '#h=s02&fecha=1530'],
  // piloto B · Santa Fe y Tucumán
  ['B-1651-santa-fe', '#h=qc-santa-fe-traslado'], ['B-1655', '#h=qc-santa-fe-traslado&fecha=1655'], ['B-1661', '#h=qc-santa-fe-traslado&fecha=1661'],
  ['B-1684', '#h=qc-ibatin-traslado&fecha=1684'], ['B-1685-ibatin', '#h=qc-ibatin-traslado'], ['B-1686', '#h=qc-ibatin-traslado&fecha=1686'],
  // piloto C · 1812
  ['C-1812-s07', '#h=s07'], ['C-1812-tucuman', '#h=s07&e=6D%3Ah08-tucuman'],
  // piloto D · 1869–1895
  ['D-1869-corte', '#p=corte-1869'], ['D-1874', '#h=s14&fecha=1874'], ['D-1878', '#h=s14&fecha=1878'], ['D-1880-01', '#h=s14&fecha=1880-01'],
  ['D-1880-09-20-capital', '#h=s14&e=6D%3Ah33-capital'], ['D-1884-s14', '#h=s14'], ['D-1895-corte', '#p=corte-1895'],
  // piloto E · Solís
  ['E-1516-solis', '#h=qc-solis'],
  // caso 1776
  ['caso-1776-s05', '#h=s05'],
];
const VIEWS = [['desk', 1366, 850, false], ['mob390', 390, 844, true], ['mob360', 360, 640, true]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const report = [];
for (const [vname, w, h, mobile] of VIEWS) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const [name, hash] of SHOTS) {
    if (only && !only.includes(name)) continue;
    if (which === 'e18' && hash.includes('fecha=')) continue;
    await page.goto('about:blank');
    await page.goto(BASE + hash, { waitUntil: 'networkidle0' });
    await page.evaluate(() => new Promise((res) => { const t0 = performance.now(); const t = () => { const m = document.querySelector('[data-testid="story-map"]'); if ((m && m.dataset.camera !== 'idle' && m.dataset.camera !== 'flying' && document.querySelector('[data-ref="land"]')) || performance.now() - t0 > 9000) res(); else requestAnimationFrame(t); }; t(); }));
    await sleep(1100);
    const info = await page.evaluate(() => {
      const l = document.querySelector('[data-testid="attribution-layer"]');
      const sx = document.querySelector('[data-testid="story"]');
      return {
        consulta: sx?.getAttribute('data-consulta') ?? null,
        atribucion: l ? { corte: l.getAttribute('data-corte'), uso: l.getAttribute('data-uso'), contrato: l.getAttribute('data-contrato'), grupos: [...l.querySelectorAll('[data-group]')].map((e) => e.getAttribute('data-group')) } : null,
        ciudades: [...document.querySelectorAll('[data-testid^="hcity-"]')].map((e) => `${e.getAttribute('data-asentamiento')}:${e.getAttribute('data-state')}`),
        sedes: [...document.querySelectorAll('[data-testid^="horg-"]')].map((e) => `${e.getAttribute('data-entidades')}:${e.querySelector('circle')?.getAttribute('r')}`),
        vinculos: [...document.querySelectorAll('[data-testid^="hlink-"]')].map((e) => e.getAttribute('data-testid').slice(6)),
        marcadores: [...document.querySelectorAll('[data-testid^="settlement-"]')].map((e) => e.getAttribute('data-testid').slice(11) + (e.getAttribute('data-insignia') ? '(insignia)' : '')),
        esquema: document.querySelector('[data-testid="esquema-direccion"]')?.textContent ?? null,
        leyenda: [...document.querySelectorAll('.sx-legend__row')].filter((e) => e.offsetParent !== null).map((e) => e.getAttribute('data-testid')),
        desborde: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    const file = `${OUT}/${which}-${name}-${vname}.png`;
    await page.screenshot({ path: file });
    report.push({ servidor: which, view: vname, name, hash, ...info });
    console.log(which, vname, name, JSON.stringify({ c: info.consulta, a: info.atribucion && `${info.atribucion.corte}/${info.atribucion.uso}/${info.atribucion.grupos.length}`, ci: info.ciudades.length, se: info.sedes.length }));
  }
  if (errs.length) { console.log('ERRORES', vname, errs.slice(0, 5)); report.push({ servidor: which, view: vname, errores: errs }); }
  await page.close();
}
await browser.close();
writeFileSync(`${OUT}/${which}-informe.json`, JSON.stringify(report, null, 1));

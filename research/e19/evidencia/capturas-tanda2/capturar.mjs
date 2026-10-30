/**
 * E19 · tanda 2 · capturas de los puntos de control (1516–2026), una batalla y Malvinas en escritorio (1366×850) y móvil (390×844, 360×640).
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
const OUT = '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e19/evidencia/capturas-tanda2';
const which = process.argv[2] ?? 'e19';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const BASE = which === 'e18' ? 'http://127.0.0.1:4342/' : 'http://127.0.0.1:4341/';
const SHOTS = [
  ['1516', '#h=qc-solis'], ['1527', '#h=s02'], ['1550', '#h=s03'], ['1551', '#h=qc-barco-ii'], ['1552', '#h=qc-barco-iii'], ['1553', '#h=qc-santiago'],
  ['1573', '#h=qc-cordoba'], ['1617', '#h=qc-gobernaciones'], ['1776', '#h=s05'], ['1783', '#h=qc-reforma-intendencias&fecha=1783'], ['1810', '#h=s06'],
  ['1820', '#h=qc-autonomias&fecha=1820'], ['1834', '#h=qc-jujuy'], ['1853', '#h=s11&fecha=1853'], ['1859', '#h=s12&fecha=1859'], ['1862', '#h=s12'],
  ['1869', '#p=corte-1869'], ['1878', '#h=s14&fecha=1878'], ['1880', '#h=s14&fecha=1880'], ['1884', '#h=s14'], ['1895', '#p=corte-1895'],
  ['1914', '#p=corte-1914'], ['1951', '#h=s16&fecha=1951'], ['1990', '#h=s17'], ['2001', '#p=corte-2001'], ['2026', '#h=malvinas-10'],
  ['batalla-1812-tucuman', '#h=s07&e=6D%3Ah08-tucuman'], ['malvinas-1982', '#h=malvinas-07'],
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
        horgsPosibles: [...document.querySelectorAll('.sx-horg[data-sede="posible"]')].length,
        anillo: document.querySelector('[data-testid="story-ring"] circle.sx-ring__line')?.getAttribute('r') ?? null,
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

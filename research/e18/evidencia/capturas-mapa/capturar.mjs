import { createRequire } from 'node:module';
const require = createRequire('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/package.json');
const puppeteer = require('puppeteer-core');
const OUT = '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e18/evidencia/capturas-mapa';
const prefix = process.argv[2] ?? 'antes';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const BASE = 'http://localhost:4321/';
const SHOTS = [
  ['s01', '#h=s01'], ['s02', '#h=s02'], ['s03', '#h=s03'], ['qc-santiago', '#h=qc-santiago'], ['s04', '#h=s04'],
  ['qc-cordoba', '#h=qc-cordoba'], ['qc-red-norte', '#h=qc-red-norte'], ['s05', '#h=s05'], ['s06', '#h=s06'], ['s07', '#h=s07'],
  ['qc-autonomias', '#h=qc-autonomias'], ['s11', '#h=s11'], ['qc-estados', '#h=qc-estados'], ['corte-1869', '#p=corte-1869'],
  ['s14', '#h=s14'], ['s16', '#h=s16'], ['malvinas-07', '#h=malvinas-07'], ['s19', '#h=s19'],
];
const VIEWS = [['desk', 1366, 850, false], ['mob', 390, 844, true]];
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
    await page.goto(BASE + hash, { waitUntil: 'networkidle0' });
    await page.evaluate(() => new Promise((res) => { const t0 = performance.now(); const t = () => { const m = document.querySelector('[data-testid="story-map"]'); if ((m && m.dataset.camera !== 'idle' && m.dataset.camera !== 'flying' && document.querySelector('[data-ref="land"]')) || performance.now() - t0 > 8000) res(); else requestAnimationFrame(t); }; t(); }));
    await sleep(900);
    const info = await page.evaluate(() => ({
      silhouette: !!document.querySelector('[data-testid="ref-silhouette"]'),
      hcities: [...document.querySelectorAll('[data-testid^="hcity-"]')].map((e) => e.getAttribute('data-testid').slice(6) + ':' + e.getAttribute('data-state')),
      orgs: [...document.querySelectorAll('[data-testid^="horg-"]')].map((e) => e.getAttribute('data-testid').slice(5)),
      links: [...document.querySelectorAll('[data-testid^="hlink-"]')].map((e) => e.getAttribute('data-testid').slice(6)),
      cities: [...document.querySelectorAll('[data-testid^="settlement-"]')].map((e) => e.getAttribute('data-testid').slice(11)),
    }));
    const file = `${OUT}/${prefix}-${name}-${vname}.png`;
    await page.screenshot({ path: file });
    report.push({ view: vname, name, ...info });
    console.log(vname, name, JSON.stringify(info));
  }
  if (errs.length) console.log('ERRORES', vname, errs.slice(0, 5));
  await page.close();
}
await browser.close();
import('node:fs').then((fs) => fs.writeFileSync(`${OUT}/${prefix}-informe.json`, JSON.stringify(report, null, 1)));

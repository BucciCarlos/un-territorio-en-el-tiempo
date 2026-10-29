#!/usr/bin/env node
/** Chrome local, READ-ONLY sobre 5230/5199. Sirve únicamente el fixture aislado.
 * node research/e18-estable/verificar-visual.mjs /tmp/e18-s-20261029
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
const ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
const puppeteer = (await import(join(ROOT, 'frontend/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'))).default;
const OUT = resolve(process.argv[2]);
const PUBLIC = join(OUT, 'publica-sintetica/dist-public');
mkdirSync(join(OUT, 'capturas'), { recursive: true });
const server = createServer((req, res) => {
  const file = resolve(PUBLIC, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  const p = file === PUBLIC ? join(file, 'index.html') : file;
  if (!p.startsWith(PUBLIC + '/') || !existsSync(p) || !statSync(p).isFile()) return res.writeHead(404).end();
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/json', '.svg': 'image/svg+xml' };
  res.writeHead(200, { 'Content-Type': types[extname(p)] ?? 'application/octet-stream' }).end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const samples = ['h=s02', 'h=qc-santiago', 'h=qc-red-norte', 'h=s05', 'h=qc-autonomias', 'h=s12', 'h=qc-antes-censo', 'p=corte-1869', 'h=malvinas-07', 'h=s20'];
const result = { date: new Date().toISOString(), browser: await browser.version(), samples: [], errors: [] };
try {
  const page = await browser.newPage();
  page.on('pageerror', e => result.errors.push(String(e)));
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const mode of ['review', 'public']) {
    const base = mode === 'review' ? 'http://127.0.0.1:5230/' : `http://127.0.0.1:${server.address().port}/`;
    for (const [width, height] of [[1366, 850], [390, 844]]) {
      await page.setViewport({ width, height, deviceScaleFactor: 1 });
      for (const sample of samples) {
        await page.goto(base + '#' + sample, { waitUntil: 'networkidle0' });
        await page.waitForSelector('[data-ref="land"]');
        await page.waitForFunction(() => document.querySelector('[data-testid="story-map"]')?.dataset.geobase === 'ready');
        const snapshot = () => page.evaluate(() => {
          const text = document.body.innerText;
          const silhouette = document.querySelector('[data-testid="ref-silhouette"]');
          const land = document.querySelector('[data-base="tierra"]');
          const color = e => e ? { fill: getComputedStyle(e).fill, opacity: getComputedStyle(e).opacity, stroke: getComputedStyle(e).stroke } : null;
          const hist = document.querySelector('[data-testid="historical-layers"]');
          const events = document.querySelector('[data-testid="story-settlements"]');
          return {
            hash: location.hash, scene: document.querySelector('[data-testid="story-map"]')?.dataset.scene,
            silhouette: color(silhouette), neighbors: color(land),
            cities: [...document.querySelectorAll('[data-testid^="hcity-"]')].map(e => ({ id: e.dataset.asentamiento, state: e.dataset.state, underEvent: e.dataset.underEvent ?? false })),
            organizations: [...document.querySelectorAll('[data-testid^="horg-"]')].map(e => e.dataset.entidades),
            links: document.querySelectorAll('[data-testid^="hlink-"]').length,
            historicalBelowEvents: hist && events ? !!(hist.compareDocumentPosition(events) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
            legend: [...document.querySelectorAll('[data-testid^="legend-"]')].map(e => e.textContent),
            currentBoundaries: !!document.querySelector('[data-testid="story-provinces"], [data-testid="census-provinces"]'),
            reviewBanner: /Vista local de revisión|contenido provisional/i.test(text),
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            visibleInternal: text.match(/Vista local de revisión|contenido provisional|según 6I|registros 6C|día en revisión|completar antes de publicar|no reutilizar polígonos/gi) ?? [],
          };
        });
        const before = await snapshot();
        const toggle = await page.$('[data-testid="toggle-limites"]');
        let toggled = null;
        if (toggle && !(await toggle.evaluate(e => e.disabled))) {
          await toggle.evaluate(e => e.click());
          toggled = await snapshot();
          await toggle.evaluate(e => e.click());
        }
        const filename = `${mode}-${width}-${sample.replaceAll('=', '-')}.png`;
        await page.screenshot({ path: join(OUT, 'capturas', filename) });
        result.samples.push({ mode, width, height, sample, filename, before, toggled });
        console.log(mode, width, sample, 'cities', before.cities.length, 'orgs', before.organizations.length);
      }
    }
  }
  await page.setViewport({ width: 1366, height: 850 });
  await page.goto(`http://127.0.0.1:${server.address().port}/#h=s05`, { waitUntil: 'networkidle0' });
  await page.$eval('[data-testid="bibliography-access"]', e => e.click());
  await page.waitForSelector('.bib-library');
  result.publicBibliography = await page.evaluate(() => {
    document.querySelectorAll('.bib-uses').forEach(e => { e.open = true; });
    const text = document.querySelector('.bib-library').innerText;
    return { internalUnitsVisible: /event:6[CSDE]:|component:/.test(text), internalApprovalWordingVisible: /cada unidad 6P/.test(text), examples: (text.match(/.{0,30}(?:cada unidad 6P|Candidato heredado 6C|event:6S:T\d+).{0,90}/g) ?? []).slice(0,10) };
  });
  await page.screenshot({ path: join(OUT, 'capturas/public-biblioteca.png') });
  await page.goto('http://127.0.0.1:5199/#h=s02', { waitUntil: 'networkidle0' });
  result.old5199 = await page.evaluate(() => ({ reviewBanner: /Vista local de revisión|contenido provisional/i.test(document.body.innerText), E18silhouette: !!document.querySelector('[data-testid="ref-silhouette"]') }));
} finally {
  writeFileSync(join(OUT, 'visual.json'), JSON.stringify(result, null, 2));
  await browser.close();
  await new Promise(r => server.close(r));
}

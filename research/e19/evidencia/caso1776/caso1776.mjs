// E19-F5 · Caso 1776 en compilaciones públicas REALES (publish.mjs build → vite --mode public → inspect-public) en carpetas temporales,
// con registros SINTÉTICOS. Nunca toca content/aprobaciones.json ni dist/. Uso: node caso1776.mjs <frontendRoot> <outDir>
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { spawnSync } from 'node:child_process';
const [FRONT, OUT] = process.argv.slice(2);
const { publicationSandbox } = await import(join(FRONT, 'scripts/testing/publication-fixture.mjs'));
const { REQUIRED_SCOPES, buildInventory, loadReview } = await import(join(FRONT, 'scripts/lib/publication.mjs'));
const puppeteer = (await import(join(FRONT, 'node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'))).default;
mkdirSync(OUT, { recursive: true });
const realLedger = readFileSync(join(FRONT, 'content/aprobaciones.json'), 'utf8');
const COMP = 'component:territorios-historicos';
const UNITS = ['component:censos', 'scene:s02', 'scene:s04', 'scene:s05', 'event:6C:sancti-spiritu-1527', 'point:gaboto', 'event:6C:santa-fe-1573', 'event:6R:santa-fe-old-to-current', 'point:santa-fe', 'point:santa-fe-vieja', 'event:6C:virreinato-1776', 'point:buenos-aires', 'point:mendoza'];
const casos = [
  { id: 'A-sin-componente', ids: UNITS, e18: false },
  { id: 'B-con-componente-datos-reales', ids: [...UNITS, COMP], e18: false },
  { id: 'C-con-componente-santa-fe-forma-E18', ids: [...UNITS, COMP], e18: true },
];
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const report = [];
for (const c of casos) {
  const root = publicationSandbox(FRONT);
  if (c.e18) { // fixture SOLO en la copia descartable: Santa Fe citada solo por acontecimientos (forma E18)
    const p = join(root, 'public/data/territorios/historicos.json');
    const d = JSON.parse(readFileSync(p, 'utf8'));
    for (const u of d.asentamientos.find((a) => a.id === 'santa-fe').ubicaciones) delete u.fin;
    writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
  }
  const inv = buildInventory(loadReview(join(root, 'public/data')));
  const ledgerPath = join(root, 'aprobaciones-sinteticas.json');
  writeFileSync(ledgerPath, JSON.stringify({ declaracionPublica: 'Compilación de PRUEBA con aprobaciones sintéticas; no es contenido aprobado por el autor.', aprobaciones: c.ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind]).map((s) => [s, true])), aprobadoPor: 'Prueba sintética', fecha: '2026-10-30', reconoce: u.acks }; }) }));
  const out = join(root, 'dist-public');
  const b = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', out, '--staging', join(root, 'stg')], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
  const built = b.status === 0 && existsSync(join(out, 'index.html')) && /Inspección pública superada/.test(b.stdout);
  if (!built) { report.push({ caso: c.id, built, err: (b.stdout + b.stderr).slice(-1500) }); continue; }
  const requested = [];
  const server = createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname; requested.push(p);
    let rel = normalize(decodeURIComponent(p)); if (rel.endsWith('/')) rel += 'index.html';
    const f = join(out, rel);
    if (!f.startsWith(out) || !existsSync(f) || !statSync(f).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[extname(f)] ?? 'application/octet-stream' });
    createReadStream(f).pipe(res);
  }).listen(0);
  const url = `http://127.0.0.1:${server.address().port}/`;
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewport({ width: 1366, height: 850 });
  const estado = async () => page.evaluate(() => ({
    escena: document.querySelector('[data-testid=hud]')?.dataset.sceneId,
    hcities: [...document.querySelectorAll('[data-testid^="hcity-"]')].map((e) => `${e.dataset.testid.slice(6)}:${e.dataset.state}`),
    settlements: [...document.querySelectorAll('[data-testid^="settlement-"]')].map((e) => e.dataset.testid.slice(11)),
    rotulos: [...document.querySelectorAll('.sx-hcity__label, .sx-city text')].map((e) => e.textContent),
    orgs: [...document.querySelectorAll('[data-testid^="horg-"]')].map((e) => e.dataset.entidades),
  }));
  await page.goto(url + '#h=s05', { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1500));
  const s05 = await estado();
  await page.screenshot({ path: join(OUT, `${c.id}-s05.png`) });
  await page.goto(url + '#h=s02', { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1200));
  const s02 = await estado();
  await page.evaluate(() => { location.hash = '#h=s05'; }); await new Promise((r) => setTimeout(r, 1500));
  const s05b = await estado();
  await page.close(); server.close();
  const dataFiles = [...new Set(requested.filter((p) => p.startsWith('/data/')))];
  const malos = (s) => [...s.hcities.filter((x) => /^sancti-spiritu|^santa-fe:0/.test(x)), ...s.settlements.filter((x) => /gaboto|santa-fe-vieja/.test(x)), ...s.rotulos.filter((t) => /Sancti|Gaboto|Santa Fe la Vieja|Cayast/.test(t))];
  report.push({ caso: c.id, built, territorios: existsSync(join(out, 'data/territorios/historicos.json')), manifestTerritorios: JSON.parse(readFileSync(join(out, 'data/manifest.json'), 'utf8')).files.territorios ?? null,
    s05, s02, s05trasS02: s05b, activosIndebidos1776: [...malos(s05), ...malos(s05b)], erroresDePagina: errors,
    solicitudesTerritoriales: dataFiles.filter((p) => p.includes('territorios')), solicitudes404: dataFiles.filter((p) => !existsSync(join(out, p))) });
}
await browser.close();
writeFileSync(join(OUT, 'caso1776-informe.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.map((r) => ({ caso: r.caso, built: r.built, territorios: r.territorios, manifest: r.manifestTerritorios, s05: r.s05?.hcities, s05settle: r.s05?.settlements, s02: r.s02?.hcities, indebidos: r.activosIndebidos1776, req: r.solicitudesTerritoriales, r404: r.solicitudes404, err: r.erroresDePagina ?? r.err })), null, 1));
console.log('registro real intacto:', readFileSync(join(FRONT, 'content/aprobaciones.json'), 'utf8') === realLedger);

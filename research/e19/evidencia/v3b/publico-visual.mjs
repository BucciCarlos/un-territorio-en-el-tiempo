/** Navegación pública V3 sobre el paquete SINTÉTICO existente. No publica ni recompila.
 * Desde cualquier cwd: node research/e19/evidencia/v3b/publico-visual.mjs
 * Servidor propio, solo loopback 4402; rechaza un puerto ocupado y cierra únicamente
 * su servidor/navegador. Escribe este informe y tres capturas desktop de la aplicación real. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const dist = process.env.V3_PUBLIC_DIST ?? '/tmp/e19-v3b/public-synthetic-cierre';
const base = 'http://127.0.0.1:4402';
const require = createRequire(join(root, 'frontend/package.json'));
const puppeteer = require('puppeteer-core');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const realLedger = join(root, 'frontend/content/aprobaciones.json');
const ledgerBefore = readFileSync(realLedger);
const publicRecord = json(join(dist, 'data/publicacion.json'));
const manifest = json(join(dist, 'data/manifest.json'));
const historical = json(join(dist, 'data', manifest.files.territorios));
const approved = new Set(publicRecord.units.map((unit) => unit.id));
const allowedLinks = new Set(historical.conexiones.map((link) => link.id));
const allowedCities = new Set(historical.asentamientos.map((city) => city.id));
const allowedOrganizations = new Set(historical.organizaciones.map((organization) => organization.entidad));
const held = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'];
const heldTokens = held.map((id) => id.replace(/^(scene|event):/, ''));
const forbiddenPaths = /(?:^|\/)(?:research|content|__territorial-preview)(?:\/|$)|areas-originarias\.json|correcciones\.json|editorial\/README\.json|localizaciones-indigenas\.base/;
const walk = (directory) => readdirSync(directory).flatMap((name) => {
  const path = join(directory, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const allowedFiles = new Set(walk(dist).map((path) => relative(dist, path).split(sep).join('/')));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const serverRequests = [];
const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', base);
  const name = decodeURIComponent(url.pathname).replace(/^\//, '') || 'index.html';
  const file = resolve(dist, name);
  const allowed = file.startsWith(dist + sep) && allowedFiles.has(name) && !forbiddenPaths.test(name);
  serverRequests.push({ ruta: url.pathname, estado: allowed ? 200 : 404 });
  if (!allowed) { response.writeHead(404).end('no encontrado'); return; }
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  createReadStream(file).pipe(response);
});

const report = {
  version: 'E19-V3B', fechaInicio: new Date().toISOString(), comando: 'node research/e19/evidencia/v3b/publico-visual.mjs',
  sintetico: true, noAutorizaPublicacionReal: true,
  alcance: 'Tres casos públicos reales a 1366×768 y seis intentos de selección retenida. Verifica DOM, red y capturas; no mide rendimiento ni reemplaza la revisión visual del autor.',
  permisos: { procedencia: dist + '-result.json', aprobacionesExclusivasDelFixture: publicRecord.units.map((unit) => ({ id: unit.id, sha256: unit.sha256 })), adaptaciones: ['Procedencia sintética de Solís/Mayo/Tucumán en copia descartable.', 'Continuidad de Tucumán acreditada exclusivamente en el fixture; no modifica los datos históricos reales.'], registroRealAntes: sha(ledgerBefore) },
  build: { carpeta: dist, manifiestoSha256: sha(readFileSync(join(dist, 'data/manifest.json'))), archivos: [...allowedFiles].sort() },
  navegador: null, viewport: { width: 1366, height: 768, deviceScaleFactor: 1 }, movimientoReducido: true,
  casos: [], intentosRetenidos: [], solicitudes: [], respuestasJSON: [], erroresJS: [], fallosRed: [], errores: [],
};
let browser;
const responseTasks = [];
const checkTokens = (value, path = '$', found = []) => {
  if (Array.isArray(value)) value.forEach((entry, index) => checkTokens(entry, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') for (const [key, entry] of Object.entries(value)) {
    if (heldTokens.includes(key)) found.push(`${path}.${key}`);
    checkTokens(entry, `${path}.${key}`, found);
  }
  else if (typeof value === 'string' && (heldTokens.includes(value) || held.includes(value))) found.push(path);
  return found;
};
const pause = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

try {
  if (JSON.parse(ledgerBefore.toString('utf8')).aprobaciones.length) throw new Error('El registro real dejó de estar vacío.');
  if (held.some((id) => approved.has(id))) throw new Error('El fixture incluyó una de las seis unidades retenidas.');
  await new Promise((done, fail) => { server.once('error', fail); server.listen(4402, '127.0.0.1', done); });
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  report.navegador = await browser.version();
  const page = await browser.newPage();
  await page.setViewport(report.viewport);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  page.on('pageerror', (error) => report.erroresJS.push(String(error)));
  page.on('requestfailed', (request) => report.fallosRed.push({ url: request.url(), error: request.failure()?.errorText }));
  page.on('request', (request) => {
    if (!/^https?:/.test(request.url())) return;
    const url = new URL(request.url());
    const name = decodeURIComponent(url.pathname).replace(/^\//, '') || 'index.html';
    report.solicitudes.push({ url: request.url(), tipo: request.resourceType(), autorizadaPorPaquete: url.origin === base && allowedFiles.has(name) && !forbiddenPaths.test(name) });
  });
  page.on('response', (response) => {
    if (response.status() >= 400) report.fallosRed.push({ url: response.url(), status: response.status() });
    const url = new URL(response.url());
    if (!url.pathname.startsWith('/data/') || !/\.json$/.test(url.pathname) || response.status() !== 200) return;
    responseTasks.push((async () => {
      const value = await response.json();
      report.respuestasJSON.push({ ruta: url.pathname, bytesContenidosRetenidos: checkTokens(value), sha256: sha(Buffer.from(JSON.stringify(value))) });
    })().catch((error) => report.errores.push(`No se inspeccionó ${url.pathname}: ${error.message}`)));
  });
  const snapshot = () => page.evaluate(() => {
    const story = document.querySelector('[data-testid="story"]');
    const map = document.querySelector('[data-testid="story-map"]');
    const rect = (element) => element ? element.getBoundingClientRect().toJSON() : null;
    const visible = (element) => {
      if (!element) return false;
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.right > 0 && box.left < innerWidth && box.bottom > 0 && box.top < innerHeight;
    };
    return {
      escena: story?.dataset.scene, seleccion: story?.dataset.temporalId, consulta: story?.dataset.consulta,
      camara: map?.dataset.camera, zoom: map?.dataset.zoom, encuadre: map?.dataset.frame,
      planSemantico: map?.dataset.processPlan ?? '',
      procesos: [...document.querySelectorAll('[data-testid="narrative-process"]')].map((element) => ({
        evento: element.dataset.evento, familia: element.dataset.familia, ancla: element.dataset.ancla, regional: element.dataset.regional, ruta: element.dataset.ruta,
        titulo: element.querySelector('title')?.textContent, marcoAbierto: element.querySelector('.sx-process__corners')?.getAttribute('d'),
        rellenoMarco: element.querySelector('.sx-process__corners') ? getComputedStyle(element.querySelector('.sx-process__corners')).fill : null,
        vector: element.querySelector('[data-testid="illustrative-direction"]')?.getAttribute('d') ?? null,
        esquema: element.querySelector('[data-testid="illustrative-direction"]')?.dataset.esquema ?? null,
        rotulo: element.querySelector('.sx-process__label')?.textContent ?? null,
        signoVisible: visible(element.querySelector('[data-testid="process-anchor"]')),
        limitesSigno: rect(element.querySelector('[data-testid="process-anchor"]')),
      })),
      recuadroDireccion: !!document.querySelector('[data-testid="esquema-direccion"]'),
      ciudades: [...document.querySelectorAll('[data-testid^="hcity-"]')].map((element) => ({ id: element.dataset.asentamiento, estado: element.dataset.state, identidad: element.dataset.identidad, visible: visible(element), limites: rect(element) })),
      vinculos: [...document.querySelectorAll('[data-testid^="hlink-"]')].map((element) => element.dataset.testid.slice(6)),
      organizaciones: [...document.querySelectorAll('[data-testid^="horg-"]')].flatMap((element) => (element.dataset.entidades ?? '').split(' ').filter(Boolean)),
      insigniaTucuman: document.querySelector('[data-testid="settlement-tucuman"]')?.getAttribute('data-insignia'),
      controlesInternos: ['build-status', 'indigenous-dock'].filter((id) => !!document.querySelector(`[data-testid="${id}"]`)),
      textos: document.body.innerText,
    };
  });
  const verifyState = (state) => {
    const errors = [];
    for (const process of state.procesos) {
      if (!approved.has(`event:${process.evento}`)) errors.push(`Proceso no aprobado en este fixture: ${process.evento}`);
      if (process.ancla !== 'referencia-fisica-estuario' && !approved.has(`point:${process.ancla}`)) errors.push(`Ancla de proceso no incluida en el paquete: ${process.ancla}`);
      if (heldTokens.includes(process.evento)) errors.push(`Proceso retenido: ${process.evento}`);
    }
    if (state.escena && state.escena !== 'portada' && !approved.has(`scene:${state.escena}`)) errors.push(`Escena no incluida en el paquete: ${state.escena}`);
    for (const city of state.ciudades) if (!allowedCities.has(city.id)) errors.push(`Ciudad no distribuida: ${city.id}`);
    for (const link of state.vinculos) if (!allowedLinks.has(link)) errors.push(`Vínculo no distribuido: ${link}`);
    for (const organization of state.organizaciones) if (!allowedOrganizations.has(organization)) errors.push(`Organización no distribuida: ${organization}`);
    if (heldTokens.some((token) => state.textos.includes(token))) errors.push('La UI contiene un identificador retenido.');
    return errors;
  };
  mkdirSync(join(here, 'capturas'), { recursive: true });
  for (const test of [
    { id: 'solis', hash: '#h=qc-solis', event: '6R:solis-estuario-1516', family: 'exploracion' },
    // El registro integrado declara un cambio de autoridad: V3 lo clasifica como
    // cambio institucional/administración; IN sigue describiendo la insignia existente.
    { id: 'mayo', hash: '#h=s06&e=6D%3Ah04-mayo', event: '6D:h04-mayo', family: 'administracion' },
    { id: 'tucuman', hash: '#h=s07&e=6D%3Ah08-tucuman', event: '6D:h08-tucuman', family: 'batalla' },
  ]) {
    await page.goto(base + '/' + test.hash, { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-testid="hud"]');
    await pause(500);
    const state = await snapshot();
    const errors = verifyState(state);
    const marks = state.procesos.filter((process) => process.evento === test.event && process.familia === test.family);
    if (!marks.some((process) => process.signoVisible)) errors.push('El acontecimiento esperado no tiene signo cartográfico visible.');
    if (test.id === 'solis') {
      if (state.recuadroDireccion) errors.push('Solís todavía depende del recuadro flotante anterior.');
      if (!marks.some((process) => process.vector && process.regional === 'true' && process.ruta === 'ninguna' && process.rellenoMarco === 'none' && process.esquema === 'direccion-sin-origen-geografico')) errors.push('Solís no combina referencia abierta y dirección ilustrativa sin área.');
      if (!marks.some((process) => /no itinerario documentado/.test(process.titulo ?? ''))) errors.push('Falta la precisión esencial de la dirección de Solís.');
    }
    if (test.id === 'tucuman' && !state.ciudades.some((city) => city.id === 'san-miguel-de-tucuman' && city.estado === 'vigente' && city.visible)) errors.push('La batalla no conserva una ciudad vigente visible debajo.');
    const capture = `capturas/publico-${test.id}-1366.jpg`;
    await page.screenshot({ path: join(here, capture), quality: 88, type: 'jpeg' });
    const { textos: _textos, ...stateEvidence } = state;
    report.casos.push({ id: test.id, hash: test.hash, esperado: { acontecimiento: test.event, familia: test.family }, ...stateEvidence, captura: capture, capturaSha256: sha(readFileSync(join(here, capture))), errores: errors, correcto: errors.length === 0 });
    console.log(`${test.id}: ${errors.length ? errors.join('; ') : 'OK'}`);
  }
  // La URL del visitante no puede convertir una unidad retenida en datos distribuidos.
  for (const unit of held) {
    const hash = unit.startsWith('scene:') ? '#h=s13' : '#h=s07&e=' + encodeURIComponent(unit.slice(6));
    await page.goto(base + '/' + hash, { waitUntil: 'networkidle0' });
    await pause(150);
    const state = await snapshot();
    const errors = verifyState(state);
    report.intentosRetenidos.push({ unidadSolicitada: unit, hash, escenaResuelta: state.escena, seleccionResuelta: state.seleccion, procesos: state.procesos.map((process) => ({ evento: process.evento, ancla: process.ancla })), errores: errors, correcto: !errors.length });
  }
  await Promise.all(responseTasks);
  if (report.solicitudes.some((request) => !request.autorizadaPorPaquete)) report.errores.push('Se solicitó un recurso externo, de revisión o ausente del paquete.');
  if (report.respuestasJSON.some((response) => response.bytesContenidosRetenidos.length)) report.errores.push('Una respuesta de datos incluye referencias retenidas.');
  if (report.erroresJS.length || report.fallosRed.length) report.errores.push('Se registraron errores de ejecución o de red.');
  if (report.casos.some((test) => !test.correcto) || report.intentosRetenidos.some((test) => !test.correcto)) report.errores.push('Falló una comprobación de DOM o de protección editorial.');
} catch (error) {
  report.errores.push(error.stack ?? String(error));
} finally {
  if (browser) await browser.close();
  if (server.listening) await new Promise((done) => server.close(done));
  report.permisos.registroRealDespues = sha(readFileSync(realLedger));
  if (!readFileSync(realLedger).equals(ledgerBefore)) report.errores.push('El registro real cambió durante el ensayo.');
  report.servidor = { url: base, carpeta: dist, soloLoopback: true, cerradoAlTerminar: !server.listening, solicitudes: serverRequests };
  report.fechaFin = new Date().toISOString();
  report.ok = report.casos.length === 3 && report.intentosRetenidos.length === 6 && !report.errores.length;
  writeFileSync(join(here, 'publico-visual.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ ok: report.ok, casos: report.casos.length, intentosRetenidos: report.intentosRetenidos.length, solicitudes: report.solicitudes.length, errores: report.errores }));
}
if (!report.ok) process.exitCode = 1;

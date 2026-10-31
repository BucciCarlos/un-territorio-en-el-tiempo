/** E19-V3: medición focal F6C frente a V3, sin reconstruir ni cambiar datos.
 * Ejecutar SOLO cuando el integrador confirme que no hay pruebas/capturas concurrentes:
 *   node research/e19/evidencia/v3/rendimiento.mjs
 * Requiere builds de revisión ya servidos en loopback: F6C 4396 y V3 final 4407.
 * 6 repeticiones alternadas, 4 escenarios, contextos nuevos, 12 transiciones medidas
 * por contexto. Reutiliza literalmente el instrumento tId/tQuiet (120 ms) de F6B/F6C.
 * Escribe únicamente rendimiento-raw.json y rendimiento-resumen.json en esta carpeta.
 * No arranca ni detiene servidores, no compila y no modifica los builds ni el atlas.
 */
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpus, freemem, loadavg, release, totalmem } from 'node:os';
import { INSTR, heap, metricas } from '../f6c/instrumento.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const require = createRequire(join(root, 'frontend/package.json'));
const puppeteer = require('puppeteer-core');
const SHA = (value) => createHash('sha256').update(value).digest('hex');
const REPS = 6, TRANSITIONS = 12, QUIET_MS = 120;
const VIEWPORT = { width: 1366, height: 768, deviceScaleFactor: 1, isMobile: false, hasTouch: false };
const VERSIONS = { f6c: 'http://127.0.0.1:4396/', v3: 'http://127.0.0.1:4407/' };
const SCENARIOS = [
  { id: 'ciudades', a: 's04', b: 'qc-tucuman', comparabilidad: 'Mismas escenas y datos temporales; V3 agrega énfasis cartográfico. Se registran cámara y DOM para distinguir composición de cobertura semántica.' },
  { id: 'atribuciones', a: 's14', b: 's15', comparabilidad: 'Mismas selecciones y resolución parcial E19. Se conserva la optimización F6C de los grupos y trazados.' },
  { id: 'traslados', a: 'qc-santa-fe-traslado', b: 'qc-ibatin-traslado', comparabilidad: 'Las nuevas composiciones V3 encuadran emplazamientos vinculados; la cámara puede diferir de F6C. La comparación mide el costo de la experiencia resultante, no una cámara idéntica.' },
  { id: 'exploraciones', a: 'qc-solis', b: 'qc-caboto', comparabilidad: 'V3 incorpora signo regional y vector gráfico, y cambia el encuadre de Solís/Caboto. No es una comparación de un recurso idéntico ni de una derrota histórica.' },
];
const hashOf = (id) => `#h=${id}`;
const entryOf = (id) => `scene:${id}`;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const percentile = (values, fraction) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)] : null;
};
const mean = (values) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const stats = (values) => ({ n: values.length, min: values.length ? Math.min(...values) : null, p50: percentile(values, .5), media: mean(values), p95: percentile(values, .95), max: values.length ? Math.max(...values) : null });
const percentChange = (before, after) => before && Number.isFinite(before) && Number.isFinite(after) ? (after / before - 1) * 100 : null;
const system = () => ({ loadavg: loadavg(), memoriaLibreBytes: freemem() });

async function fingerprint(base) {
  const response = await fetch(base);
  if (!response.ok) throw new Error(`El build no está disponible: ${base} (${response.status})`);
  const html = await response.text();
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/g)].map((match) => match[1]);
  const css = [...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+\.css)["'][^>]*>/g)].map((match) => match[1]);
  if (!scripts.length) throw new Error(`No se identificó el JS del build ${base}`);
  const assets = [];
  for (const name of [...scripts, ...css]) {
    const url = new URL(name, base);
    if (url.origin !== new URL(base).origin) throw new Error(`Recurso externo en el build: ${url}`);
    const asset = await fetch(url);
    if (!asset.ok) throw new Error(`No se pudo leer ${url}`);
    const bytes = Buffer.from(await asset.arrayBuffer());
    assets.push({ archivo: url.pathname, tipo: scripts.includes(name) ? 'javascript' : 'css', bytes: bytes.length, sha256: SHA(bytes) });
  }
  const manifestResponse = await fetch(new URL('data/manifest.json', base));
  if (!manifestResponse.ok) throw new Error(`No se pudo leer el manifiesto de ${base}`);
  const manifestBytes = Buffer.from(await manifestResponse.arrayBuffer());
  return { base, htmlSha256: SHA(html), manifiestoSha256: SHA(manifestBytes), assets };
}

async function diagnostic(page) {
  return page.evaluate(() => {
    const story = document.querySelector('[data-testid="story"]');
    const map = document.querySelector('[data-testid="story-map"]');
    return {
      hash: location.hash, seleccion: story?.dataset.temporalId ?? null, consulta: story?.dataset.consulta ?? null,
      camara: { estado: map?.dataset.camera ?? null, encuadre: map?.dataset.frame ?? null, zoom: map?.dataset.zoom ?? null, insets: map?.dataset.insets ?? null },
      planProcesosV3: map?.dataset.processPlan ?? null,
      procesosDibujados: [...document.querySelectorAll('[data-testid="narrative-process"]')].map((element) => ({ evento: element.dataset.evento, ancla: element.dataset.ancla, familia: element.dataset.familia })),
      gruposDOM: [...new Set([...document.querySelectorAll('[data-group]')].map((element) => element.getAttribute('data-group')))].sort(),
      ciudadesDOM: [...new Set([...document.querySelectorAll('[data-asentamiento]')].map((element) => `${element.getAttribute('data-asentamiento')}:${element.getAttribute('data-state')}`))].sort(),
      nodosSVG: document.querySelectorAll('svg *').length,
      notaDOM: 'Los objetos visibles dependen de cámara y densidad; esta lista no certifica por sí sola la equivalencia del plan histórico.',
    };
  });
}

function duplicates(requests) {
  const grouped = new Map();
  for (const request of requests) {
    const key = request.ruta;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(request);
  }
  return [...grouped].filter(([, entries]) => entries.length > 1).map(([ruta, entries]) => ({ ruta, cantidad: entries.length, bytes: entries.reduce((sum, entry) => sum + entry.bytes, 0), geometria: /^data\/geo\//.test(ruta) }));
}

async function scenario(browser, version, spec, repetition, order) {
  const base = VERSIONS[version];
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.setViewport(VIEWPORT);
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Performance.enable');
    await cdp.send('HeapProfiler.enable');
    const pending = new Map(), completed = [], errors = [], httpErrors = [];
    cdp.on('Network.requestWillBeSent', (event) => pending.set(event.requestId, { url: event.request.url, inicio: event.timestamp }));
    cdp.on('Network.loadingFinished', (event) => {
      const request = pending.get(event.requestId);
      if (request) completed.push({ ruta: request.url.startsWith(base) ? request.url.slice(base.length) : request.url, bytes: event.encodedDataLength });
    });
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('requestfailed', (request) => errors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText}`));
    page.on('response', (response) => { if (response.status() >= 400) httpErrors.push({ url: response.url(), status: response.status() }); });
    await page.evaluateOnNewDocument(INSTR);
    const loadStart = Date.now();
    await page.goto(base + hashOf(spec.a), { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-testid="story"]');
    await pause(600);
    const loadMs = Date.now() - loadStart;
    const initial = await diagnostic(page);
    if (initial.seleccion !== entryOf(spec.a)) throw new Error(`Entrada inicial distinta: ${version}/${spec.id} ${initial.seleccion}`);
    const heapStart = await heap(cdp); // dos collectGarbage del instrumento F6C
    await page.evaluate((hash, entry, quiet) => window.__medir(hash, entry, 'id', quiet), hashOf(spec.a), entryOf(spec.a), QUIET_MS);
    const metrics0 = await metricas(cdp);
    const requestIndex = completed.length;
    const readings = [];
    for (let index = 0; index < TRANSITIONS; index++) {
      const destination = index % 2 === 0 ? spec.b : spec.a;
      const reading = await page.evaluate((hash, entry, quiet) => window.__medir(hash, entry, 'id', quiet), hashOf(destination), entryOf(destination), QUIET_MS);
      if (reading.timeout || reading.tId === null || reading.tQuiet === null || reading.actual !== entryOf(destination)) throw new Error(`Transición incompleta ${version}/${spec.id}/${index}: ${JSON.stringify(reading)}`);
      readings.push({ indice: index, destino: destination, ...reading });
    }
    const metrics1 = await metricas(cdp);
    const heapEnd = await heap(cdp); // doble GC, misma política en ambas versiones
    const final = await diagnostic(page); // diagnóstico fuera de la ventana de tiempo/heap
    const requestsDuringTransitions = completed.slice(requestIndex);
    const requestsGeometry = requestsDuringTransitions.filter((request) => /^data\/geo\//.test(request.ruta));
    return {
      repeticion: repetition, orden: order, version, escenario: spec.id, desde: spec.a, hacia: spec.b,
      comparabilidad: spec.comparabilidad, sistemaAlTerminar: system(), cargaInicialMs: loadMs,
      transiciones: readings, tIdMs: readings.map((entry) => entry.tId), tQuietMs: readings.map((entry) => entry.tQuiet),
      cpuVentanaMs: { tareas: (metrics1.TaskDuration - metrics0.TaskDuration) * 1000, script: (metrics1.ScriptDuration - metrics0.ScriptDuration) * 1000, layout: (metrics1.LayoutDuration - metrics0.LayoutDuration) * 1000, estilos: (metrics1.RecalcStyleDuration - metrics0.RecalcStyleDuration) * 1000 },
      conteosVentana: { layouts: metrics1.LayoutCount - metrics0.LayoutCount, estilos: metrics1.RecalcStyleCount - metrics0.RecalcStyleCount },
      memoriaBytes: { inicioTrasDobleGC: heapStart, finTrasDobleGC: heapEnd, diferencia: heapEnd - heapStart },
      recursos: { iniciales: completed.slice(0, requestIndex), duranteTransiciones: requestsDuringTransitions, bytesDuranteTransiciones: requestsDuringTransitions.reduce((sum, request) => sum + request.bytes, 0), geometriaDuranteTransiciones: requestsGeometry, duplicadosTotales: duplicates(completed), duplicadosGeometrias: duplicates(completed).filter((entry) => entry.geometria) },
      nodosCDP: metrics1.Nodes, listenersCDP: metrics1.JSEventListeners, inicial: initial, final,
      erroresJS: errors, erroresHTTP: httpErrors,
    };
  } finally {
    await context.close();
  }
}

function summarize(raw) {
  const scenarios = SCENARIOS.map((spec) => {
    const byVersion = Object.fromEntries(Object.keys(VERSIONS).map((version) => {
      const rows = raw.resultados.filter((row) => row.escenario === spec.id && row.version === version);
      return [version, { contextos: rows.length, transiciones: rows.reduce((sum, row) => sum + row.transiciones.length, 0),
        tIdMs: stats(rows.flatMap((row) => row.tIdMs)), asentamientoDOMMs: stats(rows.flatMap((row) => row.tQuietMs)),
        heapFinalMiB: stats(rows.map((row) => row.memoriaBytes.finTrasDobleGC / 2 ** 20)), crecimientoHeapMiB: stats(rows.map((row) => row.memoriaBytes.diferencia / 2 ** 20)),
        scriptMsPor12Transiciones: stats(rows.map((row) => row.cpuVentanaMs.script)), layoutMsPor12Transiciones: stats(rows.map((row) => row.cpuVentanaMs.layout)),
        p95AsentamientoPorRepeticionMs: rows.map((row) => ({ repeticion: row.repeticion, p95: percentile(row.tQuietMs, .95) })),
        requestsPor12Transiciones: stats(rows.map((row) => row.recursos.duranteTransiciones.length)), bytesPor12Transiciones: stats(rows.map((row) => row.recursos.bytesDuranteTransiciones)),
        duplicadosGeometrias: rows.flatMap((row) => row.recursos.duplicadosGeometrias.map((entry) => ({ repeticion: row.repeticion, ...entry }))),
      }];
    }));
    const pairs = [];
    for (let repetition = 0; repetition < REPS; repetition++) {
      const before = raw.resultados.find((row) => row.escenario === spec.id && row.version === 'f6c' && row.repeticion === repetition);
      const after = raw.resultados.find((row) => row.escenario === spec.id && row.version === 'v3' && row.repeticion === repetition);
      if (!before || !after) continue;
      pairs.push({ repeticion: repetition, p95AsentamientoF6CMs: percentile(before.tQuietMs, .95), p95AsentamientoV3Ms: percentile(after.tQuietMs, .95), diferenciaAsentamientoPct: percentChange(percentile(before.tQuietMs, .95), percentile(after.tQuietMs, .95)), diferenciaHeapFinalPct: percentChange(before.memoriaBytes.finTrasDobleGC, after.memoriaBytes.finTrasDobleGC), camaraInicialF6C: before.inicial.camara, camaraInicialV3: after.inicial.camara, consultaInicialCoincide: before.inicial.consulta === after.inicial.consulta, seleccionInicialCoincide: before.inicial.seleccion === after.inicial.seleccion });
    }
    const before = byVersion.f6c, after = byVersion.v3;
    return { escenario: spec.id, a: spec.a, b: spec.b, comparabilidad: spec.comparabilidad, versiones: byVersion,
      cambioV3RespectoF6CPct: { p95CambioTemporal: percentChange(before.tIdMs.p95, after.tIdMs.p95), p95AsentamientoDOM: percentChange(before.asentamientoDOMMs.p95, after.asentamientoDOMMs.p95), medianaHeapFinal: percentChange(before.heapFinalMiB.p50, after.heapFinalMiB.p50), maximoHeapFinal: percentChange(before.heapFinalMiB.max, after.heapFinalMiB.max), medianaScript: percentChange(before.scriptMsPor12Transiciones.p50, after.scriptMsPor12Transiciones.p50), medianaLayout: percentChange(before.layoutMsPor12Transiciones.p50, after.layoutMsPor12Transiciones.p50) },
      paresPorRepeticion: pairs, variabilidadDeCambiosPareadosPct: { asentamientoDOM: stats(pairs.map((entry) => entry.diferenciaAsentamientoPct)), heapFinal: stats(pairs.map((entry) => entry.diferenciaHeapFinalPct)) },
    };
  });
  return { version: 'E19-V3-rendimiento', fechaInicio: raw.fechaInicio, fechaFin: raw.fechaFin, navegador: raw.navegador, viewport: VIEWPORT,
    metodologia: raw.metodologia, builds: raw.builds, escenarios: scenarios,
    completos: raw.resultados.length === REPS * SCENARIOS.length * 2 && raw.resultados.every((row) => row.transiciones.length === TRANSITIONS),
    errores: [...raw.errores, ...raw.resultados.flatMap((row) => [...row.erroresJS, ...row.erroresHTTP.map((error) => JSON.stringify(error))])],
    limitaciones: ['Comparación F6C frente a V3, no una nueva certificación frente a E18.', 'Seis contextos por versión/escenario; el p95 de memoria de seis muestras es su máximo. No se infiere significación estadística de un único resultado.', 'Solís/Caboto y traslados cambian deliberadamente de composición/cámara; sus diferencias incluyen el costo de esa experiencia nueva.', 'JSHeapUsedSize tras doble GC no representa toda la RAM del navegador, GPU ni memoria SVG nativa.', 'tQuiet registra la última mutación tras la cual transcurren 120 ms de silencio, sin sumar artificialmente ese silencio al tiempo reportado.', 'Los recuentos DOM dependen de cámara y densidad y no sustituyen las pruebas de equivalencia histórica.', 'No se aplica un umbral de aceptación E18 a esta comparación; debe revisarse la variabilidad y el costo funcional observado.'],
  };
}

const raw = {
  version: 'E19-V3-rendimiento-raw', fechaInicio: new Date().toISOString(), fechaFin: null,
  comando: 'node research/e19/evidencia/v3/rendimiento.mjs', navegador: null,
  maquina: { plataforma: process.platform, sistema: release(), node: process.version, procesadores: cpus().length, cpu: cpus()[0]?.model, memoriaTotalBytes: totalmem(), inicio: system() },
  metodologia: { repeticiones: REPS, escenarios: SCENARIOS, versiones: VERSIONS, viewport: VIEWPORT, contextosNuevos: true, cacheHTTPDesactivada: true, movimientoReducido: true, transicionesMedidasPorContexto: TRANSITIONS, totalContextosPrevistos: REPS * SCENARIOS.length * 2, totalTransicionesPrevistas: REPS * SCENARIOS.length * 2 * TRANSITIONS, quietMs: QUIET_MS, calentamientoDespuesDeCargaMs: 600, gcAntesYDespues: 'HeapProfiler.collectGarbage dos veces', instrumento: 'research/e19/evidencia/f6c/instrumento.mjs', instrumentoSha256: SHA(readFileSync(join(here, '../f6c/instrumento.mjs'))), orden: 'F6C/V3 en repeticiones pares; V3/F6C en impares; versiones adyacentes por escenario', requisitoOperativo: 'Ejecutar tras señal del integrador, sin pruebas/capturas concurrentes. El script no puede garantizar exclusividad de todo el sistema.' },
  builds: {}, resultados: [], errores: [],
};
let browser;
try {
  for (const [version, base] of Object.entries(VERSIONS)) raw.builds[version] = await fingerprint(base);
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--js-flags=--expose-gc'] });
  raw.navegador = await browser.version();
  for (let repetition = 0; repetition < REPS; repetition++) {
    const order = repetition % 2 ? ['v3', 'f6c'] : ['f6c', 'v3'];
    for (const spec of SCENARIOS) for (const [position, version] of order.entries()) {
      raw.resultados.push(await scenario(browser, version, spec, repetition, position));
      writeFileSync(join(here, 'rendimiento-raw.json'), JSON.stringify(raw, null, 2) + '\n');
      console.log(`rep ${repetition + 1}/${REPS} ${spec.id} ${version}: 12 transiciones`);
    }
  }
  for (const [version, base] of Object.entries(VERSIONS)) {
    const after = await fingerprint(base);
    if (JSON.stringify(after) !== JSON.stringify(raw.builds[version])) raw.errores.push(`El build ${version} cambió durante la medición.`);
  }
} catch (error) {
  raw.errores.push(error.stack ?? String(error));
} finally {
  if (browser) await browser.close();
  raw.fechaFin = new Date().toISOString();
  raw.maquina.fin = system();
  writeFileSync(join(here, 'rendimiento-raw.json'), JSON.stringify(raw, null, 2) + '\n');
  const summary = summarize(raw);
  writeFileSync(join(here, 'rendimiento-resumen.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify({ completos: summary.completos, contextos: raw.resultados.length, transiciones: raw.resultados.reduce((sum, row) => sum + row.transiciones.length, 0), errores: summary.errores }));
  if (!summary.completos || summary.errores.length) process.exitCode = 1;
}

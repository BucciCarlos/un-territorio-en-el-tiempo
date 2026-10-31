/** F6B: instrumento F6 existente. Comparación principal:10repeticiones de4escenarios,12cambioscadauno porversión; ordenalternado. Quiet120ms en ambos builds, animación400ms. Recorridos/511años son diagnósticos separados deuna repetición. Servidoresaislados4361/4372. */
/**
 * E19 · F6 · rendimiento E18 vs E19 en condiciones comparables.
 * Uso: node perf.mjs [reps=10] [salida.json]
 *   E18 = `git archive 601705a` compilado con `vite build` (servido en 127.0.0.1:4361)
 *   E19 = árbol de trabajo compilado con `vite build` (127.0.0.1:4362)
 * Mismo Chrome headless (/usr/bin/google-chrome), mismo equipo, mismos datos de escena, pestañas nuevas (contexto limpio) por repetición, orden E18/E19
 * alternado por repetición, nada más corriendo. Las consultas por año (`&fecha=`) solo existen en E19 (E18 no las tiene): se miden aparte.
 */
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
const require = createRequire('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/package.json');
const puppeteer = require('puppeteer-core');
const REPS = Number(process.argv[2] ?? 10);
const OUT = process.argv[3] ?? '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e19/evidencia/f6/perf-e18-e19.json';
const VERS = { e18: 'http://127.0.0.1:4361/', e19: 'http://127.0.0.1:4381/' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)] : null; };
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

const SCEN = [
  { id: 'ciudades', a: 's04', b: 'qc-tucuman' },
  { id: 'atribucion', a: 's14', b: 's15' },
  { id: 'censo', a: 'corte-1869', b: 'corte-1895' },
  { id: 'traslados', a: 'qc-santa-fe-traslado', b: 'qc-ibatin-traslado' },
];
const hashDe = (id) => (id.startsWith('corte-') ? `#p=${id}` : `#h=${id}`);
const entradaDe = (id) => (id.startsWith('corte-') ? `census:${id}` : `scene:${id}`);

/** Instrumentación en la página: medir(hash, esperado) → {tId, tQuiet}. */
const INSTR = `(() => {
  window.__medir = (hash, esperado, campo, quiet) => new Promise((res) => {
    const t0 = performance.now(); let last = t0; let tId = null;
    const mo = new MutationObserver(() => { last = performance.now(); });
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    if (hash.startsWith('KEY:')) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: hash.slice(4), bubbles: true })); else location.hash = hash;
    const tick = () => {
      const st = document.querySelector('[data-testid="story"]');
      const v = st ? (campo === 'consulta' ? st.dataset.consulta : st.dataset.temporalId) : null;
      const now = performance.now();
      if (tId === null && v === esperado) tId = now - t0;
      if (tId !== null && now - last > quiet) { mo.disconnect(); res({ tId, tQuiet: Math.max(tId, last - t0), actual: v }); return; }
      if (now - t0 > 20000) { mo.disconnect(); res({ tId, tQuiet: null, timeout: true, actual: v }); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  window.__frames = []; window.__long = 0;
  try { new PerformanceObserver((l) => { window.__long += l.getEntries().length; }).observe({ entryTypes: ['longtask'] }); } catch {}
  window.__startFrames = () => { window.__frames = []; window.__fstop = false; let last = performance.now(); const loop = (t) => { window.__frames.push(t - last); last = t; if (!window.__fstop) requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
  window.__stopFrames = () => { window.__fstop = true; return window.__frames.slice(1); };
})()`;

async function abrir(browser, base, hashInicial, { motion = false } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1366, height: 850, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: motion ? 'no-preference' : 'reduce' }]);
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const reqs = new Map(); const done = [];
  cdp.on('Network.requestWillBeSent', (e) => reqs.set(e.requestId, { url: e.request.url, t: e.timestamp }));
  cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) done.push({ url: r.url.replace(base, ''), bytes: e.encodedDataLength }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluateOnNewDocument(INSTR);
  const t0 = Date.now();
  await page.goto(base + hashInicial, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-testid="story"]');
  await sleep(600);
  const loadMs = Date.now() - t0;
  return { ctx, page, cdp, done, errs, loadMs };
}
const metricas = async (cdp) => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
async function heap(cdp) { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); return (await metricas(cdp)).JSHeapUsedSize; }

async function escenario(browser, ver, sc) {
  const base = VERS[ver];
  const { ctx, page, cdp, done, errs, loadMs } = await abrir(browser, base, hashDe(sc.a));
  const heap0 = await heap(cdp);
  await page.evaluate((h, e) => window.__medir(h, e, 'id', 120), hashDe(sc.a), entradaDe(sc.a));
  const m0 = await metricas(cdp); const n0 = done.length; const b0 = done.reduce((s, d) => s + d.bytes, 0);
  const tid = [], tq = [];
  const pares = 6;
  for (let i = 0; i < pares * 2; i++) {
    const dest = i % 2 === 0 ? sc.b : sc.a;
    const r = await page.evaluate((h, e) => window.__medir(h, e, 'id', 120), hashDe(dest), entradaDe(dest));
    if (r.timeout) throw new Error(`timeout ${ver} ${sc.id} ${dest} ${JSON.stringify(r)}`);
    tid.push(r.tId); tq.push(r.tQuiet);
  }
  const m1 = await metricas(cdp);
  const heap1 = await heap(cdp);
  const geo = done.slice(n0).filter((d) => /\.json$/.test(d.url));
  const out = {
    ver, scenario: sc.id, loadMs, transitions: tid.length, tId: tid, tQuiet: tq,
    taskMs: (m1.TaskDuration - m0.TaskDuration) * 1000, scriptMs: (m1.ScriptDuration - m0.ScriptDuration) * 1000, layoutMs: (m1.LayoutDuration - m0.LayoutDuration) * 1000,
    styleMs: (m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000, layoutCount: m1.LayoutCount - m0.LayoutCount, styleCount: m1.RecalcStyleCount - m0.RecalcStyleCount,
    heapStart: heap0, heapEnd: heap1, nodes: m1.Nodes, listeners: m1.JSEventListeners,
    reqAfterLoad: done.length - n0, bytesAfterLoad: done.reduce((s, d) => s + d.bytes, 0) - b0, jsonReqAfterLoad: geo.length, jsonBytesAfterLoad: geo.reduce((s, d) => s + d.bytes, 0),
    initial: { requests: n0, bytes: b0, longTasks: await page.evaluate(() => window.__long) },
    errors: errs,
  };
  await ctx.close();
  return out;
}

async function recorrido(browser, ver, motion) {
  const base = VERS[ver];
  const { ctx, page, cdp, done, errs, loadMs } = await abrir(browser, base, '#h=s01', { motion });
  await page.evaluate(() => window.__medir('#h=s01', 'scene:s01', 'id', 120));
  const heap0 = await heap(cdp);
  const m0 = await metricas(cdp);
  if (motion) await page.evaluate(() => window.__startFrames());
  const n0 = done.length; const b0 = done.reduce((s, d) => s + d.bytes, 0);
  const tid = [], tq = []; const limite = motion ? 24 : 64;
  let prev = 'scene:s01';
  for (let i = 0; i < limite; i++) {
    const actual = await page.evaluate(() => document.querySelector('[data-testid="story"]').dataset.temporalId);
    prev = actual;
    // el destino se conoce al terminar: se espera a que cambie la entrada
    const r = await page.evaluate((p, quiet) => new Promise((res) => {
      const t0 = performance.now(); let last = t0; let tId = null;
      const mo = new MutationObserver(() => { last = performance.now(); }); mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const tick = () => {
        const v = document.querySelector('[data-testid="story"]').dataset.temporalId; const now = performance.now();
        if (tId === null && v !== p) tId = now - t0;
        if (tId !== null && now - last > quiet) { mo.disconnect(); res({ tId, tQuiet: Math.max(tId, last - t0) }); return; }
        if (now - t0 > 20000) { mo.disconnect(); res({ tId, tQuiet: null, timeout: true }); return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), prev, motion ? 400 : 120);
    if (r.timeout || r.tId === null) break;
    tid.push(r.tId); tq.push(r.tQuiet);
  }
  const frames = motion ? await page.evaluate(() => window.__stopFrames()) : [];
  const m1 = await metricas(cdp); const heap1 = await heap(cdp);
  const out = { ver, scenario: motion ? 'recorrido-con-animacion' : 'recorrido', loadMs, transitions: tid.length, tId: tid, tQuiet: tq, frames: motion ? { n: frames.length, p50: pct(frames, .5), p95: pct(frames, .95), p99: pct(frames, .99), longFrac: frames.filter((f) => f > 50).length / frames.length } : null,
    taskMs: (m1.TaskDuration - m0.TaskDuration) * 1000, scriptMs: (m1.ScriptDuration - m0.ScriptDuration) * 1000, layoutMs: (m1.LayoutDuration - m0.LayoutDuration) * 1000, styleMs: (m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000,
    heapStart: heap0, heapEnd: heap1, reqAfterLoad: done.length - n0, bytesAfterLoad: done.reduce((s, d) => s + d.bytes, 0) - b0, errors: errs, longTasks: await page.evaluate(() => window.__long) };
  await ctx.close();
  return out;
}

/** E19 solamente: cambio de año dentro de la misma escena (consulta directa de revisión). */
async function anios(browser, desde, hasta, quiet) {
  const base = VERS.e19;
  const { ctx, page, cdp, done, errs } = await abrir(browser, base, `#h=s14&fecha=${desde}`);
  await page.evaluate((y) => window.__medir(`#h=s14&fecha=${y}`, `${y}-01-01..${y}-12-31`, 'consulta', 250), desde);
  const heap0 = await heap(cdp);
  const m0 = await metricas(cdp);
  const rows = [];
  for (let y = desde + 1; y <= hasta; y++) {
    const n0 = done.length;
    const r = await page.evaluate((yy, qq) => window.__medir(`#h=s14&fecha=${yy}`, `${String(yy).padStart(4, '0')}-01-01..${String(yy).padStart(4, '0')}-12-31`, 'consulta', qq), y, quiet);
    if (r.timeout) throw new Error(`timeout año ${y} ${JSON.stringify(r)}`);
    const nuevas = done.slice(n0);
    rows.push({ y, tId: r.tId, tQuiet: r.tQuiet, requests: nuevas.length, bytes: nuevas.reduce((s, d) => s + d.bytes, 0), urls: nuevas.map((d) => d.url) });
  }
  const m1 = await metricas(cdp); const heap1 = await heap(cdp);
  const out = { desde, hasta, rows, heapStart: heap0, heapEnd: heap1, taskMs: (m1.TaskDuration - m0.TaskDuration) * 1000, scriptMs: (m1.ScriptDuration - m0.ScriptDuration) * 1000, layoutMs: (m1.LayoutDuration - m0.LayoutDuration) * 1000, errors: errs, todasLasCargas: done.map((d) => d.url) };
  await ctx.close();
  return out;
}

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--js-flags=--expose-gc'] });
const retomar = process.env.PERF_CONTINUAR;
const soloPrincipal = process.env.PERF_PRINCIPAL === '1';
const res = retomar && !soloPrincipal ? JSON.parse(readFileSync(retomar, 'utf8')) : { schema: 'f6-perf-1', fecha: new Date().toISOString(), browser: await browser.version(), reps: REPS, viewport: '1366x850', escenarios: [], recorrido: [], animacion: [], anios: [], aniosCompleto: [] };
try {
  if (retomar && !soloPrincipal) res.continuacionAnual = { motivo: 'Preservar80medicionesprincipales; repetir diagnósticoanual tras corregir dobleevento dehash', fecha: new Date().toISOString() };
  if (!retomar || soloPrincipal) for (let rep = 0; rep < REPS; rep++) {
    const orden = rep % 2 ? ['e19', 'e18'] : ['e18', 'e19'];
    for (const sc of SCEN) for (const v of orden) { res.escenarios.push({ rep, ...(await escenario(browser, v, sc)) }); }
    if (rep === 0 && !soloPrincipal) for (const v of orden) res.recorrido.push({ rep, ...(await recorrido(browser, v, false)) });
    if (rep === 0 && !soloPrincipal) for (const v of orden) res.animacion.push({ rep, ...(await recorrido(browser, v, true)) });
    console.log('rep', rep + 1, '/', REPS);
  }
  if (!soloPrincipal) for (let rep = 0; rep < 1; rep++) { res.anios.push({ rep, ...(await anios(browser, 1862, 1900, 200)) }); console.log('anios', rep + 1); }
  if (!soloPrincipal) for (let rep = 0; rep < 1; rep++) { res.aniosCompleto.push({ rep, ...(await anios(browser, 1516, 2026, 90)) }); console.log('anios-completo', rep + 1); }
} finally {
  if (soloPrincipal && retomar) { const prev=JSON.parse(readFileSync(retomar,'utf8')); res.anios=prev.anios; res.aniosCompleto=prev.aniosCompleto; res.recorrido=prev.recorrido; res.animacion=prev.animacion; res.diagnosticosPrevios=retomar; }
  writeFileSync(OUT, JSON.stringify(res));
  await browser.close();
}
console.log('listo', OUT);

#!/usr/bin/env node
/** Comparación controlada contra la base 90e1764, servida aparte. Sin modificación de datos. */
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
const candidate = process.env.BASE_URL ?? 'http://localhost:4396/';
const baseline = process.env.BASELINE_URL ?? 'http://localhost:4397/';
const output = process.env.REPORT_JSON ?? 'docs/integracion-7-i1/rendimiento-comparado.json';
const shots = process.env.SHOTS_DIR ?? 'docs/capturas-7-i1/integracion';
mkdirSync(shots, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const results = [], samples = [], layouts = [];
const scenarios = [
  { name: 'escritorio-lugares', hash: '#h=s01', width: 1440, height: 900, explore: true, cpu: 1 },
  { name: 'escritorio-barco', hash: '#h=qc-barco-iii', width: 1440, height: 900, explore: false, cpu: 1 },
  { name: 'movil-lugares-cpu4', hash: '#h=s01', width: 390, height: 844, explore: true, cpu: 4 },
];
const click = (p, id) => p.$eval(`[data-testid="${id}"]`, (e) => e.click());
async function measure(url, scenario) {
  const p = await browser.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  await p.setViewport({ width: scenario.width, height: scenario.height, hasTouch: scenario.width < 900, isMobile: scenario.width < 900 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  if (scenario.cpu > 1) await (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: scenario.cpu });
  const start = Date.now(); await p.goto(url + scenario.hash, { waitUntil: 'networkidle0' });
  await p.waitForSelector('[data-ref=land]'); await p.waitForSelector('[data-testid=story-geobase]');
  await p.evaluate(() => document.fonts.ready); const readyMs = Date.now() - start; await sleep(1200);
  if (scenario.explore) {
    await click(p, 'sites-toggle'); await click(p, 'sites-explore-switch');
    await p.focus('[data-testid=sites-toggle]'); await p.keyboard.press('Escape'); await sleep(400);
  }
  await p.evaluate(() => { window.__samples = []; window.__stop = false; let last = performance.now(); const frame = (t) => { window.__samples.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(frame); }; requestAnimationFrame(frame); });
  if (scenario.width >= 900) {
    const b = await (await p.$('[data-testid=story-svg]')).boundingBox();
    await p.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.35);
    for (let n = 0; n < 16; n++) { await p.mouse.wheel({ deltaY: -120 }); await sleep(16); }
    await p.mouse.down(); for (let n = 0; n < 24; n++) { await p.mouse.move(b.x + b.width * 0.55 + n * 3, b.y + b.height * 0.35 + n * 2); await sleep(8); } await p.mouse.up();
    for (let n = 0; n < 16; n++) { await p.mouse.wheel({ deltaY: 120 }); await sleep(16); }
  } else {
    for (const label of ['Acercar', 'Acercar', 'Alejar', 'Alejar']) { await p.$eval(`button[aria-label="${label}"]`, (e) => e.click()); await sleep(300); }
  }
  const f = await p.evaluate(() => { window.__stop = true; return window.__samples.slice(2); });
  const sorted = [...f].sort((a, b) => a - b);
  const out = { readyMs, frames: f.length, meanMs: f.reduce((a, b) => a + b, 0) / f.length, p95Ms: sorted[Math.floor(sorted.length * 0.95)], over50Fraction: f.filter((v) => v > 50).length / f.length, errors };
  if (errors.length) throw new Error(errors.join('\n'));
  await p.close(); return out;
}
try {
  for (const scenario of scenarios) {
    for (let repeat = 0; repeat < 3; repeat++) {
      for (const version of (repeat % 2 ? ['candidate', 'baseline'] : ['baseline', 'candidate'])) {
        const sample = { scenario: scenario.name, version, repeat, ...await measure(version === 'candidate' ? candidate : baseline, scenario) };
        samples.push(sample); console.log('MUESTRA', JSON.stringify(sample));
      }
    }
    const median = (version, key) => samples.filter((s) => s.scenario === scenario.name && s.version === version).map((s) => s[key]).sort((a, b) => a - b)[1];
    const before = Object.fromEntries(['meanMs', 'p95Ms', 'over50Fraction'].map((k) => [k, median('baseline', k)]));
    const after = Object.fromEntries(['meanMs', 'p95Ms', 'over50Fraction'].map((k) => [k, median('candidate', k)]));
    const limits = { meanMs: before.meanMs + Math.max(4, before.meanMs * 0.2), p95Ms: before.p95Ms + Math.max(16.7, before.p95Ms * 0.25), over50Fraction: before.over50Fraction + 0.05 };
    const pass = Object.keys(limits).every((k) => after[k] <= limits[k]);
    results.push({ scenario: scenario.name, before, after, limits, pass }); console.log(pass ? 'PASS' : 'FAIL', scenario.name, JSON.stringify(results.at(-1)));
  }
  const p = await browser.newPage();
  for (const width of [1440, 900, 390, 320]) {
    await p.setViewport({ width, height: width === 900 ? 600 : width === 320 ? 640 : width === 390 ? 844 : 900 });
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    for (const scene of ['s16', 'qc-barco-ii', 'malvinas-03']) {
      await p.goto(candidate + '#h=' + scene, { waitUntil: 'networkidle0' }); await p.waitForSelector('[data-testid=rail]'); await sleep(300);
      await p.screenshot({ path: `${shots}/${width}-${scene}.png` });
      const layout = await p.evaluate(() => { const footer = document.querySelector('[data-testid=map-attribution]'); const ctl = document.querySelector('[data-testid=story-controls]')?.getBoundingClientRect(); const dock = document.querySelector('[data-testid=indigenous-dock]')?.getBoundingClientRect(); const controlsDockOverlap = !!(ctl && dock && ctl.left < dock.right && ctl.right > dock.left && ctl.top < dock.bottom && ctl.bottom > dock.top); return { controlsDockOverlap, pageOverflow: document.documentElement.scrollWidth - innerWidth, attribution: footer ? { width: footer.clientWidth, contentWidth: footer.scrollWidth, overflowX: getComputedStyle(footer).overflowX } : null, kicker: document.querySelector('[data-testid=hud-kicker]').textContent }; });
      if (layout.pageOverflow > 0 || layout.controlsDockOverlap) throw new Error(`Solapamiento/overflow: ${width} ${scene} ${JSON.stringify(layout)}`);
      layouts.push({ width, scene, ...layout, pass: true }); console.log('LAYOUT', width, scene, JSON.stringify(layout));
    }
  }
  await p.close();
  writeFileSync(output, JSON.stringify({ browser: await browser.version(), baselineCommit: '90e1764', baseline, candidate, method: '3 repeticiones por versión y escenario; orden alternado; medianas; umbrales fijados antes de medir. Sin E2E simultáneos.', scenarios, samples, results, layouts }, null, 2) + '\n');
} finally { await browser.close(); }
process.exit(results.every((r) => r.pass) ? 0 : 1);

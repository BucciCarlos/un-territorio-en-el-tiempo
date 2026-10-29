#!/usr/bin/env node
/**
 * E18-P · Recorre la previsualización pública (servida en BASE_URL) con Chrome headless: portada, todas las escenas, cajón (todas las pestañas),
 * acontecimientos, paneles y biblioteca de fuentes. Vuelca el texto visible de cada estado en OUT (JSON) y capturas en SHOTS.
 *   BASE_URL=http://127.0.0.1:4331/ VIEW=desk|mob|small OUT=... SHOTS=... node recorrer-publica.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const FRONT = resolve(fileURLToPath(import.meta.url), '../../../../frontend');
const puppeteer = (await import(join(FRONT, 'node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'))).default;
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4331/';
const VIEWS = { desk: [1366, 850, false], mob: [390, 844, true], small: [360, 640, true] };
const VIEW = process.env.VIEW ?? 'desk';
const [W, H, MOBILE] = VIEWS[VIEW];
const OUT = process.env.OUT ?? `/tmp/recorrido-${VIEW}.json`;
const SHOTS = process.env.SHOTS;
const SHOT_EVERY = process.env.SHOT_ALL === '1';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE });
await page.goto(BASE, { waitUntil: 'networkidle0' });
await sleep(1500);

const records = []; // { where, text }
const seenKey = new Set();
const grab = async (where) => {
  const text = await page.evaluate(() => {
    document.querySelectorAll('details').forEach((d) => { d.open = true; });
    const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const roots = [...document.querySelectorAll('.sx, .bib-overlay, .sx-about-overlay')];
    return roots.map((r) => {
      const lines = [];
      const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const t = n.textContent.replace(/\s+/g, ' ').trim();
        if (!t) continue;
        const el = n.parentElement;
        if (!el || ['SCRIPT', 'STYLE'].includes(el.tagName)) continue;
        if (el.closest('[aria-hidden="true"][data-open="false"], .sx-drawer[data-open="false"]')) continue;
        if (!vis(el)) continue;
        lines.push(t);
      }
      // aria-label / title / alt accesibles
      r.querySelectorAll('[aria-label], [title], img[alt]').forEach((e) => { if (vis(e)) lines.push(`[aria] ${e.getAttribute('aria-label') ?? e.getAttribute('title') ?? e.getAttribute('alt')}`); });
      return lines.join('\n');
    }).join('\n');
  });
  records.push({ where, text });
  return text;
};
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${VIEW}-${name}.png`) }); };
const exists = (sel) => page.$(sel);
const click = async (sel) => { const h = await page.$(sel); if (!h) return false; await page.evaluate((e) => e.click(), h); await sleep(250); return true; };
const sceneId = () => page.evaluate(() => document.querySelector('[data-testid=hud]')?.dataset.sceneId ?? document.querySelector('[data-testid=epilogue]') ? 'epilogo' : document.querySelector('[data-testid=cover]') ? 'cover' : 'otro');

// Portada
await grab('cover');
await shot('cover');
await click('[data-testid=cover-about]');
await sleep(300);
await grab('cover/sobre-este-atlas');
await shot('cover-sobre');
await page.keyboard.press('Escape');
await sleep(300);
await click('[data-testid=bibliography-access]');
await sleep(600);
await grab('biblioteca');
await shot('biblioteca');
await page.keyboard.press('Escape');
await sleep(400);
await click('[data-testid=cover-start]');
await sleep(1200);

const PANEL_BTNS = ['open-place', 'open-pending', 'open-hechos', 'open-resources', 'open-readings', 'open-symbols', 'hud-expand', 'hud-more', 'chips-more', 'hud-estado'];
let guard = 0;
const visited = [];
while (guard++ < 90) {
  const id = await page.evaluate(() => {
    const h = document.querySelector('[data-testid=hud]'); if (h) return h.dataset.sceneId;
    if (document.querySelector('[data-testid=epilogue]')) return 'epilogo';
    if (document.querySelector('[data-testid=census-hud]')) return 'censo';
    return document.querySelector('.sx-hud, .sx-cover')?.dataset.testid ?? 'otro';
  });
  const key = `${id}#${visited.length}`;
  visited.push(id);
  await grab(`${id}/hud`);
  if (SHOT_EVERY || visited.length % 8 === 1) await shot(`${String(visited.length).padStart(2, '0')}-${id}`);
  // controles del hud
  for (const t of PANEL_BTNS) {
    if (await click(`[data-testid=${t}]`)) { await grab(`${id}/${t}`); }
  }
  // acontecimientos
  const chips = await page.$$eval('[data-testid^=chip-]', (els) => els.map((e) => e.dataset.testid));
  for (const c of chips.slice(0, 40)) {
    if (!(await click(`[data-testid="${c}"]`))) continue;
    await grab(`${id}/${c}`);
    if (await click('[data-testid=focus-ficha]')) { await grab(`${id}/${c}/ficha`); }
  }
  // cajón con todas las pestañas
  if (await click('[data-testid=open-context]')) {
    await sleep(500);
    const tabs = await page.$$eval('[role=tab]', (els) => els.map((e) => e.id));
    for (const t of tabs) {
      await click(`#${t}`);
      await sleep(250);
      await grab(`${id}/drawer/${t}`);
      if (/tab-mapa/.test(t) && (visited.length % 6 === 1)) await shot(`${String(visited.length).padStart(2, '0')}-${id}-drawer`);
    }
    await click('[data-testid=close-context]');
    await sleep(300);
  }
  // siguiente
  const next = await page.$('[data-testid=nav-next]');
  const disabled = next ? await page.evaluate((e) => e.disabled, next) : true;
  if (!next || disabled) break;
  await page.evaluate((e) => e.click(), next);
  await sleep(700);
}
// Epílogo: fuentes y sobre
if (await click('[data-testid=epilogue-about]')) { await sleep(300); await grab('epilogo/sobre-este-atlas'); await shot('epilogo-sobre'); await page.keyboard.press('Escape'); await sleep(300); }
await shot('final');
await browser.close();
writeFileSync(OUT, JSON.stringify({ view: VIEW, visited, errors, records }, null, 1));
console.log(VIEW, 'visitados', visited.length, 'registros', records.length, 'errores', errors.length);

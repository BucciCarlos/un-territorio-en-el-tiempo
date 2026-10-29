#!/usr/bin/env node
/**
 * E18-P · Móvil: la sección «Sobre este atlas» y los paneles no tapan controles. Mide, en cada estado, qué controles interactivos visibles quedan
 * tapados por otro elemento (elementFromPoint en el centro) o fuera de la pantalla, y toma capturas.
 *   BASE_URL=http://127.0.0.1:4331/ SHOTS=<carpeta> node verificar-movil-publico.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const FRONT = resolve(fileURLToPath(import.meta.url), '../../../../frontend');
const puppeteer = (await import(join(FRONT, 'node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'))).default;
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4331/';
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const out = [];
const VIEWS = [['390x844', 390, 844], ['360x640', 360, 640], ['740x360', 740, 360]];

const audit = (page) => page.evaluate(() => {
  const sel = 'button, a[href], [role=tab], [role=switch], summary, input, select';
  const res = { covered: [], underDrawer: [], offscreen: [], small: [] };
  const active = document.querySelector('.sx-about-overlay') ? document.querySelector('.sx-about-overlay') : null;
  for (const el of document.querySelectorAll(sel)) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (el.closest('.sx-drawer[data-open="false"]') || el.closest('[inert]')) continue;
    if (el.closest('.sx-cover, .sx-hud, .sx-drawer, .sx-top, .sx-about, .sx-epilogue, .sx-nav, .sx-map__controls') === null && !active) continue;
    // recorte por un ancestro con desplazamiento: si el centro cae fuera de la caja del ancestro, está desplazado (no tapado)
    let clipped = false;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const pcs = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(pcs.overflowY + pcs.overflowX)) {
        const pr = p.getBoundingClientRect();
        if (r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right) { clipped = true; break; }
      }
    }
    if (clipped) continue;
    const label = (el.getAttribute('aria-label') || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
    const cx = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), cy = r.top + r.height / 2;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) { res.offscreen.push(label); continue; }
    const top = document.elementFromPoint(cx, cy);
    if (top && top !== el && !el.contains(top) && !top.contains(el) && top.closest('.sx-drawer') && !el.closest('.sx-drawer')) res.underDrawer.push(label);
    else if (top && top !== el && !el.contains(top) && !top.contains(el)) res.covered.push(`${label} ← ${top.className?.toString().slice(0, 40) || top.tagName}`);
    if ((r.width < 44 || r.height < 44) && !el.matches('.sx-rail *, .sx-tick, .sr-only') && !el.closest('.sx-rail, .sx-timeline')) res.small.push(`${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  return res;
});

for (const [name, w, h] of VIEWS) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(1500);
  const step = async (label, shotName) => {
    await sleep(500);
    const a = await audit(page);
    const dlg = await page.evaluate(() => { const d = document.querySelector('.sx-about'); if (!d) return null; const r = d.getBoundingClientRect(); const c = document.querySelector('[data-testid=about-close]').getBoundingClientRect(); return { fits: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, closeVisible: c.top >= 0 && c.bottom <= innerHeight, scrollable: d.scrollHeight > d.clientHeight }; });
    out.push({ view: name, estado: label, ...a, dialogo: dlg });
    console.log(name, label, 'tapados:', a.covered.length, 'bajo el cajón:', a.underDrawer.length, 'fuera:', a.offscreen.join(',') || 0, dlg ? JSON.stringify(dlg) : '', a.covered.join(' | '));
    if (SHOTS && shotName) await page.screenshot({ path: join(SHOTS, `movil-${name}-${shotName}.png`) });
  };
  const click = async (sel) => { const h = await page.$(sel); if (!h) return false; await page.evaluate((e) => e.click(), h); await sleep(400); return true; };
  await step('portada', 'portada');
  await click('[data-testid=cover-about]'); await step('portada: Sobre este atlas', 'portada-sobre');
  // el diálogo se cierra con el botón y devuelve el foco
  await click('[data-testid=about-close]'); await sleep(300);
  const focusBack = await page.evaluate(() => document.activeElement?.dataset.testid);
  out.push({ view: name, estado: 'foco tras cerrar', foco: focusBack }); console.log(name, 'foco tras cerrar:', focusBack);
  await click('[data-testid=cover-start]'); await sleep(900);
  await step('escena 1', 'escena');
  await click('[data-testid=open-context]'); await sleep(700); await step('escena 1: cajón', 'cajon');
  // pestaña «Mapa y límites» y el acceso del pie del cajón
  const tabs = await page.$$eval('[role=tab]', (els) => els.map((e) => e.id));
  for (const t of tabs) { await click(`#${t}`); await sleep(300); if (/mapa/.test(t)) await step('cajón: mapa y límites', 'cajon-mapa'); }
  await click('[data-testid=drawer-about]'); await step('cajón: Sobre este atlas', 'cajon-sobre');
  await page.keyboard.press('Escape'); await sleep(400);
  const fb2 = await page.evaluate(() => document.activeElement?.dataset.testid);
  out.push({ view: name, estado: 'foco tras Escape (cajón)', foco: fb2 }); console.log(name, 'foco tras Escape:', fb2);
  await click('[data-testid=close-context]');
  // ir al final (epílogo)
  for (let i = 0; i < 80; i++) { const n = await page.$('[data-testid=nav-next]'); if (!n || (await page.evaluate((e) => e.disabled, n))) break; await page.evaluate((e) => e.click(), n); await sleep(120); }
  await sleep(800); await step('epílogo', 'epilogo');
  await click('[data-testid=epilogue-about]'); await step('epílogo: Sobre este atlas', 'epilogo-sobre');
  await page.close();
}
await browser.close();
writeFileSync(join(SHOTS ?? '/tmp', '..', 'verificacion-movil-publico.json'), JSON.stringify(out, null, 1));

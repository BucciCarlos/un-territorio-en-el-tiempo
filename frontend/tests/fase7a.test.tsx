/**
 * Fase 7A — base geográfica continua.
 * Cubre en jsdom lo que no necesita un navegador real (el E2E scripts/e2e-fase7a.mjs mide fluidez, móvil y consola): que la base física permanezca
 * en las escenas sin censos dentro de un único mapa, que no active límites políticos, que no tape a las capas históricas ni a los marcadores, que
 * mantenga su trazabilidad (fuente, URL, versión, licencia, proceso, alcance y estado editorial) y que 6P quede intacto; y el soporte de
 * localizaciones históricas (contrato, validación y dibujo por clase), sin datos.
 */
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { loadAtlasData } from '../src/data/loader';
import { RIVER_TIERS, validateGeoBase, type GeoBase } from '../src/domain/geoBase';
import { placeGlyphs, validatePlaces, type PlacesPackage } from '../src/domain/places';
import { validatePublicBundle } from '../src/domain/validatePublic';
import {
  REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, loadReview, scanLeaks,
  type Inventory, type Ledger, type Review,
} from '../scripts/lib/publication.mjs';
import { DATA_DIR, diskFetch, loadRealData, memoryFetch, readJSON } from './helpers';

const ROOT = resolve(__dirname, '..');
const BASE = '/data';
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
const baseFile = 'geo/base/base-fisica-sudamerica.json';
const geoBase = readJSON<GeoBase>(baseFile);
const registry = JSON.parse(readFileSync(resolve(ROOT, 'content/base-geografica.fuentes.json'), 'utf8'));

function mockMedia({ wide = true } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash: string, overrides: Record<string, unknown> = {}) => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch(overrides) as never} />);
};
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
};
const waitBase = () => waitFor(() => expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready'), { timeout: 8000 });
const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

/* ───────────────────────── 1. La base permanece visible en las escenas sin censos ───────────────────────── */

describe('7A · la base geográfica permanece visible en las escenas sin censos', () => {
  const scenesToCheck = ['s01', 's03', 's05', 's10', 'qc-santiago', 'malvinas-03'];
  for (const id of scenesToCheck) {
    it(`escena ${id}: costa, territorio y ríos de Sudamérica dibujados (sin censo)`, async () => {
      const { container } = renderApp(`#h=${id}`);
      await waitReady(container);
      await waitBase();
      expect(container.querySelector('.sx-ref')).not.toBeNull();
      expect(screen.queryByTestId('census-frame')).toBeNull();
      const land = container.querySelector<SVGPathElement>('[data-base="tierra"]')!;
      expect(land.getAttribute('d')!.length).toBeGreaterThan(5000);
      expect(container.querySelector('[data-base="lagos"]')).not.toBeNull();
      expect(container.querySelector('[data-base="rios"][data-tier="a"]')).not.toBeNull();
    });
  }

  it('la portada y las 54 escenas comparten la misma base: se carga una sola vez y no depende de la escena', async () => {
    const f = diskFetch();
    const calls: string[] = [];
    const counting = (async (u: string, i: unknown) => { calls.push(u.replace(/^.*\/data\//, '')); return (f as never as (u: string, i: unknown) => Promise<unknown>)(u, i); });
    window.history.replaceState(null, '', '#h=s01');
    const user = userEvent.setup();
    const { container } = render(<App dataBase={BASE} fetchImpl={counting as never} />);
    await waitReady(container);
    await waitBase();
    await user.click(screen.getByTestId('nav-next'));
    await user.click(screen.getByTestId('rail-s05'));
    await user.click(screen.getByTestId('malvinas-access'));
    expect(calls.filter((c) => c === baseFile)).toHaveLength(1);
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready');
  });

  it('si la base no carga, el mapa y la historia siguen funcionando con el contorno (la base es una ayuda, no una dependencia)', async () => {
    const f = diskFetch();
    const failing = (async (u: string, i: unknown) => (u.includes('geo/base/') ? { ok: false, status: 503, json: async () => ({}) } : (f as never as (u: string, i: unknown) => Promise<unknown>)(u, i)));
    window.history.replaceState(null, '', '#h=s05');
    const { container } = render(<App dataBase={BASE} fetchImpl={failing as never} />);
    await waitReady(container);
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('absent');
    expect(container.querySelector('[data-base="tierra"]')).toBeNull();
    expect(screen.getByTestId('story-reference')).toBeInTheDocument();
    expect(screen.queryByTestId('legend-geobase')).toBeNull();
  });

  it('una base con formato inválido (p. ej. con fronteras) se descarta sin romper el mapa', async () => {
    const bad = { ...structuredClone(geoBase), alcance: { ...geoBase.alcance, fronterasPoliticas: true } };
    const { container } = renderApp('#h=s05', { [baseFile]: bad });
    await waitReady(container);
    await new Promise((r) => setTimeout(r, 60));
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('absent');
    expect(container.querySelector('[data-base="tierra"]')).toBeNull();
  });

  it('los ríos se muestran por escalones de importancia según el zoom (los menores solo al acercarse)', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    const tiers = () => [...container.querySelectorAll<SVGPathElement>('[data-base="rios"]')].map((p) => p.dataset.tier);
    const k0 = Number(screen.getByTestId('story-map').dataset.zoom);
    if (k0 < RIVER_TIERS[2].minK) expect(tiers()).not.toContain('c');
    for (let i = 0; i < 6; i++) await user.click(screen.getByRole('button', { name: 'Acercar' }));
    await waitFor(() => expect(Number(screen.getByTestId('story-map').dataset.zoom)).toBeGreaterThan(RIVER_TIERS[2].minK));
    expect(tiers()).toEqual(['a', 'b', 'c']);
  });
});

/* ───────────────────────── 2. Un solo mapa ───────────────────────── */

describe('7A · no se crean mapas adicionales', () => {
  it('hay un único SVG de mapa, y es el mismo nodo de la portada a la historia, al censo y de vuelta', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    const svg = screen.getByTestId('story-svg');
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    expect(container.querySelectorAll('svg[role="group"][aria-roledescription="mapa interactivo"]')).toHaveLength(1);
    await user.click(screen.getByTestId('rail-s10'));
    expect(screen.getByTestId('story-svg')).toBe(svg);
    window.history.replaceState(null, '', '#p=corte-1869');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(container.querySelector('[data-testid="census-frame"]')).not.toBeNull(), { timeout: 8000 });
    expect(screen.getByTestId('story-svg')).toBe(svg);
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready');
    window.history.replaceState(null, '', '#h=s05');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(container.querySelector('[data-testid="census-frame"]')).toBeNull());
    expect(screen.getByTestId('story-svg')).toBe(svg);
  });

  it('el código no crea ningún otro mapa (sin segunda proyección, sin segundo d3-zoom, sin iframes ni librerías cartográficas nuevas)', () => {
    const src = readFileSync(resolve(ROOT, 'src/story/StoryMap.tsx'), 'utf8');
    expect(src.match(/makeProjection\(/g)).toHaveLength(1);
    expect(src.match(/d3zoom</g)).toHaveLength(1);
    expect(src.match(/<svg\b/g)!.length).toBe(2); // el mapa y el ícono de los controles
    expect(src).not.toMatch(/<iframe|maplibre|leaflet|mapbox|openlayers/i);
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['@fontsource/cormorant-garamond', 'd3-geo', 'd3-selection', 'd3-zoom', 'react', 'react-dom']);
  });
});

/* ───────────────────────── 3. Sin límites políticos por error ───────────────────────── */

describe('7A · los límites políticos modernos no se activan por error', () => {
  it('la base no contiene fronteras: sin países ni provincias, sin campos administrativos, sin embalses', () => {
    expect(validateGeoBase(geoBase)).toEqual([]);
    expect(geoBase.alcance.fronterasPoliticas).toBe(false);
    expect(geoBase.alcance.embalses).toBe(false);
    const txt = JSON.stringify(geoBase);
    expect(txt).not.toMatch(/"(admin|adm0_a3|iso_a2|iso_a3|sovereignt|subunit|geounit|boundary|border|frontera|pais|provincia)"\s*:/i);
    // los datos (no la prosa de procedencia) no traen embalses ni capas administrativas
    const layers = JSON.stringify({ tierra: geoBase.tierra, lagos: geoBase.lagos, rios: geoBase.rios, referencias: geoBase.referencias });
    expect(layers).not.toMatch(/reservoir|embalse|represa|presa|rincón del bonete|itaip|admin_0|admin_1/i);
    expect(geoBase.fuentes.map((f) => f.id)).not.toContain('ne_10m_admin_0_countries');
  });

  it('con el interruptor apagado por defecto no se dibuja ninguna línea política; al encenderlo solo aparecen las provincias actuales, con la base intacta', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    expect(screen.queryByTestId('legend-provinces')).toBeNull();
    expect(container.querySelector('.sx-base .sx-prov')).toBeNull();
    const baseD = container.querySelector('[data-base="tierra"]')!.getAttribute('d');
    await user.click(screen.getByTestId('toggle-limites'));
    await waitFor(() => expect(screen.getByTestId('story-provinces')).toBeInTheDocument());
    expect(container.querySelector('.sx-base .sx-prov')).toBeNull(); // las provincias no son parte de la base
    expect(container.querySelector('[data-base="tierra"]')!.getAttribute('d')).toBe(baseD);
  });

  it('la base declara en pantalla que es geografía actual (leyenda, pie y cajón) y no la presenta como época', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    expect(screen.getByTestId('legend-geobase')).toHaveTextContent(/costa y ríos actuales/i);
    expect(screen.getByTestId('legend-geobase')).toHaveTextContent(/no son los de la época/i);
    expect(screen.getByTestId('attr-geobase')).toHaveTextContent(/Natural Earth.*dominio público/i);
    await user.click(screen.getByTestId('open-context'));
    await user.click(await screen.findByRole('tab', { name: 'Mapa y límites' }));
    const notes = await screen.findByTestId('notes-geobase');
    expect(notes).toHaveTextContent(/no afirma que una costa, un río o un lago ocupara esa posición/i);
    expect(notes).toHaveTextContent(/Dominio público/);
    expect(screen.getByTestId('notes-geobase-sources').querySelectorAll('li')).toHaveLength(registry.recursos.length);
    expect(container.querySelector('.sx-base')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('los rótulos de regiones físicas son de HOY, pocos y no aparecen con un corte censal', async () => {
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await waitBase();
    const labels = [...container.querySelectorAll('[data-testid="story-geobase-labels"] text')].map((t) => t.textContent);
    expect(labels.length).toBeLessThanOrEqual(geoBase.referencias.length);
    for (const l of labels) expect(geoBase.referencias.map((r) => r.rotulo)).toContain(l);
    expect(geoBase.referencias.map((r) => r.rotulo)).toEqual(['Los Andes', 'Patagonia', 'Pampa', 'Gran Chaco', 'Altiplano']);
    window.history.replaceState(null, '', '#p=corte-1869');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(container.querySelector('[data-testid="census-frame"]')).not.toBeNull(), { timeout: 8000 });
    expect(container.querySelector('[data-testid="story-geobase-labels"]')).toBeNull();
  });
});

/* ───────────────────────── 4. Capas censales ───────────────────────── */

describe('7A · las capas censales siguen funcionando sobre la base', () => {
  it('los diez cortes se dibujan con la base debajo de las unidades, del contorno y de los límites actuales', async () => {
    const { container } = renderApp('#p=corte-1869');
    await waitReady(container);
    await waitBase();
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBeGreaterThan(200), { timeout: 8000 });
    const world = screen.getByTestId('story-world');
    const baseLand = container.querySelector('[data-testid="story-geobase"]')!;
    const ref = screen.getByTestId('story-reference');
    const frame = screen.getByTestId('census-frame');
    expect(world.contains(baseLand) && world.contains(ref) && world.contains(frame)).toBe(true);
    expect(before(baseLand, ref)).toBe(true);
    expect(before(ref, container.querySelector('.shape--census')!)).toBe(true);
    expect(before(container.querySelector('.shape--census')!, frame)).toBe(true);
    expect(screen.queryByTestId('story-geobase-labels')).toBeNull();
  });

  it('los datos censales no cambian: los GeoJSON, su integridad y sus hashes siguen siendo los de 3B', () => {
    const integrity = readJSON<{ files: Array<{ path: string; sha256: string }> }>('census/integrity.json');
    for (const y of [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010]) {
      const e = integrity.files.find((x) => x.path === `layers/${y}.geojson`)!;
      expect(createHash('sha256').update(readFileSync(resolve(DATA_DIR, `geo/censos/${y}.geojson`))).digest('hex')).toBe(e.sha256);
    }
  });
});

/* ───────────────────────── 5. Prioridad visual de los acontecimientos ───────────────────────── */

describe('7A · los marcadores y las capas históricas mantienen su prioridad visual sobre la base', () => {
  it('orden de dibujo: base (tierra) → contorno actual → agua de la base → manchas → provincias → marcadores y rótulos de pantalla', async () => {
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await waitBase();
    const q = (s: string) => container.querySelector(s)!;
    const land = q('[data-testid="story-geobase"]');
    const refLand = q('[data-ref="land"]');
    const water = q('[data-testid="story-geobase-water"]');
    const areas = q('[data-testid="story-indigenous"]');
    expect(before(land, refLand)).toBe(true);
    expect(before(refLand, water)).toBe(true);
    expect(before(water, areas)).toBe(true);
    // los marcadores y rótulos de la escena están fuera del grupo transformado, es decir, encima de todo el mundo dibujado
    const world = screen.getByTestId('story-world');
    const svg = screen.getByTestId('story-svg');
    window.history.replaceState(null, '', '#h=s05');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(container.querySelector('[data-testid="story-settlements"]')).not.toBeNull());
    const settle = container.querySelector('[data-testid="story-settlements"]')!;
    expect(svg.contains(settle) && !world.contains(settle)).toBe(true);
    expect(before(world, settle)).toBe(true);
  });

  it('la base no capta el puntero ni el foco, no anima y no se anuncia (no estorba a los marcadores ni al teclado)', async () => {
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    expect(css).toMatch(/\.sx-base \{ pointer-events: none; \}/);
    expect(css).toMatch(/\.sx-baselabels \{ pointer-events: none; \}/);
    const rules = css.split('\n').filter((l) => /^\.sx-base|^\.sx-baselabels/.test(l)).join('\n');
    expect(rules).not.toMatch(/animation|transition/); // compatible con movimiento reducido: no hay movimiento propio
    for (const g of container.querySelectorAll('.sx-base')) {
      expect(g.getAttribute('aria-hidden')).toBe('true');
      expect(g.querySelector('[tabindex], a, button, text')).toBeNull();
    }
    expect(container.querySelector('.sx-base')!.querySelectorAll('title, desc')).toHaveLength(0);
  });

  it('los rótulos físicos no se dibujan sobre marcadores ni rótulos de ciudades (se omiten si chocan)', async () => {
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    const labels = [...container.querySelectorAll<SVGTextElement>('[data-testid="story-geobase-labels"] text')];
    const dots = [...container.querySelectorAll('[data-testid="story-settlements"] .sx-city')].map((g) => (g.getAttribute('transform') ?? '').match(/translate\(([-\d.]+) ([-\d.]+)\)/)!.slice(1).map(Number));
    for (const l of labels) {
      const x = Number(l.getAttribute('x')); const y = Number(l.getAttribute('y'));
      for (const [dx, dy] of dots) expect(Math.hypot(dx! - x, dy! - y)).toBeGreaterThan(14);
    }
  });
});

/* ───────────────────────── 6. Malvinas y Campeones ───────────────────────── */

describe('7A · Malvinas y Campeones no sufren regresiones', () => {
  it('Malvinas: el resaltado sigue siendo del atlas (unidad del contorno, sin color de soberanía); la base no nombra ni colorea territorios', async () => {
    const { container } = renderApp('#h=malvinas-03');
    await waitReady(container);
    await waitBase();
    expect(screen.getByTestId('story-malvinas')).toBeInTheDocument();
    expect(container.querySelector('.sx-malvinas-label')!.textContent).toBe('Islas Malvinas');
    expect(container.querySelectorAll('.sx-base text')).toHaveLength(0);
    // los datos de la base (no la prosa de procedencia) no nombran ningún territorio en disputa
    const txt = JSON.stringify({ tierra: geoBase.tierra, lagos: geoBase.lagos, rios: geoBase.rios, referencias: geoBase.referencias });
    expect(txt).not.toMatch(/falkland|malvinas|georgia|sandwich|soberan/i);
    expect(css.split('\n').filter((l) => /^\.sx-base/.test(l)).join('\n')).not.toMatch(/malvinas/i);
    // las dos islas grandes y el extremo sur siguen siendo geografía física neutra; las Georgias y las islas oceánicas del Atlántico central quedan fuera
    expect(geoBase.alcance.ventana[2]).toBe(-33);
    const maxEast = Math.max(...geoBase.tierra.flatMap((r) => r.filter(([x]) => x > -50).map(([x]) => x)));
    expect(maxEast).toBeGreaterThan(-36); // solo el continente llega tan al este
    const eastSmall = geoBase.tierra.filter((r) => r.every(([x]) => x > -45) && r.length < 80);
    expect(eastSmall).toHaveLength(0);
  });

  it('Campeones: el interruptor sigue siendo independiente y no toca la base', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    await waitBase();
    const d = container.querySelector('[data-base="tierra"]')!.getAttribute('d');
    const sw = screen.getByTestId('champions-toggle');
    expect(sw).not.toBeChecked();
    await user.click(sw);
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    expect(container.querySelector('[data-base="tierra"]')!.getAttribute('d')).toBe(d);
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready');
  });
});

/* ───────────────────────── 7. Trazabilidad de las fuentes ───────────────────────── */

describe('7A · las fuentes nuevas mantienen su trazabilidad', () => {
  it('cada recurso declara fuente, URL, versión, licencia, proceso, alcance y estado editorial (registro y archivo coinciden)', () => {
    expect(registry.licencia).toMatchObject({ nombre: expect.stringMatching(/dominio público/i), url: 'https://www.naturalearthdata.com/about/terms-of-use/', verificadaEl: '2026-10-15' });
    expect(registry.proceso.length).toBeGreaterThanOrEqual(5);
    expect(registry.alcanceGeografico).toMatch(/Sudamérica/);
    expect(registry.estadoEditorial).toBe('en_revision_local');
    expect(registry.recursos).toHaveLength(5);
    expect(geoBase.fuentes).toHaveLength(registry.recursos.length);
    for (const r of registry.recursos) {
      const f = geoBase.fuentes.find((x) => x.id === r.id)!;
      expect(f, r.id).toBeDefined();
      expect(r.urlDescarga).toMatch(/^https:\/\/naturalearth\.s3\.amazonaws\.com\/10m_physical\/ne_10m_[a-z_]+\.zip$/);
      expect(r.urlFicha).toMatch(/^https:\/\/www\.naturalearthdata\.com\/downloads\/10m-physical-vectors\//);
      expect(r.versionNaturalEarth).toMatch(/^\d+\.\d+\.\d+$/);
      expect(r.sha256Zip).toMatch(/^[0-9a-f]{64}$/);
      expect(r.sha256Shp).toMatch(/^[0-9a-f]{64}$/);
      expect(r.cautela.length).toBeGreaterThan(20);
      expect(r.descargadoEl).toBe('2026-10-15');
      for (const k of ['urlDescarga', 'urlFicha', 'versionNaturalEarth', 'sha256Zip', 'sha256Shp', 'capa', 'uso', 'cautela'] as const) expect(f[k], `${r.id}.${k}`).toBe(r[k]);
    }
    expect(geoBase.licencia.url).toBe(registry.licencia.url);
    expect(geoBase.proceso).toEqual(registry.proceso);
    expect(geoBase.alcance.escala).toMatch(/Natural Earth 10m/);
  });

  it('las versiones son las del proveedor y la base descarta los embalses y los datos no usados (regions_points se inspeccionó y se descartó)', () => {
    const v = Object.fromEntries(registry.recursos.map((r: { id: string; versionNaturalEarth: string }) => [r.id, r.versionNaturalEarth]));
    expect(v).toEqual({ ne_10m_land: '5.1.1', ne_10m_minor_islands: '4.1.0', ne_10m_rivers_lake_centerlines: '5.0.0', ne_10m_lakes: '5.0.0', ne_10m_geography_regions_polys: '5.0.0' });
    expect(registry.inspeccionadosYDescartados.join(' ')).toMatch(/regions_points/);
    expect(registry.recursos.map((r: { id: string }) => r.id)).not.toContain('ne_10m_geography_regions_points');
    expect(registry.proceso.join(' ')).toMatch(/embalses/i);
    expect(registry.licencia.nota).toMatch(/Washington Post/);
  });

  it('el generador verifica el SHA-256 de cada descarga y se detiene si no coincide; el archivo trae su procedencia completa', () => {
    const py = readFileSync(resolve(ROOT, 'scripts/geo-base/build_base_fisica.py'), 'utf8');
    expect(py).toMatch(/sha256Zip/);
    expect(py).toMatch(/No se acepta otra versión sin revisión humana/);
    expect(py).not.toMatch(/admin_0|admin_1|boundary_lines/);
    expect(geoBase.atribucion).toMatch(/Natural Earth/);
    expect(geoBase.warning).toMatch(/geografía física de HOY/i);
    expect(geoBase.warning).toMatch(/no afirma que una costa, un río o un lago ocupara esa posición/i);
    expect(geoBase.conteos.rios).toBe(geoBase.rios.length);
  });

  it('presupuesto de rendimiento: la base es liviana (archivo, vértices y trazados)', () => {
    const bytes = statSync(resolve(DATA_DIR, baseFile)).size;
    expect(bytes).toBeLessThan(450 * 1024);
    expect(geoBase.conteos.verticesTierra).toBeLessThan(16000);
    expect(geoBase.conteos.verticesRios).toBeLessThan(9000);
    expect(geoBase.tierra.length).toBeLessThan(300);
  });
});

/* ───────────────────────── 8. Restricciones editoriales (6P) ───────────────────────── */

describe('7A · las restricciones editoriales de 6P permanecen intactas', () => {
  const review: Review = loadReview(defaultPaths(ROOT).data);
  const inv: Inventory = buildInventory(review);
  const approve = (id: string) => {
    const u = inv.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])), aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba' };
  };
  const ledgerOf = (ids: string[]): Ledger => ({ declaracionPublica: 'Compilación de prueba.', aprobaciones: ids.map(approve) });

  it('content/aprobaciones.json no se tocó: mismo SHA-256 que en 6Q-D, sin aprobaciones', () => {
    const raw = readFileSync(resolve(ROOT, 'content/aprobaciones.json'));
    expect(createHash('sha256').update(raw).digest('hex')).toBe('d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591');
    const l = JSON.parse(raw.toString('utf8'));
    expect(l.aprobaciones).toEqual([]);
    expect(l.estado).toBe('sin_aprobaciones');
  });

  it('la base es una unidad propia, SIN aprobar, que exige alcances geográfico, de derechos y de publicación', () => {
    const u = inv.byId.get('component:base-geografica')!;
    expect(u.kind).toBe('component');
    expect(u.componentFiles).toEqual([baseFile]);
    expect(u.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(u.denied).toBeNull();
    expect(REQUIRED_SCOPES.component).toEqual(['geografico', 'derechos', 'publicacion']);
    const ev = evaluate(inv, { declaracionPublica: '', aprobaciones: [] });
    expect(ev.ok).toBe(false);
    expect(ev.approved.has('component:base-geografica')).toBe(false);
    // aprobar los otros componentes y una escena no aprueba la base
    const ev2 = evaluate(inv, ledgerOf(['component:censos', 'component:limites-actuales', 'scene:s02']));
    expect(ev2.approved.has('component:base-geografica')).toBe(false);
    // la aprobación sobre una versión anterior del archivo deja de valer
    const stale = ledgerOf(['component:censos', 'scene:s02', 'component:base-geografica']);
    stale.aprobaciones[2]!.sha256 = '0'.repeat(64);
    expect(evaluate(inv, stale).rejected.map((r) => r.id)).toContain('component:base-geografica');
  });

  it('sin aprobarla, la base NO viaja a la compilación pública ni se declara en su manifiesto', () => {
    const led = ledgerOf(['component:censos', 'scene:s02']);
    const ev = evaluate(inv, led);
    expect(ev.ok).toBe(true);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    expect([...out.files.keys()].some((f) => f.startsWith('geo/base/'))).toBe(false);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.geoBase).toBeUndefined();
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
  });

  it('aprobada por el autor, viaja idéntica (mismo hash) y el manifiesto la declara; la compilación pública carga y dibuja la base', async () => {
    const led = ledgerOf(['component:censos', 'component:base-geografica', 'scene:s02']);
    const ev = evaluate(inv, led);
    expect(ev.ok).toBe(true);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    expect(createHash('sha256').update(out.files.get(baseFile)!).digest('hex')).toBe(createHash('sha256').update(readFileSync(resolve(DATA_DIR, baseFile))).digest('hex'));
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.geoBase).toBe(baseFile);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const mem = memoryFetch(out.files);
    window.history.replaceState(null, '', '#h=s02');
    const { container } = render(<App dataBase="http://test.local/data/" fetchImpl={mem.fn as never} />);
    await waitReady(container);
    await waitBase();
    expect(mem.calls).toContain(baseFile);
    expect(screen.queryByTestId('build-status')).toBeNull();
    expect(screen.getByTestId('legend-geobase')).toBeInTheDocument();
  });

  it('en la compilación pública sin la base, el mapa no la pide y funciona como antes', async () => {
    const led = ledgerOf(['component:censos', 'scene:s02']);
    const out = compose(review, inv, evaluate(inv, led), led, { generatedOn: '2026-10-20' });
    const mem = memoryFetch(out.files);
    window.history.replaceState(null, '', '#h=s02');
    const { container } = render(<App dataBase="http://test.local/data/" fetchImpl={mem.fn as never} />);
    await waitReady(container);
    expect(mem.calls.some((c) => c.startsWith('geo/base/'))).toBe(false);
    expect(screen.getByTestId('story-map').dataset.geobase).toBe('absent');
  });

  it('el paquete de revisión sigue siendo no publicable y el estado editorial de la base figura «en revisión local»', () => {
    const m = readJSON<{ files: Record<string, unknown>; build: string }>('manifest.json');
    expect(m.build).toBe('review');
    expect(m.files.geoBase).toBe(baseFile);
    expect(registry.estadoEditorial).toBe('en_revision_local');
    expect(registry.estadoEditorialNota).toMatch(/Nada se aprobó/);
    expect(existsSync(resolve(DATA_DIR, 'geo/base/PROCEDENCIA.json'))).toBe(false);
  });
});

/* ───────────────────────── 9. Soporte para localizaciones históricas (sin datos) ───────────────────────── */

const src = (id: string, extra: Record<string, unknown> = {}) => ({ id, cita: 'Cita de prueba', licencia: 'CC BY 4.0', aporta: 'descripción textual', url: 'https://example.org/x', ...extra });
const fixture = (): PlacesPackage => ({
  schemaVersion: 1,
  status: 'localizaciones_en_revision_local',
  publicable: false,
  publicationApproved: false,
  places: [
    {
      id: 'lugar-de-prueba',
      name: 'Lugar de prueba (ficticio, solo para probar el esquema)',
      sceneIds: ['s05'],
      hypotheses: [
        { id: 'h-sitio', kind: 'sitio_verificado', status: 'verificada', coordinates: [-64.2, -31.4], uncertaintyMeters: 50, reasoning: 'Excavación publicada.', sources: [src('f1')], verifiedBy: 'Persona de prueba', review: 'revisada_por_el_autor' },
        { id: 'h-otra', kind: 'coordenada_propuesta', status: 'descartada', coordinates: [-64.0, -31.0], uncertaintyMeters: 20000, reasoning: 'Hipótesis anterior descartada.', sources: [src('f2')], review: 'sin_revisar' },
      ],
    },
    {
      id: 'lugar-en-disputa',
      name: 'Otro lugar de prueba',
      sceneIds: ['s05'],
      hypotheses: [
        { id: 'h-a', kind: 'coordenada_propuesta', status: 'en_disputa', coordinates: [-63.5, -29.0], uncertaintyMeters: 30000, reasoning: 'Propuesta A.', sources: [src('f3')], review: 'sin_revisar' },
        { id: 'h-b', kind: 'coordenada_propuesta', status: 'propuesta', coordinates: [-62.0, -28.0], uncertaintyMeters: 40000, reasoning: 'Propuesta B, rival de A.', sources: [src('f4')], review: 'sin_revisar' },
        { id: 'h-region', kind: 'region_aproximada', status: 'propuesta', regionDescription: 'Cuenca alta de un río, sin límites.', reasoning: 'La fuente solo da la región.', sources: [src('f5', { url: undefined, licencia: 'sin_licencia_declarada' })], review: 'sin_revisar' },
        { id: 'h-desc', kind: 'emplazamiento_desconocido', status: 'propuesta', unknownReason: 'Ninguna fuente lo ubica.', reasoning: 'Se nombra sin ubicarlo.', sources: [src('f6')], review: 'sin_revisar' },
      ],
    },
  ],
});

describe('7A · soporte para localizaciones históricas (contrato, validación y dibujo por clase; sin datos)', () => {
  it('no hay datos de localizaciones en el paquete: nada se inventó ni se incorporó', () => {
    const m = readJSON<{ files: Record<string, unknown> }>('manifest.json');
    expect(m.files.places).toBeUndefined();
    expect(existsSync(resolve(DATA_DIR, 'localizaciones'))).toBe(false);
    expect(loadRealData().places).toBeUndefined();
  });

  it('el contrato admite sitio verificado, coordenada propuesta, región aproximada, lugar desconocido y varias hipótesis sobre el mismo lugar', () => {
    expect(validatePlaces(fixture())).toEqual([]);
    const pl = fixture().places;
    expect(pl[1]!.hypotheses.map((h) => h.kind)).toEqual(['coordenada_propuesta', 'coordenada_propuesta', 'region_aproximada', 'emplazamiento_desconocido']);
  });

  it('rechaza lo que inventaría datos: sin fuente, sin licencia, sin incertidumbre, regiones con punto, desconocidos con coordenadas, verificaciones automáticas', () => {
    const bad = (mut: (p: PlacesPackage) => void) => { const p = fixture(); mut(p); return validatePlaces(p).join(' | '); };
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.sources = []; })).toMatch(/ninguna hipótesis existe sin fuente/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.sources[0]!.licencia = ''; })).toMatch(/licencia/);
    expect(bad((p) => { delete p.places[1]!.hypotheses[0]!.uncertaintyMeters; })).toMatch(/incertidumbre/);
    expect(bad((p) => { p.places[1]!.hypotheses[2]!.coordinates = [-60, -30]; })).toMatch(/no lleva punto/);
    expect(bad((p) => { p.places[1]!.hypotheses[3]!.coordinates = [-60, -30]; })).toMatch(/no lleva coordenadas/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.verifiedBy = ''; })).toMatch(/verificación la hace una persona/);
    expect(bad((p) => { p.places[1]!.hypotheses[0]!.status = 'verificada'; })).toMatch(/no puede estar «verificada»/);
    expect(bad((p) => { p.places[0]!.hypotheses[1]!.status = 'verificada'; })).toMatch(/solo una hipótesis puede estar «verificada»/);
    expect(bad((p) => { p.places[0]!.hypotheses[1]!.status = 'propuesta'; })).toMatch(/las demás deben figurar «descartada»/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.coordinates = [-64, -95]; })).toMatch(/coordenada inválida/);
    expect(bad((p) => { p.publicable = true as never; })).toMatch(/no publicable y no aprobado/);
    expect(bad((p) => { p.places[0]!.hypotheses.push({ ...p.places[0]!.hypotheses[1]! }); })).toMatch(/repetido/);
  });

  it('el dibujo lo decide la clase: solo los sitios y las coordenadas se ubican; las regiones, los desconocidos y las hipótesis descartadas no se dibujan', () => {
    const g = placeGlyphs(fixture(), 's05');
    expect(g.map((x) => `${x.hypothesisId}:${x.at ? 'punto' : 'sin-punto'}`)).toEqual(['h-sitio:punto', 'h-a:punto', 'h-b:punto', 'h-region:sin-punto', 'h-desc:sin-punto']);
    expect(placeGlyphs(fixture(), 's10')).toEqual([]);
    expect(placeGlyphs(undefined, 's05')).toEqual([]);
  });

  it('la aplicación carga un catálogo de prueba, lo valida y dibuja solo lo ubicable, sin tocar el resto; uno inválido impide mostrar los datos', async () => {
    const m = readJSON<{ files: Record<string, unknown> }>('manifest.json');
    const manifest = { ...m, files: { ...m.files, places: 'localizaciones/catalogo.json' } };
    const { container } = renderApp('#h=s05', { 'manifest.json': manifest, 'localizaciones/catalogo.json': fixture() });
    await waitReady(container);
    await waitBase();
    const layer = await screen.findByTestId('story-places');
    expect(layer.querySelectorAll('.sx-place')).toHaveLength(3);
    expect(screen.getByTestId('place-lugar-de-prueba-h-sitio')).toHaveAttribute('data-kind', 'sitio_verificado');
    expect(container.querySelector('[data-testid="place-lugar-de-prueba-h-otra"]')).toBeNull(); // descartada
    expect(container.querySelector('[data-testid="place-lugar-en-disputa-h-region"]')).toBeNull(); // región: sin punto
    expect(layer.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    // el catálogo de prueba solo aparece en la escena que lo nombra
    expect(before(screen.getByTestId('story-world'), layer)).toBe(true);
  });

  it('un catálogo de localizaciones inválido no pasa la verificación de integridad (la vista de revisión no lo muestra)', async () => {
    const m = readJSON<{ files: Record<string, unknown> }>('manifest.json');
    const bad = fixture();
    bad.places[0]!.hypotheses[0]!.sources = [];
    const data = loadAtlasData(BASE, diskFetch({ 'manifest.json': { ...m, files: { ...m.files, places: 'localizaciones/catalogo.json' } }, 'localizaciones/catalogo.json': bad }) as never);
    await expect(data).rejects.toMatchObject({ kind: 'integrity' });
  });

  it('la compilación pública rechaza cualquier catálogo de localizaciones (todavía no tiene unidad de aprobación)', () => {
    const d = loadRealData();
    const issues = validatePublicBundle({ ...d, manifest: { ...d.manifest, build: 'public' }, places: fixture() });
    expect(issues.some((i) => i.code === 'pub-places')).toBe(true);
    expect(readFileSync(resolve(ROOT, 'scripts/lib/publication.mjs'), 'utf8')).toMatch(/'localizaciones\/catalogo\.json'/);
  });
});

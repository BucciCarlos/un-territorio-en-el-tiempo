import { syntheticReview } from './publicationFixture';
/**
 * Fase 7B-1 — Ciudad del Barco sobre el mapa único.
 * Cubre en jsdom el contrato de localizaciones (sin coordenadas coloniales), el encuadre regional de las cuatro escenas dentro del MISMO SVG,
 * la distinción entre región documentada, hipótesis y referencias de hoy, la ausencia de pines y rutas, la persistencia de la base de 7A, la
 * restauración del encuadre, las interacciones, la unidad de 6P (sin aprobar; solo lo aprobado viaja) y las regresiones. El E2E
 * scripts/e2e-fase7b1.mjs mide lo que necesita un navegador real: posiciones en pantalla, vuelo de la cámara, móvil y consola.
 */
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { loadAtlasData } from '../src/data/loader';
import { distanceMeters, placeForScene, placeGlyphs, placeTags, validatePlaces, type PlacesPackage } from '../src/domain/places';
import { validatePublicBundle } from '../src/domain/validatePublic';
import { buildScenes } from '../src/story/scenes';
import { layoutPlaces } from '../src/story/placesLayout';
import { REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, scanLeaks, type Ledger } from '../scripts/lib/publication.mjs';
import { DATA_DIR, diskFetch, loadRealData, memoryFetch, readJSON } from './helpers';

const ROOT = resolve(__dirname, '..');
const BASE = '/data';
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
const real = loadRealData();
const source = JSON.parse(readFileSync(resolve(ROOT, 'content/localizaciones.base.json'), 'utf8')) as PlacesPackage;
// 7B-2: el catálogo publicado fusiona dos fuentes (Barco + lugares indígenas). Este archivo prueba el contrato del Barco, que debe seguir intacto:
// se aísla su subconjunto (mismos lugares, mismas fuentes, mismo orden) y la fusión se prueba en fase7b2.test.tsx.
const fullCatalog = readJSON<PlacesPackage>('localizaciones/catalogo.json');
const catalog: PlacesPackage = { ...fullCatalog, places: fullCatalog.places.filter((p) => p.layer !== 'indigena'), sources: Object.fromEntries(Object.keys(source.sources).map((k) => [k, fullCatalog.sources[k]!])) };
const STAGES = [
  { scene: 's03', place: 'lugar-barco-i', title: 'El Barco I — Piedemonte tucumano', year: '1550' },
  { scene: 'qc-barco-ii', place: 'lugar-barco-ii', title: 'El Barco II — Valle Calchaquí', year: '1551' },
  { scene: 'qc-barco-iii', place: 'lugar-barco-iii', title: 'El Barco III — Entorno del río Dulce', year: '1552' },
  { scene: 'qc-santiago', place: 'lugar-santiago-1553', title: 'Santiago del Estero — Continuidad histórica y desplazamientos del emplazamiento', year: '1553' },
] as const;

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
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready'), { timeout: 8000 });
};
const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const zoomOf = () => Number(screen.getByTestId('story-map').dataset.zoom);

/* ───────────────────────── 1. Contrato de localizaciones ───────────────────────── */

const clone = <T,>(x: T): T => structuredClone(x);
const bad = (mut: (p: PlacesPackage) => void, mode: 'review' | 'public' = 'review') => { const p = clone(source); mut(p); return validatePlaces(p, mode).join(' | '); };

describe('7B-1 · el contrato de localizaciones (ID, nombre, intervalo, clase, fuentes, evidencia, precisión, advertencia, licencia y estado editorial)', () => {
  it('el catálogo real cumple el contrato y coincide con su fuente de edición (content → public)', () => {
    expect(validatePlaces(catalog)).toEqual([]);
    expect(fullCatalog.note!.startsWith(source.note!)).toBe(true); // la fusión de 7B-2 solo AÑADE una frase a la nota
    expect({ ...catalog, note: source.note }).toEqual(source);
    expect(catalog.schemaVersion).toBe(2);
    expect(catalog.publicable).toBe(false);
    expect(catalog.publicationApproved).toBe(false);
    expect(catalog.status).toBe('localizaciones_en_revision_local');
  });

  it('cada registro lleva los diez campos pedidos', () => {
    for (const pl of catalog.places) {
      for (const r of [...pl.hypotheses, ...pl.references]) {
        expect(r.id, pl.id).toBeTruthy();
        expect(r.name).toBeTruthy();
        expect(r.interval.label).toBeTruthy();
        expect(r.kind).toBeTruthy();
        expect(r.sources.length).toBeGreaterThan(0);
        expect(r.evidence.length).toBeGreaterThan(20);
        expect(r.precision.length).toBeGreaterThan(8);
        expect(r.licencia).toBeTruthy();
        expect(r.editorialState).toBe('en_revision_local');
        for (const s of r.sources) {
          expect(catalog.sources[s.ref], s.ref).toBeDefined();
          expect(catalog.sources[s.ref]!.licencia).toBeTruthy();
          expect(s.aporta).toBeTruthy();
        }
      }
      expect(pl.editorialState).toBe('en_revision_local');
    }
  });

  it('las seis clases están representables: región documentada, hipótesis contrapuestas, emplazamiento desconocido y referencia contemporánea en el catálogo; sitio verificado y coordenada propuesta aceptados por el contrato pero AUSENTES de los datos', () => {
    const kinds = new Set(catalog.places.flatMap((p) => p.hypotheses.map((h) => h.kind)));
    expect(kinds).toEqual(new Set(['region_aproximada', 'emplazamiento_desconocido']));
    expect(catalog.places.some((p) => p.hypotheses.filter((h) => h.status === 'en_disputa').length >= 1)).toBe(true);
    expect(catalog.places.every((p) => p.hypotheses.some((h) => h.status === 'documentada'))).toBe(true);
    expect(catalog.places.every((p) => p.hypotheses.some((h) => h.kind === 'emplazamiento_desconocido'))).toBe(true);
    expect(catalog.places.every((p) => p.references.length >= 2 && p.references.every((r) => r.kind === 'referencia_contemporanea'))).toBe(true);
    // el contrato admite las demás clases cuando haya evidencia
    const ok = clone(source);
    const h0 = ok.places[0]!.hypotheses[0]!;
    ok.places[0]!.hypotheses.push({ ...clone(h0), id: 'prop', kind: 'coordenada_propuesta', status: 'propuesta', coordinates: [-65.5, -27.2], uncertaintyMeters: 5000, regionDescription: undefined });
    expect(validatePlaces(ok)).toEqual([]);
  });

  it('ningún emplazamiento colonial tiene coordenadas, ni punto, ni radio, ni polígono: solo regiones, hipótesis sin punto y desconocidos', () => {
    for (const pl of catalog.places) for (const h of pl.hypotheses) {
      expect(h.coordinates, `${pl.id}/${h.id}`).toBeUndefined();
      expect(h.uncertaintyMeters).toBeUndefined();
      expect(['region_aproximada', 'emplazamiento_desconocido']).toContain(h.kind);
      expect(h.status).not.toBe('verificada');
    }
    expect(placeGlyphs(catalog, 's03').filter((g) => g.kind !== 'referencia_contemporanea' && g.at)).toEqual([]);
    expect(JSON.stringify(catalog)).not.toMatch(/"(polygon|polygons|geometry|LineString|route|ruta|rutas|trayecto)"\s*:/i);
  });

  it('las coordenadas descartadas por R2 (Wikipedia anónimas, cálculos de Argon R1) no aparecen: ningún punto del catálogo coincide con ellas salvo la localidad de HOY que la comparte', () => {
    const forbidden: Array<[string, [number, number]]> = [
      ['Wikipedia: Barco I 27°13′S 65°35′O', [-65 - 35 / 60, -27 - 13 / 60]],
      ['Wikipedia: Barco II 25°53′36″S 65°55′44″O', [-65 - 55 / 60 - 44 / 3600, -25 - 53 / 60 - 36 / 3600]],
      ['Wikipedia/Palacio: Barco III 27°47′47″S 64°13′58″O', [-64 - 13 / 60 - 58 / 3600, -27 - 47 / 60 - 47 / 3600]],
    ];
    const all = catalog.places.flatMap((p) => [...p.hypotheses.map((h) => ({ id: `${p.id}/${h.id}`, c: h.coordinates })), ...p.references.map((r) => ({ id: `${p.id}/${r.id}`, c: r.coordinates }))]).filter((x) => x.c);
    for (const [what, f] of forbidden) {
      const near = all.filter((x) => distanceMeters(x.c as [number, number], f) < 400);
      // solo una referencia de hoy (la localidad actual) puede quedar cerca, y nunca una hipótesis ni el Barco I/III
      for (const n of near) expect(n.id, what).toMatch(/\/ref-(san-carlos|monteros|concepcion)$/);
    }
    expect(all.filter((x) => /\/(h-|region|hipotesis|sitio|solar|controversia|desplazamiento)/.test(x.id))).toEqual([]);
    expect(source.note).toMatch(/Wikipedia/);
  });

  it('las referencias de hoy son de HOY y lo advierten; su coordenada coincide con las fuentes verificadas el 2026-10-16', () => {
    const verified: Record<string, [number, number]> = {
      'ref-monteros': [-65.4972182882035, -27.1652871396868],
      'ref-concepcion': [-65.5927483028015, -27.3459204394834],
      'ref-tucuman': [-65.2037797033494, -26.8303887617109],
      'ref-ibatin': [-65.586944444444, -27.220555555556],
      'ref-san-carlos': [-65.9290576404045, -25.8931666483173],
      'ref-angastaco': [-66.1670201407088, -25.6909487628881],
      'ref-cafayate': [-65.9759833821153, -26.0730439668796],
      'ref-santiago': [-64.259668066644, -27.787684474002],
      'ref-la-banda': [-64.2433604451795, -27.7306502519905],
      'ref-termas-rio-hondo': [-64.8607132920034, -27.4986349900512],
      'ref-plaza-libertad': [-64.2596519, -27.7876607],
    };
    const refs = catalog.places.flatMap((p) => p.references);
    for (const r of refs) {
      expect(verified[r.id], r.id).toBeDefined();
      expect(distanceMeters(r.coordinates, verified[r.id]!), r.id).toBeLessThan(1);
      expect(r.interval.precision).toBe('actual');
      expect(r.warning).toMatch(/^No es /);
      expect(r.sources.some((s) => /georef|osm|wikidata/.test(s.ref))).toBe(true);
    }
    const plaza = refs.find((r) => r.id === 'ref-plaza-libertad')!;
    expect(plaza.crossCheck!.distanceMeters).toBeLessThan(10); // OSM contra el centroide oficial de Georef
    expect(refs.find((r) => r.id === 'ref-ibatin')!.warning).toMatch(/San Miguel de Tucumán desde 1565/);
    expect(refs.find((r) => r.id === 'ref-san-carlos')!.warning).toMatch(/centro urbano actual/);
  });

  it('el contrato rechaza lo que inventaría precisión: sin fuente, sin licencia, referencia sin advertencia, región con punto, encuadre sin aviso, longitud y latitud intercambiadas', () => {
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.sources = []; })).toMatch(/ningún registro existe sin fuente/);
    expect(bad((p) => { p.sources['georef-localidades']!.licencia = ''; })).toMatch(/cita y licencia/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.licencia = ''; })).toMatch(/falta la licencia/);
    expect(bad((p) => { p.places[0]!.references[0]!.warning = 'Es una localidad.'; })).toMatch(/advierte que no es el emplazamiento histórico/);
    expect(bad((p) => { (p.places[0]!.hypotheses[0] as any).coordinates = [-65.5, -27.2]; })).toMatch(/no lleva punto/);
    expect(bad((p) => { p.places[0]!.view!.note = 'Región del Barco I.'; })).toMatch(/ayuda de navegación/);
    expect(bad((p) => { (p.places[0]!.view as any).navigationAid = false; })).toMatch(/ayuda de navegación/);
    expect(bad((p) => { p.places[0]!.view!.center = [-27.1, -65.45]; })).toMatch(/fuera de Sudamérica/);
    expect(bad((p) => { p.places[0]!.references[0]!.coordinates = [-27.1, -65.45]; })).toMatch(/fuera de Sudamérica/);
    expect(bad((p) => { p.places[0]!.references[0]!.interval = { label: '1550', startYear: 1550, endYear: 1550, precision: 'anual' }; })).toMatch(/«actual»/);
    expect(bad((p) => { p.places[0]!.references[0]!.crossCheck = { fuente: 'x', coordinates: [-65.2, -27.2], distanceMeters: 5 }; })).toMatch(/distancia de contraste/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.status = 'verificada' as never; })).toMatch(/no se «verifica»/);
    expect(bad((p) => { p.places[0]!.hypotheses[2]!.status = 'documentada'; })).toMatch(/solo una región puede estar «documentada»/);
    expect(bad((p) => { p.places[0]!.editorialState = 'aprobada'; })).toMatch(/estado editorial inválido/);
    expect(bad((p) => { p.places[0]!.hypotheses[0]!.id = p.places[0]!.hypotheses[1]!.id; })).toMatch(/repetido/);
    expect(bad((p) => { delete (p.places[0]!.hypotheses[0] as any).evidence; })).toMatch(/falta la evidencia/);
  });

  it('los datos históricos están separados del renderizado: ningún componente trae coordenadas de estos lugares', () => {
    const files = ['src/story/StoryMap.tsx', 'src/story/PlacesLayer.tsx', 'src/story/placesLayout.ts', 'src/story/scenes.ts', 'src/story/Story.tsx', 'src/story/Drawer.tsx', 'src/story/Hud.tsx'];
    for (const f of files) {
      const code = readFileSync(resolve(ROOT, f), 'utf8');
      expect(code, f).not.toMatch(/-6[4-6]\.\d{2,}/); // longitudes de la región
      expect(code, f).not.toMatch(/-2[5-7]\.\d{3,}/); // latitudes de la región
      expect(code, f).not.toMatch(/Monteros|Ibatín|Cafayate|Angastaco|Plaza Libertad|La Banda/);
    }
  });
});

/* ───────────────────────── 2. Encuadres regionales y escenas ───────────────────────── */

describe('7B-1 · cada escena del Barco encuadra su región en el MISMO mapa', () => {
  const withPlaces = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, catalog);
  const without = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources);

  it('solo las cuatro escenas cambian de encuadre, y salen del catálogo (centro y radio)', () => {
    const changed = withPlaces.filter((s, i) => JSON.stringify(s.frame) !== JSON.stringify(without[i]!.frame)).map((s) => s.id);
    expect(changed).toEqual(STAGES.map((s) => s.scene));
    for (const st of STAGES) {
      const sc = withPlaces.find((s) => s.id === st.scene)!;
      const pl = placeForScene(catalog, st.scene)!;
      expect(pl.id).toBe(st.place);
      expect(pl.title).toBe(st.title);
      expect(sc.frame.kind).toBe('point');
      if (sc.frame.kind === 'point') {
        expect(sc.frame.center).toEqual(pl.view!.center);
        expect(sc.frame.radiusDeg).toBe(pl.view!.radiusDeg);
        expect(sc.frame.ring).toBe(false); // sin anillo de sitio
        expect(sc.frame.sub).toBe('región documentada');
        expect(sc.frame.basis).toMatch(/ayuda de navegación/);
      }
      expect(sc.place.framed).toBe(true);
      expect(sc.place.note).toMatch(/no es un perímetro histórico medido/);
      expect(sc.placeId).toBe(st.place);
    }
  });

  it('las cuatro regiones son distintas y la secuencia las recorre en orden (1550 → 1551 → 1552 → 1553)', () => {
    const centers = STAGES.map((s) => placeForScene(catalog, s.scene)!.view!.center.join(','));
    expect(new Set(centers).size).toBe(4);
    const order = catalog.places.map((p) => [p.sequence!.order, p.interval.label]);
    expect(order).toEqual([[1, '1550'], [2, '1551'], [3, '1552'], [4, '1553']]);
    // cada escena del catálogo existe y es la del estado correspondiente de la secuencia 6Q-C
    for (const st of STAGES) expect(withPlaces.find((s) => s.id === st.scene)!.continuitySteps!.map((c) => c.sceneId)).toEqual(STAGES.map((x) => x.scene));
  });

  for (const st of STAGES) {
    it(`${st.scene}: la cámara encuadra la región (foco, sin anillo), muestra su ficha y las referencias de hoy, y no abre otro mapa`, async () => {
      const { container } = renderApp(`#h=${st.scene}`);
      await waitReady(container);
      const map = screen.getByTestId('story-map');
      expect(map.dataset.frame).toBe('focus');
      expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
      expect(screen.queryByTestId('story-ring')).toBeNull();
      expect(zoomOf()).toBeGreaterThan(5); // mucho más cerca que la vista general (≈ 0,85)
      const tag = screen.getByTestId(`region-tag-${st.place}`);
      expect(tag).toHaveAttribute('data-current', 'true');
      expect(tag.textContent).toMatch(new RegExp(`${st.year}.*región documentada.*sin límites medidos`));
      expect(screen.getByTestId('hud-place')).toHaveTextContent(st.title);
      expect(screen.getByTestId('hud-place')).toHaveTextContent(/no es un perímetro histórico medido|ayuda de navegación|encuadre de navegación/);
      const pl = placeForScene(catalog, st.scene)!;
      for (const r of pl.references) {
        const m = container.querySelector(`[data-testid="place-${pl.id}-${r.id}"]`);
        if (m) {
          expect(m.getAttribute('data-kind')).toBe('referencia_contemporanea');
          expect(m.textContent).toMatch(/actual/);
        }
      }
      expect(container.querySelectorAll('[data-testid^="place-"][data-kind="referencia_contemporanea"]').length).toBeGreaterThanOrEqual(2);
    });
  }

  it('el Barco I no coloca ningún pin sobre Ibatín: Ibatín es una referencia actual y arqueológica distinta, rotulada como tal', async () => {
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    const ib = container.querySelector('[data-testid="place-lugar-barco-i-ref-ibatin"]');
    expect(ib).not.toBeNull();
    expect(ib!.getAttribute('data-kind')).toBe('referencia_contemporanea');
    expect(ib!.getAttribute('data-status')).toBe('referencia');
    expect(ib!.textContent).toMatch(/Ibatín \(yacimiento actual\).*actual/);
    // ningún marcador del Barco I es un sitio ni una coordenada propuesta
    expect(container.querySelectorAll('[data-place="lugar-barco-i"]:not([data-kind="referencia_contemporanea"])')).toHaveLength(0);
    await userEvent.setup().click(screen.getByTestId('open-place'));
    const h = await screen.findByTestId('place-hypothesis-hipotesis-ibatin-compartido');
    expect(h).toHaveAttribute('data-status', 'en_disputa');
    expect(h.textContent).toMatch(/1565/);
    expect(h.textContent).toMatch(/no se coloca ningún marcador de 1550 sobre Ibatín/);
  });
});

/* ───────────────────────── 3. Sin pines falsos ni rutas inventadas ───────────────────────── */

describe('7B-1 · ni pines históricos falsamente precisos ni rutas inventadas', () => {
  for (const st of STAGES) {
    it(`${st.scene}: sin rutas, flechas, polígonos de asentamiento, anillo de sitio ni marcadores de acontecimiento; solo referencias de hoy y fichas de texto`, async () => {
      const { container } = renderApp(`#h=${st.scene}`);
      await waitReady(container);
      const svg = screen.getByTestId('story-svg');
      expect([...svg.querySelectorAll('polyline, marker, line, [class*="route"], [class*="trayecto"], [class*="arrow"]')].filter((e) => !e.closest('defs'))).toHaveLength(0);
      expect(svg.querySelectorAll('.sx-places path, .sx-places polygon, .sx-places polyline, .sx-places line')).toHaveLength(0);
      expect(screen.queryByTestId('story-ring')).toBeNull();
      expect(container.querySelector('[data-testid^="settlement-"][data-testid*="barco"], [data-testid^="settlement-"][data-testid*="santiago"]')).toBeNull();
      const kinds = [...container.querySelectorAll('.sx-place')].map((e) => e.getAttribute('data-kind'));
      expect(kinds.length).toBeGreaterThan(0);
      expect(new Set(kinds)).toEqual(new Set(['referencia_contemporanea']));
      for (const t of container.querySelectorAll('.sx-regiontag')) expect(t.querySelector('circle, rect, path, line')).toBeNull(); // las fichas son solo texto
    });
  }

  it('el dibujo lo decide la clase: región y emplazamiento desconocido nunca se dibujan; las hipótesis descartadas tampoco; no existe «ruta» ni «vector» en el código', () => {
    const g = placeGlyphs(catalog, 'qc-barco-iii');
    expect(g.filter((x) => x.kind !== 'referencia_contemporanea').every((x) => x.at === null)).toBe(true);
    expect(g.filter((x) => x.at).map((x) => x.hypothesisId).sort()).toEqual(['ref-la-banda', 'ref-santiago', 'ref-termas-rio-hondo']);
    for (const f of ['src/story/PlacesLayer.tsx', 'src/story/placesLayout.ts']) {
      const code = readFileSync(resolve(ROOT, f), 'utf8');
      expect(code.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/<(polyline|path|line|marker|polygon)\b|route|trayecto|flecha|arrow/i);
    }
  });

  it('el cauce del río Dulce resaltado es el ACTUAL, discontinuo, rotulado «cauce actual» y solo en las escenas del Dulce; la nota lo aclara', async () => {
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    const river = await screen.findByTestId('place-river');
    expect(river.getAttribute('d')!.length).toBeGreaterThan(100);
    expect(css).toMatch(/\.sx-place-river \{[^}]*stroke-dasharray/);
    expect(screen.getByTestId('place-river-label')).toHaveTextContent('Río Dulce · cauce actual');
    expect(screen.getByTestId('hud-place')).toHaveTextContent(/cauce resaltado es el actual/);
    expect(placeForScene(catalog, 's03')!.view!.highlightRiver).toBeUndefined();
    expect(placeForScene(catalog, 'qc-barco-ii')!.view!.highlightRiver).toBeUndefined();
    window.history.replaceState(null, '', '#h=s03');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.queryByTestId('place-river')).toBeNull());
  });

  it('el desplazamiento entre estados no se dibuja como ruta: la transición es el vuelo de la cámara y las fichas tenues; la nota de Santiago dice que no hay vector ni distancia', () => {
    const h = placeForScene(catalog, 'qc-santiago')!.hypotheses.find((x) => x.id === 'desplazamiento-corto')!;
    expect(h.kind).toBe('region_aproximada');
    expect(h.reasoning).toMatch(/No se convierte en vector, flecha ni distancia/);
    expect(h.warning).toMatch(/No hay ruta ni desplazamiento medible/);
  });
});

/* ───────────────────────── 4. Histórico vs contemporáneo; fuentes e incertidumbres ───────────────────────── */

describe('7B-1 · se distingue el lugar histórico del de hoy y se pueden consultar fuentes e incertidumbres', () => {
  it('la leyenda separa «Región documentada» de «Referencia actual (no es el sitio histórico)»', async () => {
    const { container } = renderApp('#h=qc-barco-ii');
    await waitReady(container);
    expect(screen.getByTestId('legend-place-region')).toHaveTextContent(/Región documentada.*ayuda de navegación, sin límites ni sitio histórico/);
    expect(screen.getByTestId('legend-place-ref')).toHaveTextContent(/Referencia actual.*no es el sitio histórico/);
    expect(container.querySelector('.sx-sw--region')).not.toBeNull();
    expect(container.querySelector('.sx-sw--placeref')).not.toBeNull();
  });

  for (const st of STAGES) {
    it(`${st.scene}: «Localización: fuentes e incertidumbres» abre las hipótesis con su estado, precisión, advertencia, fuentes enlazadas y licencia; las referencias de hoy van aparte`, async () => {
      const user = userEvent.setup();
      renderApp(`#h=${st.scene}`);
      await waitFor(() => expect(screen.getByTestId('open-place')).toBeInTheDocument());
      await user.click(screen.getByTestId('open-place'));
      const notes = await screen.findByTestId('notes-place');
      expect(notes).toHaveTextContent(st.title);
      expect(screen.getByTestId('notes-place-aid')).toHaveTextContent(/ayuda de navegación: no es un perímetro histórico medido/);
      const pl = placeForScene(catalog, st.scene)!;
      const hyp = within(screen.getByTestId('notes-place-hypotheses'));
      for (const h of pl.hypotheses) {
        const li = hyp.getByTestId(`place-hypothesis-${h.id}`);
        expect(li).toHaveAttribute('data-status', h.status);
        expect(li.textContent).toContain(h.precision);
        if (h.warning) expect(li.textContent).toContain(h.warning);
        expect(li.textContent).toContain(h.licencia);
        for (const s of h.sources) expect(li.textContent).toContain(catalog.sources[s.ref]!.licencia);
      }
      const unknown = pl.hypotheses.find((h) => h.kind === 'emplazamiento_desconocido')!;
      expect(hyp.getByTestId(`place-hypothesis-${unknown.id}`)).toHaveTextContent(/Emplazamiento desconocido/);
      const refs = within(screen.getByTestId('notes-place-references'));
      for (const r of pl.references) {
        const li = refs.getByTestId(`place-reference-${r.id}`);
        expect(li.textContent).toContain('Referencia contemporánea');
        expect(li.textContent).toContain(r.warning);
        expect(li.textContent).toContain(r.precision);
      }
      expect(screen.getByTestId('notes-place').textContent).toMatch(/Referencias de hoy \(orientan; no son el sitio histórico\)/);
      // 7F-B: el código abre la ficha; el enlace externo vive en la biblioteca.
      const code = notes.querySelector<HTMLButtonElement>('[data-citation][data-code]')!;
      expect(code).not.toBeNull();
      await user.click(code);
      const library = await screen.findByRole('dialog', { name: 'Fuentes y metodología' });
      const sceneCodes = new Set([...notes.querySelectorAll<HTMLButtonElement>('[data-citation][data-code]')].map(citation=>citation.dataset.code));
      const links=[];
      for(const sourceCode of sceneCodes) {
        const entry=library.querySelector(`[id="fuente-${sourceCode}"]`)!;
        expect(entry).not.toBeNull();
        links.push(...entry.querySelectorAll('a[href^="https://"]'));
      }
      expect(library.querySelector(`[id="fuente-${code.dataset.code}"]`)).toHaveAttribute('data-highlighted','true');
      expect(links.length).toBeGreaterThan(0);
      await user.click(within(library).getByRole('button', { name: 'Volver al mapa' }));
      // lo pendiente de verificar se muestra en la vista de revisión
      expect(screen.getByTestId('notes-place-pending').querySelectorAll('li').length).toBeGreaterThan(0);
      expect(notes.textContent).toMatch(/en revisión local, sin aprobar/);
    });
  }

  it('Barco III: las hipótesis contrapuestas sobre la margen no se resuelven, nombran a los autores y no se dibujan', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    await user.click(screen.getByTestId('open-place'));
    const c = await screen.findByTestId('place-hypothesis-controversia-margen');
    expect(c).toHaveAttribute('data-status', 'en_disputa');
    expect(c.textContent).toMatch(/Gargaro.*Palacio.*Christensen.*Castiglione/s);
    expect(c.textContent).toMatch(/No se elige ninguna como definitiva/);
    expect(c.textContent).toMatch(/no se usan coordenadas calculadas sin respaldo/);
    const m = screen.getByTestId('place-hypothesis-hipotesis-margen-derecha');
    expect(m.textContent).toMatch(/cauce actual no es una afirmación sobre el recorrido del río en 1552/);
    expect(container.querySelector('[data-testid*="margen"]:not([data-testid^="place-hypothesis"])')).toBeNull();
  });

  it('Santiago del Estero: distingue el solar fundacional (desconocido, afectado por la erosión) del centro urbano de hoy (Plaza Libertad) y no reincorpora la coordenada de R1', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-santiago');
    await waitReady(container);
    const plaza = container.querySelector('[data-testid="place-lugar-santiago-1553-ref-plaza-libertad"]')!;
    expect(plaza.textContent).toMatch(/Plaza Libertad.*actual/);
    expect(container.querySelector('[data-testid="place-lugar-santiago-1553-solar-fundacional-desconocido"]')).toBeNull(); // el solar no se dibuja
    await user.click(screen.getByTestId('open-place'));
    const f = await screen.findByTestId('place-hypothesis-solar-fundacional-desconocido');
    expect(f).toHaveAttribute('data-kind', 'emplazamiento_desconocido');
    expect(f.textContent).toMatch(/erosión y los cambios del río Dulce/);
    expect(f.textContent).toMatch(/no se adopta ninguna coordenada aproximada sin respaldo/);
    const ref = screen.getByTestId('place-reference-ref-plaza-libertad');
    expect(ref.textContent).toMatch(/No es el solar fundacional de 1553/);
    expect(ref.textContent).toMatch(/a 3,1 m|3,1 m/);
    expect(ref.textContent).toMatch(/ODbL/);
  });
});

/* ───────────────────────── 5. Persistencia de la base, cronología, interacciones ───────────────────────── */

describe('7B-1 · la geografía de 7A persiste y la cronología, el recorrido y el encuadre manual siguen funcionando', () => {
  it('al pasar por los cuatro estados desde la secuencia, el mismo SVG conserva la base de Natural Earth debajo de las fichas y los marcadores', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    const svg = screen.getByTestId('story-svg');
    for (const [i, st] of STAGES.entries()) {
      if (i) await user.click(screen.getByTestId('barco-sequence').querySelector<HTMLElement>(`[data-state-order="${i + 1}"]`)!);
      await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', st.scene));
      await waitFor(() => expect(screen.getByTestId(`region-tag-${st.place}`)).toBeInTheDocument());
      expect(screen.getByTestId('story-svg')).toBe(svg);
      expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
      const land = container.querySelector('[data-base="tierra"]')!;
      expect(land.getAttribute('d')!.length).toBeGreaterThan(5000);
      expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready');
      expect(before(screen.getByTestId('story-world'), screen.getByTestId('story-places'))).toBe(true); // fichas y marcadores sobre todo el mundo dibujado
      expect(before(screen.getByTestId('story-geobase'), screen.getByTestId('story-reference'))).toBe(true);
      expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', st.scene);
      expect(location.hash).toBe(`#h=${st.scene}`);
    }
  });

  it('las fichas de los otros estados son tenues y de texto; el estado actual es el único destacado', async () => {
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    const tags = [...container.querySelectorAll('.sx-regiontag')];
    expect(tags.filter((t) => t.getAttribute('data-current') === 'true')).toHaveLength(1);
    for (const t of tags.filter((x) => x.getAttribute('data-current') === 'false')) {
      expect(t.querySelector('.sx-regiontag__ghost')).not.toBeNull();
      expect(t.getAttribute('data-past')).toBe('false'); // en el estado I no hay estados anteriores
    }
    expect(css).toMatch(/\.sx-regiontag__ghost \{[^}]*fill: rgb\(236 225 196 \/ 0\.48\)/);
    window.history.replaceState(null, '', '#h=qc-barco-iii');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.getByTestId('region-tag-lugar-barco-iii')).toHaveAttribute('data-current', 'true'));
    const past = [...container.querySelectorAll('.sx-regiontag[data-past="true"]')];
    for (const p of past) expect(['lugar-barco-i', 'lugar-barco-ii']).toContain(p.getAttribute('data-testid')!.replace('region-tag-', ''));
  });

  it('cronología, navegación guiada y retroceso: siguiente/anterior y la regla temporal llevan la cámara de región en región', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    const seen: string[] = [];
    for (const st of STAGES) {
      await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', st.scene));
      await waitFor(() => expect(screen.getByTestId(`region-tag-${st.place}`)).toHaveAttribute('data-current', 'true'));
      seen.push(st.scene);
      if (st.scene !== 'qc-santiago') await user.click(screen.getByTestId('nav-next'));
    }
    await user.click(screen.getByTestId('nav-prev'));
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 'qc-barco-iii'));
    await user.click(screen.getByTestId('rail-s03'));
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's03'));
    await waitFor(() => expect(screen.getByTestId('region-tag-lugar-barco-i')).toHaveAttribute('data-current', 'true'));
    expect(seen).toEqual(STAGES.map((s) => s.scene));
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
  });

  it('selección manual de un acontecimiento: la cámara permanece en la región (el acontecimiento no tiene destino propio) y «Volver a la escena» lo restablece', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-barco-ii');
    await waitReady(container);
    const chip = container.querySelector<HTMLElement>('[data-testid^="chip-"]')!;
    await user.click(chip);
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-focus', 'event'));
    expect(screen.getByTestId('story-map').dataset.frame).toBe('focus');
    expect(screen.getByTestId('region-tag-lugar-barco-ii')).toHaveAttribute('data-current', 'true');
    await user.click(screen.getByTestId('focus-clear'));
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-focus', 'scene'));
    expect(screen.getByTestId('region-tag-lugar-barco-ii')).toBeInTheDocument();
  });

  it('zoom y encuadre manual: la cámara queda libre y «Volver al encuadre» restaura exactamente el encuadre histórico', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    const k0 = zoomOf();
    const restore = screen.getByTestId('cam-scene');
    expect(restore).toBeDisabled(); // ya está en el encuadre
    await user.click(screen.getByRole('button', { name: 'Acercar' }));
    await user.click(screen.getByRole('button', { name: 'Acercar' }));
    expect(screen.getByTestId('story-map').dataset.camera).toBe('free');
    expect(zoomOf()).toBeGreaterThan(k0 * 1.5);
    expect(restore).toBeEnabled();
    await user.click(restore);
    await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'));
    expect(zoomOf()).toBeCloseTo(k0, 2);
    // la vista general es una elección propia; luego también se vuelve al encuadre
    await user.click(screen.getByTestId('cam-overview'));
    await waitFor(() => expect(zoomOf()).toBeLessThan(k0 / 3));
    await user.click(screen.getByTestId('cam-scene'));
    await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'));
    expect(zoomOf()).toBeCloseTo(k0, 2);
    expect(container.querySelector('[data-base="tierra"]')).not.toBeNull();
  });

  it('el encuadre se mantiene al recargar el enlace y la ficha del estado sigue con su fecha anual', async () => {
    const { container } = renderApp('#h=qc-santiago');
    await waitReady(container);
    expect(screen.getByTestId('hud-display')).toHaveTextContent('1553');
    expect(screen.getByTestId('barco-sequence')).toHaveTextContent('Estado 4 de 4');
    expect(screen.getByTestId('region-tag-lugar-santiago-1553')).toBeInTheDocument();
  });

  it('con un corte censal las localizaciones no se dibujan y la capa censal sigue funcionando', async () => {
    const { container } = renderApp('#p=corte-1869');
    await waitReady(container);
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBeGreaterThan(200), { timeout: 8000 });
    expect(screen.queryByTestId('story-places')).toBeNull();
    expect(screen.queryByTestId('legend-place-region')).toBeNull();
  });

  it('móvil: la ficha y las referencias se dibujan, la leyenda breve se mantiene y el enlace a fuentes e incertidumbres está disponible', async () => {
    mockMedia({ wide: false });
    const { container } = renderApp('#h=qc-barco-ii');
    await waitReady(container);
    expect(screen.getByTestId('region-tag-lugar-barco-ii')).toBeInTheDocument();
    // la leyenda breve de móvil no crece: las filas nuevas solo aparecen en pantallas anchas (la ficha y los rótulos «· actual» ya lo dicen)
    expect(screen.getByTestId('legend-place-region').hasAttribute('data-mobile')).toBe(false);
    expect(screen.getByTestId('legend-place-ref').hasAttribute('data-mobile')).toBe(false);
    expect(screen.getByTestId('open-place')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
  });
});

/* ───────────────────────── 6. Disposición sin choques (función pura) ───────────────────────── */

describe('7B-1 · la disposición de rótulos evita controles, marcadores y fichas', () => {
  const at = (ll: [number, number]): [number, number] => [(ll[0] + 66) * 100, (-ll[1] - 25) * 100];
  const base = { view: { left: 0, top: 0, right: 800, bottom: 600 }, obstacles: [[700, 0, 800, 300]] as Array<[number, number, number, number]> };
  const g = (id: string, ll: [number, number]) => ({ placeId: 'p', hypothesisId: id, name: id, kind: 'referencia_contemporanea' as const, status: 'referencia' as const, at: ll, uncertaintyMeters: null, label: id });
  const tag = (id: string, ll: [number, number], current: boolean) => ({ placeId: id, order: 1, short: id, title: `Título ${id}`, sub: 'región documentada · sin límites medidos', interval: '1550', at: ll, current, past: false });

  it('no dibuja marcadores bajo los controles, no superpone rótulos y omite las fichas tenues que chocan con algo', () => {
    const out = layoutPlaces({ ...base, boxes: [...base.obstacles], at, glyphs: [g('a', [-65, -26]), g('b', [-65, -26.05]), g('oculto', [-58, -26])], tags: [tag('actual', [-65.2, -26.1], true), tag('otra', [-65.2, -26.1], false), tag('lejos', [-70, -26], false)] });
    expect(out.markers.map((m) => m.glyph.hypothesisId)).toEqual(['a', 'b']); // «oculto» cae bajo los controles
    const boxes = out.markers.flatMap((m) => (m.label ? [m.label] : []));
    expect(boxes.length).toBeGreaterThanOrEqual(1);
    expect(out.tags.filter((t) => t.tag.current)).toHaveLength(1);
    expect(out.tags.map((t) => t.tag.placeId)).not.toContain('otra'); // choca con la ficha actual
    expect(out.tags.map((t) => t.tag.placeId)).not.toContain('lejos'); // fuera de la vista
    for (const a of out.tags) for (const b of out.tags) if (a !== b) expect(a.box[0] < b.box[2] && a.box[2] > b.box[0] && a.box[1] < b.box[3] && a.box[3] > b.box[1]).toBe(false);
  });

  it('en pantallas angostas con una zona libre mínima la ficha se reduce al título o se omite, y un marcador sin sitio para su rótulo no se dibuja (nunca se pisa el texto)', () => {
    const tiny = { view: { left: 0, top: 100, right: 320, bottom: 134 }, obstacles: [] as Array<[number, number, number, number]>, compact: true };
    const out = layoutPlaces({ ...tiny, boxes: [], at: () => [160, 117], glyphs: [g('San Carlos de prueba muy largo', [-65, -26])], tags: [tag('actual', [-65, -26], true)] });
    for (const t of out.tags) { expect(t.box[1]).toBeGreaterThanOrEqual(100); expect(t.box[3]).toBeLessThanOrEqual(134); }
    for (const m of out.markers) expect(m.label).not.toBeNull();
    const roomy = layoutPlaces({ ...tiny, view: { left: 0, top: 100, right: 390, bottom: 300 }, boxes: [], at: () => [195, 200], glyphs: [], tags: [tag('actual', [-65, -26], true)] });
    expect(roomy.tags[0]!.lines.length).toBe(2); // en compacto el subtítulo se parte en dos líneas
    const desktop = layoutPlaces({ ...base, boxes: [[0, 0, 800, 600]], at, glyphs: [], tags: [tag('actual', [-65.2, -26.1], true)] });
    expect(desktop.tags).toHaveLength(1); // en escritorio la ficha actual siempre se muestra
  });

  it('con posiciones no finitas (mapa sin tamaño) no dibuja nada y no falla', () => {
    const out = layoutPlaces({ ...base, boxes: [], at: () => [NaN, NaN], glyphs: [g('a', [-65, -26])], tags: [tag('actual', [-65, -26], true)] });
    expect(out.markers).toEqual([]);
    expect(out.tags).toEqual([]);
  });

  it('placeTags solo existe dentro de una secuencia y marca los estados anteriores', () => {
    expect(placeTags(catalog, 's02')).toEqual([]);
    expect(placeTags(undefined, 's03')).toEqual([]);
    const t = placeTags(catalog, 'qc-barco-iii');
    expect(t.map((x) => [x.order, x.current, x.past])).toEqual([[1, false, true], [2, false, true], [3, true, false], [4, false, false]]);
    expect(t.map((x) => x.short)).toEqual(['El Barco I', 'El Barco II', 'El Barco III', 'Santiago del Estero']);
  });
});

/* ───────────────────────── 7. Revisión local y publicación (6P) ───────────────────────── */

describe('7B-1 · todo comienza sin aprobar y solo lo aprobado viaja a una compilación pública', () => {
  const review = syntheticReview(defaultPaths(ROOT).data);
  const inv = buildInventory(review);
  const approve = (i: typeof inv, id: string) => {
    const u = i.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])), aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba' };
  };
  const ledgerOf = (ids: string[], i = inv): Ledger => ({ declaracionPublica: 'Compilación de prueba.', aprobaciones: ids.map((id) => approve(i, id)) });
  /** Revisión con la fuente interna R2 sustituida por una fuente pública (solo para la prueba): permite aprobar los lugares de forma sintética. */
  const reviewPublicSource = () => {
    const r = { ...review, places: clone(review.places) } as typeof review;
    for (const [id, source] of Object.entries(r.places.sources) as [string, any][]) {
      if (!source.url) r.places.sources[id] = { cita: 'Fuente sintética de prueba', url: `https://example.org/synthetic/${id}`, licencia: 'CC BY 4.0' };
    }
    return r;
  };

  it('el registro real de aprobaciones no se tocó (mismo SHA-256 y vacío) y las cuatro unidades de lugar existen sin aprobar', () => {
    const raw = readFileSync(resolve(ROOT, 'content/aprobaciones.json'));
    expect(createHash('sha256').update(raw).digest('hex')).toBe('d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591');
    expect(JSON.parse(raw.toString('utf8')).aprobaciones).toEqual([]);
    const places = inv.units.filter((u) => u.kind === 'place');
    // 7B-2 añadió 13 unidades de lugares indígenas (place:lugar-ind-*), también sin aprobar: el Barco conserva sus cuatro, en el mismo orden
    expect(places.filter((u) => !u.id.startsWith('place:lugar-ind-')).map((u) => u.id)).toEqual(STAGES.map((s) => `place:${s.place}`));
    expect(places.filter((u) => u.id.startsWith('place:lugar-ind-'))).toHaveLength(13);
    expect(inv.units.filter((u) => u.kind !== 'epilogue' && u.kind !== 'symbolcard' && u.id !== 'component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298);
    expect(REQUIRED_SCOPES.place).toEqual(['geografico', 'historico', 'derechos', 'publicacion']);
    const ev = evaluate(inv, { declaracionPublica: '', aprobaciones: [] });
    expect(ev.ok).toBe(false);
    for (const u of places) expect(ev.approved.has(u.id)).toBe(false);
  });

  it('cada lugar depende de su escena, exige reconocer lo disputado y lo pendiente, y no se puede aprobar mientras alguna obra citada carezca de ficha pública; ninguno cita ya la auditoría interna R2', () => {
    for (const st of STAGES) {
      const u = inv.byId.get(`place:${st.place}`)!;
      expect(u.deps).toEqual([`scene:${st.scene}`]);
      expect(u.acks).toContain('pendiente:revision');
      // E15-I: la auditoría interna R2 ya no es fuente de ningún lugar; no queda ninguna cita interna.
      expect(u.problems.join(' ')).not.toMatch(/fuente interna|r2-auditoria/);
    }
    expect(inv.byId.get('place:lugar-barco-iii')!.acks).toContain('estado:en_disputa');
    // E18-H (E16-D1): Fortuny, Christensen y Castiglione ya tienen ficha pública, de modo que el Barco II ya no se rechaza por ese motivo.
    expect(inv.byId.get('place:lugar-barco-ii')!.problems.join(' ')).not.toMatch(/sin documento público/);
    // La regresión se reintroduce de forma sintética (sin enlace para Fortuny): mientras falte la ficha pública, el lugar no se puede aprobar.
    const rSin = { ...review, places: clone(review.places) } as typeof review;
    (rSin.places.sources as any)['fortuny-1966'].url = '';
    const invSin = buildInventory(rSin);
    const evSin = evaluate(invSin, ledgerOf(['component:censos', 'scene:qc-barco-ii', 'place:lugar-barco-ii'], invSin));
    expect(evSin.rejected.map((r) => r.id)).toContain('place:lugar-barco-ii');
    expect(evSin.rejected.find((r) => r.id === 'place:lugar-barco-ii')!.reason).toMatch(/fortuny-1966.*sin documento público|sin documento público.*fortuny-1966/);
    // aprobar la escena no aprueba su lugar
    expect(evaluate(inv, ledgerOf(['component:censos', 'scene:qc-barco-ii'])).approved.has('place:lugar-barco-ii')).toBe(false);
    // sin reconocer lo pendiente tampoco
    const r2 = reviewPublicSource();
    const inv2 = buildInventory(r2);
    const l = ledgerOf(['component:censos', 'scene:qc-barco-ii', 'place:lugar-barco-ii'], inv2);
    l.aprobaciones[2]!.reconoce = [];
    expect(evaluate(inv2, l).rejected.find((r) => r.id === 'place:lugar-barco-ii')!.reason).toMatch(/falta reconocer expresamente: pendiente:revision/);
  });

  it('sin aprobar los lugares, una escena aprobada viaja SIN encuadre regional, sin catálogo y sin rastro de los lugares', async () => {
    const led = ledgerOf(['component:censos', 'scene:qc-barco-ii']);
    const ev = evaluate(inv, led);
    expect(ev.ok).toBe(true);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    expect(out.files.has('localizaciones/catalogo.json')).toBe(false);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.places).toBeUndefined();
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const all = [...out.files.values()].map((b) => b.toString('utf8')).join('\n');
    expect(all).not.toMatch(/lugar-barco|Piedemonte tucumano|Valle Calchaquí|referencia_contemporanea|Plaza Libertad/);
    const mem = memoryFetch(out.files);
    window.history.replaceState(null, '', '#h=qc-barco-ii');
    const { container } = render(<App dataBase="http://test.local/data/" fetchImpl={mem.fn as never} />);
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    expect(mem.calls.some((c) => c.startsWith('localizaciones/'))).toBe(false);
    expect(screen.queryByTestId('story-places')).toBeNull();
    expect(screen.getByTestId('story-map').dataset.frame).toBe('overview');
  });

  it('aprobado por el autor (prueba sintética) viaja solo ese lugar, resuelto y sin notas internas, y la compilación pública encuadra su región', async () => {
    const r2 = reviewPublicSource();
    const inv2 = buildInventory(r2);
    const led = ledgerOf(['component:censos', 'scene:qc-barco-ii', 'scene:qc-barco-iii', 'place:lugar-barco-ii'], inv2);
    const ev = evaluate(inv2, led);
    expect(ev.ok, ev.blockers.join('|')).toBe(true);
    const out = compose(r2, inv2, ev, led, { generatedOn: '2026-10-20' });
    const pub = JSON.parse(out.files.get('localizaciones/catalogo.json')!.toString()) as PlacesPackage & { places: Array<{ approval: { sha256: string } }> };
    expect(pub.status).toBe('compilacion_publica');
    expect(pub.places.map((p) => p.id)).toEqual(['lugar-barco-ii']);
    expect(pub.places[0]!.approval.sha256).toBe(inv2.byId.get('place:lugar-barco-ii')!.sha256);
    expect(pub.places[0]!.pending).toBeUndefined();
    expect(pub.places[0]!.editorialState).toBe('aprobada');
    expect(validatePlaces(pub, 'public')).toEqual([]);
    expect(Object.keys(pub.sources).sort()).toEqual([...new Set(pub.places[0]!.hypotheses.concat(pub.places[0]!.references as never).flatMap((h) => h.sources.map((s) => s.ref)))].sort());
    expect(JSON.stringify(pub)).not.toMatch(/en_revision_local|sin_revisar|lugar-barco-i"|lugar-barco-iii|Piedemonte|Entorno del río Dulce/);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.places).toBe('localizaciones/catalogo.json');
    expect(scanLeaks(out.files, inv2, ev, r2)).toEqual([]);
    const mem = memoryFetch(out.files);
    window.history.replaceState(null, '', '#h=qc-barco-ii');
    const { container } = render(<App dataBase="http://test.local/data/" fetchImpl={mem.fn as never} />);
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
    await waitFor(() => expect(screen.getByTestId('region-tag-lugar-barco-ii')).toBeInTheDocument());
    expect(screen.getByTestId('story-map').dataset.frame).toBe('focus');
    expect(screen.queryByTestId('build-status')).toBeNull();
    // la escena vecina, aprobada pero sin lugar aprobado, queda en la vista general y no revela al otro lugar
    window.history.replaceState(null, '', '#h=qc-barco-iii');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 'qc-barco-iii'));
    await waitFor(() => expect(screen.queryByTestId('region-tag-lugar-barco-iii')).toBeNull());
    expect(document.body.textContent).not.toMatch(/Piedemonte tucumano|Entorno del río Dulce|Auditoría geohistórica/);
  });

  it('un lugar aprobado sobre una versión anterior, o cuya escena no está aprobada, no entra; y la segunda barrera rechaza restos de revisión', () => {
    const r2 = reviewPublicSource();
    const inv2 = buildInventory(r2);
    const stale = ledgerOf(['component:censos', 'scene:qc-barco-ii', 'place:lugar-barco-ii'], inv2);
    stale.aprobaciones[2]!.sha256 = '0'.repeat(64);
    expect(evaluate(inv2, stale).rejected.map((r) => r.id)).toContain('place:lugar-barco-ii');
    const noScene = evaluate(inv2, ledgerOf(['component:censos', 'scene:s02', 'place:lugar-barco-ii'], inv2));
    expect(noScene.dropped.map((d) => d.id)).toContain('place:lugar-barco-ii');
    const d = loadRealData();
    const issues = validatePublicBundle({ ...d, manifest: { ...d.manifest, build: 'public' }, places: catalog });
    expect(issues.filter((i) => i.code === 'pub-places').length).toBeGreaterThan(3);
  });

  it('un catálogo en revisión inválido no pasa la verificación de integridad de la vista local', async () => {
    const m = readJSON<{ files: Record<string, unknown> }>('manifest.json');
    const badPkg = clone(catalog);
    badPkg.places[0]!.hypotheses[0]!.sources = [];
    await expect(loadAtlasData(BASE, diskFetch({ 'localizaciones/catalogo.json': badPkg }) as never)).rejects.toMatchObject({ kind: 'integrity' });
    expect(m.files.places).toBe('localizaciones/catalogo.json');
  });

  it('los archivos de datos y el generador: catálogo en el manifiesto, `lugares:check` coherente y sin otras rutas', () => {
    expect(existsSync(resolve(DATA_DIR, 'localizaciones/catalogo.json'))).toBe(true);
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['lugares:check']).toMatch(/build-places\.mjs --check/);
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['@fontsource/cormorant-garamond', 'd3-geo', 'd3-selection', 'd3-zoom', 'react', 'react-dom']);
  });
});

/* ───────────────────────── 8. Regresiones ───────────────────────── */

describe('7B-1 · regresiones: Malvinas, Campeones, controles y cortes censales', () => {
  it('Malvinas conserva su resaltado, su rótulo y no recibe fichas de región', async () => {
    const { container } = renderApp('#h=malvinas-03');
    await waitReady(container);
    expect(screen.getByTestId('story-malvinas')).toBeInTheDocument();
    expect(container.querySelector('.sx-malvinas-label')!.textContent).toBe('Islas Malvinas');
    expect(screen.queryByTestId('story-places')).toBeNull();
    expect(screen.queryByTestId('open-place')).toBeNull();
  });

  it('Campeones sigue siendo independiente: se enciende sobre una escena del Barco sin tocar el encuadre ni las fichas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    const k = zoomOf();
    await user.click(screen.getByTestId('champions-toggle'));
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    // 7T-E: Campeones es autónoma: lleva la cámara a Argentina completa y retira la ficha de región de la escena; al apagarla se restituye el encuadre
    expect(screen.queryByTestId('region-tag-lugar-barco-iii')).toBeNull();
    expect(container.querySelector('[data-base="tierra"]')).not.toBeNull();
    await user.click(screen.getByTestId('champions-toggle'));
    await waitFor(() => expect(zoomOf()).toBe(k));
    expect(screen.getByTestId('region-tag-lugar-barco-iii')).toBeInTheDocument();
  });

  it('los límites actuales siguen apagados por defecto en las escenas del Barco y son independientes de las fichas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-barco-ii');
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    await user.click(screen.getByTestId('toggle-limites'));
    await waitFor(() => expect(screen.getByTestId('story-provinces')).toBeInTheDocument());
    expect(screen.getByTestId('region-tag-lugar-barco-ii')).toBeInTheDocument();
    expect(container.querySelector('.sx-base .sx-prov')).toBeNull();
  });

  it('los demás hilos con cámara (Aónikenk, Córdoba, el Virreinato) conservan su encuadre: el catálogo no toca otras escenas', () => {
    const a = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, catalog);
    const b = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources);
    for (const id of ['qc-san-julian', 'qc-cordoba', 's05', 'qc-peru', 'malvinas-03', 's01']) expect(a.find((s) => s.id === id)!.frame).toEqual(b.find((s) => s.id === id)!.frame);
  });
});

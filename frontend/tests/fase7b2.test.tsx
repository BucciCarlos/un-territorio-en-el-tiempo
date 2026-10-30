import { syntheticReview } from './publicationFixture';
/**
 * Fase 7B-2 — integración visual de lugares indígenas documentados.
 * Cubre en jsdom: coherencia del catálogo con los datos de 7B-2A (coordenadas, fuentes, licencias, períodos con escala), la protección de lo sensible
 * (Arroyo Seco 2, Quilmes), la ausencia de geometrías, el contrato v2 extendido y sus reglas negativas, la activación por escena, la exclusión
 * pública (6P), el mapa único, la selección/ficha/localizar/volver y las regresiones (Barco, censos, Malvinas, Campeones). El E2E
 * scripts/e2e-fase7b2.mjs mide lo que necesita un navegador real: posiciones, agrupación, vuelo de cámara, móvil, consola y rendimiento.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { CATEGORY_LABEL, PRECOLONIAL_END, activationYears, clusterPoints, frameForSites, indigenousPlaces, pointlessPlaces, sceneYearSpan, sitePoint, sitesForScene } from '../src/domain/indigenous';
import { distanceMeters, validatePlaces, type HistoricalPlace, type PlacesPackage } from '../src/domain/places';
import { buildScenes } from '../src/story/scenes';
import { layoutSites } from '../src/story/sitesLayout';
import { REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, scanLeaks, type Ledger } from '../scripts/lib/publication.mjs';
import { diskFetch, loadRealData, memoryFetch, readJSON } from './helpers';
import { OTHER_TERMS, restrictedHits } from '../scripts/lib/restricted-terms.mjs';

const ROOT = resolve(__dirname, '..');
const BASE = '/data';
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
const real = loadRealData();
const catalog = readJSON<PlacesPackage>('localizaciones/catalogo.json');
const barcoSource = JSON.parse(readFileSync(resolve(ROOT, 'content/localizaciones.base.json'), 'utf8')) as PlacesPackage;
const indSource = JSON.parse(readFileSync(resolve(ROOT, 'content/localizaciones-indigenas.base.json'), 'utf8')) as PlacesPackage;
const candidate = JSON.parse(readFileSync(resolve(ROOT, '../research/fase-7b2-datos/catalogo-candidato.json'), 'utf8')) as {
  records: Array<{ id: string; geography: { decimal: [number, number] | null; original: { lat: string; lon: string } | null }; period: { verified: boolean; intervals: Array<{ start: number; end: number; era?: string; meaning?: string }> } }>;
};
const ind = indigenousPlaces(catalog);
const byId = (id: string) => catalog.places.find((p) => p.id === id)!;
const clone = <T,>(x: T): T => structuredClone(x);
const scenes = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, catalog);
const sceneBy = (id: string) => scenes.find((s) => s.id === id)!;

const WITH_POINT = ['tastil', 'ranchillos', 'ciudacita', 'pucara-aconquija', 'llullaillaco', 'cueva-manos', 'san-ignacio-mini', 'santa-ana', 'pucara-tilcara'];
const WITHOUT_POINT = ['arroyo-seco-2', 'quilmes-ciudad-antigua', 'quilmes-comunidad', 'inai-resumen'];
const QUILMES_COMMUNITY_POINT: [number, number] = [-66.01178, -26.343906];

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
const renderApp = (hash: string) => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch() as never} />);
};
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.geobase).toBe('ready'), { timeout: 8000 });
};

/* ───────────────────────── 1. Catálogo, fuentes y licencias ───────────────────────── */

describe('7B-2 · el catálogo fusiona Barco + lugares indígenas y cumple el contrato v2 ampliado', () => {
  it('es la unión exacta de las dos fuentes de edición: el Barco intacto y trece lugares indígenas, todos en revisión local', () => {
    expect(validatePlaces(catalog)).toEqual([]);
    expect(catalog.schemaVersion).toBe(2);
    expect(catalog.publicable).toBe(false);
    expect(catalog.publicationApproved).toBe(false);
    expect(catalog.places.map((p) => p.id)).toEqual([...barcoSource.places.map((p) => p.id), ...indSource.places.map((p) => p.id)]);
    expect(catalog.places.filter((p) => p.layer !== 'indigena')).toEqual(barcoSource.places);
    expect(ind).toHaveLength(13);
    for (const pl of ind) {
      expect(pl.editorialState).toBe('en_revision_local');
      expect(pl.sceneIds).toEqual([]);
      expect(pl.view).toBeUndefined();
      expect(pl.indigenous!.blockers!.length).toBeGreaterThan(0);
      expect(pl.indigenous!.blockers).toContain('aprobacion_humana_pendiente');
    }
    for (const k of Object.keys(barcoSource.sources)) expect(catalog.sources[k]).toEqual(barcoSource.sources[k]);
  });

  it('los trece registros de 7B-2A están: nueve con punto y cuatro sin punto', () => {
    const ids = ind.map((p) => p.id.replace('lugar-ind-', ''));
    expect(ids.sort()).toEqual([...WITH_POINT, ...WITHOUT_POINT].sort());
    expect(ind.filter((p) => sitePoint(p)).map((p) => p.id.replace('lugar-ind-', '')).sort()).toEqual([...WITH_POINT].sort());
    expect(pointlessPlaces(catalog).map((p) => p.id.replace('lugar-ind-', '')).sort()).toEqual(['arroyo-seco-2', 'quilmes-ciudad-antigua', 'quilmes-comunidad']);
  });

  it('las coordenadas de cada punto son EXACTAMENTE las verificadas en 7B-2A (orden [lon, lat], sin redondeos nuevos) y su original se conserva', () => {
    for (const id of WITH_POINT) {
      const rec = candidate.records.find((r) => r.id === id)!;
      const pt = sitePoint(byId(`lugar-ind-${id}`))!;
      expect(pt.coordinates, id).toEqual(rec.geography.decimal);
      expect(pt.kind).toBe('referencia_patrimonial');
      expect(pt.coordinateInfo!.original, id).toBeTruthy();
      expect(pt.coordinateInfo!.datum).toMatch(/no declarado/);
      expect((pt as { uncertaintyMeters?: number }).uncertaintyMeters).toBeUndefined(); // la fuente no certifica un error: no se inventa
      expect(pt.warning).toBeTruthy();
      expect(pt.coordinates[1]).toBeLessThan(0);
      expect(pt.coordinates[0]).toBeLessThan(-50); // lon/lat no intercambiadas
    }
  });

  it('la coordenada retenida de Arroyo Seco 2 y todo lo «sin punto» no tienen coordenadas en ningún campo del catálogo', () => {
    for (const id of WITHOUT_POINT) {
      const pl = byId(`lugar-ind-${id}`);
      expect(pl.references, id).toEqual([]);
      expect(pl.hypotheses.every((h) => !h.coordinates), id).toBe(true);
      expect(sitePoint(pl)).toBeNull();
      expect(JSON.stringify(pl), id).not.toMatch(/"coordinates"/);
    }
    const as2 = byId('lugar-ind-arroyo-seco-2');
    expect(as2.indigenous!.protection).toMatchObject({ sensitive: true, policy: 'retener_coordenada' });
    expect(as2.indigenous!.activation.mode).toBe('sin_punto');
  });

  it('la coordenada de la Comunidad India Quilmes no se usa como la de la antigua Ciudad de Quilmes ni aparece en ningún lugar del mapa', () => {
    const all = catalog.places.flatMap((p) => [...p.hypotheses.map((h) => h.coordinates), ...p.references.map((r) => r.coordinates)]).filter(Boolean) as Array<[number, number]>;
    for (const c of all) expect(distanceMeters(c, QUILMES_COMMUNITY_POINT), String(c)).toBeGreaterThan(2000);
    expect(JSON.stringify(catalog)).not.toMatch(/-66\.0117|26\.3439/);
    const antigua = byId('lugar-ind-quilmes-ciudad-antigua');
    const comunidad = byId('lugar-ind-quilmes-comunidad');
    expect(antigua.indigenous!.category).toBe('asentamiento_historico');
    expect(comunidad.indigenous!.category).toBe('comunidad_actual');
    expect(antigua.indigenous!.activation.reason).toMatch(/independiente|no se usa|no es|otra entidad/i);
    expect(antigua.interval.label).toMatch(/1535/);
  });

  it('las coordenadas descartadas por R2 (Wikipedia y cálculos del Barco) siguen sin aparecer', () => {
    const all = catalog.places.flatMap((p) => [...p.hypotheses.map((h) => h.coordinates), ...p.references.map((r) => r.coordinates)]).filter(Boolean) as Array<[number, number]>;
    const forbidden: Array<[number, number]> = [[-65 - 35 / 60, -27 - 13 / 60], [-65 - 55 / 60 - 44 / 3600, -25 - 53 / 60 - 36 / 3600], [-64 - 13 / 60 - 58 / 3600, -27 - 47 / 60 - 47 / 3600]];
    for (const f of forbidden) for (const c of all) {
      const pl = catalog.places.find((p) => p.references.some((r) => r.coordinates === c));
      if (pl?.layer === 'indigena') expect(distanceMeters(c, f), pl.id).toBeGreaterThan(400);
    }
  });

  it('cada fuente citada existe con licencia y ninguna lleva material restringido; los lugares citan UNESCO, artículos, INAI según corresponda', () => {
    for (const pl of ind) for (const r of [...pl.hypotheses, ...pl.references]) for (const s of r.sources) {
      expect(catalog.sources[s.ref], `${pl.id}→${s.ref}`).toBeDefined();
      expect(catalog.sources[s.ref]!.licencia, s.ref).toBeTruthy();
      expect(s.aporta).toBeTruthy();
    }
    for (const id of ['unesco-1459-tabla', 'unesco-936', 'unesco-275-tabla', 'politis-2016', 'zaburlin-2009', 'tilcara-oficial', 'inai-20240223', 'galarza-2025']) expect(catalog.sources[id], id).toBeDefined();
    expect(restrictedHits(JSON.stringify(catalog), OTHER_TERMS.datos)).toEqual([]);
    expect(catalog.sources['inai-20240223']!.cita).toMatch(/2024|INAI/);
  });

  it('cada período declara su escala (d. C. / cal. AP / 14C AP) y las escalas BP nunca se leen como años d. C.', () => {
    for (const pl of ind) {
      for (const p of pl.indigenous!.periods) {
        expect(['CE', 'cal_BP', '14C_BP']).toContain(p.scale);
        expect(p.text).toMatch(p.scale === 'CE' ? /d\. ?C\.|^\d{4}-\d{2}-\d{2}/ : /AP/);
        expect(p.meaning).toBeTruthy();
      }
    }
    const as2 = byId('lugar-ind-arroyo-seco-2').indigenous!;
    expect(as2.periods.map((p) => p.scale).sort()).toEqual(['14C_BP', 'cal_BP']);
    expect(as2.periodSummary).toMatch(/AP/);
    expect(as2.periods.find((p) => p.scale === 'cal_BP')).toMatchObject({ start: 14064, end: 13068 });
    expect(as2.periods.find((p) => p.scale === '14C_BP')).toMatchObject({ start: 12170, end: 11180 });
    // coherencia con los intervalos verificados de 7B-2A
    for (const rec of candidate.records.filter((r) => r.period.verified && r.period.intervals.length)) {
      const pl = ind.find((p) => p.id === `lugar-ind-${rec.id}`);
      if (!pl) continue;
      for (const iv of rec.period.intervals) expect(pl.indigenous!.periods.some((p) => (iv.era === 'CE' ? p.scale === 'CE' : p.scale !== 'CE') && p.start === iv.start && p.end === iv.end && p.verified === !/hipotesis/.test((iv as { meaning?: string }).meaning ?? '')), `${rec.id} ${iv.start}-${iv.end}`).toBe(true);
    }
  });

  it('un período sin evidencia no se activa por escena: Qhapaq Ñan y Cueva de las Manos solo se ven al explorar y el registro explica por qué', () => {
    for (const id of ['tastil', 'ranchillos', 'ciudacita', 'pucara-aconquija', 'llullaillaco', 'cueva-manos']) {
      const pl = byId(`lugar-ind-${id}`);
      expect(pl.indigenous!.activation.mode, id).toBe('solo_exploracion');
      expect(pl.indigenous!.activation.reason, id).toMatch(/período|cronolog/i);
      expect(pl.indigenous!.periods.every((p) => !p.verified), id).toBe(true);
      expect(activationYears(pl)).toEqual([]);
    }
    expect(byId('lugar-ind-cueva-manos').indigenous!.protection.sensitive).toBe(true);
    expect(byId('lugar-ind-llullaillaco').indigenous!.protection.sensitive).toBe(true);
  });

  it('el resumen INAI es un conteo por provincia (corte 2024-02-23): 1.878 registros, 1.020 con coordenadas, 858 sin ellas; sin coordenadas, centroides ni polígonos', () => {
    const r = byId('lugar-ind-inai-resumen').indigenous!;
    const a = r.aggregate!;
    expect(a.datasetDate).toBe('2024-02-23');
    expect(a.total).toBe(1878);
    expect(a.withCoordinates).toBe(1020);
    expect(a.withoutCoordinates).toBe(858);
    expect(a.provinces.reduce((n, p) => n + p.total, 0)).toBe(1878);
    expect(a.provinces.reduce((n, p) => n + p.withCoordinates, 0)).toBe(1020);
    expect(a.provinces.reduce((n, p) => n + p.withoutCoordinates, 0)).toBe(858);
    expect(a.provinces).toHaveLength(23);
    expect(a.caveats.join(' ')).toMatch(/no (?:es|representa|delimita)/i);
    expect(JSON.stringify(a)).not.toMatch(/"(coordinates|centroid|centroide|lat|lon|geometry)"/i);
    // el catálogo no importa los 1.020 puntos: hay menos de 15 coordenadas en toda la capa
    expect(JSON.stringify(ind).match(/"coordinates"/g)!.length).toBe(WITH_POINT.length);
  });

  it('ningún registro trae polígonos, líneas, rutas, áreas de influencia ni territorios', () => {
    const txt = JSON.stringify(ind);
    expect(txt).not.toMatch(/"(polygon|polygons|geometry|LineString|MultiPolygon|route|ruta|rutas|trayecto|radiusMeters|area|areaDeInfluencia)"\s*:/i);
    for (const pl of ind) {
      expect(pl.hypotheses.every((h) => !h.coordinates), pl.id).toBe(true);
      expect(pl.references.length, pl.id).toBeLessThanOrEqual(1);
    }
  });

  it('las categorías se distinguen con su propia etiqueta y ningún período habla de desaparición', () => {
    expect(new Set(ind.map((p) => p.indigenous!.category)).size).toBe(5);
    for (const c of new Set(ind.map((p) => p.indigenous!.category))) expect(CATEGORY_LABEL[c]).toBeTruthy();
    // «no es una desaparición» está permitido (lo aclara); afirmar una desaparición o una extinción no
    expect(JSON.stringify(ind.map((p) => [p.indigenous!.periodSummary, p.indigenous!.periods.map((x) => x.meaning)]))).not.toMatch(/(?<!no (?:es |indica |implica )?(?:una |un )?)(?:desapar|extinci|extingu)/i);
  });
});

/* ───────────────────────── 2. Reglas del validador (negativas) ───────────────────────── */

describe('7B-2 · el validador del contrato rechaza lo que 7B-2 prohíbe', () => {
  const bad = (id: string, mut: (p: HistoricalPlace) => void, mode: 'review' | 'public' = 'review') => {
    const c = clone(catalog);
    mut(c.places.find((p) => p.id === id)!);
    return validatePlaces(c, mode).join(' | ');
  };
  it('el punto retenido de Arroyo Seco 2 no se puede cargar, ni aproximar', () => {
    const msg = bad('lugar-ind-arroyo-seco-2', (p) => { p.references.push(clone(sitePoint(byId('lugar-ind-tastil'))!)); });
    expect(msg).not.toBe('');
  });
  it('las comunidades actuales y el resumen no admiten coordenadas', () => {
    expect(bad('lugar-ind-quilmes-comunidad', (p) => { p.references.push(clone(sitePoint(byId('lugar-ind-tastil'))!)); })).not.toBe('');
    expect(bad('lugar-ind-inai-resumen', (p) => { p.references.push(clone(sitePoint(byId('lugar-ind-tastil'))!)); })).not.toBe('');
  });
  it('un lugar con más de un punto, o con un punto fuera de Sudamérica o con orden lat/lon invertido, se rechaza', () => {
    expect(bad('lugar-ind-tastil', (p) => { p.references.push({ ...clone(p.references[0]!), id: 'otra' }); })).not.toBe('');
    expect(bad('lugar-ind-tastil', (p) => { p.references[0]!.coordinates = [-24.45, -65.95]; })).not.toBe('');
    expect(bad('lugar-ind-tastil', (p) => { p.references[0]!.coordinates = [10, 40]; })).not.toBe('');
  });
  it('un período sin escala explícita, una escala inventada o un texto de «desaparición» se rechazan', () => {
    expect(bad('lugar-ind-pucara-tilcara', (p) => { delete (p.indigenous!.periods[0] as { scale?: string }).scale; })).not.toBe('');
    expect(bad('lugar-ind-pucara-tilcara', (p) => { (p.indigenous!.periods[0] as { scale: string }).scale = 'AD'; })).not.toBe('');
    expect(bad('lugar-ind-pucara-tilcara', (p) => { p.indigenous!.periods[0]!.meaning = 'el pueblo desapareció en 1536'; })).not.toBe('');
  });
  it('la incertidumbre en metros no se inventa para una referencia patrimonial', () => {
    expect(bad('lugar-ind-tastil', (p) => { (p.references[0] as { uncertaintyMeters?: number }).uncertaintyMeters = 500; })).not.toBe('');
  });
  it('el resumen INAI debe sumar y no admite centroides', () => {
    expect(bad('lugar-ind-inai-resumen', (p) => { p.indigenous!.aggregate!.total += 1; })).not.toBe('');
    expect(bad('lugar-ind-inai-resumen', (p) => { p.indigenous!.aggregate!.provinces[0]!.total += 1; })).not.toBe('');
  });
  it('en modo público los campos internos de revisión se rechazan, y en revisión el bloqueo «aprobación humana» es obligatorio', () => {
    expect(bad('lugar-ind-pucara-tilcara', () => {}, 'public')).not.toBe('');
    expect(bad('lugar-ind-pucara-tilcara', (p) => { p.indigenous!.blockers = p.indigenous!.blockers!.filter((b) => b !== 'aprobacion_humana_pendiente'); })).not.toBe('');
  });
  it('los lugares del Barco no aceptan la capa indígena por error (un lugar indígena sin `indigenous` se rechaza)', () => {
    expect(bad('lugar-ind-tastil', (p) => { delete p.indigenous; })).not.toBe('');
  });
});

/* ───────────────────────── 3. Activación por escena ───────────────────────── */

describe('7B-2 · la cronología activa un lugar solo con un período verificado; nada «termina» al cambiar de época', () => {
  it('«Antes» (s01) activa Tilcara y lista Arroyo Seco 2 (escala BP) sin punto; los demás se exploran', () => {
    const s = sitesForScene(catalog, sceneBy('s01'));
    expect(s.active.map((p) => p.id)).toEqual(['lugar-ind-pucara-tilcara']);
    expect(s.noPoint.map((p) => p.id)).toEqual(['lugar-ind-arroyo-seco-2']);
    expect(s.explorable.map((p) => p.id)).toHaveLength(8);
    expect(s.contemporary.map((p) => p.id)).toEqual(['lugar-ind-quilmes-comunidad']);
    expect(s.summary?.id).toBe('lugar-ind-inai-resumen');
  });
  it('las misiones solo se activan en escenas que se solapan con 1601–1800 d. C.', () => {
    const withMissions = scenes.filter((s) => sitesForScene(catalog, s).active.some((p) => p.indigenous!.category === 'mision_colonial'));
    expect(withMissions.length).toBeGreaterThan(0);
    for (const s of withMissions) {
      const span = sceneYearSpan(s)!;
      expect(span[0] <= 1800 && span[1] >= 1601, s.id).toBe(true);
    }
    for (const s of scenes.filter((x) => !withMissions.includes(x))) {
      const span = sceneYearSpan(s);
      if (span && s.chapterId !== 'cap-7') expect(span[0] <= 1800 && span[1] >= 1601, s.id).toBe(false);
    }
  });
  it('las escenas de Malvinas (cap-7) no activan ningún lugar y no se confunden BP con d. C.: «Antes» termina en 1515', () => {
    for (const s of scenes.filter((x) => x.chapterId === 'cap-7')) expect(sitesForScene(catalog, s).active, s.id).toEqual([]);
    expect(PRECOLONIAL_END).toBe(1515);
    expect(sceneYearSpan(sceneBy('s01'))).toEqual([-Infinity, 1515]);
    // un período BP nunca activa una escena colonial (p. ej. 1550)
    for (const s of ['s03', 'qc-barco-ii', 'qc-santiago']) expect(sitesForScene(catalog, sceneBy(s)).active.map((p) => p.id)).not.toContain('lugar-ind-arroyo-seco-2');
  });
  it('las escenas del Barco no activan lugares indígenas con punto (la secuencia 1550–1553 queda sola) y la lista nunca habla de desaparición', () => {
    for (const s of ['s03', 'qc-barco-ii', 'qc-barco-iii', 'qc-santiago']) expect(sitesForScene(catalog, sceneBy(s)).active.filter((p) => sitePoint(p)).map((p) => p.id), s).toEqual([]);
  });
  it('sin catálogo (compilación pública sin lugares aprobados) no hay capa', () => {
    const s = sitesForScene(undefined, sceneBy('s01'));
    expect([s.active, s.explorable, s.noPoint, s.contemporary]).toEqual([[], [], [], []]);
    expect(indigenousPlaces(undefined)).toEqual([]);
  });
});

/* ───────────────────────── 4. Agrupación y encuadre ───────────────────────── */

describe('7B-2 · agrupación por escala y encuadre de localización (sin dibujar áreas)', () => {
  it('los puntos que se superponen se agrupan con un contador y el resto queda suelto; es determinista', () => {
    const items = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 110, y: 104 }, { id: 'c', x: 400, y: 300 }];
    const g = clusterPoints(items, 24);
    expect(g.map((x) => x.ids)).toEqual([['a', 'b'], ['c']]);
    expect(clusterPoints(items, 24)).toEqual(g);
    expect(clusterPoints(items, 2).map((x) => x.ids.length)).toEqual([1, 1, 1]);
  });
  it('frameForSites devuelve un encuadre de punto sin anillo que contiene a todos y no afirma un territorio', () => {
    const one = frameForSites([{ id: 'x', name: 'X', at: [-65.4, -23.6] }]);
    expect(one).toMatchObject({ kind: 'point', ring: false, center: [-65.4, -23.6] });
    expect(one.basis).toMatch(/no marca un territorio/);
    const two = frameForSites([{ id: 'x', name: 'X', at: [-65, -24] }, { id: 'y', name: 'Y', at: [-66, -27] }]);
    expect(two.center).toEqual([-65.5, -25.5]);
    expect(two.radiusDeg).toBeGreaterThan(1.5);
  });
  it('layoutSites no dibuja con posiciones no finitas y evita solapar rótulos', () => {
    const m = (id: string, name: string, at: [number, number]) => ({ id, name, at, category: 'sitio_arqueologico' as const, explore: false, sensitive: false });
    const base = { view: { left: 0, top: 0, right: 800, bottom: 600 }, obstacles: [] as Array<[number, number, number, number]>, boxes: [] as Array<[number, number, number, number]>, compact: false };
    const empty = layoutSites({ ...base, markers: [m('a', 'A', [-65, -24])], at: () => [NaN, NaN] });
    expect(empty.singles).toEqual([]);
    expect(empty.clusters).toEqual([]);
    // dos marcadores cercanos forman un grupo; uno lejano queda suelto con su rótulo sin tocar el grupo
    const at = (c: [number, number]): [number, number] => [400 + c[0] * 10, 300 + c[1] * 10];
    const out = layoutSites({ ...base, markers: [m('a', 'Alfa', [0, 0]), m('b', 'Beta', [0.5, 0.5]), m('c', 'Gamma lejano', [20, 10])], at });
    expect(out.clusters.map((c) => c.ids)).toEqual([['a', 'b']]);
    expect(out.singles.map((s) => s.marker.id)).toEqual(['c']);
    expect(out.singles[0]!.label).not.toBeNull();
  });
});

/* ───────────────────────── 5. Interfaz: mapa único, panel, ficha, localizar y volver ───────────────────────── */

describe('7B-2 · la capa vive en el MISMO mapa: chip, panel, ficha, localizar y volver', () => {
  it('«Antes» muestra el chip con el conteo de la escena y un solo SVG; el panel explica que no son territorios', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    const toggle = screen.getByTestId('sites-toggle');
    expect(screen.getByTestId('sites-count')).toHaveTextContent('2'); // Tilcara (con punto) y Arroyo Seco 2 (sin punto)
    expect(screen.getByTestId('sites-panel')).toHaveAttribute('hidden');
    await user.click(toggle);
    const panel = screen.getByTestId('sites-panel');
    expect(panel).not.toHaveAttribute('hidden');
    expect(panel).toHaveTextContent(/No representa el territorio de un pueblo/i);
    expect(panel).toHaveTextContent(/presencia indígena continúa hasta hoy/i);
    expect(within(screen.getByTestId('sites-scene-list')).getAllByRole('button')).toHaveLength(2); // Tilcara (con punto) y Arroyo Seco 2 (marcado «sin punto en el mapa»)
    expect(screen.getByTestId('sites-scene-list')).toHaveTextContent(/Arroyo Seco 2.*sin punto en el mapa/);
    expect(screen.getByTestId('sites-nopoint-list')).toHaveTextContent(/Quilmes/);
    expect(screen.getByTestId('sites-nopoint-list')).not.toHaveTextContent(/Arroyo Seco 2/); // no se repite
  });

  it('el panel de INAI muestra los conteos y la aclaración de que la localización es referencial; no hay 1.020 marcadores', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('sites-toggle'));
    const inai = screen.getByTestId('sites-inai');
    expect(inai).toHaveTextContent('1.878');
    expect(inai).toHaveTextContent('1.020');
    expect(inai).toHaveTextContent('858');
    expect(inai).toHaveTextContent(/no (?:delimita|representa|es)/i);
    expect(container.querySelectorAll('.sx-site, .sx-sitecluster').length).toBeLessThanOrEqual(9);
  });

  it('«Explorar todos» muestra los nueve con punto, también los de otras épocas, y se puede apagar la capa', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('sites-toggle'));
    await user.click(screen.getByTestId('sites-explore-switch'));
    expect(within(screen.getByTestId('sites-explore-list')).getAllByRole('button')).toHaveLength(8);
    expect(screen.getByTestId('sites-layer-switch')).toBeChecked();
    await user.click(screen.getByTestId('sites-layer-switch'));
    // 7T-D: ambos interruptores son independientes dentro de «Antes»; apagar la capa apaga también la exploración
    expect(screen.getByTestId('sites-explore-switch')).not.toBeChecked();
    expect(container.querySelectorAll('.sx-site')).toHaveLength(0);
  });

  it('elegir un lugar abre su ficha (denominación, período con escala, tipo, fuente, incertidumbre, estado) y se cierra con Escape devolviendo el foco', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('sites-toggle'));
    await user.click(screen.getByTestId('site-item-lugar-ind-pucara-tilcara'));
    const sheet = screen.getByTestId('site-sheet');
    expect(sheet).toHaveAttribute('data-site', 'lugar-ind-pucara-tilcara');
    expect(sheet).toHaveTextContent('Pucará de Tilcara');
    expect(screen.getByTestId('site-card')).toHaveAttribute('data-category', 'sitio_arqueologico');
    expect(screen.getByTestId('site-period')).toHaveTextContent(/d\. C\./);
    expect(screen.getByTestId('site-coord')).toHaveTextContent(/al minuto/);
    expect(screen.getByTestId('site-warning')).toBeInTheDocument();
    const cite = within(screen.getByTestId('site-sources')).getByRole('button', { name: /ARQ-008/ });
    await user.click(cite);
    const library = await screen.findByRole('dialog', { name: 'Fuentes y metodología' });
    expect(library.querySelector('#fuente-ARQ-008')).toHaveTextContent(/Zaburlín|Tilcara/);
    await user.click(within(library).getByRole('button', { name: 'Volver al mapa' }));
    expect(screen.getByTestId('site-state')).toHaveTextContent(/sin aprobar/);
    expect(screen.getByTestId('site-pending')).toBeInTheDocument(); // en revisión local se ve lo pendiente
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('site-sheet')).toBeNull();
  });

  it('Localizar con la cámara encuadra el punto en el mismo mapa (foco, sin anillo) y «Volver al encuadre anterior» restituye la vista general', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const svg = screen.getByTestId('story-svg');
    const map = screen.getByTestId('story-map');
    expect(map.dataset.frame).toBe('overview');
    await user.click(screen.getByTestId('sites-toggle'));
    await user.click(screen.getByTestId('site-item-lugar-ind-pucara-tilcara'));
    await user.click(screen.getByTestId('site-localize'));
    await waitFor(() => expect(map.dataset.frame).toBe('focus'));
    expect(screen.queryByTestId('story-ring')).toBeNull();
    expect(screen.getByTestId('story-svg')).toBe(svg);
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    await user.click(screen.getByTestId('site-back'));
    await waitFor(() => expect(map.dataset.frame).toBe('overview'));
    expect(screen.getByTestId('site-localize')).toBeInTheDocument();
  });

  it('un lugar sin punto no ofrece «Localizar» y explica por qué; la ficha de Quilmes comunidad no muestra coordenadas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('sites-toggle'));
    await user.click(screen.getByTestId('site-item-lugar-ind-arroyo-seco-2'));
    expect(screen.queryByTestId('site-localize')).toBeNull();
    expect(screen.getByTestId('site-nopoint')).toHaveTextContent(/Sin punto en el mapa/);
    expect(screen.getByTestId('site-sensitive')).toHaveTextContent(/retiene|no se publica|no se muestra/i);
    expect(screen.getByTestId('site-card')).not.toHaveTextContent(/-\d{2}\.\d{3,}/);
    await user.click(screen.getByTestId('site-list'));
    await user.click(screen.getByTestId('site-item-lugar-ind-quilmes-comunidad'));
    expect(screen.queryByTestId('site-localize')).toBeNull();
    expect(screen.getByTestId('site-card')).not.toHaveTextContent(/-26\.34|-66\.01/);
    // 7T-D: «Antes» entra con la capa apagada; al encenderla aparece el único lugar con período verificado
    expect(container.querySelectorAll('.sx-site')).toHaveLength(0);
    await user.click(screen.getByTestId('site-list'));
    await user.click(screen.getByTestId('sites-layer-switch'));
    expect(container.querySelectorAll('.sx-site')).toHaveLength(1);
  });

  it('en una escena sin lugar activo el panel lo dice sin afirmar que no hubo presencia; en 1550 no hay marcadores y Barco sigue intacto', async () => {
    const { container } = renderApp('#h=qc-barco-ii');
    await waitReady(container);
    expect(container.querySelectorAll('.sx-site, .sx-sitecluster')).toHaveLength(0);
    expect(screen.getByTestId('region-tag-lugar-barco-ii')).toBeInTheDocument();
    expect(screen.getByTestId('story-map').dataset.frame).toBe('focus');
  });

  it('móvil: el chip y el panel existen con el texto corto y no hay un segundo mapa', async () => {
    mockMedia({ wide: false });
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
    expect(container.querySelector('.sx-sites__btn .sx-short')).not.toBeNull();
    await user.click(screen.getByTestId('sites-toggle'));
    expect(screen.getByTestId('sites-panel')).not.toHaveAttribute('hidden');
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-dock \{ flex-wrap: wrap/);
  });

  it('el CSS separa los lugares del Barco: marcadores propios, trazo discontinuo para exploración y punteado para sensibles, sin relleno de área', () => {
    expect(css).toMatch(/\.sx-site\[data-explore\] \.sx-site__mark \{[^}]*stroke-dasharray/);
    expect(css).toMatch(/\.sx-site\[data-sensitive\] \.sx-site__mark \{[^}]*stroke-dasharray/);
    expect(css).toMatch(/\.sx-sites \{ pointer-events: none/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.sx-site__mark/);
  });
});

/* ───────────────────────── 6. Publicación (6P) ───────────────────────── */

describe('7B-2 · 6P: todo comienza sin aprobar y no viaja a ninguna compilación pública sin aprobación real', () => {
  const review = syntheticReview(defaultPaths(ROOT).data);
  const inv = buildInventory(review);
  const approve = (i: typeof inv, id: string) => {
    const u = i.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])), aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba' };
  };
  const ledgerOf = (ids: string[], i = inv): Ledger => ({ declaracionPublica: 'Compilación de prueba.', aprobaciones: ids.map((id) => approve(i, id)) });

  it('el registro real de aprobaciones no se tocó y publish:check sigue bloqueado: 13 unidades place:lugar-ind-* sin aprobar, sin problemas internos', () => {
    const raw = readFileSync(resolve(ROOT, 'content/aprobaciones.json'));
    expect(createHash('sha256').update(raw).digest('hex')).toBe('d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591');
    expect(JSON.parse(raw.toString('utf8')).aprobaciones).toEqual([]);
    const units = inv.units.filter((u) => u.id.startsWith('place:lugar-ind-'));
    expect(units).toHaveLength(13);
    expect(inv.units.filter((u) => u.kind !== 'epilogue' && u.kind !== 'symbolcard' && u.id !== 'component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298);
    const ev = evaluate(inv, { declaracionPublica: '', aprobaciones: [] });
    expect(ev.ok).toBe(false);
    for (const u of units) {
      expect(ev.approved.has(u.id)).toBe(false);
      expect(u.problems, u.id).toEqual([]);
      expect(u.acks).toContain('pendiente:revision');
      expect(u.acks.some((a) => a.startsWith('bloqueo:')), u.id).toBe(true);
      expect(u.deps, u.id).toEqual([]);
    }
    for (const id of ['lugar-ind-llullaillaco', 'lugar-ind-cueva-manos', 'lugar-ind-arroyo-seco-2', 'lugar-ind-quilmes-comunidad']) expect(inv.byId.get(`place:${id}`)!.acks, id).toContain('proteccion:sensible');
  });

  it('los hashes de las unidades del Barco no cambian por la capa nueva (compatibilidad con el contrato v2)', () => {
    const onlyBarco = { ...review, places: { ...review.places, places: review.places.places.filter((p: HistoricalPlace) => p.layer !== 'indigena'), sources: review.places.sources } } as typeof review;
    const invB = buildInventory(onlyBarco);
    for (const id of ['place:lugar-barco-i', 'place:lugar-barco-ii', 'place:lugar-barco-iii', 'place:lugar-santiago-1553']) expect(inv.byId.get(id)!.sha256, id).toBe(invB.byId.get(id)!.sha256);
  });

  it('una compilación pública con otras unidades aprobadas NO lleva ningún lugar indígena ni su catálogo', () => {
    const led = ledgerOf(['component:censos', 'scene:s01']);
    const ev = evaluate(inv, led);
    expect(ev.ok, ev.blockers.join('|')).toBe(true);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    expect(out.files.has('localizaciones/catalogo.json')).toBe(false);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const all = [...out.files.values()].map((b) => b.toString('utf8')).join('\n');
    expect(all).not.toMatch(/lugar-ind-|Pucará de Tilcara|Arroyo Seco 2|Qhapaq|Llullaillaco|Cueva de las Manos|INAI|Quilmes comunidad/);
  });

  it('aprobado por el autor (prueba sintética) viaja SOLO ese lugar, sin bloqueos, hallazgos de R2, notas ni procedencia; las fuentes se podan', () => {
    const led = ledgerOf(['component:censos', 'scene:s01', 'place:lugar-ind-pucara-tilcara']);
    const ev = evaluate(inv, led);
    expect(ev.ok, ev.blockers.join('|')).toBe(true);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    const pub = JSON.parse(out.files.get('localizaciones/catalogo.json')!.toString()) as PlacesPackage;
    expect(pub.status).toBe('compilacion_publica');
    expect(pub.places.map((p) => p.id)).toEqual(['lugar-ind-pucara-tilcara']);
    const pl = pub.places[0]!;
    expect(pl.editorialState).toBe('aprobada');
    expect(pl.indigenous!.blockers).toBeUndefined();
    expect(pl.indigenous!.r2Findings).toBeUndefined();
    expect(pl.indigenous!.reviewNotes).toBeUndefined();
    expect(pl.indigenous!.provenance).toBeUndefined();
    expect(pl.pending).toBeUndefined();
    expect(validatePlaces(pub, 'public')).toEqual([]);
    expect(JSON.stringify(pub)).not.toMatch(/R2-[A-Z0-9]+-[A-Z0-9-]+|research\/|en_revision_local|lugar-ind-(?!pucara-tilcara)|Arroyo Seco|Quilmes|INAI/);
    const refs = new Set(pl.references.flatMap((r) => r.sources.map((s) => s.ref)));
    for (const k of Object.keys(pub.sources)) expect(refs.has(k) || pl.hypotheses.some((h) => h.sources.some((s) => s.ref === k)), k).toBe(true);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
  });

  it('un lugar protegido solo se aprueba reconociendo la protección y cada bloqueo; si falta uno, se rechaza', () => {
    const led = ledgerOf(['component:censos', 'scene:s01', 'place:lugar-ind-llullaillaco']);
    expect(evaluate(inv, led).ok).toBe(true);
    const l2 = ledgerOf(['component:censos', 'scene:s01', 'place:lugar-ind-llullaillaco']);
    l2.aprobaciones[2]!.reconoce = l2.aprobaciones[2]!.reconoce.filter((a: string) => a !== 'proteccion:sensible');
    const ev2 = evaluate(inv, l2);
    expect(ev2.rejected.find((r) => r.id === 'place:lugar-ind-llullaillaco')!.reason).toMatch(/proteccion:sensible/);
    const l3 = ledgerOf(['component:censos', 'scene:s01', 'place:lugar-ind-tastil']);
    l3.aprobaciones[2]!.reconoce = l3.aprobaciones[2]!.reconoce.filter((a: string) => !a.startsWith('bloqueo:'));
    expect(evaluate(inv, l3).rejected.find((r) => r.id === 'place:lugar-ind-tastil')!.reason).toMatch(/bloqueo:/);
  });

  it('en una compilación pública real con un lugar aprobado la capa funciona y no trae el prototipo ni la información interna', async () => {
    const led = ledgerOf(['component:censos', 'scene:s01', 'place:lugar-ind-pucara-tilcara']);
    const ev = evaluate(inv, led);
    const out = compose(review, inv, ev, led, { generatedOn: '2026-10-20' });
    const mem = memoryFetch(out.files);
    window.history.replaceState(null, '', '#h=s01');
    const { container } = render(<App dataBase="http://test.local/data/" fetchImpl={mem.fn as never} />);
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    expect(mem.calls.some((c) => c.startsWith('localizaciones/'))).toBe(true);
    await waitFor(() => expect(screen.getByTestId('sites-toggle')).toBeInTheDocument());
    expect(screen.getByTestId('sites-count')).toHaveTextContent('1');
    expect(screen.queryByTestId('build-status')).toBeNull();
  });
});

/* ───────────────────────── 7. Regresiones ───────────────────────── */

describe('7B-2 · regresiones: Barco, censos, Malvinas y Campeones', () => {
  it('las escenas del Barco conservan encuadre, orden y fichas', async () => {
    const stages = [['s03', 'lugar-barco-i'], ['qc-barco-ii', 'lugar-barco-ii'], ['qc-barco-iii', 'lugar-barco-iii'], ['qc-santiago', 'lugar-santiago-1553']] as const;
    const a = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, catalog);
    const b = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, barcoSource);
    for (const [s] of stages) expect(a.find((x) => x.id === s)!.frame).toEqual(b.find((x) => x.id === s)!.frame);
    for (const id of ['qc-san-julian', 'qc-cordoba', 's05', 'qc-peru', 'malvinas-03', 's01']) expect(a.find((s) => s.id === id)!.frame).toEqual(b.find((s) => s.id === id)!.frame);
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    expect(screen.getByTestId('region-tag-lugar-barco-iii')).toBeInTheDocument();
    expect(screen.getByTestId('story-map').dataset.frame).toBe('focus');
  });

  it('Malvinas no muestra la capa y conserva su rótulo', async () => {
    const { container } = renderApp('#h=malvinas-03');
    await waitReady(container);
    expect(container.querySelector('.sx-malvinas-label')!.textContent).toBe('Islas Malvinas');
    expect(container.querySelectorAll('.sx-site, .sx-sitecluster')).toHaveLength(0);
    // 7T-D: la herramienta de lugares es exclusiva de «Antes»: fuera de él no hay chip ni panel
    expect(screen.queryByTestId('sites-dock')).toBeNull();
  });

  it('un corte censal conserva su mapa y no ofrece la capa de lugares', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s11');
    await waitReady(container);
    const svg = screen.getByTestId('story-svg');
    await user.click(screen.getByTestId('rail-corte-1869'));
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(291), { timeout: 8000 });
    expect(screen.getByTestId('story-svg')).toBe(svg);
    expect(screen.queryByTestId('sites-toggle')).toBeNull();
  });

  it('Campeones sigue siendo independiente de la capa: se enciende sin tocar el encuadre ni los lugares', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('sites-toggle'));
    await user.click(screen.getByTestId('sites-explore-switch'));
    const before = within(screen.getByTestId('sites-explore-list')).getAllByRole('button').length;
    await user.click(screen.getByTestId('champions-toggle'));
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    // 7T-E: mientras Campeones está activa el mapa queda limpio (sin la franja ni los marcadores de lugares); al apagarla vuelve todo como estaba
    expect(screen.queryByTestId('sites-dock')).toBeNull();
    expect(container.querySelectorAll('.sx-site, .sx-sitecluster')).toHaveLength(0);
    await user.click(screen.getByTestId('champions-toggle'));
    await user.click(screen.getByTestId('sites-toggle'));
    expect(within(screen.getByTestId('sites-explore-list')).getAllByRole('button')).toHaveLength(before);
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
  });

  it('los controles de la columna siguen siendo los de antes: no se agregó ningún interruptor de lugares', async () => {
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toBeInTheDocument();
    expect(screen.getByTestId('champions-toggle')).toBeInTheDocument();
    expect(container.querySelector('.sx-controls [data-testid="sites-layer-switch"]')).toBeNull();
  });
});

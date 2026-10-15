import { describe, expect, it } from 'vitest';
import type { HistoricalDate, LicenseInfo } from '../src/domain/types';
import type { GeometryRecord, LayerDefinition, TemporalCatalog, TemporalDate, TemporalEvent, TemporalInterval, TimelineEntry } from '../src/temporal/model';
import { adaptCensuses, adaptEvent, adaptHistoricalDate, adaptScene, orderTimeline, pendingPublication } from '../src/temporal/adapters';
import { dateFromParts, parseDate, relationToInterval, unknownDate, unknownInterval, validDate, validInterval } from '../src/temporal/time';
import { initialTemporalState, temporalReducer } from '../src/temporal/state';
import { planLayers, type LayerQuery } from '../src/temporal/layers';
import { validateTemporalCatalog } from '../src/temporal/validate';
import { buildScenes } from '../src/story/scenes';
import { starsLit } from '../src/story/champions';
import { loadRealData } from './helpers';

const real = loadRealData();
const scenes = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources);
const censuses = adaptCensuses(real);
const interval = (start: string, end: string): TemporalInterval => ({ start: parseDate(start), end: parseDate(end), openStart: false, openEnd: false, basis: 'Fixture sintético de contrato, no dato publicable' });
const license: LicenseInfo = { name: 'Fixture sin recurso real', status: 'pending' };
const precision = { kind: 'unknown' as const, datum: null, errorMeters: null, note: 'Sin localización; fixture de contrato' };
const provenance = { evidence: [{ sourceId: 'test:source', locator: 'fixture', supports: 'Validación del contrato' }], license, publication: pendingPublication() };
function noGeometryCatalog(): TemporalCatalog {
  // Cuatro asientos SIN coordenadas. No importa ni publica la investigación 6R.
  const ids = ['test:seat-1', 'test:seat-2', 'test:seat-3', 'test:seat-4'];
  const entities = ids.map((id, i) => ({ ...provenance, id, title: 'Asiento de prueba ' + i, kind: 'settlement' as const,
    summary: 'Estado temporal sin ubicación', limitations: ['Fixture sin coordenadas'], continuityGroup: 'test:continuity', time: { eventDate: dateFromParts(1550 + i) }, precision,
    representation: { kind: 'none' as const, reason: 'Sin emplazamiento documentado', documentSourceIds: ['test:source'] } }));
  const events: TemporalEvent[] = ids.slice(1).map((id, i) => ({ ...provenance, id: 'test:event-' + i, title: 'Traslado sin ruta',
    kind: 'event', summary: 'Relación documentada en fixture', limitations: ['Sin ruta'], eventType: 'relocation', entityIds: [ids[i]!, id], thread: 'main', time: { eventDate: dateFromParts(1551 + i) }, precision,
    representation: { kind: 'none', reason: 'Itinerario desconocido', documentSourceIds: ['test:source'] } }));
  return { sources: [{ id: 'test:source', title: 'Fixture sintético', url: null, license, documentDate: unknownDate('Sin fecha') }],
    entities, events, geometries: [], layers: [], relations: events.map((e, i) => ({ ...provenance, id: 'test:relation-' + i,
      fromIds: [ids[i]!], toIds: [ids[i + 1]!], eventId: e.id, time: e.time, description: 'Traslado de prueba sin itinerario', sourceRelationType: 'traslado', originContinuity: 'unknown', relationType: 'relocation', spatialOperation: 'none' })) };
}
function withGeometry(kind: LayerDefinition['kind'] = 'nominal-jurisdiction'): TemporalCatalog {
  const c = noGeometryCatalog();
  const geometry: GeometryRecord = { ...provenance, id: 'test:geometry', resource: { href: 'test/not-loaded.geojson', format: 'geojson' },
    shape: 'polygon', role: kind, quality: kind === 'current-reference' ? 'current-reference' : 'verified',
    validity: interval('1550-01-01', '1553-12-31'), precision, interpretation: 'Recurso sintético nunca cargado' };
  c.geometries.push(geometry);
  c.layers.push({ ...provenance, id: 'test:layer', kind: 'nominal-jurisdiction', title: 'Fixture de capa',
    time: {}, precision, interpretation: { represents: 'Relación nominal', doesNotRepresent: 'Control efectivo' },
    geometryIds: [geometry.id], recordIds: [c.entities[0]!.id], defaultEnabled: false });
  if (kind === 'current-reference') c.layers[0] = { ...c.layers[0]!, kind: 'current-reference' };
  return c;
}
const selection = (date = '1551-01-01'): TimelineEntry => ({ id: 'test:entry', kind: 'event', eventId: 'test:event-0',
  thread: 'main', title: 'Prueba', anchor: parseDate(date), time: { eventDate: parseDate(date) }, publication: pendingPublication() });
const query = (entry = selection()): LayerQuery => ({ selection: entry, enabledLayerIds: ['test:layer'], currentReferenceEnabled: false, buildMode: 'review', revision: 4 });

describe('Fechas e intervalos independientes', () => {
  it.each(['1814-09-10', '1869', '1782-01', '-500'])('conserva precisión de %s', (value) => {
    const d = parseDate(value); expect(validDate(d)).toBe(true); expect(d.label).toBe(value);
  });
  it.each(['1814-02-29', '1900-02-29', '1814-13', '1814-00-10', '0000', '1814-09-31', '1550–1553', 'antes de 1500'])('rechaza fecha inválida o no estructurada %s', (value) => expect(() => parseDate(value)).toThrow());
  it('no convierte un año en un 1 de enero documentado', () => {
    const d = parseDate('1553'); expect(d.precision).toBe('year'); expect(d.earliest?.day).toBe(1); expect(d.latest?.month).toBe(12);
    expect(relationToInterval(parseDate('1553-07-25'), interval('1553', '1553'))).toBe('possible');
    expect(relationToInterval(parseDate('1553'), interval('1553-01-01', '1553-12-31'))).toBe('within');
  });
  it('respeta los bordes diarios de una norma y no rellena la fecha efectiva', () => {
    const time = { legalDate: parseDate('1814-09-10'), effectiveDate: unknownDate('Aplicación pendiente') };
    const i = { ...interval('1814-09-10', '1814-12-31') };
    expect(relationToInterval(parseDate('1814-09-09'), i)).toBe('outside');
    expect(relationToInterval(time.legalDate, i)).toBe('within'); expect(time.effectiveDate.earliest).toBeNull();
  });
  it('distingue fin desconocido y fin explícitamente abierto', () => {
    const i = unknownInterval('No se conoce vigencia'); i.start = parseDate('1550');
    expect(relationToInterval(parseDate('1600'), i)).toBe('unknown');
    i.openEnd = true; expect(relationToInterval(parseDate('1600'), i)).toBe('within');
  });
  it('rechaza intervalos invertidos, días sin mes y precisión falsa', () => {
    expect(validInterval(interval('1553', '1550'))).toBe(false);
    expect(() => dateFromParts(1550, undefined, 2)).toThrow();
    expect(validDate({ ...parseDate('1550'), precision: 'day' })).toBe(false);
  });
  it('acepta bisiesto documentado y rango explícito de incertidumbre', () => {
    expect(validDate(parseDate('2000-02-29'))).toBe(true);
    expect(validDate(parseDate('-1-02-29'))).toBe(true); // 1 a. C. = año astronómico 0
    expect(() => parseDate('-4-02-29')).toThrow();
    const range: TemporalDate = { label: '1552 o 1553', precision: 'range', earliest: parseDate('1552').earliest, latest: parseDate('1553').latest };
    expect(validDate(range)).toBe(true);
    expect(relationToInterval(range, interval('1553-01-01', '1553-12-31'))).toBe('possible');
  });
});

describe('Adaptadores del paquete existente', () => {
  it('adapta 10 cortes sin inferir vigencia política y conserva fuentes, archivos y advertencias', () => {
    expect(censuses.entries).toHaveLength(10); expect(validateTemporalCatalog(censuses.catalog)).toEqual([]);
    for (const cut of real.census!.cortes) {
      const entry = censuses.entries.find((e) => e.kind === 'census' && e.referenceYear === cut.year)!;
      const layer = censuses.catalog.layers.find((l) => l.id === cut.layerId)!;
      const g = censuses.catalog.geometries.find((x) => layer.geometryIds.includes(x.id))!;
      expect(entry.time.censusReference?.precision).toBe('year'); expect(entry.time.geometryValidity).toBeUndefined();
      expect(g.validity).toBeNull(); expect(g.resource.href).toBe(real.layers.find((l) => l.id === cut.layerId)!.geometry!.href);
      expect(layer.license).toEqual(real.layers.find((l) => l.id === cut.layerId)!.license);
      expect(censuses.warningsByLayer[cut.layerId]).toEqual(cut.advertencias);
    }
  });
  it('el adaptador no modifica datos, texto, aprobación ni referencia espacial del paquete real', () => {
    const before = JSON.stringify(real); adaptCensuses(real); scenes.map((s) => adaptScene(s));
    expect(JSON.stringify(real)).toBe(before);
  });
  it('conserva las 54 escenas y sus exclusiones sin geocodificar sus títulos', () => {
    const entries = scenes.map((s) => adaptScene(s)); expect(entries).toHaveLength(54);
    expect(entries.every((e) => e.anchor.precision === 'unknown' && !e.publication.publicable)).toBe(true);
    expect(entries.find((e) => e.id === 'scene:s13')!.publication.status).toBe('excluded');
    expect(entries.filter((e) => e.kind === 'scene' && e.thread === 'malvinas')).toHaveLength(13); // 3 maestras + 10 pasos hijos
    const entry = adaptScene(scenes[1]!, interval('1550', '1580'));
    expect(entry.time.sceneInterval?.start.label).toBe('1550'); expect(entry.time.eventDate).toBeUndefined();
    expect(entry.kind === 'scene' && entry.frame).toEqual(scenes[1]!.frame);
  });
  it('conserva fechas textuales inciertas y las capas culturales opcionales', () => {
    const records = Object.values(real.narrativeEvents!.events);
    for (const record of records) expect(adaptEvent(record).publication.publicable).toBe(false);
    const titles = real.narrativeEvents!.cultural.eventos.map((e) => adaptEvent(e, 'cultural'));
    expect(titles).toHaveLength(3); expect(titles.every((e) => e.kind === 'cultural' && e.optional)).toBe(true);
    const uncertain = { ...records[0]!, date: 'antes de 1550; en discusión' };
    expect(adaptEvent(uncertain).anchor).toEqual(unknownDate(uncertain.date));
  });
  it('no interpreta circa, década, siglo o año desconocido como fecha exacta', () => {
    for (const precision of ['circa', 'decade', 'century', 'unknown'] as const) {
      const date: HistoricalDate = { year: 1500, precision, label: 'Fecha con reservas' };
      expect(adaptHistoricalDate(date).precision).toBe('unknown');
    }
    expect(adaptHistoricalDate({ year: -500, precision: 'year', label: '500 a. C.' }).earliest?.year).toBe(-500);
  });
  it('una sola secuencia mezcla escena, acontecimiento y censo sin cambiar sus clases', () => {
    const historic = adaptScene(scenes[1]!, interval('1550', '1580'));
    const event = selection('1816-07-09');
    const ordered = orderTimeline([censuses.entries[0]!, event, historic]);
    expect(ordered.map((e) => e.kind)).toEqual(['scene', 'event', 'census']);
    expect(ordered[2]!.time.censusReference?.label).toBe('1869');
  });
});

describe('Catálogo sin geometrías y relaciones sin rutas', () => {
  it('representa cuatro asientos, tres traslados y sus documentos sin puntos ni polígonos', () => {
    const c = noGeometryCatalog(); expect(validateTemporalCatalog(c)).toEqual([]);
    expect(c.entities).toHaveLength(4); expect(c.relations).toHaveLength(3); expect(c.geometries).toEqual([]);
    expect(JSON.stringify(c)).not.toMatch(/coordinates|latitud|longitud/);
  });
  it('preserva relaciones sin acontecimiento identificado y ciclos de continuidad institucional', () => {
    const c = noGeometryCatalog(); c.relations[0]!.eventId = null;
    c.relations[1]!.toIds = [...c.relations[0]!.fromIds];
    c.relations[0]!.originContinuity = 'continues';
    c.entities[0]!.time.entityInterval = unknownInterval('Etapa, no extinción');
    expect(validateTemporalCatalog(c)).toEqual([]);
  });
  it.each(['source', 'entity', 'event', 'geometry', 'publication', 'operation', 'duplicate', 'date', 'precision'])('detecta corrupción contractual: %s', (mutation) => {
    const c = noGeometryCatalog();
    if (mutation === 'source') c.events[0]!.evidence = [{ sourceId: 'missing', locator: 'x', supports: 'y' }];
    if (mutation === 'entity') c.relations[0]!.toIds = ['missing'];
    if (mutation === 'event') c.relations[0]!.eventId = 'missing';
    if (mutation === 'geometry') c.entities[0]!.representation = { kind: 'historical-point', geometryId: 'missing' };
    if (mutation === 'publication') Object.assign(c.events[0]!, { publication: { ...pendingPublication(), publicable: true, status: 'approved' } });
    if (mutation === 'operation') Object.assign(c.relations[0]!, { spatialOperation: 'interpolate' });
    if (mutation === 'duplicate') c.entities[1]!.id = c.entities[0]!.id;
    if (mutation === 'date') c.events[0]!.time.geometryValidity = interval('1553', '1550');
    if (mutation === 'precision') c.events[0]!.precision = { ...precision, errorMeters: -1 };
    expect(validateTemporalCatalog(c).length).toBeGreaterThan(0);
  });
});

describe('Plan de capas sin sustituciones históricas', () => {
  it('selecciona únicamente el corte censal elegido y nunca lo ofrece en una escena colonial', () => {
    const q = query(censuses.entries[0]!);
    const plan = planLayers(censuses.catalog, q); expect(plan).toHaveLength(1);
    expect(plan[0]!.geometries[0]!.role).toBe('census-divisions');
    expect(plan[0]!.warnings.join(' ')).toMatch(/no es frontera política/);
    expect(planLayers(censuses.catalog, query())).toEqual([]);
  });
  it('rechaza usar divisiones censales como frontera histórica', () => {
    const c = adaptCensuses(real).catalog;
    c.layers[0] = { ...c.layers[0]!, kind: 'historical-boundary' };
    expect(validateTemporalCatalog(c).join(' ')).toMatch(/incompatible|Frontera/);
    expect(() => planLayers(c, query())).toThrow();
  });
  it('no dibuja geometría fuera de su vigencia ni en incertidumbre temporal', () => {
    const c = withGeometry(); expect(validateTemporalCatalog(c)).toEqual([]);
    expect(planLayers(c, query())[0]!.mode).toBe('geometry');
    expect(planLayers(c, query(selection('1600')))[0]!.mode).toBe('narrative-only');
    c.geometries[0]!.validity = interval('1551', '1553');
    expect(planLayers(c, query())[0]!.geometries).toEqual([]);
    c.geometries[0]!.validity = unknownInterval('Período desconocido');
    expect(planLayers(c, query())[0]!.geometries).toEqual([]);
  });
  it('una fecha jurídica o un intervalo de escena no reemplaza una vigencia geométrica desconocida', () => {
    const c = withGeometry(); c.geometries[0]!.validity = unknownInterval('Sin vigencia');
    c.layers[0]!.time = { legalDate: parseDate('1551-01-01'), sceneInterval: interval('1550', '1553') };
    expect(planLayers(c, query())[0]!.mode).toBe('narrative-only');
  });
  it('una región contextual conserva su advertencia y nunca se convierte en frontera', () => {
    const c = withGeometry(); Object.assign(c.geometries[0]!, { role: 'contextual-region', quality: 'contextual' });
    c.entities[0]!.representation = { kind: 'contextual-region', geometryId: c.geometries[0]!.id };
    expect(validateTemporalCatalog(c)).toEqual([]);
    expect(planLayers(c, query())[0]!.warnings.join(' ')).toMatch(/aproximada/);
    c.layers[0] = { ...c.layers[0]!, kind: 'historical-boundary' };
    expect(validateTemporalCatalog(c).length).toBeGreaterThan(0);
  });
  it('un punto candidato con datum pendiente no adquiere aprobación por existir', () => {
    const c = withGeometry(); Object.assign(c.geometries[0]!, { shape: 'point', quality: 'candidate', role: 'settlements' });
    c.layers[0] = { ...c.layers[0]!, kind: 'settlements' };
    expect(planLayers(c, query())[0]!.mode).toBe('narrative-only');
    c.entities[0]!.representation = { kind: 'historical-point', geometryId: c.geometries[0]!.id };
    expect(validateTemporalCatalog(c).join(' ')).toMatch(/Punto histórico sin verificar/);
  });
  it('límites actuales sólo se planifican tras elección explícita e independiente', () => {
    const c = withGeometry('current-reference'); const q = query();
    expect(planLayers(c, q)).toEqual([]);
    const plan = planLayers(c, { ...q, enabledLayerIds: [], currentReferenceEnabled: true });
    expect(plan[0]!.layer.kind).toBe('current-reference'); expect(plan[0]!.revision).toBe(q.revision);
  });
  it('ningún proveedor 6Q-A autoriza salida pública ni contenido excluido', () => {
    const c = withGeometry(); expect(planLayers(c, { ...query(), buildMode: 'public' })).toEqual([]);
    c.layers[0]!.publication = { ...pendingPublication(), status: 'excluded' };
    expect(planLayers(c, query())).toEqual([]);
  });
  it('sin geometría conserva la ficha y declara la ausencia en lugar de interpolar', () => {
    const c = withGeometry(); c.layers[0]!.geometryIds = []; c.geometries = [];
    const plan = planLayers(c, query()); expect(plan[0]!.mode).toBe('narrative-only');
    expect(plan[0]!.layer.recordIds).toContain('test:seat-1'); expect(plan[0]!.warnings[0]).toMatch(/Sin geometría/);
  });
});

describe('Estado persistente para el visor único', () => {
  it('inicia límites y cultura apagados', () => {
    const s = initialTemporalState(); expect(s.currentReferenceEnabled).toBe(false); expect(s.champions.enabled).toBe(false);
  });
  it('escena → censo → escena preserva cámara, elección de límites y lectura cultural', () => {
    let s = initialTemporalState();
    s = temporalReducer(s, { type: 'camera', transform: { x: 80, y: -20, k: 4 }, mode: 'free' });
    s = temporalReducer(s, { type: 'current-reference', enabled: true });
    s = temporalReducer(s, { type: 'champions', enabled: true });
    s = temporalReducer(s, { type: 'champion-reading', index: 1 });
    const camera = s.camera;
    const scene = adaptScene(scenes[1]!);
    s = temporalReducer(s, { type: 'select', entry: scene });
    s = temporalReducer(s, { type: 'select', entry: censuses.entries[0]! });
    s = temporalReducer(s, { type: 'unit', id: '1869-unit' });
    s = temporalReducer(s, { type: 'select', entry: censuses.entries[1]! }); expect(s.selectedUnitId).toBeNull();
    s = temporalReducer(s, { type: 'select', entry: scene });
    expect(s.camera).toBe(camera); expect(s.currentReferenceEnabled).toBe(true); expect(s.lastSceneId).toBe(scenes[1]!.id);
    expect(starsLit(s.champions.readingIndex, 3)).toBe(2); expect(s.revision).toBe(4);
  });
  it('exclusiones y cultura apagada no cambian la selección; las estrellas no alteran la cámara', () => {
    let s = initialTemporalState(); const camera = s.camera;
    expect(temporalReducer(s, { type: 'select', entry: adaptScene(scenes.find((x) => x.excluded)!) })).toBe(s);
    const cultural = adaptEvent(real.narrativeEvents!.cultural.eventos[0]!, 'cultural');
    expect(temporalReducer(s, { type: 'select', entry: cultural })).toBe(s);
    s = temporalReducer(s, { type: 'champions', enabled: true });
    s = temporalReducer(s, { type: 'select', entry: cultural }); expect(s.camera).toBe(camera);
  });
  it('rechaza cámara no finita e índices culturales inválidos', () => {
    const s = initialTemporalState();
    expect(() => temporalReducer(s, { type: 'camera', transform: { x: 0, y: 0, k: NaN }, mode: 'free' })).toThrow();
    expect(() => temporalReducer(s, { type: 'champion-reading', index: -2 })).toThrow();
  });
});

/** Adaptadores de lectura. No cambian paquetes, aprobaciones ni geometrías. */
import type { AtlasData, HistoricalDate } from '../domain/types';
import type { EventRecord } from '../domain/narrativeEvents';
import type { Scene } from '../story/scenes';
import type { GeographicPrecision, PublicationState, TemporalCatalog, TemporalDate, TimelineEntry } from './model';
import { dateFromParts, parseDate, unknownDate, unknownInterval, validInterval } from './time';
import type { EpiloguePackage } from '../domain/epilogue';

export const pendingPublication = (legacyUnitIds: string[] = []): PublicationState => ({
  status: 'pending', publicable: false, legacyUnitIds,
  reason: 'Adaptación 6Q-A para revisión. La decisión humana sigue en el control 6P.',
});
export function adaptHistoricalDate(date: HistoricalDate): TemporalDate {
  if (date.year === null || !['exact', 'year'].includes(date.precision)) return unknownDate(date.label);
  return dateFromParts(date.year, date.precision === 'exact' ? date.month : undefined,
    date.precision === 'exact' ? date.day : undefined, date.label);
}
export function adaptEventDate(value: string): TemporalDate {
  // Las fechas narrativas contienen «antes», rangos y reservas: conservarlas sin fingir una precisión.
  return /^-?\d{1,4}(?:-\d{2}(?:-\d{2})?)?$/.test(value) ? parseDate(value) : unknownDate(value);
}
export function adaptScene(scene: Scene, interval = unknownInterval(scene.dateLine)): TimelineEntry {
  if (!validInterval(interval)) throw new Error('Intervalo de escena inválido');
  return {
    id: 'scene:' + scene.id, kind: 'scene', sceneId: scene.id, title: scene.title,
    time: { sceneInterval: interval }, anchor: interval.start, frame: scene.frame,
    thread: scene.chapterId === 'cap-7' ? 'malvinas' : 'main',
    publication: { ...pendingPublication(['scene:' + scene.id]), status: scene.excluded ? 'excluded' : 'pending' },
  };
}
export function adaptEvent(record: EventRecord, thread: 'main' | 'malvinas' | 'cultural' = 'main'): TimelineEntry {
  const anchor = adaptEventDate(record.date);
  const common = { id: 'event:' + record.key, title: record.title, anchor, time: { eventDate: anchor },
    publication: { ...pendingPublication([(thread === 'cultural' ? 'cultural:' : 'event:') + record.key]),
      status: record.retained || record.state === 'retenido' ? 'excluded' as const : 'pending' as const } };
  return thread === 'cultural' ? { ...common, kind: 'cultural', eventId: record.key, optional: true }
    : { ...common, kind: 'event', eventId: record.key, thread };
}
/** Epílogo editorial: una entrada propia de la cronología, con la fecha de cierre (2026) y sin intervalo de escena. */
export function adaptEpilogue(pkg: EpiloguePackage): TimelineEntry {
  const anchor = dateFromParts(pkg.year);
  return {
    id: pkg.id, kind: 'epilogue', epilogueId: pkg.id, title: pkg.title, anchor, time: { documentDate: anchor },
    publication: pendingPublication(['epilogue:main']),
  };
}
const censusPrecision: GeographicPrecision = {
  kind: 'source-declared', datum: null, errorMeters: null,
  note: 'Reconstrucción retrospectiva simplificada; conservar advertencias y flags por unidad. No es frontera de época.',
};
/** Metadatos solamente. No carga ni prepara ningún FeatureCollection. */
export function adaptCensuses(data: AtlasData): { catalog: TemporalCatalog; entries: TimelineEntry[]; warningsByLayer: Record<string, string[]> } {
  const catalog: TemporalCatalog = { sources: data.sources.map((s) => ({ id: s.id, title: s.title, url: s.url ?? null,
    license: s.license, documentDate: unknownDate('Fecha documental sin estructurar') })), entities: [], events: [], relations: [], geometries: [], layers: [] };
  const entries: TimelineEntry[] = [];
  const warningsByLayer: Record<string, string[]> = {};
  for (const cut of data.census?.cortes ?? []) {
    const legacy = data.layers.find((l) => l.id === cut.layerId);
    if (!legacy?.geometry || legacy.category !== 'census_division_reconstruction') throw new Error('Capa censal ausente o incompatible: ' + cut.layerId);
    const reference = dateFromParts(cut.year);
    const provenance = { evidence: [{ sourceId: cut.fuente.id, locator: cut.fuente.archivoOriginal,
      supports: cut.tituloVisible }], license: legacy.license, publication: pendingPublication(['component:censos']) };
    const geometryId = 'geometry:' + cut.layerId;
    catalog.geometries.push({ ...provenance, id: geometryId, resource: { href: legacy.geometry.href, format: 'geojson' },
      shape: 'polygon', role: 'census-divisions', quality: 'statistical-reconstruction', validity: null,
      precision: censusPrecision, interpretation: cut.etiquetaCorta });
    catalog.layers.push({ ...provenance, id: cut.layerId, kind: 'census-divisions', title: cut.tituloVisible,
      time: { censusReference: reference }, precision: censusPrecision,
      interpretation: { represents: legacy.represents, doesNotRepresent: legacy.doesNotRepresent },
      geometryIds: [geometryId], recordIds: [], defaultEnabled: false });
    entries.push({ id: 'census:' + cut.periodId, kind: 'census', periodId: cut.periodId, layerId: cut.layerId,
      referenceYear: cut.year, title: cut.tituloVisible, anchor: reference, time: { censusReference: reference }, publication: provenance.publication });
    warningsByLayer[cut.layerId] = [...cut.advertencias];
  }
  return { catalog, entries, warningsByLayer };
}
/** Orden por inicio posible, estable en empates. No confunde este orden técnico con una fecha exacta. */
export function orderTimeline(entries: readonly TimelineEntry[]): TimelineEntry[] {
  return [...entries].sort((a, b) => {
    const x = a.anchor.earliest, y = b.anchor.earliest;
    if (!x || !y) return x ? -1 : y ? 1 : 0;
    return x.year - y.year || x.month - y.month || x.day - y.day;
  });
}

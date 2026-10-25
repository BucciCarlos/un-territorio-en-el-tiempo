/** Exclusivamente pruebas: estas geometrías NO representan divisiones históricas. */
import type { FeatureCollection } from 'geojson';
import type { TemporalInterval, TimelineEntry } from '../src/temporal/model';
import type { TerritorialPreview } from '../src/temporal/territory';
import { parseDate, unknownDate } from '../src/temporal/time';
import { pendingPublication } from '../src/temporal/adapters';
export const interval = (a: string, b: string): TemporalInterval => ({ start: parseDate(a), end: parseDate(b), openStart: false, openEnd: false, basis: 'FIXTURE SINTÉTICO, no historia' });
export const entry = (date: string, census = false): TimelineEntry => ({ id: date, title: 'Fixture sintético', anchor: parseDate(date), time: {}, publication: pendingPublication(),
  ...(census ? { kind: 'census', periodId: 'p-fixture', layerId: 'census-fixture', referenceYear: Number(date.slice(0,4)) } : { kind: 'event', eventId: 'event-fixture', thread: 'main' }) });
export function fixture(): TerritorialPreview {
  const license = { name: 'Solo fixture sintético', status: 'pending' as const };
  const precision = { kind: 'unknown' as const, datum: null, errorMeters: null, note: 'Sin precisión histórica: fixture' };
  const p = { license, publication: pendingPublication(), evidence: [{ sourceId: 'fixture:source', locator: 'prueba', supports: 'solo contrato técnico' }] };
  const fc: FeatureCollection = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { synthetic: true }, geometry: { type: 'Polygon', coordinates: [[[-65,-30],[-64,-30],[-64,-29],[-65,-30]]] } }] };
  return {
    catalog: { entities: [], events: [], relations: [], sources: [{ id: 'fixture:source', title: 'FIXTURE SINTÉTICO NO HISTÓRICO', url: null, license, documentDate: unknownDate('fixture') }],
      geometries: ['1782','1820'].map(year => ({ ...p, id: 'g'+year, resource: { href: 'fixture-'+year+'.json', format: 'geojson' }, shape: 'polygon', role: 'nominal-jurisdiction', quality: 'verified', validity: interval(year+'-01-01', year+'-12-31'), precision, interpretation: 'Fixture técnico, sin validez histórica' })),
      layers: ['1782','1820'].map(year => ({ ...p, id: 'l'+year, kind: 'nominal-jurisdiction', title: 'Fixture '+year, time: {}, precision, interpretation: { represents: 'Fixture sintético', doesNotRepresent: 'No representa historia ni control efectivo' }, geometryIds: ['g'+year], recordIds: [], defaultEnabled: false })) },
    snapshots: ['1782','1820'].map(year => ({ id: 's'+year, seriesId: 'politica-fixture', cartographicDate: parseDate(year+'-01-01'), layerIds: ['l'+year], allowEarlierReference: true, limitations: ['SOLO TEST; no representa un corte real'] })),
    geometries: { g1782: fc, g1820: structuredClone(fc) },
  };
}

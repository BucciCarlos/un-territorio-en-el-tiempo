/**
 * DATOS SINTÉTICOS — SOLO PARA PRUEBAS.
 *
 * Existen únicamente para verificar que el mapa, el panel y el validador
 * funcionan cuando HAY datos. No representan ningún hecho histórico, no
 * deben copiarse a `public/data/` y el validador rechaza cualquier registro
 * marcado `synthetic` en un paquete publicable.
 *
 * La geometría es un rectángulo abstracto en el océano, deliberadamente
 * irreconocible como territorio real.
 */
import type { FeatureCollection } from 'geojson';
import type { AtlasData, HistoricalEvent, HistoricalLayer, SourceReference } from '../../src/domain/types';
import { loadRealData } from '../helpers';

/** Período narrativo: no tiene capa censal, así que la capa sintética es la única con geometría. */
export const SYNTHETIC_PERIOD = 'virreinato';

export const syntheticSource: SourceReference = {
  id: 'test-source',
  kind: 'academic',
  title: 'FUENTE SINTÉTICA DE PRUEBA',
  evidence: 'academic',
  synthetic: true,
  license: { name: 'CC0 (sintética)', status: 'verified', url: 'https://example.test/license' },
};

export const syntheticGeo: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { id: 'test-feature', name: 'Rectángulo de prueba' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[-64, -45], [-60, -45], [-60, -41], [-64, -41], [-64, -45]]],
      },
    },
  ],
};

export function syntheticEvent(over: Partial<HistoricalEvent> = {}): HistoricalEvent {
  return {
    id: 'test-event-located',
    title: 'Hecho sintético ubicado',
    actDate: { year: 1900, precision: 'year', label: 'año de prueba' },
    nature: 'other',
    summary: 'Registro de prueba sin valor histórico.',
    category: 'point_event',
    periodIds: [SYNTHETIC_PERIOD],
    sourceIds: ['test-source'],
    license: { name: 'CC0 (sintética)', status: 'verified' },
    uncertainty: { level: 'low', kinds: [] },
    validation: { status: 'pending' },
    location: {
      status: 'documented',
      coordinates: [-62, -43],
      precision: 'approximate',
      placeName: 'Lugar de prueba',
      locationSourceIds: ['test-source'],
    },
    ...over,
  };
}

export function syntheticData(): AtlasData {
  const data = loadRealData();
  data.sources.push(syntheticSource);
  data.layers = data.layers.map((l): HistoricalLayer =>
    l.id === 'jurisdicciones-administrativas'
      ? {
          ...l,
          title: 'CAPA SINTÉTICA DE PRUEBA',
          derivation: 'retrospective_reconstruction',
          dataStatus: 'pending_validation',
          validation: { status: 'pending' }, // al incorporar datos deja de ser una ranura «no aplicable»
          geometry: { href: 'geo/test-layer.geojson', kind: 'polygon', dataDate: '2026-01-01' },
          sourceIds: ['test-source'],
          license: { name: 'CC0 (sintética)', status: 'verified' },
          uncertainty: {
            level: 'medium',
            kinds: ['retrospective_reconstruction', 'approximate_boundary'],
            note: 'Capa sintética.',
          },
        }
      : l,
  );
  data.events = [
    syntheticEvent(),
    syntheticEvent({
      id: 'test-event-unlocated',
      title: 'Hecho sintético sin lugar',
      location: { status: 'unlocated', reason: 'Prueba: sin lugar documentado.' },
    }),
  ];
  return data;
}

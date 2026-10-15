import type { FeatureCollection } from 'geojson';
import type { CensusCutMeta, CensusUnitProperties } from '../domain/census';
import type {
  AtlasData,
  HistoricalEvent,
  HistoricalLayer,
  HistoricalPeriod,
  SourceReference,
} from '../domain/types';
import { CATEGORY_VISUALS } from '../domain/visualContract';

export const findPeriod = (data: AtlasData, id: string): HistoricalPeriod | undefined =>
  data.periods.find((p) => p.id === id);

export const layersForPeriod = (data: AtlasData, periodId: string): HistoricalLayer[] => {
  const period = findPeriod(data, periodId);
  if (!period) return [];
  return period.layerIds
    .map((id) => data.layers.find((l) => l.id === id))
    .filter((l): l is HistoricalLayer => !!l);
};

export const eventsForPeriod = (data: AtlasData, periodId: string): HistoricalEvent[] =>
  data.events.filter((e) => e.periodIds.includes(periodId));

export const locatedEvents = (events: HistoricalEvent[]): HistoricalEvent[] =>
  events.filter((e) => e.location.status === 'documented');

/** Fuentes incorporadas y fuentes candidatas (en evaluación) de un período. */
export function sourcesForPeriod(
  data: AtlasData,
  periodId: string,
): { incorporated: SourceReference[]; candidates: SourceReference[] } {
  const byId = new Map(data.sources.map((s) => [s.id, s]));
  const inc = new Set<string>();
  const cand = new Set<string>();
  const period = findPeriod(data, periodId);
  period?.sourceIds.forEach((id) => inc.add(id));
  for (const l of layersForPeriod(data, periodId)) {
    l.sourceIds.forEach((id) => inc.add(id));
    l.candidateSourceIds?.forEach((id) => cand.add(id));
  }
  for (const e of eventsForPeriod(data, periodId)) {
    e.sourceIds.forEach((id) => inc.add(id));
    if (e.location.status === 'documented') e.location.locationSourceIds.forEach((id) => inc.add(id));
  }
  for (const id of inc) cand.delete(id);
  const pick = (set: Set<string>) =>
    [...set].map((id) => byId.get(id)).filter((s): s is SourceReference => !!s);
  return { incorporated: pick(inc), candidates: pick(cand) };
}

/** Texto alternativo del mapa: lo que el mapa muestra, dicho con palabras. */
export function describeMap(args: {
  period: HistoricalPeriod;
  visibleLayers: HistoricalLayer[];
  eventsOnMap: number;
  eventsTotal: number;
  units?: number;
}): string {
  const { period, visibleLayers, eventsOnMap, eventsTotal, units } = args;
  const withData = visibleLayers.filter((l) => l.geometry !== null);
  const parts = [`Mapa del período «${period.title}» (${period.shortLabel}).`];
  if (withData.length === 0) {
    parts.push('Cartografía pendiente de validación: el mapa muestra solo una retícula de latitud y longitud, sin límites históricos.');
  } else {
    parts.push(
      `Capas con datos: ${withData.map((l) => `${l.title} (${CATEGORY_VISUALS[l.category].label})`).join('; ')}.`,
    );
  }
  if (units) parts.push(`${units} unidades censales; se pueden recorrer y consultar en la pestaña Unidades.`);
  parts.push(
    eventsTotal === 0
      ? 'No hay acontecimientos documentados para este período.'
      : `${eventsOnMap} de ${eventsTotal} acontecimientos tienen ubicación documentada en el mapa.`,
  );
  return parts.join(' ');
}

/** Cortes censales por id de capa. */
export const censusByLayer = (data: AtlasData): Record<string, CensusCutMeta> =>
  Object.fromEntries((data.census?.cortes ?? []).map((c) => [c.layerId, c]));

const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export interface CensusUnitRow {
  id: string;
  props: CensusUnitProperties;
  /** Texto normalizado para buscar sin acentos ni mayúsculas. */
  haystack: string;
}

export function censusUnitRows(fc: FeatureCollection): CensusUnitRow[] {
  return fc.features.map((f) => {
    const p = f.properties as CensusUnitProperties;
    return { id: p.id, props: p, haystack: normalize(`${p.nombre} ${p.prov_nombre_actual ?? ''} ${p.link_original} ${p.prov_cod}`) };
  });
}

export function filterUnits(rows: CensusUnitRow[], query: string, prov: string): CensusUnitRow[] {
  const q = normalize(query.trim());
  return rows.filter(
    (r) => (prov === '' || r.props.prov_cod === prov) && (q === '' || r.haystack.includes(q)),
  );
}

/** Ordena alfabéticamente por nombre (localeCompare «es») y luego por id. */
export const sortUnits = (rows: CensusUnitRow[]) =>
  [...rows].sort((a, b) => a.props.nombre.localeCompare(b.props.nombre, 'es') || a.id.localeCompare(b.id));

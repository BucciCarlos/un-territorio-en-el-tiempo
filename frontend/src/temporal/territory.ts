import type { FeatureCollection } from 'geojson';
import type { GeometryRecord, TemporalCatalog, TerritorialSnapshot } from './model';
import type { LayerPlan, LayerProvider, LayerQuery } from './layers';
import { dayOrder, relationToInterval, validDate } from './time';
import { validateTemporalCatalog } from './validate';
import { prepareForD3 } from '../map/prepare';

export interface TerritorialPlan extends LayerPlan {
  snapshot: TerritorialSnapshot;
  temporalMode: 'supported' | 'earlier-reference' | 'documentary-reference';
  storyDate: string;
  /** Solo inspector dev explícito; no reemplaza ni refecha la escena narrativa. */
  consultationDate?: string;
  sources: string[];
  /** E5-A: consulta documental EXPLÍCITA de un documento cartográfico (la elige la persona; no depende de la fecha del relato ni persiste al cambiar de selección). */
  explicit?: boolean;
}
export interface DocumentoTerritorial { id: string; label: string }
export interface TerritorialPreview {
  catalog: TemporalCatalog;
  snapshots: TerritorialSnapshot[];
  /** Geometrías inline: el proveedor no sigue rutas ni descarga recursos de terceros. */
  geometries: Record<string, FeatureCollection>;
}
export interface TerritorialProvider extends LayerProvider {
  plan(query: LayerQuery): TerritorialPlan[];
  /** Documentos de referencia consultables de forma explícita (solo `referenceOnly`: nunca vigencia ni control). */
  documents?(): DocumentoTerritorial[];
  documentPlan?(id: string, revision: number): TerritorialPlan[];
}
/**
 * Aplicabilidad documental (E4-D). Una referencia ANTERIOR («earlier-reference») solo dice que existe un documento de una fecha previa y que nadie lo reemplazó:
 * no acredita que valga para la fecha consultada. Por eso no se muestra automáticamente. Se muestran únicamente las capas respaldadas por una vigencia
 * geométrica documentada («supported») o cuya referencia corresponde al año del propio documento («documentary-reference»). El proveedor sigue calculando
 * ambos casos (para una futura consulta documental explícita); lo que se dibuja lo decide esta función, no el orden de capas ni de navegación.
 */
export const territorialPlanApplies = (plan: Pick<TerritorialPlan, 'temporalMode'>): boolean => plan.temporalMode !== 'earlier-reference';
export const applicableDrawings = <T extends { plan: Pick<TerritorialPlan, 'temporalMode'> }>(drawings: readonly T[]): T[] => drawings.filter((d) => territorialPlanApplies(d.plan));
const POLITICAL = ['historical-boundary', 'nominal-jurisdiction', 'documented-control'];

/** Solo investigación local: no confiere ni interpreta aprobaciones 6P. */
export function createTerritorialProvider(input: TerritorialPreview): TerritorialProvider {
  // El proveedor no observa mutaciones posteriores del consumidor.
  const { catalog, snapshots, geometries } = structuredClone(input);
  const errors = validateTemporalCatalog(catalog);
  const ids = new Set<string>();
  const dates = new Set<string>();
  for (const s of snapshots) {
    if (!s.id || ids.has(s.id) || !s.seriesId || !s.layerIds.length || !validDate(s.cartographicDate)
      || !s.cartographicDate.latest || !s.limitations.length || s.limitations.some(x => !x.trim())) errors.push('Corte territorial incompleto: ' + s.id);
    ids.add(s.id);
    const key = s.seriesId + ':' + JSON.stringify(s.cartographicDate.latest);
    if (dates.has(key)) errors.push('Cortes ambiguos en una misma serie: ' + s.id);
    dates.add(key);
    for (const id of s.layerIds) {
      const l = catalog.layers.find(x => x.id === id);
      if (!l || !POLITICAL.includes(l.kind) || !l.geometryIds.length || (s.referenceOnly && l.kind !== 'nominal-jurisdiction')) errors.push('Capa territorial incompatible: ' + id);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  const layersOf = (s: TerritorialSnapshot) => s.layerIds.map(id => catalog.layers.find(l => l.id === id)!);
  const geometriesOf = (s: TerritorialSnapshot) => layersOf(s).flatMap(l => l.geometryIds.map(id => catalog.geometries.find(g => g.id === id)!));
  const usable = (s: TerritorialSnapshot) => layersOf(s).every(l => l.publication.status !== 'excluded')
    && geometriesOf(s).every(g => g.publication.status !== 'excluded' && (s.referenceOnly
      ? g.quality === 'contextual' && g.role === 'contextual-region' : g.quality === 'verified'));
  return {
    id: 'territorial-local-review',
    documents() {
      return snapshots.filter(s => s.referenceOnly && usable(s)).sort((a, b) => dayOrder(a.cartographicDate.latest!) - dayOrder(b.cartographicDate.latest!)).map(s => ({ id: s.id, label: s.cartographicDate.label }));
    },
    documentPlan(id, revision) {
      const s = snapshots.find(x => x.id === id);
      if (!s || !s.referenceOnly || !usable(s)) return [];
      return layersOf(s).map(layer => ({
        layer, snapshot: s, geometries: layer.geometryIds.map(gid => catalog.geometries.find(g => g.id === gid)!),
        temporalMode: 'documentary-reference' as const, explicit: true, storyDate: 'consulta documental',
        mode: 'geometry' as const, revision,
        sources: [...new Set([...layer.evidence, ...geometriesOf(s).flatMap(g => g.evidence)].map(e => catalog.sources.find(src => src.id === e.sourceId)!.title))],
        warnings: [...s.limitations, layer.interpretation.doesNotRepresent, layer.precision.note,
          ...layer.geometryIds.map(gid => catalog.geometries.find(g => g.id === gid)!.precision.note),
          'Consulta documental explícita: es un documento cartográfico de referencia, no la frontera vigente en ninguna fecha del relato; no acredita vigencia jurídica ni control efectivo.'],
      }));
    },
    plan(query) {
      if (query.buildMode === 'public' || query.selection.publication.status === 'excluded') return [];
      const date = query.selection.anchor;
      if (!date.earliest || !date.latest) return [];
      const selected = new Map<string, TerritorialSnapshot>();
      for (const s of snapshots) {
        // Un año de cartografía no anticipa el 31/12 en una consulta del 1/1 de ese año.
        const sameDocumentYear = s.referenceOnly && s.cartographicDate.precision === 'year' && date.precision === 'year'
          && s.cartographicDate.earliest?.year === date.earliest.year;
        if (!usable(s) || (!sameDocumentYear && dayOrder(s.cartographicDate.latest!) > dayOrder(date.earliest))
          || geometriesOf(s).some(g => g.validity ? !g.validity.start.latest || dayOrder(g.validity.start.latest) > dayOrder(date.earliest!) : !s.referenceOnly)
          || layersOf(s).some(l => l.time.geometryValidity && (!l.time.geometryValidity.start.latest
            || dayOrder(l.time.geometryValidity.start.latest) > dayOrder(date.earliest!)))) continue;
        const previous = selected.get(s.seriesId);
        if (!previous || dayOrder(previous.cartographicDate.latest!) < dayOrder(s.cartographicDate.latest!)) selected.set(s.seriesId, s);
      }
      return [...selected.values()].sort((a,b) => a.seriesId.localeCompare(b.seriesId)).flatMap(s => {
        const layers = layersOf(s);
        const supported = !s.referenceOnly && geometriesOf(s).every(g => g.validity && relationToInterval(date, g.validity) === 'within')
          && layers.every(l => !l.time.geometryValidity || relationToInterval(date, l.time.geometryValidity) === 'within');
        if (!supported && !s.allowEarlierReference) return [];
        return layers.map(layer => ({
          layer, snapshot: s, geometries: layer.geometryIds.map(id => catalog.geometries.find(g => g.id === id)!),
          temporalMode: supported ? 'supported' as const : dayOrder(s.cartographicDate.latest!) > dayOrder(date.earliest!) ? 'documentary-reference' as const : 'earlier-reference' as const,
          storyDate: date.label, mode: 'geometry' as const, revision: query.revision,
          sources: [...new Set([...layer.evidence, ...geometriesOf(s).flatMap(g => g.evidence)].map(e => catalog.sources.find(src => src.id === e.sourceId)!.title))],
          warnings: [...s.limitations, layer.interpretation.doesNotRepresent, layer.precision.note,
            ...layer.geometryIds.map(id => catalog.geometries.find(g => g.id === id)!.precision.note),
            ...(!supported ? [s.referenceOnly ? 'Referencia documental contextual; no acredita vigencia jurídica ni control efectivo para la fecha consultada.' : 'Referencia cartográfica anterior; no acredita vigencia jurídica ni control efectivo para la fecha del relato.'] : [])],
        }));
      });
    },
    async load(g: GeometryRecord, signal: AbortSignal) {
      if (signal.aborted) throw new DOMException('Cancelado', 'AbortError');
      const fc = geometries[g.id];
      const types = { polygon: ['Polygon', 'MultiPolygon'], line: ['LineString', 'MultiLineString'], point: ['Point', 'MultiPoint'] };
      const coordinates = (v: unknown): boolean => Array.isArray(v) && v.length > 0 && (typeof v[0] === 'number'
        ? v.length >= 2 && v.every(Number.isFinite) && Math.abs(v[0]) <= 180 && Math.abs(v[1] as number) <= 90
        : v.every(coordinates));
      if (!fc || fc.type !== 'FeatureCollection' || !Array.isArray(fc.features) || !fc.features.length || fc.features.some(f =>
        f.type !== 'Feature' || !f.geometry || !types[g.shape].includes(f.geometry.type) || !('coordinates' in f.geometry) || !coordinates(f.geometry.coordinates))) {
        throw new Error('Geometría territorial ausente o inválida: ' + g.id);
      }
      return prepareForD3(structuredClone(fc));
    },
  };
}

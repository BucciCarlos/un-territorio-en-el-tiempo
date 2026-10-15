import type { FeatureCollection } from 'geojson';
import type { GeometryRecord, LayerDefinition, TemporalCatalog, TimelineEntry } from './model';
import { relationToInterval } from './time';
import { validateTemporalCatalog } from './validate';

export interface LayerQuery {
  selection: TimelineEntry;
  enabledLayerIds: readonly string[];
  currentReferenceEnabled: boolean;
  buildMode: 'review' | 'public';
  /** El consumidor descarta cualquier respuesta cuya revisión no siga seleccionada. */
  revision: number;
}
export interface LayerPlan {
  layer: LayerDefinition;
  geometries: GeometryRecord[];
  mode: 'geometry' | 'narrative-only';
  warnings: string[];
  revision: number;
}
/** Proveedores independientes; carga asíncrona cancelable. Ninguna implementación nueva carga archivos en 6Q-A. */
export interface LayerProvider {
  id: string;
  plan(query: LayerQuery): readonly LayerPlan[];
  /** Debe respetar señal, licencia, validación GeoJSON y preparar con prepareForD3 antes de dibujar. */
  load(geometry: GeometryRecord, signal: AbortSignal): Promise<FeatureCollection>;
}
/**
 * Plan de revisión conservador: nunca resuelve autorizaciones públicas. 6P sigue siendo el único gate.
 * Un año censal selecciona su reconstrucción estadística, NO certifica su vigencia política.
 */
export function planLayers(catalog: TemporalCatalog, query: LayerQuery): LayerPlan[] {
  const errors = validateTemporalCatalog(catalog);
  if (errors.length) throw new Error(errors.join('\n'));
  if (query.buildMode === 'public' || query.selection.publication.status === 'excluded') return [];
  return catalog.layers.flatMap((layer): LayerPlan[] => {
    if (layer.publication.status === 'excluded') return [];
    if (layer.kind === 'current-reference') {
      if (!query.currentReferenceEnabled) return [];
    } else if (layer.kind === 'census-divisions') {
      if (query.selection.kind !== 'census' || query.selection.layerId !== layer.id
        || layer.time.censusReference?.earliest?.year !== query.selection.referenceYear) return [];
    } else if (!query.enabledLayerIds.includes(layer.id) || query.selection.kind === 'census') return [];
    const warnings: string[] = [];
    const geometries = layer.geometryIds.flatMap((id) => {
      const g = catalog.geometries.find((candidate) => candidate.id === id)!;
      if (g.publication.status === 'excluded' || g.quality === 'candidate') return [];
      if (layer.kind !== 'census-divisions' && layer.kind !== 'current-reference') {
        // Las fechas del documento, norma o escena NO rellenan la vigencia de esta geometría.
        if (!g.validity || relationToInterval(query.selection.anchor, g.validity) !== 'within') return [];
        if (layer.time.geometryValidity && relationToInterval(query.selection.anchor, layer.time.geometryValidity) !== 'within') return [];
      }
      if (g.quality === 'contextual') warnings.push('Región contextual aproximada: ' + g.precision.note);
      if (g.quality === 'statistical-reconstruction') warnings.push('División estadística reconstruida; no es frontera política ni control efectivo.');
      return [g];
    });
    if (!geometries.length) warnings.push('Sin geometría utilizable para esta fecha: conservar documentos, relaciones y narración.');
    return [{ layer, geometries, mode: geometries.length ? 'geometry' : 'narrative-only', warnings, revision: query.revision }];
  });
}

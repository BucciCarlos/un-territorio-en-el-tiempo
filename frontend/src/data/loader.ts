import { adaptResearchCatalog } from '../temporal/research';
import { validateTemporalCatalog } from '../temporal/validate';
import type { FeatureCollection } from 'geojson';
import type { CensusViewerMetadata } from '../domain/census';
import type { EditorialData, EditorialEvent, ExcludedPackage, GrandPeriod, ThreadPackage } from '../domain/editorial';
import { validateEditorial } from '../domain/validateEditorial';
import type { NarrativePackage } from '../domain/narrative';
import type { NarrativeGeoPackage } from '../domain/narrativeGeo';
import type { NarrativeEventsPackage } from '../domain/narrativeEvents';
import type { NarrativeAreasPackage } from '../domain/narrativeAreas';
import { validatePlaces, type PlacesPackage } from '../domain/places';
import type { NarrativeCorrectionsPackage } from '../domain/narrativeCorrections';
import type { ResourcesPackage } from '../domain/resources';
import { validateResources } from '../domain/validateResources';
import { validatePublicBundle } from '../domain/validatePublic';
import { validateEpilogue, type EpiloguePackage } from '../domain/epilogue';
import { validateSymbolCatalog } from '../symbols/catalog';
import type { SymbolCatalog } from '../symbols/model';
import { validateNarrative, validateNarrativeAreas, validateNarrativeCorrections, validateNarrativeEvents, validateNarrativeGeo } from '../domain/validateNarrative';
import type {
  AtlasData,
  AtlasManifest,
  HistoricalEvent,
  HistoricalLayer,
  HistoricalPeriod,
  HistoricalRegion,
  SourceReference,
} from '../domain/types';
import {
  hasErrors,
  validateAtlasData,
  validateCensusFeatures,
  validateLayerGeoJSON,
  type IntegrityIssue,
} from '../domain/validate';

export type FetchLike = (
  input: string,
  init?: { signal?: AbortSignal },
) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>;

export type LoadErrorKind = 'network' | 'parse' | 'integrity' | 'aborted';

export class AtlasLoadError extends Error {
  constructor(
    public readonly kind: LoadErrorKind,
    message: string,
    public readonly issues: IntegrityIssue[] = [],
  ) {
    super(message);
    this.name = 'AtlasLoadError';
  }
}

const join = (base: string, path: string) => `${base.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;

async function getJSON<T>(fetchImpl: FetchLike, url: string, signal?: AbortSignal): Promise<T> {
  let res;
  try {
    res = await fetchImpl(url, { signal });
  } catch (e) {
    if (signal?.aborted || (e as Error)?.name === 'AbortError') throw new AtlasLoadError('aborted', `Carga cancelada: ${url}`);
    throw new AtlasLoadError('network', `No se pudo acceder a ${url}.`);
  }
  if (!res.ok) throw new AtlasLoadError('network', `${url} respondió ${res.status}.`);
  try {
    return (await res.json()) as T;
  } catch (e) {
    if (signal?.aborted || (e as Error)?.name === 'AbortError') throw new AtlasLoadError('aborted', `Carga cancelada: ${url}`);
    throw new AtlasLoadError('parse', `${url} no contiene JSON válido.`);
  }
}

/** Carga todo el paquete de datos estático (sin geometrías) y lo verifica antes de usarlo. */
export async function loadAtlasData(
  dataBase: string,
  fetchImpl: FetchLike = (u, i) => fetch(u, i),
): Promise<AtlasData> {
  const manifest = await getJSON<AtlasManifest>(fetchImpl, join(dataBase, 'manifest.json'));
  const f = manifest.files;
  const [periods, layers, events, regions, sources, census] = await Promise.all([
    getJSON<HistoricalPeriod[]>(fetchImpl, join(dataBase, f.periods)),
    getJSON<HistoricalLayer[]>(fetchImpl, join(dataBase, f.layers)),
    getJSON<HistoricalEvent[]>(fetchImpl, join(dataBase, f.events)),
    getJSON<HistoricalRegion[]>(fetchImpl, join(dataBase, f.regions)),
    getJSON<SourceReference[]>(fetchImpl, join(dataBase, f.sources)),
    f.census ? getJSON<CensusViewerMetadata>(fetchImpl, join(dataBase, f.census.viewerMetadata)) : Promise.resolve(undefined),
  ]);
  if (![periods, layers, events, regions, sources].every(Array.isArray)) {
    throw new AtlasLoadError('parse', 'El paquete de datos tiene un formato inesperado.');
  }
  if (census && (!Array.isArray(census.cortes) || typeof census.advertencias !== 'object')) {
    throw new AtlasLoadError('parse', 'Los metadatos de los cortes censales tienen un formato inesperado.');
  }
  let editorial: EditorialData | undefined;
  if (f.editorial) {
    const [eEvents, ePeriods, eSources, eExcluded, eThreads] = await Promise.all([
      getJSON<EditorialEvent[]>(fetchImpl, join(dataBase, f.editorial.events)),
      getJSON<GrandPeriod[]>(fetchImpl, join(dataBase, f.editorial.periods)),
      getJSON<SourceReference[]>(fetchImpl, join(dataBase, f.editorial.sources)),
      getJSON<ExcludedPackage>(fetchImpl, join(dataBase, f.editorial.excluded)),
      getJSON<ThreadPackage[]>(fetchImpl, join(dataBase, f.editorial.threads)),
    ]);
    if (![eEvents, ePeriods, eSources, eThreads].every(Array.isArray) || typeof eExcluded !== 'object') {
      throw new AtlasLoadError('parse', 'El paquete editorial tiene un formato inesperado.');
    }
    editorial = { events: eEvents, periods: ePeriods, sources: eSources, excluded: eExcluded, threads: eThreads };
  }
  let narrative: NarrativePackage | undefined;
  if (f.narrative) {
    narrative = await getJSON<NarrativePackage>(fetchImpl, join(dataBase, f.narrative));
    if (!Array.isArray(narrative?.scenes) || !Array.isArray(narrative?.chapters) || !Array.isArray(narrative?.sequence)) {
      throw new AtlasLoadError('parse', 'La estructura narrativa tiene un formato inesperado.');
    }
  }
  let narrativeGeo: NarrativeGeoPackage | undefined;
  if (f.narrativeCamera) {
    narrativeGeo = await getJSON<NarrativeGeoPackage>(fetchImpl, join(dataBase, f.narrativeCamera));
    if (typeof narrativeGeo?.points !== 'object' || typeof narrativeGeo?.scenes !== 'object' || !Array.isArray(narrativeGeo?.decisiones)) {
      throw new AtlasLoadError('parse', 'Los destinos de cámara tienen un formato inesperado.');
    }
  }
  let narrativeEvents: NarrativeEventsPackage | undefined;
  if (f.narrativeEvents) {
    narrativeEvents = await getJSON<NarrativeEventsPackage>(fetchImpl, join(dataBase, f.narrativeEvents));
    if (typeof narrativeEvents?.events !== 'object' || typeof narrativeEvents?.sceneEvents !== 'object' || !Array.isArray(narrativeEvents?.simbolos)) {
      throw new AtlasLoadError('parse', 'Los acontecimientos tienen un formato inesperado.');
    }
  }
  let narrativeAreas: NarrativeAreasPackage | undefined;
  if (f.narrativeAreas) {
    narrativeAreas = await getJSON<NarrativeAreasPackage>(fetchImpl, join(dataBase, f.narrativeAreas));
    if (!Array.isArray(narrativeAreas?.groups) || typeof narrativeAreas?.regimes !== 'object') {
      throw new AtlasLoadError('parse', 'Las áreas de presencia indígena tienen un formato inesperado.');
    }
  }
  let narrativeCorrections: NarrativeCorrectionsPackage | undefined;
  if (f.narrativeCorrections) {
    narrativeCorrections = await getJSON<NarrativeCorrectionsPackage>(fetchImpl, join(dataBase, f.narrativeCorrections));
    if (typeof narrativeCorrections?.scenes !== 'object' || typeof narrativeCorrections?.chips !== 'object') {
      throw new AtlasLoadError('parse', 'Las correcciones editoriales tienen un formato inesperado.');
    }
  }
  let resources: ResourcesPackage | undefined;
  if (f.resources) {
    resources = await getJSON<ResourcesPackage>(fetchImpl, join(dataBase, f.resources));
    if (!Array.isArray(resources?.recursos)) throw new AtlasLoadError('parse', 'El catálogo de recursos tiene un formato inesperado.');
  }
  let places: PlacesPackage | undefined;
  if (f.places) {
    places = await getJSON<PlacesPackage>(fetchImpl, join(dataBase, f.places));
    if (!Array.isArray(places?.places)) throw new AtlasLoadError('parse', 'El catálogo de localizaciones tiene un formato inesperado.');
  }
  let epilogue: EpiloguePackage | undefined;
  if (f.epilogue) {
    epilogue = await getJSON<EpiloguePackage>(fetchImpl, join(dataBase, f.epilogue));
    if (!Array.isArray(epilogue?.paragraphs)) throw new AtlasLoadError('parse', 'El epílogo tiene un formato inesperado.');
  }
  let symbols: SymbolCatalog | undefined;
  if (f.symbols) {
    symbols = await getJSON<SymbolCatalog>(fetchImpl, join(dataBase, f.symbols));
    if (!Array.isArray(symbols?.symbols) || !Array.isArray(symbols?.assets) || !Array.isArray(symbols?.sources)) throw new AtlasLoadError('parse', 'El catálogo de símbolos tiene un formato inesperado.');
  }
  const data: AtlasData = { manifest, periods, layers, events, regions, sources, census, editorial, narrative, narrativeGeo, narrativeEvents, narrativeAreas, narrativeCorrections, resources, places, epilogue, symbols };
  const extra = (mode: 'review' | 'public') => [
    ...(epilogue ? validateEpilogue(epilogue, mode).map((message) => ({ severity: 'error' as const, code: 'epilogue', where: 'epilogo', message })) : []),
    ...(symbols ? validateSymbolCatalog(symbols, mode).map((message) => ({ severity: 'error' as const, code: 'symbols', where: 'simbolos', message })) : []),
  ];
  // La compilación pública no pasa por los validadores de la vista de revisión (que exigen «en revisión» y «no aprobado»): tiene los suyos,
  // que exigen justo lo contrario (todo aprobado y con su registro) y rechazan cualquier resto de revisión.
  const issues = manifest.build === 'public'
    ? [...validateAtlasData(data), ...validatePublicBundle(data), ...extra('public')]
    : [
    ...validateAtlasData(data),
    ...extra('review'),
    ...(editorial ? validateEditorial(editorial, data) : []),
    ...(narrative ? validateNarrative(narrative, editorial) : []),
    ...(narrativeGeo ? validateNarrativeGeo(narrativeGeo, narrative) : []),
    ...(narrativeEvents ? validateNarrativeEvents(narrativeEvents, narrative, narrativeGeo, editorial) : []),
    ...(narrativeEvents ? validateTemporalCatalog(adaptResearchCatalog(narrativeEvents)).map(message => ({ severity: 'error' as const, code: 'research-temporal', where: 'historia', message })) : []),
    ...(narrativeAreas ? validateNarrativeAreas(narrativeAreas, narrative) : []),
    ...(narrativeCorrections ? validateNarrativeCorrections(narrativeCorrections, narrative, narrativeEvents) : []),
    ...(resources ? validateResources(resources, narrative) : []),
    ...(places ? validatePlaces(places).map((message) => ({ severity: 'error' as const, code: 'places', where: 'localizaciones', message })) : []),
  ];
  if (hasErrors(issues)) {
    throw new AtlasLoadError(
      'integrity',
      'Los datos no pasan la verificación de integridad y no se muestran.',
      issues,
    );
  }
  return data;
}

/** Carga la geometría de una capa y la verifica contra su contrato (y contra lo declarado en los metadatos). */
export async function loadLayerGeometry(
  dataBase: string,
  layer: HistoricalLayer,
  ctx: Pick<AtlasData, 'regions' | 'census'>,
  fetchImpl: FetchLike = (u, i) => fetch(u, i),
  signal?: AbortSignal,
): Promise<FeatureCollection> {
  if (!layer.geometry) throw new AtlasLoadError('parse', `La capa ${layer.id} no tiene geometría.`);
  const fc = await getJSON<FeatureCollection>(fetchImpl, join(dataBase, layer.geometry.href), signal);
  const issues = validateLayerGeoJSON(layer, fc, { regions: ctx.regions });
  if (layer.category === 'census_division_reconstruction') {
    issues.push(...validateCensusFeatures(layer, fc));
    const cut = ctx.census?.cortes.find((c) => c.layerId === layer.id);
    if (cut && Array.isArray(fc.features) && fc.features.length !== cut.entities) {
      issues.push({
        severity: 'error',
        code: 'census-count',
        where: `geo/${layer.id}`,
        message: `El archivo trae ${fc.features.length} unidades y los metadatos declaran ${cut.entities}.`,
      });
    }
  }
  if (hasErrors(issues)) {
    throw new AtlasLoadError('integrity', `La geometría de «${layer.title}» no pasa la verificación.`, issues);
  }
  return fc;
}

import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from 'react';
import type { AtlasData } from '../domain/types';
import { omittedGeometryIds } from '../domain/census';
import type { FetchLike } from '../data/loader';
import { REFERENCE_LAYER_ID, CURRENT_REFERENCE_LAYER_ID } from '../history/model';
import { buildUnifiedTimeline, entryHash, focusEntry, resolveTemporalHash } from '../temporal/navigation';
import { initialTemporalState, referenciaPorDefecto, referenciaVisible, temporalReducer } from '../temporal/state';
import type { TimelineEntry } from '../temporal/model';
import { CensusHud, CensusPanel } from './CensusView';
import type { CensusIndicator } from '../map/censusStyle';
import type { CensusMapView } from '../map/CensusLayer';
import { censusUnitRows } from '../state/selectors';
import { censusByLayer } from '../state/selectors';
import { useLayerGeometries, useMediaQuery, useReducedMotion } from '../state/hooks';
import { buildScenes, labelSequence, resolveSceneId } from './scenes';
import type { FrameSpec } from './frames';
import { StoryMap, type ProvinceReference } from './StoryMap';
import { Hud } from './Hud';
import { Rail } from './Rail';
import { Cover } from './Cover';
import { EpilogueHud } from './EpilogueHud';
import { EPILOGUE_LEGEND } from './epilogue';
import { Drawer, drawerTabs, type DrawerTab } from './Drawer';
import { areasView, settlementsFor } from './layers';
import { ChampionStars, ChampionsPanel } from './Champions';
import { IndigenousDock, evidenceCardsFor } from './IndigenousInfo';
import { AntesPanel, useAntes } from './Antes';
import { SitesDock } from './IndigenousSites';
import { frameForSites, indigenousPlaces, sitePoint, sitesForConsulta } from '../domain/indigenous';
import type { SiteMarker } from './sitesLayout';
import { championsFrom } from './champions';
import { BuildKindContext, LOCAL_PRESENTATION } from './buildMode';
import { BibliographyProvider, BibliographyAccess } from '../bibliography/Bibliography';
import { SobreEsteAtlasButton } from './SobreEsteAtlas';
import type { Insets } from './camera';
import { validateGeoBase, type GeoBase } from '../domain/geoBase';
import { placeForScene, placeGlyphs, placeTags } from '../domain/places';
import { useTerritory } from '../temporal/useTerritory';
import type { TerritorialProvider } from '../temporal/territory';
import { TerritorialLegend } from '../map/TerritorialLayer';
import { ATTRIBUTION_CUTS, attributionFile, CATEGORY_LABEL, CATEGORY_ORDER } from '../domain/jurisdictions';
import { useAttribution } from './useAttribution';
import { useEstadoAtlas } from '../temporal/useEstadoAtlas';
import { sinGeometriaDisponible } from '../temporal/estadoAtlas';
import { applicableDrawings } from '../temporal/territory';
import { DocRefControl } from './DocRefControl';
import { EstadoLegendRows, estadoHudTexto } from './EstadoTerritorial';
import { currentLinesNotDrawn } from '../map/attributionPaths';
import { TERRITORIOS_FILE, useTerritorios } from './mapa/useTerritorios';
import { acontecimientosFuturos, contextoDeEscena, fechaDeConsulta } from './mapa/contexto';
import { LeyendaHistorica } from './mapa/LeyendaHistorica';
import { EsquemaDireccion, esquemaDeDireccion } from './mapa/EsquemaDireccion';
import { narrativeProcesses, processFrame } from './mapa/narrativeProcesses';
import { continuityReferences } from '../temporal/continuityReferences';
import { earlyDiagram, EarlyProcessDiagram } from './mapa/EarlyProcessDiagram';
import { capasEnConsulta, type RepresentacionEntidad } from '../domain/territorios';
import { parseConsultaDirecta } from '../temporal/consulta';
import { arcosDibujables } from '../map/attributionPaths';

export const WIDE_QUERY = '(min-width: 900px) and (min-height: 520px)';
/** E17: móvil apaisado o ventana muy baja: el texto pasa a una columna a la izquierda y el mapa queda a su derecha (en vez de apilarse y dejar un mapa de pocos píxeles). */
export const SIDE_QUERY = '(max-height: 480px) and (min-width: 560px)';
const PROVINCES_FILE = 'geo/referencia/limites-provinciales-actuales.json';
const GEOBASE_FILE = 'geo/base/base-fisica-sudamerica.json';

interface Props {
  data: AtlasData;
  dataBase: string;
  fetchImpl?: FetchLike;
  /** Proveedor local; nunca agrega datos al paquete publicable. */
  territorialProvider?: TerritorialProvider;
}

const sameInsets = (a: Insets, b: Insets) => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/** Referencia provincial ACTUAL: se descarga aparte (70 KiB) y su ausencia no impide leer la historia. */
function useProvinceReference(dataBase: string, fetchImpl?: FetchLike, file: string | null = PROVINCES_FILE): ProvinceReference | null {
  const [ref, setRef] = useState<ProvinceReference | null>(null);
  useEffect(() => {
    if (!file) return; // la compilación pública sin el componente aprobado no pide ni ofrece los límites actuales
    let cancelled = false;
    const f: FetchLike = fetchImpl ?? ((u, i) => fetch(u, i));
    f(`${dataBase.replace(/\/?$/, '/')}${file}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && j && Array.isArray(j.lines) && j.role === 'contemporary_reference') setRef({ warning: j.warning, lines: j.lines, labels: j.labels ?? [] });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [dataBase, fetchImpl, file]);
  return ref;
}

/** Base geográfica FÍSICA (7A): se descarga aparte (≈ 440 KiB) y su ausencia o un formato inválido no impiden leer la historia ni dibujar el contorno. */
function useGeoBase(dataBase: string, fetchImpl?: FetchLike, file: string | null = GEOBASE_FILE): GeoBase | null {
  const [base, setBase] = useState<GeoBase | null>(null);
  useEffect(() => {
    if (!file) return; // la compilación pública sin el componente aprobado no pide ni dibuja la base
    let cancelled = false;
    const f: FetchLike = fetchImpl ?? ((u, i) => fetch(u, i));
    f(`${dataBase.replace(/\/?$/, '/')}${file}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && j && validateGeoBase(j).length === 0) setBase(j as GeoBase);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [dataBase, fetchImpl, file]);
  return base;
}

/**
 * Experiencia inmersiva (Fases 6A y 6H): el mapa ocupa la escena y las escenas de 6G son el eje de navegación.
 * Escena −1 = portada. El recorrido es GUIADO (se avanza a mano, escena por escena); no hay reproducción automática.
 */
export function Story({ data, dataBase, fetchImpl, territorialProvider }: Props) {
  const ed = data.editorial;
  const narrative = data.narrative;
  const reduced = useReducedMotion();
  const wide = useMediaQuery(WIDE_QUERY);
  const side = useMediaQuery(SIDE_QUERY) && !wide;
  const baseScenes = useMemo(() => ed && narrative ? buildScenes(ed, narrative, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources, data.places) : [], [ed, narrative, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources, data.places]);
  const entries = useMemo(() => buildUnifiedTimeline(baseScenes, data), [baseScenes, data]);
  // E17: «Escena k de T» sigue el orden cronológico real del recorrido y cuenta solo las escenas de cada modalidad (las de los seis capítulos; Malvinas es un hilo aparte).
  const scenes = useMemo(() => labelSequence(baseScenes, entries.flatMap((e) => (e.kind === 'scene' ? [e.sceneId] : []))), [baseScenes, entries]);
  const total = entries.length;
  const [temporal, dispatch] = useReducer(temporalReducer, undefined, () => {
    const base = initialTemporalState();
    const entry = resolveTemporalHash(window.location.hash, entries, scenes) ?? (!scenes.length ? entries[0] : null);
    if (!entry) return base;
    return entry.publication.status === 'excluded' && entry.kind === 'scene' && __BUILD_MODE__ !== 'public'
      ? temporalReducer(base, { type: 'inspect-excluded-scene', entry }) : temporalReducer(base, { type: 'select', entry });
  });
  const selection = temporal.selection;
  useEffect(() => {
    // Canonicaliza también enlaces antiguos o un corte inexistente al cargar/recargar.
    const params = new URLSearchParams(window.location.hash.slice(1));
    const source = params.get('fuente');
    const fecha = __BUILD_MODE__ !== 'public' ? params.get('fecha') : null;
    const canonical = entryHash(temporal.selection) + (source ? `${entryHash(temporal.selection) ? '&' : '#'}fuente=${encodeURIComponent(source)}` : '') + (fecha ? `${entryHash(temporal.selection) || source ? '&' : '#'}fecha=${encodeURIComponent(fecha)}` : '');
    if (window.location.hash !== canonical) window.history.replaceState(null, '', canonical || window.location.pathname + window.location.search);
    // Sólo inicial: los cambios posteriores pertenecen a navigate/popstate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* E19 · consulta directa de REVISIÓN (`#…&fecha=AAAA[-MM[-DD]]`): reemplaza la fecha de todas las capas a la vez y conserva la selección como
     énfasis narrativo. No existe en la compilación pública. Un valor no estructurado se ignora (nunca se extrae un año de un texto). */
  const leerFechaDirecta = () => {
    if (__BUILD_MODE__ === 'public') return null;
    const v = new URLSearchParams(window.location.hash.slice(1)).get('fecha');
    if (!v) return null;
    try { parseConsultaDirecta(v); return v; } catch { return null; }
  };
  const [fechaDirecta, setFechaDirecta] = useState<string | null>(leerFechaDirecta);
  useEffect(() => {
    const on = () => setFechaDirecta(leerFechaDirecta());
    window.addEventListener('hashchange', on); window.addEventListener('popstate', on);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const censusEntry = selection?.kind === 'census' ? selection : null;
  // Epílogo editorial: cierre del recorrido. No es una escena (sin cámara, lugares ni geometría propios) y su estado territorial es siempre «sin estado» (E3).
  const epilogue = selection?.kind === 'epilogue' ? selection : null;
  const selectedSceneId = selection?.kind === 'scene' ? selection.sceneId : selection?.kind === 'event' ? selection.sceneId : null;
  const scene = scenes.find((s) => s.id === selectedSceneId) ?? null;
  const index = scene?.index ?? -1;
  const activeIndex = entries.findIndex((e) => e.id === selection?.id || (e.kind === 'scene' && e.sceneId === selectedSceneId));
  const focusKey = selection?.kind === 'event' ? selection.eventId : null;
  const navigate = useCallback((entry: TimelineEntry | null, push = true, preserveSource = false) => {
    if (entry?.publication.status === 'excluded' && entry.kind === 'scene') {
      if (__BUILD_MODE__ === 'public') return;
      dispatch({ type: 'inspect-excluded-scene', entry });
    } else dispatch(entry ? { type: 'select', entry } : { type: 'cover' });
    // E19 · navegar a mano abandona la consulta directa de revisión (la URL nueva no la lleva).
    if (push) setFechaDirecta(null);
    const source = preserveSource ? new URLSearchParams(window.location.hash.slice(1)).get('fuente') : null;
    // Un cambio externo puede emitir popstate Y hashchange. Preservar su fecha evita que el segundo evento lea una URL ya vaciada.
    const fecha = !push && __BUILD_MODE__ !== 'public' ? new URLSearchParams(window.location.hash.slice(1)).get('fecha') : null;
    const want = entryHash(entry) + (source ? `${entryHash(entry) ? '&' : '#'}fuente=${encodeURIComponent(source)}` : '') + (fecha ? `${entryHash(entry) || source ? '&' : '#'}fecha=${encodeURIComponent(fecha)}` : '');
    if (window.location.hash !== want) window.history[push ? 'pushState' : 'replaceState'](null, '', want || window.location.pathname + window.location.search);
  }, []);
  const setFocusKey = useCallback((key: string | null) => {
    if (!scene) return;
    navigate(key ? focusEntry(scene, key) : entries.find((e) => e.kind === 'scene' && e.sceneId === scene.id) ?? null);
  }, [scene, entries, navigate]);
  const [guided, setGuided] = useState(true);
  const indicator: CensusIndicator = 'division';
  const [unitFocus, setUnitFocus] = useState<{ id: string | null; nonce: number } | null>(null);
  const focusNonce = useRef(0);
  const [fichaKey, setFichaKey] = useState<string | null>(null);
  // «Campeones del mundo»: capa opcional, apagada por defecto. Un SOLO estado de lectura (`championIdx`, −1 = antes del primer título) lo
  // comparten el desplazamiento del panel, la selección manual de años y las estrellas. Es independiente del año y la escena del recorrido.
  const championsOn = temporal.champions.enabled;
  const championIdx = temporal.champions.readingIndex;
  const setChampionIdx = useCallback((index: number) => dispatch({ type: 'champion-reading', index }), []);
  const [championRequest, setChampionRequest] = useState<{ i: number; n: number } | null>(null);
  const champions = useMemo(() => championsFrom(data.narrativeEvents), [data.narrativeEvents]);
  // 7T-E: «Campeones del mundo» es una capa autónoma: encuadra todo el territorio, no depende del año ni de la escena y retira lo que cuenta la escena (marcadores, lugares, cartografía de época).
  const champMode = championsOn && champions.length > 0;
  const [drawer, setDrawer] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('escena');
  const [announce, setAnnounce] = useState('');
  const cover = !selection;
  const drawerScene = scene ?? scenes[0]!;
  const malvinasSteps = scenes.filter((s) => s.kind === 'nested' && s.chapterId === 'cap-7');
  // E17: los contadores salen del conjunto EFECTIVO de escenas de esta modalidad (la compilación pública solo trae las aprobadas), no de los totales del paquete.
  const mainScenes = useMemo(() => scenes.filter((s) => s.chapterId !== 'cap-7').length, [scenes]);
  const chapterTotal = useMemo(() => new Set(scenes.filter((s) => s.chapterId !== 'cap-7').map((s) => s.chapterId)).size, [scenes]);
  const malvinasEntryId = scenes.find((s) => s.chapterId === 'cap-7')?.id ?? null;
  const threadIndex = malvinasSteps.findIndex((s) => s.id === scene?.id);
  // Vista local de revisión (contenido provisional con sus rótulos) o compilación pública (solo lo aprobado, sin la maquinaria de revisión)
  const buildKind = data.manifest.build ?? 'review';
  const review = buildKind === 'review';
  const reviewUI = review && !LOCAL_PRESENTATION;
  // E5-A: consulta documental explícita de un documento de referencia; se descarta al cambiar de selección (no persiste ni refecha nada).
  const [overviewReq, setOverviewReq] = useState(0);
  const [docRef, setDocRef] = useState<{ id: string; at: string | undefined } | null>(null);
  const docRefId = docRef && docRef.at === selection?.id ? docRef.id : null;
  useEffect(() => { if (docRef && docRef.at !== selection?.id) setDocRef(null); }, [docRef, selection?.id]);
  const territory = useTerritory(selection, temporal.revision, review, territorialProvider, docRefId);
  const provincesFile = data.manifest.files.provincialReference ?? (review ? PROVINCES_FILE : null);
  const provinces = useProvinceReference(dataBase, fetchImpl, provincesFile);
  // Base física: en la vista de revisión se pide siempre; en la compilación pública solo si el autor aprobó el componente (el manifiesto la declara).
  const geoBase = useGeoBase(dataBase, fetchImpl, data.manifest.files.geoBase ?? (review ? GEOBASE_FILE : null));
  // Los límites actuales y la presencia indígena son capas INDEPENDIENTES: cada interruptor solo gobierna la suya, y la elección
  // de la persona se conserva al pasar de una escena a otra. Sin decisión de la persona, las líneas actuales siguen la regla de fecha (ver abajo).
  // El esquema provisional de manchas es solo de la vista local de revisión: la compilación pública no lo incluye (ni los datos ni este camino).
  // En esa vista aparece solo en la escena que tiene régimen documentado (la anterior a la colonización) y se retira al salir de ella;
  // no se enciende a mano ni se reactiva sobre escenas posteriores.
  const areasPkg = __BUILD_MODE__ === 'public' ? undefined : data.narrativeAreas;
  const areas = useMemo(() => areasView(scene, areasPkg), [scene, areasPkg]);
  // En ANTES se usan las referencias documentadas; las manchas de diseño no representan pueblos.
  const areasOn = areas.available && areas.defaultOn && scene?.chapterId !== 'cap-1';
  // Fichas de evidencia indígena documentada: solo en la vista de revisión y sin ubicación en el mapa (no se promueven a publicables).
  const evidenceCards = useMemo(() => (__BUILD_MODE__ !== 'public' && review && !censusEntry ? evidenceCardsFor(scene, data.narrativeEvents, data.resources) : []), [review, censusEntry, scene, data.narrativeEvents, data.resources]);
  const settlements = useMemo(() => censusEntry ? [] : settlementsFor(scenes, index), [scenes, index, censusEntry]);
  // Localizaciones históricas (7B-1): lo que el catálogo dice de la escena en curso (referencias de hoy, fichas de región, cauce actual resaltado). Sin censo.
  const placeLayer = useMemo(() => {
    if (censusEntry || !data.places || !scene) return undefined;
    const pl = placeForScene(data.places, scene.id);
    if (!pl) return undefined;
    return { glyphs: placeGlyphs(data.places, scene.id), tags: placeTags(data.places, scene.id), river: pl.view?.highlightRiver ?? null };
  }, [censusEntry, data.places, scene]);

  // E7-P3: en la vista de revisión se leen los documentos de revisión; en la compilación pública, SOLO la proyección que el manifiesto declara (componente aprobado).
  const publicEstados = !review ? data.manifest.files.estados ?? null : null;
  /* E19 · UNA consulta temporal común (fecha de estado de la selección o consulta directa de revisión) para la capa administrativa, ciudades, sedes
     y conexiones; resuelta con el contrato parcial versionado `parcial-v1` (cada entidad con su mejor representación sustentable). */
  const estadoQ = useEstadoAtlas({ dataBase, fetchImpl, enabled: (__BUILD_MODE__ !== 'public' && review) || !!publicEstados, selection: champMode ? null : selection, compilacion: review ? 'revision' : 'publica', files: publicEstados ?? undefined, entries, fechaDirecta: champMode ? null : fechaDirecta, politica: 'parcial-v1' });
  const consulta = estadoQ.consulta;

  /* ── Lugares indígenas documentados (7B-2) ──
     La capa se activa por el período verificado de cada lugar (o al explorar); nunca dibuja áreas. «Localizar» desplaza la cámara con el mismo vuelo que cualquier encuadre
     y «Volver al encuadre anterior» devuelve la escena a su encuadre. */
  // E19: el período propio de la evidencia decide la admisibilidad, también en consultas censales/directas.
  // «Antes» conserva su índice de exploración BP; salir de ese contexto retira la exploración, no la evidencia CE vigente.
  const inAntes = !censusEntry && scene?.chapterId === 'cap-1' && !consulta.fecha;
  const antesFile = __BUILD_MODE__ !== 'public' && review ? 'antes/editorial.json' : data.manifest.files.antes ?? null;
  const antesCatalogo = useAntes(inAntes, dataBase, antesFile, fetchImpl);
  const antesRegiones = antesCatalogo.regiones;
  const [antesSelected, setAntesSelected] = useState<string | null>(null);
  const [antesOpen, setAntesOpen] = useState(false);
  const [antesHover, setAntesHover] = useState<string | null>(null);
  const selectAntes = useCallback((id: string) => { setAntesSelected(id); setAntesOpen(true); }, []);
  useEffect(() => { if (!inAntes) { setAntesSelected(null); setAntesOpen(false); } }, [inAntes]);
  const [indLayerSel, setIndLayer] = useState(false);
  const [indExploreSel, setIndExplore] = useState(false);
  const [indBadgesSel, setIndBadges] = useState(false);
  const [indSelectedSel, setIndSelected] = useState<string | null>(null);
  const [indFocusSel, setIndFocus] = useState<(ReturnType<typeof frameForSites> & { consultaClave: string }) | null>(null);
  const hasIndigenous = useMemo(() => indigenousPlaces(data.places).length > 0, [data.places]);
  const sceneSites = useMemo(() => sitesForConsulta(data.places, consulta, inAntes), [data.places, consulta, inAntes]);
  const indAvailable = !champMode && !epilogue && (inAntes || sceneSites.active.length > 0 || sceneSites.noPoint.length > 0 || sceneSites.contemporary.length > 0 || !!sceneSites.summary);
  const indLayer = indAvailable && indLayerSel;
  const indExplore = inAntes && indExploreSel;
  const indBadges = indAvailable && !!sceneSites.summary && indBadgesSel;
  const admisibleSeleccion = indSelectedSel && (inAntes || [...sceneSites.active, ...sceneSites.noPoint, ...sceneSites.contemporary].some(p => p.id === indSelectedSel));
  const indSelected = indAvailable && admisibleSeleccion ? indSelectedSel : null;
  const indFocus = indAvailable && indFocusSel?.consultaClave === consulta.clave ? indFocusSel : null;
  useEffect(() => { setIndExplore(false); setIndBadges(false); setIndSelected(null); setIndFocus(null); }, [inAntes]);
  const siteMarkers = useMemo<SiteMarker[]>(() => {
    if (!hasIndigenous || !indLayer) return [];
    const list = [...sceneSites.active.map((p) => ({ p, explore: false })), ...(indExplore ? sceneSites.explorable.map((p) => ({ p, explore: true })) : [])];
    return list.flatMap(({ p, explore }) => { const pt = sitePoint(p); return pt ? [{ id: p.id, name: p.name, at: pt.coordinates, category: p.indigenous!.category, explore, sensitive: p.indigenous!.protection.sensitive }] : []; });
  }, [hasIndigenous, indLayer, indExplore, sceneSites]);
  const selectSite = useCallback((id: string | null) => setIndSelected(id), []);
  const localizeSite = useCallback((id: string) => {
    const pl = data.places?.places.find((x) => x.id === id);
    const pt = pl ? sitePoint(pl) : null;
    if (pl && pt) setIndFocus({ ...frameForSites([{ id: pl.id, name: pl.name, at: pt.coordinates }]), consultaClave: consulta.clave });
  }, [data.places, consulta.clave]);
  const focusCluster = useCallback((ids: string[]) => {
    const pts = ids.flatMap((id) => { const m = siteMarkers.find((x) => x.id === id); return m ? [{ id, name: m.name, at: m.at }] : []; });
    if (pts.length) setIndFocus({ ...frameForSites(pts), consultaClave: consulta.clave });
  }, [siteMarkers, consulta.clave]);
  const badgeData = indBadges ? sceneSites.summary?.indigenous?.aggregate?.provinces ?? null : null;
  // Contorno actual: tenue mientras se cuenta la época colonial y las provincias; no debe dominar la escena.
  const refTone: 'faint' | 'normal' = !champMode && scene && scene.chapterOrder <= 4 ? 'faint' : 'normal';

  /* ── Geometría de REFERENCIA (única capa histórica-neutral que se dibuja) ── */
  const refLayer = useMemo(() => data.layers.find((l) => l.id === CURRENT_REFERENCE_LAYER_ID && l.geometry), [data.layers]);
  const selectedCut = data.census?.cortes.find((c) => c.layerId === censusEntry?.layerId) ?? null;
  // Conserva el marcador insular y la máscara gráfica provisional de Antes; no son el contorno actual.
  const legacyContextLayer = scene?.chapterId === 'cap-7' || areasOn ? data.layers.find(l => l.id === REFERENCE_LAYER_ID && l.geometry) : undefined;
  const censusLayer = data.layers.find((l) => l.id === selectedCut?.layerId);
  const refLayers = useMemo(() => [...new Map([refLayer, censusLayer, legacyContextLayer].filter((l): l is NonNullable<typeof l> => !!l).map((l) => [l.id, l])).values()], [refLayer, censusLayer, legacyContextLayer]);
  const { geometries, retry } = useLayerGeometries(dataBase, refLayers, data, fetchImpl);
  const g = refLayer ? geometries[refLayer.id] : undefined;
  const features = g?.status === 'ready' ? g.fc.features : null;
  const loadState = !refLayer ? 'error' : g?.status === 'ready' ? 'ready' : g?.status === 'error' ? 'error' : 'loading';
  const cut = selectedCut ?? censusByLayer(data)[REFERENCE_LAYER_ID];
  const legacyContextGeometry = legacyContextLayer ? geometries[legacyContextLayer.id] : undefined;
  const censusGeometry = censusLayer ? geometries[censusLayer.id] : undefined;
  const censusFC = censusGeometry?.status === 'ready' ? censusGeometry.fc : null;
  const unitRows = useMemo(() => censusFC ? censusUnitRows(censusFC) : [], [censusFC]);
  const selectUnit = useCallback((id: string | null, focus = false) => {
    dispatch({ type: 'unit', id });
    if (focus) setUnitFocus({ id, nonce: ++focusNonce.current });
  }, []);
  const omittedUnits = useMemo(() => omittedGeometryIds(selectedCut), [selectedCut]);
  const censusView: CensusMapView | undefined = selectedCut ? {
    layerId: selectedCut.layerId, fc: censusFC, status: censusGeometry?.status ?? 'loading',
    error: censusGeometry?.status === 'error' ? censusGeometry.message : undefined,
    selectedId: temporal.selectedUnitId, indicator, focusRequest: unitFocus, omitted: omittedUnits,
    onSelect: (id) => selectUnit(id), onOpen: () => { setDrawer(true); setTab('censo'); }, onRetry: () => retry(selectedCut.layerId),
  } : undefined;
  const onOpenCensos = () => navigate(entries.find((e) => e.kind === 'census') ?? null);
  /* R2-B2: atribución administrativa del corte (reconstrucción retrospectiva). En la compilación pública solo se pide si el manifiesto declara el archivo aprobado. */
  /* R2-C/E4: el estado territorial de CUALQUIER selección (escena, acontecimiento, corte, epílogo) lo decide una sola consulta al resolutor temporal (E1+E2+E3);
     el portador elegido por esa consulta es el único que se dibuja. Solo en la vista de revisión: la compilación pública no pide ni resuelve el catálogo de estados
     (sigue el camino del manifiesto aprobado, solo para los cortes censales). Si los documentos de estados no se pueden leer, se conserva el comportamiento previo. */
  const estadoActivo = estadoQ.status === 'loading' || estadoQ.status === 'ready';
  // El portador solo existe para el visor si su archivo viaja (revisión: siempre; público: solo los cortes que el manifiesto declara).
  const portadorDeclarado = (corte: number) => review || !!data.manifest.files.jurisdicciones?.[String(corte)];
  const estadoCrudo = champMode ? null : estadoQ.vista;
  const estado = estadoCrudo?.portador && !portadorDeclarado(estadoCrudo.portador.corte) ? sinGeometriaDisponible(estadoCrudo) : estadoCrudo;
  const complementary = useMemo(() => continuityReferences(estado).flatMap(r => { const file = review ? `geo/jurisdicciones/${r.corte}.json` : data.manifest.files.jurisdicciones?.[String(r.corte)];return file?[{...r,file}]:[]; }), [estado, review, data.manifest.files.jurisdicciones]);
  const portador = estado?.portador ?? null;
  const legacyYear = selectedCut ? selectedCut.year : null;
  const legacyFile = legacyYear !== null && (ATTRIBUTION_CUTS as readonly number[]).includes(legacyYear) ? (data.manifest.files.jurisdicciones?.[String(legacyYear)] ?? (__BUILD_MODE__ !== 'public' && review ? attributionFile(legacyYear) : null)) : null;
  const attrYear = estadoActivo ? portador?.corte ?? null : legacyYear;
  const attrFile = estadoActivo ? (portador ? (review ? portador.archivo : data.manifest.files.jurisdicciones?.[String(portador.corte)] ?? null) : null) : legacyFile;
  const attributionDoc = useAttribution(dataBase, fetchImpl, attrYear, attrFile).doc;
  /* E5-A: mientras se consulta a pedido un documento de referencia, la reconstrucción censal no se superpone (una capa histórica a la vez); el estado resuelto sigue informado en el HUD y el panel. */
  const attribution = docRefId ? null : attributionDoc;
  /* Continuidad 1991–2026: sin atribución histórica, la referencia contemporánea aparece por fecha de consulta posterior a 1994 y en el epílogo; la decisión de la persona prevalece. Es aproximada y contemporánea, no de época. */
  const porDefecto = referenciaPorDefecto({ atribucion: !!attribution, epilogo: !!epilogue, desde: fechaDeConsulta(consulta)?.desde ?? null });
  const showProvinces = referenciaVisible(temporal.currentReferenceEnabled, porDefecto);
  const attributionUse = attribution && portador && estado?.fecha ? { uso: portador.uso, fecha: estado.fecha.texto } : null;
  // E19 · grupos dibujables del portador elegido (contrato parcial): rellenos y líneas compatibles; null = archivo completo (legado / público sin estados).
  const attributionGroupKey = useMemo(() => {
    if (!attribution || !estado?.parcial || !portador || attribution.corte !== portador.corte) return null;
    const conocidos = new Set(estado.parcial.gruposConocidos);
    // Un grupo del archivo sin estado en el catálogo (p. ej. Martín García en 1895, «no se atribuye») solo se dibuja en la observación exacta de su censo.
    const sinEstado = portador.uso === 'observacion_exacta' ? attribution.features.map((f) => f.properties.id).filter((id) => !conocidos.has(id)) : [];
    return JSON.stringify([...new Set([...estado.parcial.grupos, ...sinEstado])].sort());
  }, [attribution, estado?.parcial, portador]);
  // F6C: el mismo conjunto dibujable conserva identidad entre consultas. La fecha sigue resolviéndose arriba;
  // solo se evita invalidar los trazados y la comparación de límites actuales por un Set nuevo equivalente.
  const attributionGroups = useMemo<ReadonlySet<string> | null>(() => attributionGroupKey === null ? null : new Set<string>(JSON.parse(attributionGroupKey)), [attributionGroupKey]);
  const estadoHud = estadoHudTexto(estado);
  /* E4-D: el piloto territorial local solo dibuja lo que se puede aplicar a la fecha consultada (vigencia documentada o año del propio documento). Una referencia anterior que
     simplemente «sigue en pie» (p. ej. 1852 durante 1869 o 1970) no se muestra: no hay respaldo para esa fecha. El resultado depende solo de la selección, no del orden de navegación. */
  const drawnTerritory = useMemo(() => applicableDrawings(territory.drawings), [territory.drawings]);
  /* E5-A: cuando se explora un estado histórico (atribución del resolutor o documento de referencia), el contorno actual cede protagonismo: queda como referencia tenue, no como figura. */
  const mapTone: 'faint' | 'normal' = refTone === 'faint' || attribution || (drawnTerritory.length > 0 && !champMode) ? 'faint' : 'normal';

  /* El interruptor AGREGA los límites actuales que no caen sobre una línea histórica ya dibujada; nunca sustituye la atribución ni dibuja dos veces el mismo trazo. */
  const currentExtra = useMemo(() => (attribution && provinces && showProvinces ? currentLinesNotDrawn(provinces.lines, arcosDibujables(attribution.arcos, attributionGroups)) : null), [attribution, provinces, showProvinces, attributionGroups]);

  /* E18 · capas históricas del mapa (organizaciones con sede, asentamientos persistentes, vínculos esquemáticos). Dependen SOLO de la selección
     (fecha y escena): avanzar, retroceder, saltar o volver de un corte censal da el mismo mapa. En la vista de revisión se pide siempre; en la
     compilación pública solo si el manifiesto lo declara (hoy no pertenece a ningún componente aprobable, de modo que no viaja). */
  const territoriosFile = ((data.manifest.files as Record<string, unknown>).territorios as string | undefined) ?? (__BUILD_MODE__ !== 'public' && review ? TERRITORIOS_FILE : null);
  const territorios = useTerritorios(dataBase, fetchImpl, territoriosFile);
  const fechaMapa = useMemo(() => fechaDeConsulta(consulta), [consulta]);
  // E19 · acontecimientos de la escena posteriores a la fecha consultada: no se muestran como ocurridos (su escena los sigue contando en el texto).
  const futuros = useMemo(() => acontecimientosFuturos(censusEntry || epilogue ? null : scene, fechaMapa, estadoQ.tiempos, consulta.origen.tipo === 'consulta_directa' ? null : focusKey), [censusEntry, epilogue, scene, fechaMapa, estadoQ.tiempos, consulta.origen.tipo, focusKey]);
  const futurePoints = useMemo(() => {
    if (!scene || !futuros.size) return new Set<string>();
    const vivos = new Set(scene.events.filter((e) => !futuros.has(e.key) && e.frame?.kind === 'point').map((e) => (e.frame as { pointId: string }).pointId));
    return new Set(scene.events.filter((e) => futuros.has(e.key) && e.frame?.kind === 'point').map((e) => (e.frame as { pointId: string }).pointId).filter((id) => !vivos.has(id)));
  }, [scene, futuros]);
  const sceneCityPoints = useMemo(() => settlements.filter((c) => c.kind === 'scene' && !futurePoints.has(c.pointId)).map((c) => c.pointId), [settlements, futurePoints]);
  // E19 · representación administrativa POR ENTIDAD (contrato parcial): una sede cede su lugar solo a la atribución dibujada de su propia entidad.
  const representacion = useMemo(() => {
    if (!estado?.parcial) return undefined;
    const drawn = new Set(attributionGroups ?? []);
    return new Map<string, RepresentacionEntidad>(estado.parcial.entidades.map((e) => [e.entidad, e.representacion === 'atribucion' && e.grupo && drawn.has(e.grupo) ? 'atribucion' : 'sin_atribucion_dibujada']));
  }, [estado?.parcial, attributionGroups]);
  const historical = useMemo(() => {
    if (!territorios || champMode) return null;
    const lugares = !censusEntry && scene && data.places ? data.places.places.filter((p) => p.sceneIds.includes(scene.id)).map((p) => p.id) : [];
    return capasEnConsulta(territorios, fechaMapa, contextoDeEscena(censusEntry || epilogue ? null : scene, focusKey, { lugaresEnEscena: lugares, puntosDeAcontecimiento: sceneCityPoints, atribucion: !!attribution, futuros, representacion: representacion ?? new Map() }));
  }, [territorios, champMode, censusEntry, epilogue, scene, focusKey, data.places, fechaMapa, sceneCityPoints, attribution, futuros, representacion]);
  // Con las capas históricas, la persistencia de las ciudades la decide su vigencia (fundación, traslado, abandono) para la fecha consultada; la escena
  // solo agrega sus acontecimientos YA ocurridos en esa fecha (capa 4, encima). E19 · sin ellas (p. ej. compilación pública sin ese componente) las
  // ciudades «heredadas» de escenas anteriores NO se muestran: sin vigencia verificable, un marcador de fundación no es una ciudad activa (caso 1776:
  // Gaboto/Sancti Spíritu y Santa Fe la Vieja); se conservan solo los lugares que nombra la escena.
  // E19 · clasificación visual explícita, sin inferir batallas o instituciones del título.
  const visualPoints = useMemo(() => {
    const porEvento = new Map((territorios?.acontecimientosVisuales ?? []).map((a) => [a.evento, a]));
    const puntos = new Map<string, 'batalla' | 'politico' | null>();
    for (const e of scene?.events ?? []) {
      const a = porEvento.get(e.key);
      if (!a || futuros.has(e.key) || (focusKey && e.key !== focusKey)) continue;
      const icon = a.codigo === 'BT' ? 'batalla' : a.codigo === 'IN' ? 'politico' : null;
      // Si comparten localidad sin foco, el combate conserva su insignia sobre el contexto urbano.
      if (!puntos.has(a.ancla) || icon === 'batalla') puntos.set(a.ancla, icon);
    }
    return puntos;
  }, [territorios, scene, futuros, focusKey]);
  const mapSettlements = useMemo(() => settlements.filter((c) => c.kind === 'scene' && !futurePoints.has(c.pointId)).map((c) => visualPoints.has(c.pointId) ? { ...c, icon: visualPoints.get(c.pointId)! } : c), [settlements, futurePoints, visualPoints]);
  // E19 · FC: esquema de dirección general (sin ruta) de una expedición documentada con origen y región nombrados.
  const esquema = useMemo(() => (champMode || censusEntry || epilogue ? null : esquemaDeDireccion(scene, focusKey, futuros, territorios?.expediciones)), [champMode, censusEntry, epilogue, scene, focusKey, futuros, territorios]);
  const processes = useMemo(() => narrativeProcesses({ scene: champMode || censusEntry || epilogue ? null : scene, focusKey, futuros, doc: territorios, historical, geoBase, fecha: fechaMapa }), [champMode, censusEntry, epilogue, scene, focusKey, futuros, territorios, historical, geoBase, fechaMapa]);
  const diagram = useMemo(() => earlyDiagram(champMode || censusEntry || epilogue ? null : scene, focusKey, futuros, territorios, fechaMapa), [champMode, censusEntry, epilogue, scene, focusKey, futuros, territorios, fechaMapa]);
  const visualFrame = useMemo(() => processFrame(processes, historical, !!focusKey), [processes, historical, focusKey]);

  /* ── Navegación ── */
  const goTo = useCallback((i: number) => navigate(i < 0 ? null : entries[Math.min(total - 1, i)] ?? null), [entries, total, navigate]);
  const goId = useCallback((id: string) => {
    const r = resolveSceneId(scenes, id);
    if (r) navigate(entries.find((e) => e.kind === 'scene' && e.sceneId === scenes[r.index]!.id) ?? null);
  }, [scenes, entries, navigate]);
  const prev = useCallback(() => goTo(Math.max(0, activeIndex - 1)), [goTo, activeIndex]);
  const next = useCallback(() => goTo(Math.min(total - 1, activeIndex + 1)), [goTo, activeIndex, total]);

  const focusEvent = scene && focusKey ? (scene.events.find((e) => e.key === focusKey) ?? null) : null;
  const ficha = scene && (focusKey ?? fichaKey) ? (scene.events.find((e) => e.key === (focusKey ?? fichaKey)) ?? null) : null;
  const evPkg = data.narrativeEvents;
  const tabs = drawerTabs({ fichaOpen: !!ficha, symbols: !!scene?.symbols && !!evPkg, readings: !!scene && scene.readings.length > 0 && !!evPkg, resources: !!scene && scene.resources.length > 0 && !!data.resources, period: !scene || !!ed?.periods.some((p) => p.id === scene.periodId), cultural: championsOn && !!evPkg && champions.length > 0, cover: cover || !!epilogue, census: !!censusEntry });
  const activeTab: DrawerTab = tab === 'ia' || tabs.some((t) => t.id === tab) ? tab : tabs[0]!.id;
  // La cámara sigue al acontecimiento en foco si tiene destino 6I; si no, se queda donde está la escena.
  const eventFrame = focusEvent && !futuros.has(focusEvent.key) ? focusEvent.frame : null;
  // En pantallas angostas el chip solo aparece cuando la escena tiene un lugar con punto (o se está explorando): así las escenas sin lugares, como la secuencia del Barco, conservan su encuadre y sus fichas.
  const showSites = hasIndigenous && indAvailable && !!data.places;
  const sitesDock = showSites && data.places && !champMode ? (
    <SitesDock
      pkg={data.places}
      sites={sceneSites}
      explorationAvailable={inAntes}
      layerOn={indLayer}
      onLayer={(on) => { setIndLayer(on); if (!on) { setIndExplore(false); setIndSelected(null); setIndFocus(null); } }}
      explore={indExplore}
      onExplore={(on) => { setIndExplore(on); if (on) setIndLayer(true); }}
      selectedId={indSelected}
      onSelect={selectSite}
      localized={!!indFocus && indFocus.pointId === indSelected}
      focused={!!indFocus}
      onLocalize={localizeSite}
      onBack={() => setIndFocus(null)}
      badgesOn={indBadges}
      onBadges={setIndBadges}
      badgesAvailable={!!provinces}
      review={reviewUI}
    />
  ) : undefined;
  // Seleccionar una ficha no amplía una referencia imprecisa ni retira a las demás del encuadre.
  const frame: FrameSpec = champMode ? { kind: 'overview' } : indFocus ?? visualFrame ?? eventFrame ?? scene?.frame ?? { kind: 'overview' };
  const processFraming = !!visualFrame && !indFocus && !champMode;
  const sceneKey = champMode ? 'campeones' : censusEntry ? censusEntry.id : epilogue ? 'epilogo' : scene ? (indFocus ? `${scene.id}:sitio:${indFocus.pointId}` : visualFrame ? `${scene.id}:proceso:${visualFrame.pointId}` : eventFrame ? `${scene.id}:${focusEvent!.key}` : scene.id) : 'portada';
  const usesPoints = frame.kind === 'point';

  useEffect(() => {
    const on = () => navigate(resolveTemporalHash(window.location.hash, entries, scenes), false, true);
    window.addEventListener('hashchange', on); window.addEventListener('popstate', on);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on); };
  }, [entries, scenes, navigate]);
  useEffect(() => {
    document.title = (LOCAL_PRESENTATION ? 'Presentación local — no publicable · ' : '') + (selection ? `${selection.title} — Un territorio en el tiempo` : 'Un territorio en el tiempo — cómo se formó la Argentina');
    setAnnounce(selectedCut ? `${selectedCut.year}. ${selectedCut.tituloVisible}. ${selectedCut.entities} unidades. ${selectedCut.etiquetaCorta}` : epilogue ? `Epílogo. ${epilogue.anchor.label}. ${epilogue.title}.` : scene ? `${scene.position}. ${scene.chapterId === 'cap-7' ? 'Hilo de Malvinas' : `Capítulo ${scene.chapterOrder} de ${scene.chapterCount}`}. ${scene.dateLine}. ${scene.title}.${__BUILD_MODE__ !== 'public' && reviewUI ? ' Propuesta en revisión.' : ''}` : '');
  }, [selection, scene, selectedCut, epilogue, review]);
  useEffect(() => { setFichaKey(null); setUnitFocus(null); setIndFocus(null); setIndSelected(null); }, [selectedSceneId, censusEntry?.id]);

  /* ── Foco y teclado ── */
  const hudRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  const toggleDrawer = useCallback(() => setDrawer((o) => !o), []);
  const toggleChampions = useCallback(() => dispatch({ type: 'champions', enabled: !championsOn }), [championsOn]);
  // Estrella elegida a mano: actualiza el estado único y pide al panel (si está abierto) que se desplace a ese campeonato
  const pickChampion = useCallback((i: number) => {
    setChampionIdx(i);
    setChampionRequest((r) => ({ i, n: (r?.n ?? 0) + 1 }));
  }, []);
  const openTab = useCallback((t: DrawerTab) => {
    setTab(t);
    setDrawer(true);
  }, []);
  const openFicha = useCallback((key: string) => {
    setFichaKey(key);
    openTab('ficha');
  }, [openTab]);
  useEffect(() => {
    let raf = 0;
    if (drawer && !wasOpen.current) {
      raf = requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }));
    }
    if (!drawer && wasOpen.current) {
      const back = document.querySelector<HTMLElement>('[data-testid="open-context"]') ?? document.querySelector<HTMLElement>('[data-testid="attr-more"]');
      if (drawerRef.current?.contains(document.activeElement)) back?.focus({ preventScroll: true });
    }
    wasOpen.current = drawer;
    // Si el cajón se cierra antes de que el foco entre, no se lo debe llevar a un cajón ya cerrado
    return () => cancelAnimationFrame(raf);
  }, [drawer]);
  // Al cambiar de escena se descarta la ficha elegida a mano (pertenece a la escena anterior).
  useEffect(() => setFichaKey(null), [index]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (e.key === 'Escape') {
        if (drawer) {
          e.preventDefault();
          setDrawer(false);
        }
        return;
      }
      if (el?.closest('input, select, textarea, [contenteditable="true"], [role="tablist"]')) return;
      const inDrawer = !!el?.closest('.sx-drawer');
      const keys: Record<string, () => void> = {
        ArrowRight: next, ArrowLeft: prev,
        ...(inDrawer ? {} : { PageDown: next, PageUp: prev, Home: () => goTo(0), End: () => goTo(total - 1) }),
      };
      const fn = keys[e.key];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [drawer, goTo, next, prev, total]);

  /* ── Márgenes de la cámara: la cámara compone sobre lo que la interfaz deja libre ── */
  const [insets, setInsets] = useState<Insets>({ top: 56, right: 72, bottom: 150, left: 40 });
  const [railH, setRailH] = useState(0);
  const legendRef = useRef<HTMLDivElement>(null);
  const [legendH, setLegendH] = useState(0);
  // 7D-S1: la atribución se parte en varias líneas (nunca se recorta); la línea de tiempo cede esa altura extra.
  const attrRef = useRef<HTMLParagraphElement>(null);
  const [attrX, setAttrX] = useState(0);
  const champRef = useRef<HTMLDivElement>(null);
  const champPanelRef = useRef<HTMLElement>(null);
  const [champBox, setChampBox] = useState({ top: 56, left: 40, right: 72, panelRight: 72, panelTop: 120, panelW: 300, panelMaxH: 420 });
  const [obstacles, setObstacles] = useState<Array<[number, number, number, number]>>([]);
  const measure = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const top = topRef.current?.getBoundingClientRect().bottom ?? 0;
    const rail = railRef.current?.getBoundingClientRect();
    const railTop = rail && rail.height > 0 ? rail.top : vh - 110;
    // En pantallas angostas el panel de Campeones ocupa el lugar del texto de la escena (que se retira mientras la capa está activa)
    const text = (champMode && !wide && champPanelRef.current ? champPanelRef.current : !guided ? null : cover ? coverRef.current : hudRef.current)?.getBoundingClientRect();
    // offsetWidth/offsetHeight no dependen de la transformación de entrada del cajón: sirven aunque aún esté deslizándose
    const drawerW = drawerRef.current?.offsetWidth ?? 0;
    const sheetH = drawerRef.current?.offsetHeight ?? 0;
    const ctlW = document.querySelector<HTMLElement>('[data-testid="story-controls"]')?.offsetWidth ?? 0;
    const ins: Insets = wide
      ? {
          top: top + 8,
          bottom: Math.max(0, vh - railTop + 12),
          left: text && text.width > 0 ? Math.min(vw * 0.6, text.right + 16) : 40,
          // la columna de controles queda a la derecha del mapa: la cámara compone a su izquierda
          right: Math.min(vw * 0.5, (drawer ? drawerW + 20 : Math.min(64, Math.max(20, vw * 0.034))) + ctlW + 14),
        }
      : {
          // la fila de controles del mapa queda arriba: la cámara compone por debajo
          top: Math.max(top + 4, (document.querySelector('[data-testid="story-controls"]')?.getBoundingClientRect().bottom ?? 0) + 6, (document.querySelector('[data-testid="indigenous-dock"]')?.getBoundingClientRect().bottom ?? 0) + 6),
          // E17: en la composición «de costado» el texto ocupa una columna a la izquierda y la cámara compone a su derecha, por encima de la línea de tiempo
          left: side && !drawer && text && text.width > 0 ? Math.round(text.right + 8) : 8,
          right: 8,
          bottom: side && !drawer ? Math.max(0, vh - railTop + 8) : drawer ? Math.round((rail?.height ?? 0) + sheetH + 8) : text && text.height > 0 ? Math.max(0, vh - text.top + 4) : Math.max(0, vh - railTop + 8),
        };
    // Las estrellas de «Campeones del mundo» flotan arriba de la zona libre; en pantallas anchas el panel de lectura ocupa el Atlántico, a la derecha del mapa.
    // La cámara compone Argentina completa entre el texto de la escena, las estrellas (arriba) y el panel (derecha).
    const champH = champRef.current ? Math.round(champRef.current.getBoundingClientRect().height) : 0;
    const panelW = Math.round(Math.min(330, Math.max(250, vw * 0.23)));
    const panelRight = Math.round(ins.right);
    const lgTop = legendRef.current?.getBoundingClientRect().top ?? vh;
    // V3: el encuadre de un proceso no coloca sus extremos o sedes bajo la leyenda de escritorio.
    if (wide && (processFraming || !!diagram) && (legendRef.current?.getBoundingClientRect().height ?? 0) > 0 && lgTop > ins.top + 120) ins.bottom = Math.max(ins.bottom, vh - lgTop + 18);
    if (champMode && wide) ins.right += panelW + 12;
    const panelTop = Math.round(ins.top + 40);
    setChampBox((cur) => {
      const nb = { top: Math.round(ins.top), left: Math.round(ins.left), right: Math.round(ins.right), panelRight, panelTop, panelW, panelMaxH: Math.max(160, Math.min(510, Math.round(lgTop - panelTop - 12))) };
      return (Object.keys(nb) as Array<keyof typeof nb>).every((k) => cur[k] === nb[k]) ? cur : nb;
    });
    // Lo que la interfaz superpone al mapa (controles, evidencia y leyenda): ni marcadores ni rótulos se dibujan debajo
    const covers: Array<[number, number, number, number]> = [];
    // E17: en la composición apilada el texto de la escena (o la portada) también tapa el mapa: los rótulos del mapa no se dibujan debajo de él.
    for (const id of ['story-controls', 'indigenous-dock', 'map-reference-note', 'early-process-diagram', ...(wide ? [] : ['hud', 'cover'])]) {
      const r = document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) covers.push([Math.round(r.left) - 8, Math.round(r.top) - 8, Math.round(r.right) + 8, Math.round(r.bottom) + 8]);
    }
    setObstacles((cur) => (cur.length === covers.length && cur.every((c, i) => c.every((v, j) => v === covers[i]![j])) ? cur : covers));
    if (wide && diagram) { const b = document.querySelector('[data-testid="early-process-diagram"]')?.getBoundingClientRect(); if(b && b.height>0) ins.top = Math.max(ins.top,b.bottom+18); }
    if (champH > 0) ins.top += champH + 6;
    const r: Insets = { top: Math.round(ins.top), right: Math.round(ins.right), bottom: Math.round(ins.bottom), left: Math.round(ins.left) };
    setInsets((cur) => (sameInsets(cur, r) ? cur : r));
    if (rail && rail.height > 0) setRailH((cur) => (Math.round(rail.height) === cur ? cur : Math.round(rail.height)));
    const lg = legendRef.current?.getBoundingClientRect();
    if (lg) setLegendH((cur) => (Math.round(lg.height) === cur ? cur : Math.round(lg.height)));
    const at = attrRef.current;
    if (at) {
      const line = parseFloat(getComputedStyle(at).lineHeight) || 12;
      const extra = Math.max(0, Math.round(at.getBoundingClientRect().height - line));
      setAttrX((cur) => (cur === extra ? cur : extra));
    }
  }, [wide, side, drawer, cover, guided, champMode, processFraming, diagram?.kind, diagram?.nodes.length]);
  useLayoutEffect(() => {
    measure();
  }, [measure, index, scene?.id, championsOn]);
  // La columna de controles, la leyenda y la evidencia se desplazan con el cajón: se vuelve a medir cuando termina de deslizarse.
  useEffect(() => {
    const id = window.setTimeout(measure, 650);
    return () => window.clearTimeout(id);
  }, [measure, drawer]);
  useEffect(() => {
    window.addEventListener('resize', measure);
    if (typeof ResizeObserver === 'undefined') return () => window.removeEventListener('resize', measure);
    const ro = new ResizeObserver(measure);
    for (const el of [hudRef.current, coverRef.current, railRef.current, topRef.current, legendRef.current, attrRef.current, champRef.current, champPanelRef.current, document.querySelector('[data-testid="story-controls"]'), document.querySelector('[data-testid="indigenous-dock"]'), document.querySelector('[data-testid="early-process-diagram"]')]) if (el) ro.observe(el);
    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, [measure, cover, scene?.id, championsOn]);

  const description = selectedCut ? `${selectedCut.tituloVisible}. ${selectedCut.etiquetaCorta}. ${unitRows.length} unidades cargadas. Sin fronteras políticas históricas.${attribution ? ' El mapa muestra atribuciones administrativas reconstruidas de forma retrospectiva dentro del contorno actual; no son fronteras de la época.' : ''}` : scene
    ? `Mapa de referencia con el contorno actual del país${showProvinces && provinces ? ' y las divisiones provinciales actuales' : ''}${__BUILD_MODE__ !== 'public' && areasOn ? ', y un prototipo interno de diseño (manchas sin respaldo documental, que no representan a ningún pueblo)' : ''}${settlements.length > 0 ? `, con ${settlements.length} ${settlements.length === 1 ? 'ciudad' : 'ciudades'} de referencia` : ''}. No muestra fronteras ni jurisdicciones de la época.${historical?.ciudades.length ? ` Ciudades existentes en la fecha: ${historical.ciudades.filter((c) => c.estado === 'vigente').length}.` : ''}${historical?.organizaciones.length ? ` Organizaciones de época indicadas solo por su sede: ${[...new Set(historical.organizaciones.map((o) => o.nombre))].join(', ')}.` : ''} ${scene.title}. ${
        scene.place.framed ? `La cámara encuadra de forma aproximada: ${scene.place.label}.` : 'Sin cartografía verificada para esta escena; vista general.'
      }`
    : 'Mapa de referencia con el contorno actual de la Argentina, solo para orientarse; no muestra fronteras de ninguna época.';
  const tone = scene?.tone ?? (epilogue ? 7 : 3);

  // «Campeones del mundo»: interruptor discreto. En escritorio encabeza la columna de controles del mapa; en pantallas angostas queda en la barra superior.
  const championsSwitch = champions.length > 0 ? (
    <label className="sx-switch sx-top__champions" data-on={championsOn} title="Capa opcional, apagada por defecto: tres estrellas que se encienden al leer los campeonatos. No cambia la historia territorial.">
      <input type="checkbox" role="switch" checked={championsOn} onChange={toggleChampions} data-testid="champions-toggle" />
      <span className="sx-switch__track" aria-hidden="true" />
      <span className="sx-switch__label"><span className="sx-long">Campeones del mundo</span><span className="sx-short">Campeones</span></span>
    </label>
  ) : null;

  return (
    <BibliographyProvider data={data} geoBase={geoBase} dataBase={dataBase}>
    <BuildKindContext.Provider value={buildKind}>
    <div className="sx on-night" data-antes-catalogo={inAntes && antesRegiones.length > 0} data-wide={wide} data-side={side} data-tone={tone} data-cover={cover} data-exploring={!guided} data-drawer={drawer} data-mode={censusEntry ? 'censos' : epilogue ? 'epilogo' : 'historia'} data-period={selectedCut?.periodId} data-guided={guided} data-champions={champMode} data-scene={scene?.id ?? 'portada'} data-reduced={reduced} data-provinces={showProvinces} data-provincias-era={showProvinces && porDefecto ? 'contemporary' : undefined} data-testid="story" data-temporal-id={selection?.id ?? 'cover'} data-consulta={consulta.fecha ? `${consulta.fecha.desde}..${consulta.fecha.hasta}` : 'sin-fecha'} data-consulta-origen={consulta.origen.tipo} style={railH || legendH || attrX ? ({ ...(railH ? { '--rail-h': `${railH}px` } : {}), ...(legendH ? { '--legend-real-h': `${legendH}px` } : {}), ...(attrX ? { '--attr-x': `${attrX}px` } : {}) } as CSSProperties) : undefined}>
      <div className="sx-bg" aria-hidden="true" />
      <main id="map-region" className="sx-stage" aria-label="Escena de la historia" tabIndex={-1}>
        <StoryMap
          territory={champMode ? [] : drawnTerritory}
          census={champMode ? undefined : censusView}
          attribution={champMode ? null : attribution}
          attributionUse={champMode ? null : attributionUse}
          attributionGroups={champMode ? null : attributionGroups}
          attributionContrato={estado?.parcial ? estado.parcial.contrato : null}
          currentExtra={champMode ? null : currentExtra}
          freeExploration={!guided}
          onToggleGuided={() => setGuided((value) => !value)}
          features={features}
          legacyContextFeatures={legacyContextGeometry?.status === 'ready' ? legacyContextGeometry.fc.features : undefined}
          loadState={loadState}
          errorMessage={g?.status === 'error' ? g.message : undefined}
          onRetry={() => refLayer && retry(refLayer.id)}
          sceneKey={sceneKey}
          frame={frame}
          insets={insets}
          reducedMotion={reduced}
          description={description + (processes.length ? ` Énfasis cartográfico: ${[...new Set(processes.map((p) => `${p.label}. ${p.precision}`))].join('; ')}.` : '')}
          highlightMalvinas={!champMode && !!scene && scene.chapterId === 'cap-7' && frame.kind !== 'overview'}
          compact={!wide}
          provinces={provinces}
          provincesOffered={!!provincesFile}
          showProvinces={showProvinces}
          onToggleProvinces={() => dispatch({ type: 'current-reference', enabled: !showProvinces })}
          refTone={mapTone}
          areas={areas}
          areasOn={areasOn && !champMode && !inAntes}
          controlsExtra={wide ? championsSwitch : undefined}
          overviewRequest={overviewReq}
          reviewControls={__BUILD_MODE__ !== 'public' && reviewUI && !champMode && territory.documents.length ? <DocRefControl docs={territory.documents} selected={docRefId} onSelect={(id) => { setDocRef(id ? { id, at: selection?.id } : null); if (id) setOverviewReq((n) => n + 1); }} /> : undefined}
          settlements={champMode ? [] : mapSettlements}
          historical={historical}
          processes={inAntes && antesRegiones.length ? [] : processes}
          continuity={{items: complementary, dataBase, fetchImpl}}
          obstacles={obstacles}
          geoBase={geoBase}
          placeLayer={champMode ? undefined : placeLayer}
          sites={hasIndigenous && indAvailable && !champMode ? { markers: siteMarkers, selectedId: indSelected, onSelect: selectSite, onCluster: focusCluster, badges: badgeData } : undefined}
          antes={inAntes && !champMode ? { regiones: antesRegiones, conjuntos: antesCatalogo.conjuntos, selected: antesSelected, hovered: antesHover, onSelect: selectAntes, onHover: setAntesHover, open: antesOpen } : undefined}
        />
        {inAntes && !champMode && <AntesPanel regiones={antesRegiones} conjuntos={antesCatalogo.conjuntos} editorial={antesCatalogo.editorial} selected={antesSelected} hovered={antesHover} onHover={setAntesHover} onSelect={selectAntes} open={antesOpen} onOpenChange={setAntesOpen} />}
        {esquema && !cover && !diagram && !processes.some((p) => p.maritimeDirection || p.landDirection || p.basis.startsWith('referencia-regional:')) && <EsquemaDireccion esquema={esquema} style={{ left: insets.left + 12, top: insets.top + 10, maxHeight: wide ? undefined : `max(36px, calc(100dvh - ${insets.top + insets.bottom + 20}px))` }} />}
        {diagram && !cover && wide && <EarlyProcessDiagram diagram={diagram} style={{ left: insets.left + 12, top: 86, maxWidth: `calc(100% - ${insets.left + insets.right + 24}px)` }} />}
        <div className="sx-vignette" aria-hidden="true" />
        <div className="sx-grain" aria-hidden="true" />

        <header className="sx-top" ref={topRef}>
          <button type="button" className="sx-wordmark" onClick={() => goTo(-1)} data-testid="wordmark" aria-label="Un territorio en el tiempo: volver a la portada">
            Un territorio <em>en el tiempo</em>
          </button>
          {__BUILD_MODE__ !== 'public' && reviewUI && (
            <p className="sx-status" data-testid="build-status">
              <span aria-hidden="true">◌</span> <span className="sx-status__long">Vista local de revisión · contenido provisional</span>
              <span className="sx-status__short">En revisión</span>
            </p>
          )}
          {malvinasEntryId && (
            <button type="button" className="sx-btn sx-btn--ghost sx-top__malvinas" onClick={() => goId(malvinasEntryId)} data-testid="malvinas-access">
              Malvinas
            </button>
          )}
          {!wide && championsSwitch}
          {/* E18: acceso a la declaración «Sobre este atlas» en la barra superior (en móvil está en la portada y en el cajón). */}
          {wide && <SobreEsteAtlasButton className="sx-btn sx-btn--ghost sx-top__about" testid="about-open-top" />}
          <BibliographyAccess />
        </header>

        {cover ? (
          <Cover
            review={reviewUI}
            ref={coverRef}
            chapters={chapterTotal}
            scenes={mainScenes}
            steps={malvinasSteps.length}
            onStart={() => goTo(0)}
            onMalvinas={malvinasEntryId ? () => goId(malvinasEntryId) : undefined}
            onCensos={onOpenCensos}
          />
        ) : selectedCut ? (
          <CensusHud ref={hudRef} cut={selectedCut} count={unitRows.length} attribution={attribution} estado={estadoHud} onOpenEstado={() => { setTab('censo'); setDrawer(true); }}
            first={activeIndex === 0} last={activeIndex === total - 1} onPrev={prev} onNext={next} onOpen={() => { setTab('censo'); setDrawer(true); }}
            onViewAll={() => setUnitFocus({ id: null, nonce: ++focusNonce.current })} />
        ) : epilogue ? (
          <EpilogueHud ref={hudRef} epilogue={data.epilogue!} first={activeIndex === 0} last={activeIndex === total - 1} onPrev={prev} onNext={next} onRestart={() => goTo(0)} />
        ) : scene ? (
          <>
            <h1 className="sr-only">Un territorio en el tiempo: cómo se formó la Argentina</h1>
            <Hud
              ref={hudRef}
              scene={{ ...scene, index: activeIndex }}
              total={total}
              focusEvent={focusEvent}
              reducedMotion={reduced}
              drawerOpen={drawer}
              onPrev={prev}
              onNext={next}
              onGo={goId}
              threadPrev={threadIndex > 0 ? malvinasSteps[threadIndex - 1]?.id : undefined}
              threadNext={threadIndex >= 0 ? malvinasSteps[threadIndex + 1]?.id : undefined}
              thread={threadIndex >= 0 ? { index: threadIndex, steps: malvinasSteps.map((st) => ({ id: st.id, title: st.title, date: st.dateLine })) } : undefined}
              onFocusEvent={setFocusKey}
              onOpenFicha={openFicha}
              onOpenTab={openTab}
              onToggleDrawer={toggleDrawer}
              estado={estadoHud}
            />
          </>
        ) : null}

        {/* La capa de lugares indígenas (7B-2) es la misma en revisión y en la compilación pública (solo con lugares aprobados). El prototipo de manchas y la evidencia
            documentada siguen tras la guarda de compilación: el código público no los contiene. */}
        {__BUILD_MODE__ !== 'public' && !LOCAL_PRESENTATION && <IndigenousDock provisional={areasOn && !champMode && !inAntes} cards={champMode ? [] : evidenceCards} sites={champMode ? undefined : sitesDock} />}
        {(__BUILD_MODE__ === 'public' || LOCAL_PRESENTATION) && sitesDock && (
          <aside className="sx-dock sx-dock--sites" data-testid="indigenous-dock" aria-label="Lugares indígenas documentados">{sitesDock}</aside>
        )}

        {/* Leyenda compacta: lo imprescindible en una línea; «Leyenda» despliega la explicación completa. Las atribuciones están abajo. */}
        <div className="sx-legend" ref={legendRef} data-testid="map-reference-note" role="note" aria-label="Leyenda del mapa: capas distintas" data-open={legendOpen}>
          <div className="sx-legend__rows" id="sx-legend-rows">
            {!selectedCut && <p className="sx-legend__row" data-mobile="true" data-testid="legend-silueta"><i className="sx-sw sx-sw--silueta" aria-hidden="true" /> <span><strong>Territorio argentino actual</strong><span className="sx-legend__brief"> — referencia geográfica, no frontera de la época</span><span className="sx-legend__desc"><span className="sx-long"> — referencia geográfica, no frontera de la época. Contorno actual (referencia aproximada, base 2010): tinte de orientación, sin línea de límite</span><span className="sx-short"> — referencia, no frontera de la época</span></span></span></p>}
            {!selectedCut && geoBase && <p className="sx-legend__row" data-testid="legend-geobase"><i className="sx-sw sx-sw--base" aria-hidden="true" /> <span><strong>Costa y ríos actuales</strong> <span className="sx-legend__desc">(Natural Earth, dominio público): orientan; no son los de la época</span></span></p>}
            {!selectedCut && placeLayer && (
              <>
                <p className="sx-legend__row" data-testid="legend-place-region"><i className="sx-sw sx-sw--region" aria-hidden="true" /> <span><strong>Región documentada</strong> <span className="sx-legend__desc"><span className="sx-long">(ficha del encuadre): ayuda de navegación, sin límites ni sitio histórico</span><span className="sx-short">sin límites ni sitio</span></span></span></p>
                {placeLayer.glyphs.some((g) => g.kind === 'referencia_contemporanea') && <p className="sx-legend__row" data-testid="legend-place-ref"><i className="sx-sw sx-sw--placeref" aria-hidden="true" /> <span><strong>Referencia actual</strong> <span className="sx-legend__desc"><span className="sx-long">(localidad de hoy): orienta; no es el sitio histórico</span><span className="sx-short">no es el sitio histórico</span></span></span></p>}
              </>
            )}
            {legendOpen && !selectedCut && siteMarkers.length > 0 && <p className="sx-legend__row" data-testid="legend-sites"><i className="sx-sw sx-sw--site" aria-hidden="true" /> <span><strong>Lugar indígena documentado</strong> <span className="sx-legend__desc">(△ sitio · □ misión): punto de referencia de una fuente; no es un territorio ni el fin de una presencia</span></span></p>}
            {!selectedCut && badgeData && <p className="sx-legend__row" data-testid="legend-inai"><i className="sx-sw sx-sw--badge" aria-hidden="true" /> <span><strong>Comunidades registradas (INAI)</strong> <span className="sx-legend__desc">por provincia, corte 2024-02-23: un conteo con registros faltantes, no un territorio</span></span></p>}
            {__BUILD_MODE__ !== 'public' && areasOn ? (
              <p className="sx-legend__row" data-mobile="true" data-testid="legend-areas"><i className="sx-sw sx-sw--areas" aria-hidden="true" /> <span><strong>Prototipo interno de diseño</strong> <span className="sx-legend__desc"><span className="sx-long">(manchas sin respaldo documental: no son evidencia ni indican pueblos, regiones o épocas)</span><span className="sx-short">sin respaldo documental</span></span></span></p>
            ) : !selectedCut && !epilogue && (
              <p className="sx-legend__row" data-testid="legend-indigenous"><i className="sx-sw sx-sw--ind" aria-hidden="true" /> <span><strong>Presencia indígena:</strong> <span className="sx-legend__brief">sin áreas validadas</span><span className="sx-legend__desc"> No se dibuja ninguna; su ausencia en el mapa no significa que no existiera ni que desapareciera con las ciudades o jurisdicciones coloniales.</span></span></p>
            )}
            {settlements.length > 0 && (
              <p className="sx-legend__row" data-testid="legend-cities"><i className="sx-sw sx-sw--city" aria-hidden="true" /> <span><strong>Ciudades</strong> <span className="sx-legend__desc">(ubicación actual, no el sitio histórico){settlements.some((c) => c.clase === 'emplazamiento_comprobado') ? '; el rombo marca un emplazamiento histórico identificado' : ''}</span></span></p>
            )}
            {legendOpen && mapSettlements.some((c) => c.icon === 'politico' || c.icon === 'batalla') && <p className="sx-legend__row" data-testid="legend-event-kinds"><i className="sx-sw sx-sw--city" aria-hidden="true" /> <span><strong>Acontecimientos:</strong> <span className="sx-legend__desc">banderín: hecho institucional; aspas: batalla o combate. El ancla no identifica el lugar exacto del hecho ni reemplaza la ciudad.</span></span></p>}
            {showProvinces && provinces && (
              <p className="sx-legend__row sx-legend__row--prov" data-mobile={areasOn ? undefined : 'true'} data-testid="legend-provinces"><i className={attribution ? 'sx-sw sx-sw--prov sx-sw--prov-secondary' : 'sx-sw sx-sw--prov'} aria-hidden="true" /> <span><strong>Divisiones actuales</strong> <span className="sx-legend__desc"><span className="sx-long">(referencia aproximada, base 2010): nunca las de la época{attribution ? '. Línea punteada dorada: se agrega a la información histórica, que no se oculta; donde cae sobre una línea histórica se dibuja una sola, sin que eso afirme que el límite de la época fuera el actual. Sus nombres llevan «· hoy»' : ''}{attribution && currentExtra && currentExtra.lines.length === 0 ? '. En este corte no se agrega ninguna línea: la reconstrucción ya ocupa esas posiciones (propiedad de la reconstrucción, no un dato de la época)' : ''}</span><span className="sx-short">no son las de la época</span></span></span></p>
            )}
            <TerritorialLegend drawings={champMode ? [] : drawnTerritory} currentReferenceEnabled={showProvinces} />
            {territory.error && <p role="status">{territory.error}</p>}
            {epilogue && !champMode && <p className="sx-legend__row" data-mobile="true" data-testid="legend-epilogue"><i className="sx-sw sx-sw--hist" aria-hidden="true" /> <span><strong>{EPILOGUE_LEGEND.strong}</strong> <span className="sx-legend__brief">{EPILOGUE_LEGEND.short}</span><span className="sx-legend__desc"><span className="sx-long">{EPILOGUE_LEGEND.long}</span><span className="sx-short">{EPILOGUE_LEGEND.short}</span></span></span></p>}
            {(champMode || !drawnTerritory.length) && !epilogue && !selectedCut && !attribution && <p className="sx-legend__row" data-testid="legend-historical" data-mobile={areasOn || (showProvinces && provinces) || historical?.organizaciones.length ? undefined : 'true'}><i className="sx-sw sx-sw--hist" aria-hidden="true" /> <span><strong>Jurisdicciones de época:</strong> <span className="sx-legend__brief">{historical?.organizaciones.length ? 'límites no dibujados' : 'no dibujadas'}</span><span className="sx-legend__desc"><span className="sx-long"> sin geometría verificada; no se dibujan{historical?.organizaciones.length ? ' sus límites: solo se indica la sede documentada' : ''}</span><span className="sx-short"> sin geometría verificada</span></span></span></p>}
            {complementary.length > 0 && <p className="sx-legend__row" data-testid="legend-continuity"><span><strong>Referencias complementarias tramadas:</strong> {complementary.map(r=>`${r.nombre} (${r.corte})`).join('; ')}. Observaciones independientes; no se ensamblan sus límites.</span></p>}
            {processes.length > 0 && <p className="sx-legend__row" data-testid="legend-process" data-prioridad="P0" data-mobile="true"><i className="sx-sw sx-sw--process" aria-hidden="true" /> <span><strong>Acontecimientos del relato</strong><span className="sx-legend__desc">: signos de énfasis, sin áreas delimitadas{processes.some(p => p.sequenceSeat) ? '; vínculo de traslado esquemático, no ruta exacta; continuidad con Santiago discutida' : processes.some((p) => p.maritimeDirection) ? '; dirección ilustrativa, no itinerario documentado' : ''}</span></span></p>}
            {historical && !champMode && <LeyendaHistorica capas={historical} open={legendOpen} />}
            {selectedCut && <p className="sx-legend__row" data-mobile="true" data-testid="legend-census">{selectedCut.etiquetaCorta}</p>}
            {fechaDirecta && consulta.origen.tipo === 'consulta_directa' && <p className="sx-legend__row" data-mobile="true" data-prioridad="P0" data-testid="legend-consulta-directa"><i className="sx-sw sx-sw--hnone" aria-hidden="true" /> <span><strong>Consulta directa (revisión): {consulta.fecha?.etiqueta}</strong> <span className="sx-legend__desc">todas las capas se resuelven para esta fecha; la escena queda como énfasis</span></span></p>}
            {estado?.parcial?.resumen && attribution && <p className="sx-legend__row" data-mobile="true" data-prioridad="P0" data-testid="legend-attribution-parcial"><i className="sx-sw sx-sw--attr" aria-hidden="true" /> <span><strong>Atribución por jurisdicción</strong> <span className="sx-legend__desc"><span className="sx-long">: {estado.parcial.resumen}</span><span className="sx-short">: {estado.parcial.grupos.length} de {estado.parcial.entidades.length} jurisdicciones; resto por sede o texto</span></span></span></p>}
            {legendOpen && estado?.parcial && estado.parcial.entidades.some((e) => e.representacion !== 'atribucion' && e.texto) && <p className="sx-legend__row sx-legend__row--hnote" data-prioridad="P2" data-testid="legend-attribution-faltantes"><i className="sx-sw sx-sw--hnone" aria-hidden="true" /> <span><strong>Sin reconstrucción aplicable</strong> <span className="sx-legend__desc">{estado.parcial.entidades.filter((e) => e.representacion !== 'atribucion' && e.texto).map((e) => `${e.nombre} (${e.texto})`).join(' · ')}</span></span></p>}
            {estado && <EstadoLegendRows vista={estado} attribution={!!attribution} />}
            {attribution && (
              <>
                <p className="sx-legend__row" data-mobile="true" data-testid="legend-attribution"><i className="sx-sw sx-sw--attr" aria-hidden="true" /> <span><strong>Atribución administrativa al censo de {attribution.corte}</strong> <span className="sx-legend__brief">: reconstrucción, no fronteras exactas de la época</span><span className="sx-legend__desc"><span className="sx-long">: a qué jurisdicción corresponde cada área según las normas citadas. Es una reconstrucción retrospectiva dentro del contorno actual: las líneas siguen unidades estadísticas, no son las fronteras exactas de la época ni indican control efectivo</span><span className="sx-short">: reconstrucción, no fronteras exactas de la época</span></span></span></p>
                {CATEGORY_ORDER.filter((c) => attribution.features.some((f) => f.properties.categoria === c)).map((c) => (
                  <p key={c} className="sx-legend__row" data-mobile="true" data-chip="true" data-testid={`legend-attr-${c}`}><i className="sx-sw sx-sw--attrcat" data-cat={c} aria-hidden="true" /> <span><strong>{CATEGORY_LABEL[c]}</strong></span></p>
                ))}
                {selectedCut && <p className="sx-legend__row" data-testid="legend-attr-contour"><i className="sx-sw sx-sw--ref" aria-hidden="true" /> <span><strong>Contorno actual</strong> <span className="sx-legend__desc">(referencia): no es frontera de época</span></span></p>}
              </>
            )}
          </div>
          <button type="button" className="sx-legend__more" aria-expanded={legendOpen} aria-controls="sx-legend-rows" onClick={() => setLegendOpen((o) => !o)} data-testid="legend-toggle">{legendOpen ? 'Menos' : 'Leyenda completa'}</button>
        </div>

        {champMode && (
          <>
            <ChampionStars
              ref={champRef}
              champions={champions}
              idx={championIdx}
              onSelect={pickChampion}
              style={{ top: champBox.top, left: champBox.left, right: champBox.right }}
            />
            {data.narrativeEvents && (
              <ChampionsPanel
                ref={champPanelRef}
                champions={champions}
                pkg={data.narrativeEvents}
                idx={championIdx}
                onIdx={setChampionIdx}
                request={championRequest}
                reducedMotion={reduced}
                style={wide ? { right: champBox.panelRight, top: champBox.panelTop, width: champBox.panelW, maxHeight: champBox.panelMaxH } : {}}
              />
            )}
          </>
        )}


        <Rail ref={railRef} scenes={scenes} entries={entries} activeIndex={activeIndex} onGo={goTo} />

        <p className="sx-attr" ref={attrRef} data-testid="map-attribution">
          {cut && (
            <>
              {/* 7D-S2: atribución breve (autoría, licencia, cambios y, si se usan, los lugares de referencia) en una línea en cualquier ancho;
                  la completa (con la descripción de los cambios, Natural Earth y Wikidata) se abre con el botón «Créditos». La base física (dominio público) se suma
                  a la línea solo en pantallas anchas. */}
              <span>{cut.fuente.autor} · {cut.licencia.nombre} · con cambios</span>
              {geoBase && <span className="sx-attr__ne" data-testid="attr-geobase">base física: Natural Earth (dominio público), simplificada</span>}
              {usesPoints && <span data-testid="attr-places">Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL)</span>}
              <button type="button" className="sx-attr__more" onClick={() => openTab(selectedCut ? 'censo' : 'mapa')} data-testid="attr-more" aria-label="Créditos: atribución completa, licencias y cambios realizados">
                <span className="sx-attr__mark" aria-hidden="true">©</span>
                <span className="sx-attr__label" aria-hidden="true">Créditos</span>
              </button>
            </>
          )}
        </p>

        {selectedCut && activeTab !== 'campeones' ? <CensusPanel ref={drawerRef} open={drawer} data={data} cut={selectedCut} view={censusView!}
          rows={unitRows} onSelect={selectUnit} onClose={() => setDrawer(false)} attribution={attribution} estado={estado} tab={activeTab} onTab={setTab} /> : drawerScene && <Drawer
          ref={drawerRef}
          open={drawer}
          data={data}
          scene={drawerScene}
          activeEvent={ficha}
          tab={activeTab}
          onTab={setTab}
          onClose={() => setDrawer(false)}
          onOpenEvent={openFicha}
          onFocusEvent={(k) => { setFocusKey(k); setDrawer(false); }}
          championsOn={championsOn}
          onToggleChampions={toggleChampions}
          geoBase={geoBase}
          geo={data.narrativeGeo}
          dataBase={dataBase}
          cover={cover || !!epilogue}
          showProvinces={showProvinces}
          censusMode={!!censusEntry}
          estado={estado}
        />}
        <div className="sr-only" role="status" aria-live="polite" data-testid="announcer">{announce}</div>
      </main>
    </div>
    </BuildKindContext.Provider>
    </BibliographyProvider>
  );
}

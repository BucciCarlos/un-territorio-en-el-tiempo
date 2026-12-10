import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AuthorCredit } from '../components/AuthorCredit';
import type { AtlasData } from '../domain/types';
import type { FetchLike } from '../data/loader';
import { REFERENCE_LAYER_ID } from '../history/model';
import { censusByLayer } from '../state/selectors';
import { useLayerGeometries, useMediaQuery, useReducedMotion } from '../state/hooks';
import { buildScenes, resolveSceneId, type Scene } from './scenes';
import type { FrameSpec } from './frames';
import { StoryMap, type ProvinceReference } from './StoryMap';
import { Hud } from './Hud';
import { Rail } from './Rail';
import { Cover } from './Cover';
import { Drawer, drawerTabs, type DrawerTab } from './Drawer';
import { areasView, settlementsFor } from './layers';
import { ChampionStars } from './Champions';
import { championsFrom } from './champions';
import { BuildKindContext } from './buildMode';
import type { Insets } from './camera';

export const WIDE_QUERY = '(min-width: 900px) and (min-height: 520px)';
const PROVINCES_FILE = 'geo/referencia/limites-provinciales-actuales.json';

interface Props {
  data: AtlasData;
  dataBase: string;
  fetchImpl?: FetchLike;
  onOpenCensos: () => void;
}

/** Un acontecimiento de la escena por su clave (`6C:cordoba-1573`) o por su id (`pacto-pilar-1820`, enlaces de versiones anteriores). */
const findEvent = (scene: Scene, ref: string | null) => (ref ? scene.events.find((e) => !e.retained && (e.key === ref || e.id === ref)) : undefined);

const sameInsets = (a: Insets, b: Insets) => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/** `#h=<escena>[&e=<hito 5D>]`. También acepta un hito 5D (`#h=pacto-pilar-1820`) o un gran período (`#h=gp-3`) de versiones anteriores. */
function readHash(): { id: string | null; event: string | null } {
  const h = /[#&]h=([^&]+)/.exec(window.location.hash);
  const e = /[#&]e=([^&]+)/.exec(window.location.hash);
  return { id: h?.[1] ? decodeURIComponent(h[1]) : null, event: e?.[1] ? decodeURIComponent(e[1]) : null };
}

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

/**
 * Experiencia inmersiva (Fases 6A y 6H): el mapa ocupa la escena y las escenas de 6G son el eje de navegación.
 * Escena −1 = portada. El recorrido es GUIADO (se avanza a mano, escena por escena); no hay reproducción automática.
 */
export function Story({ data, dataBase, fetchImpl, onOpenCensos }: Props) {
  const ed = data.editorial!;
  const narrative = data.narrative!;
  const reduced = useReducedMotion();
  const wide = useMediaQuery(WIDE_QUERY);
  const scenes = useMemo(() => buildScenes(ed, narrative, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources), [ed, narrative, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources]);
  const total = scenes.length;

  const initial = useMemo(() => {
    const { id, event } = readHash();
    const r = id ? resolveSceneId(scenes, id) : null;
    if (!r) return { index: -1, event: null as string | null };
    const ev = event ?? r.eventId;
    return { index: r.index, event: findEvent(scenes[r.index]!, ev)?.key ?? null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [index, setIndex] = useState(initial.index);
  const [focusKey, setFocusKey] = useState<string | null>(initial.event);
  const [fichaKey, setFichaKey] = useState<string | null>(null);
  // «Campeones del mundo»: capa opcional, apagada por defecto. Un SOLO estado de lectura (`championIdx`, −1 = antes del primer título) lo
  // comparten el desplazamiento del panel, la selección manual de años y las estrellas. Es independiente del año y la escena del recorrido.
  const [championsOn, setChampionsOn] = useState(false);
  const [championIdx, setChampionIdx] = useState(-1);
  const [championRequest, setChampionRequest] = useState<{ i: number; n: number } | null>(null);
  const champions = useMemo(() => championsFrom(data.narrativeEvents), [data.narrativeEvents]);
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('escena');
  const [provincesUser, setProvincesUser] = useState<boolean | null>(null);
  const [announce, setAnnounce] = useState('');
  const cover = index < 0;
  const scene = cover ? null : scenes[index]!;
  const drawerScene = scene ?? scenes[0]!;
  // Vista local de revisión (contenido provisional con sus rótulos) o compilación pública (solo lo aprobado, sin la maquinaria de revisión)
  const buildKind = data.manifest.build ?? 'review';
  const review = buildKind === 'review';
  const provincesFile = data.manifest.files.provincialReference ?? (review ? PROVINCES_FILE : null);
  const provinces = useProvinceReference(dataBase, fetchImpl, provincesFile);
  // Los límites actuales y la presencia indígena son capas INDEPENDIENTES: cada interruptor solo gobierna la suya, y la elección
  // de la persona se conserva al pasar de una escena a otra (sin elección, cada escena trae su valor por defecto).
  const showProvinces = provincesUser ?? scene?.provinces ?? false;
  // El prototipo de manchas es solo de la vista local de revisión: la compilación pública no lo incluye (ni los datos ni este camino).
  const areasPkg = __BUILD_MODE__ === 'public' ? undefined : data.narrativeAreas;
  const areas = useMemo(() => areasView(scene, areasPkg), [scene, areasPkg]);
  const [areasUser, setAreasUser] = useState<boolean | null>(null);
  const areasOn = areas.available && (areasUser ?? areas.defaultOn);
  const settlements = useMemo(() => settlementsFor(scenes, index), [scenes, index]);
  // Contorno actual: tenue mientras se cuenta la época colonial y las provincias; no debe dominar la escena.
  const refTone: 'faint' | 'normal' = scene && scene.chapterOrder <= 4 ? 'faint' : 'normal';

  /* ── Geometría de REFERENCIA (única capa histórica-neutral que se dibuja) ── */
  const refLayer = useMemo(() => data.layers.find((l) => l.id === REFERENCE_LAYER_ID && l.geometry), [data.layers]);
  const refLayers = useMemo(() => (refLayer ? [refLayer] : []), [refLayer]);
  const { geometries, retry } = useLayerGeometries(dataBase, refLayers, data, fetchImpl);
  const g = refLayer ? geometries[refLayer.id] : undefined;
  const features = g?.status === 'ready' ? g.fc.features : null;
  const loadState = !refLayer ? 'error' : g?.status === 'ready' ? 'ready' : g?.status === 'error' ? 'error' : 'loading';
  const cut = censusByLayer(data)[REFERENCE_LAYER_ID];

  /* ── Navegación ── */
  const goTo = useCallback((i: number) => {
    setIndex(Math.min(total - 1, Math.max(-1, i)));
    setFocusKey(null);
  }, [total]);
  const goId = useCallback((id: string) => {
    const r = resolveSceneId(scenes, id);
    if (!r) return;
    setIndex(r.index);
    setFocusKey(null);
  }, [scenes]);
  const prev = useCallback(() => goTo(Math.max(0, index - 1)), [goTo, index]);
  const next = useCallback(() => goTo(Math.min(total - 1, index + 1)), [goTo, index, total]);

  const focusEvent = scene && focusKey ? (scene.events.find((e) => e.key === focusKey) ?? null) : null;
  const ficha = scene && (focusKey ?? fichaKey) ? (scene.events.find((e) => e.key === (focusKey ?? fichaKey)) ?? null) : null;
  const evPkg = data.narrativeEvents;
  const tabs = drawerTabs({ fichaOpen: !!ficha, symbols: !!scene?.symbols && !!evPkg, readings: !!scene && scene.readings.length > 0 && !!evPkg, resources: !!scene && scene.resources.length > 0 && !!data.resources, period: !scene || ed.periods.some((p) => p.id === scene.periodId), cultural: championsOn && !!evPkg && champions.length > 0, cover });
  const activeTab: DrawerTab = tabs.some((t) => t.id === tab) ? tab : tabs[0]!.id;
  // La cámara sigue al acontecimiento en foco si tiene destino 6I; si no, se queda donde está la escena.
  const eventFrame = focusEvent?.frame ?? null;
  const frame: FrameSpec = eventFrame ?? scene?.frame ?? { kind: 'overview' };
  const sceneKey = scene ? (eventFrame ? `${scene.id}:${focusEvent!.key}` : scene.id) : 'portada';
  const usesPoints = frame.kind === 'point';

  // Estado ↔ hash (enlaces compartibles). La portada no lleva hash.
  useEffect(() => {
    const want = scene ? `#h=${encodeURIComponent(scene.id)}${focusKey ? `&e=${encodeURIComponent(focusKey)}` : ''}` : '';
    if (window.location.hash === want || (!want && window.location.hash === '')) return;
    window.history.replaceState(null, '', want || window.location.pathname + window.location.search);
  }, [scene, focusKey]);
  useEffect(() => {
    const on = () => {
      const { id, event } = readHash();
      const r = id ? resolveSceneId(scenes, id) : null;
      if (!r) return;
      setIndex(r.index);
      const ev = event ?? r.eventId;
      setFocusKey(findEvent(scenes[r.index]!, ev)?.key ?? null);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [scenes]);

  // Título del documento y anuncio para lectores de pantalla.
  useEffect(() => {
    document.title = scene ? `${scene.display} · ${scene.title} — Un territorio en el tiempo` : 'Un territorio en el tiempo — cómo se formó la Argentina';
    if (scene) setAnnounce(`${scene.position}. Capítulo ${scene.chapterOrder} de ${scene.chapterCount}: ${scene.chapterTitle}. ${scene.dateLine}. ${scene.title}.${review ? ' Propuesta en revisión.' : ''}`);
    else setAnnounce('');
  }, [scene]);

  /* ── Foco y teclado ── */
  const stageRef = useRef<HTMLElement>(null);
  const hudRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  const toggleDrawer = useCallback(() => setDrawer((o) => !o), []);
  const toggleChampions = useCallback(() => setChampionsOn((on) => !on), []);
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
  const champRef = useRef<HTMLDivElement>(null);
  const [champBox, setChampBox] = useState({ top: 56, left: 40, right: 72 });
  const measure = useCallback(() => {
    const vw = window.innerWidth;
    const vh = stageRef.current?.clientHeight || window.innerHeight;
    const top = topRef.current?.getBoundingClientRect().bottom ?? 0;
    const rail = railRef.current?.getBoundingClientRect();
    const railTop = rail && rail.height > 0 ? rail.top : vh - 110;
    const text = (cover ? coverRef.current : hudRef.current)?.getBoundingClientRect();
    // offsetWidth/offsetHeight no dependen de la transformación de entrada del cajón: sirven aunque aún esté deslizándose
    const drawerW = drawerRef.current?.offsetWidth ?? 0;
    const sheetH = drawerRef.current?.offsetHeight ?? 0;
    const ins: Insets = wide
      ? {
          top: top + 8,
          bottom: Math.max(0, vh - railTop + 12),
          left: text && text.width > 0 ? Math.min(vw * 0.6, text.right + 16) : 40,
          right: drawer ? Math.min(vw * 0.5, drawerW + 16) : 72,
        }
      : {
          // la fila de controles del mapa queda arriba: la cámara compone por debajo
          top: Math.max(top + 4, (document.querySelector('[data-testid="story-controls"]')?.getBoundingClientRect().bottom ?? 0) + 6),
          left: 8,
          right: 8,
          bottom: drawer ? Math.round((rail?.height ?? 0) + sheetH + 8) : text && text.height > 0 ? Math.max(0, vh - text.top + 4) : Math.max(0, vh - railTop + 8),
        };
    // Las estrellas de «Campeones del mundo» ocupan una franja fija arriba de la zona libre; la cámara compone por debajo (no tapan el mapa)
    const champH = champRef.current ? Math.round(champRef.current.getBoundingClientRect().height) : 0;
    setChampBox((cur) => {
      const nb = { top: Math.round(ins.top), left: Math.round(ins.left), right: Math.round(ins.right) };
      return cur.top === nb.top && cur.left === nb.left && cur.right === nb.right ? cur : nb;
    });
    if (champH > 0) ins.top += champH + 6;
    const r: Insets = { top: Math.round(ins.top), right: Math.round(ins.right), bottom: Math.round(ins.bottom), left: Math.round(ins.left) };
    setInsets((cur) => (sameInsets(cur, r) ? cur : r));
    if (rail && rail.height > 0) setRailH((cur) => (Math.round(rail.height) === cur ? cur : Math.round(rail.height)));
    const lg = legendRef.current?.getBoundingClientRect();
    if (lg) setLegendH((cur) => (Math.round(lg.height) === cur ? cur : Math.round(lg.height)));
  }, [wide, drawer, cover]);
  useLayoutEffect(() => {
    measure();
  }, [measure, index, scene?.id, championsOn]);
  useEffect(() => {
    window.addEventListener('resize', measure);
    if (typeof ResizeObserver === 'undefined') return () => window.removeEventListener('resize', measure);
    const ro = new ResizeObserver(measure);
    for (const el of [stageRef.current, hudRef.current, coverRef.current, railRef.current, topRef.current, legendRef.current, champRef.current]) if (el) ro.observe(el);
    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, [measure, cover, scene?.id, championsOn]);

  const description = scene
    ? `Mapa de referencia con el contorno actual del país${showProvinces && provinces ? ' y las divisiones provinciales actuales' : ''}${__BUILD_MODE__ !== 'public' && areasOn ? ', y un prototipo interno de diseño (manchas sin respaldo documental, que no representan a ningún pueblo)' : ''}${settlements.length > 0 ? `, con ${settlements.length} ${settlements.length === 1 ? 'ciudad' : 'ciudades'} de referencia` : ''}. No muestra fronteras ni jurisdicciones de la época. ${scene.title}. ${
        scene.place.framed ? `La cámara encuadra de forma aproximada: ${scene.place.label}.` : 'Sin cartografía verificada para esta escena; vista general.'
      }`
    : 'Mapa de referencia con el contorno actual de la Argentina, solo para orientarse; no muestra fronteras de ninguna época.';
  const tone = scene?.tone ?? 3;

  return (
    <BuildKindContext.Provider value={buildKind}>
    <div className="sx on-night" data-wide={wide} data-tone={tone} data-cover={cover} data-drawer={drawer} data-scene={scene?.id ?? 'portada'} data-reduced={reduced} data-provinces={showProvinces} data-testid="story" style={railH || legendH ? ({ ...(railH ? { '--rail-h': `${railH}px` } : {}), ...(legendH ? { '--legend-real-h': `${legendH}px` } : {}) } as CSSProperties) : undefined}>
      <div className="sx-bg" aria-hidden="true" />
      <main ref={stageRef} id="map-region" className="sx-stage" aria-label="Escena de la historia" tabIndex={-1}>
        <StoryMap
          features={features}
          loadState={loadState}
          errorMessage={g?.status === 'error' ? g.message : undefined}
          onRetry={() => refLayer && retry(refLayer.id)}
          sceneKey={sceneKey}
          frame={frame}
          insets={insets}
          reducedMotion={reduced}
          description={description}
          highlightMalvinas={!!scene && scene.chapterId === 'cap-7' && frame.kind !== 'overview'}
          compact={!wide}
          provinces={provinces}
          provincesOffered={!!provincesFile}
          showProvinces={showProvinces}
          onToggleProvinces={() => setProvincesUser(!showProvinces)}
          refTone={refTone}
          areas={areas}
          areasOn={areasOn}
          onToggleAreas={() => setAreasUser(!areasOn)}
          settlements={settlements}
        />
        <div className="sx-vignette" aria-hidden="true" />
        <div className="sx-grain" aria-hidden="true" />

        <header className="sx-top" ref={topRef}>
          <button type="button" className="sx-wordmark" onClick={() => goTo(-1)} data-testid="wordmark" aria-label="Un territorio en el tiempo: volver a la portada">
            Un territorio <em>en el tiempo</em>
          </button>
          {review && (
            <p className="sx-status" data-testid="build-status">
              <span aria-hidden="true">◌</span> <span className="sx-status__long">Vista local de revisión · contenido provisional</span>
              <span className="sx-status__short">En revisión</span>
            </p>
          )}
          <button type="button" className="sx-btn sx-btn--ghost sx-top__malvinas" onClick={() => goId('malvinas-01')} data-testid="malvinas-access">
            Malvinas
          </button>
          {champions.length > 0 && (
            <label className="sx-switch sx-top__champions" data-on={championsOn} title="Capa opcional, apagada por defecto: tres estrellas que se encienden al leer los campeonatos. No cambia la historia territorial.">
              <input type="checkbox" role="switch" checked={championsOn} onChange={toggleChampions} data-testid="champions-toggle" />
              <span className="sx-switch__track" aria-hidden="true" />
              <span className="sx-switch__label"><span className="sx-long">Campeones del mundo</span><span className="sx-short">Campeones</span></span>
            </label>
          )}
          <button type="button" className="sx-btn sx-btn--ghost sx-top__census" onClick={onOpenCensos} data-testid="census-switch">
            <span className="sx-long">Explorar divisiones censales</span>
            <span className="sx-short">Censos</span>
          </button>
        </header>

        {cover ? (
          <Cover
            review={review}
            ref={coverRef}
            chapters={narrative.counts.chapters}
            scenes={narrative.counts.masterScenes}
            steps={narrative.counts.nestedScenes}
            onStart={() => goTo(0)}
            onMalvinas={() => goId('malvinas-01')}
            onCensos={onOpenCensos}
          />
        ) : (
          <>
            <h1 className="sr-only">Un territorio en el tiempo: cómo se formó la Argentina</h1>
            <Hud
              ref={hudRef}
              scene={scene!}
              total={total}
              focusEvent={focusEvent}
              reducedMotion={reduced}
              drawerOpen={drawer}
              onPrev={prev}
              onNext={next}
              onGo={goId}
              onFocusEvent={setFocusKey}
              onOpenFicha={openFicha}
              onOpenTab={openTab}
              onToggleDrawer={toggleDrawer}
            />
          </>
        )}

        <div className="sx-legend" ref={legendRef} data-testid="map-reference-note" role="note" aria-label="Leyenda del mapa: capas distintas">
          <p className="sx-legend__row" data-mobile="true"><i className="sx-sw sx-sw--ref" data-tone={refTone} aria-hidden="true" /> <span><strong>Contorno actual</strong> <span className="sx-long">(referencia): no es frontera de época</span><span className="sx-short">no es frontera de época</span></span></p>
          {__BUILD_MODE__ !== 'public' && areasOn && (
            <p className="sx-legend__row" data-mobile="true" data-testid="legend-areas"><i className="sx-sw sx-sw--areas" aria-hidden="true" /> <span><strong>Prototipo interno de diseño</strong> <span className="sx-long">(manchas sin respaldo documental: no son evidencia)</span><span className="sx-short">sin respaldo documental</span></span></p>
          )}
          {settlements.length > 0 && (
            <p className="sx-legend__row" data-testid="legend-cities"><i className="sx-sw sx-sw--city" aria-hidden="true" /> <span><strong>Ciudades</strong> (ubicación actual, no el sitio histórico)</span></p>
          )}
          {showProvinces && provinces && (
            <p className="sx-legend__row sx-legend__row--prov" data-mobile={areasOn ? undefined : 'true'} data-testid="legend-provinces"><i className="sx-sw sx-sw--prov" aria-hidden="true" /> <span><strong>Divisiones actuales</strong> <span className="sx-long">(referencia): nunca las de la época</span><span className="sx-short">no son las de la época</span></span></p>
          )}
          <p className="sx-legend__row" data-testid="legend-historical" data-mobile={areasOn || (showProvinces && provinces) ? undefined : 'true'}><i className="sx-sw sx-sw--hist" aria-hidden="true" /> <span><strong>Jurisdicciones de época:</strong> <span className="sx-long">sin geometría verificada; no se dibujan</span><span className="sx-short">sin geometría verificada</span></span></p>
        </div>

        {championsOn && champions.length > 0 && (
          <ChampionStars
            ref={champRef}
            champions={champions}
            idx={championIdx}
            onSelect={pickChampion}
            onOpen={() => openTab('campeones')}
            open={drawer && activeTab === 'campeones'}
            style={{ top: champBox.top, left: champBox.left, right: champBox.right }}
          />
        )}

        <Rail ref={railRef} scenes={scenes} activeIndex={index} onGo={goTo} />

        <p className="sx-attr" data-testid="map-attribution">
          {cut && (
            <>
              <span>{cut.fuente.autor} · {cut.licencia.nombre} · geometrías simplificadas, fundidas y derivadas para la web · </span>
              {usesPoints && <span data-testid="attr-places">lugares de referencia: Servicio Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL) · </span>}
              <button type="button" className="sx-link" onClick={() => openTab('mapa')} data-testid="attr-more">atribución completa y cambios</button>
            </>
          )}
        </p>

        <Drawer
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
          champions={champions}
          championIdx={championIdx}
          onChampionIdx={setChampionIdx}
          championRequest={championRequest}
          reducedMotion={reduced}
          geo={data.narrativeGeo}
          dataBase={dataBase}
          cover={cover}
          showProvinces={showProvinces}
        />
        <div className="sr-only" role="status" aria-live="polite" data-testid="announcer">{announce}</div>
      </main>
      <footer className="sx-footer">
        <AuthorCredit />
      </footer>
    </div>
    </BuildKindContext.Provider>
  );
}

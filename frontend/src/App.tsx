import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from 'react';
import type { AtlasData } from './domain/types';
import { atlasReducer, initialState, isLayerVisible } from './state/atlasReducer';
import {
  censusByLayer,
  censusUnitRows,
  describeMap,
  eventsForPeriod,
  layersForPeriod,
  locatedEvents,
} from './state/selectors';
import { readPeriodFromHash, useAtlasData, useLayerGeometries, usePageLayout, useReducedMotion, useViewport } from './state/hooks';
import type { FetchLike } from './data/loader';
import { SvgDefs } from './components/SvgDefs';
import { Timeline } from './components/Timeline';
import { Hero } from './components/Hero';
import { PeriodMark } from './components/PeriodMark';
import { Narrative } from './components/Narrative';
import { Credits } from './components/Credits';
import { MapAttribution } from './components/MapAttribution';
import { buildNarrative, flattenSteps, type NarrativeStep, type StepAction } from './narrative/build';
import { ModeBar } from './components/ModeBar';
import { Story } from './story/Story';
import { useNarrativeScroll } from './narrative/useNarrativeScroll';
import { computeComposition } from './map/composition';
import { Panel } from './components/Panel';
import { ErrorScreen, LoadingScreen } from './components/StatusScreens';
import { MapCanvas, type RenderedLayer } from './map/MapCanvas';

export interface AppProps {
  /** URL base de los datos estáticos (termina en «/»). */
  dataBase: string;
  fetchImpl?: FetchLike;
}

export function App({ dataBase, fetchImpl }: AppProps) {
  const result = useAtlasData(dataBase, fetchImpl);
  return (
    <>
      <SvgDefs />
      <a className="skip" href="#map-region">Saltar al mapa</a>
      <a className="skip skip--2" href="#timeline">Saltar a la línea de tiempo</a>
      {result.status === 'loading' && <LoadingScreen />}
      {result.status === 'error' && <ErrorScreen error={result.error} onRetry={result.retry} />}
      {result.status === 'ready' && <Atlas data={result.data} dataBase={dataBase} fetchImpl={fetchImpl} />}
    </>
  );
}

/** Período inicial: el primero que tiene cartografía cargable; si ninguno, el primero. */
export function defaultPeriodId(data: AtlasData): string {
  const withMap = data.periods.find((p) => layersForPeriod(data, p.id).some((l) => l.geometry));
  return (withMap ?? data.periods[0])?.id ?? '';
}

/** Raíz: la historia inmersiva es la experiencia principal; las divisiones censales son la secundaria y diferenciada. */
export function Atlas({ data, dataBase, fetchImpl }: { data: AtlasData; dataBase: string; fetchImpl?: FetchLike }) {
  // La historia necesita el paquete editorial (fichas) y la estructura narrativa (escenas); sin ellos solo hay censos.
  const hasStory = !!data.editorial && !!data.narrative;
  const periodIds = useMemo(() => data.periods.map((p) => p.id), [data.periods]);
  const hasStoryHash = () => /[#&]h=/.test(window.location.hash);
  // Un enlace #p=… (corte censal) abre el modo complementario; sin enlace, o con #h=…, se abre la historia.
  const [mode, setMode] = useState<'historia' | 'censos'>(() => {
    if (!hasStory) return 'censos';
    return readPeriodFromHash(periodIds) && !hasStoryHash() ? 'censos' : 'historia';
  });
  useEffect(() => {
    const onHash = () => {
      if (!hasStory) return;
      if (hasStoryHash()) setMode('historia');
      else if (readPeriodFromHash(periodIds)) setMode('censos');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [hasStory, periodIds]);
  if (mode === 'historia' && hasStory) return <Story data={data} dataBase={dataBase} fetchImpl={fetchImpl} onOpenCensos={() => setMode('censos')} />;
  return <CensusAtlas data={data} dataBase={dataBase} fetchImpl={fetchImpl} onBack={hasStory ? () => setMode('historia') : undefined} />;
}

/** Divisiones censales 1869–2010 (experiencia complementaria, con recorrido por desplazamiento). */
function CensusAtlas({ data, dataBase, fetchImpl, onBack }: { data: AtlasData; dataBase: string; fetchImpl?: FetchLike; onBack?: () => void }) {
  const reduced = useReducedMotion();
  const layout = usePageLayout();
  const viewport = useViewport();
  const periodIds = useMemo(() => data.periods.map((p) => p.id), [data.periods]);
  const timelinePeriods = useMemo(() => {
    const cuts = data.periods.filter((p) => p.kind === 'snapshot');
    return cuts.length > 0 ? cuts : data.periods; // sin cortes (p. ej. datos de prueba) se muestran todos
  }, [data.periods]);
  const [state, dispatch] = useReducer(atlasReducer, undefined, () => {
    const hp = readPeriodFromHash(periodIds);
    const fallback = defaultPeriodId(data);
    const periodId = hp && timelinePeriods.some((p) => p.id === hp) ? hp : fallback;
    return initialState(periodId, { mode: 'censos', guided: true });
  });
  const stageRef = useRef<HTMLElement>(null);
  const comp = useMemo(() => computeComposition(layout, viewport.width, viewport.height), [layout, viewport.width, viewport.height]);

  // Estado ↔ hash de la URL (enlaces compartibles): #p=corte.
  useEffect(() => {
    const next = `#p=${encodeURIComponent(state.periodId)}`;
    if (window.location.hash !== next) window.history.replaceState(null, '', next);
  }, [state.periodId]);
  useEffect(() => {
    const onHash = () => {
      const hp = readPeriodFromHash(periodIds);
      if (hp) dispatch({ type: 'selectPeriod', id: hp });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [periodIds]);

  const period = data.periods.find((p) => p.id === state.periodId);
  const layers = useMemo(() => (period ? layersForPeriod(data, period.id) : []), [data, period]);
  const visibleLayers = useMemo(() => layers.filter((l) => isLayerVisible(state, l)), [layers, state]);
  const { geometries, retry } = useLayerGeometries(dataBase, visibleLayers, data, fetchImpl);

  const renderedLayers: RenderedLayer[] = useMemo(
    () =>
      visibleLayers.flatMap((layer) => {
        const g = geometries[layer.id];
        return g?.status === 'ready' ? [{ layer, fc: g.fc }] : [];
      }),
    [visibleLayers, geometries],
  );
  const loadingLayers = useMemo(
    () => visibleLayers.filter((l) => l.geometry && (!geometries[l.id] || geometries[l.id]!.status === 'loading')),
    [visibleLayers, geometries],
  );
  const layerProblems = visibleLayers.flatMap((layer) => {
    const g = geometries[layer.id];
    return g?.status === 'error' ? [{ layer, message: g.message }] : [];
  });

  const census = useMemo(() => censusByLayer(data), [data]);
  const censusLayer = layers.find((l) => l.category === 'census_division_reconstruction') ?? null;
  const censusRendered = renderedLayers.find((r) => r.layer.id === censusLayer?.id);
  const unitRows = useMemo(() => (censusRendered ? censusUnitRows(censusRendered.fc) : []), [censusRendered]);
  const censusHidden = censusLayer !== null && !visibleLayers.includes(censusLayer);

  const periodEvents = useMemo(() => (period ? eventsForPeriod(data, period.id) : []), [data, period]);
  const onMapEvents = useMemo(
    () => (visibleLayers.some((l) => l.category === 'point_event') ? locatedEvents(periodEvents) : []),
    [periodEvents, visibleLayers],
  );

  /* ── Recorrido narrativo ── */
  const chapters = useMemo(() => buildNarrative(data, undefined, { absence: false }), [data]);
  const steps = useMemo(() => flattenSteps(chapters), [chapters]);
  const scroll = useNarrativeScroll({ layout, stageRef, reducedMotion: reduced, enabled: steps.length > 0 });
  const guidedRef = useRef(state.guided);
  guidedRef.current = state.guided;
  const periodRef = useRef(state.periodId);
  periodRef.current = state.periodId;

  // En el recorrido GUIADO el paso que se lee decide qué muestra el mapa (solo cuando CAMBIA el paso activo).
  // En exploración libre el desplazamiento no cambia nada.
  useEffect(() => {
    const st = steps.find((x) => x.id === scroll.activeStepId);
    if (!st || !guidedRef.current) return;
    if (st.periodId && st.periodId !== periodRef.current) dispatch({ type: 'selectPeriod', id: st.periodId });
  }, [scroll.activeStepId, steps]);

  const heroVisibleRef = useRef(scroll.heroVisible);
  heroVisibleRef.current = scroll.heroVisible;
  const stepFor = useCallback((periodId: string) => steps.find((s) => s.periodId === periodId), [steps]);
  const followIfGuided = useCallback(
    (periodId: string) => {
      // Dentro del recorrido guiado, elegir en la regla lleva la página hasta ese paso (continuidad).
      if (!guidedRef.current || heroVisibleRef.current) return;
      const st = stepFor(periodId);
      if (st) scroll.scrollToStep(st.id);
    },
    [stepFor, scroll],
  );
  const onSelect = useCallback(
    (id: string) => {
      dispatch({ type: 'selectPeriod', id });
      followIfGuided(id);
    },
    [followIfGuided],
  );
  const onGuided = useCallback(
    (guided: boolean) => {
      dispatch({ type: 'setGuided', guided });
      if (guided && !heroVisibleRef.current) {
        const st = stepFor(periodRef.current);
        if (st) scroll.scrollToStep(st.id);
      }
    },
    [stepFor, scroll],
  );
  const onStepAction = useCallback(
    (action: StepAction, step: NarrativeStep) => {
      if (action === 'censos') return;
      if (action === 'historia') return onBack?.();
      if (step.periodId && step.periodId !== periodRef.current) dispatch({ type: 'selectPeriod', id: step.periodId });
      dispatch({ type: 'setTab', tab: action === 'units' ? 'units' : action === 'warnings' || action === 'pending' ? 'period' : action === 'ficha' ? 'events' : action });
      dispatch({ type: 'setSheet', open: true });
    },
    [onBack],
  );
  const openTab = useCallback((tab: 'period' | 'sources') => {
    dispatch({ type: 'setTab', tab });
    dispatch({ type: 'setSheet', open: true });
  }, []);
  const startTour = useCallback(() => {
    const first = steps[0];
    if (first) scroll.scrollToStep(first.id);
  }, [steps, scroll]);

  const selectedUnitId = state.selectedUnitId && unitRows.some((r) => r.id === state.selectedUnitId) ? state.selectedUnitId : null;

  if (!period) return <ErrorScreen error={new Error('El paquete de datos no define períodos.')} onRetry={() => location.reload()} />;

  const description = describeMap({
    period,
    visibleLayers: renderedLayers.map((r) => r.layer),
    eventsOnMap: onMapEvents.length,
    eventsTotal: periodEvents.length,
    units: unitRows.length || undefined,
  });
  const cuts = data.census?.cortes ?? [];
  const heroLead =
    cuts.length > 0
      ? `${cuts.length} cortes censales entre ${Math.min(...cuts.map((c) => c.year))} y ${Math.max(...cuts.map((c) => c.year))}, dibujados sobre el mapa. Elegí un año en la regla de abajo, tocá una unidad, o seguí el recorrido hacia abajo.`
      : null;
  const cutInfo = Object.fromEntries(cuts.map((c) => [c.periodId, { entities: c.entities, label: c.etiquetaCorta }]));
  // En exploración libre no hay recorrido: ni portada de texto ni pasos; queda el mapa con su regla de cortes.
  const heroOn = state.guided && (layout === 'stacked' || scroll.heroVisible);
  const vars = {
    '--tl-h': `${comp.tlH}px`,
    '--attr-h': `${comp.attrH}px`,
    '--col': `${comp.colW}px`,
    ...(comp.stageH ? { '--stage-h': `${comp.stageH}px` } : {}),
  } as CSSProperties;

  const shownCutLayer = renderedLayers.find((r) => r.layer.category === 'census_division_reconstruction');
  const shownCut = shownCutLayer ? (census[shownCutLayer.layer.id] ?? null) : null;
  const modeBar = <ModeBar guided={state.guided} onGuided={onGuided} onBack={onBack} />;
  const dock = (
    <div className="dock on-night" data-testid="dock">
      <Timeline periods={timelinePeriods} selectedId={period.id} onSelect={onSelect} reducedMotion={reduced} cuts={cutInfo} />
      <MapAttribution cut={shownCut} onShowSources={() => openTab('sources')} />
    </div>
  );
  return (
    <div className="atlas" data-layout={layout} data-mode="censos" data-guided={state.guided} data-hero={heroOn} data-period={period.id} data-sheet={state.sheetOpen} style={vars}>
      <div className="progress" aria-hidden="true"><i style={{ transform: `scaleX(${scroll.progress})` }} /></div>

      <main className="story" id="map-region">
        <div className="masthead">
          <button type="button" className="wordmark" data-visible={!heroOn} tabIndex={heroOn ? -1 : 0} aria-hidden={heroOn} onClick={() => scroll.scrollToTop()}>
            Un territorio <em>en el tiempo</em>
          </button>
          {layout === 'overlay' && modeBar}
          {data.manifest.build === 'public' ? null : layout === 'stacked' ? (
            <button type="button" className="status-tag status-tag--button" data-testid="build-status" onClick={() => openTab('period')}>
              <span aria-hidden="true">◌</span>{' '}
              <span className="status-tag__long">Prototipo · contenido histórico en revisión</span>
              <span className="status-tag__short">En revisión histórica</span>
              <span className="status-tag__go"> · advertencias <span aria-hidden="true">›</span></span>
            </button>
          ) : (
            <p className="status-tag" data-testid="build-status">
              <span aria-hidden="true">◌</span>{' '}
              <span className="status-tag__long">Prototipo · contenido histórico en revisión</span>
              <span className="status-tag__short">En revisión histórica</span>
            </p>
          )}
        </div>
        <section className="stage on-night" ref={stageRef} aria-label="Mapa y línea de tiempo" data-testid="stage">
          <div className="stage__hero" data-visible={heroOn}>
            <Hero lead={layout === 'overlay' ? heroLead : null} onStart={startTour} tabbable={heroOn} />
          </div>

          <MapCanvas
            period={period}
            visibleLayers={visibleLayers}
            renderedLayers={renderedLayers}
            loadingLayers={loadingLayers}
            layerProblems={layerProblems}
            onRetry={retry}
            census={census}
            events={onMapEvents}
            eventsTotal={periodEvents.length}
            selectedEventId={state.selectedEventId}
            onSelectEvent={(id) => dispatch({ type: 'selectEvent', id })}
            selectedUnitId={selectedUnitId}
            onSelectUnit={(id) => dispatch({ type: 'selectUnit', id })}
            onShowUnit={() => dispatch({ type: 'showUnitPanel' })}
            onShowWarnings={() => openTab('period')}
            focusRequest={state.focus}
            description={description}
            reducedMotion={reduced}
            padding={comp.padding}
            layout={layout}
            insetRight={layout === 'overlay' && state.sheetOpen ? comp.drawerW : 0}
          />
          <PeriodMark label={period.shortLabel} kind={period.kind} markKey={period.id} />
          {layout === 'stacked' && dock}
        </section>

        {layout === 'stacked' && <div className="modebar-wrap on-night">{modeBar}</div>}
        <Narrative chapters={chapters} activeStepId={scroll.activeStepId} layout={layout} onAction={onStepAction} />
        {layout === 'overlay' && dock}
      </main>

      <Credits data={data} onTop={() => scroll.scrollToTop()} onSources={() => openTab('sources')} />

      <Panel
        data={data}
        period={period}
        state={{ ...state, selectedUnitId }}
        dispatch={dispatch}
        geometries={geometries}
        censusLayerId={censusHidden ? null : (censusLayer?.id ?? null)}
        unitRows={unitRows}
        onRetryLayer={retry}
      />
    </div>
  );
}

import { useRef, type KeyboardEvent } from 'react';
import type { AtlasData, HistoricalPeriod } from '../domain/types';
import type { AtlasAction, AtlasState, PanelTab } from '../state/atlasReducer';
import { isLayerVisible } from '../state/atlasReducer';
import { eventsForPeriod, layersForPeriod, sourcesForPeriod } from '../state/selectors';
import type { GeometryState } from '../data/geometryStore';
import type { CensusCutMeta } from '../domain/census';
import type { CensusUnitRow } from '../state/selectors';
import { censusByLayer } from '../state/selectors';
import { CensusWarnings } from './CensusInfo';
import { UnitsPanel } from './UnitsPanel';
import { ValidationBadge } from './Badges';
import { EventList } from './EventList';
import { Legend } from './Legend';
import { LayerCard } from './LayerCard';
import { SourceList } from './SourceList';
import { UncertaintyBlock } from './UncertaintyBlock';
import { HistoryPanel } from './HistoryPanel';
import type { EditorialData } from '../domain/editorial';
import type { HistoryStop } from '../history/model';

const TABS_HISTORIA: Array<{ id: PanelTab; label: string }> = [
  { id: 'period', label: 'Etapa' },
  { id: 'events', label: 'Hitos' },
  { id: 'sources', label: 'Fuentes' },
  { id: 'scope', label: 'Alcance' },
];
const TABS_CENSOS: Array<{ id: PanelTab; label: string }> = [
  { id: 'period', label: 'Período' },
  { id: 'layers', label: 'Capas' },
  { id: 'units', label: 'Unidades' },
  { id: 'events', label: 'Hechos' },
  { id: 'sources', label: 'Fuentes' },
];

interface Props {
  data: AtlasData;
  period: HistoricalPeriod;
  state: AtlasState;
  dispatch: (a: AtlasAction) => void;
  geometries: Record<string, GeometryState>;
  /** Corte censal del período (si lo tiene) y sus unidades ya cargadas. */
  censusLayerId: string | null;
  unitRows: CensusUnitRow[];
  onRetryLayer: (layerId: string) => void;
  /** Modo principal (historia) o complementario (divisiones censales). */
  mode?: 'historia' | 'censos';
  history?: { ed: EditorialData; stop: HistoryStop; stops: HistoryStop[]; statement: string; onSelectStop: (id: string) => void };
}

export function Panel({ data, period, state, dispatch, geometries, censusLayerId, unitRows, onRetryLayer, mode = 'censos', history }: Props) {
  const historia = mode === 'historia' && !!history;
  const TABS = historia ? TABS_HISTORIA : TABS_CENSOS;
  const handleTitle = historia ? history!.stop.title : period.title;
  const layers = layersForPeriod(data, period.id);
  const events = eventsForPeriod(data, period.id);
  const { incorporated, candidates } = sourcesForPeriod(data, period.id);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabIndex = TABS.findIndex((t) => t.id === state.tab);

  const onTabKey = (e: KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const target = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : tabIndex + delta;
    if (delta === 0 && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const t = TABS[(target + TABS.length) % TABS.length];
    if (t) {
      dispatch({ type: 'setTab', tab: t.id });
      tabRefs.current[t.id]?.focus();
    }
  };

  const catalog = data.census?.advertencias ?? {};
  const cutByLayer = censusByLayer(data);
  const cut: CensusCutMeta | null = censusLayerId ? (cutByLayer[censusLayerId] ?? null) : null;
  const censusGeo = censusLayerId ? geometries[censusLayerId] : undefined;
  const unitsStatus: 'none' | 'loading' | 'error' | 'ready' = !censusLayerId
    ? 'none'
    : censusGeo?.status === 'ready'
      ? 'ready'
      : censusGeo?.status === 'error'
        ? 'error'
        : 'loading';
  const byId = (ids: string[]) => ids.map((id) => data.sources.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <aside className="panel" aria-label="Panel contextual" data-open={state.sheetOpen}>
      <button
        type="button"
        className="panel__handle"
        aria-expanded={state.sheetOpen}
        aria-controls="panel-body"
        aria-label={`${state.sheetOpen ? 'Cerrar detalle' : 'Ver detalle'}: ${handleTitle}`}
        onClick={() => dispatch({ type: 'setSheet', open: !state.sheetOpen })}
      >
        <span className="panel__handle-bar" aria-hidden="true" />
        <span className="panel__handle-long">
          {state.sheetOpen ? 'Cerrar detalle' : 'Ver detalle'}: <strong>{handleTitle}</strong>
        </span>
        <span className="panel__handle-short" aria-hidden="true">{state.sheetOpen ? 'Cerrar' : 'Detalle'}</span>
      </button>

      <div id="panel-body" className="panel__body">
        <div role="tablist" aria-label="Secciones del panel" className="tabs" onKeyDown={onTabKey}>
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={state.tab === t.id}
              aria-controls={`tabpanel-${t.id}`}
              tabIndex={state.tab === t.id ? 0 : -1}
              onClick={() => dispatch({ type: 'setTab', tab: t.id })}
            >
              {t.label}
              {!historia && t.id === 'events' && <span className="tabs__count"> {events.length}</span>}
            </button>
          ))}
        </div>

        <div id={`tabpanel-${state.tab}`} role="tabpanel" aria-labelledby={`tab-${state.tab}`} className="tabpanel" tabIndex={0}>
          {historia && (
            <HistoryPanel tab={state.tab} ed={history!.ed} stop={history!.stop} stops={history!.stops} statement={history!.statement} onSelectStop={history!.onSelectStop} />
          )}

          {!historia && state.tab === 'period' && (
            <section>
              <p className="eyebrow">
                {period.kind === 'snapshot' ? 'Corte' : period.kind === 'present' ? 'Presente' : 'Período'} · {period.start.label}
                {period.end.label !== period.start.label && ` → ${period.end.label}`}
              </p>
              <h2 className="panel__title">{period.title}</h2>
              <p><ValidationBadge status={period.validation.status} /></p>
              {period.summary ? (
                <p className="summary">{period.summary}</p>
              ) : (
                <p className="summary summary--pending" data-testid="summary-pending">
                  Resumen pendiente de redacción y validación. No se publica texto histórico sin fuente verificada.
                </p>
              )}
              <h3>Estado de la evidencia cartográfica</h3>
              <p>{period.coverageNote}</p>
              {cut && <CensusWarnings cut={cut} catalog={catalog} />}
              {cut && (
                <p>
                  <button type="button" className="btn btn--ghost" onClick={() => dispatch({ type: 'setTab', tab: 'units' })}>
                    Explorar las {cut.entities} unidades del corte
                  </button>
                </p>
              )}
              <h3>Incertidumbre del período</h3>
              <UncertaintyBlock uncertainty={period.uncertainty} />
              <p className="notice notice--info" data-testid="completeness-note">{data.manifest.statement}</p>
            </section>
          )}

          {!historia && state.tab === 'layers' && (
            <section>
              <h2 className="panel__title">Capas de este período</h2>
              <p className="muted">
                Categorías históricas distintas (una por capa), más una referencia contemporánea. Activá o desactivá cada una.
              </p>
              <ul className="card-list">
                {layers.map((l) => {
                  const g = geometries[l.id];
                  return (
                    <LayerCard
                      key={l.id}
                      layer={l}
                      visible={isLayerVisible(state, l)}
                      onToggle={(visible) => dispatch({ type: 'setLayerVisible', id: l.id, visible })}
                      sources={byId(l.sourceIds)}
                      candidates={byId(l.candidateSourceIds ?? [])}
                      geometryMessage={g?.status === 'error' ? g.message : undefined}
                      census={cutByLayer[l.id] ? { cut: cutByLayer[l.id]!, catalog } : undefined}
                    />
                  );
                })}
              </ul>
              <Legend />
            </section>
          )}

          {!historia && state.tab === 'units' && (
            <section>
              <h2 className="panel__title">Unidades censales</h2>
              <UnitsPanel
                status={unitsStatus}
                errorMessage={censusGeo?.status === 'error' ? censusGeo.message : undefined}
                onRetry={censusLayerId ? () => onRetryLayer(censusLayerId) : undefined}
                rows={unitRows}
                cut={cut}
                catalog={catalog}
                source={cut ? data.sources.find((s) => s.id === cut.fuente.id) : undefined}
                selectedId={state.selectedUnitId}
                onSelect={(id, focus) => dispatch({ type: 'selectUnit', id, focus })}
              />
            </section>
          )}

          {!historia && state.tab === 'events' && (
            <section>
              <h2 className="panel__title">Acontecimientos</h2>
              <EventList
                events={events}
                sources={data.sources}
                selectedId={state.selectedEventId}
                onSelect={(id) => dispatch({ type: 'selectEvent', id })}
              />
            </section>
          )}

          {!historia && state.tab === 'sources' && (
            <section>
              <h2 className="panel__title">Fuentes de este período</h2>
              <h3>Incorporadas</h3>
              <SourceList
                sources={incorporated}
                empty="Ninguna fuente histórica incorporada todavía."
              />
              {candidates.length > 0 && (
                <>
                  <h3>Candidatas en evaluación</h3>
                  <p className="muted">Todavía no respaldan datos del mapa.</p>
                  <SourceList sources={candidates} empty="" />
                </>
              )}
              <p className="muted">
                Las fuentes marcadas «informe interno» describen la disponibilidad de datos; no son fuentes históricas.
              </p>
            </section>
          )}
        </div>
      </div>
    </aside>
  );
}

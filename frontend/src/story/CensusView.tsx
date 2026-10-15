import { forwardRef } from 'react';
import type { AtlasData } from '../domain/types';
import type { CensusCutMeta } from '../domain/census';
import { UnitsPanel } from '../components/UnitsPanel';
import { CensusWarnings } from '../components/CensusInfo';
import { SourceList } from '../components/SourceList';
import type { CensusUnitRow } from '../state/selectors';
import type { CensusMapView } from '../map/CensusLayer';
import { CENSUS_INDICATORS, censusClass, type CensusIndicator } from '../map/censusStyle';

function Indicator({ value, onChange, label = 'Atributo censal' }: { value: CensusIndicator; onChange: (v: CensusIndicator) => void; label?: string }) {
  return <label className="sx-census-indicator">Colorear por <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as CensusIndicator)}>
    {Object.entries(CENSUS_INDICATORS).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
  </select></label>;
}
export const CensusHud = forwardRef<HTMLElement, { cut: CensusCutMeta; indicator: CensusIndicator; onIndicator: (v: CensusIndicator) => void; count: number; visible: boolean; onVisible: (visible: boolean) => void; first?: boolean; last?: boolean; onPrev: () => void; onNext: () => void; onOpen: () => void; onViewAll: () => void }>(function CensusHud({ cut, indicator, onIndicator, count, visible, onVisible, first, last, onPrev, onNext, onOpen, onViewAll }, ref) {
  return <section className="sx-hud" ref={ref} aria-labelledby="sx-scene-title" data-testid="census-hud">
    <p className="sx-hud__kicker">Estación censal · historia y estadística</p>
    <p className="sx-hud__display" data-size="year">{cut.year}</p>
    <div className="sx-hud__text"><h1 className="sx-hud__title" id="sx-scene-title">Corte censal {cut.year}</h1>
      <p className="sx-hud__synth">{cut.etiquetaCorta}. {count} de {cut.entities} unidades visibles.</p>
      <label className="sx-census-indicator"><span><input type="checkbox" checked={visible} onChange={(e) => onVisible(e.target.checked)} /> Mostrar divisiones estadísticas</span></label>
      <Indicator value={indicator} onChange={onIndicator} />
      <button type="button" className="sx-link" onClick={onViewAll}>Ver todo el corte, incluidas unidades insulares</button>
    </div>
    <div className="sx-nav"><button type="button" className="sx-btn" onClick={onPrev} data-testid="nav-prev" disabled={first} aria-label="Estación anterior">← Anterior</button><button type="button" className="sx-btn" onClick={onNext} data-testid="nav-next" disabled={last} aria-label="Estación siguiente">Siguiente →</button><button type="button" className="sx-btn" onClick={onOpen} data-testid="census-details" aria-label="Unidades, fuentes y advertencias"><span className="sx-long">Unidades y fuentes</span><span className="sx-short">Datos</span></button></div>
  </section>;
});
export const CensusPanel = forwardRef<HTMLElement, { open: boolean; data: AtlasData; cut: CensusCutMeta; view: CensusMapView; rows: CensusUnitRow[];
  onSelect: (id: string | null, focus: boolean) => void; indicator: CensusIndicator; onIndicator: (v: CensusIndicator) => void; onClose: () => void;
  onCultural?: () => void }>(function CensusPanel({ open, data, cut, view, rows, onSelect, indicator, onIndicator, onClose, onCultural }, ref) {
  const source = data.sources.find((s) => s.id === cut.fuente.id);
  const classes = [...new Map(rows.map((r) => { const c = censusClass(r.props, indicator); return [c.label, c]; })).values()];
  return <aside ref={ref} className="sx-drawer" id="sx-drawer" data-open={open} aria-hidden={!open} aria-label="Contexto ampliado" data-testid="drawer" tabIndex={-1}>
    <header className="sx-drawer__head"><p className="sx-drawer__eyebrow">Censo {cut.year}</p><button className="sx-drawer__close" type="button" onClick={onClose} data-testid="close-context">Cerrar</button></header>
    <div className="sx-tabs" role="tablist" aria-label="Secciones del contexto"><button type="button" role="tab" aria-selected="true" id="sx-tab-censo" aria-controls="sx-tabpanel">Censo</button>{onCultural && <button type="button" role="tab" aria-selected="false" onClick={onCultural}>Campeones</button>}</div>
    <div id="sx-tabpanel" className="sx-drawer__body" role="tabpanel" aria-labelledby="sx-tab-censo" tabIndex={0} data-testid="drawer-panel">
      <h2 className="panel__title">{cut.tituloVisible}</h2>
      <Indicator label="Atributo censal del panel" value={indicator} onChange={onIndicator} />
      {view.fc && <section aria-label="Leyenda censal" data-testid="census-legend"><h3>{CENSUS_INDICATORS[indicator]}</h3><ul>{classes.map((c) => <li key={c.label}><i className="sx-census-swatch" style={{ background: c.color }} /> {c.label}</li>)}</ul></section>}
      <CensusWarnings cut={cut} catalog={data.census!.advertencias} />
      {view.hidden ? <p role="status">Las divisiones censales están ocultas por elección del visitante. Podés activarlas en la estación.</p> : <UnitsPanel key={cut.layerId} status={view.status} errorMessage={view.error} onRetry={view.onRetry} rows={rows} cut={cut} catalog={data.census!.advertencias} source={source} selectedId={view.selectedId} onSelect={onSelect} />}
      <h3>Fuentes y cobertura</h3><p>{cut.tipoDivision}</p><p>{cut.licencia.atribucion}</p>
      <SourceList sources={source ? [source] : []} empty="Consultar metadatos del corte." />
    </div>
  </aside>;
});

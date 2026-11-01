import { forwardRef } from 'react';
import type { AtlasData } from '../domain/types';
import type { CensusCutMeta } from '../domain/census';
import { UnitsPanel } from '../components/UnitsPanel';
import { CensusWarnings } from '../components/CensusInfo';
import { SourceList } from '../components/SourceList';
import type { CensusUnitRow } from '../state/selectors';
import type { CensusMapView } from '../map/CensusLayer';
import type { AttributionDoc } from '../domain/jurisdictions';
import { AttributionPanel } from './AttributionPanel';
import { EstadoTerritorial } from './EstadoTerritorial';
import type { VistaEstado } from '../temporal/estadoAtlas';
import { UsoIaPanel, type DrawerTab } from './Drawer';

export const CensusHud = forwardRef<HTMLElement, { cut: CensusCutMeta; count: number; attribution?: AttributionDoc | null; estado?: { largo: string; corto: string } | null; onOpenEstado?: () => void; first?: boolean; last?: boolean; onPrev: () => void; onNext: () => void; onOpen: () => void; onViewAll: () => void }>(function CensusHud({ cut, count, attribution, estado, onOpenEstado, first, last, onPrev, onNext, onOpen, onViewAll }, ref) {
  return <section className="sx-hud" ref={ref} aria-labelledby="sx-scene-title" data-testid="census-hud">
    <p className="sx-hud__kicker">Estación censal · historia y estadística</p>
    <p className="sx-hud__display" data-size="year">{cut.year}</p>
    <div className="sx-hud__text">{estado && <p className="sx-hud__estado" data-testid="hud-estado"><button type="button" className="sx-link" onClick={onOpenEstado}><span className="sx-long">{estado.largo}</span><span className="sx-short">{estado.corto}</span></button></p>}<h1 className="sx-hud__title" id="sx-scene-title">Corte censal {cut.year}</h1>
      <p className="sx-hud__synth">{cut.etiquetaCorta}. {count} de {cut.entities} unidades estadísticas: se consultan en «Unidades y fuentes»; {attribution ? 'el mapa no dibuja su malla: las agrupa en atribuciones administrativas reconstruidas, que no son fronteras de la época.' : 'el mapa no dibuja su malla.'}</p>
      <button type="button" className="sx-link" onClick={onViewAll}>Encuadrar todo el corte, incluidas las islas</button>
    </div>
    <div className="sx-nav"><button type="button" className="sx-btn" onClick={onPrev} data-testid="nav-prev" disabled={first} aria-label="Estación anterior">← Anterior</button><button type="button" className="sx-btn" onClick={onNext} data-testid="nav-next" disabled={last} aria-label="Estación siguiente">Siguiente →</button><button type="button" className="sx-btn" onClick={onOpen} data-testid="census-details" aria-label="Unidades, fuentes y advertencias"><span className="sx-long">Unidades y fuentes</span><span className="sx-short">Datos</span></button></div>
  </section>;
});
export const CensusPanel = forwardRef<HTMLElement, { open: boolean; data: AtlasData; cut: CensusCutMeta; view: CensusMapView; rows: CensusUnitRow[]; attribution?: AttributionDoc | null; estado?: VistaEstado | null;
  onSelect: (id: string | null, focus: boolean) => void; onClose: () => void;
  onCultural?: () => void; tab?: DrawerTab; onTab?: (t: DrawerTab) => void }>(function CensusPanel({ open, data, cut, view, rows, attribution, estado, onSelect, onClose, onCultural, tab, onTab }, ref) {
  const source = data.sources.find((s) => s.id === cut.fuente.id);
  const isIa = tab === 'ia';
  return <aside ref={ref} className="sx-drawer" id="sx-drawer" data-open={open} aria-hidden={!open} aria-label="Contexto ampliado" data-testid="drawer" tabIndex={-1}>
    <header className="sx-drawer__head"><p className="sx-drawer__eyebrow">Censo {cut.year}</p><button className="sx-drawer__close" type="button" onClick={onClose} data-testid="close-context">Cerrar</button></header>
    <div className="sx-tabs" role="tablist" aria-label="Secciones del contexto"><button type="button" role="tab" aria-selected={isIa} id="sx-tab-ia" aria-controls="sx-tabpanel" tabIndex={isIa ? 0 : -1} onClick={() => onTab?.('ia')}>Uso de IA</button><button type="button" role="tab" aria-selected={!isIa} id="sx-tab-censo" aria-controls="sx-tabpanel" tabIndex={isIa ? -1 : 0} onClick={() => onTab?.('censo')}>Censo</button>{onCultural && <button type="button" role="tab" aria-selected="false" onClick={onCultural}>Campeones</button>}</div>
    <div id="sx-tabpanel" className="sx-drawer__body" role="tabpanel" aria-labelledby={isIa ? 'sx-tab-ia' : 'sx-tab-censo'} tabIndex={0} data-testid="drawer-panel">
      {isIa ? <UsoIaPanel /> : <>
      <h2 className="panel__title">{cut.tituloVisible}</h2>
      <CensusWarnings cut={cut} catalog={data.census!.advertencias} />
      <p className="sx-census-note" data-testid="census-no-mesh">{attribution ? 'El mapa no dibuja las divisiones internas de cada corte: son unidades estadísticas, no fronteras políticas. Las agrupa en las atribuciones administrativas de abajo. Se consultan aquí; al elegir una, el mapa la resalta.' : 'El mapa no dibuja las divisiones internas de cada corte: son unidades estadísticas, no fronteras políticas. Se consultan aquí; al elegir una, el mapa la resalta.'}</p>
      {estado && <EstadoTerritorial vista={estado} />}
      {attribution && <AttributionPanel doc={attribution} selectedUnitId={view.selectedId} referencia={estado?.portador?.uso === 'referencia_condicionada' && estado.fecha ? estado.fecha.texto : null} />}
      <UnitsPanel key={cut.layerId} status={view.status} errorMessage={view.error} onRetry={view.onRetry} rows={rows} cut={cut} catalog={data.census!.advertencias} source={source} selectedId={view.selectedId} onSelect={onSelect} />
      <h3>Fuentes y cobertura</h3><p>{cut.tipoDivision}</p><p>{cut.licencia.atribucion}</p>
      <SourceList sources={source ? [source] : []} empty="Consultar metadatos del corte." />
      </>}
    </div>
  </aside>;
});

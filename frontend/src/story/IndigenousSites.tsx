import { LOCAL_PRESENTATION } from './buildMode';
/**
 * Lugares indígenas documentados en el mapa (fase 7B-2): marcadores sobre el mismo SVG, franja «Lugares indígenas» con la lista de la escena y ficha de cada lugar.
 *
 * Qué ES un marcador: el punto de referencia que una fuente oficial o académica asigna a un lugar documentado (un sitio arqueológico, una misión colonial).
 * Qué NO es: el territorio de un pueblo, un área de influencia, una ruta, una estructura exacta ni una comunidad de hoy. Por eso no hay polígonos ni líneas,
 * los registros «sin punto» (coordenada retenida o no verificada, comunidades actuales) solo se listan, y el período de cada lugar es el intervalo de la evidencia,
 * no el fin de una presencia.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Citation } from '../bibliography/Bibliography';
import type { HistoricalPlace, PlacesPackage } from '../domain/places';
import { CATEGORY_LABEL, pointlessPlaces, sitePoint, type SceneSites } from '../domain/indigenous';
import type { PlacedCluster, PlacedSite } from './sitesLayout';

/* ───────────────────────── Marcadores sobre el mapa ───────────────────────── */

const SHAPE: Record<string, string> = {
  triangle: 'M0 -6.6 L6 4.6 L-6 4.6 Z',
  square: 'M-5 -5 H5 V5 H-5 Z',
};

/** Un marcador interactivo: ratón, teclado (Enter o espacio) y toque. No inicia el arrastre del mapa ni cambia el estado de la cámara. */
function SiteButton({ id, label, x, y, selected, explore, sensitive, shape, onSelect, children }: { id: string; label: string; x: number; y: number; selected: boolean; explore: boolean; sensitive: boolean; shape: 'triangle' | 'square'; onSelect: (id: string) => void; children?: React.ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // d3-zoom escucha en el SVG: se corta aquí para que tocar o hacer clic en un marcador no cuente como arrastre ni deje la cámara «libre».
    const stop = (e: Event) => e.stopPropagation();
    for (const t of ['mousedown', 'touchstart', 'dblclick']) el.addEventListener(t, stop);
    return () => { for (const t of ['mousedown', 'touchstart', 'dblclick']) el.removeEventListener(t, stop); };
  }, []);
  return (
    <g
      ref={ref}
      className="sx-site"
      data-testid={`site-${id}`}
      data-site-id={id}
      data-selected={selected}
      data-explore={explore || undefined}
      data-sensitive={sensitive || undefined}
      data-shape={shape}
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`${label}. Abrir la ficha del lugar`}
      aria-pressed={selected}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onSelect(id); } }}
    >
      <title>{label}</title>
      <circle className="sx-site__hit" r={16} />
      {selected && <circle className="sx-site__sel" r={13} />}
      <path className="sx-site__mark" d={SHAPE[shape]} />
      {children}
    </g>
  );
}

export function SitesLayer({ singles, clusters, selectedId, onSelect, onCluster, badges }: {
  singles: PlacedSite[];
  clusters: PlacedCluster[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCluster: (ids: string[]) => void;
  badges: Array<{ name: string; x: number; y: number; total: number; withCoordinates: number }>;
}) {
  if (singles.length === 0 && clusters.length === 0 && badges.length === 0) return null;
  return (
    <g className="sx-sites" data-testid="story-sites">
      {badges.map((b) => (
        <g key={b.name} className="sx-prov-badge" data-testid={`province-badge-${b.name}`} transform={`translate(${b.x} ${b.y})`} aria-hidden="true">
          <rect x={-17} y={-9} width={34} height={18} rx={9} />
          <text y={4} textAnchor="middle">{b.total.toLocaleString('es-AR')}</text>
        </g>
      ))}
      {clusters.map((c) => (
        <g key={c.ids.join('|')} className="sx-sitecluster" data-testid={`site-cluster-${c.ids.join('+')}`} transform={`translate(${c.x} ${c.y})`} role="button" tabIndex={0}
          aria-label={`${c.ids.length} lugares indígenas documentados muy cercanos a esta escala: ${c.names.join(', ')}. Acercar para separarlos`}
          onClick={() => onCluster(c.ids)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onCluster(c.ids); } }}>
          <title>{c.names.join(' · ')}</title>
          <circle className="sx-site__hit" r={18} />
          <circle className="sx-sitecluster__disc" r={11} />
          <text y={4} textAnchor="middle">{c.ids.length}</text>
        </g>
      ))}
      {singles.map(({ marker: m, x, y, label }) => (
        <SiteButton key={m.id} id={m.id} label={`${m.name} (${CATEGORY_LABEL[m.category]})`} x={x} y={y} selected={selectedId === m.id} explore={m.explore} sensitive={m.sensitive} shape={m.category === 'mision_colonial' ? 'square' : 'triangle'} onSelect={onSelect}>
          {label && <text className="sx-site__label" x={label.dx} y={label.dy} textAnchor={label.anchor}>{m.name}</text>}
        </SiteButton>
      ))}
    </g>
  );
}

/* ───────────────────────── Franja y lista de la escena ───────────────────────── */

export interface SitesDockProps {
  pkg: PlacesPackage;
  sites: SceneSites;
  /** La exploración de otras épocas se conserva en el índice precolonial. */
  explorationAvailable?: boolean;
  layerOn: boolean;
  onLayer: (on: boolean) => void;
  explore: boolean;
  onExplore: (on: boolean) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  localized: boolean;
  /** La cámara está sobre un lugar o un grupo (aunque no haya ficha abierta): se ofrece volver al encuadre anterior. */
  focused: boolean;
  onLocalize: (id: string) => void;
  onBack: () => void;
  badgesOn: boolean;
  onBadges: (on: boolean) => void;
  badgesAvailable: boolean;
  review: boolean;
}

const fmt = (n: number) => n.toLocaleString('es-AR');

function PlaceItem({ pl, onSelect, note }: { pl: HistoricalPlace; onSelect: (id: string) => void; note?: string }) {
  const shape = pl.indigenous!.category === 'mision_colonial' ? '□' : sitePoint(pl) ? '△' : '·';
  return (
    <li>
      <button type="button" className="sx-sites__item" onClick={() => onSelect(pl.id)} data-testid={`site-item-${pl.id}`}>
        <span className="sx-sites__glyph" aria-hidden="true">{shape}</span>
        <span>
          <strong>{pl.name}</strong>
          <span className="sx-sites__meta">{CATEGORY_LABEL[pl.indigenous!.category]} · {pl.interval.label}{note ? ` · ${note}` : ''}</span>
        </span>
      </button>
    </li>
  );
}

export function SitesDock(p: SitesDockProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const prev = useRef<string | null>(null);
  const places = p.pkg.places;
  const selected = p.selectedId ? places.find((x) => x.id === p.selectedId) ?? null : null;
  const count = p.sites.active.length + p.sites.noPoint.length;
  const pointless = pointlessPlaces(p.pkg);
  const total = places.filter((x) => x.layer === 'indigena' && sitePoint(x)).length;

  // Al abrir una ficha el foco pasa a ella; al cerrarla vuelve al marcador (o a la franja) que la abrió.
  useEffect(() => {
    if (p.selectedId) sheet.current?.focus();
    else if (prev.current) {
      const el = document.querySelector<SVGGElement>(`[data-site-id="${prev.current}"]`);
      (el ?? toggle.current)?.focus();
    }
    prev.current = p.selectedId;
  }, [p.selectedId]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    if (selected) p.onSelect(null);
    else if (open) { setOpen(false); toggle.current?.focus(); }
  };

  return (
    <div className="sx-info sx-info--sites" ref={root} onKeyDown={onKey} data-testid="sites-dock">
      <button type="button" className="sx-info__btn sx-sites__btn" ref={toggle} aria-expanded={open || !!selected} aria-controls={panelId} data-testid="sites-toggle"
        onClick={() => { if (selected) p.onSelect(null); setOpen((o) => !o); }}>
        <i className="sx-sw sx-sw--site" aria-hidden="true" />
        <span><span className="sx-long">Lugares indígenas documentados</span><span className="sx-short">Lugares indígenas</span>{count > 0 && <b className="sx-sites__count" data-testid="sites-count"> · {count}</b>}</span>
      </button>

      {p.focused && !selected && (
        <button type="button" className="sx-info__btn sx-sites__back" onClick={p.onBack} data-testid="sites-back"><span>Volver al encuadre anterior</span></button>
      )}

      <div id={panelId} className="sx-info__pop sx-sites__panel" role="region" aria-label="Lugares indígenas documentados" hidden={!open || !!selected} data-testid="sites-panel">
        <div className="sx-card">
          <p className="sx-card__kicker">Lugares, no territorios</p>
          <p className="sx-card__title">Lugares indígenas documentados</p>
          <p>Cada marcador es el punto de referencia de un lugar documentado por una fuente. <strong>No representa el territorio de un pueblo ni un área de influencia.</strong> El período de cada lugar es el intervalo de su evidencia, no el fin de una presencia: la presencia indígena continúa hasta hoy.</p>
          <div className="sx-sites__switches">
            <label className="sx-switch"><input type="checkbox" role="switch" checked={p.layerOn} onChange={(e) => p.onLayer(e.target.checked)} data-testid="sites-layer-switch" /><span className="sx-switch__track" aria-hidden="true" /><span className="sx-switch__label">Mostrar los lugares en el mapa</span></label>
            {p.explorationAvailable !== false && <label className="sx-switch"><input type="checkbox" role="switch" checked={p.explore} onChange={(e) => p.onExplore(e.target.checked)} data-testid="sites-explore-switch" /><span className="sx-switch__track" aria-hidden="true" /><span className="sx-switch__label">Explorar todos ({total}), también los de otras épocas</span></label>}
          </div>

          <h3 className="sx-sites__h">{p.explorationAvailable === false ? 'Evidencia en esta consulta' : 'En este contexto documental'}</h3>
          {p.sites.active.length + p.sites.noPoint.length === 0 ? (
            <p className="sx-sites__empty" data-testid="sites-empty">Ningún lugar documentado tiene un período verificado que coincida con esta consulta. Eso no significa que no hubiera presencia indígena: significa que aún no hay un lugar documentado para esta época. {total > 0 && 'Se pueden explorar los demás.'}</p>
          ) : (
            <ul className="sx-sites__list" data-testid="sites-scene-list">
              {p.sites.active.map((x) => <PlaceItem key={x.id} pl={x} onSelect={p.onSelect} />)}
              {p.sites.noPoint.map((x) => <PlaceItem key={x.id} pl={x} onSelect={p.onSelect} note="sin punto en el mapa" />)}
            </ul>
          )}

          {p.explorationAvailable !== false && !p.explore && p.sites.explorable.length > 0 && (
            <p className="sx-sites__more" data-testid="sites-more">{p.sites.explorable.length} lugares más, de otras épocas o con período sin verificar, se ven al explorar. <button type="button" className="sx-link" onClick={() => { p.onLayer(true); p.onExplore(true); }}>Explorar todos</button></p>
          )}
          {p.explore && (
            <ul className="sx-sites__list" data-testid="sites-explore-list">
              {p.sites.explorable.map((x) => <PlaceItem key={x.id} pl={x} onSelect={p.onSelect} note={x.indigenous!.activation.mode === 'solo_exploracion' ? 'período por verificar' : 'otra época'} />)}
            </ul>
          )}

          <h3 className="sx-sites__h">Registros sin punto en el mapa</h3>
          <ul className="sx-sites__list" data-testid="sites-nopoint-list">
            {pointless.filter((x) => (p.explorationAvailable !== false || p.sites.contemporary.some((n) => n.id === x.id)) && !p.sites.noPoint.some((n) => n.id === x.id)).map((x) => <PlaceItem key={x.id} pl={x} onSelect={p.onSelect} note={x.indigenous!.activation.mode === 'sin_punto' ? 'sin punto' : undefined} />)}
          </ul>

          {p.sites.summary?.indigenous?.aggregate && (
            <section className="sx-sites__inai" data-testid="sites-inai" aria-label="Comunidades indígenas actuales registradas">
              <h3 className="sx-sites__h">Comunidades indígenas actuales (INAI, corte {p.sites.summary.indigenous.aggregate.datasetDate})</h3>
              <p><strong>{fmt(p.sites.summary.indigenous.aggregate.total)}</strong> registros: <strong>{fmt(p.sites.summary.indigenous.aggregate.withCoordinates)}</strong> con coordenadas utilizables y <strong>{fmt(p.sites.summary.indigenous.aggregate.withoutCoordinates)}</strong> sin ellas.</p>
              <ul className="sx-sites__caveats">{p.sites.summary.indigenous.aggregate.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
              <label className="sx-switch"><input type="checkbox" role="switch" checked={p.badgesOn} onChange={(e) => p.onBadges(e.target.checked)} disabled={!p.badgesAvailable} data-testid="sites-badges-switch" /><span className="sx-switch__track" aria-hidden="true" /><span className="sx-switch__label">Mostrar el número de registros por provincia en el mapa</span></label>
              <details className="sx-sites__prov"><summary>Registros por provincia</summary>
                <table><thead><tr><th scope="col">Provincia</th><th scope="col">Registros</th><th scope="col">Con coordenadas</th></tr></thead>
                  <tbody>{p.sites.summary.indigenous.aggregate.provinces.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{fmt(x.total)}</td><td>{fmt(x.withCoordinates)}</td></tr>)}</tbody></table>
              </details>
            </section>
          )}
          <p className="sx-sites__foot"><button type="button" className="sx-link" onClick={() => { setOpen(false); toggle.current?.focus(); }} data-testid="sites-close">Cerrar</button></p>
        </div>
      </div>

      {selected && (
        <aside id={panelId + '-sheet'} className="sx-info__pop sx-sitesheet" ref={sheet} tabIndex={-1} role="region" aria-label={`Ficha: ${selected.name}`} data-testid="site-sheet" data-site={selected.id}>
          <SiteSheet pl={selected} pkg={p.pkg} review={p.review} localized={p.localized} onLocalize={p.onLocalize} onBack={p.onBack} onClose={() => p.onSelect(null)} onList={() => { p.onSelect(null); setOpen(true); }} />
        </aside>
      )}
    </div>
  );
}

/* ───────────────────────── Ficha de un lugar ───────────────────────── */

export function SiteSheet({ pl, pkg, review, localized, onLocalize, onBack, onClose, onList }: { pl: HistoricalPlace; pkg: PlacesPackage; review: boolean; localized: boolean; onLocalize: (id: string) => void; onBack: () => void; onClose: () => void; onList: () => void }) {
  const ind = pl.indigenous!;
  const pt = sitePoint(pl);
  const hyp = pl.hypotheses[0];
  const refs = [...new Map([...pl.hypotheses.flatMap((h) => h.sources), ...pl.references.flatMap((r) => r.sources)].map((s) => [s.ref, s])).values()];
  return (
    <div className="sx-card" data-testid="site-card" data-category={ind.category}>
      <p className="sx-card__kicker">{CATEGORY_LABEL[ind.category]} · {pt ? 'lugar documentado, no un territorio' : 'registro sin punto en el mapa'}</p>
      <h2 className="sx-card__title">{pl.name}</h2>
      <dl className="sx-card__facts">
        <dt>Período</dt><dd data-testid="site-period">{ind.periodSummary}</dd>
        {hyp?.regionDescription && <><dt>Dónde</dt><dd>{hyp.regionDescription}</dd></>}
        {pt ? (
          <>
            <dt>Referencia</dt><dd data-testid="site-coord">{pt.coordinateInfo?.nature}. Según la fuente: {pt.coordinateInfo?.original}{pt.coordinateInfo?.resolutionArcSeconds ? ` (resolución escrita: ${pt.coordinateInfo.resolutionArcSeconds >= 60 ? 'al minuto' : `${String(pt.coordinateInfo.resolutionArcSeconds).replace('.', ',')} segundos`})` : ''}. Datum: {pt.coordinateInfo?.datum}.</dd>
            <dt>Precisión</dt><dd>{pt.precision}</dd>
          </>
        ) : (
          <><dt>Mapa</dt><dd data-testid="site-nopoint">Sin punto en el mapa. {ind.activation.reason}</dd></>
        )}
        <dt>Aparece</dt><dd>{ind.activation.mode === 'periodo_verificado' ? 'En las escenas que coinciden con su período verificado; y al explorar.' : ind.activation.mode === 'solo_exploracion' ? 'Solo al explorar: su período propio aún no está verificado.' : 'No se dibuja.'}</dd>
      </dl>
      {pt && <p className="sx-card__warn" data-testid="site-warning"><strong>Reserva.</strong> {pt.warning}</p>}
      {ind.protection.sensitive && <p className="sx-card__warn" data-testid="site-sensitive"><strong>Lugar sensible.</strong> {ind.protection.policy === 'retener_coordenada' ? 'Su ubicación detallada se retiene.' : ind.protection.policy === 'evaluar_agregacion_y_consulta_comunitaria' ? 'Se evaluará su agregación y la consulta comunitaria antes de mostrarlo.' : 'Se muestra solo como referencia general.'}</p>}
      <ul className="sx-sites__caveats" aria-label="Limitaciones">{ind.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
      <p className="sx-card__source" data-testid="site-sources">Fuentes: {refs.map((r, i) => {
        const s = pkg.sources[r.ref];
        return s ? <span key={r.ref}>{i > 0 && '; '}<Citation alias={`lugares:${r.ref}`} locators={[r.aporta]} /> <em>({s.licencia})</em></span> : null;
      })}</p>
      {!LOCAL_PRESENTATION && <p className="sx-card__source" data-testid="site-state">Estado editorial: {pl.editorialState === 'aprobada' ? 'aprobado por el autor' : __BUILD_MODE__ !== 'public' ? 'en revisión local, sin aprobar' : 'en revisión'}.</p>}
      {__BUILD_MODE__ !== 'public' && review && (pl.pending?.length ?? 0) > 0 && (
        <details className="sx-sites__review" data-testid="site-pending"><summary>Pendiente de verificación (revisión local)</summary>
          <ul>{pl.pending!.map((t) => <li key={t}>{t}</li>)}</ul>
          {(ind.reviewNotes?.length ?? 0) > 0 && <><p><strong>Contraste con la auditoría R2</strong></p><ul>{ind.reviewNotes!.map((t) => <li key={t}>{t}</li>)}</ul></>}
        </details>
      )}
      <p className="sx-sites__actions">
        {pt && !localized && <button type="button" className="sx-link" onClick={() => onLocalize(pl.id)} data-testid="site-localize">Localizar con la cámara</button>}
        {pt && localized && <button type="button" className="sx-link" onClick={onBack} data-testid="site-back">Volver al encuadre anterior</button>}
        <button type="button" className="sx-link" onClick={onList} data-testid="site-list">Volver a la lista</button>
        <button type="button" className="sx-link" onClick={onClose} data-testid="site-close">Cerrar</button>
      </p>
    </div>
  );
}

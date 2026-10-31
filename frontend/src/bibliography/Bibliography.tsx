import { LOCAL_PRESENTATION } from '../story/buildMode';
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AtlasData } from '../domain/types';
import type { GeoBase } from '../domain/geoBase';
import { buildBibliography, displayMetadata, type BibliographyEntry, type BibliographyModel } from './catalog.mjs';
import './bibliography.css';

interface CitationOrigin { alias: string; locators: string[] }
interface Service { model: BibliographyModel; open: (entry?: BibliographyEntry, trigger?: HTMLElement, origin?: CitationOrigin) => void }
const BibliographyContext = createContext<Service | null>(null);
export const useBibliography = () => useContext(BibliographyContext);
const normalized = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
const previewText = (s: string) => s.replace(/https?:\/\/\S+/g, '(enlace en la ficha)');
export const sourceAnchor = (entry: Pick<BibliographyEntry, 'code' | 'id'>) => `fuente-${entry.code ?? encodeURIComponent(entry.id)}`;
const sourceParam = () => new URLSearchParams(window.location.hash.slice(1)).get('fuente');
const withoutSource = () => { const p = new URLSearchParams(window.location.hash.slice(1)); p.delete('fuente'); return p.size ? `#${p}` : ''; };
const replaceHash = (hash: string) => {
  const oldURL = window.location.href;
  window.history.replaceState(null, '', hash || window.location.pathname + window.location.search);
  // replaceState no emite hashchange: la escena también debe procesar el retorno.
  if (window.location.href !== oldURL) window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: window.location.href }));
};

function useModal(active: boolean, ref: React.RefObject<HTMLElement>, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const roots = [...document.querySelectorAll<HTMLElement>('.sx')];
    const previous = roots.map(r => r.inert);
    roots.forEach(r => { r.inert = true; });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
      if (e.key !== 'Tab') { e.stopPropagation(); return; }
      const list = [...(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, summary, a[href], [tabindex="0"]') ?? [])].filter(el => !el.hidden);
      const first = list[0], last = list[list.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (!ref.current?.contains(document.activeElement) || e.shiftKey && document.activeElement === first || !e.shiftKey && document.activeElement === last) {
        e.preventDefault(); (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', key, true);
    return () => { roots.forEach((r,i) => { r.inert = previous[i] ?? false; }); document.removeEventListener('keydown', key, true); };
  }, [active, ref, onClose]);
}

export function BibliographyProvider({ data, geoBase, dataBase = `${import.meta.env.BASE_URL}data/`, children }: { data: AtlasData; geoBase: GeoBase | null; dataBase?: string; children: ReactNode }) {
  const model = useMemo(() => buildBibliography({ ...data, geoBase }), [data, geoBase]);
  const initial = useRef(sourceParam());
  const [opened, setOpened] = useState(!!initial.current);
  const [selected, setSelected] = useState<string | null>(initial.current === 'biblioteca' ? null : initial.current);
  const [origin, setOrigin] = useState<CitationOrigin | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const returnHash = useRef(withoutSource());
  const returnFocus = useRef<HTMLElement | null>(null);
  const scrolls = useRef<Array<[Element, number]>>([]);
  const panel = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      for (const [el,top] of scrolls.current) if (el.isConnected) el.scrollTop = top;
      const target = returnFocus.current?.isConnected ? returnFocus.current : document.querySelector<HTMLElement>('[data-testid=bibliography-access]');
      target?.focus({ preventScroll: true });
    });
  }, []);
  const close = useCallback(() => {
    setOpened(false); replaceHash(returnHash.current); restoreFocus();
  }, [restoreFocus]);
  const open = useCallback((entry?: BibliographyEntry, trigger?: HTMLElement, citationOrigin?: CitationOrigin) => {
    if (!opened) {
      returnHash.current = withoutSource(); returnFocus.current = trigger ?? document.activeElement as HTMLElement;
      scrolls.current = [...document.querySelectorAll('.sx *')].filter(e => e.scrollTop > 0).map(e => [e, e.scrollTop]);
    }
    setOrigin(citationOrigin ?? null); setSearch(''); setFilter(''); setSelected(entry?.code ?? entry?.id ?? null); setOpened(true);
    const params = new URLSearchParams(window.location.hash.slice(1)); params.set('fuente', entry?.code ?? entry?.id ?? 'biblioteca');
    window.history.pushState(null, '', `#${params}`);
  }, [opened]);
  const service = useMemo(() => ({ model, open }), [model, open]);
  useModal(opened, panel, close);
  useEffect(() => {
    // La navegación por URL no hereda el localizador de una cita abierta antes.
    const on = () => { const id = sourceParam(); if (!id && opened) restoreFocus(); setOrigin(null); setOpened(!!id); setSelected(id === 'biblioteca' ? null : id); if (id) { setSearch(''); setFilter(''); } };
    window.addEventListener('hashchange', on); window.addEventListener('popstate', on);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on); };
  }, [opened, restoreFocus]);
  useLayoutEffect(() => {
    if (!opened) return;
    const entry = model.entries.find(e => e.code === selected || e.id === selected);
    const target = entry ? document.getElementById(sourceAnchor(entry)) : null;
    if (target) { target.scrollIntoView?.({ block: 'start', behavior: 'auto' }); target.focus({ preventScroll: true }); }
    else searchRef.current?.focus({ preventScroll: true });
  }, [opened, selected, model]);
  const list = model.entries.filter(e => (!filter || e.type === filter) && (!search || e.searchText.includes(normalized(search))));
  const selectedEntry = model.entries.find(e => e.code === selected || e.id === selected);
  return <BibliographyContext.Provider value={service}>
    {children}
    {opened && createPortal(<div className="bib-overlay" data-testid="bibliography-overlay" onPointerDown={e => { if (e.target === e.currentTarget) { e.preventDefault(); e.stopPropagation(); close(); } }}>
      <section ref={panel} className="bib-library" role="dialog" aria-modal="true" aria-labelledby="bibliography-title" data-testid="bibliography">
        <header className="bib-header"><div><p className="bib-eyebrow">Procedencia y lectura crítica</p><h1 id="bibliography-title">Fuentes y metodología</h1></div><button type="button" onClick={close} className="bib-close">Volver al mapa</button></header>
        <p className="bib-method">Los códigos identifican obras y recursos, no aprobaciones. Disponibilidad del enlace, cotejo documental, licencia y autorización editorial son comprobaciones distintas. Las geometrías censales son reconstrucciones retrospectivas; las referencias actuales no prueban un emplazamiento histórico.</p>
        <div className="bib-tools"><label>Buscar por código, autor, institución o título<input ref={searchRef} type="search" value={search} onChange={e => setSearch(e.target.value)} /></label><label>Tipo de fuente<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">Todos los tipos</option>{[...new Set(model.entries.map(e => e.type))].sort().map(t => <option key={t} value={t}>{({ HIS:'Historia y documentos', LEG:'Legislación', CEN:'Censos', GEO:'Geografía', ARQ:'Arqueología', DAT:'Datos administrativos', INT:'Metodología interna', SIN:'Identidad pendiente' } as Record<string,string>)[t] ?? t}</option>)}</select></label></div>
        <p className="bib-count" role="status">{list.length} referencias</p>
        {selected && !selectedEntry && <p role="alert" className="bib-notfound">No encontramos esa fuente en esta edición del atlas. Puede que el enlace esté desactualizado o que la fuente no se haya publicado. Podés buscarla por código, autor o título en la lista de abajo.</p>}
        <div className="bib-column-head" aria-hidden="true"><span>Código</span><span>Descripción</span><span>Enlace</span></div>
        <div className="bib-entries">{list.map(entry => <article key={entry.id} id={sourceAnchor(entry)} tabIndex={-1} className="bib-entry" data-highlighted={entry === selectedEntry} data-code={entry.code ?? undefined}>
          <div className="bib-entry-code"><strong>{entry.code ?? 'Sin código'}</strong>{entry.internal && <small>Documento interno</small>}</div>
          <div><h2>{entry.title}</h2>{entry === selectedEntry && origin && <p className="bib-selected-use"><strong>Referencia de esta cita:</strong> {origin.locators.join(' · ') || 'Localizador específico no consignado'}</p>}<p>{entry.author ?? 'Autor o institución no consignados'} · {entry.date ?? 'Fecha documental no consignada'}</p>
            {entry.issues.length > 0 && <ul className="bib-warnings">{entry.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
            {entry.variants.map(v => <details key={v.alias} className="bib-resource" open={entry === selectedEntry && (!origin || origin.alias === v.alias)}><summary>{v.title ?? 'Ficha sin identificar'} · {v.role}</summary><dl>
              {__BUILD_MODE__ !== 'public' && !LOCAL_PRESENTATION && <><dt>Identificador técnico</dt><dd>{v.alias}</dd></>}<dt>Autor / institución</dt><dd>{v.author ?? 'No consignado'}</dd><dt>Fecha / edición</dt><dd>{v.date ?? 'No consignada'}{v.edition && ` · ${v.edition}`}</dd>
              <dt>Referencia original</dt><dd>{v.title ?? 'Ausente o desalineada; requiere revisión humana'}</dd>
              <dt>Otros metadatos conservados</dt><dd>{displayMetadata(v.metadata) || 'No consignados'}</dd>
              <dt>Licencia y condiciones</dt><dd>{displayMetadata(v.license) || 'Sin verificación consignada'}</dd><dt>Atribución</dt><dd>{displayMetadata(v.attribution) || 'Consultar condiciones de la obra y del recurso'}</dd>
              <dt>Modificaciones / adaptaciones</dt><dd>{displayMetadata(v.modifications) || 'No consignadas en esta ficha; consultar las advertencias del componente'}</dd><dt>Verificación documental declarada</dt><dd>{displayMetadata(v.verification) || 'Sin cotejo documentado en esta ficha'}. No equivale a aprobación editorial.</dd>
            </dl>{v.warnings.map((w,i) => <p key={i} className="bib-warning">{w}</p>)}</details>)}
            <details className="bib-uses"><summary>Usos, páginas y dependencias editoriales ({entry.uses.length})</summary><ul>{entry.uses.map((u,i) => <li key={i}><code>{u.unit}</code>{u.relation === 'context' && ' (asociación de escena; aprobación en la unidad citante)'}{u.locators.length > 0 ? ` · ${u.locators.join(' · ')}` : ' · Localizador específico no consignado'}{u.note && ` · ${u.note}`}</li>)}</ul><p>La aprobación pertenece a cada unidad 6P y a sus dependencias; catalogar la fuente no autoriza esos usos.</p></details>
          </div>
          <div className="bib-entry-links">{entry.variants.flatMap(v => [...v.urls, ...(v.localAsset ? [dataBase.replace(/\/?$/, '/') + v.localAsset] : [])].map(url => ({ alias: v.alias, url }))).filter((v,i,a) => a.findIndex(x => x.url === v.url) === i).map((v,i) => <a key={v.url} href={v.url} target="_blank" rel="noreferrer noopener">{i === 0 ? 'Abrir fuente original' : `Otro recurso (${i+1})`}<span className="sr-only"> de {entry.code ?? entry.title} (se abre en otra pestaña)</span></a>)}{entry.variants.every(v => !v.urls.length && !v.localAsset) && <span>Sin enlace público identificado</span>}</div>
        </article>)}</div>
        {!list.length && <p>No hay coincidencias. Probá otro código o quitá el filtro.</p>}
      </section>
    </div>, document.body)}
  </BibliographyContext.Provider>;
}

export function BibliographyAccess() {
  const service = useBibliography();
  return <button type="button" className="sx-btn sx-btn--ghost bib-access" aria-label="Fuentes y metodología" onClick={e => service?.open(undefined, e.currentTarget)} data-testid="bibliography-access"><span className="bib-access-long">Fuentes y metodología</span><span className="bib-access-short" aria-hidden="true">Fuentes</span></button>;
}

export function Citation({ alias, locators = [], label }: { alias: string; locators?: string[]; label?: string }) {
  const service = useBibliography();
  const entry = service?.model.byAlias.get(alias);
  const [hover, setHover] = useState(false), [card, setCard] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 12, width: 280 });
  const button = useRef<HTMLButtonElement>(null), dialog = useRef<HTMLElement>(null), tooltip = useRef<HTMLSpanElement>(null);
  const input = useRef('keyboard'); const suppressReturnPreview = useRef(false); const id = useId();
  const closeCard = useCallback(() => { setCard(false); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); }, []);
  useModal(card, dialog, closeCard);
  useLayoutEffect(() => { if (card) dialog.current?.querySelector<HTMLButtonElement>('button')?.focus(); }, [card]);
  useLayoutEffect(() => {
    if (!hover) return;
    const move = () => { const r = button.current?.getBoundingClientRect(); if (!r) return; const width = Math.min(310, window.innerWidth - 24); setPosition({ width, left: Math.max(12, Math.min(r.left, window.innerWidth - width - 12)), top: Math.max(12, Math.min(r.bottom + 8, window.innerHeight - (tooltip.current?.getBoundingClientRect().height || 170) - 12)) }); };
    move(); window.addEventListener('scroll', move, true); window.addEventListener('resize', move);
    return () => { window.removeEventListener('scroll', move, true); window.removeEventListener('resize', move); };
  }, [hover]);
  if (!service || !entry) return <span className="bib-unresolved" title={alias}>Referencia pendiente: {label ?? alias}</span>;
  const variant = entry.variants.find(v => v.alias === alias);
  const title = variant?.incomplete ? `Ficha ausente o desalineada — ${alias}` : variant?.previewTitle ?? entry.title;
  const author = variant ? variant.author : entry.author;
  const date = variant ? variant.date : entry.date;
  const code = entry.code ?? 'Referencia pendiente';
  const open = () => { suppressReturnPreview.current = true; setCard(false); setHover(false); service.open(entry, button.current ?? undefined, { alias, locators }); };
  return <span className="bib-citation">
    <button ref={button} type="button" className="bib-code" data-citation={alias} data-code={entry.code ?? undefined} aria-label={`${code}. ${previewText(title).slice(0,140)}. Consultar fuente`} aria-describedby={hover ? id : undefined} aria-haspopup="dialog"
      onPointerDown={e => { input.current = e.pointerType; }}
      onPointerEnter={e => { if (e.pointerType === 'mouse') { input.current = 'mouse'; setHover(true); } }} onPointerLeave={() => setHover(false)}
      onFocus={() => { if (suppressReturnPreview.current) { suppressReturnPreview.current = false; return; } if (input.current !== 'touch') setHover(true); }} onBlur={() => setHover(false)}
      onKeyDown={e => { if (e.key === 'Escape' && hover) { e.stopPropagation(); setHover(false); } }}
      onClick={e => { if (input.current === 'touch' && e.detail !== 0) { setHover(false); setCard(true); } else open(); }}>[{code}]</button>
    {hover && !card && createPortal(<aside aria-label="Vista previa bibliográfica"><span ref={tooltip} id={id} role="tooltip" className="bib-tooltip" style={position}><strong>{code} — {previewText(title).slice(0,130)}</strong><span>{previewText(locators.join(' · ')) || 'Pasaje específico no consignado'}</span><span>Hacé clic para consultar la fuente completa.</span></span></aside>, document.body)}
    {card && createPortal(<div className="bib-overlay bib-overlay--preview" onPointerDown={e => { if (e.target === e.currentTarget) { e.preventDefault(); e.stopPropagation(); closeCard(); } }}><section ref={dialog} className="bib-preview" role="dialog" aria-modal="true" aria-labelledby={`${id}-card`}><button type="button" className="bib-close" onClick={closeCard}>Cerrar vista previa</button><h2 id={`${id}-card`}>{code} — {previewText(title).slice(0,130)}</h2><p>{author ?? 'Autor o institución no consignados'}</p><p>{date ?? 'Fecha documental no consignada'}</p><p>{previewText(locators.join(' · ')) || 'Referencia específica no consignada'}</p><button type="button" className="bib-primary" onClick={open}>Ver fuente completa</button></section></div>, document.body)}
  </span>;
}

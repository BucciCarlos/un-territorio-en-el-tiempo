import type { EditorialData, EditorialEvent, GrandPeriod, ThreadPackage } from '../domain/editorial';
import type { PanelTab } from '../state/atlasReducer';
import { romanOf, type HistoryStop } from '../history/model';
import { SourceList } from './SourceList';
import { Citation, useBibliography } from '../bibliography/Bibliography';
import { UncertaintyBlock } from './UncertaintyBlock';
import { useBuildKind } from '../story/buildMode';

/** E17: los rótulos y avisos de revisión existen solo en la vista de revisión (en la compilación pública ni se renderizan ni viajan en el paquete). */
function useReview(): boolean {
  const kind = useBuildKind();
  return __BUILD_MODE__ !== 'public' && kind === 'review';
}

interface Props {
  tab: PanelTab;
  ed: EditorialData;
  stop: HistoryStop;
  stops: HistoryStop[];
  statement: string;
  onSelectStop: (id: string) => void;
}

const FACET_LABEL: Record<string, string> = {
  acto: 'Acto', sancion: 'Sanción', promulgacion: 'Promulgación', publicacion: 'Publicación', vigencia: 'Vigencia',
  implementacion: 'Implementación', modificacion: 'Modificación', ratificacion: 'Ratificación',
};
const facetLabel = (k: string) => FACET_LABEL[k] ?? k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ');

function Pending({ items, title }: { items: string[]; title: string }) {
  return (
    <>
      <h3>{title}</h3>
      <ul className="warning-list" data-testid="pending-list">
        {items.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </>
  );
}

function EventCard({ e, ed }: { e: EditorialEvent; ed: EditorialData }) {
  const bibliography = useBibliography();
  const review = useReview();
  const src = (id: string) => ed.sources.find((s) => s.id === id);
  const ed_ = e.editorial;
  return (
    <article className="hito-card" data-testid="hito-card" data-event-id={e.id}>
      <p className="eyebrow">Hito documentado · {e.actDate.label}</p>
      <h2 className="panel__title">{e.title}</h2>
      <p>{__BUILD_MODE__ !== 'public' && review && <><span className="badge badge--warn" data-validation={e.validation.status}>En revisión · no validado</span>{' '}</>}
        <span className="badge badge--neutral">Evidencia: {ed_.tipoEvidencia.nivel === 'primary_document' ? 'documento primario' : ed_.tipoEvidencia.nivel} · lectura {ed_.tipoEvidencia.lectura.replace(/_/g, ' ')}</span></p>
      <p className="summary">{e.summary}</p>
      <div className="notice notice--info" data-testid="hito-cartography">
        <strong>Representación cartográfica:</strong> ninguna. {e.cartographicRelation.status === 'none' ? e.cartographicRelation.reason : ''}
      </div>
      <details>
        <summary>Explicación ampliada</summary>
        <p>{ed_.explicacionAmpliada}</p>
        {ed_.actores.length > 0 && <p className="muted">Actores: {ed_.actores.join('; ')}.</p>}
      </details>
      <h3>Fechas</h3>
      <dl className="facts" data-testid="hito-dates">
        {Object.entries(ed_.fechas).map(([k, f]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>{facetLabel(k)}</dt>
            <dd>
              {f.fecha ?? 'no verificada'} <span className={`badge badge--${/^verificada/.test(f.estado) ? 'ok' : 'warn'}`}>{f.estado.replace(/_/g, ' ')}</span>
              {f.nota && <span className="muted"> {f.nota}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <h3>Fuentes y localizadores</h3>
      <ul className="source-list" data-testid="hito-sources">
        {ed_.fuentes.map((f, i) => {
          const s = src(f.sourceId);
          return (
            <li key={i} className="source">
              <p className="source__title">{bibliography ? <Citation alias={`editorial:${f.sourceId}`} locators={[f.locator]} /> : s?.title ?? f.sourceId}</p>
              <p className="source__note"><strong>Localizador:</strong> {f.locator}</p>
              <p className="source__note"><strong>Respalda:</strong> {f.soporta}</p>
              {!bibliography && s?.url && <p className="muted"><a href={s.url} target="_blank" rel="noreferrer noopener">Abrir fuente<span className="sr-only"> (se abre en una pestaña nueva)</span></a></p>}
            </li>
          );
        })}
      </ul>
      <h3>Incertidumbre</h3>
      <UncertaintyBlock uncertainty={e.uncertainty} />
      <h3>Qué no permite concluir</h3>
      <p>{ed_.queNoPermiteConcluir}</p>
      {__BUILD_MODE__ !== 'public' && review && (
        <>
          <h3>Revisión humana pendiente</h3>
          <ul className="warning-list">{ed_.revisionHumana.map((r) => <li key={r}>{r}</li>)}</ul>
        </>
      )}
      <p className="muted">Ubicación: {e.location.status === 'unlocated' ? e.location.reason : ''}</p>
    </article>
  );
}

function ThreadView({ t }: { t: ThreadPackage }) {
  return (
    <section data-testid="thread-view">
      <p className="eyebrow">Hilo temático · pendiente de fuentes</p>
      <h2 className="panel__title">{t.title}</h2>
      <p><span className="badge badge--warn">Pendiente de fuentes</span></p>
      <p className="summary">{t.scope}</p>
      <div className="notice notice--info"><strong>Lo que el paquete sí dice.</strong> {t.fromPackage.note}</div>
      <h3>Tres planos que no se mezclan</h3>
      <ul className="warning-list">{t.planes.map((p) => <li key={p.id}><strong>{p.title}:</strong> pendiente. {p.needs}</li>)}</ul>
      <h3>Temas propuestos (sin fechas ni afirmaciones)</h3>
      <ol className="warning-list">{t.steps.map((s) => <li key={s.id}><strong>{s.title}.</strong> {s.needs}</li>)}</ol>
      <p className="notice notice--warn"><strong>Cartografía.</strong> {t.cartography.note}</p>
      <Pending items={t.pending} title="Qué falta" />
    </section>
  );
}

function PeriodView({ p, ed, onSelectStop, statement }: { p: GrandPeriod; ed: EditorialData; onSelectStop: (id: string) => void; statement: string }) {
  const review = useReview();
  const evs = p.eventIds.map((id) => ed.events.find((e) => e.id === id)).filter((e): e is EditorialEvent => !!e);
  return (
    <section>
      <p className="eyebrow">Etapa {romanOf(p.order)} de {ed.periods.length} · agrupación narrativa · {p.spanLabel}</p>
      <h2 className="panel__title">{p.title}</h2>
      {__BUILD_MODE__ !== 'public' && review && <p><span className="badge badge--warn" data-validation={p.validation.status}>En revisión · no validado</span></p>}
      {p.relato.texts.length > 0 ? (
        p.relato.texts.map((t, i) => <p key={i} className="summary">{t}</p>)
      ) : (
        <p className="summary summary--pending" data-testid="summary-pending">{__BUILD_MODE__ !== 'public' && review ? 'Relato de esta etapa: pendiente de fuentes verificadas y de revisión. No se muestra historia sin respaldo.' : 'Esta etapa no tiene un relato propio en esta edición: no se muestra historia sin respaldo.'}</p>
      )}
      {__BUILD_MODE__ !== 'public' && review && p.relato.extractedFrom && <p className="muted">Procedencia del texto: {p.relato.extractedFrom}. Borrador de la investigación, sin validar.</p>}
      <div className="notice notice--warn" data-testid="period-cartography"><strong>Sin cartografía verificada.</strong> {p.cartography.note}</div>
      <h3>Hitos documentados</h3>
      {evs.length === 0 ? (
        <p className="muted">Esta etapa todavía no tiene hitos con respaldo documental registrado.</p>
      ) : (
        <ul className="card-list">
          {evs.map((e) => (
            <li key={e.id} className="hito-link">
              <button type="button" className="link" onClick={() => onSelectStop(e.id)}><strong>{e.actDate.year}</strong> · {e.title}</button>
            </li>
          ))}
        </ul>
      )}
      {__BUILD_MODE__ !== 'public' && review && <Pending items={p.pending} title="Qué falta para contar y mapear esta etapa" />}
      <p className="notice notice--info" data-testid="completeness-note">{statement}</p>
    </section>
  );
}

export function HistoryPanel({ tab, ed, stop, stops, statement, onSelectStop }: Props) {
  const review = useReview();
  const gp = ed.periods.find((p) => p.id === stop.grandId);
  const event = stop.kind === 'event' ? ed.events.find((e) => e.id === stop.id) : undefined;
  const thread = stop.kind === 'thread' ? ed.threads.find((t) => t.id === stop.id) : undefined;

  if (tab === 'events') {
    if (event) return <EventCard e={event} ed={ed} />;
    return (
      <section>
        <h2 className="panel__title">Hitos documentados</h2>
        <p className="muted">Elegí un hito en la línea de tiempo para ver su ficha, fechas, fuentes y localizadores.</p>
        <ul className="card-list">
          {stops.filter((s) => s.kind === 'event').map((s) => (
            <li key={s.id}><button type="button" className="link" onClick={() => onSelectStop(s.id)}><strong>{s.year}</strong> · {s.title}</button></li>
          ))}
        </ul>
      </section>
    );
  }
  if (tab === 'sources') {
    const ids = new Set<string>([...(gp?.sourceIds ?? []), ...(event ? [...event.sourceIds, ...event.editorial.fuentes.map((f) => f.sourceId)] : [])]);
    const list = ed.sources.filter((s) => ids.has(s.id));
    return (
      <section>
        <h2 className="panel__title">Fuentes de esta parada</h2>
        <SourceList sources={list} empty={thread ? 'Este hilo todavía no tiene fuentes verificadas.' : 'Esta etapa no tiene fuentes incorporadas.'} />
        <p className="muted">{__BUILD_MODE__ !== 'public' && review ? 'Las licencias de los textos del proyecto están por definir; las fuentes se citan, no se reproducen.' : 'Las fuentes se citan, no se reproducen. Las condiciones de uso de los textos del proyecto figuran en «Sobre este atlas».'}</p>
      </section>
    );
  }
  if (tab === 'scope') {
    // «Qué no se muestra» es una lista de la revisión (acontecimientos condicionados y candidatos excluidos): la edición pública no nombra contenido que no publica.
    return __BUILD_MODE__ === 'public' || !review ? null : (
      <section data-testid="scope-panel">
        <h2 className="panel__title">Qué no se muestra</h2>
        <p className="muted">{ed.excluded.note}</p>
        <h3>Acontecimientos condicionados ({ed.excluded.conditioned.length})</h3>
        <ul className="warning-list">
          {ed.excluded.conditioned.map((c) => <li key={c.id}><strong>{c.title}</strong> ({c.date}). {c.motivo}</li>)}
        </ul>
        <h3>Candidatos excluidos</h3>
        <ul className="warning-list">{ed.excluded.excludedCandidates.map((c) => <li key={c.title}>{c.title}</li>)}</ul>
        <p className="notice notice--warn">Nada de este atlas está validado históricamente. Este es un prototipo con contenido provisional en revisión.</p>
      </section>
    );
  }
  // 'period' (y cualquier otra) → etapa o hilo
  if (thread) return __BUILD_MODE__ !== 'public' && review ? <ThreadView t={thread} /> : null;
  if (event) return gp ? <PeriodView p={gp} ed={ed} onSelectStop={onSelectStop} statement={statement} /> : null;
  return gp ? <PeriodView p={gp} ed={ed} onSelectStop={onSelectStop} statement={statement} /> : null;
}

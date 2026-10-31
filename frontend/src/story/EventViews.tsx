import { HistoricalEvidence } from './HistoricalEvidence';
import { Citation, useBibliography } from '../bibliography/Bibliography';
import type { ChipCorrection } from '../domain/narrativeCorrections';
import { useReviewUI, LOCAL_PRESENTATION } from './buildMode';
import { cleanLectura, cleanLocators, cleanRights, isPublicView } from './publicText';
import type { EventRecord, EventSourceRef, EventState, NarrativeEventsPackage, SourceEntry, SymbolRecord } from '../domain/narrativeEvents';

export const STATE_LABEL: Record<EventState, string> = __BUILD_MODE__ === 'public' ? ({} as Record<EventState, string>) : {
  ficha_5d: 'Con ficha editorial',
  corroborado: 'Corroborado en fuentes (no es aprobación)',
  condicionado: 'Condicionado: requiere verificación',
  documentado_con_reservas: 'Documentado con reservas',
  candidato: 'Candidato en revisión',
  retenido: 'Retenido: no se presenta como hecho',
};
export const STATE_SHORT: Record<EventState, string> = {
  ficha_5d: 'ficha',
  corroborado: 'corroborado',
  condicionado: 'condicionado',
  documentado_con_reservas: 'con reservas',
  candidato: 'candidato',
  retenido: 'retenido',
};
const PKG_LABEL: Record<string, string> = __BUILD_MODE__ === 'public' ? {} : { '5D': 'Paquete editorial 5D', '6C': 'Orígenes y colonias (6C)', '6D': 'Conflictos y territorio (6D)', '6E': 'Malvinas (6E)', '6F': 'Símbolos y cultura (6F)' };

/**
 * Fuentes citadas, en forma COMPACTA y secundaria (tipografía chica, contraste suave): título enlazado, autoría y una sola línea de
 * notas (localizador, lectura, licencia, cautela). Una ficha de fuente desalineada o ausente se dice, no se interpreta. No intercalan
 * bloques grandes en el relato: van agrupadas al final (ver `EventNotes`).
 */
export function RefSources({ refs, catalog, testid }: { refs: EventSourceRef[]; catalog: Record<string, SourceEntry>; testid?: string }) {
  const bibliography = useBibliography();
  const pub = isPublicView(useReviewUI());
  if (refs.length === 0) return <p className="muted refs__empty">{pub ? 'Sin fuentes registradas.' : 'Sin fuentes registradas en el paquete.'}</p>;
  if (bibliography) return <ol className="refs" data-testid={testid}>{refs.map(r => {
    const s = catalog[r.ref];
    const locators = cleanLocators(r.locators, pub);
    return <li key={r.ref} className="refs__item" data-source-ref={r.ref}><Citation alias={r.ref} locators={locators} />
      {locators.length > 0 && <span className="refs__notes"> Localizador: {locators.join(' · ')}</span>}
      {cleanLectura(r.lectura ?? s?.lectura, pub) && <span className="refs__notes"> Lectura: {String(cleanLectura(r.lectura ?? s?.lectura, pub)).replace(/_/g, ' ')}</span>}
      {s?.licencia && <span className="refs__notes"> Licencia / derechos: {s.licencia}</span>}
      {s?.cautela && <span className="refs__notes"> {s.cautela}</span>}
      {s?.malformed && <span className="refs__warn"> {pub ? 'La ficha de esta fuente está incompleta; solo se conserva su identificador. No se interpreta.' : 'La ficha de esta fuente tiene campos desalineados en el paquete de origen; solo se conserva su identificador. No se interpreta.'}</span>}
      {(!s || s.missing) && <span className="refs__warn"> {pub ? 'Sin ficha de esta fuente en el catálogo.' : 'Sin ficha de fuente en el catálogo del paquete.'}</span>}
    </li>;
  })}</ol>;
  return (
    <ol className="refs" data-testid={testid}>
      {refs.map((r) => {
        const s = catalog[r.ref];
        const title = s?.title ?? `Fuente ${r.ref.replace(/^\w+:/, '')}`;
        const notes = [
          cleanLocators(r.locators, pub).length > 0 ? `Localizador: ${cleanLocators(r.locators, pub).join(' · ')}` : null,
          cleanLectura(r.lectura ?? s?.lectura, pub) ? `Lectura: ${String(cleanLectura(r.lectura ?? s?.lectura, pub)).replace(/_/g, ' ')}` : null,
          s?.licencia ? `Licencia / derechos: ${s.licencia}` : null,
          s?.cautela || null,
        ].filter(Boolean);
        return (
          <li key={r.ref} className="refs__item" data-source-ref={r.ref}>
            {s?.url ? (
              <a href={s.url} target="_blank" rel="noreferrer noopener" className="refs__title">{title}<span className="sr-only"> (se abre en una pestaña nueva)</span></a>
            ) : (
              <span className="refs__title">{title}</span>
            )}
            {s?.author && <span className="refs__author"> — {s.author}</span>}
            {notes.length > 0 && <span className="refs__notes"> {notes.join(' · ')}</span>}
            {s?.malformed && <span className="refs__warn"> {pub ? 'La ficha de esta fuente está incompleta; solo se conserva su identificador. No se interpreta.' : 'La ficha de esta fuente tiene campos desalineados en el paquete de origen; solo se conserva su identificador. No se interpreta.'}</span>}
            {s?.missing && <span className="refs__warn"> {pub ? 'Sin ficha de esta fuente en el catálogo.' : 'Sin ficha de fuente en el catálogo del paquete.'}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Intervención de 6L sobre un chip: es una PROPUESTA de fecha, síntesis o reserva; no está aprobada. */
export function CorrectionNote({ c }: { c: ChipCorrection }) {
  // La reserva histórica se conserva; solo se omite su envoltura editorial interna.
  if (LOCAL_PRESENTATION) return c.reserva ? <p className="notice notice--info" data-testid="record-historical-caveat">{c.reserva}</p> : null;
  return (
    <p className={`notice notice--${c.grupo === 'B' ? 'warn' : 'info'}`} data-testid="record-correction" data-grupo={c.grupo}>
      <strong>Corrección propuesta por 6L (en revisión, no aprobada).</strong>{' '}
      {c.date && <>Fecha propuesta: {c.date}. </>}
      {c.summary && <>La síntesis de abajo es la propuesta. </>}
      {c.reserva && <>Reserva: {c.reserva} </>}
      {c.grupo === 'B' && <>Sigue pendiente de revisión especializada.</>}
    </p>
  );
}

/**
 * Cuerpo narrativo de un acontecimiento, en este orden: texto breve y continuo → contexto adicional → lugar → reservas que cambian la
 * interpretación (se quedan PRÓXIMAS al relato, no se esconden) → episodios relacionados. Las fuentes NO van aquí: están en `EventNotes`.
 */
export function EventBody({ rec, placeNote, correction }: { rec: EventRecord; placeNote?: string; correction?: ChipCorrection }) {
  const pub = isPublicView(useReviewUI());
  return (
    <>
      {__BUILD_MODE__ !== 'public' && correction && <CorrectionNote c={correction} />}
      {(correction?.summary ?? rec.summary) && <p className="summary" data-testid="record-summary">{correction?.summary ?? rec.summary}</p>}
      {rec.marcador && <p className="story-meta"><strong>Resultado registrado:</strong> {rec.marcador}</p>}
      {correction?.summary && rec.summary && correction.summary !== rec.summary && (
        <details className="muted" data-testid="record-previous"><summary>Texto anterior de la investigación</summary><p>{rec.summary}</p></details>
      )}
      {rec.context && <><h3>Contexto</h3><p>{rec.context}</p></>}
      {rec.consequence && <><h3>Consecuencia</h3><p>{rec.consequence}</p></>}
      {rec.importance && <><h3>Por qué importa</h3><p>{rec.importance}</p></>}
      {(rec.place || placeNote) && (
        <>
          <h3>Lugar</h3>
          {rec.place && <p>{rec.place}</p>}
          {placeNote && <p className="notice notice--info" data-testid="record-place">{placeNote}</p>}
        </>
      )}
      {rec.extra && rec.extra.length > 0 && <ul className="warning-list">{rec.extra.map((x) => <li key={x}>{x}</li>)}</ul>}
      {rec.actors && rec.actors.length > 0 && <p className="muted">Actores mencionados: {rec.actors.join('; ')}.</p>}
      {rec.reservas && rec.reservas.length > 0 && (
        <>
          <h3>Reservas y límites</h3>
          <ul className="warning-list" data-testid="record-reservas">{rec.reservas.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}
      {rec.children && rec.children.length > 0 && (
        <>
          <h3>Episodios y batallas relacionados ({rec.children.length})</h3>
          <ul className="card-list" data-testid="record-children">
            {rec.children.map((c) => (
              <li key={c.id} className="source">
                <p className="source__title">{c.title} · {c.date}</p>
                <p className="source__note">{c.summary}</p>
                <p className="muted">{(!pub || c.state === 'condicionado') && <><span className={`badge badge--${c.state === 'condicionado' ? 'warn' : 'neutral'}`}>{STATE_SHORT[c.state] ?? c.state}</span>{' '}</>}Localización de combate no verificada: no se ubica en el mapa.</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** Fuentes y notas documentales: UN bloque al final de la sección, con tipografía secundaria. */
export function EventNotes({ rec, pkg }: { rec: EventRecord; pkg: NarrativeEventsPackage }) {
  const review = useReviewUI();
  const pub = isPublicView(review);
  return (
    <footer className="notes" data-testid="record-notes">
      <h3 className="notes__title">Fuentes y notas documentales</h3>
      <RefSources refs={rec.sources ?? []} catalog={pkg.fuentes} testid="record-sources" />
      {rec.rights && cleanRights(rec.rights, pub) && <p className="notes__line" data-testid="record-rights"><strong>Derechos:</strong> {cleanRights(rec.rights, pub)}</p>}
      {rec.agregadoPorFecha && <p className="notes__line">Detalle agregado a este paso por la fecha del acontecimiento.</p>}
      {__BUILD_MODE__ !== 'public' && review && <p className="notes__line">Revisión: editorial, histórica y de derechos pendientes; publicación no aprobada.</p>}
    </footer>
  );
}

/** Ficha de un acontecimiento de 6C–6F: año y título → relato → contexto y reservas → fuentes al final. */
export function EventCard({ rec, pkg, placeNote, correction }: { rec: EventRecord; pkg: NarrativeEventsPackage; placeNote?: string; correction?: ChipCorrection }) {
  const review = useReviewUI();
  if (rec.retained) {
    return (
      <article className="hito-card" data-testid="record-card" data-event-key={rec.key}>
        <p className="eyebrow">Acontecimiento retenido · {rec.date}</p>
        <h2 className="panel__title">{rec.title}</h2>
        <p className="notice notice--warn" data-testid="record-retained">
          Se lo mantiene como <strong>condicionado</strong>: requiere verificación y consulta de especialistas. Se nombra para que la escena sea transparente, pero no se resume ni se presenta como hecho establecido.
        </p>
      </article>
    );
  }
  return (
    <article className="hito-card" data-testid="record-card" data-event-key={rec.key}>
      <p className="eyebrow">{__BUILD_MODE__ !== 'public' && review ? `${PKG_LABEL[rec.pkg] ?? rec.pkg} · ` : ''}{rec.date}</p>
      <h2 className="panel__title">{rec.title}</h2>
      <p className="story-badges">
        {__BUILD_MODE__ !== 'public' && review && <span className={`badge badge--${rec.state === 'condicionado' ? 'warn' : 'neutral'}`} data-testid="record-state">{STATE_LABEL[rec.state]}</span>}{' '}
        {__BUILD_MODE__ !== 'public' && review && <span className="badge badge--warn">En revisión · no aprobado</span>}
        {rec.hilo && <> <span className="badge badge--neutral" data-testid="record-hilo">Plano: {rec.hilo === 'guerra1982' ? 'guerra de 1982' : rec.hilo}</span></>}
      </p>
      <EventBody rec={rec} placeNote={placeNote} correction={correction} />
      <HistoricalEvidence rec={rec} pkg={pkg} />
      <EventNotes rec={rec} pkg={pkg} />
    </article>
  );
}

/** Línea de tiempo tipográfica de un símbolo patrio. No hay imágenes: ninguna tiene fidelidad, procedencia y derechos comprobados. */
export function SymbolsView({ symbols, catalog, highlight, withCards }: { symbols: SymbolRecord[]; catalog: Record<string, SourceEntry>; highlight?: string; withCards?: boolean }) {
  const srcTitle = (ref: string) => catalog[ref]?.title ?? ref.replace(/^\w+:/, '');
  return (
    <section data-testid="symbols-view">
      <h2 className="panel__title">Bandera, himno y escudo</h2>
      <p className="notice notice--info" data-testid="symbols-noimage">
        <strong>Sin imágenes.</strong> No se muestra ninguna representación gráfica: ninguna tiene fidelidad, procedencia y derechos de reutilización comprobados. Lo que se cuenta es lo que dicen los documentos, con la
        tipografía de la propia aplicación.{withCards && ' Más abajo, solo donde el relato las documenta, hay fichas de objetos y fotografías con su autoría, fuente y licencia.'}
      </p>
      {symbols.map((s) => (
        <div key={s.id} data-symbol={s.id} className={s.id === highlight ? 'symbol symbol--on' : 'symbol'}>
          <h3>{s.nombre}</h3>
          <p className="muted">
            Creación o primer registro: <strong>{s.creacion.fecha}</strong>
            {s.creacion.agente && ` · ${s.creacion.agente}`}
            {s.creacion.texto && ` · ${s.creacion.texto}`}
            {s.creacion.colores && ` · ${s.creacion.colores}`}
            {s.creacion.lugar && ` · ${s.creacion.lugar}`}
            {s.creacion.agentes && ` · ${s.creacion.agentes}`}
          </p>
          <ol className="symbol__timeline">
            {s.hitos.map((h, i) => (
              <li key={`${h.fecha}-${i}`}>
                <strong className="symbol__date">{h.fecha}</strong>
                <span>{h.hecho}</span>
                {h.nota && <em className="muted"> {h.nota}</em>}
                <span className="muted"> Fuentes: {h.fuentes.map(srcTitle).join('; ')}.</span>
              </li>
            ))}
          </ol>
          {s.representaciones.length > 0 && (
            <>
              <h4>Representaciones históricas (solo descripción)</h4>
              <ul className="warning-list">
                {s.representaciones.map((r) => (
                  <li key={r.id}><strong>{r.fecha}.</strong> {r.estado}{r.descripcion ? `: ${r.descripcion}` : ''} <span className="muted">(sin imagen disponible)</span></li>
                ))}
              </ul>
            </>
          )}
          {s.cambiosGraficos && <p className="muted">{s.cambiosGraficos}</p>}
          {s.relatoIncierto && <p className="notice notice--warn"><strong>Relato incierto.</strong> {s.relatoIncierto}</p>}
        </div>
      ))}
    </section>
  );
}

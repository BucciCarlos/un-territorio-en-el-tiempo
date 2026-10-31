/**
 * Información sobre pueblos originarios en el mapa (Fase 6Q-D). Dos clases de contenido, siempre separadas:
 *
 *  1. ESQUEMA VISUAL PROVISIONAL (las manchas de `areas-originarias.json`): ninguna se asocia a un pueblo, una región ni una época. Por eso
 *     todas comparten UNA explicación general («Esquema provisional»); no se les atribuye nombre ni ubicación.
 *  2. EVIDENCIA DOCUMENTADA: fichas que ya existen en los paquetes del proyecto (presencia con fuente en los acontecimientos y fichas de
 *     evidencia de 6O). Ninguna se ubica en el mapa ni se transforma en área: se consultan como fichas, con su fuente, precisión y reserva.
 *
 * Todo funciona con el puntero (pasar el cursor), con el teclado (foco) y al tocar (se fija hasta tocar de nuevo o pulsar Escape).
 */
import { useId, useState, type ReactNode } from 'react';
import type { NarrativeEventsPackage } from '../domain/narrativeEvents';
import type { ResourcesPackage } from '../domain/resources';
import type { Scene } from './scenes';
import { Citation, useBibliography } from '../bibliography/Bibliography';

export interface EvidenceCard {
  id: string;
  /** Nombre del pueblo o comunidad tal como lo da la fuente; `null` si la fuente no atribuye una identidad. */
  people: string | null;
  /** Título corto de la evidencia (sitio, escala, etc.). */
  title: string;
  region: string;
  period: string;
  description: string;
  source: { label: string; url?: string; aliases?: string[] };
  /** Precisión de la representación: qué tan localizada está la evidencia. */
  precision: string;
  /** Advertencia metodológica (relato mediado, identidad no atribuida, etc.). */
  warning: string;
}

/** Las fichas disponibles para una escena: presencia con fuente en sus acontecimientos y fichas de evidencia asociadas. Nada se inventa. */
export function evidenceCardsFor(scene: Scene | null, events: NarrativeEventsPackage | undefined, resources: ResourcesPackage | undefined): EvidenceCard[] {
  if (!scene || scene.excluded) return [];
  const out: EvidenceCard[] = [];
  const sourceOf = (ids: string[]) => {
    const refs = ids.map((id) => events?.fuentes?.[id]).filter((x): x is NonNullable<typeof x> => !!x && !x.missing && !x.malformed);
    const first = refs[0];
    return { label: first ? [first.title, first.author].filter(Boolean).join(' · ') : 'Fuente documental en revisión', url: first?.url, aliases: ids };
  };
  for (const e of scene.events) {
    e.record.history?.presence?.forEach((p, i) => {
      out.push({
        id: `${e.key}#presencia-${i}`,
        people: p.people,
        title: e.title,
        region: p.location,
        period: p.period,
        description: p.evidence,
        source: sourceOf(p.sourceIds),
        precision: p.precision,
        warning: p.uncertainty,
      });
    });
  }
  for (const id of scene.resources) {
    const r = resources?.recursos.find((x) => x.id === id);
    if (!r || r.tipo !== 'ficha_evidencia') continue;
    const [head, tail] = r.titulo.includes(': ') ? [r.titulo.slice(0, r.titulo.indexOf(': ')), r.titulo.slice(r.titulo.indexOf(': ') + 2)] : [r.titulo, r.titulo];
    out.push({
      id: `recurso-${r.id}`,
      people: null,
      title: head,
      region: tail,
      period: r.fecha,
      description: r.explicacion,
      source: { label: r.autoria, url: r.fuente.url, aliases: [`recurso:${r.id}`] },
      precision: r.ubicacion ? `Sin ubicación en el mapa. ${r.ubicacion.superficieDescrita}.` : 'Sin ubicación en el mapa.',
      warning: r.limites.slice(0, 2).join(' '),
    });
  }
  return out;
}

/** Explicación general de las manchas: la misma para todas, porque ninguna tiene pueblo, región ni época atribuidos. */
export function ProvisionalCard() {
  return (
    <div className="sx-card" data-testid="provisional-card">
      <p className="sx-card__kicker">Esquema visual provisional</p>
      <p className="sx-card__title">Sin validación territorial</p>
      <p>Estas manchas son una ilustración de diseño de la vista local de revisión. <strong>No indican qué pueblo vivió en cada lugar, hasta dónde llegaba su presencia ni en qué época.</strong> El color solo separa zonas y la intensidad no mide población ni influencia.</p>
      <p data-testid="provisional-pointer">Para saber qué pueblos tienen presencia documentada, con su fuente, consultá la «Evidencia documentada» y los «Lugares indígenas documentados»: ninguna mancha se asocia a un pueblo.</p>
      <p className="sx-card__warn">Se difuminan hacia el contorno actual por composición gráfica; eso no significa que la presencia indígena terminara en las fronteras de hoy. Quedan fuera de la versión pública.</p>
    </div>
  );
}

/** Contenido de una ficha de evidencia documentada. Se usa en la ventana flotante del mapa y en la pestaña «Mapa» del contexto. */
export function EvidenceCardView({ card, headingLevel = 3 }: { card: EvidenceCard; headingLevel?: 3 | 4 }) {
  const bibliography = useBibliography();
  const H = `h${headingLevel}` as 'h3' | 'h4';
  return (
    <div className="sx-card" data-testid="evidence-card" data-card-id={card.id}>
      <p className="sx-card__kicker">Evidencia documentada · no es un área del mapa</p>
      <H className="sx-card__title">{card.people ?? card.title}</H>
      <dl className="sx-card__facts">
        {!card.people && <><dt>Pueblo</dt><dd>La fuente no atribuye una identidad étnica a esta evidencia.</dd></>}
        {card.people && card.title !== card.people && <><dt>Evidencia</dt><dd>{card.title}</dd></>}
        <dt>Región</dt><dd>{card.region}</dd>
        <dt>Período</dt><dd>{card.period}</dd>
        <dt>Precisión</dt><dd>{card.precision}</dd>
      </dl>
      <p data-testid="evidence-narrative-context">Contexto documental del relato. El período citado es el de la evidencia; seleccionar esta ficha no acredita la vigencia de un pueblo durante toda la fecha consultada.</p>
      <p>{card.description}</p>
      <p className="sx-card__warn"><strong>Reserva metodológica.</strong> {card.warning}</p>
      <p className="sx-card__source">Fuente: {bibliography && card.source.aliases?.length ? card.source.aliases.map(alias => <Citation key={alias} alias={alias} />) : card.source.url ? <a href={card.source.url} target="_blank" rel="noreferrer">{card.source.label}</a> : card.source.label}</p>
    </div>
  );
}

/**
 * Botón con ficha flotante. Abre al pasar el cursor, al enfocar con el teclado y al tocar (queda fijada); Escape la cierra.
 * `aria-expanded` y `aria-controls` conectan el botón con su ficha para lectores de pantalla.
 */
function InfoButton({ label, card, testId, className }: { label: ReactNode; card: ReactNode; testId?: string; className?: string }) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || keyboard || pinned;
  return (
    <div className={`sx-info ${className ?? ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }} onPointerLeave={() => setHover(false)} onFocusCapture={e => { if ((e.target as HTMLElement).closest('.bib-code')) setPinned(true); }} onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); e.currentTarget.querySelector<HTMLButtonElement>('.sx-info__btn')?.focus({ preventScroll: true }); setHover(false); setKeyboard(false); setPinned(false); } }}>
      <button
        type="button"
        className="sx-info__btn"
        aria-expanded={open}
        aria-controls={id}
        data-testid={testId}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setKeyboard(true); }}
        onBlur={e => { if (e.relatedTarget instanceof Node && e.currentTarget.closest('.sx-info')?.contains(e.relatedTarget)) return; setKeyboard(false); setPinned(false); }}
        onClick={() => { setKeyboard(false); setPinned((p) => !p); }}
        onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setHover(false); setKeyboard(false); setPinned(false); } }}
      >
        {label}
      </button>
      <div id={id} className="sx-info__pop" role="region" hidden={!open} aria-label="Ficha informativa">{card}</div>
    </div>
  );
}

/** Franja de información de pueblos originarios sobre el mapa: esquema provisional (si está activo) y evidencia documentada de la escena. */
export function IndigenousDock({ provisional, cards, sites }: { provisional: boolean; cards: EvidenceCard[]; sites?: ReactNode }) {
  if (!provisional && cards.length === 0 && !sites) return null;
  return (
    <aside className={!provisional && cards.length === 0 ? "sx-dock sx-dock--sites" : "sx-dock"} data-testid="indigenous-dock" aria-label="Pueblos originarios: esquema provisional y evidencia documentada">
      {provisional && (
        <InfoButton
          testId="provisional-badge"
          className="sx-info--prov"
          label={<><i className="sx-sw sx-sw--areas" aria-hidden="true" /> <span><span className="sx-long">Esquema visual provisional · sin validación territorial</span><span className="sx-short">Esquema provisional</span></span></>}
          card={<ProvisionalCard />}
        />
      )}
      {cards.length > 0 && (
        <div className="sx-dock__cards" role="group" aria-label="Evidencia documentada sin ubicación en el mapa">
          <span className="sx-dock__label"><span className="sx-long">Evidencia documentada</span><span className="sx-short">Evidencia</span></span>
          {cards.map((c) => (
            <InfoButton key={c.id} testId={`evidence-${c.id}`} className="sx-info--evi" label={<span>{c.people ?? c.title}</span>} card={<EvidenceCardView card={c} />} />
          ))}
        </div>
      )}
      {sites}
    </aside>
  );
}

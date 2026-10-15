import { Fragment } from 'react';
import type { NarrativeChapter, NarrativeStep, StepAction } from '../narrative/build';
import type { PageLayout } from '../state/hooks';

interface Props {
  chapters: NarrativeChapter[];
  activeStepId: string | null;
  layout: PageLayout;
  onAction: (action: StepAction, step: NarrativeStep) => void;
}

/**
 * Recorrido narrativo: una secuencia editorial que se lee con el desplazamiento natural de la página.
 * El mapa (escenario fijo) acompaña cada paso. Los pasos no son tarjetas iguales: cada tipo de evidencia
 * tiene su propia composición (lectura, corte censal, ausencia de mapa, revisión).
 */
export function Narrative({ chapters, activeStepId, layout, onAction }: Props) {
  return (
    <div className="narrative on-night" id="recorrido" role="region" aria-label="Recorrido por la evidencia cartográfica" data-layout={layout}>
      {layout === 'overlay' && <div className="narrative__spacer" aria-hidden="true" />}
      {chapters.map((ch) => (
        <section key={ch.id} className="chapter" aria-labelledby={`ch-${ch.id}`} data-chapter={ch.id}>
          <header className="chapter__head">
            {ch.numeral && <span className="chapter__numeral" aria-hidden="true">{ch.numeral}</span>}
            <h2 id={`ch-${ch.id}`} className="chapter__title">
              {ch.numeral && <span className="sr-only">Capítulo {ch.numeral}: </span>}
              {ch.title}
            </h2>
            {ch.intro && <p className="chapter__intro">{ch.intro}</p>}
          </header>
          {ch.steps.map((step) => (
            <StepView key={step.id} step={step} active={step.id === activeStepId} onAction={onAction} />
          ))}
        </section>
      ))}
    </div>
  );
}

function StepView({ step, active, onAction }: { step: NarrativeStep; active: boolean; onAction: Props['onAction'] }) {
  const titleId = `st-${step.id}`;
  return (
    <article
      className={`step step--${step.kind}`}
      data-step-id={step.id}
      data-period-id={step.periodId ?? undefined}
      data-active={active}
      aria-labelledby={titleId}
      aria-current={active ? 'step' : undefined}
    >
      <div className="step__body">
        <p className="step__kicker">{step.kicker}</p>
        {step.kind === 'hito' ? (
          <h3 id={titleId} className="step__title step__title--display">
            <span className="step__eyebrow">Hito documentado</span> <span className="step__display">{step.display}</span>{' '}
            <span className="step__hito-title">{step.heading}</span>
          </h3>
        ) : step.kind === 'cut' || step.kind === 'absence' ? (
          <h3 id={titleId} className="step__title step__title--display">
            {step.kind === 'cut' ? (
              <>
                <span className="step__eyebrow">Corte censal</span> <span className="step__display">{step.display}</span>
              </>
            ) : (
              <>
                <span className="step__display step__display--small">{step.display}</span>{' '}
                <span className="step__eyebrow step__eyebrow--title">{step.heading}</span>
              </>
            )}
          </h3>
        ) : (
          <h3 id={titleId} className="step__title">{step.heading}</h3>
        )}
        {step.lead && <p className="step__lead">{step.lead}</p>}
        {step.badge && <p className="step__badge" data-testid="step-badge">{step.badge}</p>}

        {step.facts.length > 0 && (
          <dl className="step__facts">
            {step.facts.map((f) => (
              <div key={f.label}>
                <dd>{f.value}</dd>
                <dt>{f.label}</dt>
              </div>
            ))}
          </dl>
        )}

        {step.paragraphs.map((p, i) => (
          <p key={i} className="step__text">{p}</p>
        ))}

        {step.notes.length > 0 &&
          (step.kind === 'reading' ? (
            <ol className="step__nots">
              {step.notes.map((n) => (
                <li key={n.title}>
                  <strong>{n.title}.</strong> {n.text}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="step__notes">
              {step.notes.map((n) => (
                <li key={n.title}>
                  <strong>{n.title}.</strong> {n.text}
                </li>
              ))}
            </ul>
          ))}

        {step.editorial.map((b) => (
          <Fragment key={b.id}>
            <h4>{b.heading}</h4>
            {b.paragraphs.map((p, i) => (
              <p key={i} className="step__text">{p}</p>
            ))}
          </Fragment>
        ))}
        {step.editorialPending && step.editorial.length === 0 && (
          <p className="step__pending">Relato histórico de este período: pendiente de redacción y aprobación.</p>
        )}

        {step.actions.length > 0 && (
          <p className="step__actions">
            {step.actions.map((a) => (
              <button key={a.id} type="button" className="step__action" onClick={() => onAction(a.id, step)}>
                {a.label} <span aria-hidden="true">→</span>
              </button>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

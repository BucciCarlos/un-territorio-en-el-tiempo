import { forwardRef } from 'react';

interface Props {
  chapters: number;
  scenes: number;
  steps: number;
  onStart: () => void;
  onMalvinas: () => void;
  onCensos: () => void;
  /** Vista local de revisión (contenido provisional) o compilación pública (solo lo aprobado). */
  review?: boolean;
}

/** Portada: abre una historia, no un tablero. El mapa ya está detrás; el recorrido es opcional y manual. */
export const Cover = forwardRef<HTMLElement, Props>(function Cover({ chapters, scenes, steps, onStart, onMalvinas, onCensos, review = true }, ref) {
  return (
    <section className="sx-cover" ref={ref} aria-labelledby="sx-cover-title" data-testid="cover">
      <p className="sx-cover__eyebrow">Historia visual · Contar con Datos 2026</p>
      <h1 className="sx-cover__title" id="sx-cover-title">
        Un territorio <em>en el tiempo</em>
      </h1>
      <p className="sx-cover__sub">Cómo se formó la Argentina</p>
      <p className="sx-cover__lead">
        {review
          ? <>Del mundo indígena anterior a la colonización a la organización territorial de hoy: {chapters} capítulos y los documentos que fijaron pactos, jurisdicciones y límites. </>
          : <>Una historia visual de cómo se formó el territorio argentino, con los documentos que fijaron pactos, jurisdicciones y límites. </>}
        El mapa dibuja solo lo que se puede verificar; lo demás se cuenta con palabras.
      </p>
      <div className="sx-cover__actions">
        <button type="button" className="sx-btn sx-btn--primary sx-btn--lg" onClick={onStart} data-testid="cover-start">
          <span>Comenzar el recorrido guiado</span> <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="sx-btn sx-btn--quiet" onClick={onMalvinas} data-testid="cover-malvinas">Ir directo a Malvinas</button>
      </div>
      <p className="sx-cover__fine">
        {chapters} capítulos · {scenes} escenas · {steps} pasos sobre Malvinas · avanzás vos, a tu ritmo (← →).{review && ' Propuesta en revisión histórica: nada está aprobado para publicar.'}{' '}
        <button type="button" className="sx-link" onClick={onCensos} data-testid="cover-censos">Explorar las divisiones censales</button>
      </p>
    </section>
  );
});

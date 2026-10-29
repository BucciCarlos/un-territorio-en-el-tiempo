import { forwardRef } from 'react';
import { SobreEsteAtlasButton } from './SobreEsteAtlas';

interface Props {
  /** Capítulos cronológicos (el hilo de Malvinas no es un capítulo). */
  chapters: number;
  /** Escenas de los capítulos cronológicos. */
  scenes: number;
  /** Pasos del hilo temático de Malvinas (0: el hilo no está en esta edición). */
  steps: number;
  onStart: () => void;
  /** Sin hilo de Malvinas en esta edición no hay acceso directo. */
  onMalvinas?: () => void;
  onCensos: () => void;
  /** Vista local de revisión (contenido provisional) o compilación pública (solo lo aprobado). */
  review?: boolean;
}

/** Portada: abre una historia, no un tablero. El mapa ya está detrás; el recorrido es opcional y manual. */
export const Cover = forwardRef<HTMLElement, Props>(function Cover({ chapters, scenes, steps, onStart, onMalvinas, onCensos, review = true }, ref) {
  const showReview = __BUILD_MODE__ !== 'public' && review;
  return (
    <section className="sx-cover" ref={ref} aria-labelledby="sx-cover-title" data-testid="cover">
      <p className="sx-cover__eyebrow">Historia visual · Contar con Datos 2026</p>
      <h1 className="sx-cover__title" id="sx-cover-title">
        Un territorio <em>en el tiempo</em>
      </h1>
      <p className="sx-cover__sub">Cómo se formó la Argentina</p>
      <p className="sx-cover__lead">
        {showReview
          ? <>Del mundo indígena anterior a la colonización a la organización territorial de hoy: {chapters} capítulos cronológicos{steps > 0 ? ' y un recorrido temático sobre Malvinas' : ''}, con los documentos que fijaron pactos, jurisdicciones y límites. </>
          : <>Una historia visual de cómo se formó el territorio argentino, con los documentos que fijaron pactos, jurisdicciones y límites. </>}
        El mapa dibuja solo lo que se puede verificar; lo demás se cuenta con palabras.
      </p>
      <div className="sx-cover__actions">
        <button type="button" className="sx-btn sx-btn--primary sx-btn--lg" onClick={onStart} data-testid="cover-start">
          <span>Comenzar el recorrido guiado</span> <span aria-hidden="true">→</span>
        </button>
        {onMalvinas && <button type="button" className="sx-btn sx-btn--quiet" onClick={onMalvinas} data-testid="cover-malvinas">Ir directo a Malvinas</button>}
        <SobreEsteAtlasButton className="sx-btn sx-btn--quiet" testid="cover-about" />
      </div>
      {showReview && (
        <p className="sx-cover__review" data-testid="cover-review">
          <span aria-hidden="true">◌</span> <strong>Vista de revisión.</strong> <span className="sx-long">Propuesta en revisión histórica: nada está aprobado para publicar.</span><span className="sx-short">Contenido provisional.</span>
        </p>
      )}
      <p className="sx-cover__fine">
        {chapters} capítulos cronológicos · {scenes} escenas{steps > 0 ? ` · recorrido temático de Malvinas: ${steps} pasos` : ''} · avanzás vos, a tu ritmo (← →).{' '}
        <button type="button" className="sx-link" onClick={onCensos} data-testid="cover-censos">Ver los cortes censales</button>
      </p>
    </section>
  );
});

import { forwardRef } from 'react';
import { SobreEsteAtlasButton } from './SobreEsteAtlas';
import { useBibliography } from '../bibliography/Bibliography';
import type { EpiloguePackage } from '../domain/epilogue';

interface Props {
  /** Texto del epílogo (de `data/epilogo/epilogo.json`): en la edición pública solo existe si el autor lo aprobó. */
  epilogue: EpiloguePackage;
  /** Navegación anterior/siguiente de la cronología (el epílogo es el último hito: «Siguiente» queda deshabilitado). */
  first: boolean;
  last: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** Volver al primer hito del recorrido. */
  onRestart: () => void;
}

/** Cierre del atlas. Conclusión editorial sobria: no dibuja ni afirma nada sobre el territorio. Reutiliza el contenedor y la medición del HUD de escena. */
export const EpilogueHud = forwardRef<HTMLElement, Props>(function EpilogueHud({ epilogue, first, last, onPrev, onNext, onRestart }, ref) {
  const bibliography = useBibliography();
  return (
    <section className="sx-hud sx-epilogue" ref={ref} aria-labelledby="sx-scene-title" data-testid="epilogue">
      <p className="sx-hud__kicker">{epilogue.kicker} · {epilogue.year}</p>
      <div className="sx-hud__text">
        <h1 className="sx-hud__title sx-epilogue__title" id="sx-scene-title">{epilogue.title}</h1>
        {epilogue.paragraphs.map((text, i) => <p key={i} className="sx-hud__synth sx-epilogue__p" data-testid={`epilogue-p${i + 1}`}>{text}</p>)}
        <p className="sx-epilogue__about"><SobreEsteAtlasButton testid="epilogue-about" /></p>
      </div>
      <div className="sx-nav sx-epilogue__nav">
        <button type="button" className="sx-btn" onClick={onPrev} data-testid="nav-prev" disabled={first} aria-label="Hito anterior">← Anterior</button>
        <button type="button" className="sx-btn" onClick={onNext} data-testid="nav-next" disabled={last} aria-label="Hito siguiente (es el último)">Siguiente →</button>
        <button type="button" className="sx-btn sx-btn--primary" onClick={onRestart} data-testid="epilogue-restart">
          <span className="sx-long">Recorrer de nuevo</span><span className="sx-short">Reiniciar</span>
        </button>
        {bibliography && (
          <button type="button" className="sx-btn" onClick={(e) => bibliography.open(undefined, e.currentTarget)} data-testid="epilogue-sources">
            <span className="sx-long">Consultar las fuentes</span><span className="sx-short">Fuentes</span>
          </button>
        )}
      </div>
    </section>
  );
});

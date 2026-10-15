interface Props {
  guided: boolean;
  onGuided: (guided: boolean) => void;
  /** Vuelve a la historia (experiencia principal). Sin paquete editorial no hay adónde volver. */
  onBack?: () => void;
}

/**
 * Divisiones censales (experiencia complementaria). Fase 6M — decisión: el recorrido GUIADO es el modo principal y la exploración
 * libre queda como una salida discreta, pero con una diferencia que se SIENTE, no solo una etiqueta:
 *  · RECORRIDO GUIADO (por defecto): el texto acompaña y el desplazamiento elige el corte; estado dorado.
 *  · EXPLORACIÓN LIBRE: el recorrido se retira POR COMPLETO (sin portada ni pasos): queda el mapa a pantalla completa con la regla de
 *    cortes, y el único camino de vuelta es el botón principal «Volver al recorrido guiado». La libre es un enlace chico, no un interruptor.
 */
export function ModeBar({ guided, onGuided, onBack }: Props) {
  return (
    <div className="modebar on-night" role="group" aria-label="Modo de exploración" data-testid="modebar" data-guided={guided}>
      <p className="modebar__state" role="status" data-testid="mode-state">
        <span className="modebar__dot" aria-hidden="true" />
        {guided ? (
          <>
            <strong>Recorrido guiado</strong>
            <span className="modebar__hint modebar__long"> · el texto guía el mapa</span>
          </>
        ) : (
          <>
            <strong>Exploración libre</strong>
            <span className="modebar__hint modebar__long"> · mapa a pantalla completa, sin texto</span>
          </>
        )}
      </p>
      {guided ? (
        <button type="button" className="modebar__free" data-testid="mode-free" onClick={() => onGuided(false)} title="Retira el texto del recorrido y deja el mapa a pantalla completa; elegís vos los cortes">
          <span className="modebar__long">Explorar sin texto</span>
          <span className="modebar__short">Libre</span>
        </button>
      ) : (
        <button type="button" className="modebar__guided" data-testid="mode-guided" onClick={() => onGuided(true)}>
          <span className="modebar__long">Volver al recorrido guiado</span>
          <span className="modebar__short">Guiado</span>
        </button>
      )}
      {onBack && (
        <button type="button" className="modebar__census" data-testid="census-switch" onClick={onBack}>
          <span aria-hidden="true">← </span><span className="modebar__long">Volver a la historia</span><span className="modebar__short">Historia</span>
        </button>
      )}
    </div>
  );
}

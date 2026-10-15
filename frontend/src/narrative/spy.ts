/**
 * Seguimiento del paso activo del recorrido.
 *
 * Sin «scroll-jacking»: se escucha el desplazamiento natural (pasivo) y se decide qué paso cruzó la línea
 * de lectura. El mapa reacciona al recorrido; el recorrido nunca secuestra la rueda ni los gestos.
 */

export interface StepBox {
  id: string;
  /** Punto de referencia del paso en la ventana (su centro vertical). */
  anchor: number;
}

/**
 * Paso activo: el último cuyo centro ya cruzó la línea de lectura. Si la línea está por encima
 * del primero devuelve `null`. Entre pasos (huecos) sigue activo el anterior: el mapa no parpadea.
 */
export function pickActiveStep(boxes: StepBox[], line: number): string | null {
  let active: string | null = null;
  for (const b of boxes) {
    if (b.anchor <= line) active = b.id;
    else break;
  }
  return active;
}

/** Fracción recorrida de la página (0–1), para la barra de avance. */
export function scrollProgress(scrollY: number, viewportH: number, docH: number): number {
  const max = Math.max(1, docH - viewportH);
  return Math.min(1, Math.max(0, scrollY / max));
}

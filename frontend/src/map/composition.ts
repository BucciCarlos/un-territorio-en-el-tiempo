import type { PageLayout } from '../state/hooks';
import type { Padding } from './projection';

/**
 * Composición de la página: UNA sola fuente de medidas para CSS y para el encuadre del mapa.
 * Las variables CSS (--tl-h, --attr-h, --stage-h, --col) se escriben desde acá, de modo que
 * el espacio que el mapa reserva para título, recorrido y regla temporal coincide con lo dibujado.
 */
export interface Composition {
  layout: PageLayout;
  /** Alto de la regla temporal. */
  tlH: number;
  /** Alto de la franja de atribución. */
  attrH: number;
  /** Alto del escenario fijo (solo en la composición apilada; en la superpuesta ocupa toda la ventana). */
  stageH: number | null;
  /** Ancho de la columna de texto a la izquierda (solo en la superpuesta). */
  colW: number;
  /** Ancho del cajón de detalle (solo en la superpuesta). */
  drawerW: number;
  padding: Padding;
}

const clamp = (lo: number, v: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function computeComposition(layout: PageLayout, vw: number, vh: number): Composition {
  const attrH = vw < 600 ? 40 : 26;
  if (layout === 'overlay') {
    const tlH = 140;
    const colW = Math.round(clamp(300, vw * 0.33, 500));
    return {
      layout,
      tlH,
      attrH,
      stageH: null,
      colW,
      drawerW: Math.round(clamp(330, vw * 0.27, 410)),
      padding: { top: 44, right: 76, bottom: tlH + attrH - 18, left: colW + 24 },
    };
  }
  const low = vh < 700;
  const tlH = 124;
  return {
    layout,
    tlH,
    attrH,
    stageH: Math.round(clamp(420, vh * 0.7, 660)),
    colW: 0,
    drawerW: 0,
    padding: { top: low ? 88 : 98, right: 14, bottom: tlH + attrH + 6, left: 14 },
  };
}

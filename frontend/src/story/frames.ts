/**
 * Encuadres de cámara (Fases 6A–6J). Es PRESENTACIÓN, no dato histórico.
 *
 * Reglas de rigor:
 *  · Un encuadre mueve la cámara; NO crea geometría ni marcador de sitio. Lo único que se dibuja es un anillo de enfoque de
 *    tamaño fijo en pantalla, rotulado con la clase del destino («referencia actual», «sitio comprobado»).
 *  · Ninguna coordenada está escrita en el código: todas salen de los destinos de la Fase 6I (public/data/narrative/camara.json),
 *    que son la fuente de verdad. Desde la Fase 6J desaparecieron los encuadres de 6A por coincidencia de nombres.
 *  · Una escena o acontecimiento sin destino usa la vista general; no se improvisa un lugar.
 */
import type { GeoProjection } from 'd3-geo';
import { centerOn, type Insets, type Transform } from './camera';

export type FrameSpec =
  | { kind: 'overview' }
  | {
      /** Destino de cámara de la Fase 6I (coordenada candidata con su clase y precisión; NO es un marcador de acontecimiento). */
      kind: 'point';
      pointId: string;
      center: [number, number];
      radiusDeg: number;
      ring: boolean;
      placeLabel: string;
      /** Rótulo corto de precisión, junto al anillo («referencia actual», «sitio comprobado», «región aproximada»). */
      sub: string;
      basis: string;
      clase: string;
    };

export interface ResolvedFocus {
  spec: Extract<FrameSpec, { kind: 'point' }>;
  center: [number, number];
  radiusDeg: number;
  ring: boolean;
  label: string;
  /** Rótulo corto de precisión junto al anillo. */
  sub: string;
}

/** Resuelve un encuadre; `null` si es la vista general. */
export function resolveFocus(spec: FrameSpec): ResolvedFocus | null {
  if (spec.kind !== 'point') return null;
  return { spec, center: spec.center, radiusDeg: spec.radiusDeg, ring: spec.ring, label: spec.placeLabel, sub: spec.sub };
}

/** Transformación de cámara para un encuadre resuelto: ventana de ±radiusDeg grados alrededor del punto (dentro de la zona libre). */
export function focusTransform(focus: ResolvedFocus, projection: GeoProjection, w: number, h: number, ins: Insets): Transform {
  const [lon, lat] = focus.center;
  const c = projection([lon, lat]);
  const e = projection([lon + focus.radiusDeg, lat]);
  const n = projection([lon, lat + focus.radiusDeg]);
  if (!c || !e || !n) return { k: 1, x: 0, y: 0 };
  const r = Math.max(Math.hypot(e[0] - c[0], e[1] - c[1]), Math.hypot(n[0] - c[0], n[1] - c[1]));
  const f = Math.min(w - ins.left - ins.right, h - ins.top - ins.bottom);
  return centerOn(c, Math.max(1e-6, f) / (2 * r), w, h, ins);
}

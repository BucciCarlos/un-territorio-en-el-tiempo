/**
 * Cámara virtual de la experiencia inmersiva (Fase 6A). Matemática pura: sin DOM, sin React.
 *
 * La cámara es una transformación (k, x, y) sobre el plano proyectado del mapa. Se desplaza entre encuadres con
 * la interpolación de «zoom suave» de van Wijk y Nuij (la misma que usa d3-zoom): alejar, cruzar y acercar, de modo
 * que un salto largo no «atraviesa» el mapa a una escala ilegible. Un encuadre es SOLO una decisión de cámara: no es
 * una geometría, no se dibuja y no afirma nada histórico.
 */
import type { Bounds } from '../map/projection';

export interface Transform {
  k: number;
  x: number;
  y: number;
}

/** Zonas del viewport tapadas por la interfaz (texto, cajón, regla): la cámara compone sobre la zona libre. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Vista: centro (en px de proyección) y ancho visible de la zona libre (en px de proyección). */
export type View = [cx: number, cy: number, width: number];

export const IDENTITY: Transform = { k: 1, x: 0, y: 0 };
export const MIN_K = 0.35;
export const MAX_K = 160;

const clamp = (lo: number, v: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function freeRegion(w: number, h: number, ins: Insets) {
  const fw = Math.max(1, w - ins.left - ins.right);
  const fh = Math.max(1, h - ins.top - ins.bottom);
  return { x0: ins.left, y0: ins.top, w: fw, h: fh, cx: ins.left + fw / 2, cy: ins.top + fh / 2 };
}

/** Transformación que encuadra `b` (caja en px de proyección) dentro de la zona libre. */
export function fitBounds(b: Bounds, w: number, h: number, ins: Insets, margin = 0.9, maxK = MAX_K): Transform {
  const f = freeRegion(w, h, ins);
  const bw = Math.max(1e-6, b[1][0] - b[0][0]);
  const bh = Math.max(1e-6, b[1][1] - b[0][1]);
  const k = clamp(MIN_K, margin * Math.min(f.w / bw, f.h / bh), maxK);
  const cx = (b[0][0] + b[1][0]) / 2;
  const cy = (b[0][1] + b[1][1]) / 2;
  return { k, x: f.cx - k * cx, y: f.cy - k * cy };
}

/** Transformación con `p` (px de proyección) en el centro de la zona libre y escala `k`. */
export function centerOn(p: [number, number], k: number, w: number, h: number, ins: Insets): Transform {
  const f = freeRegion(w, h, ins);
  const kk = clamp(MIN_K, k, MAX_K);
  return { k: kk, x: f.cx - kk * p[0], y: f.cy - kk * p[1] };
}

export function toView(t: Transform, w: number, h: number, ins: Insets): View {
  const f = freeRegion(w, h, ins);
  return [(f.cx - t.x) / t.k, (f.cy - t.y) / t.k, f.w / t.k];
}

export function fromView(v: View, w: number, h: number, ins: Insets): Transform {
  const f = freeRegion(w, h, ins);
  const k = f.w / v[2];
  return { k, x: f.cx - k * v[0], y: f.cy - k * v[1] };
}

const cosh = (x: number) => (Math.exp(x) + Math.exp(-x)) / 2;
const sinh = (x: number) => (Math.exp(x) - Math.exp(-x)) / 2;
const tanh = (x: number) => {
  const e = Math.exp(2 * x);
  return (e - 1) / (e + 1);
};

export interface ZoomPath {
  /** Vista en el instante normalizado `t` ∈ [0, 1] (sin easing). */
  at: (t: number) => View;
  /** Duración natural de la trayectoria, en ms (antes de acotarla). */
  natural: number;
}

/** Zoom suave de van Wijk y Nuij (2003) entre dos vistas; `rho` controla cuánto se aleja en el trayecto. */
export function zoomPath(a: View, b: View, rho = 1.35): ZoomPath {
  const rho2 = rho * rho;
  const rho4 = rho2 * rho2;
  const [ux0, uy0, w0] = a;
  const [ux1, uy1, w1] = b;
  const dx = ux1 - ux0;
  const dy = uy1 - uy0;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { at: (t) => [ux0, uy0, w0 * Math.exp(rho * t * S)], natural: Math.abs(S) * 1000 * (rho / Math.SQRT2) };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  return {
    at: (t) => {
      const s = t * S;
      const c0 = cosh(r0);
      const u = (w0 / (rho2 * d1)) * (c0 * tanh(rho * s + r0) - sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / cosh(rho * s + r0)];
    },
    natural: Math.abs(S) * 1000 * (rho / Math.SQRT2),
  };
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Duración del movimiento: nunca brusco ni interminable. */
export const flightDuration = (natural: number) => clamp(900, natural * 0.9 + 350, 2400);

/** Dos transformaciones prácticamente iguales (para no animar un movimiento nulo). */
export const sameTransform = (a: Transform, b: Transform, eps = 0.01) =>
  Math.abs(a.k / b.k - 1) < eps && Math.abs(a.x - b.x) < 0.75 && Math.abs(a.y - b.y) < 0.75;

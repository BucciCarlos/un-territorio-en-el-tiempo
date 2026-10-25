/**
 * Modelo de la historia territorial (Fase 5D): grandes períodos, hitos documentados e hilos.
 * Todo sale del paquete editorial PROVISIONAL; nada se inventa ni se promueve a «validado».
 */
import type { EditorialData, EditorialEvent, GrandPeriod, ThreadPackage } from '../domain/editorial';

export type StopKind = 'period' | 'event' | 'thread';

export interface HistoryStop {
  id: string;
  kind: StopKind;
  /** Gran período al que pertenece (para un hilo: el último, donde se ubica). */
  grandId: string;
  /** Rótulo corto de la regla (año del hito, rótulo del período). */
  label: string;
  title: string;
  /** Año del acto (solo hitos). */
  year: number | null;
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const romanOf = (n: number) => ROMAN[n] ?? String(n);

/** Paradas en orden de lectura: cada gran período, sus hitos, y al final los hilos. */
export function buildStops(ed: EditorialData): HistoryStop[] {
  const stops: HistoryStop[] = [];
  const byId = new Map(ed.events.map((e) => [e.id, e]));
  for (const p of [...ed.periods].sort((a, b) => a.order - b.order)) {
    stops.push({ id: p.id, kind: 'period', grandId: p.id, label: p.shortLabel, title: p.title, year: null });
    const evs = p.eventIds.map((id) => byId.get(id)).filter((e): e is EditorialEvent => !!e);
    evs.sort((a, b) => (a.actDate.year ?? 0) - (b.actDate.year ?? 0));
    for (const e of evs) stops.push({ id: e.id, kind: 'event', grandId: p.id, label: String(e.actDate.year ?? ''), title: e.title, year: e.actDate.year });
  }
  const last = [...ed.periods].sort((a, b) => b.order - a.order)[0];
  for (const t of ed.threads) stops.push({ id: t.id, kind: 'thread', grandId: last?.id ?? '', label: t.title, title: t.title, year: null });
  return stops;
}

export const findStop = (stops: HistoryStop[], id: string) => stops.find((s) => s.id === id);
export const grandOf = (ed: EditorialData, grandId: string): GrandPeriod | undefined => ed.periods.find((p) => p.id === grandId);
export const eventOf = (ed: EditorialData, id: string): EditorialEvent | undefined => ed.events.find((e) => e.id === id);
export const threadOf = (ed: EditorialData, id: string): ThreadPackage | undefined => ed.threads.find((t) => t.id === id);

/** Corte inicial del explorador censal; no identifica un contorno actual. */
export const REFERENCE_LAYER_ID = 'division-censal-1869';
/** Referencia contemporánea aproximada: misma base 2010 de las líneas opcionales. */
export const CURRENT_REFERENCE_LAYER_ID = 'division-censal-2010';

export function readStopFromHash(valid: string[]): string | null {
  const m = /[#&]h=([^&]+)/.exec(window.location.hash);
  const id = m?.[1] ? decodeURIComponent(m[1]) : null;
  return id && valid.includes(id) ? id : null;
}

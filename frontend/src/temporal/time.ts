import type { CalendarDay, TemporalDate, TemporalInterval } from './model';

export const unknownDate = (label: string): TemporalDate => ({ label, precision: 'unknown', earliest: null, latest: null });
const leap = (year: number) => {
  const y = year < 0 ? year + 1 : year; // convertir año documental a numeración astronómica
  return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
};
const daysInMonth = (year: number, month: number) => [31, leap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
export const validDay = (d: CalendarDay) => Number.isInteger(d.year) && d.year !== 0 && Math.abs(d.year) <= 9999
  && Number.isInteger(d.month) && d.month >= 1 && d.month <= 12
  && Number.isInteger(d.day) && d.day >= 1 && d.day <= daysInMonth(d.year, d.month);
/** Clave de orden, NO duración ni cantidad de días transcurridos. */
export const dayOrder = (d: CalendarDay) => d.year * 372 + (d.month - 1) * 31 + d.day;
export function dateFromParts(year: number, month?: number, day?: number, label = String(year)): TemporalDate {
  if (day !== undefined && month === undefined) throw new Error('Día sin mes');
  const earliest = { year, month: month ?? 1, day: day ?? 1 };
  const latest = { year, month: month ?? 12, day: day ?? daysInMonth(year, month ?? 12) };
  if (!validDay(earliest) || !validDay(latest)) throw new Error('Fecha inválida: ' + label);
  return { label, precision: day !== undefined ? 'day' : month !== undefined ? 'month' : 'year', earliest, latest };
}
/** Solo fechas estructuradas; no extrae un año de una frase ni convierte reservas en fechas exactas. */
export function parseDate(value: string): TemporalDate {
  const m = /^(-?\d{1,4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value);
  if (!m) throw new Error('Fecha no estructurada: ' + value);
  return dateFromParts(Number(m[1]), m[2] ? Number(m[2]) : undefined, m[3] ? Number(m[3]) : undefined, value);
}
export function validDate(d: TemporalDate): boolean {
  if (!d.label) return false;
  if (d.precision === 'unknown') return d.earliest === null && d.latest === null && !!d.label;
  if (!d.earliest || !d.latest || !validDay(d.earliest) || !validDay(d.latest) || dayOrder(d.earliest) > dayOrder(d.latest)) return false;
  const a = d.earliest, b = d.latest;
  if (d.precision === 'day') return dayOrder(a) === dayOrder(b);
  if (d.precision === 'month') return a.year === b.year && a.month === b.month && a.day === 1 && b.day === daysInMonth(b.year, b.month);
  if (d.precision === 'year') return a.year === b.year && a.month === 1 && a.day === 1 && b.month === 12 && b.day === 31;
  return d.precision === 'range';
}
export const unknownInterval = (basis: string): TemporalInterval => ({ start: unknownDate('Inicio sin documentar'), end: unknownDate('Fin sin documentar'), openStart: false, openEnd: false, basis });
export function validInterval(i: TemporalInterval): boolean {
  if (!i.basis || !validDate(i.start) || !validDate(i.end)) return false;
  if ((i.openStart && i.start.precision !== 'unknown') || (i.openEnd && i.end.precision !== 'unknown')) return false;
  return !i.start.earliest || !i.end.latest || dayOrder(i.start.earliest) <= dayOrder(i.end.latest);
}
/** Posibilidad temporal y certeza se distinguen: un año parcial no certifica un día. */
export function relationToInterval(date: TemporalDate, interval: TemporalInterval): 'outside' | 'possible' | 'within' | 'unknown' {
  if (!validDate(date) || !validInterval(interval)) throw new Error('Contrato temporal inválido');
  if (!date.earliest || !date.latest) return 'unknown';
  const { start, end, openStart, openEnd } = interval;
  if ((!openStart && !start.earliest) || (!openEnd && !end.latest)) return 'unknown';
  const lo = openStart ? -Infinity : dayOrder(start.earliest!);
  const hi = openEnd ? Infinity : dayOrder(end.latest!);
  if (dayOrder(date.latest) < lo || dayOrder(date.earliest) > hi) return 'outside';
  const certainLo = openStart ? -Infinity : dayOrder(start.latest!);
  const certainHi = openEnd ? Infinity : dayOrder(end.earliest!);
  return dayOrder(date.earliest) >= certainLo && dayOrder(date.latest) <= certainHi ? 'within' : 'possible';
}

import type { CalendarDay, TemporalDate } from '../model';
import { dateFromParts, unknownDate, validDate, validDay } from '../time';
import type { Cotas, FechaCat, FechaConsulta, FechaEstado, Iso } from './types';

const pad = (n: number, length = 2) => String(n).padStart(length, '0');
const iso = (d: CalendarDay): Iso => `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}`;
const bisiesto = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const diasMes = (y: number, m: number) => [31, bisiesto(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]!;

export function leerIso(value: Iso): CalendarDay {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Fecha ISO inválida: ${value}`);
  const d = { year: Number(value.slice(0, 4)), month: Number(value.slice(5, 7)), day: Number(value.slice(8, 10)) };
  if (d.year < 1 || !validDay(d)) throw new Error(`Fecha ISO inválida: ${value}`);
  return d;
}

/** Días gregorianos reales desde 0001-01-01 = 1. Sin zonas horarias ni Date(0..99). */
export function ordinal(value: Iso): number {
  const d = leerIso(value), y = d.year - 1;
  let result = 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + d.day;
  for (let m = 1; m < d.month; m++) result += diasMes(d.year, m);
  return result;
}

export function validarRango(desde: Iso, hasta: Iso): void {
  leerIso(desde); leerIso(hasta);
  if (desde > hasta) throw new Error(`Intervalo invertido: ${desde}…${hasta}`);
}

export function fechaCatACotas(f: FechaCat): Cotas {
  if (!f || !['alta', 'media', 'baja', 'sin_dato'].includes(f.certeza)) throw new Error('Fecha de catálogo sin certeza válida');
  let result: Cotas;
  switch (f.tipo) {
    case 'dia': leerIso(f.valor); result = { lo: f.valor, hi: f.valor }; break;
    case 'mes': {
      if (!/^\d{4}-\d{2}$/.test(f.valor)) throw new Error('Mes inválido');
      const d = leerIso(`${f.valor}-01`);
      result = { lo: `${f.valor}-01`, hi: `${f.valor}-${pad(diasMes(d.year, d.month))}` }; break;
    }
    case 'anio':
      if (!/^\d{4}$/.test(f.valor)) throw new Error('Año inválido');
      leerIso(`${f.valor}-01-01`); result = { lo: `${f.valor}-01-01`, hi: `${f.valor}-12-31` }; break;
    case 'intervalo': validarRango(f.desde, f.hasta); result = { lo: f.desde, hi: f.hasta }; break;
    case 'anterior_a': leerIso(f.valor); result = { lo: null, hi: f.valor }; break;
    case 'posterior_a': leerIso(f.valor); result = { lo: f.valor, hi: null }; break;
    case 'sin_dato': result = { lo: null, hi: null }; break;
    default: throw new Error('Tipo de fecha de catálogo desconocido');
  }
  if ('candidatas' in f && f.candidatas) {
    for (const c of f.candidatas) {
      leerIso(c);
      if ((result.lo && c < result.lo) || (result.hi && c > result.hi)) throw new Error('Candidata fuera de las cotas de la fecha');
    }
  }
  return result;
}

export function fechaEstadoAConsulta(f: FechaEstado): FechaConsulta {
  if (f.tipo === 'intervalo') {
    if (f.semantica !== 'incertidumbre' || !f.desde || !f.hasta) throw new Error('El intervalo de estado exige extremos y semantica:incertidumbre');
    validarRango(f.desde, f.hasta);
    if (ordinal(f.hasta) - ordinal(f.desde) + 1 > 366) throw new Error('La fecha de estado supera 366 días de incertidumbre');
    fechaCatACotas({ tipo: 'intervalo', desde: f.desde, hasta: f.hasta, certeza: f.certeza });
    return { desde: f.desde, hasta: f.hasta, etiqueta: `entre ${f.desde} y ${f.hasta}` };
  }
  if (!['dia', 'mes', 'anio'].includes(f.tipo) || !f.valor) throw new Error('Fecha de estado sin valor o tipo válido');
  const bounds = fechaCatACotas({ tipo: f.tipo, valor: f.valor, certeza: f.certeza });
  return { desde: bounds.lo!, hasta: bounds.hi!, etiqueta: f.valor };
}

export function temporalDateACotas(d: TemporalDate): Cotas | null {
  if (!validDate(d)) throw new Error('TemporalDate inválida');
  if (!d.earliest || !d.latest || d.earliest.year < 1 || d.latest.year < 1) return null;
  return { lo: iso(d.earliest), hi: iso(d.latest) };
}

export function cotasATemporalDate(c: Cotas, etiqueta: string): TemporalDate {
  if (c.lo !== null) leerIso(c.lo);
  if (c.hi !== null) leerIso(c.hi);
  if (c.lo === null || c.hi === null) return unknownDate(etiqueta);
  validarRango(c.lo, c.hi);
  const a = leerIso(c.lo), b = leerIso(c.hi);
  if (c.lo === c.hi) return dateFromParts(a.year, a.month, a.day, etiqueta);
  if (a.year === b.year && a.month === 1 && a.day === 1 && b.month === 12 && b.day === 31) return dateFromParts(a.year, undefined, undefined, etiqueta);
  if (a.year === b.year && a.month === b.month && a.day === 1 && b.day === diasMes(b.year, b.month)) return dateFromParts(a.year, a.month, undefined, etiqueta);
  return { label: etiqueta, precision: 'range', earliest: a, latest: b };
}

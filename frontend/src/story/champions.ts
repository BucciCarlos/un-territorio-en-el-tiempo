/**
 * «Campeones del mundo» (capa opcional, apagada por defecto): los tres campeonatos mundiales de fútbol masculino (1978, 1986 y 2022)
 * como lectura interactiva. Las estrellas son un indicador CULTURAL de la narración: no son datos geográficos, no se ubican en el
 * territorio y no dependen del zoom. Todo texto sale del paquete 6F (`eventos.json › cultural`); aquí solo hay lógica de lectura.
 */
import type { EventRecord, NarrativeEventsPackage } from '../domain/narrativeEvents';

export interface Champion {
  key: string;
  year: number;
  /** Fecha textual del paquete (p. ej. `1978-06-25`). */
  date: string;
  record: EventRecord;
}

/** Los campeonatos en orden cronológico, tal como los publica 6F (la cantidad de estrellas es la cantidad de campeonatos). */
export function championsFrom(pkg: NarrativeEventsPackage | undefined): Champion[] {
  return (pkg?.cultural.eventos ?? [])
    .map((record) => ({ key: record.key, year: Number(record.date.slice(0, 4)), date: record.date, record }))
    .filter((c) => Number.isFinite(c.year))
    .sort((a, b) => a.year - b.year);
}

/** Estrellas encendidas: títulos acumulados hasta el campeonato activo (`idx` = −1 antes del primero). */
export const starsLit = (idx: number, total: number) => Math.max(0, Math.min(total, idx + 1));

export const titlesText = (lit: number, total: number) => `${lit} de ${total} títulos`;

/** Margen de histéresis (px): para volver atrás hace falta retroceder un poco más que lo que hizo falta para avanzar. */
export const HYSTERESIS_PX = 28;

export interface ReadingInput {
  /** Posición (px, dentro del contenido desplazable) del encabezado de cada campeonato, en orden. */
  tops: number[];
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  /** Campeonato activo hasta ahora (−1: ninguno). */
  current: number;
}

/** Línea de lectura: el encabezado debe haber subido hasta ~35 % del alto visible (no basta con que asome un píxel). */
export const readingLine = (clientHeight: number) => Math.max(72, Math.round(clientHeight * 0.35));

/**
 * Campeonato activo según la lectura. Función PURA y determinista de la posición de desplazamiento:
 *  · un campeonato está «leído» cuando su encabezado cruzó la línea de lectura (a partir del primero, solo uno es el activo: el último cruzado);
 *  · con histéresis: para avanzar, el encabezado debe estar en o sobre la línea; para retroceder, debe haber bajado `HYSTERESIS_PX` por debajo de ella;
 *  · al principio del contenido (sin desplazar) no hay ninguno, y al llegar al final del contenido se alcanza el último.
 */
export function resolveReadingIndex({ tops, scrollTop, clientHeight, scrollHeight, current }: ReadingInput): number {
  if (tops.length === 0) return -1;
  if (scrollTop < 8) return -1;
  if (scrollHeight - clientHeight - scrollTop <= 2) return tops.length - 1;
  const line = scrollTop + readingLine(clientHeight);
  let idx = -1;
  for (let i = 0; i < tops.length; i++) {
    // un encabezado que ya estaba activo se mantiene hasta que baje más allá de la histéresis
    const limit = i <= current ? line + HYSTERESIS_PX : line;
    if (tops[i]! <= limit) idx = i;
    else break;
  }
  return idx;
}

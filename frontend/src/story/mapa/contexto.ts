/**
 * E18/E19 · Fecha y contexto de la selección para las capas históricas del mapa. Funciones puras: el resultado depende solo de la consulta temporal
 * común (`temporal/consulta.ts`) y de la selección, nunca del recorrido previo.
 *
 * E19: la FECHA de todas las capas es la de la consulta (fecha de estado de la selección o consulta directa); el rango narrativo de la escena es
 * solo énfasis. Los acontecimientos de la escena posteriores a la fecha consultada no se muestran como ocurridos (E19-VR §3).
 */
import type { TimelineEntry } from '../../temporal/model';
import type { Scene } from '../scenes';
import type { ContextoEscena, FechaMapa, RangoMapa, RepresentacionEntidad } from '../../domain/territorios';
import { rangoNarrativo, type ConsultaTemporal } from '../../temporal/consulta';
import { fechaEstadoAConsulta, temporalDateACotas } from '../../temporal/estados/dates';
import type { TiemposDoc } from '../../temporal/estados/types';
import { parseDate } from '../../temporal/time';

/** LEGADO (E18): años que cuenta la selección. E19 lo usa solo como énfasis narrativo. */
export function rangoDeSeleccion(selection: TimelineEntry | null, entries: readonly TimelineEntry[]): RangoMapa | null {
  if (selection?.kind === 'epilogue') { const y = selection.anchor.earliest?.year; return y ? { desde: y, hasta: selection.anchor.latest?.year ?? y } : null; }
  return rangoNarrativo(selection, entries);
}

/** Fecha que reciben las capas históricas: la de la consulta común. */
export const fechaDeConsulta = (c: ConsultaTemporal | null): FechaMapa | null => (c?.fecha ? { desde: c.fecha.desde, hasta: c.fecha.hasta } : null);

/** Primera fecha posible de un acontecimiento: su fecha de estado (E3) o, si no la tiene, su fecha estructurada. null = sin fecha (se conserva). */
export function inicioDeAcontecimiento(key: string, recordDate: string | undefined, tiempos: TiemposDoc | null): string | null {
  const t = tiempos?.entradas[`event:${key}`];
  if (t && t.modo === 'estado') { try { return fechaEstadoAConsulta(t.fechaDeEstado).desde; } catch { /* sigue */ } }
  if (recordDate) { try { return temporalDateACotas(parseDate(recordDate))?.lo ?? null; } catch { return null; } }
  return null;
}

/** Acontecimientos de la escena que todavía no ocurrieron en la fecha consultada (el acontecimiento en foco nunca es futuro de sí mismo). */
export function acontecimientosFuturos(scene: Scene | null, fecha: FechaMapa | null, tiempos: TiemposDoc | null, focusKey: string | null): Set<string> {
  const out = new Set<string>();
  if (!scene || !fecha) return out;
  for (const e of scene.events) {
    if (e.key === focusKey) continue;
    const d = inicioDeAcontecimiento(e.key, e.record.date, tiempos);
    if (d && d > fecha.hasta) out.add(e.key);
  }
  return out;
}

/** Contexto de la escena para las reglas de vigencia: acontecimientos y entidades que nombra (sin los futuros respecto de la consulta), lugares
 *  que ya dibuja la capa de localizaciones, puntos con marcador de acontecimiento y la representación administrativa por entidad. */
export function contextoDeEscena(
  scene: Scene | null,
  focusKey: string | null,
  opts: { lugaresEnEscena?: Iterable<string>; puntosDeAcontecimiento?: Iterable<string>; atribucion: boolean; futuros?: ReadonlySet<string>; representacion?: ReadonlyMap<string, RepresentacionEntidad> },
): ContextoEscena {
  const evs = scene ? (focusKey ? scene.events.filter((e) => e.key === focusKey) : scene.events) : [];
  const all = (evs.length ? evs : scene?.events ?? []).filter((e) => !opts.futuros?.has(e.key));
  return {
    sceneId: scene?.id ?? null,
    eventos: new Set(all.map((e) => e.key)),
    entidades: new Set(all.flatMap((e) => (e.record.history?.entities ?? []).map((x) => x.id))),
    lugaresEnEscena: new Set(opts.lugaresEnEscena ?? []),
    puntosDeAcontecimiento: new Set(opts.puntosDeAcontecimiento ?? []),
    atribucion: opts.atribucion,
    ...(opts.representacion ? { representacion: opts.representacion } : {}),
  };
}

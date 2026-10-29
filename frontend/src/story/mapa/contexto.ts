/**
 * E18 · Fecha y contexto de la selección para las capas históricas del mapa. Funciones puras: el resultado depende solo de la selección
 * (escena, acontecimiento en foco, corte censal o epílogo), nunca del recorrido previo.
 */
import type { TimelineEntry, TemporalDate } from '../../temporal/model';
import type { Scene } from '../scenes';
import type { ContextoEscena, RangoMapa } from '../../domain/territorios';

const yearsOf = (d: TemporalDate | undefined | null): [number, number] | null =>
  d?.earliest && d.latest ? [d.earliest.year, d.latest.year] : d?.earliest ? [d.earliest.year, d.earliest.year] : null;

/** Años que cuenta una entrada de escena: su intervalo declarado o, si solo trae una fecha documental, esa fecha. «Antes de…» = sin fecha. */
function sceneRange(entry: TimelineEntry | undefined): RangoMapa | null {
  if (!entry) return null;
  const iv = entry.time.sceneInterval;
  const a = yearsOf(iv?.start);
  const b = yearsOf(iv?.end);
  if (a) return { desde: a[0], hasta: b ? b[1] : a[1] };
  const anchor = yearsOf(entry.anchor);
  return anchor ? { desde: anchor[0], hasta: anchor[1] } : null;
}

/** Rango de años de la selección. Un acontecimiento con fecha estructurada usa la suya; si no, la de su escena. */
export function rangoDeSeleccion(selection: TimelineEntry | null, entries: readonly TimelineEntry[]): RangoMapa | null {
  if (!selection) return null;
  if (selection.kind === 'census') return { desde: selection.referenceYear, hasta: selection.referenceYear };
  if (selection.kind === 'epilogue') { const y = yearsOf(selection.anchor); return y ? { desde: y[0], hasta: y[1] } : null; }
  if (selection.kind === 'scene') return sceneRange(selection);
  if (selection.kind === 'event') {
    const own = yearsOf(selection.anchor);
    if (own) return { desde: own[0], hasta: own[1] };
    return sceneRange(entries.find((e) => e.kind === 'scene' && e.sceneId === selection.sceneId));
  }
  return null;
}

/** Contexto de la escena para las reglas de vigencia: acontecimientos y entidades que nombra, lugares que ya dibuja la capa de
 *  localizaciones y puntos con marcador de acontecimiento. */
export function contextoDeEscena(
  scene: Scene | null,
  focusKey: string | null,
  opts: { lugaresEnEscena?: Iterable<string>; puntosDeAcontecimiento?: Iterable<string>; atribucion: boolean },
): ContextoEscena {
  const evs = scene ? (focusKey ? scene.events.filter((e) => e.key === focusKey) : scene.events) : [];
  const all = evs.length ? evs : scene?.events ?? [];
  return {
    sceneId: scene?.id ?? null,
    eventos: new Set(all.map((e) => e.key)),
    entidades: new Set(all.flatMap((e) => (e.record.history?.entities ?? []).map((x) => x.id))),
    lugaresEnEscena: new Set(opts.lugaresEnEscena ?? []),
    puntosDeAcontecimiento: new Set(opts.puntosDeAcontecimiento ?? []),
    atribucion: opts.atribucion,
  };
}

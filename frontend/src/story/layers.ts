/**
 * Capas de la escena (Fase 6M). Cuatro categorías DISTINTAS, con interruptores e indicaciones propios; ninguna sustituye a otra:
 *
 *  1. PRESENCIA INDÍGENA — ilustración difusa (manchas, no fronteras). Ver `narrativeAreas.ts`.
 *  2. JURISDICCIÓN COLONIAL / DIVISIÓN DE ÉPOCA — solo se dibuja con geometría respaldada y autorizada. HOY NO EXISTE NINGUNA en los
 *     insumos integrados (ni de virreinato, gobernaciones, intendencias ni provincias de época; la capa provisional de 1884 está
 *     excluida), de modo que no se dibuja nada y no se la reemplaza con las provincias actuales. La leyenda lo declara.
 *  3. ASENTAMIENTOS — ciudades de los destinos de cámara 6I, como puntos de REFERENCIA ACTUAL (no el sitio fundacional).
 *  4. REFERENCIA ACTUAL — contorno del país (siempre, muy tenue) y límites provinciales de hoy (interruptor «Mostrar límites actuales»).
 *
 * Regla 1.2: si una zona está organizada por ciudades o jurisdicción en la escena, la mancha indígena de esa zona se oculta; se
 * conserva donde esas ciudades no llegan. El régimen de cada escena vive en los datos (`areas-originarias.json`) para poder revisarlo.
 */
import type { AreaGroup, AreaState, NarrativeAreasPackage } from '../domain/narrativeAreas';
import type { Scene } from './scenes';
import { eventIconFor, type EventIconKind } from './EventIcons';

export interface AreasView {
  /** La escena tiene régimen de presencia indígena (si no, el interruptor no se ofrece). */
  available: boolean;
  /** Valor por defecto del interruptor en esta escena. */
  defaultOn: boolean;
  note: string;
  groups: Array<{ group: AreaGroup; state: AreaState }>;
}

export function areasView(scene: Scene | null, pkg: NarrativeAreasPackage | undefined): AreasView {
  const regime = scene && pkg ? pkg.regimes[scene.id] : undefined;
  if (!scene || !pkg || !regime) return { available: false, defaultOn: false, note: '', groups: [] };
  return {
    available: true,
    defaultOn: regime.defaultOn,
    note: regime.note,
    groups: pkg.groups.map((group) => ({ group, state: regime.states[group.region] ?? 'hidden' })),
  };
}

/** Una ciudad de referencia: ubicación de la CIUDAD ACTUAL (6I), no el sitio de la fundación ni del hecho. */
export interface Settlement {
  pointId: string;
  name: string;
  lon: number;
  lat: number;
  /** Año de la fundación o hecho de la escena que la nombra (solo en el capítulo de fundaciones); `null` si no aplica. */
  year: string | null;
  /** `scene`: la nombra un acontecimiento de ESTA escena; `earlier`: viene de escenas anteriores del recorrido. */
  kind: 'scene' | 'earlier';
  clase: string;
  /** Símbolo del piloto de iconografía (solo acontecimientos de la escena en curso con tipo verificable). */
  icon: EventIconKind | null;
}

const FOUNDATION_CHAPTER = 'cap-2';

/**
 * Ciudades que se ven en la escena: se acumulan las de las fundaciones (capítulo 2) para que se lea el avance de la organización
 * territorial, y se agregan las que nombran los acontecimientos de la escena. Solo salen de los destinos 6I de los acontecimientos
 * (nunca se inventa una ubicación); las regiones aproximadas no son ciudades y no se marcan.
 */
export function settlementsFor(scenes: Scene[], index: number): Settlement[] {
  const scene = scenes[index];
  if (!scene || scene.excluded) return [];
  const out = new Map<string, Settlement>();
  const add = (sc: Scene, kind: Settlement['kind'], withYear: boolean) => {
    for (const e of sc.events) {
      const f = e.frame;
      if (!f || f.kind !== 'point' || f.clase === 'region_aproximada') continue;
      const prev = out.get(f.pointId);
      // Si la ciudad ya está, gana la mención de la escena actual
      if (prev && !(kind === 'scene' && prev.kind === 'earlier')) continue;
      out.set(f.pointId, {
        pointId: f.pointId,
        name: f.placeLabel,
        lon: f.center[0],
        lat: f.center[1],
        year: withYear && /^\d{4}$/.test(e.year) ? e.year : (prev?.year ?? null),
        kind,
        clase: f.clase,
        icon: kind === 'scene' ? eventIconFor(e.record.history?.kind, f.clase) : null,
      });
    }
  };
  // El avance de las fundaciones se acumula mientras dura el período colonial y la revolución (capítulos 2 y 3); después solo cuentan las de cada escena.
  if (scene.chapterOrder <= 3) {
    for (const sc of scenes) if (sc.chapterId === FOUNDATION_CHAPTER && sc.index < index) add(sc, 'earlier', true);
  }
  add(scene, 'scene', scene.chapterId === FOUNDATION_CHAPTER);
  return [...out.values()];
}

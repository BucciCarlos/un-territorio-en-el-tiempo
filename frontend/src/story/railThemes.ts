import type { EventRecord } from '../domain/narrativeEvents';
import type { Scene } from './scenes';

/** Presentación de Rail; no modifica categorías históricas ni aprobaciones. */
export type RailTheme = 'census' | 'conflict' | 'agreement' | 'law' | 'change' | 'settlement' | 'exploration' | 'generic';
export const RAIL_THEME_LABEL: Record<RailTheme, string> = {
  census: 'Censos', conflict: 'Conflictos bélicos', agreement: 'Tratados y acuerdos',
  law: 'Normas y constituciones', change: 'Cambios político-territoriales',
  settlement: 'Fundaciones y traslados', exploration: 'Exploraciones', generic: 'Contexto o tema compuesto',
};
export const RAIL_CHANGE_DESCRIPTION = 'Cambio de organización política o administrativa; no implica una frontera acreditada ni control territorial.';

const AGREEMENTS = new Set(['pacto', 'reincorporacion_pactada', 'acuerdo_diplomatico', 'acuerdo_humanitario']);
const LAWS = new Set(['plan_legal', 'organizacion_constitucional', 'declaracion_juridica', 'declaracion_constitucional',
  'reforma', 'plan_ocupacion', 'propuesta_no_vigente', 'norma_interna', 'acto_internacional', 'reivindicacion_normativa']);
const CONFLICTS = new Set(['batalla', 'combate', 'enfrentamiento_armado']);
const SETTLEMENTS = new Set(['settlement', 'foundation', 'foundation-and-relocation', 'foundation-and-abandonment',
  'refoundation-and-relocation', 'relocation']);
const EXPLORATIONS = new Set(['maritime-exploration', 'maritime-river-exploration', 'overland-expedition']);
const CHANGES = new Set(['jurisdiction', 'administrative-reform', 'political-transition', 'concesion', 'formacion',
  'creacion', 'confirmacion', 'division', 'reorganizacion', 'separacion', 'autonomia', 'organizacion_condicionada',
  'separacion_institucional', 'federalizacion', 'desfederalizacion', 'institucional-territorial']);
const has = (set: Set<string>, record: EventRecord) => [record.history?.kind, record.kind].some((k) => k !== undefined && set.has(k));

export function railEventTheme(record: EventRecord): RailTheme {
  // Los documentos del hilo de guerra siguen siendo documentos. El hilo no equivale a una batalla.
  if (has(AGREEMENTS, record)) return 'agreement';
  if (has(LAWS, record)) return 'law';
  // En el generador vigente, SOLO los children de 6D proceden de battleExpansions.
  // No interpretar cualquier futuro children de otro paquete como una ampliación militar.
  if (has(CONFLICTS, record) || record.hilo === 'guerra1982' || (record.pkg === '6D' && !!record.children?.length)) return 'conflict';
  if (has(SETTLEMENTS, record)) return 'settlement';
  if (has(EXPLORATIONS, record)) return 'exploration';
  if (has(CHANGES, record)) return 'change';
  // Rail no recibe la naturaleza editorial de las fichas 5D. Un editorialId solo no permite completarla.
  return 'generic';
}

export function railSceneTheme(scene: Pick<Scene, 'events' | 'excluded'>): RailTheme {
  if (scene.excluded) return 'generic';
  const events = scene.events.filter((e) => !e.retained && !e.record.retained && e.record.state !== 'retenido' && !e.correction?.excluded);
  const themes = new Set(events.map((e) => railEventTheme(e.record)));
  // No hay prioridad entre temas de una escena, ni mayoría, ni foco inferido del primer acontecimiento.
  return themes.size === 1 ? [...themes][0]! : 'generic';
}

/** Política de DIBUJO aprobada, independiente de la categoría histórica.
 * Documento, cuadrícula, flecha y bifurcación conservan sus dibujos revisados.
 * Pórtico y eslabones usan rombo a 7 px. Las espadas siguen ambiguas en ambos tamaños.
 */
export function railGlyphTheme(theme: RailTheme, size: 7 | 9): RailTheme {
  if (theme === 'conflict') return 'generic';
  if (size === 7 && (theme === 'agreement' || theme === 'settlement')) return 'generic';
  return theme;
}

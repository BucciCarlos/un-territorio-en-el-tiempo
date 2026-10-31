import type { Transform } from '../story/camera';
import type { TimelineEntry } from './model';

/** Estado futuro del propietario persistente del SVG, independiente de su panel de lectura. */
export interface TemporalState {
  selection: TimelineEntry | null;
  revision: number;
  lastSceneId: string | null;
  selectedUnitId: string | null;
  camera: { transform: Transform; mode: 'guided' | 'free' };
  /** `null`: sin decisión de la persona (manda la regla automática). `true`/`false`: decisión manual, que se conserva al navegar. */
  currentReferenceEnabled: boolean | null;
  champions: { enabled: boolean; readingIndex: number };
}
export const initialTemporalState = (): TemporalState => ({
  selection: null, revision: 0, lastSceneId: null, selectedUnitId: null,
  camera: { transform: { k: 1, x: 0, y: 0 }, mode: 'guided' },
  currentReferenceEnabled: null, champions: { enabled: false, readingIndex: -1 },
});

/** Referencia contemporánea por defecto (sin decisión manual): solo sin atribución histórica, y en el epílogo o con fecha de consulta posterior a 1994. */
export function referenciaPorDefecto(o: { atribucion: boolean; epilogo: boolean; desde: string | null }): boolean {
  if (o.atribucion) return false;
  if (o.epilogo) return true;
  return o.desde !== null && Number(o.desde.slice(0, 4)) >= 1995;
}
/** La decisión manual de la persona siempre tiene prioridad sobre la regla automática. */
export const referenciaVisible = (manual: boolean | null, porDefecto: boolean): boolean => manual ?? porDefecto;
export type TemporalAction =
  | { type: 'select'; entry: TimelineEntry }
  | { type: 'inspect-excluded-scene'; entry: Extract<TimelineEntry, { kind: 'scene' }> }
  | { type: 'cover' }
  | { type: 'camera'; transform: Transform; mode: 'guided' | 'free' }
  | { type: 'current-reference'; enabled: boolean }
  | { type: 'champions'; enabled: boolean }
  | { type: 'champion-reading'; index: number }
  | { type: 'unit'; id: string | null };
export function temporalReducer(state: TemporalState, action: TemporalAction): TemporalState {
  switch (action.type) {
    case 'cover': return { ...state, selection: null, selectedUnitId: null, revision: state.revision + 1 };
    case 'inspect-excluded-scene':
      // Sólo se solicita desde la guarda de compilación de revisión. Conserva la exclusión.
      return { ...state, selection: action.entry, lastSceneId: action.entry.sceneId, selectedUnitId: null, revision: state.revision + 1 };
    case 'select':
      if (action.entry.publication.status === 'excluded') return state;
      if (action.entry.kind === 'cultural' && !state.champions.enabled) return state;
      return { ...state, selection: action.entry, revision: state.revision + 1,
        lastSceneId: action.entry.kind === 'scene' ? action.entry.sceneId : action.entry.kind === 'event' && action.entry.sceneId ? action.entry.sceneId : state.lastSceneId,
        selectedUnitId: state.selection?.id === action.entry.id ? state.selectedUnitId : null };
    case 'camera':
      if (!Object.values(action.transform).every(Number.isFinite) || action.transform.k <= 0) throw new Error('Cámara inválida');
      return { ...state, camera: { transform: { ...action.transform }, mode: action.mode } };
    case 'current-reference': return { ...state, currentReferenceEnabled: action.enabled };
    case 'champions': return { ...state, champions: { ...state.champions, enabled: action.enabled } };
    case 'champion-reading':
      if (!Number.isInteger(action.index) || action.index < -1) throw new Error('Índice cultural inválido');
      return { ...state, champions: { ...state.champions, readingIndex: action.index } };
    case 'unit': return state.selection?.kind === 'census' ? { ...state, selectedUnitId: action.id } : state;
  }
}

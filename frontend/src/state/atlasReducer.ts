export type PanelTab = 'period' | 'layers' | 'units' | 'events' | 'sources' | 'scope';

/** «historia»: grandes períodos e hitos documentados (principal). «censos»: divisiones censales 1869–2010 (complementario). */
export type AtlasMode = 'historia' | 'censos';

export interface AtlasState {
  periodId: string;
  /** Elecciones explícitas del usuario; si no hay, rige `defaultVisible` de la capa. */
  layerOverrides: Record<string, boolean>;
  selectedEventId: string | null;
  /** Unidad censal elegida (id del Feature). Se limpia al cambiar de período: los ids no son estables entre cortes. */
  selectedUnitId: string | null;
  /** Pedido de encuadre del mapa (`id: null` = ver todo). El `nonce` distingue pedidos repetidos. */
  focus: { id: string | null; nonce: number } | null;
  tab: PanelTab;
  /** Hoja inferior abierta (móvil). */
  sheetOpen: boolean;
  mode: AtlasMode;
  /** Parada elegida en la línea de tiempo histórica (gran período, hito o hilo). */
  stopId: string;
  /** Recorrido guiado: el desplazamiento de la página elige la parada. En «libre» el usuario manda y el desplazamiento no cambia nada. */
  guided: boolean;
}

export type AtlasAction =
  | { type: 'selectPeriod'; id: string }
  | { type: 'step'; delta: 1 | -1; periodIds: string[] }
  | { type: 'setLayerVisible'; id: string; visible: boolean }
  | { type: 'selectEvent'; id: string | null }
  | { type: 'selectUnit'; id: string | null; focus?: boolean }
  | { type: 'showUnitPanel' }
  | { type: 'setTab'; tab: PanelTab }
  | { type: 'setSheet'; open: boolean }
  | { type: 'setMode'; mode: AtlasMode }
  | { type: 'selectStop'; id: string }
  | { type: 'setGuided'; guided: boolean };

export const initialState = (periodId: string, extra: Partial<AtlasState> = {}): AtlasState => ({
  mode: 'censos',
  stopId: '',
  guided: true,
  periodId,
  layerOverrides: {},
  selectedEventId: null,
  selectedUnitId: null,
  focus: null,
  tab: 'period',
  sheetOpen: false,
  ...extra,
});

export function atlasReducer(state: AtlasState, action: AtlasAction): AtlasState {
  switch (action.type) {
    case 'selectPeriod':
      if (action.id === state.periodId) return state;
      // Cambiar de período limpia la selección de evento: pertenece al período anterior.
      return { ...state, periodId: action.id, selectedEventId: null, selectedUnitId: null, focus: null };
    case 'step': {
      const i = action.periodIds.indexOf(state.periodId);
      const next = action.periodIds[i + action.delta];
      if (i < 0 || next === undefined) return state;
      return { ...state, periodId: next, selectedEventId: null, selectedUnitId: null, focus: null };
    }
    case 'setLayerVisible':
      return { ...state, layerOverrides: { ...state.layerOverrides, [action.id]: action.visible } };
    case 'selectEvent':
      return { ...state, selectedEventId: action.id, tab: action.id ? 'events' : state.tab };
    case 'selectUnit':
      return {
        ...state,
        selectedUnitId: action.id,
        guided: action.id ? false : state.guided,
        // con el cajón abierto, la ficha de la unidad se muestra ahí (no se queda en otra pestaña)
        tab: action.id && state.sheetOpen ? 'units' : state.tab,
        focus: action.focus && action.id ? { id: action.id, nonce: (state.focus?.nonce ?? 0) + 1 } : state.focus,
      };
    case 'showUnitPanel':
      return { ...state, tab: 'units', sheetOpen: true };
    case 'setTab':
      return { ...state, tab: action.tab };
    case 'setSheet':
      return { ...state, sheetOpen: action.open };
    case 'setMode':
      // Entrar o salir de las divisiones censales es una decisión del usuario: pasa a exploración libre y conserva su estado.
      return action.mode === state.mode ? state : { ...state, mode: action.mode, guided: false, selectedUnitId: null, selectedEventId: null, tab: 'period', focus: null };
    case 'selectStop':
      return action.id === state.stopId ? state : { ...state, stopId: action.id, selectedEventId: null, selectedUnitId: null, tab: state.tab === 'units' || state.tab === 'layers' ? 'period' : state.tab };
    case 'setGuided':
      return { ...state, guided: action.guided };
  }
}

export const isLayerVisible = (
  state: AtlasState,
  layer: { id: string; defaultVisible: boolean },
): boolean => state.layerOverrides[layer.id] ?? layer.defaultVisible;

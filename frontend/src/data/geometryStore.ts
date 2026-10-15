import type { FeatureCollection } from 'geojson';
import type { AtlasData, HistoricalLayer } from '../domain/types';
import { prepareForD3 } from '../map/prepare';
import { AtlasLoadError, loadLayerGeometry, type FetchLike } from './loader';

export type GeometryState =
  | { status: 'loading' }
  | { status: 'ready'; fc: FeatureCollection }
  | { status: 'error'; message: string };

export interface GeometryStoreOptions {
  dataBase: string;
  data: Pick<AtlasData, 'regions' | 'census'>;
  fetchImpl?: FetchLike;
  /** Cortes listos que se conservan en memoria además de los que se están mostrando. */
  maxReady?: number;
}

/**
 * Carga diferida de geometrías con caché LRU acotada.
 *
 * - Solo se pide lo que `want()` declara necesario en ese momento.
 * - Una respuesta de red tardía de un corte que ya no se quiere se descarta (y su
 *   petición se aborta): nunca reemplaza al período seleccionado más recientemente.
 * - Las respuestas se guardan por id de capa, no «como la última recibida».
 * - Los errores no se cachean: volver a pedir la capa (o `retry`) reintenta.
 */
export class GeometryStore {
  private states = new Map<string, GeometryState>();
  private ctrls = new Map<string, AbortController>();
  private listeners = new Set<() => void>();
  private snapshot: Record<string, GeometryState> = {};
  private maxReady: number;
  private layers = new Map<string, HistoricalLayer>();

  constructor(private opts: GeometryStoreOptions) {
    this.maxReady = opts.maxReady ?? 3;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSnapshot = () => this.snapshot;

  /** Cantidad de cortes listos en memoria (para pruebas y mediciones). */
  get readyCount() {
    return [...this.states.values()].filter((s) => s.status === 'ready').length;
  }

  private emit() {
    this.snapshot = Object.fromEntries(this.states);
    this.listeners.forEach((l) => l());
  }

  want(layers: HistoricalLayer[]) {
    const withGeo = layers.filter((l) => l.geometry);
    const ids = new Set(withGeo.map((l) => l.id));
    let changed = false;

    for (const [id, st] of [...this.states]) {
      if (ids.has(id)) continue;
      if (st.status === 'loading') {
        this.ctrls.get(id)?.abort();
        this.ctrls.delete(id);
        this.states.delete(id);
        changed = true;
      } else if (st.status === 'error') {
        this.states.delete(id);
        changed = true;
      }
    }
    for (const l of withGeo) {
      this.layers.set(l.id, l);
      const st = this.states.get(l.id);
      if (st && st.status !== 'error') {
        // «tocar» para el LRU: se mueve al final
        this.states.delete(l.id);
        this.states.set(l.id, st);
      } else if (!st) {
        this.start(l);
        changed = true;
      }
    }
    // Evicción LRU de cortes listos que ya no se muestran.
    const evictable = [...this.states].filter(([id, s]) => s.status === 'ready' && !ids.has(id));
    const keepExtra = this.maxReady;
    for (const [id] of evictable.slice(0, Math.max(0, evictable.length - keepExtra))) {
      this.states.delete(id);
      changed = true;
    }
    if (changed) this.emit();
  }

  retry(layerId: string) {
    const l = this.layers.get(layerId);
    if (!l) return;
    this.states.delete(layerId);
    this.start(l);
    this.emit();
  }

  /** Cancela lo pendiente. El almacén sigue siendo utilizable (React StrictMode monta, desmonta y vuelve a montar). */
  dispose() {
    this.ctrls.forEach((c) => c.abort());
    this.ctrls.clear();
    for (const [id, st] of [...this.states]) if (st.status === 'loading') this.states.delete(id);
    this.snapshot = Object.fromEntries(this.states);
  }

  private start(layer: HistoricalLayer) {
    const ctrl = new AbortController();
    this.ctrls.set(layer.id, ctrl);
    this.states.set(layer.id, { status: 'loading' });
    loadLayerGeometry(this.opts.dataBase, layer, this.opts.data, this.opts.fetchImpl, ctrl.signal)
      .then((raw) => {
        if (this.ctrls.get(layer.id) !== ctrl) return; // respuesta obsoleta
        this.ctrls.delete(layer.id);
        this.states.set(layer.id, { status: 'ready', fc: prepareForD3(raw) });
        this.emit();
      })
      .catch((e: Error) => {
        if (this.ctrls.get(layer.id) !== ctrl) return;
        this.ctrls.delete(layer.id);
        if (e instanceof AtlasLoadError && e.kind === 'aborted') return;
        this.states.set(layer.id, { status: 'error', message: e.message });
        this.emit();
      });
  }
}

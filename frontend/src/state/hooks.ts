import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { AtlasData, HistoricalLayer } from '../domain/types';
import { AtlasLoadError, loadAtlasData, type FetchLike } from '../data/loader';
import { GeometryStore, type GeometryState } from '../data/geometryStore';

export type AtlasDataState =
  | { status: 'loading' }
  | { status: 'ready'; data: AtlasData }
  | { status: 'error'; error: AtlasLoadError | Error };

export function useAtlasData(dataBase: string, fetchImpl?: FetchLike): AtlasDataState & { retry: () => void } {
  const [state, setState] = useState<AtlasDataState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    loadAtlasData(dataBase, fetchImpl)
      .then((data) => !cancelled && setState({ status: 'ready', data }))
      .catch((error: Error) => !cancelled && setState({ status: 'error', error }));
    return () => {
      cancelled = true;
    };
  }, [dataBase, fetchImpl, attempt]);
  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...state, retry };
}

/** Carga diferida de geometrías de las capas que se muestran (ver GeometryStore). */
export function useLayerGeometries(
  dataBase: string,
  layers: HistoricalLayer[],
  data: AtlasData,
  fetchImpl?: FetchLike,
): { geometries: Record<string, GeometryState>; retry: (layerId: string) => void; store: GeometryStore } {
  const store = useMemo(
    () => new GeometryStore({ dataBase, data: { regions: data.regions, census: data.census }, fetchImpl }),
    [dataBase, data.regions, data.census, fetchImpl],
  );
  useEffect(() => () => store.dispose(), [store]);
  useEffect(() => {
    store.want(layers);
  }, [store, layers]);
  const geometries = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const retry = useCallback((id: string) => store.retry(id), [store]);
  return { geometries, retry, store };
}

export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [reduced, setReduced] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

export function useElementSize<T extends HTMLElement>(): [React.RefObject<T>, { width: number; height: number }] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ width: r.width, height: r.height });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

/** Sincroniza el período con el hash de la URL (#p=id) para poder compartir enlaces. */
export function readPeriodFromHash(valid: string[]): string | null {
  const m = /[#&]p=([^&]+)/.exec(window.location.hash);
  const id = m?.[1] ? decodeURIComponent(m[1]) : null;
  return id && valid.includes(id) ? id : null;
}

/**
 * Composición de la página:
 *  · «overlay»: escritorio con puntero fino. El escenario ocupa toda la ventana, el recorrido se desplaza
 *    encima (columna izquierda) y el detalle es un cajón a la derecha.
 *  · «stacked»: celulares, tabletas y ventanas bajas o táctiles. El mapa queda fijo arriba, el recorrido
 *    se lee debajo y el detalle es una hoja inferior que no tapa el mapa.
 */
export const OVERLAY_QUERY = '(min-width: 760px) and (min-height: 480px) and (hover: hover) and (pointer: fine)';
export type PageLayout = 'overlay' | 'stacked';

export function useMediaQuery(query: string): boolean {
  const mq = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = mq();
      m?.addEventListener?.('change', cb);
      return () => m?.removeEventListener?.('change', cb);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query],
  );
  return useSyncExternalStore(subscribe, () => mq()?.matches ?? false, () => false);
}

export const usePageLayout = (): PageLayout => (useMediaQuery(OVERLAY_QUERY) ? 'overlay' : 'stacked');

/** Tamaño de la ventana (se actualiza al redimensionar). */
export function useViewport(): { width: number; height: number } {
  const read = () => ({ width: window.innerWidth, height: window.innerHeight });
  const [v, setV] = useState(read);
  useEffect(() => {
    const on = () => setV((cur) => {
      const n = read();
      return n.width === cur.width && n.height === cur.height ? cur : n;
    });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return v;
}

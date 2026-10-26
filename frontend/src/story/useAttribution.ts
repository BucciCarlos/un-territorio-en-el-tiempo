import { useEffect, useState } from 'react';
import { parseAttribution, type AttributionDoc } from '../domain/jurisdictions';
import type { FetchLike } from '../data/loader';

export interface AttributionState { status: 'idle' | 'loading' | 'ready' | 'error'; doc: AttributionDoc | null; year: number | null }

/** Cada portador se descarga y se valida una sola vez por (origen, función de red): al volver a una fecha cuyo marco ya se vio no hay nueva petición. */
const cache = new WeakMap<object, Map<string, Promise<AttributionDoc>>>();
const DEFAULT_KEY = {};
function pedir(dataBase: string, fetchImpl: FetchLike | undefined, year: number, file: string): Promise<AttributionDoc> {
  const key = (fetchImpl as object | undefined) ?? DEFAULT_KEY;
  let porUrl = cache.get(key);
  if (!porUrl) { porUrl = new Map(); cache.set(key, porUrl); }
  const url = `${dataBase.replace(/\/?$/, '/')}${file}`;
  const id = `${year}|${url}`;
  let p = porUrl.get(id);
  if (!p) {
    const f: FetchLike = fetchImpl ?? ((u, i) => fetch(u, i));
    p = f(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))).then((j) => parseAttribution(j, year));
    p.catch(() => porUrl!.delete(id));
    porUrl.set(id, p);
  }
  return p;
}

/**
 * Atribución administrativa del portador elegido: se pide aparte, solo si hay un portador, y su ausencia o invalidez no impide leer la escena ni el censo.
 * Un cambio de portador oculta de inmediato el anterior (`doc: null` mientras carga) y descarta cualquier respuesta tardía.
 */
export function useAttribution(dataBase: string, fetchImpl: FetchLike | undefined, year: number | null, file: string | null): AttributionState {
  const [state, setState] = useState<AttributionState>({ status: 'idle', doc: null, year: null });
  useEffect(() => {
    if (!file || year === null) { setState({ status: 'idle', doc: null, year: null }); return; }
    let cancelled = false;
    setState((s) => (s.status === 'ready' && s.year === year && s.doc?.corte === year ? s : { status: 'loading', doc: null, year }));
    pedir(dataBase, fetchImpl, year, file)
      .then((doc) => { if (!cancelled) setState({ status: 'ready', doc, year }); })
      .catch(() => { if (!cancelled) setState({ status: 'error', doc: null, year }); });
    return () => { cancelled = true; };
  }, [dataBase, fetchImpl, year, file]);
  // Nunca se devuelve un documento que no corresponda al año pedido ahora (p. ej. el del portador anterior durante un cambio de selección).
  return state.year === year && file ? state : { status: file ? 'loading' : 'idle', doc: null, year };
}

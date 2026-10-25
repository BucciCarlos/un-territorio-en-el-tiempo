import { useEffect, useMemo, useState } from 'react';
import type { TimelineEntry } from './model';
import { createTerritorialProvider, type TerritorialProvider } from './territory';
import type { TerritorialDrawing } from '../map/TerritorialLayer';

/** Un cambio temporal oculta inmediatamente cualquier respuesta anterior. */
export function useTerritory(selection: TimelineEntry | null, revision: number, review: boolean, supplied?: TerritorialProvider) {
  const allowed = __BUILD_MODE__ !== 'public' && review;
  const [local, setLocal] = useState<TerritorialProvider>();
  const [localError, setLocalError] = useState('');
  useEffect(() => {
    if (!allowed || supplied || !import.meta.env.DEV || !__TERRITORIAL_PREVIEW__) return;
    const ctrl = new AbortController();
    fetch('/__territorial-preview', { signal: ctrl.signal }).then(async r => {
      if (!r.ok) throw new Error('Piloto no disponible');
      const provider = createTerritorialProvider(await r.json());
      if (!ctrl.signal.aborted) { setLocal(provider); setLocalError(''); }
    }).catch(() => { if (!ctrl.signal.aborted) setLocalError('Cartografía local no disponible o inválida; no se dibuja.'); });
    return () => ctrl.abort();
  }, [allowed, supplied]);
  const provider = supplied ?? local;
  const plans = useMemo(() => allowed && selection && provider ? provider.plan({ selection, revision, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false }) : [], [allowed, selection, revision, provider]);
  const [loaded, setLoaded] = useState<{ plans: typeof plans; drawings: TerritorialDrawing[]; error: string }>();
  useEffect(() => {
    if (!provider || !plans.length) return;
    const ctrl = new AbortController();
    Promise.all(plans.flatMap(plan => plan.geometries.map(async g => ({ plan, geometryId: g.id, fc: await provider.load(g, ctrl.signal) })))).then(drawings => {
      if (!ctrl.signal.aborted) setLoaded({ plans, drawings, error: '' });
    }).catch(() => { if (!ctrl.signal.aborted) setLoaded({ plans, drawings: [], error: 'No se pudo cargar la cartografía territorial; no se dibuja.' }); });
    return () => ctrl.abort();
  }, [plans, provider]);
  return { drawings: allowed && loaded?.plans === plans ? loaded.drawings : [], error: allowed ? localError || (loaded?.plans === plans ? loaded.error : '') : '' };
}

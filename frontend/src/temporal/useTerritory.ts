import { useEffect, useMemo, useState } from 'react';
import type { TimelineEntry } from './model';
import { createTerritorialProvider, type TerritorialProvider } from './territory';
import type { TerritorialDrawing } from '../map/TerritorialLayer';
import { parseDate } from './time';

/** Un cambio temporal oculta inmediatamente cualquier respuesta anterior. */
export function useTerritory(selection: TimelineEntry | null, revision: number, review: boolean, supplied?: TerritorialProvider, documentId: string | null = null) {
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
  // Inspector dev para fechas sin hito propio. Queda rotulado y no cambia la cronología ni el relato.
  const requestedDate = allowed && import.meta.env.DEV && __TERRITORIAL_PREVIEW__ ? new URLSearchParams(window.location.search).get('fechaTerritorial') : null;
  const plans = useMemo(() => {
    if (!allowed || !selection || !provider) return [];
    // Consulta documental explícita (E5-A): sustituye por completo la planificación por fecha; la fecha del relato y el estado del resolutor no cambian.
    if (documentId && provider.documentPlan) return provider.documentPlan(documentId, revision);
    let anchor;
    try { anchor = requestedDate ? parseDate(requestedDate) : null; } catch { return []; }
    return provider.plan({ selection: anchor ? { ...selection, anchor } : selection, revision, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false })
      .map(plan => anchor ? { ...plan, storyDate: selection.anchor.label, consultationDate: anchor.label } : plan);
  }, [allowed, selection, revision, provider, requestedDate, documentId]);
  const [loaded, setLoaded] = useState<{ plans: typeof plans; drawings: TerritorialDrawing[]; error: string }>();
  useEffect(() => {
    if (!provider || !plans.length) return;
    const ctrl = new AbortController();
    Promise.all(plans.flatMap(plan => plan.geometries.map(async g => ({ plan, geometryId: g.id, fc: await provider.load(g, ctrl.signal) })))).then(drawings => {
      if (!ctrl.signal.aborted) setLoaded({ plans, drawings, error: '' });
    }).catch(() => { if (!ctrl.signal.aborted) setLoaded({ plans, drawings: [], error: 'No se pudo cargar la cartografía territorial; no se dibuja.' }); });
    return () => ctrl.abort();
  }, [plans, provider]);
  const documents = useMemo(() => (allowed && provider?.documents ? provider.documents() : []), [allowed, provider]);
  return { documents, drawings: allowed && loaded?.plans === plans ? loaded.drawings : [], error: allowed ? localError || (loaded?.plans === plans ? loaded.error : '') : '' };
}

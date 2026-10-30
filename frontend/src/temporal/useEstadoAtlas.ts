import { useEffect, useMemo, useState } from 'react';
import type { FetchLike } from '../data/loader';
import type { TimelineEntry } from './model';
import { consultarTemporal, prepararDocumentos, type Compilacion, type Documentos, type PoliticaEstado, type VistaEstado } from './estadoAtlas';
import { consultaDeSeleccion, type ConsultaTemporal } from './consulta';
import type { TiemposDoc } from './estados/types';

export const ESTADOS_FILE = 'estados/estados.json';
export const TIEMPOS_FILE = 'estados/tiempos.json';

export interface EstadoAtlas {
  status: 'off' | 'loading' | 'ready' | 'error';
  vista: VistaEstado | null;
  /** E19 · consulta temporal común de la selección: la MISMA fecha estructurada para todas las capas (también cuando el catálogo no se carga). */
  consulta: ConsultaTemporal;
  /** Documento de fechas de estado ya cargado (null mientras carga, si falla o si está apagado). */
  tiempos: TiemposDoc | null;
}

/** Los documentos se piden y se indexan una sola vez por (origen de datos, función de red): navegar entre escenas no vuelve a descargar nada. */
const cache = new WeakMap<object, Map<string, Promise<Documentos>>>();
const DEFAULT_KEY = {};
function cargar(dataBase: string, fetchImpl: FetchLike | undefined, files: { catalogo: string; tiempos: string }): Promise<Documentos> {
  const key = (fetchImpl as object | undefined) ?? DEFAULT_KEY;
  let porBase = cache.get(key);
  if (!porBase) { porBase = new Map(); cache.set(key, porBase); }
  const ck = `${dataBase}|${files.catalogo}|${files.tiempos}`;
  let p = porBase.get(ck);
  if (!p) {
    const f: FetchLike = fetchImpl ?? ((u, i) => fetch(u, i));
    const base = dataBase.replace(/\/?$/, '/');
    const pedir = (file: string) => f(`${base}${file}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
    p = Promise.all([pedir(files.catalogo), pedir(files.tiempos)]).then(([e, t]) => prepararDocumentos(e, t));
    p.catch(() => porBase!.delete(ck)); // un fallo no queda en la caché: se reintenta en la próxima carga
    porBase.set(ck, p);
  }
  return p;
}

/**
 * Estado territorial de la selección (E4-A, E19). Se apaga por completo (sin red, sin resultado) cuando `enabled` es falso: la compilación pública no
 * pide ni resuelve el catálogo de estados. El resultado se DERIVA de la consulta temporal actual y de los documentos ya cargados (la única espera es la
 * carga de los documentos, identificada por origen y archivos): ninguna respuesta tardía puede mostrar el estado de una consulta anterior.
 * E19: la fecha sale de `consultaDeSeleccion` (o de una `fechaDirecta` de revisión) y se resuelve con la política `parcial-v1` salvo que se pida la legada.
 */
export function useEstadoAtlas(o: {
  dataBase: string; fetchImpl?: FetchLike; enabled: boolean; selection: TimelineEntry | null; compilacion?: Compilacion;
  files?: { catalogo: string; tiempos: string }; entries?: readonly TimelineEntry[]; fechaDirecta?: string | null; politica?: PoliticaEstado;
}): EstadoAtlas {
  const { dataBase, fetchImpl, enabled, selection, compilacion = 'revision', files = { catalogo: ESTADOS_FILE, tiempos: TIEMPOS_FILE }, entries = [], fechaDirecta = null, politica = 'parcial-v1' } = o;
  const [docs, setDocs] = useState<{ docs: Documentos | null; failed: boolean; base: string; net: unknown; files: string }>({ docs: null, failed: false, base: '', net: null, files: '' });
  const filesKey = `${files.catalogo}|${files.tiempos}`;
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    cargar(dataBase, fetchImpl, files)
      .then((d) => { if (!cancelled) setDocs({ docs: d, failed: false, base: dataBase, net: fetchImpl ?? null, files: filesKey }); })
      .catch(() => { if (!cancelled) setDocs({ docs: null, failed: true, base: dataBase, net: fetchImpl ?? null, files: filesKey }); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, dataBase, fetchImpl, files.catalogo, files.tiempos]);
  // Documentos de OTRO origen (base, red o archivos) no se usan: equivalen a «cargando».
  const current = enabled && docs.base === dataBase && docs.net === (fetchImpl ?? null) && docs.files === filesKey ? docs : null;
  const tiempos = current?.docs?.tiempos ?? null;
  const consulta = useMemo(() => consultaDeSeleccion(selection, tiempos, entries, { fechaDirecta }), [selection, tiempos, entries, fechaDirecta]);
  return useMemo<EstadoAtlas>(() => {
    if (!enabled) return { status: 'off', vista: null, consulta, tiempos };
    if (!current) return { status: 'loading', vista: null, consulta, tiempos };
    if (current.failed || !current.docs) return { status: 'error', vista: null, consulta, tiempos };
    try { return { status: 'ready', vista: consultarTemporal(consulta, selection, current.docs, compilacion, politica), consulta, tiempos }; } catch { return { status: 'error', vista: null, consulta, tiempos }; }
    // La clave temporal completa (consulta.clave) identifica el resultado; `selection` solo aporta la entrada para el resolutor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, current, consulta.clave, compilacion, politica]);
}

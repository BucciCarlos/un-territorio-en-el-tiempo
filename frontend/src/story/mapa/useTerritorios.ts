import { useEffect, useState } from 'react';
import type { FetchLike } from '../../data/loader';
import { validateTerritorios, type TerritoriosDoc } from '../../domain/territorios';

/** Archivo de la vista de revisión. No pertenece a ningún componente aprobable: la compilación pública no lo trae ni lo pide
 *  (solo lo pediría si su manifiesto lo declarara, tras incorporarlo como componente aprobado). */
export const TERRITORIOS_FILE = 'territorios/historicos.json';

/** Capas territoriales históricas (E18). Se descargan aparte; su ausencia o un documento que no cumple el contrato no impiden leer la
 *  historia: el mapa conserva entonces el comportamiento anterior (ciudades de la escena y del capítulo de fundaciones). */
export function useTerritorios(dataBase: string, fetchImpl: FetchLike | undefined, file: string | null): TerritoriosDoc | null {
  const [doc, setDoc] = useState<TerritoriosDoc | null>(null);
  useEffect(() => {
    if (!file) { setDoc(null); return; }
    let cancelled = false;
    const f: FetchLike = fetchImpl ?? ((u, i) => fetch(u, i));
    f(`${dataBase.replace(/\/?$/, '/')}${file}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!cancelled) setDoc(j && validateTerritorios(j).length === 0 ? (j as TerritoriosDoc) : null); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [dataBase, fetchImpl, file]);
  return doc;
}

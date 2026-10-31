import { createContext, useContext } from 'react';
import type { BuildKind } from '../domain/types';

/** Vista local de revisión (contenido provisional, con sus rótulos) o compilación pública (solo lo aprobado por el autor). */
export const BuildKindContext = createContext<BuildKind>('review');
export const useBuildKind = (): BuildKind => useContext(BuildKindContext);

/** Solo presentación visual en el servidor de desarrollo local. No altera BuildKind,
 * carga de datos, autorizaciones ni validadores de publicación. */
export function isLocalPresentation(dev: boolean, mode: string, hostname: string): boolean {
  return dev && mode === 'presentacion' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}
export const LOCAL_PRESENTATION = import.meta.env.DEV && isLocalPresentation(true, import.meta.env.MODE, window.location.hostname);
export const useReviewUI = (): boolean => useBuildKind() === 'review' && !LOCAL_PRESENTATION;

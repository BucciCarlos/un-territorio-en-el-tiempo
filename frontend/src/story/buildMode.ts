import { createContext, useContext } from 'react';
import type { BuildKind } from '../domain/types';

/** Vista local de revisión (contenido provisional, con sus rótulos) o compilación pública (solo lo aprobado por el autor). */
export const BuildKindContext = createContext<BuildKind>('review');
export const useBuildKind = (): BuildKind => useContext(BuildKindContext);

/**
 * Ranura para el contenido editorial de la Fase 4C.
 *
 * ESTADO EN LA FASE 5A: VACÍA. El paquete editorial de la Fase 4C todavía no está aprobado
 * ni integrado, y el recorrido NO debe construir relatos con acontecimientos no aprobados.
 *
 * Contrato previsto para cuando se apruebe (nada de esto se usa hoy):
 *  - Cada pieza editorial se asocia a UN período (`periodId`) y se inserta en el recorrido
 *    inmediatamente después del paso de ese período.
 *  - Toda pieza conserva `sourceIds` (fuentes del paquete) y su estado de validación; la
 *    interfaz la rotula según ese estado y nunca como «validada» sin revisión humana registrada.
 *  - Una pieza que menciona una ubicación solo la dibuja si el acontecimiento correspondiente
 *    tiene ubicación documentada (ver `HistoricalEvent.location`).
 */
import type { ValidationState } from '../domain/types';

export interface EditorialBeat {
  id: string;
  /** Período del atlas al que pertenece (debe existir en `periods.json`). */
  periodId: string;
  heading: string;
  paragraphs: string[];
  /** Fuentes de `sources.json` que respaldan el texto. */
  sourceIds: string[];
  validation: ValidationState;
}

/** Piezas aprobadas e integradas. Vacío hasta que la revisión humana apruebe el paquete de la Fase 4C. */
export const APPROVED_EDITORIAL_BEATS: readonly EditorialBeat[] = [];

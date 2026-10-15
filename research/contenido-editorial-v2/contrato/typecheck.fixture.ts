/**
 * Prueba de compatibilidad de TIPOS del contrato v2 con los contratos que el frontend ya tiene.
 * Se compila con el `tsc` del propio frontend (scripts/check_types.cjs); no se importa desde ninguna parte.
 */
import type { EditorialEvent } from '../../../frontend/src/domain/editorial';
import type { HistoricalEvent, HistoricalPeriod, SourceReference } from '../../../frontend/src/domain/types';
import { toEditorialBeats, type EditorialEventV2, type PeriodV2, type SolidEventV2, type SourceV2 } from './editorial.v2.types';
import { validateEditorialV2 } from './validateEditorialV2';

declare const solid: SolidEventV2;
declare const cond: EditorialEventV2;
declare const period: PeriodV2;
declare const source: SourceV2;

/** Un acontecimiento v2 «sólido» es un EditorialEvent (5D) y un HistoricalEvent (3A). */
export const asEditorialEvent: EditorialEvent = solid;
export const asHistoricalEvent: HistoricalEvent = solid;
/** Un período v2 es un HistoricalPeriod (3A) y una fuente v2 es una SourceReference (3A). */
export const asPeriod: HistoricalPeriod = period;
export const asSource: SourceReference = source;
/** La ranura editorial de 5A recibe piezas EditorialBeat. */
export const beats = toEditorialBeats(period);
export const rules = validateEditorialV2;

// @ts-expect-error — un acontecimiento «condicionada» NO es un EditorialEvent de 5D (los condicionados se retienen).
export const notAssignable: EditorialEvent = cond;

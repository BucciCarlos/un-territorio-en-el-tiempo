/**
 * Contratos del paquete editorial PROVISIONAL (Fase 5D).
 *
 * El contenido viene de la Fase 4C y NO está aprobado históricamente: todo registro lleva
 * `reviewStatus: 'en_revision'` y `validation.status !== 'validated'`. Estos contratos cubren lo que 4C
 * pidió (fechas con facetas, fuentes con localizador, incertidumbre, relato por período, relación con la
 * cartografía) sin modificar `types.ts` de la Fase 3A.
 */
import type { HistoricalEvent, SourceReference, ValidationState } from './types';

/** Una fecha con su faceta (acto, sanción, promulgación, vigencia, implementación…) y su estado de verificación. */
export interface DateFacet {
  /** ISO parcial (AAAA, AAAA-MM o AAAA-MM-DD) o `null` si no se verificó. */
  fecha: string | null;
  tipo: string;
  estado: string;
  fuente?: string;
  nota?: string;
}

/** Fuente con localizador: qué pasaje respalda qué afirmación. */
export interface SourceLink {
  sourceId: string;
  locator: string;
  soporta: string;
}

export interface EventEditorial {
  estado: 'solida';
  motivoEstado: string;
  categoriaHecho: string[];
  explicacionAmpliada: string;
  actores: string[];
  fechas: Record<string, DateFacet>;
  fuentePrincipal: { sourceId: string; locator: string };
  fuentes: SourceLink[];
  fuentesComplementarias?: Array<{ cita: string; soporta: string; lectura: string }>;
  tipoEvidencia: { nivel: string; lectura: string };
  ubicacion: { estado: string; lugarDocumentado?: string; coordenadas: null; requisitoParaUbicar?: string };
  asociacionConCapas: string;
  queNoPermiteConcluir: string;
  revisionHumana: string[];
}

/**
 * Relación entre un acontecimiento y una representación cartográfica.
 * `none`: no hay geometría asociada (el caso de TODOS los acontecimientos hoy).
 * `documented`: existe una geometría autorizada y la relación está respaldada por una fuente.
 */
export type CartographicRelation =
  | { status: 'none'; reason: string }
  | { status: 'documented'; layerId: string; featureIds: string[]; sourceId: string; basis: string };

export interface EditorialEvent extends HistoricalEvent {
  grandPeriodId: string;
  provisional: true;
  reviewStatus: 'en_revision';
  editorial: EventEditorial;
  cartographicRelation: CartographicRelation;
}

/** Gran período narrativo: agrupación para contar, NO afirmación de que haya cartografía de la etapa. */
export interface GrandPeriod {
  id: string;
  order: number;
  title: string;
  shortLabel: string;
  spanLabel: string;
  kind: 'span' | 'present';
  eventIds: string[];
  relato: { texts: string[]; status: 'borrador_en_revision' | 'pendiente'; extractedFrom: string | null };
  cartography: { status: 'sin_cartografia_verificada'; note: string };
  sourceIds: string[];
  /** Qué falta para contar y/o mapear la etapa. */
  pending: string[];
  validation: ValidationState;
}

export interface ExcludedPackage {
  note: string;
  conditioned: Array<{ id: string; title: string; date: string; motivo: string }>;
  excludedCandidates: Array<{ title: string; motivo: string }>;
}

/** Hilo temático preparado SIN hechos: cada paso declara qué fuentes necesita. */
export interface ThreadPackage {
  id: string;
  title: string;
  status: 'pendiente_de_fuentes';
  scope: string;
  fromPackage: { catalogCode: string; note: string };
  planes: Array<{ id: string; title: string; needs: string }>;
  steps: Array<{ id: string; title: string; needs: string }>;
  cartography: { status: string; note: string };
  pending: string[];
  validation: ValidationState;
}

export interface EditorialData {
  events: EditorialEvent[];
  periods: GrandPeriod[];
  sources: SourceReference[];
  excluded: ExcludedPackage;
  threads: ThreadPackage[];
}

export interface EditorialManifestFiles {
  events: string;
  periods: string;
  sources: string;
  excluded: string;
  threads: string;
}

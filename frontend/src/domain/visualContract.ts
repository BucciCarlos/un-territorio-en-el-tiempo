/**
 * Contrato de visualización.
 *
 * Cada categoría histórica tiene una codificación propia que NO depende solo
 * del color (trama, trazo y forma de marcador), para que sea distinguible con
 * daltonismo y en escala de grises. La incertidumbre se codifica aparte, con
 * modificadores que se combinan con la categoría sin reemplazarla.
 */
import type {
  EvidenceLevel,
  HistoricalCategory,
  LayerDataStatus,
  LayerDerivation,
  UncertaintyKind,
  UncertaintyLevel,
  ValidationStatus,
} from './types';

export type PatternId = 'none' | 'hatch-diagonal' | 'dots' | 'cross-hatch' | 'tessera';

export interface CategoryVisual {
  label: string;
  /** Qué responde esta capa, en una frase. */
  question: string;
  /** Token CSS de color (definido en tokens.css, con variante para modo oscuro). */
  colorVar: string;
  pattern: PatternId;
  /** Trazo: sólido, rayas, puntos, raya-punto. */
  strokeDasharray: string;
  strokeWidth: number;
  /** Forma del marcador/leyenda (accesible sin color). */
  glyph: 'square' | 'hatched-square' | 'dotted-circle' | 'dashed-square' | 'diamond' | 'divided-square';
  /** Nombre corto del tipo de certeza que comunica la categoría. */
  natureNote: string;
}

export const CATEGORY_VISUALS: Record<HistoricalCategory, CategoryVisual> = {
  census_division_reconstruction: {
    label: 'División censal reconstruida',
    question: '¿Cómo dividía el censo el espacio, según una reconstrucción posterior?',
    colorVar: 'var(--c-census)',
    pattern: 'tessera',
    strokeDasharray: 'none',
    strokeWidth: 0.9,
    glyph: 'divided-square',
    natureNote:
      'División estadística reconstruida retrospectivamente sobre el mapa actual. No es jurisdicción formal, control efectivo, frontera de época ni territorio indígena.',
  },
  administrative_jurisdiction: {
    label: 'Jurisdicción administrativa',
    question: '¿Qué autoridad tenía la competencia legal sobre este espacio?',
    colorVar: 'var(--c-jurisdiction)',
    pattern: 'none',
    strokeDasharray: 'none',
    strokeWidth: 1.4,
    glyph: 'square',
    natureNote: 'Atribución legal o administrativa; no implica presencia ni control efectivo.',
  },
  territorial_control: {
    label: 'Control territorial',
    question: '¿Quién ejercía control efectivo (político o militar)?',
    colorVar: 'var(--c-control)',
    pattern: 'hatch-diagonal',
    strokeDasharray: 'none',
    strokeWidth: 2,
    glyph: 'hatched-square',
    natureNote: 'Control efectivo documentado; distinto de la jurisdicción nominal.',
  },
  cultural_presence: {
    label: 'Presencia y áreas culturales',
    question: '¿Qué pueblos o culturas están documentados en este espacio?',
    colorVar: 'var(--c-cultural)',
    pattern: 'dots',
    strokeDasharray: '1 4',
    strokeWidth: 2,
    glyph: 'dotted-circle',
    natureNote: 'Presencia o área cultural; sus bordes son difusos y no son fronteras.',
  },
  claimed_or_disputed: {
    label: 'Territorios reclamados o disputados',
    question: '¿Qué espacio reclamaba una parte y otra lo discutía?',
    colorVar: 'var(--c-claimed)',
    pattern: 'cross-hatch',
    strokeDasharray: '8 4 2 4',
    strokeWidth: 1.8,
    glyph: 'dashed-square',
    natureNote: 'Reclamo o disputa: una pretensión, no una situación aceptada por todas las partes.',
  },
  point_event: {
    label: 'Acontecimientos',
    question: '¿Qué ocurrió, cuándo y dónde (con ubicación documentada)?',
    colorVar: 'var(--c-event)',
    pattern: 'none',
    strokeDasharray: 'none',
    strokeWidth: 1.5,
    glyph: 'diamond',
    natureNote: 'Hecho puntual con fecha y lugar respaldados por fuente.',
  },
};

export const UNCERTAINTY_LEVEL_LABEL: Record<UncertaintyLevel, string> = {
  low: 'Certeza alta',
  medium: 'Certeza media',
  high: 'Certeza baja',
  unknown: 'Certeza no evaluada',
};

/** Leyenda para cada tipo de incertidumbre, con su codificación visual. */
export const UNCERTAINTY_VISUALS: Record<
  UncertaintyKind,
  { label: string; description: string; encoding: string; strokeDasharray: string }
> = {
  approximate_boundary: {
    label: 'Límites aproximados',
    description: 'El borde dibujado es una aproximación; no es una línea precisa.',
    encoding: 'Borde con halo difuso',
    strokeDasharray: '10 3',
  },
  imprecise_period: {
    label: 'Período impreciso',
    description: 'La fecha de inicio o fin no está establecida con exactitud.',
    encoding: 'Etiqueta «aprox.» y tramo difuso en la línea temporal',
    strokeDasharray: '2 2',
  },
  conflicting_sources: {
    label: 'Fuentes contradictorias',
    description: 'Las fuentes consultadas no coinciden; se listan ambas versiones.',
    encoding: 'Marca «≠» y lista de fuentes en conflicto',
    strokeDasharray: '6 2 1 2',
  },
  retrospective_reconstruction: {
    label: 'Reconstrucción retrospectiva',
    description:
      'El dato fue reconstruido hacia atrás sobre el mapa actual; no es un mapa de época.',
    encoding: 'Rótulo «reconstrucción» sobre la capa',
    strokeDasharray: '4 2',
  },
  nominal_not_effective: {
    label: 'Jurisdicción nominal',
    description: 'Atribución legal sin control efectivo documentado.',
    encoding: 'Trama más tenue y rótulo «nominal»',
    strokeDasharray: '3 3',
  },
};

export const EVIDENCE_META: Record<
  EvidenceLevel,
  { code: string; label: string; description: string; publishable: boolean }
> = {
  primary_document: {
    code: 'A',
    label: 'Documento primario',
    description: 'Texto de la norma o documento, leído en la fuente.',
    publishable: true,
  },
  academic: {
    code: 'B',
    label: 'Bibliografía académica',
    description: 'Bibliografía académica leída o confirmada.',
    publishable: true,
  },
  secondary: {
    code: 'C',
    label: 'Fuente secundaria',
    description: 'Orienta, pero no basta para publicar un dato como validado.',
    publishable: false,
  },
  institutional: {
    code: 'D',
    label: 'Relato institucional',
    description: 'Dicho por un organismo; requiere contraste con otra fuente.',
    publishable: false,
  },
  unverified: {
    code: '–',
    label: 'Sin verificar',
    description: 'Sin verificación o informe interno de trabajo.',
    publishable: false,
  },
};

export const VALIDATION_LABEL: Record<ValidationStatus, string> = {
  pending: 'Pendiente de validación',
  in_review: 'En revisión',
  not_applicable: 'No aplicable: sin datos incorporados',
  validated: 'Validado',
};

export const DATA_STATUS_LABEL: Record<LayerDataStatus, string> = {
  no_data: 'Sin datos incorporados',
  pending_validation: 'Cartografía pendiente de validación',
  validated: 'Datos validados',
  blocked_license: 'Bloqueada por licencia',
};

export const DERIVATION_LABEL: Record<LayerDerivation, string> = {
  period_map: 'Digitalizada de un mapa de época',
  retrospective_reconstruction: 'Reconstrucción retrospectiva',
  derived_from_text: 'Derivada de una norma',
  contemporary_reference: 'Referencia geográfica contemporánea',
  none: 'Sin geometría',
};

export const EVENT_NATURE_LABEL = {
  legal_act: 'Acto jurídico',
  treaty: 'Tratado',
  foundation: 'Fundación',
  military: 'Hecho militar',
  political: 'Hecho político',
  other: 'Otro',
} as const;

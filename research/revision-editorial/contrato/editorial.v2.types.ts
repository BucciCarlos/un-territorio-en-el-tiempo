/**
 * PROPUESTA de contrato editorial v2 (Fase 5C). NO forma parte del frontend ni se importa desde él.
 *
 * Es un DELTA sobre los contratos que el frontend ya tiene:
 *   · `frontend/src/domain/types.ts`      (Fase 3A: HistoricalEvent, HistoricalPeriod, SourceReference…)
 *   · `frontend/src/domain/editorial.ts`  (Fase 5D: EditorialEvent, EventEditorial, DateFacet, SourceLink, GrandPeriod…)
 *   · `frontend/src/narrative/editorial.ts` (Fase 5A: EditorialBeat)
 * y conserva los nombres de campo del paquete de la Fase 4C (en español), que es lo que lee
 * `frontend/scripts/build-editorial.mjs`.
 *
 * Principio: TODO es aditivo y opcional salvo lo que el propio v2 exige a los registros nuevos. Un evento v2 con
 * `estado: 'solida'` sigue siendo asignable a `EditorialEvent` (5D) y a `HistoricalEvent` (3A); se comprueba con `tsc`
 * (scripts/check_types.cjs). Nada de lo declarado aquí marca contenido como «validado»: la corroboración no es validación.
 */
import type {
  DateFacet as DateFacet5D,
  EditorialEvent,
  EventEditorial as EventEditorial5D,
  SourceLink as SourceLink5D,
} from '../../../frontend/src/domain/editorial';
import type { HistoricalPeriod, LicenseInfo, SourceReference, TextStatus } from '../../../frontend/src/domain/types';
import type { EditorialBeat } from '../../../frontend/src/narrative/editorial';

/* ───────────────────────── Fechas: facetas, hitos, alternativas, intervalos ───────────────────────── */

/**
 *  verificada_primaria        el documento original o su facsímil/edición, leído
 *  verificada_transcripcion   transcripción o copia del original (Wikisource, educ.ar, biblioteca): falta cotejar
 *  verificada_academica       lo afirma un trabajo académico leído
 *  verificada_institucional   lo afirma un organismo oficial como metadato (Infoleg, HCDN, legislatura)
 *  solo_secundaria            solo prensa, divulgación o resultados de búsqueda
 *  discrepancia_entre_fuentes las fuentes leídas discrepan (ver `alternativas`)
 *  no_encontrada              se buscó y no se encontró en lo leído (NO significa que no exista)
 *  no_aplica                  la faceta no corresponde a este hecho
 */
export type EstadoFecha =
  | 'verificada_primaria'
  | 'verificada_transcripcion'
  | 'verificada_academica'
  | 'verificada_institucional'
  | 'solo_secundaria'
  | 'discrepancia_entre_fuentes'
  | 'no_encontrada'
  | 'no_aplica';

export const ESTADOS_FECHA_V2: readonly EstadoFecha[] = [
  'verificada_primaria',
  'verificada_transcripcion',
  'verificada_academica',
  'verificada_institucional',
  'solo_secundaria',
  'discrepancia_entre_fuentes',
  'no_encontrada',
  'no_aplica',
];

export interface AlternativaFecha {
  /** ISO parcial (AAAA, AAAA-MM, AAAA-MM-DD) o intervalo AAAA/AAAA. */
  fecha: string;
  fuente: string;
  /** Qué línea o pasaje de la fuente da esta fecha. */
  base: string;
}

/** Cambio C-01. Extiende `DateFacet` (5D) sin quitar nada: `fecha` admite además el intervalo `AAAA/AAAA`. */
export interface DateFacetV2 extends Omit<DateFacet5D, 'estado'> {
  estado: EstadoFecha;
  /** Hito dentro de la faceta (p. ej. «elección de convencionales»). */
  hito?: string;
  /** Obligatorio si `estado` es `discrepancia_entre_fuentes`: al menos dos. */
  alternativas?: AlternativaFecha[];
  /** Solo en `intervalo`: `divergentes` = los autores no coinciden en un extremo. */
  extremos?: 'documentados' | 'convencion_bibliografica' | 'divergentes';
}

/** Cambio C-02: la faceta repetida (varias implementaciones) no cabe en un `Record`; va en `hitos`. */
export type HitoFecha = DateFacetV2 & { faceta: 'acto' | 'promulgacion' | 'publicacion' | 'vigencia' | 'implementacion' };

/* ───────────────────────── Fuentes: lectura y rol ───────────────────────── */

/**
 *  texto_completo        texto completo, extraído localmente
 *  parcial               pasajes concretos de una copia local
 *  resumen               solo el resumen o los metadatos
 *  resumen_herramienta   lo devolvió una herramienta de lectura que resume (no es texto literal)
 *  solo_cita             solo se conoce por una cita de otra obra, una reseña o un buscador
 */
export type Lectura = 'texto_completo' | 'parcial' | 'resumen' | 'resumen_herramienta' | 'solo_cita';
export const LECTURAS_V2: readonly Lectura[] = ['texto_completo', 'parcial', 'resumen', 'resumen_herramienta', 'solo_cita'];
/** Orden de profundidad: una afirmación no puede apoyarse en más lectura de la que la fuente declara. */
export const RANGO_LECTURA: Record<Lectura, number> = { solo_cita: 0, resumen_herramienta: 1, resumen: 2, parcial: 3, texto_completo: 4 };

export type RolFuente =
  | 'texto_primario'
  | 'apoyo_academico'
  | 'metadato_institucional'
  | 'contexto'
  | 'contraste'
  | 'autoria_indigena'
  | 'autoria_indigena_mediada';

/** Cambio C-03. Extiende `SourceLink` (5D: sourceId, locator, soporta). */
export interface SourceLinkV2 extends SourceLink5D {
  lectura: Lectura;
  rol: RolFuente;
}

export type AutoriaFuente = 'estado' | 'academica' | 'institucional' | 'autoria_indigena' | 'autoria_indigena_mediada' | 'mixta';

/** Cambio C-05. Formaliza el bloque `editorial` de `sources.review.json` (4C: cita, lectura, lecturaDetalle). */
export interface SourceEditorialV2 {
  cita: string;
  lectura: Lectura;
  lecturaDetalle: string;
  autoria: AutoriaFuente;
  /** Grupo de investigación o línea de trabajo: dos fuentes del mismo grupo NO cuentan como independientes. */
  grupoIndependencia: string;
  /** Licencia de la OBRA citada (distinta de la licencia con que el atlas la usa). */
  licenciaObra: LicenseInfo;
  usoEnAtlas: 'solo_cita' | 'texto_reproducido' | 'datos_reutilizados';
  canalDeAcceso: 'texto_local' | 'html_local' | 'resumen_herramienta' | 'solo_registro';
  /** Solo en el inventario `fuentes-complementarias.json`. */
  usadaEnEjemplos?: boolean;
}
export type SourceV2 = SourceReference & { editorial?: SourceEditorialV2 };

/* ───────────────────────── Corroboración, incidencias, sensibilidad, lugares ───────────────────────── */

/** NO es validación: `validation.status` sigue siendo `pending` hasta la revisión humana. */
export interface Corroboracion {
  grado: 'corroborado' | 'condicionado';
  base: string;
  /** Obligatorio (no vacío) si `grado` es `condicionado`. */
  reservas: string[];
}

export type TipoIncidencia =
  | 'discrepancia_de_fechas'
  | 'variante_de_texto'
  | 'denominacion'
  | 'alcance'
  | 'falta_de_fuente'
  | 'licencia'
  | 'sensibilidad';
/**
 *  aparente_resuelta  contradicción aparente, explicada por las fuentes leídas
 *  real               las fuentes leídas discrepan y no se puede decidir con ellas
 *  abierta            no se pudo comprobar (falta una fuente)
 */
export type EstadoIncidencia = 'aparente_resuelta' | 'real' | 'abierta';

/** Cambio C-09. */
export interface Incidencia {
  id: string;
  tipo: TipoIncidencia;
  estado: EstadoIncidencia;
  resumen: string;
  fuentes: string[];
  /** Si es `true` y la incidencia no está `aparente_resuelta`, el hecho no puede estar `corroborado`. */
  bloqueaCorroboracion: boolean;
  /** Identificador en `decisiones-pendientes.md` (D-NN). */
  decision?: string;
}

export type EstadoConsulta = 'no_iniciada' | 'planificada' | 'en_curso' | 'realizada';
/** Cambio C-10. La consulta nunca se da por realizada por defecto: exige registro. */
export interface Sensibilidad {
  contenidoIndigena: boolean;
  consulta: { estado: EstadoConsulta; registro?: { quien: string; cuando: string; referencia: string } };
  notasTerminologia: string[];
}

/** Cambio C-04. No toca `HistoricalEvent.location` (3A): vive en `editorial.ubicacion`. */
export interface LugarNombrado {
  nombre: string;
  funcion: 'firma' | 'sesion' | 'sitio_del_hecho' | 'region' | 'caso_de_estudio';
  /** Siempre `true`: el lugar lo nombra una fuente pero no tiene coordenadas documentadas. */
  coordenadasPendientes: true;
  requisitoParaUbicar: string;
}
export interface UbicacionV2 {
  estado: string;
  lugarDocumentado?: string;
  coordenadas: null;
  requisitoParaUbicar?: string;
  lugares?: LugarNombrado[];
}

/** Cambio C-06: detalles de incertidumbre que el vocabulario de 3A (`UncertaintyKind`) no puede expresar. */
export interface DetalleIncertidumbre {
  tipo: 'lectura_limitada' | 'discrepancia_de_fechas' | 'fuente_indirecta';
  nota: string;
}

/* ───────────────────────── Acontecimiento ───────────────────────── */

export type EventEditorialV2 = Omit<EventEditorial5D, 'estado' | 'fechas' | 'fuentes' | 'ubicacion'> & {
  /** Cambio C-09: 5D solo conoce `solida`; los condicionados se retienen (ver `ExcludedPackage`). */
  estado: 'solida' | 'condicionada';
  fechas: Record<string, DateFacetV2>;
  hitos?: HitoFecha[];
  fuentes: SourceLinkV2[];
  ubicacion: UbicacionV2;
  corroboracion: Corroboracion;
  incidencias: Incidencia[];
  sensibilidad: Sensibilidad;
  detalleIncertidumbre: DetalleIncertidumbre[];
};

export type EditorialEventV2 = Omit<EditorialEvent, 'editorial'> & { editorial: EventEditorialV2 };

/** Un acontecimiento v2 «sólido» sigue siendo un `EditorialEvent` de 5D (prueba de compatibilidad de tipos). */
export type SolidEventV2 = Omit<EditorialEventV2, 'editorial'> & { editorial: Omit<EventEditorialV2, 'estado'> & { estado: 'solida' } };

/* ───────────────────────── Período: narrativa en tres secciones ───────────────────────── */

export interface SeccionNarrativa {
  parrafos: string[];
  fuentes: SourceLinkV2[];
  estado: TextStatus;
}
export interface NarrativaV2 {
  /** `null` solo cuando no se redactó (p. ej. cortes 1970-2010). */
  contexto: SeccionNarrativa | null;
  /** Qué muestra realmente la fuente cartográfica (o por qué no hay capa publicable). */
  queMuestraLaFuente: SeccionNarrativa;
  queNoPermiteConcluir: SeccionNarrativa;
}
/** Cambio C-07. `narrative` (strings) se conserva porque `build-editorial.mjs` lo lee; `narrativa` es la versión estructurada. */
export type PeriodV2 = HistoricalPeriod & {
  narrative: { contexto: string | null; queMuestraLaFuente: string; queNoPermiteConcluir: string };
  narrativa: NarrativaV2;
  eventIds: string[];
};

/* ───────────────────────── Puente con la ranura editorial de la Fase 5A ───────────────────────── */

export const ENCABEZADOS_BEAT = {
  contexto: 'Contexto',
  mapa: 'Qué muestra la fuente cartográfica',
  limites: 'Qué no permite concluir',
} as const;

/**
 * Convierte la narrativa de un período en piezas `EditorialBeat` (5A). No inventa nada: cada pieza hereda la validación
 * del período (nunca «validated» por sí misma) y solo cita las fuentes de sus propias `fuentes`.
 */
export function toEditorialBeats(period: PeriodV2): EditorialBeat[] {
  const n = period.narrativa;
  const mk = (sufijo: 'contexto' | 'mapa' | 'limites', heading: string, s: SeccionNarrativa | null): EditorialBeat[] =>
    s && s.parrafos.length > 0
      ? [
          {
            id: `${period.id}:${sufijo}`,
            periodId: period.id,
            heading,
            paragraphs: s.parrafos,
            sourceIds: [...new Set(s.fuentes.map((l) => l.sourceId))],
            validation: period.validation,
          },
        ]
      : [];
  return [
    ...mk('contexto', ENCABEZADOS_BEAT.contexto, n.contexto),
    ...mk('mapa', ENCABEZADOS_BEAT.mapa, n.queMuestraLaFuente),
    ...mk('limites', ENCABEZADOS_BEAT.limites, n.queNoPermiteConcluir),
  ];
}

export type Certeza = 'alta' | 'media' | 'baja' | 'sin_dato';
/** 'YYYY-MM-DD', año 0001–9999. Las fechas anteriores al año 1 no se resuelven (ver §3.5). */
export type Iso = string;
/** Cotas inclusivas de una fecha. null = SIN COTA CONOCIDA (desconocido), jamás «ilimitado». */
export interface Cotas { lo: Iso | null; hi: Iso | null }

// ── fechas del catálogo (E1) ─────────────────────────────────────────────
export type FechaCat =
  | { tipo: 'dia'; valor: Iso; certeza: Certeza; candidatas?: Iso[]; nota?: string }
  | { tipo: 'mes'; valor: string /* YYYY-MM */; certeza: Certeza; candidatas?: Iso[]; nota?: string }
  | { tipo: 'anio'; valor: string /* YYYY */; certeza: Certeza; candidatas?: Iso[]; nota?: string }
  | { tipo: 'intervalo'; desde: Iso; hasta: Iso; certeza: Certeza; candidatas?: Iso[]; nota?: string }
  | { tipo: 'anterior_a'; valor: Iso; certeza: Certeza; nota?: string }
  | { tipo: 'posterior_a'; valor: Iso; certeza: Certeza; nota?: string }
  | { tipo: 'sin_dato'; certeza: Certeza; nota?: string };

// ── documento del catálogo (E1: public/data/estados/estados.json), solo lo que lee el resolutor ──
export type VigenciaRef = { cambio: string } | { abierto: 'anterior_al_alcance' | 'vigente_al_cierre_del_alcance' };
export interface EstadoCat {
  id: string; entidad: string; nombre: string; condicion: string; etiquetaCondicion: string;
  organizacion?: { estado: 'organizada' | 'creada_por_ley' | 'transitoria' | 'sin_dato'; certeza: Certeza; nota?: string };
  dentroDe?: string;
  vigencia: { desde: VigenciaRef; hasta: VigenciaRef; tramoCierto: { desde: Iso | null; hasta: Iso | null; abiertoDesde: boolean; abiertoHasta: boolean } };
  certeza: { existencia: Certeza; condicion: Certeza; limites: Certeza };
  fuentes: Array<{ ref: string; relacion: string; localizador?: string; para?: string[] }>;
  sinFundamento?: { tipo: 'reclamo' | 'inferencia'; motivo: string };
  geometria: GeometriaCat[]; geometriaDisponible: boolean;
  control: { estado: 'no_evaluado' } | ControlCat[];
  limitaciones: string[];
  derechos: { publicable: false; bloqueos: string[] };
}
export interface GeometriaCat {
  portador: string; grupo: string; regla: string; uso: 'observacion';
  observadaEn: { desde: Iso; hasta: Iso };
  usoComoReferencia: { condicionada: true; ventana: { desde: Iso | null; hasta: Iso | null; abiertoDesde: boolean; abiertoHasta: boolean }; requiere: string };
  naturaleza: 'retrospectiva_censal'; fronteraAcreditada: false; certezaLimites: Certeza; limitaciones: string[];
}
export interface ControlCat {
  agente: string; tipo: string; ambito: string; certeza: Certeza;
  desde: FechaCat | 'inicio_estado'; hasta: FechaCat | 'fin_estado';
  fuentes: Array<{ evento?: string; ref?: string }>;
}
export interface CambioCat {
  id: string; titulo: string; tipo: Array<'creacion' | 'extincion' | 'estatus' | 'extension' | 'nominal'>;
  fecha: FechaCat; legal?: { sancion?: Iso; promulgacion?: Iso; publicacion?: Iso };
  fuentes: Array<{ ref: string; relacion: string; localizador?: string }>; afecta: string[];
  geometria: { efecto: 'ninguno_declarado' | 'extension_declarada' | 'no_evaluado'; continuidad: Array<{ entidad: string; valor: 'declarada_por_norma' | 'no_acreditada' | 'ninguna'; localizador?: string }> };
  conflicto?: string; restricciones?: string[]; sinNorma?: { motivo: string }; nota?: string;
}
export interface ConflictoCat { id: string; tema: 'fecha' | 'extension' | 'nombre' | 'norma' | 'estatus'; titulo: string; versiones: Array<{ valor: string; fuente: string; nivel: string }>; resolucion: 'abierta' | 'adoptada_provisional' | 'resuelta'; justificacion?: string; nota?: string; alcanceCatalogo?: 'fuera_de_E1'; afecta: { cambios: string[]; estados: string[] } }
export interface PortadorCat { tipo: 'atribucion_censal'; corte: number; archivo: string; fechaCorte: { desde: Iso; hasta: Iso; fechaVerificada: boolean }; naturaleza: 'retrospectiva_censal'; fronterasHistoricasAcreditadas: false; controlEfectivo: false; derechos: { publicable: false; bloqueos: string[] } }
export interface NormaPublica { titulo: string; tipo: string; fecha: string; url_oficial: string | null; textoOficialLeido: boolean; fichaOficialLeida: boolean; fechaDetalle?: string; nota?: string }
export interface EstadosDoc {
  schemaVersion: 1; role: 'historical_states_catalog'; warning: string;
  alcance: { desde: Iso; hasta: Iso; nota?: string };
  vocabulario: { condiciones: Record<string, { etiqueta: string; tiposEntidad: string[]; categoriaB1: string | null; plano?: Plano; noAntes?: Iso }> };
  entidades: Record<string, { tipo: string; nombre: string; nota?: string }>;
  cambios: CambioCat[]; estados: EstadoCat[]; conflictos: ConflictoCat[];
  portadores: Record<string, PortadorCat>; limitaciones: Record<string, string>; normas: Record<string, NormaPublica>;
}

// ── datos de tiempo de las entradas (E3: public/data/estados/tiempos.json) ──────────────────────
export type CriterioFecha =
  | 'dia_del_acontecimiento'   // el acontecimiento tiene un día documentado
  | 'fecha_de_norma'           // la fecha de la norma que cuenta la entrada (con `fuente` = ref de la norma)
  | 'corte_censal'             // fecha(s) del censo (derivada de la tabla de atribuciones)
  | 'inicio_de_la_escena' | 'fin_de_la_escena' | 'inicio_del_acontecimiento'
  | 'lectura_representativa';  // juicio editorial explícito: exige `justificacion` y queda en la lista que el autor revisa
export interface FechaEstado {
  tipo: 'dia' | 'mes' | 'anio' | 'intervalo'; valor?: string; desde?: Iso; hasta?: Iso; certeza: Certeza;
  /** 'incertidumbre': el intervalo expresa que NO se sabe qué día es (no una ventana narrativa). Obligatorio si es intervalo. */
  semantica?: 'incertidumbre';
}
export interface MarcadorCronologia { etiqueta: string /* '2025', '1776–1784' */; anio: number; reconoceEventosPosteriores?: { motivo: string } }
export type MotivoSinEstado = 'prehispanico_sin_politica' | 'epilogo_editorial' | 'capa_cultural' | 'escena_documental_sin_efecto_territorial';
export type TiempoDeEntrada =
  | {
      modo: 'estado'; tipo: 'escena' | 'acontecimiento' | 'censo'; hilo: 'principal' | 'malvinas';
      fechaDeEstado: FechaEstado; criterio: CriterioFecha; fuente?: string; justificacion?: string;
      /** Metadatos documentales H1-FIX; la consulta usa solo fechaDeEstado. */
      incertidumbre?: { causa: 'conflicto_documental' | 'transcripcion_discrepante' | 'fecha_no_verificada' | 'operativo_censal' };
      duracion?: { desde: Iso; hasta: Iso };
      fechaNarrativa: { display: string; precision: string };
      geometria: 'permitida' | 'suprimida'; motivoSuprimida?: string;
      marcador?: MarcadorCronologia; nota?: string;
    }
  | {
      modo: 'sin_estado'; tipo: 'escena' | 'acontecimiento' | 'epilogo' | 'cultural'; hilo: 'principal' | 'malvinas' | 'cultural';
      motivo: MotivoSinEstado; fechaNarrativa?: { display: string; precision: string };
      marcador?: MarcadorCronologia; nota?: string;
    };
export interface TiemposDoc {
  schemaVersion: 1; role: 'state_dates';
  /** Claves = ids de TimelineEntry: 'scene:s14', 'event:6E:g0402', 'census:corte-1895', 'epilogo:malvinas-2026', 'cultural:…'. */
  entradas: Record<string, TiempoDeEntrada>;
  counts: Record<string, number>;
}

// ── consulta y resultado (E2) ───────────────────────────────────────────────────────────────
export type Plano = 'jurisdiccion_nominal' | 'nacional_sin_organizacion' | 'reclamacion' | 'organizacion_interna' | 'sin_atribucion';
export interface FechaConsulta { desde: Iso; hasta: Iso; etiqueta: string }   // desde === hasta ⇒ un día; si no, es INCERTIDUMBRE de la fecha
export interface ConsultaEstado {
  entradaId: string; tipo: 'escena' | 'acontecimiento' | 'censo' | 'epilogo' | 'cultural'; hilo: 'principal' | 'malvinas' | 'cultural';
  /** null ⇒ resultado `sin_fecha`. */
  fecha: FechaConsulta | null;
  modo: 'estado' | 'sin_estado';
  geometria: 'permitida' | 'suprimida';
  compilacion: 'revision' | 'publica';
  opciones?: { proxyParcial?: false };   // `true` NO se admite: el resolutor lanza ProxyParcialNoHabilitado
}
export type CatalogoEstado = 'dentro_del_alcance' | 'antes_del_alcance' | 'despues_del_alcance' | 'sin_fecha' | 'sin_estado_por_entrada';
export type MotivoSinDibujo =
  | 'entrada_editorial' | 'suprimida_por_la_entrada' | 'consulta_sin_fecha' | 'consulta_fuera_del_alcance'
  | 'estado_posible_no_cierto' | 'sin_portador_para_el_estado' | 'compilacion_publica_sin_aprobacion';
export interface Aviso { codigo: AvisoCodigo; nivel: 'info' | 'atencion' | 'impide_dibujo'; texto: string; afecta?: string[] }
export type AvisoCodigo =
  | 'conflicto_de_fecha_abierto' | 'transicion_incierta' | 'geometria_retrospectiva' | 'control_distinto_de_condicion'
  | 'ambito_parcial_del_control' | 'estado_sin_tramo_cierto' | 'fuera_del_alcance_del_catalogo' | 'entrada_editorial'
  | 'retencion_editorial' | 'organizacion_por_ley_sin_instalacion' | 'consulta_con_incertidumbre';
export interface FuenteEnFecha { ref: string; titulo: string; url: string | null; relacion: string; localizador?: string; lecturaOficial: 'texto' | 'ficha' | 'ninguna'; restringida: boolean; motivoRestriccion?: 'retencion-editorial' }
export interface ControlEnFecha { agente: string; tipo: string; ambito: string; vigencia: 'cierta' | 'posible'; certeza: Certeza; desde: FechaCat | 'inicio_estado'; hasta: FechaCat | 'fin_estado'; fuentes: Array<{ evento?: string; ref?: string }> }
export interface EstadoEnFecha {
  estadoId: string; nombre: string; condicion: string; etiquetaCondicion: string; plano: Plano;
  vigencia: 'cierta' | 'posible'; motivoPosible?: 'transicion_dentro_de_la_consulta' | 'sin_tramo_cierto';
  certeza: { existencia: Certeza; condicion: Certeza; limites: Certeza };
  organizacion?: EstadoCat['organizacion']; dentroDe?: string;
  fuentes: FuenteEnFecha[]; limitaciones: Array<{ id: string; texto: string }>;
  /** Cambios que abren o cierran el estado, con su fecha tal como consta (intervalo y candidatas incluidas). */
  cambios: { desde?: CambioResumen; hasta?: CambioResumen }; conflictos: string[];
  geometriaDisponible: boolean;
}
export interface CambioResumen { id: string; titulo: string; fecha: FechaCat; conflicto?: string; restringido: boolean }
export interface EntidadEnFecha {
  entidad: string; nombre: string; tipo: string;
  vigencia: 'cierta' | 'posible';             // 'cierta' ⇔ exactamente un estado cierto
  estados: EstadoEnFecha[];                    // >1 solo si 'posible'
  planos: { jurisdiccionNominal: EstadoEnFecha | null; nacionalSinOrganizacion: boolean; reclamacion: boolean; controlEfectivo: ControlEnFecha[] | 'no_evaluado' };
  dibujo: { dibujar: boolean; grupo?: string; motivoSinDibujo?: MotivoSinDibujo | 'estado_sin_geometria_en_el_portador' };
}
export interface PortadorElegido { id: string; archivo: string; corte: number; fechaCorte: { desde: Iso; hasta: Iso; fechaVerificada: boolean }; uso: 'observacion_exacta' | 'referencia_condicionada'; naturaleza: 'retrospectiva_censal'; fronteraAcreditada: false }
export interface GrupoDibujable { grupo: string; entidad: string; estadoId: string; regla: string; certezaLimites: Certeza; limitaciones: string[]; control?: ControlEnFecha[] }
export interface Impedimento { entidad: string; motivo: 'estado_posible_no_cierto' | 'estado_sin_geometria_en_el_portador' | 'grupo_de_otro_estado'; estados: string[] }
export interface DecisionMarco {
  politica: 'marco_completo';
  aplicable: boolean;
  portador: PortadorElegido | null;
  grupos: GrupoDibujable[];                        // [] si !aplicable
  motivoSinDibujo: MotivoSinDibujo | null;         // null ⇔ aplicable
  impedimentos: Impedimento[];                     // vacío si aplicable
  candidatos: Array<{ portador: string; aplicable: boolean; impedimentos: Impedimento[]; distanciaDias: number }>;
}
export interface ResultadoEstado {
  version: 1;
  consulta: ConsultaEstado;
  catalogo: CatalogoEstado;
  alcance: { desde: Iso; hasta: Iso };
  entidades: EntidadEnFecha[];                     // orden estable: tipo, nombre
  marco: DecisionMarco;
  avisos: Aviso[];
  /** Textos obligatorios ya redactados: E4 los muestra, no los compone. */
  leyenda: { advertencia: string; estadoAl: string | null; geometria: string | null };
  derechos: { publicable: false; bloqueos: string[]; restricciones: string[] };
}

// ── API pública de E2 ────────────────────────────────────────────────────────────────────────
export interface CatalogoIndexado { readonly doc: EstadosDoc; /* índices precalculados; opaco para E3/E4 */ }
export declare function indexarCatalogo(doc: EstadosDoc): CatalogoIndexado;   // lanza Error con mensaje claro si la forma no es la esperada
export declare function resolverEstado(cat: CatalogoIndexado, consulta: ConsultaEstado): ResultadoEstado;
export declare function consultaDeEntrada(entradaId: string, tiempos: TiemposDoc, opciones: { compilacion: 'revision' | 'publica'; entradaPadre?: string }): ConsultaEstado;
export declare function fechaCatACotas(f: FechaCat): Cotas;
export declare function fechaEstadoAConsulta(f: FechaEstado): FechaConsulta;
export declare function temporalDateACotas(d: import('../model').TemporalDate): Cotas | null;   // null ⇒ fecha desconocida o anterior al año 1
export declare function cotasATemporalDate(c: Cotas, etiqueta: string): import('../model').TemporalDate;  // semiabierta ⇒ unknownDate(etiqueta)
export class ProxyParcialNoHabilitado extends Error {}

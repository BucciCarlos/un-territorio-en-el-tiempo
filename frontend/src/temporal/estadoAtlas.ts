/**
 * R2-C / E4-A · adaptador de consumo del motor temporal (E1 + E2 + E3).
 *
 * Una selección histórica (escena, acontecimiento, corte censal, hito cultural o epílogo) se resuelve con UNA sola consulta:
 *   id de la entrada → `consultaDeEntrada` (fecha ESTRUCTURADA de E3) → `resolverEstado` (catálogo E1).
 * Nunca se interpretan `dateLine` ni `date.display`, y el resultado es una función pura de (selección, catálogo, tiempos): no depende de la
 * escena visitada antes ni guarda memoria entre consultas.
 *
 * Este módulo no hace E/S ni usa React. No modifica `src/temporal/estados/` (propiedad del resolutor E2): solo importa su API pública.
 */
import {
  consultaDeEntrada, indexarCatalogo, resolverEstado,
  type Aviso, type CatalogoIndexado, type ConsultaEstado, type ControlEnFecha, type EntidadEnFecha, type EstadoEnFecha, type EstadosDoc,
  type FuenteEnFecha, type MotivoParcial, type PortadorElegido, type ResultadoEstado, type TiemposDoc, type TramoAplicable,
} from './estados';
import type { TimelineEntry } from './model';
import type { ConsultaTemporal } from './consulta';

/** E19 · política de resolución: `marco_completo` (legado H0, reproducido sin cambios) o el contrato parcial versionado. */
export type PoliticaEstado = 'marco_completo' | 'parcial-v1';
/** Representación de cada entidad bajo el contrato parcial: atribución sustentada o, si no, motivo explícito (la capa de sedes decide su sustituto). */
export interface EntidadParcialVista { entidad: string; nombre: string; representacion: 'atribucion' | 'sin_atribucion_dibujada'; grupo?: string; uso?: 'observacion' | 'referencia_condicionada'; motivo?: MotivoParcial; texto: string | null; tramos: TramoAplicable[] }
export interface VistaParcial {
  contrato: 'parcial-v1';
  /** Grupos del portador que se pueden dibujar (rellenos) y regla para sus líneas compartidas. */
  grupos: string[];
  /** Grupos del portador enlazados a algún estado del catálogo (los demás solo se dibujan en la observación exacta). */
  gruposConocidos: string[];
  arcos: 'solo_entre_grupos_dibujados';
  entidades: EntidadParcialVista[];
  /** Resumen para la leyenda: «se dibujan N de M jurisdicciones…» (null si se dibujan todas o ninguna). */
  resumen: string | null;
}
const MOTIVO_TEXTO: Record<MotivoParcial, string> = {
  estado_posible_no_cierto: 'situación jurídica en transición o discutida en la fecha',
  estado_sin_geometria: 'sin reconstrucción cartográfica para su condición en la fecha',
  aplicabilidad_no_cubre_la_consulta: 'ninguna reconstrucción es aplicable a esta fecha (un cambio documentado propio o vecino la acota)',
  aplicable_en_otro_portador: 'solo sería aplicable con otro corte: no se mezclan reconstrucciones de fechas distintas',
  suprimida_por_la_entrada: 'esta entrada no dibuja geometría administrativa',
  consulta_fuera_del_alcance: 'fuera del período documentado (1862–1994)',
  consulta_sin_fecha: 'sin fecha consultable',
  entrada_editorial: 'entrada editorial',
  compilacion_publica_sin_aprobacion: 'no forma parte de esta edición',
};

export type Compilacion = 'revision' | 'publica';
export type Situacion = 'con_estado' | 'sin_estado' | 'fuera_del_alcance' | 'sin_fecha';
/** Qué es lo que se dibuja (o no) para la fecha consultada. */
export type NaturalezaDibujo = 'observacion_censal' | 'referencia_censal_condicionada' | 'sin_geometria';

export interface FechaVista { desde: string; hasta: string; texto: string; /** Misma fecha en menos palabras, para el HUD y la leyenda en pantallas angostas. */ corto: string; incierta: boolean }
export interface EntidadVista {
  entidad: string; nombre: string; vigencia: 'cierta' | 'posible'; dibuja: boolean;
  estados: Array<{ id: string; condicion: string; etiqueta: string; plano: EstadoEnFecha['plano']; vigencia: 'cierta' | 'posible'; motivoPosible?: string; certeza: EstadoEnFecha['certeza'] }>;
}
export interface FuenteVista { ref: string; titulo: string; url: string | null; lecturaOficial: FuenteEnFecha['lecturaOficial'] }
export interface ControlVista { entidad: string; nombre: string; control: ControlEnFecha }

/** Todo lo que el atlas necesita saber de una consulta, sin identificadores internos de fase ni estados de aprobación. */
export interface VistaEstado {
  entradaId: string;
  situacion: Situacion;
  /** Fecha del estado consultado (null si la entrada no consulta un estado). */
  fecha: FechaVista | null;
  naturaleza: NaturalezaDibujo;
  portador: PortadorElegido | null;
  /** Texto para el visitante cuando NO se dibuja una geometría aplicable (null si se dibuja o si la entrada es editorial). */
  sinDibujo: string | null;
  /** Textos obligatorios ya redactados por E2. */
  leyenda: ResultadoEstado['leyenda'];
  avisos: Aviso[];
  entidades: EntidadVista[];
  porPlano: Record<'jurisdiccion_nominal' | 'nacional_sin_organizacion' | 'reclamacion', EntidadVista[]>;
  control: ControlVista[];
  fuentes: FuenteVista[];
  resultado: ResultadoEstado;
  /** E19 · solo con la política `parcial-v1`: en ese caso `portador`, `naturaleza` y `sinDibujo` derivan de ella. */
  parcial: VistaParcial | null;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dia = (iso: string) => `${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}`;
const finDeMes = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

const rangoCorto = (desde: string, hasta: string) => {
  const [d1, d2] = [Number(desde.slice(8, 10)), Number(hasta.slice(8, 10))];
  if (desde.slice(0, 7) === hasta.slice(0, 7)) return `del ${d1} al ${d2} de ${MESES[Number(desde.slice(5, 7)) - 1]} de ${desde.slice(0, 4)}`;
  return desde.slice(0, 4) === hasta.slice(0, 4) ? `del ${d1} de ${MESES[Number(desde.slice(5, 7)) - 1]} al ${dia(hasta)}` : `del ${dia(desde)} al ${dia(hasta)}`;
};
/** Fecha en español para el visitante. Un intervalo se presenta como INCERTIDUMBRE sobre la fecha (así lo define E3), nunca como una duración. */
export function fechaLegible(desde: string, hasta: string): FechaVista {
  if (desde === hasta) return { desde, hasta, texto: dia(desde), corto: dia(desde), incierta: false };
  const y1 = Number(desde.slice(0, 4)), y2 = Number(hasta.slice(0, 4));
  if (y1 === y2 && desde.endsWith('-01-01') && hasta.endsWith('-12-31')) return { desde, hasta, texto: String(y1), corto: String(y1), incierta: false };
  if (y1 === y2 && desde.slice(5, 7) === hasta.slice(5, 7) && desde.endsWith('-01') && Number(hasta.slice(8, 10)) === finDeMes(y1, Number(hasta.slice(5, 7)))) {
    return { desde, hasta, texto: `${MESES[Number(desde.slice(5, 7)) - 1]} de ${y1}`, corto: `${MESES[Number(desde.slice(5, 7)) - 1]} de ${y1}`, incierta: false };
  }
  return { desde, hasta, texto: `entre el ${dia(desde)} y el ${dia(hasta)}`, corto: rangoCorto(desde, hasta), incierta: true };
}

/** El levantamiento de un censo dura varios días: es una duración del operativo, no una incertidumbre sobre la fecha (así lo declara E3). */
function operativoLegible(desde: string, hasta: string): FechaVista {
  const mismoMes = desde.slice(0, 7) === hasta.slice(0, 7);
  const [d1, d2] = [Number(desde.slice(8, 10)), Number(hasta.slice(8, 10))];
  const texto = mismoMes ? `del ${d1} al ${d2} de ${MESES[Number(desde.slice(5, 7)) - 1]} de ${desde.slice(0, 4)}`
    : desde.slice(0, 4) === hasta.slice(0, 4) ? `del ${d1} de ${MESES[Number(desde.slice(5, 7)) - 1]} al ${dia(hasta)}` : `del ${dia(desde)} al ${dia(hasta)}`;
  return { desde, hasta, texto, corto: texto, incierta: false };
}

const SIN_DIBUJO: Record<string, string> = {
  suprimida_por_la_entrada: 'En este momento no se dibuja un mapa político: no hay una reconstrucción cartográfica que distinga qué parte del territorio estaba bajo cada administración.',
  consulta_sin_fecha: 'La fecha de este momento no puede situarse con precisión: no se consulta ni se dibuja un estado territorial.',
  consulta_fuera_del_alcance: 'Esta fecha queda fuera del período que el atlas documenta con estados político-administrativos (1862–1994): no se dibuja ni se infiere un mapa político.',
  estado_posible_no_cierto: 'En esta fecha la situación jurídica de al menos una jurisdicción está en transición o es discutida: no se dibuja una configuración como si fuera cierta.',
  sin_portador_para_el_estado: 'Hay estados político-administrativos documentados para esta fecha, pero no existe una reconstrucción cartográfica aplicable: se informan sin dibujarlos.',
};

/** Avisos de E2 que tienen sentido para el visitante; los internos (retención editorial, entrada editorial) no se muestran. */
const AVISOS_VISIBLES = new Set<string>([
  'conflicto_de_fecha_abierto', 'transicion_incierta', 'control_distinto_de_condicion', 'ambito_parcial_del_control',
  'estado_sin_tramo_cierto', 'fuera_del_alcance_del_catalogo', 'organizacion_por_ley_sin_instalacion', 'consulta_con_incertidumbre',
]);

const vistaEntidad = (e: EntidadEnFecha): EntidadVista => ({
  entidad: e.entidad, nombre: e.nombre, vigencia: e.vigencia, dibuja: e.dibujo.dibujar,
  estados: e.estados.map((s) => ({ id: s.estadoId, condicion: s.condicion, etiqueta: s.etiquetaCondicion, plano: s.plano, vigencia: s.vigencia, motivoPosible: s.motivoPosible, certeza: s.certeza })),
});

/** Avisos de incertidumbre (conflictos de fecha, transiciones, creación por ley) solo importan cuando la consulta toca algo incierto; si todo es cierto se omiten. Sin repetidos. */
const SOLO_SI_INCIERTO = new Set<string>(['conflicto_de_fecha_abierto', 'transicion_incierta', 'estado_sin_tramo_cierto', 'organizacion_por_ley_sin_instalacion', 'consulta_con_incertidumbre']);
function avisosVisibles(r: ResultadoEstado, entidades: EntidadVista[], f: FechaVista | null, operativo: boolean): Aviso[] {
  const incierto = !!f?.incierta || entidades.some((e) => e.vigencia === 'posible');
  const vistos = new Set<string>();
  return r.avisos.filter((a) => {
    if (!AVISOS_VISIBLES.has(a.codigo) || (operativo && a.codigo === 'consulta_con_incertidumbre') || (!incierto && SOLO_SI_INCIERTO.has(a.codigo))) return false;
    const k = `${a.codigo}|${a.texto}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

/** Construye la vista a partir de un resultado ya resuelto. Pura. */
export function vistaDeResultado(r: ResultadoEstado, extra: { motivoSuprimida?: string; causaIncertidumbre?: string } = {}): VistaEstado {
  const { motivoSuprimida, causaIncertidumbre } = extra;
  const operativo = causaIncertidumbre === 'operativo_censal';
  const f = r.consulta.modo === 'estado' && r.consulta.fecha ? (operativo ? operativoLegible(r.consulta.fecha.desde, r.consulta.fecha.hasta) : fechaLegible(r.consulta.fecha.desde, r.consulta.fecha.hasta)) : null;
  const situacion: Situacion = r.catalogo === 'sin_estado_por_entrada' ? 'sin_estado'
    : r.catalogo === 'sin_fecha' ? 'sin_fecha'
      : r.catalogo === 'dentro_del_alcance' ? 'con_estado' : 'fuera_del_alcance';
  const p = r.parcial;
  const portador = p ? (p.grupos.length ? p.portador : null) : r.marco.aplicable ? r.marco.portador : null;
  const naturaleza: NaturalezaDibujo = !portador ? 'sin_geometria' : portador.uso === 'observacion_exacta' ? 'observacion_censal' : 'referencia_censal_condicionada';
  const entidades = r.entidades.map(vistaEntidad).map((e) => (p ? { ...e, dibuja: p.grupos.some((g) => g.entidad === e.entidad) } : e));
  const nominal = (e: EntidadVista) => e.estados.some((s) => s.plano === 'jurisdiccion_nominal');
  const porPlano = {
    jurisdiccion_nominal: entidades.filter(nominal),
    nacional_sin_organizacion: entidades.filter((e) => e.estados.some((s) => s.plano === 'nacional_sin_organizacion')),
    reclamacion: entidades.filter((e) => e.estados.some((s) => s.plano === 'reclamacion')),
  };
  const control: ControlVista[] = r.entidades.flatMap((e) => (Array.isArray(e.planos.controlEfectivo) ? e.planos.controlEfectivo.map((c) => ({ entidad: e.entidad, nombre: e.nombre, control: c })) : []));
  // Las fuentes retenidas o restringidas no se muestran nunca; el resto, sin repetir.
  const fuentes = [...new Map(r.entidades.flatMap((e) => e.estados.flatMap((s) => s.fuentes)).filter((x) => !x.restringida).map((x) => [x.ref, { ref: x.ref, titulo: x.titulo, url: x.url, lecturaOficial: x.lecturaOficial }])).values()];
  const motivoMarco: string | null = p ? (p.grupos.length ? null : p.motivoSinDibujo === 'aplicabilidad_no_cubre_la_consulta' ? 'sin_portador_para_el_estado' : p.motivoSinDibujo) : r.marco.motivoSinDibujo;
  const sinDibujo = situacion === 'con_estado' && !portador && r.consulta.geometria === 'suprimida' && motivoSuprimida
    ? motivoSuprimida
    : situacion === 'sin_estado' || portador || !motivoMarco ? null : SIN_DIBUJO[motivoMarco] ?? null;
  const parcial: VistaParcial | null = p ? {
    contrato: p.contrato, grupos: p.grupos.map((g) => g.grupo), gruposConocidos: p.gruposConocidos, arcos: p.arcos,
    entidades: p.entidades.map((e) => ({ ...e, texto: e.motivo ? MOTIVO_TEXTO[e.motivo] : null })),
    resumen: p.grupos.length && p.grupos.length < p.entidades.length
      ? `Se dibujan ${p.grupos.length} de ${p.entidades.length} jurisdicciones con una reconstrucción aplicable a esta fecha; las demás se indican por su sede o en la leyenda, con el motivo.`
      : null,
  } : null;
  return {
    entradaId: r.consulta.entradaId, situacion, fecha: f, naturaleza, portador, sinDibujo,
    leyenda: p ? { ...r.leyenda, geometria: portador ? `Geometría: reconstrucción censal retrospectiva de ${portador.corte} (${portador.uso === 'observacion_exacta' ? 'observación en la fecha del censo' : 'referencia condicionada'}), aplicada por jurisdicción; no es una frontera acreditada de la época` : null } : r.leyenda,
    avisos: avisosVisibles(r, entidades, f, operativo),
    entidades, porPlano, control, fuentes, resultado: r, parcial,
  };
}

export interface Documentos { catalogo: CatalogoIndexado; tiempos: TiemposDoc; /** true si son la PROYECCIÓN pública (sin marcas de revisión ni rastro de lo retenido). */ proyectada: boolean }

/**
 * La proyección pública no lleva `derechos` (son marcas de revisión que la compuerta rechaza), pero el contrato de E2 los exige en memoria. Se restituyen
 * como constante neutra: no certifican nada ni habilitan nada; la frontera de seguridad es la compilación (archivos físicamente proyectados y verificados).
 */
function rehidratar(doc: EstadosDoc): EstadosDoc {
  const d = structuredClone(doc) as EstadosDoc;
  const neutro = () => ({ publicable: false as const, bloqueos: [] as string[] });
  for (const s of d.estados) (s as { derechos?: unknown }).derechos ??= neutro();
  for (const p of Object.values(d.portadores)) (p as { derechos?: unknown }).derechos ??= neutro();
  return d;
}
/** El portador solo se dibuja si su archivo viaja: sin él (componente de atribución no aprobado) el estado se informa sin dibujarlo, y el texto lo dice. */
export function sinGeometriaDisponible(v: VistaEstado | null): VistaEstado | null {
  if (!v || !v.portador) return v;
  return { ...v, naturaleza: 'sin_geometria', portador: null, parcial: v.parcial ? { ...v.parcial, grupos: [], resumen: null } : null, sinDibujo: 'La reconstrucción cartográfica de esta fecha no forma parte de esta edición: se informa el estado político-administrativo sin dibujarlo.' };
}
/** Valida e indexa los dos documentos una sola vez. Lanza con un mensaje claro si no son los esperados. */
export function prepararDocumentos(estados: unknown, tiempos: unknown): Documentos {
  const t = tiempos as TiemposDoc & { proyeccionPublica?: { version: number } };
  if (!t || t.schemaVersion !== 1 || t.role !== 'state_dates' || typeof t.entradas !== 'object') throw new Error('fechas de estado incompatibles');
  const e = estados as EstadosDoc & { proyeccionPublica?: { version: number } };
  const proyectada = e?.proyeccionPublica?.version === 1 && t.proyeccionPublica?.version === 1;
  if (!!e?.proyeccionPublica !== !!t.proyeccionPublica) throw new Error('el catálogo y las fechas de estado no son de la misma clase (proyección pública / revisión)');
  return { catalogo: indexarCatalogo(proyectada ? rehidratar(e) : e), tiempos: t, proyectada };
}

/**
 * Identificador de la entrada temporal de una selección. Los hitos culturales usan `event:<clave>` (así los identifica la cronología) y los acontecimientos
 * con fecha propia prevalecen sobre la de su escena; solo si no tuvieran registro propio hereda de SU escena, nunca de la anterior.
 */
export function entradaDeSeleccion(sel: TimelineEntry | null): { id: string; padre?: string } | null {
  if (!sel) return null;
  if (sel.kind === 'event') return { id: sel.id, ...(sel.sceneId ? { padre: `scene:${sel.sceneId}` } : {}) };
  return { id: sel.id };
}

/** Resuelve una entrada por su id. Devuelve null si el documento de fechas no la contiene (nunca inventa una fecha). */
export function consultarEntrada(entradaId: string, padre: string | undefined, docs: Documentos, compilacion: Compilacion, politica: PoliticaEstado = 'marco_completo'): VistaEstado | null {
  const t = docs.tiempos.entradas;
  if (!Object.hasOwn(t, entradaId) && !(padre && Object.hasOwn(t, padre))) return null;
  // Una proyección pública ya no contiene nada que el resolutor deba ocultar; un documento SIN proyectar en una compilación pública conserva la respuesta vacía.
  const base: ConsultaEstado = consultaDeEntrada(entradaId, docs.tiempos, { compilacion: docs.proyectada ? 'revision' : compilacion, ...(padre ? { entradaPadre: padre } : {}) });
  const consulta: ConsultaEstado = politica === 'parcial-v1' ? { ...base, opciones: { contrato: 'parcial-v1', ...supresionLocal(base, docs.tiempos) } } : base;
  const entrada = (Object.hasOwn(t, entradaId) ? t[entradaId] : t[padre!]) as { motivoSuprimida?: string; incertidumbre?: { causa?: string } } | undefined;
  return vistaDeResultado(resolverEstado(docs.catalogo, consulta), { motivoSuprimida: entrada?.motivoSuprimida, causaIncertidumbre: entrada?.incertidumbre?.causa });
}

export function consultarSeleccion(sel: TimelineEntry | null, docs: Documentos | null, compilacion: Compilacion, politica: PoliticaEstado = 'marco_completo'): VistaEstado | null {
  const e = entradaDeSeleccion(sel);
  return e && docs ? consultarEntrada(e.id, e.padre, docs, compilacion, politica) : null;
}

/** La restricción documental de 1982 concierne al control insular, no a las provincias continentales.
 * El contrato legado conserva su marco suprimido; parcial-v1 mantiene el contexto aplicable por entidad. */
function supresionLocal(c: Pick<ConsultaEstado, 'fecha' | 'geometria'>, tiempos: TiemposDoc) {
  const g = tiempos.guerra1982;
  return c.geometria === 'suprimida' && c.fecha && g && c.fecha.desde <= g.hasta && g.desde <= c.fecha.hasta
    ? { entidadesSuprimidas: ['antartida-islas'] } : {};
}

/**
 * E19 · Resuelve una CONSULTA TEMPORAL común (la misma que reciben ciudades, sedes y conexiones). Si la consulta proviene de una entrada del
 * documento de fechas, equivale a `consultarEntrada`; si es una consulta directa (año, mes, día o período), consulta esa fecha. Sin fecha ⇒ null.
 */
export function consultarTemporal(c: ConsultaTemporal, sel: TimelineEntry | null, docs: Documentos | null, compilacion: Compilacion, politica: PoliticaEstado = 'parcial-v1'): VistaEstado | null {
  if (!docs) return null;
  if (c.origen.tipo === 'fecha_de_estado' || (c.origen.tipo === 'sin_fecha' && c.origen.entradaId)) return consultarSeleccion(sel, docs, compilacion, politica);
  if (c.origen.tipo !== 'consulta_directa' || !c.fecha) return null;
  // Misma restricción documentada que las escenas: un período que toca la guerra no puede mostrar un marco uniforme.
  const guerra = docs.tiempos.guerra1982;
  const tocaGuerra = !!guerra && c.fecha.desde <= guerra.hasta && guerra.desde <= c.fecha.hasta;
  const consulta: ConsultaEstado = {
    entradaId: `consulta:${c.fecha.desde}..${c.fecha.hasta}`, tipo: 'escena', hilo: 'principal',
    fecha: { desde: c.fecha.desde, hasta: c.fecha.hasta, etiqueta: c.fecha.etiqueta }, modo: 'estado', geometria: tocaGuerra ? 'suprimida' : c.geometria,
    compilacion: docs.proyectada ? 'revision' : compilacion, ...(politica === 'parcial-v1' ? { opciones: { contrato: 'parcial-v1' as const,
      ...supresionLocal({ fecha: c.fecha, geometria: tocaGuerra ? 'suprimida' : c.geometria }, docs.tiempos) } } : {}),
  };
  const v = vistaDeResultado(resolverEstado(docs.catalogo, consulta), tocaGuerra ? {
    motivoSuprimida: `La consulta incluye la guerra (${fechaLegible(guerra!.desde, guerra!.hasta).texto}). El marco censal no distingue la administración efectiva de las islas: se informan por separado los controles fechados, sin dibujar una situación uniforme para todo el período.`,
  } : {});
  // Un período (año, mes) no es incertidumbre: se pregunta por todo el intervalo y el resultado informa sus tramos.
  return v.fecha && c.fecha.semantica === 'periodo' ? { ...v, fecha: { ...v.fecha, incierta: false } } : v;
}

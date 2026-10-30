/**
 * E19 · F0 — Contrato temporal y visual común.
 *
 * Una sola CONSULTA TEMPORAL por pantalla: todas las capas (estado administrativo, ciudades, sedes, conexiones, acontecimientos) se resuelven
 * para la MISMA fecha estructurada. No es un segundo motor: reutiliza `TemporalDate`/`CalendarDay` (model.ts) y las cotas ISO del resolutor de
 * estados (`estados/dates.ts`). El rango narrativo de una escena queda separado como ÉNFASIS: nunca activa por sí solo lo que la escena cuenta
 * de años posteriores.
 *
 * Se separan seis aspectos (E19-P): vigencia histórica de la entidad · vigencia de ubicación/sede · fecha y aplicabilidad de la fuente
 * cartográfica · énfasis narrativo · incertidumbre temporal · incertidumbre espacial; y los motivos explícitos de ausencia.
 * Funciones puras, sin E/S ni React.
 */
import { fechaEstadoAConsulta, ordinal, temporalDateACotas } from './estados/dates';
import type { FechaEstado, Iso, MotivoSinEstado, TiemposDoc } from './estados/types';
import type { TemporalDate, TimelineEntry } from './model';

export const CONSULTA_VERSION = 'e19-consulta-1' as const;
/** Límites del recorrido del atlas: son límites de CONSULTA, no fechas de nacimiento o extinción de nada. */
export const RECORRIDO = { desde: 1516, hasta: 2026 } as const;

/* ───────────────────────── consulta ───────────────────────── */

/**
 * Semántica del intervalo consultado:
 *  - `dia`: un día;
 *  - `incertidumbre`: no se sabe qué día es (fecha de estado de tipo intervalo, mes o año declarados como tales);
 *  - `periodo`: se pregunta por TODO el intervalo (consulta anual o mensual directa): el resultado debe informar tramos y transiciones internos,
 *    sin elegir silenciosamente el 1 de enero ni el 31 de diciembre;
 *  - `operativo`: duración de un operativo censal (no es incertidumbre).
 */
export type SemanticaConsulta = 'dia' | 'incertidumbre' | 'periodo' | 'operativo';
export type OrigenConsulta =
  | { tipo: 'fecha_de_estado'; entradaId: string; criterio?: string }     // tiempos.json (E3): fecha estructurada de la selección
  | { tipo: 'ancla_de_la_seleccion'; entradaId: string }                    // sin documento de fechas (compilación pública sin ese componente)
  | { tipo: 'consulta_directa'; texto: string }                             // año, mes o día pedidos explícitamente (revisión, matriz anual)
  | { tipo: 'sin_fecha'; entradaId: string | null };

export type MotivoSinFecha = MotivoSinEstado | 'seleccion_sin_registro_temporal' | 'portada';

export interface ConsultaTemporal {
  version: typeof CONSULTA_VERSION;
  origen: OrigenConsulta;
  /** null ⇒ no hay fecha consultable (motivo en `sinFecha`): ninguna capa fechada se activa por inferencia. */
  fecha: { desde: Iso; hasta: Iso; semantica: SemanticaConsulta; etiqueta: string } | null;
  sinFecha?: MotivoSinFecha;
  /** La entrada pide suprimir la geometría administrativa (p. ej. 1982): las demás capas siguen consultándose. */
  geometria: 'permitida' | 'suprimida';
  /** Énfasis narrativo: NO es la fecha consultada. Sirve para destacar acontecimientos y relaciones de la escena. */
  enfasis: { sceneId: string | null; eventoId: string | null; rangoNarrativo: { desde: number; hasta: number } | null };
  /** Clave temporal completa: identifica la consulta para cachés y para descartar respuestas asíncronas de una consulta anterior. */
  clave: string;
}

const pad = (n: number, l = 2) => String(n).padStart(l, '0');
const finDeMes = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

function clave(c: Omit<ConsultaTemporal, 'clave'>): string {
  const f = c.fecha ? `${c.fecha.desde}..${c.fecha.hasta}:${c.fecha.semantica}` : `sin:${c.sinFecha}`;
  const o = c.origen.tipo === 'consulta_directa' ? `d:${c.origen.texto}` : c.origen.tipo === 'sin_fecha' ? `s:${c.origen.entradaId ?? ''}` : `${c.origen.tipo === 'fecha_de_estado' ? 'e' : 'a'}:${c.origen.entradaId}`;
  return `${CONSULTA_VERSION}|${o}|${f}|${c.geometria}|${c.enfasis.sceneId ?? ''}|${c.enfasis.eventoId ?? ''}`;
}
const conClave = (c: Omit<ConsultaTemporal, 'clave'>): ConsultaTemporal => ({ ...c, clave: clave(c) });

/** Lee «AAAA», «AAAA-MM» o «AAAA-MM-DD» (y «AAAA..AAAA» para un período). Lanza si no es una fecha estructurada. Nunca extrae años de prosa. */
export function parseConsultaDirecta(texto: string): { desde: Iso; hasta: Iso; semantica: SemanticaConsulta } {
  const t = texto.trim();
  const rango = /^(\d{4}(?:-\d{2}){0,2})\.\.(\d{4}(?:-\d{2}){0,2})$/.exec(t);
  if (rango) {
    const a = parseConsultaDirecta(rango[1]!), b = parseConsultaDirecta(rango[2]!);
    if (a.desde > b.hasta) throw new Error(`Período invertido: ${texto}`);
    return { desde: a.desde, hasta: b.hasta, semantica: 'periodo' };
  }
  let m = /^(\d{4})$/.exec(t);
  if (m) { ordinal(`${m[1]}-01-01`); return { desde: `${m[1]}-01-01`, hasta: `${m[1]}-12-31`, semantica: 'periodo' }; }
  m = /^(\d{4})-(\d{2})$/.exec(t);
  if (m) { const y = Number(m[1]), mm = Number(m[2]); ordinal(`${m[1]}-${m[2]}-01`); return { desde: `${m[1]}-${m[2]}-01`, hasta: `${m[1]}-${m[2]}-${pad(finDeMes(y, mm))}`, semantica: 'periodo' }; }
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (m) { ordinal(t); return { desde: t, hasta: t, semantica: 'dia' }; }
  throw new Error(`Consulta directa no estructurada: ${texto}`);
}

/** Consulta directa por año, mes, día o período (revisión y matriz anual). El año entero es un PERÍODO, no un día representativo. */
export function consultaDirecta(texto: string, enfasis: Partial<ConsultaTemporal['enfasis']> = {}): ConsultaTemporal {
  const f = parseConsultaDirecta(texto);
  return conClave({
    version: CONSULTA_VERSION, origen: { tipo: 'consulta_directa', texto: texto.trim() },
    fecha: { ...f, etiqueta: texto.trim() }, geometria: 'permitida',
    enfasis: { sceneId: enfasis.sceneId ?? null, eventoId: enfasis.eventoId ?? null, rangoNarrativo: enfasis.rangoNarrativo ?? null },
  });
}
export const consultaPorAnio = (y: number) => consultaDirecta(String(y).padStart(4, '0'));

const yearsOf = (d: TemporalDate | undefined | null): [number, number] | null =>
  d?.earliest && d.latest ? [d.earliest.year, d.latest.year] : d?.earliest ? [d.earliest.year, d.earliest.year] : null;

/** Años que CUENTA una selección (énfasis narrativo). No se usa para decidir vigencias. */
export function rangoNarrativo(selection: TimelineEntry | null, entries: readonly TimelineEntry[]): { desde: number; hasta: number } | null {
  if (!selection) return null;
  const sceneRange = (entry: TimelineEntry | undefined) => {
    if (!entry) return null;
    const iv = entry.time.sceneInterval;
    const a = yearsOf(iv?.start), b = yearsOf(iv?.end);
    if (a) return { desde: a[0], hasta: b ? b[1] : a[1] };
    const anchor = yearsOf(entry.anchor);
    return anchor ? { desde: anchor[0], hasta: anchor[1] } : null;
  };
  if (selection.kind === 'census') return { desde: selection.referenceYear, hasta: selection.referenceYear };
  if (selection.kind === 'scene') return sceneRange(selection);
  const own = yearsOf(selection.anchor);
  if (own) return { desde: own[0], hasta: own[1] };
  return selection.kind === 'event' ? sceneRange(entries.find((e) => e.kind === 'scene' && e.sceneId === selection.sceneId)) : null;
}

const semanticaDe = (f: FechaEstado, operativo: boolean): SemanticaConsulta =>
  operativo ? 'operativo' : f.tipo === 'dia' ? 'dia' : 'incertidumbre';

/**
 * Consulta de una selección del recorrido. La fecha sale del documento de fechas de estado (E3: `fechaDeEstado`), la misma que usa el resolutor
 * administrativo; un acontecimiento sin registro propio hereda de SU escena. Sin documento de fechas (compilación pública sin ese componente) se
 * usa el ancla estructurada de la propia selección. Una `fechaDirecta` (revisión) reemplaza la fecha y conserva la selección como énfasis.
 */
export function consultaDeSeleccion(
  selection: TimelineEntry | null, tiempos: TiemposDoc | null, entries: readonly TimelineEntry[], opts: { fechaDirecta?: string | null } = {},
): ConsultaTemporal {
  const enfasis = {
    sceneId: selection?.kind === 'scene' ? selection.sceneId : selection?.kind === 'event' ? selection.sceneId ?? null : null,
    eventoId: selection?.kind === 'event' ? selection.eventId : null,
    rangoNarrativo: rangoNarrativo(selection, entries),
  };
  if (opts.fechaDirecta) return consultaDirecta(opts.fechaDirecta, enfasis);
  if (!selection) return conClave({ version: CONSULTA_VERSION, origen: { tipo: 'sin_fecha', entradaId: null }, fecha: null, sinFecha: 'portada', geometria: 'suprimida', enfasis });
  const id = selection.id;
  const padre = selection.kind === 'event' && selection.sceneId ? `scene:${selection.sceneId}` : undefined;
  const t = tiempos?.entradas;
  const entrada = t ? (Object.hasOwn(t, id) ? t[id] : padre && Object.hasOwn(t, padre) ? t[padre] : undefined) : undefined;
  if (entrada) {
    if (entrada.modo === 'sin_estado') return conClave({ version: CONSULTA_VERSION, origen: { tipo: 'sin_fecha', entradaId: id }, fecha: null, sinFecha: entrada.motivo, geometria: 'suprimida', enfasis });
    const f = fechaEstadoAConsulta(entrada.fechaDeEstado);
    return conClave({
      version: CONSULTA_VERSION, origen: { tipo: 'fecha_de_estado', entradaId: id, criterio: entrada.criterio },
      fecha: { desde: f.desde, hasta: f.hasta, semantica: semanticaDe(entrada.fechaDeEstado, entrada.incertidumbre?.causa === 'operativo_censal'), etiqueta: f.etiqueta },
      geometria: entrada.geometria, enfasis,
    });
  }
  // Sin registro en el documento de fechas: el ancla estructurada de la selección (nunca una fecha extraída de un texto).
  if (selection.kind === 'epilogue') return conClave({ version: CONSULTA_VERSION, origen: { tipo: 'sin_fecha', entradaId: id }, fecha: null, sinFecha: 'epilogo_editorial', geometria: 'suprimida', enfasis });
  const anchor = selection.kind === 'event' && !selection.anchor.earliest ? entries.find((e) => e.kind === 'scene' && e.sceneId === selection.sceneId)?.anchor : selection.anchor;
  const c = anchor ? safeCotas(anchor) : null;
  if (!c) return conClave({ version: CONSULTA_VERSION, origen: { tipo: 'sin_fecha', entradaId: id }, fecha: null, sinFecha: 'seleccion_sin_registro_temporal', geometria: 'suprimida', enfasis });
  return conClave({
    version: CONSULTA_VERSION, origen: { tipo: 'ancla_de_la_seleccion', entradaId: id },
    fecha: { desde: c.lo!, hasta: c.hi!, semantica: c.lo === c.hi ? 'dia' : 'incertidumbre', etiqueta: anchor!.label }, geometria: 'permitida', enfasis,
  });
}
function safeCotas(d: TemporalDate) { try { const c = temporalDateACotas(d); return c && c.lo && c.hi ? c : null; } catch { return null; } }

/* ───────────────────────── extremos y vigencia ───────────────────────── */

/** Cotas inclusivas de una fecha de extremo (ISO). Una fecha de año conserva su precisión: [AAAA-01-01, AAAA-12-31]. */
export interface CotasIso { lo: Iso; hi: Iso; precision: 'dia' | 'mes' | 'anio' | 'intervalo' }
/**
 * Extremo (inicio o fin) de la vigencia de una entidad, fase, ubicación o sede. `null` NO es un extremo: un dato ausente debe clasificarse.
 *  - documentado: fecha con su precisión y fuente;
 *  - continuidad_documentada: consta que continúa al menos hasta `constatacion` (fecha de constatación ≠ fecha del cambio);
 *  - desconocido: no se sabe (no equivale a «hasta hoy» ni a «desde siempre»);
 *  - fuera_del_alcance_verificado: el alcance documentado termina en `limite`; después no se afirma nada;
 *  - transformacion: la fase termina porque se transforma en `en` (traslado, sucesión, cambio de condición), con su fecha.
 */
export type Extremo =
  | { tipo: 'documentado'; cotas: CotasIso; segun: string }
  | { tipo: 'continuidad_documentada'; constatacion: CotasIso; segun: string }
  | { tipo: 'desconocido'; motivo: string }
  | { tipo: 'fuera_del_alcance_verificado'; limite: Iso; segun: string }
  | { tipo: 'transformacion'; cotas: CotasIso; en: string; motivo: string; segun: string };

export const cotasDeAnio = (anio: number): CotasIso => ({ lo: `${pad(anio, 4)}-01-01`, hi: `${pad(anio, 4)}-12-31`, precision: 'anio' });

/**
 * Vigencia de un intervalo [inicio, fin] para la consulta [desde, hasta]:
 *  - cierta: cubre toda la consulta con certeza;
 *  - posible: puede valer en parte o en toda la consulta (extremo dentro de ella, fin desconocido o constatación anterior);
 *  - fuera: con certeza no vale en ningún día consultado;
 *  - desconocida: no hay cota de inicio.
 * `fase` indica qué extremo cae dentro de la consulta (para mostrar inicio, transición o abandono sin inventar el día).
 */
export interface Vigencia { estado: 'cierta' | 'posible' | 'fuera' | 'desconocida'; fase: 'inicio' | 'fin' | 'ambos' | null; motivo?: 'inicio_en_la_consulta' | 'fin_en_la_consulta' | 'fin_desconocido' | 'despues_de_la_constatacion' | 'fuera_del_alcance_verificado' | 'inicio_desconocido' }
export function evaluarVigencia(inicio: Extremo, fin: Extremo, desde: Iso, hasta: Iso): Vigencia {
  const q1 = ordinal(desde), q2 = ordinal(hasta);
  let iLo: number, iHi: number;
  if (inicio.tipo === 'documentado' || inicio.tipo === 'transformacion') { iLo = ordinal(inicio.cotas.lo); iHi = ordinal(inicio.cotas.hi); }
  else if (inicio.tipo === 'continuidad_documentada') { iLo = -Infinity; iHi = ordinal(inicio.constatacion.hi); }
  else return { estado: 'desconocida', fase: null, motivo: 'inicio_desconocido' };
  // certHasta: último día en que la fase vale con certeza; posHasta: último día en que PUEDE valer.
  let certHasta: number, posHasta: number, motivoFin: NonNullable<Vigencia['motivo']>;
  switch (fin.tipo) {
    case 'documentado': case 'transformacion':
      certHasta = ordinal(fin.cotas.lo) - 1; posHasta = ordinal(fin.cotas.hi) - 1; motivoFin = 'fin_en_la_consulta'; break;
    case 'continuidad_documentada': // consta en la constatación; después no se afirma nada (una constatación no es la fecha del cambio)
      certHasta = ordinal(fin.constatacion.lo); posHasta = Infinity; motivoFin = 'despues_de_la_constatacion'; break;
    case 'fuera_del_alcance_verificado':
      certHasta = ordinal(fin.limite); posHasta = Infinity; motivoFin = 'fuera_del_alcance_verificado'; break;
    default: // desconocido: solo el inicio es seguro; null nunca significa «hasta hoy»
      certHasta = iHi; posHasta = Infinity; motivoFin = 'fin_desconocido';
  }
  if (iLo > q2 || posHasta < q1) return { estado: 'fuera', fase: null };
  const empieza = iHi > q1;
  const termina = certHasta < q2;
  if (!empieza && !termina) return { estado: 'cierta', fase: null };
  return { estado: 'posible', fase: empieza && termina ? 'ambos' : empieza ? 'inicio' : 'fin', motivo: termina ? motivoFin : 'inicio_en_la_consulta' };
}

/* ───────────────────────── motivos de ausencia ───────────────────────── */

/** Por qué algo NO se dibuja en la consulta. Toda aparición o desaparición entre consultas debe tener uno de estos motivos. */
export type MotivoAusencia =
  | 'futuro_respecto_de_la_consulta' | 'terminado_antes_de_la_consulta' | 'transicion_incierta' | 'fin_desconocido'
  | 'sin_punto_registrado' | 'sin_evidencia_espacial' | 'sin_geometria_aplicable' | 'aplicabilidad_no_cubre_la_consulta'
  | 'aplicable_en_otro_portador' | 'sustituido_por_representacion_de_la_entidad' | 'sede_no_sustentada_en_la_fecha'
  | 'fuera_del_alcance_verificado' | 'suprimida_por_la_entrada' | 'consulta_sin_fecha' | 'retencion_editorial'
  | 'proteccion_patrimonial' | 'no_publicado_en_esta_edicion' | 'densidad_de_rotulos';

/* ───────────────────────── códigos visuales E19-VR ───────────────────────── */

export type CodigoVisual = 'RF' | 'CI' | 'EF' | 'PA' | 'TR' | 'SE' | 'VI' | 'RE' | 'AC' | 'BT' | 'IN' | 'RG' | 'FC' | 'RD' | 'TA' | 'AT' | 'CE' | 'AP' | 'LI' | 'TX' | 'RT';
/** Capa de composición (de abajo hacia arriba). F = ficha o diagrama fuera de la métrica del mapa. */
export type CapaVisual = 0 | 1 | 2 | 3 | 4 | 5 | 'F';
export type Prioridad = 'P0' | 'P1' | 'P2';
export interface DefinicionVisual {
  nombre: string; capa: CapaVisual;
  /** Qué afirma la marca y qué NO afirma: ningún estilo puede implicar más precisión que el dato. */
  afirma: string; noAfirma: string;
  /** Requisito de datos: sin él la marca no se dibuja (se pasa a TX o a otra representación con motivo). */
  requiere: string;
  habilitado: 'implementado' | 'parcial' | 'condicionado' | 'no_habilitado';
}
/** Gramática visual E19-VR adaptada a las estructuras existentes (sin abstraer más allá de lo que el visor dibuja). */
export const CODIGOS_VISUALES: Readonly<Record<CodigoVisual, DefinicionVisual>> = Object.freeze({
  RF: { nombre: 'Referencia actual', capa: 0, afirma: 'Silueta, costa y ríos de hoy para orientarse', noAfirma: 'Extensión ni frontera de ninguna época', requiere: 'Base de referencia 2010', habilitado: 'implementado' },
  CI: { nombre: 'Ciudad persistente', capa: 3, afirma: 'Identidad urbana vigente en la consulta, en su ubicación aplicable', noAfirma: 'El solar histórico: el punto es la localidad actual salvo emplazamiento comprobado', requiere: 'Ubicación con fecha citada y punto registrado', habilitado: 'implementado' },
  EF: { nombre: 'Asentamiento efímero', capa: 3, afirma: 'Establecimiento durante su intervalo documentado', noAfirma: 'Continuidad después del abandono', requiere: 'Inicio y terminación documentados', habilitado: 'implementado' },
  PA: { nombre: 'Sitio patrimonial', capa: 3, afirma: 'Sitio material de referencia', noAfirma: 'Población activa ni territorio', requiere: 'Punto de sitio con protección evaluada', habilitado: 'parcial' },
  TR: { nombre: 'Traslado', capa: 2, afirma: 'Una identidad con dos ubicaciones vinculadas durante la transición', noAfirma: 'Camino, distancia ni día del cambio', requiere: 'Relación de traslado con dos puntos registrados', habilitado: 'implementado' },
  SE: { nombre: 'Sede de organización', capa: 3, afirma: 'Sede documentada de la organización en la fecha', noAfirma: 'Extensión, límites ni control: el aro es de tamaño fijo en pantalla', requiere: 'Sede con punto y vigencia de sede sustentada', habilitado: 'implementado' },
  VI: { nombre: 'Relación institucional', capa: 2, afirma: 'Separación o dependencia documentada entre sedes', noAfirma: 'Desplazamiento ni frontera', requiere: 'Relación documentada y ambas sedes en el mapa', habilitado: 'implementado' },
  RE: { nombre: 'Red de ciudades', capa: 2, afirma: 'Pertenencia a una red institucional', noAfirma: 'Itinerario ni origen de una expedición', requiere: 'Conexiones registradas entre nodos vigentes', habilitado: 'implementado' },
  AC: { nombre: 'Acontecimiento', capa: 4, afirma: 'Hecho fechado asociado a un ancla existente', noAfirma: 'Mayor precisión que el ancla', requiere: 'Fecha estructurada y ancla registrada', habilitado: 'implementado' },
  BT: { nombre: 'Batalla o combate', capa: 4, afirma: 'Hecho militar fechado asociado a una localidad de referencia', noAfirma: 'Campo de batalla: el glifo es una insignia desplazada en pantalla', requiere: 'Clasificación explícita por ID', habilitado: 'parcial' },
  IN: { nombre: 'Hecho institucional', capa: 4, afirma: 'Norma o acto fechado en un ancla existente', noAfirma: 'Alcance territorial de la norma', requiere: 'Fecha y ancla', habilitado: 'implementado' },
  RG: { nombre: 'Localización regional', capa: 3, afirma: 'Región documentada', noAfirma: 'Sitio ni perímetro', requiere: 'Descripción documental de la región', habilitado: 'implementado' },
  FC: { nombre: 'Dirección esquemática', capa: 'F', afirma: 'Dirección general entre nombres documentados', noAfirma: 'Recorrido, costa seguida, desembarco ni lugar', requiere: 'Origen y región nombrados, ruta declarada inexistente', habilitado: 'implementado' },
  RD: { nombre: 'Recorrido documentado', capa: 2, afirma: 'Itinerario con geometría respaldada', noAfirma: 'Tramos sin respaldo', requiere: 'Geometría de recorrido con fuente', habilitado: 'no_habilitado' },
  TA: { nombre: 'Trayectoria aproximada respaldada', capa: 2, afirma: 'Corredor descrito y sustentado', noAfirma: 'Trayectoria exacta', requiere: 'Descripción espacial y método', habilitado: 'no_habilitado' },
  AT: { nombre: 'Atribución retrospectiva', capa: 1, afirma: 'Agrupación censal retrospectiva aplicable por grupo en la fecha', noAfirma: 'Frontera política exacta ni control efectivo', requiere: 'Estado cierto, grupo del mismo estado y aplicabilidad declarada (contrato parcial-v1)', habilitado: 'implementado' },
  CE: { nombre: 'Corte censal', capa: 1, afirma: 'Observación estadística fechada', noAfirma: 'Estado político vigente fuera del corte', requiere: 'Selección del corte', habilitado: 'implementado' },
  AP: { nombre: 'Área aproximada sustentada', capa: 1, afirma: 'Extensión aproximada según descripción y método', noAfirma: 'Límite exacto', requiere: 'Descripción espacial, método, fuente, intervalo, certeza y derechos', habilitado: 'no_habilitado' },
  LI: { nombre: 'Límite incierto sustentado', capa: 1, afirma: 'Alternativas espaciales documentadas', noAfirma: 'Ancho de una banda inventada', requiere: 'Alternativas documentadas', habilitado: 'no_habilitado' },
  TX: { nombre: 'Sin representación espacial justificada', capa: 'F', afirma: 'Información en ficha, cronología o leyenda', noAfirma: 'Un defecto que haya que rellenar con coordenadas', requiere: '—', habilitado: 'implementado' },
  RT: { nombre: 'Contenido retenido', capa: 'F', afirma: 'Tratamiento interno con motivo', noAfirma: 'Ninguna promoción cartográfica', requiere: 'Retención vigente', habilitado: 'implementado' },
});

/** Orden de composición del visor (E19-VR §2): 0 referencia · 1 territorial · 2 relaciones · 3 ciudades y sedes · 4 acontecimientos · 5 foco y rótulos. */
export const ORDEN_DE_CAPAS = ['referencia', 'territorial', 'relaciones', 'ciudades_y_sedes', 'acontecimientos', 'foco_y_rotulos'] as const;

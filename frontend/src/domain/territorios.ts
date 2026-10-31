/**
 * E18 · Contrato de las capas territoriales históricas del mapa (public/data/territorios/historicos.json, generado por
 * scripts/build-territorios-historicos.mjs desde content/territorios-historicos.base.json) y reglas de vigencia.
 *
 * Arquitectura de capas (de abajo hacia arriba):
 *   1. referencia geográfica — silueta del territorio argentino actual, costa y ríos de hoy (no es frontera de ninguna época);
 *   2. organizaciones de época — grado A (delimitación reconstruida: atribución censal y estados, capa existente) o
 *      grado C (sede documentada: rótulo + halo, sin límites); el grado B se reserva a regiones con descripción documental;
 *   3. asentamientos persistentes — visibles desde su fundación o primera referencia, retirados de un asiento al trasladarse o abandonarse;
 *   4. acontecimientos de la escena — marcadores propios, encima, que no reemplazan el contexto;
 *   5. vínculos esquemáticos — relaciones documentadas entre lugares con punto registrado, sin itinerario.
 *
 * Todo lo que se dibuja depende SOLO de la fecha consultada y de la escena (no del orden de navegación): avanzar, retroceder, saltar o
 * volver de un corte censal da el mismo resultado para la misma selección.
 */

import { cotasDeAnio, evaluarVigencia, type CotasIso, type Extremo, type MotivoAusencia, type Vigencia } from '../temporal/consulta';

export type Grado = 'A' | 'B' | 'C';
export type ClasePunto = 'referencia_contemporanea' | 'emplazamiento_comprobado' | 'region_documentada';
export type Representacion =
  | 'delimitacion_documentada' | 'delimitacion_reconstruida' // A
  | 'area_aproximada' | 'etiqueta_regional' // B
  | 'etiqueta_en_sede' | 'punto_de_referencia' | 'arco_esquematico' | 'sin_representacion'; // C

export interface PuntoT {
  lon: number; lat: number; clase: ClasePunto;
  procedencia: { archivo: string; id: string };
  nombreRegistro?: string; precision?: string; evidencia?: string; licencia?: string; atribucion?: string;
  descripcionDocumental?: string; fuentesRegion?: string[]; advertenciaRegistro?: string; confianza?: string;
}
export interface FechaCitada { anio: number; motivo?: 'traslado' | 'abandono'; segun: string; valorCitado: string; precision?: string }
/** E19 · extremo tipado publicado por el generador (se traduce a `Extremo`). */
export type ExtremoPublicado =
  | { tipo: 'continuidad_documentada'; constatacion: string; segun: string; nota?: string }
  | { tipo: 'fuera_del_alcance_verificado'; limite: string; segun: string }
  | { tipo: 'desconocido'; motivo: string }
  | { tipo: 'documentado'; anio: number; fecha?: string; hastaFecha?: string; precision: string; motivo?: string; nota?: string };
export interface UbicacionT { rotulo: string; desde: FechaCitada | null; hasta: FechaCitada | null; punto: PuntoT | null; fin?: ExtremoPublicado | null }
export interface FaseSedeT { punto: PuntoT | null; inicio: { anio: number; fecha?: string; precision: string }; fin: ExtremoPublicado | null; estado: 'documentada' | 'posible' | 'proyectada'; segun: string; nota?: string }
export interface AsentamientoT {
  id: string; nombre: string; nombreFundacional: string | null; naturaleza: string; prioridad: number;
  secuencia?: string; lugarCatalogo?: string;
  origen: { evento?: string; propuesta?: string; registro?: string; tipo: string; fecha: string | null };
  /** E19 · identidad urbana compartida por ubicaciones sucesivas registradas como asentamientos distintos (Barco I–III → Santiago). */
  identidad?: string; continuidadIdentidad?: 'documentada' | 'debatida';
  vigenciaSinPunto?: { desde: FechaCitada | null; fin: ExtremoPublicado | null };
  grado: Grado; representacion: Representacion; exacta: false;
  vigencia: { desde: number; hasta: number | null; fin: 'traslado' | 'abandono' | null };
  certeza: string; ubicaciones: UbicacionT[]; fuentes: string[]; sinPunto?: string; advertencia: string;
}
export interface OrganizacionT {
  entidad: string; nombre: string; rotulo: string; tipo: string; nivel: string; prioridad: number;
  grado: Grado; representacion: Representacion; exacta: false;
  sede: { texto: string; punto: PuntoT | null; nota?: string };
  vigencia: { desde: number | null; hasta: number | null; regla: 'documentada' | 'continua' | 'solo_con_referencia' | 'documentada_fin_desconocido' | 'por_fases_de_sede'; motivo?: string; inicio?: { anio: number; fecha?: string; precision: string }; fin?: ExtremoPublicado };
  /** E19 · sedes por fases (documentada, posible o proyectada). Donde ninguna fase vale, la sede es desconocida: no se dibuja. */
  fasesSede?: FaseSedeT[];
  sustituye?: string; reclamo: string | null; certeza: string; fuentes: string[]; limitaciones: string; eventos: string[]; advertencia: string;
  /** E19 · entidad del catálogo de estados (misma provincia) y cambios documentados que la afectan (acotan la sede registrada). */
  entidadEstados?: string;
  catalogo?: EnlaceCatalogo;
}
export interface EnlaceCatalogo { cambios: Array<{ cambio: string; lo: string | null; hi: string | null }>; vigenteAlCierre: boolean; alcance: { desde: string; hasta: string } }
export interface ExtremoT { rotulo: string; punto: PuntoT | null; asentamiento?: string; organizacion?: string }
export type TipoConexion = 'vinculo_red' | 'traslado' | 'separacion' | 'dependencia';
export interface ConexionT {
  id: string; tipo: TipoConexion; red?: string; evento: string; eventos: string[];
  fecha: { desde: number; hasta: number; texto: string };
  origen: ExtremoT | null; destino: ExtremoT | null;
  grado: Grado; representacion: Representacion; itinerario: 'desconocido'; exacta: false;
  dibujable: boolean; motivoNoDibujable?: string; certeza: string; fuentes: string[]; advertencia: string;
}
export interface AcontecimientoVisualT { evento: string; codigo: 'BT' | 'IN' | 'AC'; tipo: string; ancla: string; esCampoDeBatalla: false; advertencia: string; segun: string }
export interface EsquemaExpedicionT { id: string; eventos: string[]; texto: string; advertencia: string; tipo: string; segun: string }
export interface TerritoriosDoc {
  schemaVersion: 1; role: 'historical_territories_layers'; warning: string;
  traspasoAEstados: { anio: number; segun: string; nota: string };
  asentamientos: AsentamientoT[]; organizaciones: OrganizacionT[];
  organizacionesSinUbicar: Array<{ entidad: string; nombre: string; desde: number | null; hasta: number | null; motivo: string; detalle: string; eventos: string[]; entidadEstados?: string; catalogo?: EnlaceCatalogo }>;
  redes: Array<{ id: string; nombre: string; rotulo: string; nota: string; ventana: { desde: number; hasta: number } }>;
  conexiones: ConexionT[];
  secuencias: Array<{ id: string; escenas: string[] }>;
  acontecimientosVisuales?: AcontecimientoVisualT[];
  expediciones?: EsquemaExpedicionT[];
}

/* ───────────────────────── Validación del contrato ───────────────────────── */

const REP_A: Representacion[] = ['delimitacion_documentada', 'delimitacion_reconstruida'];
const REP_B: Representacion[] = ['area_aproximada', 'etiqueta_regional'];
const REP_C: Representacion[] = ['etiqueta_en_sede', 'punto_de_referencia', 'arco_esquematico', 'sin_representacion'];
const CLASES: ClasePunto[] = ['referencia_contemporanea', 'emplazamiento_comprobado', 'region_documentada'];
const ARCHIVOS = ['narrative/camara.json', 'localizaciones/catalogo.json', 'georef:INDEC', 'geo/jurisdicciones/1869.json'];
const GEOM_KEYS = /^(geometria|geometry|geometries|polygon|polygons|coordinates|ruta|route|rutas|trayecto|itinerarioCoordenadas)$/i;

function geometryKeys(x: unknown, path: string, out: string[]) {
  if (!x || typeof x !== 'object') return;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (GEOM_KEYS.test(k)) out.push(`${path}.${k}`);
    geometryKeys(v, `${path}.${k}`, out);
  }
}

/** Devuelve los incumplimientos del contrato (lista vacía = válido). Rechaza geometrías sin fuente, aproximaciones marcadas como exactas,
 *  puntos sin procedencia registrada, vínculos con itinerario y recursos sin vigencia, fuente, certeza o advertencia. */
export function validateTerritorios(doc: unknown): string[] {
  const e: string[] = [];
  const d = doc as Partial<TerritoriosDoc> | null;
  if (!d || typeof d !== 'object') return ['documento ausente'];
  if (d.role !== 'historical_territories_layers') e.push('role inesperado');
  if (!Array.isArray(d.asentamientos) || !Array.isArray(d.organizaciones) || !Array.isArray(d.conexiones)) return [...e, 'faltan asentamientos, organizaciones o conexiones'];
  const recurso = (r: Record<string, unknown>, ctx: string) => {
    const grado = r.grado as Grado;
    const rep = r.representacion as Representacion;
    if (!['A', 'B', 'C'].includes(grado)) e.push(`${ctx}: grado inválido`);
    if (grado === 'A' && !REP_A.includes(rep)) e.push(`${ctx}: grado A con representación ${rep}`);
    if (grado === 'B' && !REP_B.includes(rep)) e.push(`${ctx}: grado B con representación ${rep}`);
    if (grado === 'C' && !REP_C.includes(rep)) e.push(`${ctx}: grado C con representación ${rep}`);
    if (grado !== 'A' && r.exacta !== false) e.push(`${ctx}: una aproximación (grado ${grado}) no puede declararse exacta`);
    if (!Array.isArray(r.fuentes) || r.fuentes.length === 0) e.push(`${ctx}: sin fuente`);
    if (!r.advertencia || typeof r.advertencia !== 'string') e.push(`${ctx}: sin advertencia`);
    if (!r.certeza) e.push(`${ctx}: sin nivel de certeza`);
    if (!r.vigencia && !r.fecha) e.push(`${ctx}: sin vigencia`);
    if (rep === 'area_aproximada' && !(r.descripcionDocumental && typeof r.descripcionDocumental === 'string')) e.push(`${ctx}: área aproximada sin descripción documental de su extensión`);
    const geo: string[] = [];
    geometryKeys(r, ctx, geo);
    if (geo.length && !(grado === 'A' && r.fuenteGeometria)) e.push(`${ctx}: geometría o itinerario sin fuente de delimitación (${geo.join(', ')})`);
  };
  const punto = (p: PuntoT | null | undefined, ctx: string) => {
    if (!p) return;
    if (!CLASES.includes(p.clase)) e.push(`${ctx}: clase de punto inválida`);
    if (!p.procedencia || !ARCHIVOS.includes(p.procedencia.archivo) || !p.procedencia.id) e.push(`${ctx}: punto sin procedencia registrada`);
    if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat) || p.lon < -92 || p.lon > -25 || p.lat < -62 || p.lat > 15) e.push(`${ctx}: coordenada fuera del ámbito del atlas`);
    if (p.clase === 'region_documentada' && !p.descripcionDocumental) e.push(`${ctx}: región sin descripción documental`);
  };
  d.asentamientos.forEach((a, i) => {
    const ctx = `asentamiento ${a.id ?? i}`;
    recurso(a as unknown as Record<string, unknown>, ctx);
    if (!a.ubicaciones?.length && !a.sinPunto) e.push(`${ctx}: sin ubicaciones ni explicación`);
    for (const u of a.ubicaciones ?? []) {
      punto(u.punto, ctx);
      if (!u.desde?.segun) e.push(`${ctx}: ubicación sin fecha citada`);
      if (u.hasta && !u.hasta.motivo) e.push(`${ctx}: fin sin motivo (traslado o abandono)`);
      if (u.punto?.clase === 'region_documentada' && a.representacion !== 'etiqueta_regional') e.push(`${ctx}: una región se representa como etiqueta regional, no como punto`);
    }
  });
  d.organizaciones.forEach((o, i) => {
    const ctx = `organización ${o.entidad ?? i}`;
    recurso(o as unknown as Record<string, unknown>, ctx);
    punto(o.sede?.punto, ctx);
    if (!o.sede?.punto) e.push(`${ctx}: representada sin sede ubicable`);
    if (o.vigencia?.regla === 'documentada' && (o.vigencia.desde === null || o.vigencia.hasta === null)) e.push(`${ctx}: vigencia documentada incompleta`);
    for (const f of o.fasesSede ?? []) { punto(f.punto, ctx); if (!f.punto) e.push(`${ctx}: fase de sede sin punto`); if (f.punto?.clase !== 'referencia_contemporanea' && f.punto?.clase !== 'emplazamiento_comprobado') e.push(`${ctx}: una sede solo se ancla en una localidad`); }
  });
  d.conexiones.forEach((c, i) => {
    const ctx = `vínculo ${c.id ?? i}`;
    recurso(c as unknown as Record<string, unknown>, ctx);
    if (c.itinerario !== 'desconocido') e.push(`${ctx}: un vínculo esquemático no lleva itinerario`);
    if (c.dibujable && (!c.origen?.punto || !c.destino?.punto)) e.push(`${ctx}: dibujable sin dos extremos con punto registrado`);
    if (!c.dibujable && !c.motivoNoDibujable) e.push(`${ctx}: no dibujable sin motivo`);
    punto(c.origen?.punto, ctx);
    punto(c.destino?.punto, ctx);
  });
  return e;
}

/* ───────────────────────── Vigencia: qué se dibuja en una consulta (E19) ───────────────────────── */

/** Años (inclusivos) de una selección: forma LEGADA de consulta (E18). E19 consulta días ISO con su semántica: ver `capasEnConsulta`. */
export interface RangoMapa { desde: number; hasta: number }
/** Fecha consultada (ISO inclusivas): la MISMA que recibe el resolutor administrativo (`temporal/consulta.ts`). */
export interface FechaMapa { desde: string; hasta: string }
/** Representación administrativa que ya tiene cada entidad del catálogo en la consulta (contrato parcial-v1). */
export type RepresentacionEntidad = 'atribucion' | 'sin_atribucion_dibujada';
export interface ContextoEscena {
  sceneId: string | null;
  /** Acontecimientos de la escena (o el acontecimiento en foco). */
  eventos: ReadonlySet<string>;
  /** Entidades 6S que nombran esos acontecimientos. */
  entidades: ReadonlySet<string>;
  /** Lugares del catálogo que la capa de localizaciones ya dibuja en esta escena (no se duplican). */
  lugaresEnEscena: ReadonlySet<string>;
  /** Puntos de cámara con un marcador de acontecimiento de la escena (la ciudad queda debajo, sin rótulo duplicado). */
  puntosDeAcontecimiento: ReadonlySet<string>;
  /** LEGADO (E18): había una atribución dibujada y TODAS las sedes cedían su lugar. E19 la ignora si llega `representacion`. */
  atribucion: boolean;
  /** E19 · representación administrativa por entidad del catálogo: una sede cede su lugar SOLO a la atribución de SU entidad. */
  representacion?: ReadonlyMap<string, RepresentacionEntidad>;
}
export type EstadoVigencia = 'vigente' | 'transicion' | 'antecedente';
/** Continuidad posterior al inicio: documentada, terminada por abandono, transformada por traslado o SIN CLASIFICAR (fin desconocido ≠ «hasta hoy»). */
export type ContinuidadMapa = 'sin_clasificar' | 'terminada' | 'trasladada' | 'documentada';
export interface CiudadEnMapa {
  key: string; asentamiento: string; rotulo: string; lon: number; lat: number; clase: ClasePunto; prioridad: number;
  estado: EstadoVigencia; motivoFin: 'traslado' | 'abandono' | null; desde: number; hasta: number | null;
  bajoAcontecimiento: boolean; puntoId: string;
  /** E19 · vigencia de ESTA ubicación en la consulta, con la precisión de sus fechas citadas. */
  vigencia: Vigencia; continuidad: ContinuidadMapa | null;
  /** E19 · identidad urbana (una ciudad con ubicaciones sucesivas cuenta una vez). */
  identidad: string; continuidadIdentidad?: 'documentada' | 'debatida';
}
export interface OrganizacionEnMapa {
  entidad: string; rotulo: string; nombre: string; nivel: string; prioridad: number; lon: number; lat: number; sede: string;
  estado: Exclude<EstadoVigencia, 'antecedente'>; plan: boolean; nota?: string;
  /** E19 · si la sede registrada está acotada por un cambio documentado que cae en la consulta. */
  sedeEnTransicion?: string;
  /** E19 · estado de la fase de sede vigente: documentada, posible (aro punteado) o proyectada. */
  sedeEstado: 'documentada' | 'posible' | 'proyectada';
}
export interface ConexionEnMapa {
  id: string; tipo: TipoConexion; red?: string; desde: [number, number]; hasta: [number, number];
  rotuloOrigen: string; rotuloDestino: string; anio: string; enfasis: 'escena' | 'red'; advertencia: string;
}
export type CategoriaLeyenda =
  | 'ciudad_vigente' | 'ciudad_atenuada' | 'region_documentada' | 'organizacion' | 'organizacion_plan'
  | 'vinculo_red' | 'traslado' | 'separacion' | 'sin_ubicar' | 'continuidad_sin_clasificar' | 'sede_posible';
/** E19 · por qué un objeto de la capa NO aparece (toda ausencia tiene motivo). */
export interface AusenciaMapa { id: string; tipo: 'asentamiento' | 'organizacion' | 'conexion'; motivo: MotivoAusencia; detalle?: string }
export interface CapasHistoricas {
  ciudades: CiudadEnMapa[];
  organizaciones: OrganizacionEnMapa[];
  conexiones: ConexionEnMapa[];
  /** Lo vigente en la fecha que no se puede ubicar (sin punto registrado): se nombra en la leyenda completa. */
  sinUbicar: Array<{ nombre: string; detalle: string }>;
  redes: Array<{ id: string; rotulo: string; nota: string }>;
  categorias: CategoriaLeyenda[];
  /** Alguna sede cedió su lugar a la representación administrativa de SU entidad (E19: por entidad, nunca en bloque). */
  cedidaAEstados: boolean;
  /** E19 · sedes sustituidas por la atribución de su entidad y ausencias con motivo. */
  cedidas: string[];
  ausencias: AusenciaMapa[];
  /** E19 · fecha consultada (null = sin fecha: no se dibuja nada de época). */
  fecha: FechaMapa | null;
}
export const CAPAS_VACIAS: CapasHistoricas = { ciudades: [], organizaciones: [], conexiones: [], sinUbicar: [], redes: [], categorias: [], cedidaAEstados: false, cedidas: [], ausencias: [], fecha: null };

const pad4 = (n: number) => String(n).padStart(4, '0');
const finMes = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** Cotas de una fecha citada CON SU PRECISIÓN: día, mes, año o intervalo «AAAA-AAAA». Un texto sin fecha estructurada cae al año citado. */
export function cotasDeFechaCitada(f: FechaCitada): CotasIso {
  const v = String(f.valorCitado ?? '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (m && Number(m[1]) === f.anio) return { lo: v, hi: v, precision: 'dia' };
  m = /^(\d{4})-(\d{2})$/.exec(v);
  if (m && Number(m[1]) === f.anio) return { lo: `${v}-01`, hi: `${v}-${String(finMes(Number(m[1]), Number(m[2]))).padStart(2, '0')}`, precision: 'mes' };
  m = /^(\d{4})\s*[-–]\s*(\d{4})$/.exec(v);
  if (m && Number(m[1]) <= Number(m[2]) && (Number(m[1]) === f.anio || Number(m[2]) === f.anio)) return { lo: `${m[1]}-01-01`, hi: `${m[2]}-12-31`, precision: 'intervalo' };
  return cotasDeAnio(f.anio);
}
/** Extremos tipados de una ubicación E18. `hasta: null` NO es «hasta hoy»: es un fin sin clasificar (desconocido) hasta que F3 lo documente. */
/** Traduce un extremo publicado (E19) al contrato `Extremo`. */
export function extremoDePublicado(x: ExtremoPublicado | null | undefined, motivoTraslado = false): Extremo | null {
  if (!x) return null;
  if (x.tipo === 'continuidad_documentada') return { tipo: x.tipo, constatacion: { lo: x.constatacion, hi: x.constatacion, precision: 'dia' }, segun: x.segun };
  if (x.tipo === 'fuera_del_alcance_verificado') return { tipo: x.tipo, limite: x.limite, segun: x.segun };
  if (x.tipo === 'desconocido') return { tipo: 'desconocido', motivo: x.motivo };
  const cotas: CotasIso = x.fecha && x.hastaFecha ? { lo: x.fecha, hi: x.hastaFecha, precision: 'intervalo' } : x.fecha ? { lo: x.fecha, hi: x.fecha, precision: 'dia' } : cotasDeAnio(x.anio);
  return motivoTraslado || x.motivo === 'traslado' ? { tipo: 'transformacion', cotas, en: 'ubicacion_siguiente', motivo: 'traslado', segun: x.nota ?? '' } : { tipo: 'documentado', cotas, segun: x.nota ?? '' };
}
const inicioDe = (i: { anio: number; fecha?: string; precision: string } | undefined | null, segun = ''): Extremo => {
  if (!i) return { tipo: 'desconocido', motivo: 'sin_inicio' };
  if (i.fecha && i.precision === 'mes') { const [y, m] = i.fecha.split('-').map(Number); return { tipo: 'documentado', cotas: { lo: i.fecha, hi: `${i.fecha.slice(0, 7)}-${String(new Date(Date.UTC(y!, m!, 0)).getUTCDate()).padStart(2, '0')}`, precision: 'mes' }, segun }; }
  return { tipo: 'documentado', cotas: i.fecha ? { lo: i.fecha, hi: i.fecha, precision: 'dia' } : cotasDeAnio(i.anio), segun };
};
export function extremosDeUbicacion(u: UbicacionT, ultima: boolean): { inicio: Extremo; fin: Extremo } {
  const inicio: Extremo = u.desde ? { tipo: 'documentado', cotas: cotasDeFechaCitada(u.desde), segun: u.desde.segun } : { tipo: 'desconocido', motivo: 'sin_fecha_de_inicio_citada' };
  const tipado = !u.hasta ? extremoDePublicado(u.fin) : null;
  if (tipado) return { inicio, fin: tipado };
  const fin: Extremo = !u.hasta ? { tipo: 'desconocido', motivo: ultima ? 'continuidad_sin_clasificar' : 'fin_no_registrado' }
    : u.hasta.motivo === 'traslado' ? { tipo: 'transformacion', cotas: cotasDeFechaCitada(u.hasta), en: 'ubicacion_siguiente', motivo: 'traslado', segun: u.hasta.segun }
      : { tipo: 'documentado', cotas: cotasDeFechaCitada(u.hasta), segun: u.hasta.segun };
  return { inicio, fin };
}
const ISO = (y: number, fin = false) => `${pad4(y)}-${fin ? '12-31' : '01-01'}`;
const rangoAFecha = (r: RangoMapa): FechaMapa => ({ desde: ISO(r.desde), hasta: ISO(r.hasta, true) });
const solapaAnios = (a: number, b: number | null, f: FechaMapa) => ISO(a) <= f.hasta && (b === null || ISO(b, true) >= f.desde);

/** Fecha registrada «AAAA», «AAAA-MM» o «AAAA-MM-DD» (6S) → inicio con su precisión. */
function fechaRegistrada(t: string | undefined): { anio: number; fecha?: string; hastaFecha?: string; precision: string } | null {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/.exec(String(t ?? '').trim());
  if (!m) return null;
  const anio = Number(m[1]);
  if (m[3]) return { anio, fecha: `${m[1]}-${m[2]}-${m[3]}`, precision: 'dia' };
  if (m[2]) return { anio, fecha: `${m[1]}-${m[2]}-01`, hastaFecha: `${m[1]}-${m[2]}-${String(new Date(Date.UTC(anio, Number(m[2]), 0)).getUTCDate()).padStart(2, '0')}`, precision: 'mes' };
  return { anio, precision: 'anio' };
}
/** Fase única de sede derivada de la vigencia registrada de una organización E18 (sin fases propias). */
function faseRegistrada(o: OrganizacionT): FaseSedeT {
  const v = o.vigencia as OrganizacionT['vigencia'] & { inicioRegistrado?: string; finRegistrado?: string };
  const ini = fechaRegistrada(v.inicioRegistrado) ?? (v.desde !== null ? { anio: v.desde, precision: 'anio' } : null)!;
  const finR = fechaRegistrada(v.finRegistrado);
  const corte = o.catalogo?.cambios.find((c) => c.lo !== null && c.lo > `${String(ini.anio).padStart(4, '0')}-12-31`);
  const fin: ExtremoPublicado = finR ? { tipo: 'documentado', ...finR }
    : corte ? { tipo: 'documentado', anio: Number(corte.lo!.slice(0, 4)), fecha: corte.lo!, ...(corte.hi ? { hastaFecha: corte.hi } : {}), precision: 'intervalo', nota: corte.cambio }
      : o.catalogo && v.regla === 'continua' ? { tipo: 'fuera_del_alcance_verificado', limite: o.catalogo.alcance.hasta, segun: 'alcance del catálogo de estados' }
        : { tipo: 'desconocido', motivo: 'sin fin registrado' };
  return { punto: o.sede.punto, inicio: { anio: ini.anio, ...(ini.fecha ? { fecha: ini.fecha } : {}), precision: ini.precision }, fin, estado: o.nivel === 'plan' ? 'proyectada' : 'documentada', segun: 'vigencia registrada (6S)' };
}

/**
 * E19 · sedes de una organización con fases: la organización debe estar vigente (o la regla es «por fases») y cada fase se evalúa con sus extremos.
 * Fase cierta ⇒ sede vigente; fase posible por un extremo dentro de la consulta ⇒ transición; fase de estado «posible» ⇒ aro punteado. Sin fase ⇒ sede
 * desconocida en la fecha: no se dibuja y se nombra. La cesión a la atribución de su entidad se mantiene.
 */
function sedesPorFases(o: OrganizacionT, fecha: FechaMapa, ctx: ContextoEscena, ausencias: AusenciaMapa[], sinUbicar: CapasHistoricas['sinUbicar'], cedidas: string[], representacion: ContextoEscena['representacion']): OrganizacionEnMapa[] {
  const v = o.vigencia;
  if (v.regla === 'solo_con_referencia' && !ctx.entidades.has(o.entidad)) { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'fin_desconocido' }); return []; }
  if (v.regla !== 'por_fases_de_sede') {
    const ini = inicioDe(v.inicio ?? (v.desde !== null ? { anio: v.desde, precision: 'anio' } : null));
    const fin = extremoDePublicado(v.fin) ?? (v.hasta !== null ? { tipo: 'documentado' as const, cotas: cotasDeAnio(v.hasta), segun: '' } : o.catalogo ? { tipo: 'fuera_del_alcance_verificado' as const, limite: o.catalogo.alcance.hasta, segun: 'catálogo' } : { tipo: 'desconocido' as const, motivo: 'sin_fin' });
    const vo = evaluarVigencia(ini, fin, fecha.desde, fecha.hasta);
    if (vo.estado === 'fuera' || vo.estado === 'desconocida') { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: ini.tipo === 'documentado' && ini.cotas.lo > fecha.hasta ? 'futuro_respecto_de_la_consulta' : 'terminado_antes_de_la_consulta' }); return []; }
    if (v.regla === 'continua' && o.catalogo && fecha.desde > o.catalogo.alcance.hasta) { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'fuera_del_alcance_verificado' }); return []; }
  }
  if (o.entidadEstados && representacion?.get(o.entidadEstados) === 'atribucion') { cedidas.push(o.entidad); ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'sustituido_por_representacion_de_la_entidad', detalle: o.entidadEstados }); return []; }
  const out: OrganizacionEnMapa[] = [];
  for (const f of o.fasesSede ?? []) {
    if (!f.punto) continue;
    if (f.fin?.tipo === 'fuera_del_alcance_verificado' && fecha.desde > f.fin.limite) continue; // después del alcance verificado no se afirma la sede
    const vf = evaluarVigencia(inicioDe(f.inicio), extremoDePublicado(f.fin) ?? { tipo: 'desconocido', motivo: 'sin_fin' }, fecha.desde, fecha.hasta);
    if (vf.estado === 'fuera' || vf.estado === 'desconocida') continue;
    if (vf.estado === 'posible' && vf.motivo === 'fin_desconocido' && f.estado === 'documentada') continue; // sede sin fin documentado: no se extiende
    out.push({
      entidad: o.entidad, rotulo: o.rotulo, nombre: o.nombre, nivel: o.nivel, prioridad: o.prioridad, lon: f.punto.lon, lat: f.punto.lat, sede: f.punto.procedencia.id,
      estado: vf.estado === 'posible' && (vf.fase === 'inicio' || vf.fase === 'ambos' || vf.motivo === 'fin_en_la_consulta') ? 'transicion' : 'vigente', plan: o.nivel === 'plan', nota: f.nota ?? o.sede.nota,
      sedeEstado: f.estado,
    });
  }
  if (!out.length) {
    ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'sede_no_sustentada_en_la_fecha' });
    // Se nombra «sede desconocida» solo mientras la organización consta con certeza o termina en la consulta; un fin desconocido no la prolonga.
    const ini = inicioDe(v.inicio ?? (v.desde !== null ? { anio: v.desde, precision: 'anio' } : null));
    // Con fin desconocido, la organización consta al menos mientras tuvo una sede documentada (constatación = fin de su última fase documentada).
    const ultimaFase = (o.fasesSede ?? []).filter((f) => f.estado === 'documentada').map((f) => extremoDePublicado(f.fin)).flatMap((x) => (x && (x.tipo === 'documentado' || x.tipo === 'transformacion') ? [x.cotas.lo] : [])).sort().pop();
    const finOrg: Extremo = extremoDePublicado(v.fin)?.tipo === 'desconocido' && ultimaFase ? { tipo: 'continuidad_documentada', constatacion: { lo: ultimaFase, hi: ultimaFase, precision: 'dia' }, segun: 'última sede documentada' }
      : extremoDePublicado(v.fin) ?? (v.hasta !== null ? { tipo: 'documentado', cotas: cotasDeAnio(v.hasta), segun: '' } : { tipo: 'desconocido', motivo: 'sin_fin' });
    const vo = evaluarVigencia(ini, finOrg, fecha.desde, fecha.hasta);
    if (v.regla !== 'por_fases_de_sede' && (vo.estado === 'cierta' || vo.motivo === 'fin_en_la_consulta' || vo.motivo === 'inicio_en_la_consulta')) sinUbicar.push({ nombre: o.nombre, detalle: 'Sede desconocida en esta fecha: no se dibuja ni se extiende la de otra fase.' });
  }
  return out;
}

/** LEGADO (E18): consulta por años. Equivale a `capasEnConsulta` con el período [1-I-desde, 31-XII-hasta]. */
export function capasEnFecha(doc: TerritoriosDoc, rango: RangoMapa | null, ctx: ContextoEscena): CapasHistoricas {
  return capasEnConsulta(doc, rango ? rangoAFecha(rango) : null, ctx);
}

/**
 * E19 · Qué se dibuja para una fecha consultada (la MISMA que la del resolutor administrativo). Puro: depende solo de (documento, fecha, contexto).
 *  · Ubicaciones: vigencia con la precisión de sus fechas; un traslado es una TRANSFORMACIÓN (la identidad sigue en la ubicación siguiente); un
 *    abandono, una terminación; sin fin registrado, la continuidad queda SIN CLASIFICAR (se muestra como contexto marcado, nunca «hasta 2026»).
 *  · Sedes: la sede registrada vale mientras la organización esté vigente y no medie un cambio documentado que afecte a su entidad; cede su lugar
 *    SOLO a la atribución de su propia entidad (sin corte global en 1862).
 *  · Vínculos: nunca futuros; los de organizaciones exigen sus dos sedes en el mapa.
 */
export function capasEnConsulta(doc: TerritoriosDoc, fecha: FechaMapa | null, ctx: ContextoEscena): CapasHistoricas {
  if (!fecha) return CAPAS_VACIAS;
  const enSecuencia = (id?: string) => !!id && !!ctx.sceneId && !!doc.secuencias.find((s) => s.id === id)?.escenas.includes(ctx.sceneId);
  const ciudades: CiudadEnMapa[] = [];
  const sinUbicar: CapasHistoricas['sinUbicar'] = [];
  const ausencias: AusenciaMapa[] = [];
  for (const a of doc.asentamientos) {
    if (!a.ubicaciones.length) {
      // Sin punto: se nombra en la leyenda si la escena lo cuenta o si su vigencia (fechada) alcanza la consulta; nunca después de su fin.
      const ini = a.vigenciaSinPunto?.desde ? { tipo: 'documentado' as const, cotas: cotasDeFechaCitada(a.vigenciaSinPunto.desde), segun: '' } : inicioDe(a.vigencia.desde !== null ? { anio: a.vigencia.desde, precision: 'anio' } : null);
      const finX = extremoDePublicado(a.vigenciaSinPunto?.fin) ?? (a.vigencia.hasta !== null ? { tipo: 'documentado' as const, cotas: cotasDeAnio(a.vigencia.hasta), segun: '' } : { tipo: 'desconocido' as const, motivo: 'sin_fin' });
      const v = evaluarVigencia(ini, finX, fecha.desde, fecha.hasta);
      const nombrado = !!a.origen.evento && ctx.eventos.has(a.origen.evento);
      // Con extremos fechados (inicio y fin documentados) se nombra en toda su vigencia, transición incluida; sin fin, solo si la escena lo cuenta.
      const fechado = finX.tipo === 'documentado';
      if (v.estado !== 'fuera' && v.estado !== 'desconocida' && (nombrado || (fechado && (!!a.vigenciaSinPunto || a.vigencia.hasta !== null)))) sinUbicar.push({ nombre: a.nombre, detalle: a.sinPunto ?? 'Sin punto registrado.' });
      ausencias.push({ id: a.id, tipo: 'asentamiento', motivo: 'sin_punto_registrado', detalle: a.sinPunto });
      continue;
    }
    a.ubicaciones.forEach((u, i) => {
      if (!u.punto || !u.desde) { ausencias.push({ id: `${a.id}:${i}`, tipo: 'asentamiento', motivo: 'sin_punto_registrado' }); return; }
      const { inicio, fin } = extremosDeUbicacion(u, i === a.ubicaciones.length - 1);
      const v = evaluarVigencia(inicio, fin, fecha.desde, fecha.hasta);
      let estado: EstadoVigencia;
      if (v.estado === 'fuera') {
        if (inicio.tipo === 'documentado' && inicio.cotas.lo > fecha.hasta) { ausencias.push({ id: `${a.id}:${i}`, tipo: 'asentamiento', motivo: 'futuro_respecto_de_la_consulta' }); return; }
        if (!enSecuencia(a.secuencia)) { ausencias.push({ id: `${a.id}:${i}`, tipo: 'asentamiento', motivo: 'terminado_antes_de_la_consulta', detalle: u.hasta?.motivo ?? undefined }); return; }
        estado = 'antecedente';
      } else if (v.estado === 'desconocida') { ausencias.push({ id: `${a.id}:${i}`, tipo: 'asentamiento', motivo: 'transicion_incierta' }); return; }
      else estado = v.estado === 'posible' && (v.motivo === 'fin_en_la_consulta') ? 'transicion' : 'vigente';
      // La capa de localizaciones ya dibuja el lugar de la escena (sus hipótesis y referencias): no se duplica.
      if (estado !== 'antecedente' && a.lugarCatalogo && ctx.lugaresEnEscena.has(a.lugarCatalogo)) return;
      const puntoId = u.punto.procedencia.id;
      ciudades.push({
        key: `${a.id}:${i}`, asentamiento: a.id, rotulo: u.rotulo, lon: u.punto.lon, lat: u.punto.lat, clase: u.punto.clase, prioridad: a.prioridad,
        estado, motivoFin: u.hasta?.motivo ?? null, desde: u.desde.anio, hasta: u.hasta?.anio ?? null,
        bajoAcontecimiento: u.punto.procedencia.archivo === 'narrative/camara.json' && ctx.puntosDeAcontecimiento.has(puntoId), puntoId,
        vigencia: v, continuidad: fin.tipo === 'desconocido' ? 'sin_clasificar' : fin.tipo === 'transformacion' ? 'trasladada' : fin.tipo === 'continuidad_documentada' || fin.tipo === 'fuera_del_alcance_verificado' ? 'documentada' : 'terminada',
        identidad: a.identidad ?? a.id, ...(a.continuidadIdentidad ? { continuidadIdentidad: a.continuidadIdentidad } : {}),
      });
    });
  }

  const representacion = ctx.representacion;
  const cedidas: string[] = [];
  // E19: sin mapa de representación (llamada legada) se conserva la regla E18 (cesión global); con él, la cesión es por entidad.
  const cedidaGlobal = !representacion && (ctx.atribucion || ISO(doc.traspasoAEstados.anio) <= fecha.desde);
  let organizaciones: OrganizacionEnMapa[] = [];
  if (!cedidaGlobal) {
    for (const o of doc.organizaciones) {
      const v = o.vigencia;
      if (!o.sede.punto) continue;
      if (o.fasesSede?.length) { organizaciones.push(...sedesPorFases(o, fecha, ctx, ausencias, sinUbicar, cedidas, representacion)); continue; }
      // E19 tanda 2: sin fases propias, la sede registrada es UNA fase con la fecha registrada de la entidad y su precisión (día, mes o año).
      if (v.regla !== 'solo_con_referencia' && (v as { inicioRegistrado?: string }).inicioRegistrado) {
        organizaciones.push(...sedesPorFases({ ...o, fasesSede: [faseRegistrada(o)] }, fecha, ctx, ausencias, sinUbicar, cedidas, representacion));
        continue;
      }
      let show: boolean;
      if (v.regla === 'solo_con_referencia') show = ctx.entidades.has(o.entidad) && (v.desde === null || ISO(v.desde) <= fecha.hasta);
      else show = v.desde !== null && solapaAnios(v.desde, v.hasta, fecha);
      if (!show) { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: v.desde !== null && ISO(v.desde) > fecha.hasta ? 'futuro_respecto_de_la_consulta' : v.regla === 'solo_con_referencia' ? 'fin_desconocido' : 'terminado_antes_de_la_consulta' }); continue; }
      // Una organización «continua» enlazada al catálogo solo se afirma dentro de su alcance; fuera, nada (null ≠ «hasta hoy»).
      if (o.catalogo && v.regla === 'continua' && fecha.desde > o.catalogo.alcance.hasta) { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'fuera_del_alcance_verificado' }); continue; }
      // La sede registrada se sostiene hasta el primer cambio documentado de su entidad posterior al inicio de la organización.
      const corte = o.catalogo?.cambios.find((c) => c.lo !== null && v.desde !== null && c.lo > ISO(v.desde));
      if (corte && corte.hi !== null && corte.hi <= fecha.desde) { ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'sede_no_sustentada_en_la_fecha', detalle: corte.cambio }); continue; }
      if (o.entidadEstados && representacion?.get(o.entidadEstados) === 'atribucion') { cedidas.push(o.entidad); ausencias.push({ id: o.entidad, tipo: 'organizacion', motivo: 'sustituido_por_representacion_de_la_entidad', detalle: o.entidadEstados }); continue; }
      const sedeEnTransicion = corte && corte.lo! <= fecha.hasta ? corte.cambio : undefined;
      organizaciones.push({
        entidad: o.entidad, rotulo: o.rotulo, nombre: o.nombre, nivel: o.nivel, prioridad: o.prioridad, lon: o.sede.punto.lon, lat: o.sede.punto.lat,
        sede: o.sede.punto.procedencia.id, estado: (v.hasta !== null && ISO(v.hasta) <= fecha.hasta) || sedeEnTransicion ? 'transicion' : 'vigente', plan: o.nivel === 'plan', nota: o.sede.nota,
        ...(sedeEnTransicion ? { sedeEnTransicion } : {}), sedeEstado: o.nivel === 'plan' ? 'proyectada' : 'documentada',
      });
    }
    // Una fase que sustituye a otra (Estado de Buenos Aires ↔ Provincia de Buenos Aires) la reemplaza solo si cubre todo el comienzo de la consulta;
    // si la consulta empieza antes de la fase, ambas se nombran.
    const replaced = new Set(organizaciones.flatMap((o) => {
      const src = doc.organizaciones.find((x) => x.entidad === o.entidad);
      return src?.sustituye && src.vigencia.desde !== null && ISO(src.vigencia.desde) <= fecha.desde ? [src.sustituye] : [];
    }));
    organizaciones = organizaciones.filter((o) => !replaced.has(o.entidad));
    for (const s of doc.organizacionesSinUbicar) {
      const documented = s.desde !== null && s.hasta !== null && solapaAnios(s.desde, s.hasta, fecha);
      const enCatalogo = !!s.catalogo && fecha.desde >= s.catalogo.alcance.desde && fecha.hasta <= s.catalogo.alcance.hasta;
      if (s.entidadEstados && representacion?.get(s.entidadEstados) === 'atribucion') continue;
      if (ctx.entidades.has(s.entidad) || documented || (enCatalogo && s.desde !== null && ISO(s.desde) <= fecha.hasta)) sinUbicar.push({ nombre: s.nombre, detalle: s.detalle });
    }
  }

  const conexiones: ConexionEnMapa[] = [];
  for (const c of doc.conexiones) {
    if (ISO(c.fecha.desde) > fecha.hasta) { ausencias.push({ id: c.id, tipo: 'conexion', motivo: 'futuro_respecto_de_la_consulta' }); continue; } // nada futuro, también al retroceder
    const inScene = c.eventos.some((k) => ctx.eventos.has(k));
    const red = c.red ? doc.redes.find((r) => r.id === c.red) : undefined;
    const inWindow = !!red && solapaAnios(red.ventana.desde, red.ventana.hasta, fecha);
    if (!inWindow && !(inScene && ISO(c.fecha.hasta, true) >= fecha.desde)) continue;
    if (!c.dibujable || !c.origen?.punto || !c.destino?.punto) {
      if (inScene) sinUbicar.push({ nombre: `${c.origen?.rotulo ?? '?'} → ${c.destino?.rotulo ?? '?'}`, detalle: c.motivoNoDibujable ?? 'Sin punto registrado.' });
      ausencias.push({ id: c.id, tipo: 'conexion', motivo: 'sin_punto_registrado' });
      continue;
    }
    // Los vínculos de organizaciones requieren que ambas estén en el mapa en la fecha.
    if (c.origen.organizacion && (cedidaGlobal || !organizaciones.some((o) => o.entidad === c.origen!.organizacion))) continue;
    if (c.destino.organizacion && (cedidaGlobal || !organizaciones.some((o) => o.entidad === c.destino!.organizacion))) continue;
    conexiones.push({
      id: c.id, tipo: c.tipo, red: c.red, desde: [c.origen.punto.lon, c.origen.punto.lat], hasta: [c.destino.punto.lon, c.destino.punto.lat],
      rotuloOrigen: c.origen.rotulo, rotuloDestino: c.destino.rotulo, anio: c.fecha.desde === c.fecha.hasta ? String(c.fecha.desde) : `${c.fecha.desde}–${c.fecha.hasta}`,
      enfasis: inScene ? 'escena' : 'red', advertencia: c.advertencia,
    });
  }

  const categorias = new Set<CategoriaLeyenda>();
  for (const c of ciudades) {
    categorias.add(c.clase === 'region_documentada' ? 'region_documentada' : c.estado === 'vigente' ? 'ciudad_vigente' : 'ciudad_atenuada');
    if (c.estado === 'vigente' && c.continuidad === 'sin_clasificar' && c.vigencia.motivo === 'fin_desconocido' && c.clase !== 'region_documentada') categorias.add('continuidad_sin_clasificar');
  }
  for (const o of organizaciones) categorias.add(o.plan ? 'organizacion_plan' : o.sedeEstado === 'posible' ? 'sede_posible' : 'organizacion');
  for (const c of conexiones) categorias.add(c.tipo === 'vinculo_red' ? 'vinculo_red' : c.tipo === 'traslado' ? 'traslado' : 'separacion');
  if (sinUbicar.length) categorias.add('sin_ubicar');
  const redes = doc.redes.filter((r) => conexiones.some((c) => c.red === r.id)).map((r) => ({ id: r.id, rotulo: r.rotulo, nota: r.nota }));
  const seen = new Set<string>();
  const sinUbicarUnicos = sinUbicar.filter((x) => (seen.has(x.nombre) ? false : (seen.add(x.nombre), true)));
  return { ciudades, organizaciones, conexiones, sinUbicar: sinUbicarUnicos, redes, categorias: [...categorias], cedidaAEstados: cedidaGlobal || cedidas.length > 0, cedidas, ausencias, fecha };
}

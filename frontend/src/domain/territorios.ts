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
export interface FechaCitada { anio: number; motivo?: 'traslado' | 'abandono'; segun: string; valorCitado: string }
export interface UbicacionT { rotulo: string; desde: FechaCitada | null; hasta: FechaCitada | null; punto: PuntoT | null }
export interface AsentamientoT {
  id: string; nombre: string; nombreFundacional: string | null; naturaleza: string; prioridad: number;
  secuencia?: string; lugarCatalogo?: string;
  origen: { evento: string; tipo: string; fecha: string | null };
  grado: Grado; representacion: Representacion; exacta: false;
  vigencia: { desde: number; hasta: number | null; fin: 'traslado' | 'abandono' | null };
  certeza: string; ubicaciones: UbicacionT[]; fuentes: string[]; sinPunto?: string; advertencia: string;
}
export interface OrganizacionT {
  entidad: string; nombre: string; rotulo: string; tipo: string; nivel: string; prioridad: number;
  grado: Grado; representacion: Representacion; exacta: false;
  sede: { texto: string; punto: PuntoT | null; nota?: string };
  vigencia: { desde: number | null; hasta: number | null; regla: 'documentada' | 'continua' | 'solo_con_referencia'; motivo?: string };
  sustituye?: string; reclamo: string | null; certeza: string; fuentes: string[]; limitaciones: string; eventos: string[]; advertencia: string;
  descripcionDocumental?: string;
}
export interface ExtremoT { rotulo: string; punto: PuntoT | null; asentamiento?: string; organizacion?: string }
export type TipoConexion = 'vinculo_red' | 'traslado' | 'separacion' | 'dependencia';
export interface ConexionT {
  id: string; tipo: TipoConexion; red?: string; evento: string; eventos: string[];
  fecha: { desde: number; hasta: number; texto: string };
  origen: ExtremoT | null; destino: ExtremoT | null;
  grado: Grado; representacion: Representacion; itinerario: 'desconocido'; exacta: false;
  dibujable: boolean; motivoNoDibujable?: string; certeza: string; fuentes: string[]; advertencia: string;
}
export interface TerritoriosDoc {
  schemaVersion: 1; role: 'historical_territories_layers'; warning: string;
  traspasoAEstados: { anio: number; segun: string; nota: string };
  asentamientos: AsentamientoT[]; organizaciones: OrganizacionT[];
  organizacionesSinUbicar: Array<{ entidad: string; nombre: string; desde: number | null; hasta: number | null; motivo: string; detalle: string; eventos: string[] }>;
  redes: Array<{ id: string; nombre: string; rotulo: string; nota: string; ventana: { desde: number; hasta: number } }>;
  conexiones: ConexionT[];
  secuencias: Array<{ id: string; escenas: string[] }>;
}

/* ───────────────────────── Validación del contrato ───────────────────────── */

const REP_A: Representacion[] = ['delimitacion_documentada', 'delimitacion_reconstruida'];
const REP_B: Representacion[] = ['area_aproximada', 'etiqueta_regional'];
const REP_C: Representacion[] = ['etiqueta_en_sede', 'punto_de_referencia', 'arco_esquematico', 'sin_representacion'];
const CLASES: ClasePunto[] = ['referencia_contemporanea', 'emplazamiento_comprobado', 'region_documentada'];
const ARCHIVOS = ['narrative/camara.json', 'localizaciones/catalogo.json'];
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

/* ───────────────────────── Vigencia: qué se dibuja en una fecha ───────────────────────── */

/** Años (inclusivos) que cuenta la selección. `null` = sin fecha (p. ej. «Antes de la colonización»): no se dibuja nada de época. */
export interface RangoMapa { desde: number; hasta: number }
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
  /** Se dibuja una atribución reconstruida (grado A): las sedes de grado C ceden su lugar. */
  atribucion: boolean;
}
export type EstadoVigencia = 'vigente' | 'transicion' | 'antecedente';
export interface CiudadEnMapa {
  key: string; asentamiento: string; rotulo: string; lon: number; lat: number; clase: ClasePunto; prioridad: number;
  estado: EstadoVigencia; motivoFin: 'traslado' | 'abandono' | null; desde: number; hasta: number | null;
  bajoAcontecimiento: boolean; puntoId: string;
}
export interface OrganizacionEnMapa {
  entidad: string; rotulo: string; nombre: string; nivel: string; prioridad: number; lon: number; lat: number; sede: string;
  estado: Exclude<EstadoVigencia, 'antecedente'>; plan: boolean; nota?: string;
}
export interface ConexionEnMapa {
  id: string; tipo: TipoConexion; red?: string; desde: [number, number]; hasta: [number, number];
  rotuloOrigen: string; rotuloDestino: string; anio: string; enfasis: 'escena' | 'red'; advertencia: string;
}
export type CategoriaLeyenda =
  | 'ciudad_vigente' | 'ciudad_atenuada' | 'region_documentada' | 'organizacion' | 'organizacion_plan'
  | 'vinculo_red' | 'traslado' | 'separacion' | 'sin_ubicar';
export interface CapasHistoricas {
  ciudades: CiudadEnMapa[];
  organizaciones: OrganizacionEnMapa[];
  conexiones: ConexionEnMapa[];
  /** Lo vigente en la fecha que no se puede ubicar (sin punto registrado): se nombra en la leyenda completa. */
  sinUbicar: Array<{ nombre: string; detalle: string }>;
  redes: Array<{ id: string; rotulo: string; nota: string }>;
  categorias: CategoriaLeyenda[];
  /** La capa de organizaciones cedió su lugar a la atribución reconstruida (o al catálogo de estados desde su alcance). */
  cedidaAEstados: boolean;
}
export const CAPAS_VACIAS: CapasHistoricas = { ciudades: [], organizaciones: [], conexiones: [], sinUbicar: [], redes: [], categorias: [], cedidaAEstados: false };

const overlaps = (a: number, b: number | null, r: RangoMapa) => a <= r.hasta && (b === null || b >= r.desde);

export function capasEnFecha(doc: TerritoriosDoc, rango: RangoMapa | null, ctx: ContextoEscena): CapasHistoricas {
  if (!rango) return CAPAS_VACIAS;
  const enSecuencia = (id?: string) => !!id && !!ctx.sceneId && !!doc.secuencias.find((s) => s.id === id)?.escenas.includes(ctx.sceneId);
  const ciudades: CiudadEnMapa[] = [];
  const sinUbicar: CapasHistoricas['sinUbicar'] = [];
  for (const a of doc.asentamientos) {
    if (!a.ubicaciones.length) {
      if (ctx.eventos.has(a.origen.evento) && a.vigencia.desde <= rango.hasta) sinUbicar.push({ nombre: a.nombre, detalle: a.sinPunto ?? 'Sin punto registrado.' });
      continue;
    }
    a.ubicaciones.forEach((u, i) => {
      if (!u.punto || !u.desde) return;
      const ini = u.desde.anio;
      const fin = u.hasta?.anio ?? null;
      if (ini > rango.hasta) return; // nunca antes de su fundación o primera referencia
      let estado: EstadoVigencia;
      if (fin !== null && fin < rango.desde) {
        if (!enSecuencia(a.secuencia)) return; // trasladada o abandonada: no queda activa
        estado = 'antecedente';
      } else estado = fin !== null && fin <= rango.hasta ? 'transicion' : 'vigente';
      // La capa de localizaciones ya dibuja el lugar de la escena (sus hipótesis y referencias): no se duplica.
      if (estado !== 'antecedente' && a.lugarCatalogo && ctx.lugaresEnEscena.has(a.lugarCatalogo)) return;
      const puntoId = u.punto.procedencia.id;
      ciudades.push({
        key: `${a.id}:${i}`, asentamiento: a.id, rotulo: u.rotulo, lon: u.punto.lon, lat: u.punto.lat, clase: u.punto.clase, prioridad: a.prioridad,
        estado, motivoFin: u.hasta?.motivo ?? null, desde: ini, hasta: fin,
        bajoAcontecimiento: u.punto.procedencia.archivo === 'narrative/camara.json' && ctx.puntosDeAcontecimiento.has(puntoId), puntoId,
      });
    });
  }

  const cedida = ctx.atribucion || rango.desde >= doc.traspasoAEstados.anio;
  let organizaciones: OrganizacionEnMapa[] = [];
  if (!cedida) {
    for (const o of doc.organizaciones) {
      const v = o.vigencia;
      if (!o.sede.punto) continue;
      let show = false;
      if (v.regla === 'solo_con_referencia') show = ctx.entidades.has(o.entidad) && (v.desde === null || v.desde <= rango.hasta);
      else show = v.desde !== null && overlaps(v.desde, v.hasta, rango);
      if (!show) continue;
      organizaciones.push({
        entidad: o.entidad, rotulo: o.rotulo, nombre: o.nombre, nivel: o.nivel, prioridad: o.prioridad, lon: o.sede.punto.lon, lat: o.sede.punto.lat,
        sede: o.sede.punto.procedencia.id, estado: v.hasta !== null && v.hasta <= rango.hasta ? 'transicion' : 'vigente', plan: o.nivel === 'plan', nota: o.sede.nota,
      });
    }
    // Una fase que sustituye a otra (Estado de Buenos Aires ↔ Provincia de Buenos Aires) la reemplaza solo si cubre todo el comienzo del rango;
    // si el rango empieza antes de la fase, ambas se nombran.
    const replaced = new Set(organizaciones.flatMap((o) => {
      const src = doc.organizaciones.find((x) => x.entidad === o.entidad);
      return src?.sustituye && src.vigencia.desde !== null && src.vigencia.desde <= rango.desde ? [src.sustituye] : [];
    }));
    organizaciones = organizaciones.filter((o) => !replaced.has(o.entidad));
    for (const s of doc.organizacionesSinUbicar) {
      const documented = s.desde !== null && s.hasta !== null && overlaps(s.desde, s.hasta, rango);
      if (ctx.entidades.has(s.entidad) || documented) sinUbicar.push({ nombre: s.nombre, detalle: s.detalle });
    }
  }

  const conexiones: ConexionEnMapa[] = [];
  for (const c of doc.conexiones) {
    if (c.fecha.desde > rango.hasta) continue; // nada futuro, también al retroceder
    const inScene = c.eventos.some((k) => ctx.eventos.has(k));
    const red = c.red ? doc.redes.find((r) => r.id === c.red) : undefined;
    const inWindow = !!red && overlaps(red.ventana.desde, red.ventana.hasta, rango);
    if (!inWindow && !(inScene && c.fecha.hasta >= rango.desde)) continue;
    if (!c.dibujable || !c.origen?.punto || !c.destino?.punto) {
      if (inScene) sinUbicar.push({ nombre: `${c.origen?.rotulo ?? '?'} → ${c.destino?.rotulo ?? '?'}`, detalle: c.motivoNoDibujable ?? 'Sin punto registrado.' });
      continue;
    }
    // Los vínculos de organizaciones requieren que ambas estén en el mapa en la fecha (si la capa cedió su lugar, no se dibujan).
    if (c.origen.organizacion && (cedida || !organizaciones.some((o) => o.entidad === c.origen!.organizacion))) continue;
    if (c.destino.organizacion && (cedida || !organizaciones.some((o) => o.entidad === c.destino!.organizacion))) continue;
    conexiones.push({
      id: c.id, tipo: c.tipo, red: c.red, desde: [c.origen.punto.lon, c.origen.punto.lat], hasta: [c.destino.punto.lon, c.destino.punto.lat],
      rotuloOrigen: c.origen.rotulo, rotuloDestino: c.destino.rotulo, anio: c.fecha.desde === c.fecha.hasta ? String(c.fecha.desde) : `${c.fecha.desde}–${c.fecha.hasta}`,
      enfasis: inScene ? 'escena' : 'red', advertencia: c.advertencia,
    });
  }

  const categorias = new Set<CategoriaLeyenda>();
  for (const c of ciudades) categorias.add(c.clase === 'region_documentada' ? 'region_documentada' : c.estado === 'vigente' ? 'ciudad_vigente' : 'ciudad_atenuada');
  for (const o of organizaciones) categorias.add(o.plan ? 'organizacion_plan' : 'organizacion');
  for (const c of conexiones) categorias.add(c.tipo === 'vinculo_red' ? 'vinculo_red' : c.tipo === 'traslado' ? 'traslado' : 'separacion');
  if (sinUbicar.length) categorias.add('sin_ubicar');
  const redes = doc.redes.filter((r) => conexiones.some((c) => c.red === r.id)).map((r) => ({ id: r.id, rotulo: r.rotulo, nota: r.nota }));
  const seen = new Set<string>();
  const sinUbicarUnicos = sinUbicar.filter((x) => (seen.has(x.nombre) ? false : (seen.add(x.nombre), true)));
  return { ciudades, organizaciones, conexiones, sinUbicar: sinUbicarUnicos, redes, categorias: [...categorias], cedidaAEstados: cedida };
}

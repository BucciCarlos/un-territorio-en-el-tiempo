import { comparar, copiar, indicesDe, planoDe } from './catalogo';
import type { Indices, RangoEstado } from './catalogo';
import { fechaCatACotas, fechaEstadoAConsulta, ordinal, validarRango } from './dates';
import { construirLeyenda } from './leyenda';
import { ContratoParcialDesconocido, ProxyParcialNoHabilitado } from './types';
import type {
  Aviso, CatalogoIndexado, CambioCat, CambioResumen, CondicionParcial, ConsultaEstado, ControlEnFecha, DecisionMarco, DecisionParcial,
  EntidadEnFecha, EntidadParcial, EstadoCat, EstadoEnFecha, EstadosDoc, FuenteEnFecha, GeometriaCat, GrupoParcial, Impedimento,
  MotivoParcial, MotivoSinDibujo, PortadorCat, ResultadoEstado, TiemposDoc, TramoAplicable,
} from './types';

const intersecta = (a: number, b: number, c: number, d: number) => a <= d && c <= b;
const contiene = (a: number | null, b: number | null, q1: number, q2: number) => a !== null && b !== null && a <= q1 && q2 <= b;
const vacio = (motivo: MotivoSinDibujo): DecisionMarco => ({ politica: 'marco_completo', aplicable: false, portador: null, grupos: [], motivoSinDibujo: motivo, impedimentos: [], candidatos: [] });
const exento = (s: EstadoCat | EstadoEnFecha) => s.condicion === 'parte_de_otra_entidad' || s.condicion === 'sin_atribucion';
/** Las cotas de un año sin operativo verificado no acreditan observación en cada uno de sus días. */
const observacionVerificada = (p: PortadorCat, desde: string, hasta: string) =>
  p.fechaCorte.fechaVerificada && p.fechaCorte.desde <= desde && hasta <= p.fechaCorte.hasta;

function fuente(doc: EstadosDoc, indices: Indices, f: EstadoCat['fuentes'][number]): FuenteEnFecha {
  const n = doc.normas[f.ref]!;
  const restringida = indices.referenciasRetenidas.has(f.ref);
  return {
    ref: f.ref, titulo: n.titulo, url: n.url_oficial, relacion: f.relacion,
    ...(f.localizador === undefined ? {} : { localizador: f.localizador }),
    lecturaOficial: n.textoOficialLeido ? 'texto' : n.fichaOficialLeida ? 'ficha' : 'ninguna',
    restringida, ...(restringida ? { motivoRestriccion: 'retencion-editorial' as const } : {}),
  };
}
function resumen(c: CambioCat): CambioResumen {
  return { id: c.id, titulo: c.titulo, fecha: c.fecha, ...(c.conflicto ? { conflicto: c.conflicto } : {}), restringido: !!c.restricciones?.length };
}

/** Los controles conservan sus ámbitos documentales: no se convierten en colores ni soberanía. */
function controles(s: EstadoCat, r: RangoEstado, q1: number, q2: number, estadoCierto: boolean): ControlEnFecha[] | 'no_evaluado' {
  if (!Array.isArray(s.control)) return 'no_evaluado';
  const ranges = s.control.map(c => {
    const a = c.desde === 'inicio_estado' ? null : fechaCatACotas(c.desde);
    const b = c.hasta === 'fin_estado' ? null : fechaCatACotas(c.hasta);
    return {
      c,
      lo: a === null ? r.posibleDesde : a.lo === null ? r.posibleDesde : ordinal(a.lo),
      hi: b === null ? r.posibleHasta : b.hi === null ? r.posibleHasta : ordinal(b.hi),
      certainLo: a === null ? r.ciertoDesde : a.hi === null ? null : ordinal(a.hi),
      certainHi: b === null ? r.ciertoHasta : b.lo === null ? null : ordinal(b.lo),
      start: a?.lo !== null && a?.lo === a?.hi ? a?.lo : undefined,
      end: b?.lo !== null && b?.lo === b?.hi ? b?.lo : undefined,
    };
  });
  return ranges.filter(x => intersecta(x.lo, x.hi, q1, q2)).map(x => {
    const compartido = ranges.some(y => y !== x && [x.start && x.start === y.end ? x.start : null, x.end && x.end === y.start ? x.end : null]
      .some(d => d && q1 <= ordinal(d) && ordinal(d) <= q2));
    return {
      agente: x.c.agente, tipo: x.c.tipo, ambito: x.c.ambito, certeza: x.c.certeza,
      desde: x.c.desde, hasta: x.c.hasta,
      fuentes: x.c.fuentes.map(f => ({ ...(f.evento ? { evento: f.evento } : {}), ...(f.ref ? { ref: f.ref } : {}) })),
      vigencia: estadoCierto && !compartido && contiene(x.certainLo, x.certainHi, q1, q2) ? 'cierta' : 'posible',
    };
  });
}

function entidadesEnFecha(doc: EstadosDoc, indices: Indices, q1: number, q2: number, avisos: Aviso[]): EntidadEnFecha[] {
  const entidades = new Map<string, EntidadEnFecha>();
  for (const s of [...doc.estados].sort((a, b) => comparar(a.id, b.id))) {
    const r = indices.rangos.get(s.id)!;
    if (!intersecta(r.posibleDesde, r.posibleHasta, q1, q2)) continue;
    const cambios = [s.vigencia.desde, s.vigencia.hasta].flatMap(ref => 'cambio' in ref ? [indices.cambios.get(ref.cambio)!] : []);
    const conflictos = doc.conflictos.filter(c => c.afecta.estados.includes(s.id) || cambios.some(x => c.afecta.cambios.includes(x.id) || x.conflicto === c.id));
    // Un conflicto con candidatas abarca también los días intermedios; no se elige una de ellas.
    const abiertos = conflictos.filter(c => c.resolucion === 'abierta' && cambios.some(x => {
      if (!c.afecta.cambios.includes(x.id) && x.conflicto !== c.id) return false;
      const f = x.fecha;
      if (!('candidatas' in f) || !f.candidatas?.length) return false;
      const dias = f.candidatas.map(ordinal);
      return intersecta(Math.min(...dias), Math.max(...dias), q1, q2);
    }));
    const tieneTramo = r.ciertoDesde !== null && r.ciertoHasta !== null && r.ciertoDesde <= r.ciertoHasta;
    const cierta = !abiertos.length && contiene(r.ciertoDesde, r.ciertoHasta, q1, q2);
    const estado: EstadoEnFecha = {
      estadoId: s.id, nombre: s.nombre, condicion: s.condicion, etiquetaCondicion: s.etiquetaCondicion,
      plano: planoDe(doc, s.condicion), vigencia: cierta ? 'cierta' : 'posible',
      ...(!cierta ? { motivoPosible: tieneTramo ? 'transicion_dentro_de_la_consulta' as const : 'sin_tramo_cierto' as const } : {}),
      certeza: s.certeza, ...(s.organizacion ? { organizacion: s.organizacion } : {}), ...(s.dentroDe ? { dentroDe: s.dentroDe } : {}),
      fuentes: s.fuentes.map(f => fuente(doc, indices, f)), limitaciones: s.limitaciones.map(id => ({ id, texto: doc.limitaciones[id]! })),
      cambios: {
        ...('cambio' in s.vigencia.desde ? { desde: resumen(indices.cambios.get(s.vigencia.desde.cambio)!) } : {}),
        ...('cambio' in s.vigencia.hasta ? { hasta: resumen(indices.cambios.get(s.vigencia.hasta.cambio)!) } : {}),
      }, conflictos: conflictos.map(c => c.id).sort(comparar), geometriaDisponible: s.geometriaDisponible,
    };
    for (const c of abiertos) avisos.push({ codigo: 'conflicto_de_fecha_abierto', nivel: 'impide_dibujo', texto: `Conflicto de fecha abierto: ${c.titulo}. Se conservan las fechas candidatas.`, afecta: [c.id, s.id] });
    for (const c of conflictos.filter(x => x.resolucion === 'adoptada_provisional')) avisos.push({ codigo: 'conflicto_de_fecha_abierto', nivel: 'info', texto: `Resolución provisional documentada: ${c.titulo}.`, afecta: [c.id, s.id] });
    if (!cierta) avisos.push({ codigo: tieneTramo ? 'transicion_incierta' : 'estado_sin_tramo_cierto', nivel: 'impide_dibujo', texto: tieneTramo ? 'La fecha consultada alcanza una transición incierta; la condición se informa como posible.' : 'Las cotas documentadas no permiten acreditar un tramo cierto de este estado.', afecta: [s.id] });
    if (s.organizacion?.estado === 'creada_por_ley') avisos.push({ codigo: 'organizacion_por_ley_sin_instalacion', nivel: 'atencion', texto: 'La creación por ley no acredita la instalación de autoridades.', afecta: [s.id] });
    const control = controles(s, r, q1, q2, cierta);
    if (Array.isArray(control) && control.length) {
      if (control.some(c => c.agente !== 'Argentina' || c.tipo === 'administracion_de_facto')) avisos.push({ codigo: 'control_distinto_de_condicion', nivel: 'atencion', texto: 'La administración documentada se informa separada de la condición nominal y de la reclamación.', afecta: [s.entidad] });
      // La entidad documental reúne Malvinas, islas y sector antártico. Estas evidencias no abarcan todo ese conjunto.
      if (s.entidad === 'antartida-islas') avisos.push({ codigo: 'ambito_parcial_del_control', nivel: 'atencion', texto: 'La evidencia de control se limita al ámbito indicado; no se extiende a toda la entidad ni al sector antártico.', afecta: [s.entidad] });
    }
    let entidad = entidades.get(s.entidad);
    if (!entidad) {
      const e = doc.entidades[s.entidad]!;
      entidad = { entidad: s.entidad, nombre: e.nombre, tipo: e.tipo, vigencia: 'posible', estados: [], planos: { jurisdiccionNominal: null, nacionalSinOrganizacion: false, reclamacion: false, controlEfectivo: 'no_evaluado' }, dibujo: { dibujar: false } };
      entidades.set(s.entidad, entidad);
    }
    entidad.estados.push(estado);
    if (Array.isArray(control)) {
      if (!Array.isArray(entidad.planos.controlEfectivo)) entidad.planos.controlEfectivo = [];
      entidad.planos.controlEfectivo.push(...control);
    }
  }
  for (const e of entidades.values()) {
    const ciertos = e.estados.filter(s => s.vigencia === 'cierta');
    e.vigencia = ciertos.length === 1 ? 'cierta' : 'posible';
    const nominales = e.estados.filter(s => s.plano === 'jurisdiccion_nominal');
    // Nunca escoger arbitrariamente entre dos condiciones nominales posibles.
    e.planos.jurisdiccionNominal = nominales.length === 1 ? nominales[0]! : nominales.find(s => s.vigencia === 'cierta') ?? null;
    e.planos.nacionalSinOrganizacion = e.estados.some(s => s.plano === 'nacional_sin_organizacion');
    e.planos.reclamacion = e.estados.some(s => s.plano === 'reclamacion');
    if (Array.isArray(e.planos.controlEfectivo)) e.planos.controlEfectivo = [...new Map(e.planos.controlEfectivo.map(c => [JSON.stringify(c), c])).values()];
  }
  return [...entidades.values()].sort((a, b) => comparar(a.tipo, b.tipo) || comparar(a.nombre, b.nombre) || comparar(a.entidad, b.entidad));
}

function geometriaVigente(g: GeometriaCat, desde: string, hasta: string): boolean {
  if (g.observadaEn.desde <= desde && hasta <= g.observadaEn.hasta) return true;
  const w = g.usoComoReferencia.ventana;
  return w.desde !== null && w.hasta !== null && w.desde <= desde && hasta <= w.hasta;
}

function elegirMarco(doc: EstadosDoc, indices: Indices, entidades: EntidadEnFecha[], desde: string, hasta: string): DecisionMarco {
  const q1 = ordinal(desde), q2 = ordinal(hasta);
  const ciertos = new Map(entidades.filter(e => e.vigencia === 'cierta').map(e => [e.entidad, e.estados.find(s => s.vigencia === 'cierta')!]));
  const candidatos = Object.entries(doc.portadores).sort(([a], [b]) => comparar(a, b)).map(([id, p]) => {
    const impedimentos: Impedimento[] = entidades.filter(e => e.vigencia === 'posible').map(e => ({ entidad: e.entidad, motivo: 'estado_posible_no_cierto', estados: e.estados.map(s => s.estadoId) }));
    for (const [entidad, s] of ciertos) {
      if (exento(s)) continue;
      if (!indices.estados.get(s.estadoId)!.geometria.some(g => g.portador === id && geometriaVigente(g, desde, hasta))) impedimentos.push({ entidad, motivo: 'estado_sin_geometria_en_el_portador', estados: [s.estadoId] });
    }
    const grupos = new Map<string, Array<{ estado: EstadoCat; geometria: GeometriaCat }>>();
    for (const owner of indices.grupos.get(id) ?? []) { const list = grupos.get(owner.geometria.grupo) ?? []; list.push(owner); grupos.set(owner.geometria.grupo, list); }
    for (const owners of grupos.values()) {
      if (!owners.some(({ estado, geometria }) => ciertos.get(estado.entidad)?.estadoId === estado.id && geometriaVigente(geometria, desde, hasta))) {
        const entidad = owners[0]!.estado.entidad;
        impedimentos.push({ entidad, motivo: 'grupo_de_otro_estado', estados: owners.map(x => x.estado.id).sort(comparar) });
      }
    }
    const distanciaDias = Math.max(ordinal(p.fechaCorte.desde) - q2, q1 - ordinal(p.fechaCorte.hasta), 0);
    return { portador: id, aplicable: entidades.length > 0 && impedimentos.length === 0, impedimentos, distanciaDias };
  });
  const ordenados = [...candidatos].sort((a, b) => a.distanciaDias - b.distanciaDias || doc.portadores[a.portador]!.corte - doc.portadores[b.portador]!.corte || comparar(a.portador, b.portador));
  const elegido = ordenados.find(c => c.aplicable);
  if (!elegido) {
    const mejor = [...ordenados].sort((a, b) => a.impedimentos.length - b.impedimentos.length)[0];
    const causaComun = candidatos.length > 0 && entidades.some(e => e.vigencia === 'posible'
      && candidatos.every(c => c.impedimentos.some(i => i.entidad === e.entidad && i.motivo === 'estado_posible_no_cierto')));
    const motivo = causaComun ? 'estado_posible_no_cierto' : 'sin_portador_para_el_estado';
    return { ...vacio(motivo), candidatos, impedimentos: mejor?.impedimentos ?? [] };
  }
  const p = doc.portadores[elegido.portador]!;
  const grupos = [...ciertos].flatMap(([entidad, s]) => exento(s) ? [] : indices.estados.get(s.estadoId)!.geometria
    .filter(g => g.portador === elegido.portador && geometriaVigente(g, desde, hasta)).map(g => {
      const control = entidades.find(e => e.entidad === entidad)!.planos.controlEfectivo;
      return { grupo: g.grupo, entidad, estadoId: s.estadoId, regla: g.regla, certezaLimites: g.certezaLimites, limitaciones: g.limitaciones, ...(Array.isArray(control) && control.length ? { control } : {}) };
    })).sort((a, b) => comparar(a.grupo, b.grupo));
  return {
    politica: 'marco_completo', aplicable: true, motivoSinDibujo: null, impedimentos: [], candidatos, grupos,
    portador: { id: elegido.portador, archivo: p.archivo, corte: p.corte, fechaCorte: p.fechaCorte, uso: observacionVerificada(p, desde, hasta) ? 'observacion_exacta' : 'referencia_condicionada', naturaleza: 'retrospectiva_censal', fronteraAcreditada: false },
  };
}

/* ───────────────────────── E19 · contrato parcial versionado ───────────────────────── */
/** Condiciones de selección del contrato `parcial-v1`, todas comprobadas por `elegirParcial` (no es un interruptor permisivo). */
export const CONDICIONES_PARCIAL_V1: readonly CondicionParcial[] = Object.freeze([
  'estado_cierto_en_toda_la_consulta', 'geometria_del_mismo_estado', 'aplicabilidad_declarada_cubre_la_consulta',
  'un_solo_portador_sin_mosaico', 'arcos_solo_entre_grupos_dibujados', 'supresion_de_la_entrada', 'sin_calculo_en_compilacion_publica',
]);
const CONTRATOS = new Set(['parcial-v1']);
const DIA = (n: number) => { // ordinal → ISO (inverso de `ordinal`)
  let y = Math.floor(n / 365.2425) + 1;
  while (ordinal(`${String(y).padStart(4, '0')}-01-01`) > n) y--;
  while (ordinal(`${String(y + 1).padStart(4, '0')}-01-01`) <= n) y++;
  let m = 1;
  while (m < 12 && ordinal(`${String(y).padStart(4, '0')}-${String(m + 1).padStart(2, '0')}-01`) <= n) m++;
  const d = n - ordinal(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-01`) + 1;
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

/** Ventanas de uso de un grupo: su observación más la referencia condicionada calculada o, si la hay, los tramos DECLARADOS (nunca la ventana del estado). */
function usosDeGrupo(g: GeometriaCat, verificada: boolean): Array<GrupoParcial['aplicabilidad']> {
  const obs = { desde: g.observadaEn.desde, hasta: g.observadaEn.hasta, cotaInferior: null, cotaSuperior: null };
  const a = g.aplicabilidad;
  if (a?.declarada) return [...(!verificada || g.reutilizacion ? [] : [obs]), ...(a.tramos ?? []).map((t) => ({ desde: t.desde, hasta: t.hasta, cotaInferior: null, cotaSuperior: t.continuaPorRegla ?? null, declarada: true, certezaEspacial: t.certezaEspacial, fundamento: t.fundamento }))];
  const ref = a?.referencia;
  return ref ? [{ desde: ref.desde, hasta: ref.hasta, cotaInferior: ref.cotaInferior, cotaSuperior: ref.cotaSuperior }]
    : verificada ? [{ ...obs, cotaInferior: a?.motivoSinReferencia?.cotaInferior ?? null, cotaSuperior: a?.motivoSinReferencia?.cotaSuperior ?? null }] : [];
}

function vacioParcial(motivo: MotivoParcial, entidades: EntidadEnFecha[] = []): DecisionParcial {
  return {
    contrato: 'parcial-v1', condiciones: CONDICIONES_PARCIAL_V1, portador: null, grupos: [], gruposConocidos: [], arcos: 'solo_entre_grupos_dibujados',
    entidades: entidades.map((e) => ({ entidad: e.entidad, nombre: e.nombre, representacion: 'sin_atribucion_dibujada', motivo, tramos: [] })),
    candidatos: [], motivoSinDibujo: motivo,
  };
}

/**
 * Resolución por entidad: cada jurisdicción conserva la mejor representación sustentable con independencia de las demás. Una entidad incierta o
 * sin geometría queda sin dibujar CON MOTIVO y no invalida a las otras. Se elige UN portador (el que dibuja más entidades con aplicabilidad
 * declarada; a igualdad, el más cercano y luego el de corte menor): no se forman mosaicos de portadores de fechas distintas.
 */
function elegirParcial(doc: EstadosDoc, indices: Indices, entidades: EntidadEnFecha[], desde: string, hasta: string, suprimidas: ReadonlySet<string> = new Set()): DecisionParcial {
  const q1 = ordinal(desde), q2 = ordinal(hasta);
  const ciertos = new Map(entidades.filter((e) => e.vigencia === 'cierta').map((e) => [e.entidad, e.estados.find((s) => s.vigencia === 'cierta')!]));
  const porPortador = new Map<string, GrupoParcial[]>();
  const tramos = new Map<string, TramoAplicable[]>();
  for (const [id] of Object.entries(doc.portadores).sort(([a], [b]) => comparar(a, b))) {
    const lista: GrupoParcial[] = [];
    for (const { estado, geometria: g } of indices.grupos.get(id) ?? []) {
      if (suprimidas.has(estado.entidad)) continue;
      const r = indices.rangos.get(estado.id)!;
      const usos = usosDeGrupo(g, doc.portadores[id]!.fechaCorte.fechaVerificada);
      for (const u of usos) {
        // Tramos parciales: intersección de la consulta, de cada uso del grupo y del tramo CIERTO de su estado.
        const lo = Math.max(q1, ordinal(u.desde), r.ciertoDesde ?? Infinity), hi = Math.min(q2, ordinal(u.hasta), r.ciertoHasta ?? -Infinity);
        if (lo > hi) continue;
        const obs = observacionVerificada(doc.portadores[id]!, DIA(lo), DIA(hi));
        const t = tramos.get(estado.entidad) ?? [];
        if (!t.some((x) => x.desde === DIA(lo) && x.hasta === DIA(hi) && x.portador === id && x.grupo === g.grupo)) t.push({ desde: DIA(lo), hasta: DIA(hi), portador: id, grupo: g.grupo, uso: obs ? 'observacion' : 'referencia_condicionada' });
        tramos.set(estado.entidad, t);
      }
      if (ciertos.get(estado.entidad)?.estadoId !== estado.id) continue;          // geometria_del_mismo_estado + estado_cierto
      const u = usos.find((x) => ordinal(x.desde) <= q1 && q2 <= ordinal(x.hasta));
      if (!u) continue;                                                          // aplicabilidad_declarada_cubre_la_consulta
      if (lista.some((x) => x.entidad === estado.entidad)) continue;              // una forma por entidad
      const obs = observacionVerificada(doc.portadores[id]!, desde, hasta);
      const control = entidades.find((e) => e.entidad === estado.entidad)!.planos.controlEfectivo;
      lista.push({
        grupo: g.grupo, entidad: estado.entidad, estadoId: estado.id, regla: g.regla, certezaLimites: g.certezaLimites, limitaciones: g.limitaciones,
        ...(Array.isArray(control) && control.length ? { control } : {}), uso: obs ? 'observacion' : 'referencia_condicionada', aplicabilidad: u,
        ...(g.reutilizacion ? { reutilizacion: g.reutilizacion } : {}),
      });
    }
    porPortador.set(id, lista.sort((x, y) => comparar(x.grupo, y.grupo)));
  }
  const candidatos = [...porPortador].map(([portador, grupos]) => {
    const p = doc.portadores[portador]!;
    return { portador, grupos: grupos.length, distanciaDias: Math.max(ordinal(p.fechaCorte.desde) - q2, q1 - ordinal(p.fechaCorte.hasta), 0) };
  });
  const elegido = [...candidatos].filter((c) => c.grupos > 0)
    .sort((a, b) => b.grupos - a.grupos || a.distanciaDias - b.distanciaDias || doc.portadores[a.portador]!.corte - doc.portadores[b.portador]!.corte)[0];
  const grupos = elegido ? porPortador.get(elegido.portador)! : [];
  const p = elegido ? doc.portadores[elegido.portador]! : null;
  const lista: EntidadParcial[] = entidades.map((e) => {
    const t = (tramos.get(e.entidad) ?? []).sort((a, b) => comparar(a.desde, b.desde) || comparar(a.portador, b.portador));
    const g = grupos.find((x) => x.entidad === e.entidad);
    if (g) return { entidad: e.entidad, nombre: e.nombre, representacion: 'atribucion', grupo: g.grupo, uso: g.uso, tramos: t };
    let motivo: MotivoParcial;
    if (suprimidas.has(e.entidad)) motivo = 'suprimida_por_la_entrada';
    else if (e.vigencia !== 'cierta') motivo = 'estado_posible_no_cierto';
    else if (!indices.estados.get(ciertos.get(e.entidad)!.estadoId)!.geometria.length) motivo = 'estado_sin_geometria';
    else if ([...porPortador.values()].some((l) => l.some((x) => x.entidad === e.entidad))) motivo = 'aplicable_en_otro_portador';
    else motivo = 'aplicabilidad_no_cubre_la_consulta';
    return { entidad: e.entidad, nombre: e.nombre, representacion: 'sin_atribucion_dibujada', motivo, tramos: t };
  });
  return {
    contrato: 'parcial-v1', condiciones: CONDICIONES_PARCIAL_V1, grupos, arcos: 'solo_entre_grupos_dibujados', entidades: lista,
    gruposConocidos: elegido ? [...new Set((indices.grupos.get(elegido.portador) ?? []).map((x) => x.geometria.grupo))].sort(comparar) : [],
    candidatos: candidatos.sort((a, b) => comparar(a.portador, b.portador)),
    motivoSinDibujo: grupos.length ? null : entidades.some((e) => e.vigencia !== 'cierta') && !entidades.some((e) => e.vigencia === 'cierta') ? 'estado_posible_no_cierto' : 'aplicabilidad_no_cubre_la_consulta',
    portador: p && elegido ? { id: elegido.portador, archivo: p.archivo, corte: p.corte, fechaCorte: p.fechaCorte, uso: observacionVerificada(p, desde, hasta) ? 'observacion_exacta' : 'referencia_condicionada', naturaleza: 'retrospectiva_censal', fronteraAcreditada: false } : null,
  };
}

export function resolverEstado(cat: CatalogoIndexado, consulta: ConsultaEstado): ResultadoEstado {
  if ((consulta.opciones as { proxyParcial?: boolean } | undefined)?.proxyParcial === true) {
    const error = new ProxyParcialNoHabilitado('H0 solo habilita el marco completo; proxyParcial está reservado.');
    error.name = 'ProxyParcialNoHabilitado'; throw error;
  }
  const contrato = (consulta.opciones as { contrato?: unknown } | undefined)?.contrato;
  if (contrato !== undefined && !CONTRATOS.has(contrato as string)) {
    const error = new ContratoParcialDesconocido(`Contrato parcial desconocido: ${String(contrato)}. Versiones admitidas: ${[...CONTRATOS].join(', ')}.`);
    error.name = 'ContratoParcialDesconocido'; throw error;
  }
  if (!['revision', 'publica'].includes(consulta.compilacion) || !['estado', 'sin_estado'].includes(consulta.modo) || !['permitida', 'suprimida'].includes(consulta.geometria)) throw new Error('Consulta de estado incompatible con H0');
  const indices = indicesDe(cat), doc = cat.doc;
  const avisos: Aviso[] = [];
  const alcance = { desde: doc.alcance.desde, hasta: doc.alcance.hasta };
  let catalogo: ResultadoEstado['catalogo'] = 'dentro_del_alcance';
  let marco = vacio('consulta_sin_fecha');
  let parcial: DecisionParcial | undefined = contrato ? vacioParcial('consulta_sin_fecha') : undefined;
  let entidades: EntidadEnFecha[] = [];
  const f = consulta.modo === 'estado' ? consulta.fecha : null;
  if (f) validarRango(f.desde, f.hasta);
  if (consulta.modo === 'sin_estado') catalogo = 'sin_estado_por_entrada';
  else if (!f) catalogo = 'sin_fecha';
  else if (f.hasta < alcance.desde) catalogo = 'antes_del_alcance';
  else if (f.desde > alcance.hasta) catalogo = 'despues_del_alcance';

  const bloqueos = [...new Set([...doc.estados.flatMap(s => s.derechos.bloqueos), ...Object.values(doc.portadores).flatMap(p => p.derechos.bloqueos)])].sort(comparar);
  if (consulta.compilacion === 'publica') {
    // Defensa en profundidad: no se calculan ni devuelven fichas, candidatos, archivos o fuentes de investigación.
    marco = vacio('compilacion_publica_sin_aprobacion');
    if (parcial) parcial = vacioParcial('compilacion_publica_sin_aprobacion');
  } else if (catalogo === 'sin_estado_por_entrada') {
    marco = vacio('entrada_editorial');
    if (parcial) parcial = vacioParcial('entrada_editorial');
    avisos.push({ codigo: 'entrada_editorial', nivel: 'info', texto: 'Esta entrada es editorial y no representa un estado territorial.' });
  } else if (catalogo === 'antes_del_alcance' || catalogo === 'despues_del_alcance') {
    marco = vacio('consulta_fuera_del_alcance');
    if (parcial) parcial = vacioParcial('consulta_fuera_del_alcance');
    avisos.push({ codigo: 'fuera_del_alcance_del_catalogo', nivel: 'impide_dibujo', texto: 'La fecha queda fuera del alcance documental del catálogo; no se extrapolan estados.' });
  } else if (f) {
    const desde = f.desde < alcance.desde ? alcance.desde : f.desde;
    const hasta = f.hasta > alcance.hasta ? alcance.hasta : f.hasta;
    if (desde !== f.desde || hasta !== f.hasta) avisos.push({ codigo: 'fuera_del_alcance_del_catalogo', nivel: 'atencion', texto: 'Solo se resuelve la parte de la fecha comprendida en el alcance documental.' });
    if (f.desde !== f.hasta) avisos.push({ codigo: 'consulta_con_incertidumbre', nivel: 'atencion', texto: 'El intervalo expresa incertidumbre sobre la fecha; no se escoge un día representativo.' });
    entidades = entidadesEnFecha(doc, indices, ordinal(desde), ordinal(hasta), avisos);
    marco = elegirMarco(doc, indices, entidades, desde, hasta);
    if (consulta.geometria === 'suprimida') marco = { ...marco, aplicable: false, portador: null, grupos: [], motivoSinDibujo: 'suprimida_por_la_entrada' };
    if (parcial) {
      const local = consulta.geometria === 'suprimida' && !!consulta.opciones?.entidadesSuprimidas?.length;
      parcial = consulta.geometria === 'suprimida' && !local ? vacioParcial('suprimida_por_la_entrada', entidades)
        : elegirParcial(doc, indices, entidades, desde, hasta, new Set(local ? consulta.opciones!.entidadesSuprimidas : []));
    }
    for (const e of entidades) {
      const grupo = marco.grupos.find(g => g.entidad === e.entidad);
      e.dibujo = grupo ? { dibujar: true, grupo: grupo.grupo } : { dibujar: false, motivoSinDibujo: marco.motivoSinDibujo ?? 'estado_sin_geometria_en_el_portador' };
    }
    if (marco.aplicable) avisos.push({ codigo: 'geometria_retrospectiva', nivel: 'atencion', texto: 'Se muestra una reconstrucción censal retrospectiva; no es una frontera acreditada de la época.' });
    if (entidades.some(e => e.estados.some(s => s.fuentes.some(x => x.restringida)))) avisos.push({ codigo: 'retencion_editorial', nivel: 'atencion', texto: 'Hay fuentes con retención editorial; su uso interno no autoriza publicar acontecimientos retenidos.', afecta: indices.restricciones });
  }
  const unicos = [...new Map(avisos.map(a => [JSON.stringify(a), a])).values()];
  // Copia de salida: ni el consumidor ni una consulta posterior comparten objetos mutables con el índice.
  return copiar({ version: 1, consulta, catalogo, alcance, entidades, marco, ...(parcial ? { parcial } : {}), avisos: unicos,
    leyenda: construirLeyenda(doc.warning, consulta, marco), derechos: { publicable: false, bloqueos, restricciones: indices.restricciones },
  });
}

export function consultaDeEntrada(entradaId: string, tiempos: TiemposDoc, opciones: { compilacion: 'revision' | 'publica'; entradaPadre?: string }): ConsultaEstado {
  if (tiempos?.schemaVersion !== 1 || tiempos.role !== 'state_dates' || !tiempos.entradas) throw new Error('Documento de tiempos incompatible con H0');
  const propia = Object.hasOwn(tiempos.entradas, entradaId) ? tiempos.entradas[entradaId] : undefined;
  const entrada = propia ?? (opciones.entradaPadre && Object.hasOwn(tiempos.entradas, opciones.entradaPadre) ? tiempos.entradas[opciones.entradaPadre] : undefined);
  if (!entrada) throw new Error(`Entrada temporal inexistente: ${entradaId}`);
  const comun = { entradaId, tipo: !propia && entradaId.startsWith('event:') ? 'acontecimiento' as const : entrada.tipo, hilo: entrada.hilo, compilacion: opciones.compilacion };
  if (entrada.modo === 'sin_estado') {
    if ('fechaDeEstado' in entrada || 'geometria' in entrada) throw new Error('Una entrada sin_estado no admite fechaDeEstado ni geometria');
    return { ...comun, modo: 'sin_estado', fecha: null, geometria: 'suprimida' };
  }
  if (entrada.modo !== 'estado') throw new Error('Modo temporal desconocido');
  return { ...comun, modo: 'estado', fecha: fechaEstadoAConsulta(entrada.fechaDeEstado), geometria: entrada.geometria };
}

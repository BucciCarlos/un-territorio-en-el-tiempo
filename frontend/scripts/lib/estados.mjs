/**
 * Catálogo de estados históricos (R2-C · E1).
 *
 * Un ESTADO es una condición político-administrativa de una ENTIDAD (jurisdicción, lugar documentado, región de presencia o capa temática)
 * durante un período; sus límites temporales son CAMBIOS fechados y respaldados por una norma o, si no la hay, por cotas declaradas.
 * Este módulo solo contiene funciones puras y deterministas: fechas, validadores y generación del documento. No resuelve fechas
 * (eso es E2) ni dibuja nada.
 *
 * Reglas de fondo, todas verificadas por `validateEstados`:
 *  - existencia, condición, límites y control efectivo son afirmaciones DISTINTAS, cada una con su certeza;
 *  - un cambio de condición NO implica un cambio de geometría, ni una continuidad administrativa una continuidad geométrica;
 *  - una fecha incierta se conserva como intervalo, con sus candidatas; nunca se vuelve un día artificial;
 *  - las geometrías disponibles son reconstrucciones censales retrospectivas: se enlazan como observación o como referencia condicionada
 *    a una ventana, y jamás como frontera acreditada;
 *  - nada es publicable sin una decisión humana: `derechos.publicable` es siempre false en este catálogo.
 */
import { ORD, certezaMaxima, fundamentos } from './jurisdicciones.mjs';
import { OTHER_TERMS, hasRestricted } from './restricted-terms.mjs';

export const VIGENTE_AL_CIERRE = 'vigente_al_cierre_del_alcance';
export const ANTERIOR_AL_ALCANCE = 'anterior_al_alcance';
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const TIPOS_FECHA = ['dia', 'mes', 'anio', 'intervalo', 'anterior_a', 'posterior_a', 'sin_dato'];
const OFICIAL_TIPOS_FUENTE = ['ley', 'decreto', 'decreto_ley'];
const CAMBIO_TIPOS = ['creacion', 'extincion', 'estatus', 'extension', 'nominal'];
const EFECTOS = ['ninguno_declarado', 'extension_declarada', 'no_evaluado'];
const CONTINUIDADES = ['no_acreditada', 'declarada_por_norma', 'ninguna'];
/**
 * Planos de una condición (H0 §7, ampliado en H1-FIX): qué afirma el estado. Son afirmaciones DISTINTAS y ninguna implica otra:
 *  jurisdiccion_nominal — organización político-administrativa por norma (provincia, territorio, gobernación…);
 *  nacional_sin_organizacion — espacio que una norma declara nacional sin organizarlo (Ley 28): ni jurisdicción organizada, ni reclamo frente a otro Estado, ni control;
 *  reclamacion — pretensión de soberanía frente a otro Estado (Malvinas, Antártida);
 *  organizacion_interna — parte de otra entidad; sin_atribucion — sin atribución estatal.
 * El control efectivo NO es un plano de la condición: se registra aparte, como evidencia con fuentes.
 */
export const PLANOS = ['jurisdiccion_nominal', 'nacional_sin_organizacion', 'reclamacion', 'organizacion_interna', 'sin_atribucion'];

/* ───────────────────────── fechas ───────────────────────── */
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const dayBefore = (iso) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
export const dayAfter = (iso) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const validIso = (s) => { if (typeof s !== 'string' || !ISO.test(s)) return false; const d = new Date(`${s}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; };

/**
 * Límites posibles de una fecha del catálogo: { lo, hi } en ISO, con null = sin cota (no «ilimitado»: desconocido).
 * Devuelve { error } si la fecha está mal formada.
 */
export function fechaBounds(f) {
  if (!f || typeof f !== 'object' || !TIPOS_FECHA.includes(f.tipo)) return { error: 'tipo de fecha desconocido' };
  const v = f.valor;
  switch (f.tipo) {
    case 'dia': return validIso(v) ? { lo: v, hi: v } : { error: `día inválido (${v})` };
    case 'mes': { const m = /^(\d{4})-(\d{2})$/.exec(v ?? ''); if (!m || +m[2] < 1 || +m[2] > 12) return { error: `mes inválido (${v})` }; return { lo: `${v}-01`, hi: `${v}-${String(lastDay(+m[1], +m[2])).padStart(2, '0')}` }; }
    case 'anio': return /^\d{4}$/.test(v ?? '') ? { lo: `${v}-01-01`, hi: `${v}-12-31` } : { error: `año inválido (${v})` };
    case 'intervalo': return validIso(f.desde) && validIso(f.hasta) && f.desde <= f.hasta ? { lo: f.desde, hi: f.hasta } : { error: 'intervalo inválido' };
    case 'anterior_a': return validIso(v) ? { lo: null, hi: v } : { error: `cota inválida (${v})` };
    case 'posterior_a': return validIso(v) ? { lo: v, hi: null } : { error: `cota inválida (${v})` };
    default: return { lo: null, hi: null };
  }
}
const cmpLo = (a, b) => (a === null ? -1 : b === null ? 1 : a < b ? -1 : a > b ? 1 : 0);

/* ───────────────────────── geometría del tiempo de un estado ───────────────────────── */
/** Límites (posibles) del inicio y del fin de un estado, y su tramo CIERTO: de la última fecha posible de inicio al día anterior a la primera posible de fin. */
export function tramoDeEstado(estado, cambios, alcance) {
  const lim = (ref, isStart) => {
    if (ref?.cambio) { const c = cambios.get(ref.cambio); return c ? fechaBounds(c.fecha) : { error: `cambio inexistente (${ref.cambio})` }; }
    if (ref?.abierto === ANTERIOR_AL_ALCANCE) return isStart ? { lo: null, hi: alcance.desde } : { error: 'abierto inválido para el fin' };
    if (ref?.abierto === VIGENTE_AL_CIERRE) return !isStart ? { lo: alcance.hasta, hi: null, cierre: true } : { error: 'abierto inválido para el inicio' };
    return { error: 'límite sin cambio ni apertura declarada' };
  };
  const s = lim(estado.vigencia?.desde, true);
  const e = lim(estado.vigencia?.hasta, false);
  if (s.error || e.error) return { error: s.error ?? e.error };
  // El fin de un cambio es el primer día POSIBLE del estado siguiente (el estado vale hasta el día anterior). El cierre del alcance no es un cambio:
  // el estado vigente al cierre vale hasta ese último día INCLUSIVE (alcance.hasta), no hasta el anterior.
  return { inicio: s, fin: e, ciertoDesde: s.hi, ciertoHasta: e.lo === null ? null : e.cierre ? e.lo : dayBefore(e.lo) };
}
/** ¿El intervalo [d1, d2] cae con certeza dentro del tramo cierto? */
export const dentroCierto = (t, d1, d2) => (t.ciertoDesde === null ? false : d1 >= t.ciertoDesde) && (t.ciertoHasta === null ? true : d2 <= t.ciertoHasta);

/* ───────────────────────── validación ───────────────────────── */
/**
 * @param cat   contenido de content/estados.base.json
 * @param ctx   { jur: tabla de content/jurisdicciones.base.json (normas, limitaciones, filas, cortes), eventos: { [clave]: {retained?} } | null }
 */
export function validateEstados(cat, ctx) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const jur = ctx?.jur;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k);

  for (const k of ['schemaVersion', 'alcance', 'vocabulario', 'entidades', 'cambios', 'estados', 'conflictos']) if (!cat?.[k]) err(`falta «${k}»`);
  if (!jur?.normas || !jur?.limitaciones || !jur?.cortes) err('contexto sin tabla de atribuciones (normas, limitaciones, cortes)');
  if (errors.length) return { errors, warnings, info: {} };
  if (cat.schemaVersion !== 1) err('schemaVersion debe ser 1');
  const voc = cat.vocabulario;
  for (const k of ['tiposEntidad', 'condiciones', 'organizacion', 'tiposControl']) if (!voc[k]) err(`vocabulario sin «${k}»`);
  const al = cat.alcance;
  if (!validIso(al.desde) || !validIso(al.hasta) || al.desde >= al.hasta) err('alcance inválido');
  if (errors.length) return { errors, warnings, info: {} };

  /* entidades */
  for (const [id, e] of Object.entries(cat.entidades)) {
    if (!has(voc.tiposEntidad, e.tipo)) err(`entidad ${id}: tipo desconocido (${e.tipo})`);
    if (!String(e.nombre ?? '').trim()) err(`entidad ${id}: sin nombre`);
    if (e.noAntes && !validIso(e.noAntes.fecha)) err(`entidad ${id}: noAntes inválido`);
  }
  /* conflictos */
  const conflictos = new Map();
  for (const c of cat.conflictos) {
    if (conflictos.has(c.id)) err(`conflicto ${c.id}: identificador repetido`);
    conflictos.set(c.id, c);
    if (!['fecha', 'extension', 'nombre', 'norma', 'estatus'].includes(c.tema)) err(`conflicto ${c.id}: tema desconocido`);
    if (!Array.isArray(c.versiones) || c.versiones.length < 2) err(`conflicto ${c.id}: debe registrar al menos dos versiones`);
    for (const v of c.versiones ?? []) if (!String(v.valor ?? '').trim() || !String(v.fuente ?? '').trim()) err(`conflicto ${c.id}: versión sin valor o fuente`);
    if (!['abierta', 'adoptada_provisional', 'resuelta'].includes(c.resolucion)) err(`conflicto ${c.id}: resolución inválida`);
    if (c.resolucion !== 'abierta' && !String(c.justificacion ?? '').trim()) err(`conflicto ${c.id}: resolución sin justificación`);
    if (c.alcanceCatalogo === 'fuera_de_E1' && (c.afecta?.cambios?.length || c.afecta?.estados?.length)) err(`conflicto ${c.id}: está fuera del alcance poblado y no puede afectar cambios ni estados`);
  }

  /* cambios */
  const cambios = new Map();
  for (const c of cat.cambios) {
    const w = `cambio ${c.id}`;
    if (cambios.has(c.id)) err(`${w}: identificador repetido`);
    cambios.set(c.id, c);
    if (!Array.isArray(c.tipo) || !c.tipo.length || c.tipo.some((t) => !CAMBIO_TIPOS.includes(t))) err(`${w}: tipo inválido`);
    const b = fechaBounds(c.fecha);
    if (b.error) err(`${w}: ${b.error}`);
    else if (c.fecha.tipo === 'sin_dato') err(`${w}: un cambio necesita al menos una cota temporal`);
    if (!ORD.includes(c.fecha?.certeza)) err(`${w}: la fecha necesita certeza`);
    if (!String(c.titulo ?? '').trim()) err(`${w}: sin título`);
    for (const x of c.fecha?.candidatas ?? []) { if (!validIso(x)) err(`${w}: candidata inválida (${x})`); else if (!b.error && ((b.lo !== null && x < b.lo) || (b.hi !== null && x > b.hi))) err(`${w}: la candidata ${x} cae fuera de los límites de la fecha`); }
    /* fechas legales: orden y coherencia con la norma */
    const lg = c.legal ?? {};
    const parts = ['sancion', 'promulgacion', 'publicacion'].filter((k) => lg[k] !== undefined && lg[k] !== null);
    for (const k of parts) if (!validIso(lg[k])) err(`${w}: legal.${k} inválido`);
    for (let i = 1; i < parts.length; i++) if (validIso(lg[parts[i - 1]]) && validIso(lg[parts[i]]) && lg[parts[i - 1]] > lg[parts[i]]) err(`${w}: fechas legales contradictorias (${parts[i - 1]} posterior a ${parts[i]})`);
    if (!b.error && b.lo !== null) for (const k of parts) if (validIso(lg[k]) && lg[k] < b.lo) err(`${w}: legal.${k} (${lg[k]}) anterior a la cota inferior de la fecha`);
    /* fuentes */
    const cons = [];
    for (const x of c.fuentes ?? []) {
      const n = jur.normas[x.ref];
      if (!n) { err(`${w}: norma desconocida (${x.ref})`); continue; }
      if (!['constitutiva', 'marco', 'posterior'].includes(x.relacion)) err(`${w}: relación inválida (${x.relacion})`);
      if (x.relacion === 'constitutiva') {
        cons.push({ x, n });
        if (n.tipo === 'ley' && lg.sancion && n.fecha !== lg.sancion) err(`${w}: legal.sancion (${lg.sancion}) contradice la fecha de la norma ${x.ref} (${n.fecha}); si hay un conflicto, regístrelo y use una fecha en intervalo`);
        if (!b.error && b.lo !== null && b.hi !== null) {
          const nf = n.fecha.length === 4 ? [`${n.fecha}-01-01`, `${n.fecha}-12-31`] : [n.fecha, n.fecha];
          if (nf[1] < b.lo || nf[0] > b.hi) err(`${w}: la fecha de la norma ${x.ref} (${n.fecha}) cae fuera de los límites de la fecha del cambio`);
        }
      }
    }
    if (!cons.length) {
      if (!c.sinNorma || !String(c.sinNorma.motivo ?? '').trim()) err(`${w}: sin norma constitutiva ni «sinNorma» declarado`);
      else { if (c.fecha?.tipo !== 'intervalo') err(`${w}: un cambio sin norma solo admite una fecha en intervalo acotado por atestaciones`); if (ORD.indexOf(c.fecha?.certeza) > ORD.indexOf('baja')) err(`${w}: un cambio sin norma no puede superar certeza «baja»`); }
    }
    if (c.tipo?.includes('estatus') && !cons.length && !c.sinNorma) err(`${w}: cambio de estatus sin respaldo`);
    /* conflicto y fecha exacta */
    if (c.conflicto) {
      const cf = conflictos.get(c.conflicto);
      if (!cf) err(`${w}: conflicto desconocido (${c.conflicto})`);
      else if (cf.resolucion === 'abierta' && cf.tema === 'fecha' && c.fecha?.tipo !== 'intervalo') err(`${w}: hay un conflicto de fecha abierto (${c.conflicto}); la fecha debe ser un intervalo con candidatas, no un día artificial`);
      else if (cf?.tema === 'fecha' && cf.resolucion === 'abierta' && (c.fecha?.candidatas ?? []).length < 2) err(`${w}: conflicto de fecha abierto sin candidatas`);
    }
    /* geometría: un cambio de condición no implica uno de geometría */
    const g = c.geometria ?? {};
    if (!EFECTOS.includes(g.efecto)) err(`${w}: geometria.efecto inválido`);
    if (g.efecto === 'extension_declarada') {
      if (!c.tipo?.includes('extension')) err(`${w}: se declara efecto geométrico sin cambio de «extension»`);
      if (!cons.some(({ x }) => String(x.localizador ?? '').trim())) err(`${w}: una extensión declarada exige una norma con localizador de los límites`);
    }
    if (c.tipo?.includes('extension') && !c.tipo.includes('estatus') && g.efecto === 'ninguno_declarado') err(`${w}: un cambio de extensión no puede declarar «ninguno_declarado»`);
    for (const k of g.continuidad ?? []) {
      if (!has(cat.entidades, k.entidad)) err(`${w}: continuidad de una entidad desconocida (${k.entidad})`);
      if (!CONTINUIDADES.includes(k.valor)) err(`${w}: continuidad geométrica inválida (${k.valor})`);
      if (k.valor === 'declarada_por_norma' && !String(k.localizador ?? '').trim()) err(`${w}: «declarada_por_norma» exige el localizador del artículo`);
    }
    for (const id of c.afecta ?? []) if (!has(cat.entidades, id)) err(`${w}: afecta una entidad desconocida (${id})`);
    /* retenciones editoriales: no se levantan */
    for (const r of c.restricciones ?? []) {
      if (ctx.eventos && !has(ctx.eventos, r)) err(`${w}: la restricción ${r} no existe en los acontecimientos`);
      else if (ctx.eventos && ctx.eventos[r]?.retained !== true) err(`${w}: ${r} no figura como retenido`);
    }
  }

  /* estados */
  const estados = new Map();
  const porEntidad = new Map();
  const info = { tramos: {}, observaciones: [] };
  for (const s of cat.estados) {
    const w = `estado ${s.id}`;
    if (estados.has(s.id)) err(`${w}: identificador repetido`);
    estados.set(s.id, s);
    const ent = cat.entidades[s.entidad];
    if (!ent) { err(`${w}: entidad desconocida (${s.entidad})`); continue; }
    if (!porEntidad.has(s.entidad)) porEntidad.set(s.entidad, []);
    porEntidad.get(s.entidad).push(s);
    const cond = voc.condiciones[s.condicion];
    if (!cond) { err(`${w}: condición desconocida (${s.condicion})`); continue; }
    if (cond.plano !== undefined && !PLANOS.includes(cond.plano)) err(`${w}: plano inválido en la condición ${s.condicion} (${cond.plano})`);
    if (s.condicion === 'espacio_nacional_sin_organizar' && cond.plano !== 'nacional_sin_organizacion') err(`${w}: un espacio declarado nacional sin organización no es, por sí solo, una reclamación ni una jurisdicción organizada: su plano es «nacional_sin_organizacion» (${cond.plano})`);
    if (cond.plano === 'reclamacion' && s.condicion !== 'espacio_reclamado') err(`${w}: el plano «reclamacion» exige la condición «espacio_reclamado» (pretensión frente a otro Estado), no ${s.condicion}`);
    if (!cond.tiposEntidad.includes(ent.tipo)) err(`${w}: la condición «${s.condicion}» no corresponde a una entidad de tipo ${ent.tipo}`);
    if (!String(s.nombre ?? '').trim()) err(`${w}: sin nombre de época`);
    if (s.organizacion && !has(voc.organizacion, s.organizacion.estado)) err(`${w}: organización desconocida`);
    for (const l of s.limitaciones ?? []) if (!has(jur.limitaciones, l) && !has(cat.limitacionesPropias, l)) err(`${w}: limitación desconocida (${l})`);
    /* vigencia */
    const t = tramoDeEstado(s, cambios, al);
    if (t.error) { err(`${w}: ${t.error}`); continue; }
    info.tramos[s.id] = t;
    if (t.inicio.lo !== null && t.fin.hi !== null && t.inicio.lo > t.fin.hi) err(`${w}: intervalos incompatibles (inicio posterior al fin)`);
    if (t.ciertoDesde !== null && t.ciertoHasta !== null && t.ciertoDesde > t.ciertoHasta && s.vigencia.hasta?.abierto !== VIGENTE_AL_CIERRE) warnings.push(`${w}: no tiene un tramo cierto (las cotas de inicio y fin se tocan)`);
    /* anacronismos */
    const noAntes = [cond.noAntes, ent.noAntes].filter(Boolean);
    for (const na of noAntes) if (t.inicio.hi !== null && t.inicio.hi < na.fecha) err(`${w}: uso anacrónico: ${na.motivo ?? 'la condición o la entidad'} no existe antes de ${na.fecha}`);
    for (const na of noAntes) if (t.inicio.hi === null || (t.inicio.lo === null && s.vigencia.desde?.abierto === ANTERIOR_AL_ALCANCE && al.desde < na.fecha)) err(`${w}: uso anacrónico: comienza antes del alcance, pero ${na.motivo ?? 'la condición'} no existe antes de ${na.fecha}`);
    if (/^Provincia\b/.test(s.nombre) && s.condicion !== 'provincia') err(`${w}: el nombre «${s.nombre}» es anacrónico para la condición ${s.condicion}`);
    if (/^Territorio Nacional\b/.test(s.nombre) && s.condicion !== 'territorio_nacional') err(`${w}: el nombre «${s.nombre}» no corresponde a la condición ${s.condicion}`);
    if (/Capital Federal/.test(s.nombre) && s.condicion !== 'capital_federal') err(`${w}: el nombre «${s.nombre}» no corresponde a la condición ${s.condicion}`);
    if (/^Ciudad Autónoma\b/.test(s.nombre) && s.condicion !== 'ciudad_autonoma') err(`${w}: el nombre «${s.nombre}» no corresponde a la condición ${s.condicion}`);
    /* certeza */
    const cz = s.certeza ?? {};
    for (const d of ['existencia', 'condicion']) if (!ORD.includes(cz[d])) err(`${w}: certeza.${d} inválida`);
    if (ORD.includes(cz.existencia) && ORD.includes(cz.condicion) && ORD.indexOf(cz.condicion) > ORD.indexOf(cz.existencia)) err(`${w}: la condición no puede ser más cierta que la existencia`);
    if (!['media', 'baja', 'sin_dato'].includes(cz.limites ?? 'sin_dato')) err(`${w}: los límites geográficos nunca superan certeza «media» con geometría retrospectiva`);
    const pseudo = { categoria: s.condicion === 'sin_atribucion' ? 'referencia_estadistica' : s.condicion, normas: (s.fuentes ?? []).filter((x) => x.ref) };
    for (const x of pseudo.normas) {
      const n = jur.normas[x.ref];
      if (!n) err(`${w}: norma desconocida (${x.ref})`);
      else if (!['constitutiva', 'acredita', 'marco', 'posterior'].includes(x.relacion)) err(`${w}: relación inválida (${x.relacion})`);
      else if (x.relacion === 'acredita' && (!['censo', 'nota_institucional'].includes(n.tipo) || !String(x.localizador ?? '').trim())) err(`${w}: «acredita» exige un documento del censo o una nota institucional, con localizador (${x.ref})`);
    }
    const fundada = pseudo.normas.some((x) => ['constitutiva', 'acredita'].includes(x.relacion));
    if (!fundada && s.condicion !== 'sin_atribucion') {
      if (!['reclamo', 'inferencia'].includes(s.sinFundamento?.tipo) || !String(s.sinFundamento?.motivo ?? '').trim()) err(`${w}: fuentes ausentes o insuficientes: ninguna fundamenta la existencia ni la condición y no declara «sinFundamento» (reclamo o inferencia)`);
      else if (ORD.indexOf(cz.existencia) > ORD.indexOf('baja') || ORD.indexOf(cz.condicion) > ORD.indexOf('baja')) err(`${w}: un estado sin fundamento (${s.sinFundamento.tipo}) no puede superar certeza «baja»`);
    } else if (fundada && s.sinFundamento) err(`${w}: declara «sinFundamento» pero tiene fuentes que lo fundamentan`);
    for (const d of ['existencia', 'condicion']) {
      if (!jur.normas || pseudo.normas.some((x) => !jur.normas[x.ref]) || !fundada) break;
      const techo = certezaMaxima(pseudo, jur, d);
      if (ORD.indexOf(cz[d]) > ORD.indexOf(techo) && s.condicion !== 'sin_atribucion') err(`${w}: certeza de ${d} «${cz[d]}» supera lo que permiten las fuentes («${techo}»)`);
      if (cz[d] === 'alta' && !fundamentos(pseudo, jur, d).some((e) => e.doc.leida === 'texto')) err(`${w}: «alta» en ${d} exige un documento con texto oficial leído`);
    }
    if (['provincia', 'territorio_nacional'].includes(s.condicion) && ORD.indexOf(cz.condicion) >= ORD.indexOf('media')) {
      const individual = fundamentos(pseudo, jur, 'condicion').some((e) => String(e.x.localizador ?? '').trim() || OFICIAL_TIPOS_FUENTE.includes(e.doc.tipo));
      if (!individual) err(`${w}: la condición ${s.condicion} con certeza ${cz.condicion} exige evidencia individual (norma o documento con localizador)`);
    }
    /* control efectivo: o «no evaluado» o evidencia con fuente */
    if (s.control === undefined) err(`${w}: falta «control» (use {estado:'no_evaluado'} o una lista de evidencias)`);
    else if (Array.isArray(s.control)) {
      for (const k of s.control) {
        if (!has(voc.tiposControl, k.tipo)) err(`${w}: tipo de control desconocido (${k.tipo})`);
        if (!ORD.includes(k.certeza)) err(`${w}: control sin certeza`);
        if (!(k.fuentes ?? []).length) err(`${w}: una evidencia de control exige fuentes`);
        for (const f of k.fuentes ?? []) {
          if (f.evento && ctx.eventos && !has(ctx.eventos, f.evento)) err(`${w}: el acontecimiento ${f.evento} no existe`);
          if (f.ref && !jur.normas[f.ref]) err(`${w}: norma desconocida en control (${f.ref})`);
          if (!f.evento && !f.ref) err(`${w}: una fuente de control necesita «evento» o «ref»`);
        }
        for (const lado of ['desde', 'hasta']) { if (typeof k[lado] === 'object') { const bb = fechaBounds(k[lado]); if (bb.error) err(`${w}: control ${lado}: ${bb.error}`); } else if (!['inicio_estado', 'fin_estado'].includes(k[lado])) err(`${w}: control.${lado} inválido`); }
      }
    } else if (s.control?.estado !== 'no_evaluado') err(`${w}: control inválido`);
    /* derechos: nada es publicable sin decisión humana */
    if (s.derechos?.publicable !== false) err(`${w}: derechos.publicable debe ser false: este catálogo no se publica sin permisos y aprobaciones`);
    if (s.geometriaPropia) err(`${w}: no se admite una geometría propia acreditada como frontera histórica`);
  }

  /* cadenas por entidad: sin solapes, sin huecos no declarados, creación y extinción respaldadas */
  for (const [entId, lista] of porEntidad) {
    const orden = [...lista].filter((s) => info.tramos[s.id]).sort((a, b) => cmpLo(info.tramos[a.id].inicio.hi, info.tramos[b.id].inicio.hi) || cmpLo(info.tramos[a.id].inicio.lo, info.tramos[b.id].inicio.lo));
    for (let i = 0; i < orden.length; i++) {
      const a = orden[i];
      const b = orden[i + 1];
      if (i === 0 && a.vigencia.desde?.cambio && !cambios.get(a.vigencia.desde.cambio)?.tipo?.includes('creacion') && !(cat.relaciones ?? []).some((r) => (r.a ?? []).includes(entId))) err(`entidad ${entId}: su primer estado comienza en ${a.vigencia.desde.cambio}, que no declara «creacion» ni hay una relación de sucesión`);
      if (!b) { if (a.vigencia.hasta?.cambio && !cambios.get(a.vigencia.hasta.cambio)?.tipo?.includes('extincion')) err(`entidad ${entId}: su último estado termina en ${a.vigencia.hasta.cambio}, que no declara «extincion»`); continue; }
      const ta = info.tramos[a.id];
      const tb = info.tramos[b.id];
      if (a.vigencia.hasta?.cambio && a.vigencia.hasta.cambio === b.vigencia.desde?.cambio) {
        const cb = cambios.get(a.vigencia.hasta.cambio);
        if (a.condicion !== b.condicion && !cb.tipo.includes('estatus')) err(`cambio ${cb.id}: la condición de ${entId} pasa de ${a.condicion} a ${b.condicion} y el cambio no declara «estatus»`);
        if (a.condicion === b.condicion && cb.tipo.includes('estatus') && !cb.tipo.includes('extension') && !cb.tipo.includes('nominal')) err(`cambio ${cb.id}: declara «estatus» pero ${entId} conserva la condición ${a.condicion}`);
        if (a.condicion !== b.condicion && !(cb.geometria?.continuidad ?? []).some((k) => k.entidad === entId)) err(`cambio ${cb.id}: un cambio de condición de ${entId} debe declarar expresamente si hay continuidad geométrica (no se asume)`);
      } else if (!a.huecoDeclarado) err(`entidad ${entId}: ${a.id} y ${b.id} no comparten el cambio de frontera y no declaran un hueco`);
      else if (ta.fin.lo !== null && tb.inicio.hi !== null && tb.inicio.hi < ta.fin.lo) err(`entidad ${entId}: ${a.id} y ${b.id} se solapan con certeza`);
    }
  }
  /* coherencia cambios ↔ estados */
  const usados = new Set();
  for (const s of cat.estados) for (const k of ['desde', 'hasta']) if (s.vigencia?.[k]?.cambio) usados.add(s.vigencia[k].cambio);
  for (const c of cat.cambios) {
    const tocados = new Set(cat.estados.filter((s) => s.vigencia?.desde?.cambio === c.id || s.vigencia?.hasta?.cambio === c.id).map((s) => s.entidad));
    for (const id of tocados) if (!(c.afecta ?? []).includes(id)) err(`cambio ${c.id}: la entidad ${id} cambia de estado pero no figura en «afecta»`);
    if (!usados.has(c.id) && !c.tipo.every((t) => ['nominal', 'extension'].includes(t))) err(`cambio ${c.id}: no es el límite de ningún estado y no es solo nominal o de extensión`);
    if (c.tipo.includes('estatus') && ![...tocados].length) err(`cambio ${c.id}: declara «estatus» sin que cambie la condición de ninguna entidad`);
    if (c.tipo.includes('extension') && !(c.afecta ?? []).length) err(`cambio ${c.id}: «extension» sin entidades afectadas`);
  }
  /* relaciones */
  for (const r of cat.relaciones ?? []) {
    const w = `relación ${r.id}`;
    if (!has(cat.entidades, r.de)) err(`${w}: entidad de origen desconocida (${r.de})`);
    for (const a of r.a ?? []) if (!has(cat.entidades, a)) err(`${w}: entidad de destino desconocida (${a})`);
    if (!cambios.has(r.cambio)) err(`${w}: cambio desconocido (${r.cambio})`);
    if (typeof r.continuidadAdministrativa !== 'boolean') err(`${w}: falta continuidadAdministrativa (booleano)`);
    if (!CONTINUIDADES.includes(r.continuidadGeometrica)) err(`${w}: continuidad geométrica inválida`);
    if (r.continuidadGeometrica === 'declarada_por_norma' && !String(r.localizador ?? '').trim()) err(`${w}: «declarada_por_norma» exige localizador`);
  }

  /* observaciones de la tabla de atribuciones: cada regla debe encajar con un estado */
  const sinEstado = new Set(cat.reglasSinEstado ?? []);
  for (const [corte, spec] of Object.entries(jur.cortes)) {
    if (!spec.habilitado) continue;
    for (const r of spec.reglas) {
      if (sinEstado.has(r.fila)) continue;
      const propios = (porEntidad.get(r.fila) ?? []).filter((s) => info.tramos[s.id]);
      if (!has(cat.entidades, r.fila)) { err(`regla ${r.id}: la fila «${r.fila}» no existe como entidad del catálogo (ni figura en reglasSinEstado)`); continue; }
      const candidatos = propios.filter((s) => dentroCierto(info.tramos[s.id], spec.censo.desde, spec.censo.hasta));
      if (candidatos.length !== 1) { err(`regla ${r.id}: debe caer con certeza en exactamente un estado de «${r.fila}» (cae en ${candidatos.length}; el censo es ${spec.censo.desde}…${spec.censo.hasta})`); continue; }
      const s = candidatos[0];
      const cond = voc.condiciones[s.condicion];
      if (!cond || cond.categoriaB1 !== r.categoria) err(`regla ${r.id}: la condición del estado ${s.id} (${s.condicion}) no corresponde a «${r.categoria}»`);
      for (const d of ['existencia', 'condicion']) {
        const obs = d === 'existencia' ? r.certezaExistencia : r.certeza;
        if (ORD.indexOf(s.certeza?.[d]) > ORD.indexOf(obs)) err(`estado ${s.id}: certeza de ${d} «${s.certeza?.[d]}» supera la de su observación en ${r.id} («${obs}»): un estado no puede ser más cierto que su observación más débil`);
      }
      if (ORD.indexOf(s.certeza?.limites ?? 'sin_dato') > ORD.indexOf(r.certezaExtension)) err(`estado ${s.id}: certeza de límites «${s.certeza?.limites}» supera la de la reconstrucción observada en ${r.id} («${r.certezaExtension}»)`);
      info.observaciones.push({ corte, regla: r.id, estado: s.id });
    }
  }
  /* confusión censo ↔ frontera: la tabla debe seguir declarándose retrospectiva */
  if (jur.geometria?.fronterasHistoricasAcreditadas !== false) err('la tabla de atribuciones no declara fronterasHistoricasAcreditadas=false');
  /* material no publicable en el texto del catálogo */
  if (hasRestricted(JSON.stringify(cat.estados) + JSON.stringify(cat.cambios) + JSON.stringify(cat.conflictos), OTHER_TERMS.estados)) err('el catálogo menciona material no publicable (ANIDA, NC-ND, IPUMS)');
  info.estados = estados;
  info.cambios = cambios;
  return { errors, warnings, info };
}

/* ───────────────────────── E19 · aplicabilidad espacial por grupo ───────────────────────── */
/** Vecindad de los grupos de cada portador habilitado: pares que comparten línea (`arcos`) en el archivo de atribución ya generado.
 *  `leerGeo(corte)` devuelve ese documento o null (sin archivo, los grupos del corte quedan limitados a su observación). */
export function adyacenciasDe(jur, leerGeo) {
  const out = {};
  for (const [corte, spec] of Object.entries(jur.cortes)) {
    if (!spec.habilitado) continue;
    const geo = leerGeo(corte);
    if (geo?.arcos) out[corte] = geo.arcos.map((a) => [a.a, a.b]);
  }
  return out;
}
/**
 * Uso de un grupo de la atribución retrospectiva fuera de su operativo censal, INDEPENDIENTE del tramo del estado administrativo
 * (política declarada en `jurisdicciones.base.json › aplicabilidadEspacial`). Entradas: el operativo del censo, los cambios fechados del
 * catálogo y la vecindad del grupo en el propio portador (`adyacencias[corte]`: pares de grupos que comparten línea). Nunca usa
 * `tramoCierto` ni la ventana del estado. Sin política o sin topología, el grupo queda limitado a su observación, con motivo.
 * Cotas: un cambio ANTERIOR al operativo acota desde su última fecha posible (hi: el estado siguiente es cierto desde ese día); un cambio
 * POSTERIOR acota hasta el día anterior a su primera fecha posible (lo). Un cambio que toca el operativo impide extender en ese sentido.
 */
export function aplicabilidadDeGrupo({ corte, regla, entidad, censo, cambios, alcance, politica, vecinas, otrosOperativos = [] }) {
  const observacion = { desde: censo.desde, hasta: censo.hasta };
  const base = { version: 1, politica: politica?.id ?? null, observacion, noAcredita: 'frontera_historica' };
  if (!politica) return { ...base, referencia: null, motivoSinReferencia: { tipo: 'sin_politica_declarada' } };
  if (!vecinas) return { ...base, referencia: null, motivoSinReferencia: { tipo: 'sin_topologia_del_portador' } };
  const restr = (politica.restricciones ?? []).filter((r) => String(r.corte) === String(corte) && (r.reglas ?? []).includes(regla));
  let inf = { fecha: alcance.desde > censo.desde ? censo.desde : alcance.desde, cota: { tipo: 'alcance_del_catalogo' } };
  let sup = { fecha: alcance.hasta < censo.hasta ? censo.hasta : alcance.hasta, cota: { tipo: 'alcance_del_catalogo' } };
  const acotarInf = (fecha, cota) => { if (fecha > inf.fecha || (fecha === inf.fecha && inf.cota.tipo === 'alcance_del_catalogo')) inf = { fecha, cota }; };
  const acotarSup = (fecha, cota) => { if (fecha < sup.fecha || (fecha === sup.fecha && sup.cota.tipo === 'alcance_del_catalogo')) sup = { fecha, cota }; };
  for (const c of [...cambios].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const afecta = c.afecta ?? [];
    const declarada = new Set((c.geometria?.continuidad ?? []).filter((x) => x.valor === 'declarada_por_norma').map((x) => x.entidad));
    const propia = afecta.includes(entidad) && !declarada.has(entidad);
    const vecinasAfectadas = [...vecinas].filter((v) => v !== entidad && afecta.includes(v) && !declarada.has(v)).sort();
    if (!propia && !vecinasAfectadas.length) continue;
    const cota = { tipo: 'cambio', cambio: c.id, relacion: propia ? 'propia' : 'vecina', entidades: propia ? [entidad] : vecinasAfectadas };
    const b = fechaBounds(c.fecha);
    if (b.error) continue;
    if (b.hi !== null && b.hi < censo.desde) acotarInf(b.hi, cota);
    else if (b.lo !== null && b.lo > censo.hasta) acotarSup(dayBefore(b.lo), cota);
    else { // el cambio toca el operativo (o no tiene cota en un sentido): no se extiende en el sentido afectado
      // Un cambio que puede ocurrir ANTES o DURANTE el operativo impide extender hacia atrás; uno que puede ocurrir DESPUÉS, hacia adelante.
      if (b.lo === null || b.lo < censo.desde || (b.lo <= censo.hasta && b.hi !== censo.hasta)) acotarInf(censo.desde, cota);
      if (b.hi === null || b.hi > censo.hasta) acotarSup(censo.hasta, cota);
    }
  }
  // Otra observación habilitada acota la referencia: un grupo no se proyecta por encima de un operativo más cercano a la consulta.
  for (const o of otrosOperativos) {
    const cota = { tipo: 'observacion_de_otro_portador', corte: Number(o.corte) };
    if (o.hasta < censo.desde) acotarInf(dayAfter(o.hasta), cota);
    else if (o.desde > censo.hasta) acotarSup(dayBefore(o.desde), cota);
  }
  for (const r of restr) {
    const cota = { tipo: 'restriccion_documental', limitacion: r.limitacion, motivo: r.motivo };
    if (r.lado === 'ambos' || r.lado === 'anterior') acotarInf(censo.desde, cota);
    if (r.lado === 'ambos' || r.lado === 'posterior') acotarSup(censo.hasta, cota);
  }
  if (inf.fecha > censo.desde) inf = { fecha: censo.desde, cota: inf.cota };
  if (sup.fecha < censo.hasta) sup = { fecha: censo.hasta, cota: sup.cota };
  const extiende = inf.fecha < censo.desde || sup.fecha > censo.hasta;
  const calculada = {
    ...base,
    referencia: extiende ? { desde: inf.fecha, hasta: sup.fecha, cotaInferior: inf.cota, cotaSuperior: sup.cota } : null,
    ...(extiende ? {} : { motivoSinReferencia: { tipo: 'acotada_al_operativo', cotaInferior: inf.cota, cotaSuperior: sup.cota } }),
  };
  /* E19 tanda 2 · tramos DECLARADOS por una propuesta con fundamento (H5/H6): sustituyen a la regla calculada para ese grupo. Un `hasta` que solo es el
     fin del tramo de trabajo del agente (`hastaFinDeTramo`) continúa como mucho hasta la cota superior calculada por cambios documentados. */
  const decl = (politica.declaradas ?? []).find((d) => d.grupo === `${corte}-${entidad}`);
  if (!decl) return calculada;
  const tope = (f) => (f > alcance.hasta ? alcance.hasta : f < alcance.desde ? alcance.desde : f);
  const tramos = decl.tramos.map((t) => {
    const hasta = t.hastaFinDeTramo && calculada.referencia && calculada.referencia.hasta > t.hasta ? calculada.referencia.hasta : t.hasta;
    // El documento publicable lleva la REFERENCIA estructurada del fundamento (propuesta, agente, grupo, tramo); el texto libre queda en la base.
    const f = t.fundamento;
    return { desde: tope(t.desde), hasta: tope(hasta), modo: t.modo, certezaEspacial: t.certezaEspacial ?? 'baja', fundamento: { propuesta: f.propuesta, agente: f.agente, grupo: f.grupo, tramo: f.tramo },
      ...(hasta !== t.hasta ? { continuaPorRegla: calculada.referencia.cotaSuperior } : {}) };
  }).filter((t) => t.desde <= t.hasta);
  return { ...base, politica: `${politica.id}+declarada`, referencia: null, motivoSinReferencia: { tipo: 'declarada_por_propuesta' }, declarada: true, tramos };
}

/* ───────────────────────── documento publicable ───────────────────────── */
const labelOf = (voc, k) => voc.condiciones[k]?.etiqueta ?? k;

/** Genera el documento del catálogo (determinista). Lanza si el catálogo no es válido. */
export function buildEstadosDoc(cat, ctx) {
  const { errors, info } = validateEstados(cat, ctx);
  if (errors.length) throw new Error('catálogo inválido: ' + errors.join(' | '));
  const jur = ctx.jur;
  const voc = cat.vocabulario;
  const usedNormas = new Set();
  const usedLim = new Set();
  const portadores = {};
  const habilitados = Object.entries(jur.cortes).filter(([, s]) => s.habilitado);
  for (const [corte, spec] of habilitados) {
    portadores[`atribucion-${corte}`] = {
      tipo: 'atribucion_censal', corte: Number(corte), archivo: `geo/jurisdicciones/${corte}.json`,
      fechaCorte: { desde: spec.censo.desde, hasta: spec.censo.hasta, fechaVerificada: spec.censo.verificada },
      naturaleza: 'retrospectiva_censal', fronterasHistoricasAcreditadas: false, controlEfectivo: false,
      derechos: { publicable: false, bloqueos: [...(jur.geometria.fuente.license.status === 'verified' ? [] : ['licencia-insumo-censal-pendiente']), 'aprobacion-humana-pendiente'] },
      license: jur.geometria.fuente.license,
      attribution: jur.geometria.fuente.cita,
    };
  }
  const reglasPorEstado = new Map();
  for (const o of info.observaciones) { if (!reglasPorEstado.has(o.estado)) reglasPorEstado.set(o.estado, []); reglasPorEstado.get(o.estado).push(o); }
  /* E19 · vecindad de grupos por portador: pares que comparten línea en el archivo de atribución (la fila de cada grupo es su entidad). */
  const vecinasDe = (corte, fila) => {
    const pares = ctx.adyacencias?.[corte];
    if (!pares) return null;
    const filaDe = new Map(jur.cortes[corte].reglas.map((r) => [`${corte}-${r.fila}`, r.fila]));
    const g = `${corte}-${fila}`;
    const out = new Set();
    for (const [a, b] of pares) { if (a === g && filaDe.has(b)) out.add(filaDe.get(b)); if (b === g && filaDe.has(a)) out.add(filaDe.get(a)); }
    return out;
  };
  const tramoOut = (t) => ({ desde: t.ciertoDesde, hasta: t.ciertoHasta, abiertoDesde: t.ciertoDesde === null, abiertoHasta: t.ciertoHasta === null });
  const estados = cat.estados.map((s) => {
    const t = info.tramos[s.id];
    for (const x of s.fuentes ?? []) if (x.ref) usedNormas.add(x.ref);
    for (const l of s.limitaciones ?? []) usedLim.add(l);
    const geometria = (reglasPorEstado.get(s.id) ?? []).map((o) => {
      const regla = jur.cortes[o.corte].reglas.find((r) => r.id === o.regla);
      for (const l of regla.limitaciones ?? []) usedLim.add(l);
      return {
        portador: `atribucion-${o.corte}`, grupo: `${o.corte}-${regla.fila}`, regla: regla.id, uso: 'observacion',
        observadaEn: { desde: jur.cortes[o.corte].censo.desde, hasta: jur.cortes[o.corte].censo.hasta },
        usoComoReferencia: { condicionada: true, ventana: tramoOut(t), requiere: 'que ninguna otra entidad en pantalla cambie de estatus dentro de la ventana (lo comprueba el resolutor)' },
        naturaleza: 'retrospectiva_censal', fronteraAcreditada: false, certezaLimites: regla.certezaExtension, limitaciones: [...(regla.limitaciones ?? [])],
        aplicabilidad: aplicabilidadDeGrupo({ corte: o.corte, regla: regla.id, entidad: regla.fila, censo: jur.cortes[o.corte].censo, cambios: cat.cambios, alcance: cat.alcance, politica: jur.aplicabilidadEspacial, vecinas: vecinasDe(o.corte, regla.fila), otrosOperativos: Object.entries(jur.cortes).filter(([k, x]) => x.habilitado && k !== String(o.corte)).map(([k, x]) => ({ corte: k, desde: x.censo.desde, hasta: x.censo.hasta })) }),
      };
    });
    /* E19 tanda 2 · reutilización homóloga declarada (mismo contorno medido por la propuesta): la forma de otro estado de la misma entidad. Sin ventana
       legada (el modo marco_completo no la usa) y con su tramo declarado como única aplicabilidad. */
    for (const r of (jur.aplicabilidadEspacial?.reutilizaciones ?? []).filter((x) => x.estado === s.id)) {
      const corte = r.grupo.slice(0, 4);
      const regla = jur.cortes[corte].reglas.find((x) => `${corte}-${x.fila}` === r.grupo);
      for (const l of regla.limitaciones ?? []) usedLim.add(l);
      geometria.push({
        portador: `atribucion-${corte}`, grupo: r.grupo, regla: regla.id, uso: 'observacion',
        observadaEn: { desde: jur.cortes[corte].censo.desde, hasta: jur.cortes[corte].censo.hasta },
        usoComoReferencia: { condicionada: true, ventana: { desde: null, hasta: null, abiertoDesde: true, abiertoHasta: true }, requiere: 'solo el resolutor con contrato parcial: reutilización homóloga declarada' },
        naturaleza: 'retrospectiva_censal', fronteraAcreditada: false, certezaLimites: r.certezaEspacial, limitaciones: [...(regla.limitaciones ?? [])],
        reutilizacion: { homologo: r.homologo, fundamento: { propuesta: r.fundamento.propuesta, agente: r.fundamento.agente } },
        aplicabilidad: { version: 1, politica: `${jur.aplicabilidadEspacial.id}+reutilizacion`, observacion: { desde: jur.cortes[corte].censo.desde, hasta: jur.cortes[corte].censo.hasta }, noAcredita: 'frontera_historica',
          referencia: null, motivoSinReferencia: { tipo: 'reutilizacion_homologa' }, declarada: true,
          tramos: [{ desde: r.desde, hasta: r.hasta, modo: r.modo, certezaEspacial: r.certezaEspacial, fundamento: { propuesta: r.fundamento.propuesta, agente: r.fundamento.agente, grupo: r.homologo } }] },
      });
    }
    const bloqueos = ['aprobacion-humana-pendiente'];
    if (geometria.length && jur.geometria.fuente.license.status !== 'verified') bloqueos.push('licencia-insumo-censal-pendiente');
    for (const c of [s.vigencia.desde?.cambio, s.vigencia.hasta?.cambio].filter(Boolean)) if ((info.cambios.get(c).restricciones ?? []).length) bloqueos.push('retencion-editorial');
    return {
      id: s.id, entidad: s.entidad, nombre: s.nombre, condicion: s.condicion, etiquetaCondicion: labelOf(voc, s.condicion),
      ...(s.organizacion ? { organizacion: s.organizacion } : {}),
      ...(s.dentroDe ? { dentroDe: s.dentroDe } : {}),
      vigencia: { desde: s.vigencia.desde, hasta: s.vigencia.hasta, tramoCierto: tramoOut(t) },
      certeza: { existencia: s.certeza.existencia, condicion: s.certeza.condicion, limites: s.certeza.limites ?? 'sin_dato' },
      fuentes: (s.fuentes ?? []).map((x) => ({ ...x })),
      ...(s.sinFundamento ? { sinFundamento: s.sinFundamento } : {}),
      geometria, geometriaDisponible: geometria.length > 0,
      control: Array.isArray(s.control) ? s.control.map((k) => ({ ...k })) : s.control,
      limitaciones: [...new Set([...(s.limitaciones ?? []), ...(geometria.length ? ['geometria-retrospectiva'] : [])])],
      derechos: { publicable: false, bloqueos: [...new Set(bloqueos)] },
    };
  });
  const cambios = cat.cambios.map((c) => {
    for (const x of c.fuentes ?? []) usedNormas.add(x.ref);
    return { id: c.id, titulo: c.titulo, tipo: c.tipo, fecha: c.fecha, ...(c.legal ? { legal: c.legal } : {}), fuentes: c.fuentes, afecta: c.afecta, geometria: c.geometria, ...(c.conflicto ? { conflicto: c.conflicto } : {}), ...(c.restricciones?.length ? { restricciones: c.restricciones } : {}), ...(c.sinNorma ? { sinNorma: c.sinNorma } : {}), ...(c.nota ? { nota: c.nota } : {}) };
  });
  const normaOut = (n) => ({ titulo: n.titulo, tipo: n.tipo, ...(n.corte ? { corte: Number(n.corte) } : {}), fecha: n.fecha, ...(n.fechaDetalle ? { fechaDetalle: n.fechaDetalle } : {}), url_oficial: n.url_oficial, textoOficialLeido: n.leida === 'texto', fichaOficialLeida: n.leida !== 'ninguna', fechaVerificacion: n.fechaVerificacion, ...(n.nota ? { nota: n.nota } : {}) });
  return {
    schemaVersion: 1,
    role: 'historical_states_catalog',
    label: cat.titulo ?? 'Catálogo de estados históricos',
    warning: jur.leyenda,
    alcance: cat.alcance,
    principios: cat.principios,
    vocabulario: { tiposEntidad: voc.tiposEntidad, condiciones: Object.fromEntries(Object.entries(voc.condiciones).map(([k, v]) => [k, { etiqueta: v.etiqueta, tiposEntidad: v.tiposEntidad, categoriaB1: v.categoriaB1 ?? null, ...(v.plano ? { plano: v.plano } : {}), ...(v.noAntes ? { noAntes: v.noAntes.fecha } : {}) }])), organizacion: voc.organizacion, tiposControl: voc.tiposControl },
    certezas: jur.certezas,
    dimensiones: jur.dimensiones,
    entidades: cat.entidades,
    relaciones: cat.relaciones ?? [],
    cambios,
    estados,
    conflictos: cat.conflictos,
    portadores,
    limitaciones: Object.fromEntries([...usedLim, 'geometria-retrospectiva'].filter((k, i, a) => a.indexOf(k) === i).sort().map((k) => [k, jur.limitaciones[k] ?? cat.limitacionesPropias?.[k]])),
    normas: Object.fromEntries([...usedNormas].sort().map((k) => [k, normaOut(jur.normas[k])])),
    counts: { entidades: Object.keys(cat.entidades).length, estados: estados.length, cambios: cambios.length, conflictos: cat.conflictos.length, portadores: Object.keys(portadores).length },
  };
}

export const stable = (obj) => JSON.stringify(obj) + '\n';

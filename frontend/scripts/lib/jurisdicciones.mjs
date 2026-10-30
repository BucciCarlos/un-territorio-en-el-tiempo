/**
 * Atribución administrativa por corte censal (R2-B1).
 *
 * Funciones puras y deterministas, sin dependencias nuevas:
 *  - validateTable: controles estructurales e HISTÓRICOS de la tabla de equivalencias;
 *  - assignUnits: asigna cada unidad censal a una regla (la primera que coincide);
 *  - dissolveGroups: agrupa por unión topológica de lados compartidos, SIN vértices nuevos;
 *  - geometryChecks: huecos, solapes, conservación de superficie;
 *  - buildCutDoc / buildMatrixDoc: documentos que se publican como componentes.
 *
 * La geometría de entrada son las reconstrucciones retrospectivas de la base censal (recortadas al contorno actual).
 * Nada de lo que se genera es una frontera política de la época ni indica control efectivo.
 */
import { createHash } from 'node:crypto';
import { hasAnida } from './restricted-terms.mjs';

export const ORD = ['sin_dato', 'baja', 'media', 'alta'];
const DIGITS = 5;
const EARTH_KM = 6371.0088;
/** Dominios aceptados como fuente oficial de una norma o de un dato censal. */
const OFFICIAL = /(^|\.)(infoleg\.gob\.ar|argentina\.gob\.ar|boletinoficial\.gob\.ar|ign\.gob\.ar|indec\.gob\.ar|hcdn\.gob\.ar|senado\.gob\.ar|congreso\.gob\.ar|saij\.gob\.ar)$/i;

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

/* ───────────────────────── fechas parciales ───────────────────────── */
/** 'YYYY' | 'YYYY-MM-DD' → [primer día posible, último día posible] (ISO, comparables como texto). */
export function dateRange(s) {
  if (typeof s !== 'string') return null;
  if (/^\d{4}$/.test(s)) return [`${s}-01-01`, `${s}-12-31`];
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return [s, s];
  return null;
}

/* ───────────────────────── selectores ───────────────────────── */
const SELECTOR_KEYS = ['terr1947', 'prov_nombre_actual', 'unit_ids', 'nombre_regex'];
export function matches(sel, props) {
  let ok = true;
  if (sel.terr1947) ok &&= sel.terr1947.map(String).includes(String(props.terr1947));
  if (sel.prov_nombre_actual) ok &&= sel.prov_nombre_actual.includes(props.prov_nombre_actual);
  if (sel.unit_ids) ok &&= sel.unit_ids.includes(props.id);
  if (sel.nombre_regex) ok &&= new RegExp(sel.nombre_regex).test(props.nombre ?? '');
  if (sel.y) ok &&= matches(sel.y, props);
  return ok;
}

/* ───────────────────────── evidencia y certeza ───────────────────────── */
/** Dimensiones de la certeza: existencia de la jurisdicción, su condición administrativa y sus límites geográficos. El control efectivo no se evalúa ni se representa. */
export const DIMENSIONES = ['existencia', 'condicion', 'limites'];
/** Dimensiones que una referencia puede declarar; «control» se cita como evidencia pero no se representa ni fundamenta la certeza. */
const PARA_VALIDOS = [...DIMENSIONES, 'control'];
/** Documentos de un censo o notas institucionales sobre él: acreditan lo que registraron en SU corte. */
const TIPOS_ACREDITA = ['censo', 'nota_institucional'];
/** ¿Qué acredita una referencia? Sin «para», una norma constitutiva acredita existencia y condición. */
const paraDe = (x) => x.para ?? ['existencia', 'condicion'];
/** Referencias que cuentan como fundamento de una dimensión en un corte. */
export function fundamentos(rule, table, dim) {
  return (rule.normas ?? []).filter((x) => ['constitutiva', 'acredita'].includes(x.relacion) && paraDe(x).includes(dim)).map((x) => ({ x, doc: table.normas[x.ref] })).filter((e) => e.doc);
}
/** Techo de certeza que permite la evidencia (la tabla puede ser más prudente, nunca menos). Solo existencia y condición se fundan en documentos. */
export function certezaMaxima(rule, table, dim = 'condicion') {
  if (rule.categoria === 'referencia_estadistica') return 'sin_dato';
  const cons = fundamentos(rule, table, dim).map((e) => e.doc);
  if (cons.some((n) => n.leida === 'texto')) return 'alta';
  if (cons.some((n) => n.leida === 'ficha')) return 'media';
  return 'baja';
}

/** Avisos calculados a partir de la evidencia (no se redactan a mano). */
export function avisosDe(rule, table) {
  const out = [];
  for (const x of rule.normas) {
    const n = table.normas[x.ref];
    if (!n || x.relacion !== 'constitutiva') continue;
    if (n.leida === 'ficha') out.push(`${n.titulo}: se consultó la ficha oficial; el articulado no pudo comprobarse.`);
    else if (n.leida === 'ninguna') out.push(`${n.titulo}: texto oficial no comprobado.`);
  }
  if (rule.tipoEvidencia === 'inferencia') out.push('Clasificación inferida por el proyecto: no es un dato histórico acreditado.');
  return out;
}

/* ───────────────────────── validación de la tabla ───────────────────────── */
/**
 * @param table  contenido de content/jurisdicciones.base.json
 * @param featuresOf  (corte) => Feature[] | null — unidades censales del corte (opcional: sin ellas solo se valida la forma)
 */
export function validateTable(table, featuresOf = () => null) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k);

  if (table?.schemaVersion !== 1) err('schemaVersion debe ser 1');
  for (const k of ['categorias', 'certezas', 'dimensiones', 'tiposEvidencia', 'relaciones', 'limitaciones', 'geometria', 'normas', 'filas', 'cortes', 'invariantes', 'leyenda']) if (!table?.[k]) err(`falta «${k}»`);
  if (errors.length) return { errors, warnings, assignments: new Map() };

  /* geometría y derechos: nunca se declara verificada una licencia por defecto */
  const g = table.geometria;
  if (g.fronterasHistoricasAcreditadas !== false) err('geometria.fronterasHistoricasAcreditadas debe ser false: son reconstrucciones retrospectivas');
  if (g.controlEfectivo !== false) err('geometria.controlEfectivo debe ser false: no se representa control efectivo');
  const lic = g.fuente?.license;
  if (!lic || !['pending', 'verified'].includes(lic.status)) err('geometria.fuente.license.status inválido');
  if (lic?.status === 'verified' && !(lic.decision?.por && /^\d{4}-\d{2}-\d{2}$/.test(lic.decision?.fecha ?? ''))) err('una licencia «verified» exige decision {por, fecha} del autor: el script no la decide');
  if (!String(g.fuente?.cita ?? '').trim()) err('geometria.fuente.cita vacía');

  /* normas */
  for (const [id, n] of Object.entries(table.normas)) {
    const w = `norma ${id}`;
    if (!dateRange(n.fecha)) err(`${w}: fecha inválida (${n.fecha})`);
    if (!['texto', 'ficha', 'ninguna'].includes(n.leida)) err(`${w}: «leida» inválido`);
    if (!String(n.titulo ?? '').trim()) err(`${w}: sin título`);
    if (n.leida !== 'ninguna') {
      let host = null;
      try { host = new URL(n.url_oficial).hostname; } catch { /* sin URL */ }
      if (!host || !OFFICIAL.test(host)) err(`${w}: leída (${n.leida}) pero sin URL de dominio oficial`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(n.fechaVerificacion ?? '')) err(`${w}: leída sin fechaVerificacion`);
    } else if (n.url_oficial) {
      let host = null;
      try { host = new URL(n.url_oficial).hostname; } catch { err(`${w}: URL inválida`); }
      if (host && !OFFICIAL.test(host)) err(`${w}: URL no oficial en una norma sin leer`);
    }
    if (hasAnida(JSON.stringify(n))) err(`${w}: referencia a ANIDA (material restringido)`);
  }
  for (const [id, f] of Object.entries(table.filas)) if (!f.nombre || !['actual', 'espacio_historico'].includes(f.tipo)) err(`fila ${id}: forma inválida`);
  for (const [id, text] of Object.entries(table.limitaciones)) if (!String(text).trim()) err(`limitación ${id}: vacía`);

  const ruleIds = new Set();
  const assignments = new Map();
  for (const [corte, spec] of Object.entries(table.cortes)) {
    const w0 = `corte ${corte}`;
    const c = spec.censo;
    if (!c || !dateRange(c.desde) || !dateRange(c.hasta) || c.desde > c.hasta) err(`${w0}: fecha del censo inválida`);
    if (c && c.verificada === false && !String(c.nota ?? '').trim()) err(`${w0}: fecha del censo no verificada sin nota`);
    if (c && c.verificada === true && !OFFICIAL.test(safeHost(c.fuente))) err(`${w0}: fecha verificada sin fuente oficial`);
    if (spec.geometria !== 'retrospectiva_censal') err(`${w0}: geometria debe ser «retrospectiva_censal»`);
    if (typeof spec.habilitado !== 'boolean') err(`${w0}: «habilitado» debe ser booleano`);
    const df = spec.defectosFuente;
    if (df && ((df.crucesDelContorno ?? 0) + (df.poligonosAnidadosSinHueco ?? 0) > 0) && !String(df.descripcion ?? '').trim()) err(`${w0}: defectos de la fuente declarados sin descripción`);
    if (spec.habilitado === false && !String(spec.motivo ?? '').trim()) err(`${w0}: corte deshabilitado sin motivo`);
    const seenFila = new Set();
    const seenGroup = new Set();
    for (const r of spec.reglas ?? []) {
      const w = `regla ${r.id}`;
      if (ruleIds.has(r.id)) err(`${w}: identificador repetido`);
      ruleIds.add(r.id);
      if (!r.id?.startsWith(`${corte}-`)) err(`${w}: el identificador debe empezar por «${corte}-»`);
      if (!has(table.categorias, r.categoria)) err(`${w}: categoría desconocida (${r.categoria})`);
      if (!ORD.includes(r.certeza)) err(`${w}: certeza inválida`);
      if (!has(table.tiposEvidencia, r.tipoEvidencia)) err(`${w}: tipoEvidencia desconocido`);
      if (!['media', 'baja'].includes(r.certezaExtension)) err(`${w}: certezaExtension debe ser «media» o «baja» (la geometría retrospectiva nunca es «alta»)`);
      if (!has(table.filas, r.fila)) err(`${w}: fila desconocida (${r.fila})`);
      if (!String(r.nombre ?? '').trim()) err(`${w}: sin nombre`);
      const selKeys = Object.keys(r.selector ?? {}).filter((k) => k !== 'y');
      if (selKeys.length !== 1 || !SELECTOR_KEYS.includes(selKeys[0])) err(`${w}: el selector debe tener exactamente una clave de ${SELECTOR_KEYS.join('|')}`);
      if (r.selector?.terr1947 && corte !== '1947') err(`${w}: terr1947 solo existe en el corte 1947`);
      if (seenFila.has(r.fila)) err(`${w}: la fila «${r.fila}» ya tiene otra regla en ${corte}`);
      seenFila.add(r.fila);
      const gk = `${r.fila}|${r.categoria}|${r.nombre}`;
      if (seenGroup.has(gk)) err(`${w}: grupo duplicado`);
      seenGroup.add(gk);
      for (const l of r.limitaciones ?? []) if (!has(table.limitaciones, l)) err(`${w}: limitación desconocida (${l})`);

      /* normas y fechas: una norma posterior al censo nunca fundamenta el estatus */
      const cons = [];
      for (const x of r.normas ?? []) {
        const n = table.normas[x.ref];
        if (!n) { err(`${w}: norma desconocida (${x.ref})`); continue; }
        if (!has(table.relaciones, x.relacion)) { err(`${w}: relación desconocida (${x.relacion})`); continue; }
        for (const d of x.para ?? []) if (!PARA_VALIDOS.includes(d)) err(`${w}: «para» desconocido (${d})`);
        const [first, last] = dateRange(n.fecha) ?? ['', ''];
        const fundaEstatus = paraDe(x).some((d) => d === 'existencia' || d === 'condicion');
        if (x.relacion === 'acredita') {
          if (fundaEstatus) cons.push(n);
          /* un volumen del censo (publicado después) acredita lo que el censo registró en SU corte, no otro */
          if (!TIPOS_ACREDITA.includes(n.tipo) || String(n.corte) !== corte) err(`${w}: «acredita» exige un documento del censo de ${corte} (${x.ref})`);
          if (!String(x.localizador ?? '').trim()) err(`${w}: «acredita» exige un localizador (página, cuadro o firma) para ${x.ref}`);
        }
        if (x.relacion === 'constitutiva') {
          if (fundaEstatus) cons.push(n);
          if (c && last > c.desde) err(`${w}: la norma «${x.ref}» (${n.fecha}) no es anterior al censo (${c.desde}): no puede ser constitutiva`);
          if (TIPOS_ACREDITA.includes(n.tipo)) err(`${w}: un documento del censo no es constitutivo; usar «acredita»`);
        }
        if (x.relacion === 'posterior' && c && first <= c.hasta) err(`${w}: «${x.ref}» figura como posterior pero su fecha (${n.fecha}) no lo es`);
        if (x.relacion === 'marco' && c && first > c.hasta) err(`${w}: «${x.ref}» figura como marco pero es posterior al censo`);
      }

      /* certeza ≤ techo que permite la evidencia, por dimensión */
      if (!ORD.includes(r.certezaExistencia)) err(`${w}: certezaExistencia inválida`);
      if (r.controlEfectivo !== 'no_representado') err(`${w}: controlEfectivo debe ser «no_representado»: no se representa control efectivo`);
      for (const [dim, val] of [['existencia', r.certezaExistencia], ['condicion', r.certeza]]) {
        const techo = certezaMaxima(r, table, dim);
        if (ORD.indexOf(val) > ORD.indexOf(techo)) err(`${w}: certeza de ${dim} «${val}» supera lo que permite la evidencia («${techo}»)`);
        if (val === 'alta' && !fundamentos(r, table, dim).some((e) => e.doc.leida === 'texto')) err(`${w}: «alta» en ${dim} exige un documento con texto oficial leído`);
      }
      if (ORD.indexOf(r.certeza) > ORD.indexOf(r.certezaExistencia)) err(`${w}: la condición administrativa no puede ser más cierta que la existencia`);
      /* la condición debe documentarse individualmente: una norma que nombra a la jurisdicción, o un documento con localizador */
      if (['provincia', 'territorio_nacional'].includes(r.categoria) && ORD.indexOf(r.certeza) >= ORD.indexOf('media')) {
        const individual = fundamentos(r, table, 'condicion').some((e) => String(e.x.localizador ?? '').trim() || ['ley', 'decreto', 'decreto_ley'].includes(e.doc.tipo));
        if (!individual) err(`${w}: la condición «${r.categoria}» con certeza ${r.certeza} exige evidencia individual (norma o documento con localizador)`);
      }

      /* coherencia entre el tipo de evidencia y las normas */
      const best = cons.some((n) => n.leida === 'texto') ? 'texto' : cons.some((n) => n.leida === 'ficha') ? 'ficha' : cons.length ? 'ninguna' : null;
      const expected = { texto: ['norma_verificada'], ficha: ['norma_verificada_ficha', 'norma_verificada'], ninguna: ['norma_no_verificada'] };
      if (r.tipoEvidencia === 'estadistica') {
        if (r.categoria !== 'referencia_estadistica' || r.certeza !== 'sin_dato') err(`${w}: «estadistica» exige categoría referencia_estadistica y certeza sin_dato`);
      } else if (r.tipoEvidencia === 'inferencia' || r.tipoEvidencia === 'reclamo') {
        if (best === 'texto' || best === 'ficha') err(`${w}: hay una norma constitutiva leída; el tipo no puede ser «${r.tipoEvidencia}»`);
        if (ORD.indexOf(r.certeza) > ORD.indexOf('baja')) err(`${w}: una ${r.tipoEvidencia} no puede superar certeza «baja»`);
        if (r.tipoEvidencia === 'inferencia' && !String(r.etiqueta ?? '').trim()) err(`${w}: una inferencia exige la etiqueta pública «Inferencia del proyecto»`);
      } else {
        if (best === null) err(`${w}: tipo «${r.tipoEvidencia}» sin norma constitutiva`);
        else if (!expected[best].includes(r.tipoEvidencia)) err(`${w}: el tipo «${r.tipoEvidencia}» no corresponde a la mejor norma constitutiva («${best}»)`);
      }
      /* una clasificación sin norma comprobada jamás se presenta como provincia/territorio con certeza media o alta */
      if (!cons.length && r.categoria !== 'referencia_estadistica' && ORD.indexOf(r.certeza) > ORD.indexOf('baja')) err(`${w}: sin norma constitutiva no puede superar certeza «baja»`);
    }

    /* cobertura de unidades */
    if (spec.habilitado) {
      const features = featuresOf(corte);
      if (features) {
        const a = assignUnits(features, spec.reglas);
        assignments.set(corte, a);
        if (a.unassigned.length) err(`${w0}: ${a.unassigned.length} unidades sin atribución (${a.unassigned.slice(0, 5).join(', ')}…)`);
        for (const [rid, n] of a.count) if (n === 0) err(`regla ${rid}: no coincide con ninguna unidad (regla muerta o tapada por otra anterior)`);
      }
    }
  }

  /* invariantes históricos declarados en la tabla */
  const cell = (corte, fila) => table.cortes[corte]?.reglas.find((r) => r.fila === fila);
  for (const inv of table.invariantes) {
    const w = `invariante ${inv.tipo}`;
    if (inv.tipo === 'cortes_habilitados') {
      const on = Object.entries(table.cortes).filter(([, s]) => s.habilitado).map(([k]) => k).sort();
      if (JSON.stringify(on) !== JSON.stringify([...inv.cortes].sort())) err(`${w}: cortes habilitados ${on.join(',')} ≠ ${inv.cortes.join(',')}`);
    } else if (inv.tipo === 'categoria_prohibida') {
      for (const r of table.cortes[inv.corte]?.reglas ?? []) if (r.categoria === inv.categoria) err(`${w}: ${r.id} usa «${inv.categoria}» en ${inv.corte}`);
    } else if (inv.tipo === 'fila_sin_celdas_antes_de') {
      for (const [corte, s] of Object.entries(table.cortes)) if (Number(corte) < inv.anio && s.reglas.some((r) => r.fila === inv.fila)) err(`${w}: la fila «${inv.fila}» tiene celda en ${corte} (< ${inv.anio})`);
    } else if (inv.tipo === 'categoria_esperada') {
      const r = cell(inv.corte, inv.fila);
      if (!r) err(`${w}: no hay celda ${inv.fila}@${inv.corte}`);
      else if (r.categoria !== inv.categoria) err(`${w}: ${inv.fila}@${inv.corte} es «${r.categoria}», se esperaba «${inv.categoria}»`);
    } else if (inv.tipo === 'requiere_limitacion') {
      const r = cell(inv.corte, inv.fila);
      if (!r) err(`${w}: no hay celda ${inv.fila}@${inv.corte}`);
      else if (!(r.limitaciones ?? []).includes(inv.limitacion)) err(`${w}: ${r.id} debe declarar la limitación «${inv.limitacion}»`);
    } else err(`${w}: tipo de invariante desconocido`);
  }

  /* E19 · política de aplicabilidad espacial (la usa el catálogo de estados; no cambia ninguna geometría de esta tabla) */
  const ap = table.aplicabilidadEspacial;
  if (ap !== undefined) {
    if (!ap || typeof ap.id !== 'string' || ap.version !== 1 || !Array.isArray(ap.criterios) || !ap.criterios.length || typeof ap.noAcredita !== 'string') err('aplicabilidadEspacial: falta id, version 1, criterios o noAcredita');
    for (const [i, r] of (ap?.restricciones ?? []).entries()) {
      const w = `aplicabilidadEspacial.restricciones[${i}]`;
      const spec = table.cortes[r.corte];
      if (!spec) { err(`${w}: corte desconocido (${r.corte})`); continue; }
      if (!['ambos', 'anterior', 'posterior'].includes(r.lado)) err(`${w}: lado inválido (${r.lado})`);
      if (!has(table.limitaciones, r.limitacion)) err(`${w}: limitación desconocida (${r.limitacion})`);
      if (typeof r.motivo !== 'string' || !r.motivo.trim()) err(`${w}: sin motivo`);
      // La restricción debe apoyarse en una limitación que la propia tabla declara para al menos una de las reglas restringidas.
      const reglas = (r.reglas ?? []).map((id) => spec.reglas.find((x) => x.id === id));
      if (!reglas.length || reglas.some((x) => !x)) err(`${w}: regla desconocida en ${r.corte}`);
      else if (!reglas.some((x) => (x.limitaciones ?? []).includes(r.limitacion))) err(`${w}: ninguna regla restringida declara la limitación «${r.limitacion}»`);
    }
    /* E19 tanda 2 · tramos declarados por grupo (H5/H6) y reutilizaciones homólogas: fechas válidas, grupo de un corte habilitado y fundamento */
    const ISOX = /^\d{4}-\d{2}-\d{2}$/;
    const grupos = new Set(Object.entries(table.cortes).filter(([, s]) => s.habilitado).flatMap(([c, s]) => s.reglas.map((r) => `${c}-${r.fila}`)));
    for (const d of ap?.declaradas ?? []) {
      const w = `aplicabilidadEspacial.declaradas[${d.grupo}]`;
      if (!grupos.has(d.grupo)) err(`${w}: grupo inexistente o de un corte no habilitado`);
      for (const t of d.tramos ?? []) {
        if (!ISOX.test(t.desde) || !ISOX.test(t.hasta) || t.desde > t.hasta) err(`${w}: tramo inválido ${t.desde}…${t.hasta}`);
        if (!['aplicable', 'aplicable_con_advertencia'].includes(t.modo)) err(`${w}: modo no adoptable (${t.modo})`);
        if (!t.fundamento?.propuesta || !t.fundamento?.texto) err(`${w}: tramo sin fundamento`);
      }
    }
    for (const r of ap?.reutilizaciones ?? []) {
      const w = `aplicabilidadEspacial.reutilizaciones[${r.grupo}→${r.estado}]`;
      if (!grupos.has(r.grupo) || !grupos.has(r.homologo)) err(`${w}: grupo u homólogo inexistente`);
      if (!ISOX.test(r.desde) || !ISOX.test(r.hasta) || r.desde > r.hasta || !r.fundamento?.texto) err(`${w}: tramo o fundamento inválido`);
    }
  }
  return { errors, warnings, assignments };
}

function safeHost(u) {
  try { return new URL(u).hostname; } catch { return ''; }
}

/* ───────────────────────── asignación de unidades ───────────────────────── */
export function assignUnits(features, reglas) {
  const of = []; // índice de regla por unidad
  const count = new Map(reglas.map((r) => [r.id, 0]));
  const unassigned = [];
  const overlapping = new Map(); // unidades que coinciden con más de una regla (informativo)
  features.forEach((f, i) => {
    const hits = reglas.filter((r) => matches(r.selector, f.properties));
    if (!hits.length) { of.push(-1); unassigned.push(f.properties.id); return; }
    of.push(reglas.indexOf(hits[0]));
    count.set(hits[0].id, count.get(hits[0].id) + 1);
    if (hits.length > 1) overlapping.set(f.properties.id, hits.map((h) => h.id));
  });
  return { of, count, unassigned, overlapping };
}

/* ───────────────────────── unión topológica ───────────────────────── */
function* ringsOf(g) {
  if (!g) return;
  if (g.type === 'Polygon') yield* g.coordinates.map((r, i) => [r, i]);
  else if (g.type === 'MultiPolygon') for (const p of g.coordinates) yield* p.map((r, i) => [r, i]);
}

/** Área (km²) de un anillo en la proyección cilíndrica equivalente de Lambert (conserva superficies). */
function ringAreaKm2(ring) {
  let s = 0;
  for (let i = 0; i + 1 < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    s += (x1 * Math.PI / 180) * Math.sin(y2 * Math.PI / 180) - (x2 * Math.PI / 180) * Math.sin(y1 * Math.PI / 180);
  }
  return (s / 2) * EARTH_KM * EARTH_KM;
}
const planarArea = (pts) => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i]; const b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return s / 2;
};

/**
 * @param features unidades censales
 * @param groupOf  índice de grupo por unidad (≥ 0)
 * @returns { vertices, groups:[{rings:[{ids,area}], polygons:[{outer, holes}]}], arcs, stats }
 */
export function dissolveGroups(features, groupOf, groupCount) {
  const ids = new Map();
  const pts = [];
  const vid = (p) => {
    const k = `${p[0].toFixed(DIGITS)},${p[1].toFixed(DIGITS)}`;
    let id = ids.get(k);
    if (id === undefined) { id = pts.length; ids.set(k, id); pts.push([p[0], p[1]]); }
    return id;
  };
  const owner = new Map(); // "a>b" → grupo
  const out = new Map(); // a → [b…] por grupo se resuelve luego
  const stats = { sameDirectionDuplicates: 0, degenerateRings: 0, unitArea: new Array(groupCount).fill(0), edges: 0 };
  const edgeList = [];
  features.forEach((f, fi) => {
    const grp = groupOf[fi];
    for (const [ring0, ri] of ringsOf(f.geometry)) {
      const ring = [];
      for (const p of ring0) { const v = vid(p); if (ring[ring.length - 1] !== v) ring.push(v); }
      if (ring.length > 1 && ring[0] === ring[ring.length - 1]) ring.pop();
      if (ring.length < 3) { stats.degenerateRings++; continue; }
      let a = planarArea(ring.map((v) => pts[v]));
      if (a === 0) { stats.degenerateRings++; continue; }
      const outer = ri === 0;
      if ((outer && a < 0) || (!outer && a > 0)) ring.reverse();
      stats.unitArea[grp] += (outer ? 1 : -1) * Math.abs(ringAreaKm2(ring.map((v) => pts[v]).concat([pts[ring[0]]])));
      for (let i = 0; i < ring.length; i++) {
        const u = ring[i];
        const v = ring[(i + 1) % ring.length];
        const key = `${u}>${v}`;
        if (owner.has(key)) stats.sameDirectionDuplicates++;
        owner.set(key, grp);
        edgeList.push([u, v, grp]);
        stats.edges++;
      }
    }
  });
  /* lado conservado = el sentido inverso no pertenece al mismo grupo */
  const kept = Array.from({ length: groupCount }, () => []);
  for (const [u, v, grp] of edgeList) if (owner.get(`${v}>${u}`) !== grp) kept[grp].push([u, v]);

  const angle = (a, b) => Math.atan2(pts[b][1] - pts[a][1], pts[b][0] - pts[a][0]);
  const groups = kept.map((edges) => {
    const outs = new Map();
    for (const e of edges) { if (!outs.has(e[0])) outs.set(e[0], []); outs.get(e[0]).push(e); }
    const used = new Set();
    const rings = [];
    for (const start of edges) {
      if (used.has(start)) continue;
      const ring = [start[0]];
      let cur = start;
      for (;;) {
        used.add(cur);
        ring.push(cur[1]);
        if (cur[1] === start[0]) break;
        const cands = (outs.get(cur[1]) ?? []).filter((e) => !used.has(e));
        if (!cands.length) { ring.length = 0; break; }
        if (cands.length === 1) { cur = cands[0]; continue; }
        /* primer lado girando en sentido horario desde el sentido inverso de llegada */
        const back = angle(cur[1], cur[0]);
        cur = cands.map((e) => ({ e, d: ((back - angle(e[0], e[1])) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI })).sort((p, q) => p.d - q.d)[0].e;
      }
      if (ring.length) { ring.pop(); rings.push({ ids: ring, area: planarArea(ring.map((v) => pts[v])) }); }
    }
    return { rings };
  });

  /* polígonos con huecos */
  for (const g of groups) {
    const outers = g.rings.filter((r) => r.area > 0);
    const holes = g.rings.filter((r) => r.area < 0);
    g.polygons = outers.map((o) => ({ outer: o, holes: [] }));
    for (const h of holes) {
      const probe = h.ids.map((v) => pts[v]).find((p) => true);
      const hostCandidates = g.polygons.filter((pg) => pointInRing(probe, pg.outer.ids.map((v) => pts[v])) && !h.ids.every((v) => pg.outer.ids.includes(v)));
      hostCandidates.sort((a, b) => a.outer.area - b.outer.area);
      (hostCandidates[0] ?? g.polygons[0])?.holes.push(h);
    }
  }
  return { pts, groups, owner, stats };
}

function pointInRing(p, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Punto de rótulo: dentro de la parte mayor visible (evita el sector antártico y las islas lejanas). */
export function labelPoint(group, pts) {
  const polys = group.polygons;
  if (!polys.length) return null;
  const visible = polys.filter((pg) => { const ring = pg.outer.ids.map((v) => pts[v]); const lat = ring.reduce((s, p) => s + p[1], 0) / ring.length; return lat >= -57 && lat <= -20; });
  const pool = visible.length ? visible : polys;
  const big = pool.reduce((a, b) => (b.outer.area > a.outer.area ? b : a));
  const ring = big.outer.ids.map((v) => pts[v]);
  const holes = big.holes.map((h) => h.ids.map((v) => pts[v]));
  let cx = 0, cy = 0, a2 = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i]; const [x2, y2] = ring[(i + 1) % ring.length];
    const c = x1 * y2 - x2 * y1; a2 += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c;
  }
  const inside = (p) => pointInRing(p, ring) && !holes.some((h) => pointInRing(p, h));
  const centroid = [cx / (3 * a2), cy / (3 * a2)];
  if (inside(centroid)) return centroid;
  /* cuerda horizontal más larga que pasa por el centroide */
  const xs = [];
  for (const r of [ring, ...holes]) for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i]; const [x2, y2] = r[(i + 1) % r.length];
    if ((y1 > centroid[1]) !== (y2 > centroid[1])) xs.push(x1 + ((centroid[1] - y1) * (x2 - x1)) / (y2 - y1));
  }
  xs.sort((p, q) => p - q);
  let best = null;
  for (let i = 0; i + 1 < xs.length; i += 2) if (!best || xs[i + 1] - xs[i] > best[1] - best[0]) best = [xs[i], xs[i + 1]];
  return best ? [(best[0] + best[1]) / 2, centroid[1]] : pts[big.outer.ids[0]];
}

/* ───────────────────────── controles geométricos ───────────────────────── */
const segmentsCross = (p1, p2, p3, p4) => {
  const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = o(p3, p4, p1), d2 = o(p3, p4, p2), d3 = o(p1, p2, p3), d4 = o(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
};

/** Cruces propios entre los lados del contorno de un conjunto (grilla uniforme; ignora lados que comparten extremo). */
export function outlineCrossings(rings, pts) {
  const cell = 0.5;
  const grid = new Map();
  const segs = [];
  for (const r of rings) for (let i = 0; i < r.ids.length; i++) {
    const a = r.ids[i]; const b = r.ids[(i + 1) % r.ids.length];
    const s = { a, b, id: segs.length };
    segs.push(s);
    const [x0, x1] = [Math.min(pts[a][0], pts[b][0]), Math.max(pts[a][0], pts[b][0])];
    const [y0, y1] = [Math.min(pts[a][1], pts[b][1]), Math.max(pts[a][1], pts[b][1])];
    for (let gx = Math.floor(x0 / cell); gx <= Math.floor(x1 / cell); gx++) for (let gy = Math.floor(y0 / cell); gy <= Math.floor(y1 / cell); gy++) {
      const k = `${gx},${gy}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(s);
    }
  }
  let n = 0;
  const seen = new Set();
  for (const list of grid.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const s = list[i], t = list[j];
    if (s.a === t.a || s.a === t.b || s.b === t.a || s.b === t.b) continue;
    const key = s.id < t.id ? `${s.id}|${t.id}` : `${t.id}|${s.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (segmentsCross(pts[s.a], pts[s.b], pts[t.a], pts[t.b])) n++;
  }
  return n;
}

/**
 * Controles geométricos de un corte. `holesAccepted`: huecos de la malla fuente que ya existen en la base censal.
 * Devuelve { errors, report }.
 */
export function geometryChecks(features, assignment, reglas, holesAccepted = 0, known = {}) {
  const errors = [];
  const n = reglas.length;
  const diss = dissolveGroups(features, assignment.of, n);
  const report = { unidades: features.length, grupos: n, lados: diss.stats.edges, anillosDegenerados: diss.stats.degenerateRings, ladosMismoSentidoRepetidos: diss.stats.sameDirectionDuplicates };
  if (diss.stats.degenerateRings) errors.push(`${diss.stats.degenerateRings} anillos degenerados en la fuente`);
  if (diss.stats.sameDirectionDuplicates) errors.push(`${diss.stats.sameDirectionDuplicates} lados repetidos en el mismo sentido (solape entre unidades)`);

  /* conservación de superficie por grupo */
  let worst = 0;
  diss.groups.forEach((g, i) => {
    const area = g.polygons.reduce((s, pg) => s + Math.abs(ringAreaKm2(pg.outer.ids.map((v) => diss.pts[v]).concat([diss.pts[pg.outer.ids[0]]]))) - pg.holes.reduce((q, h) => q + Math.abs(ringAreaKm2(h.ids.map((v) => diss.pts[v]).concat([diss.pts[h.ids[0]]]))), 0), 0);
    const ref = diss.stats.unitArea[i];
    const rel = ref ? Math.abs(area - ref) / ref : 0;
    worst = Math.max(worst, rel);
    if (rel > 1e-6) errors.push(`${reglas[i].id}: la superficie agrupada difiere de la suma de unidades (${(rel * 100).toFixed(4)} %)`);
    if (!g.polygons.length) errors.push(`${reglas[i].id}: la unión no produjo polígonos`);
  });
  report.diferenciaRelativaMaximaDeSuperficie = worst;

  /* huecos y solapes: la unión de TODO debe ser el contorno de la malla, sin cruces ni anillos superpuestos */
  const all = dissolveGroups(features, features.map(() => 0), 1);
  const rings = all.groups[0].rings;
  const holes = rings.filter((r) => r.area < 0).length;
  const crossings = outlineCrossings(rings, all.pts);
  report.huecosDeLaMalla = holes;
  report.huecosAceptados = holesAccepted;
  report.crucesDelContorno = crossings;
  report.crucesConocidosDeLaFuente = known.crucesDelContorno ?? 0;
  const outers = all.groups[0].polygons;
  let nested = 0;
  outers.forEach((p, i) => outers.forEach((q, j) => { if (i !== j && p.outer.area < q.outer.area && pointInRing(all.pts[p.outer.ids[0]], q.outer.ids.map((v) => all.pts[v])) && !q.holes.some((h) => pointInRing(all.pts[p.outer.ids[0]], h.ids.map((v) => all.pts[v])))) nested++; }));
  report.poligonosAnidadosSinHueco = nested;
  report.anidadosConocidosDeLaFuente = known.poligonosAnidadosSinHueco ?? 0;
  /* defectos que YA trae la base censal (protegida, no se corrige): se declaran en la tabla y deben coincidir exactamente */
  if (holes !== holesAccepted) errors.push(`huecos en la malla: ${holes} (aceptados ${holesAccepted})`);
  if (crossings !== (known.crucesDelContorno ?? 0)) errors.push(`cruces entre lados del contorno: ${crossings} (declarados ${known.crucesDelContorno ?? 0})`);
  if (nested !== (known.poligonosAnidadosSinHueco ?? 0)) errors.push(`polígonos contenidos en otro sin hueco: ${nested} (declarados ${known.poligonosAnidadosSinHueco ?? 0})`);
  return { errors, report, diss };
}

/* ───────────────────────── arcos entre jurisdicciones ───────────────────────── */
/** Lados compartidos por dos grupos distintos, una sola vez. NO incluye el contorno exterior (es el contorno actual, no una frontera de época). */
export function sharedArcs(diss, groupCount) {
  const { pts, owner } = diss;
  const edgesBy = new Map(); // "a|b" → [[u,v]…]
  for (const [key, grp] of owner) {
    const [u, v] = key.split('>').map(Number);
    const other = owner.get(`${v}>${u}`);
    if (other === undefined || other === grp || grp > other) continue;
    const k = `${grp}|${other}`;
    if (!edgesBy.has(k)) edgesBy.set(k, []);
    edgesBy.get(k).push([u, v]);
  }
  const arcs = [];
  for (const k of [...edgesBy.keys()].sort((x, y) => { const [a1, b1] = x.split('|').map(Number); const [a2, b2] = y.split('|').map(Number); return a1 - a2 || b1 - b2; })) {
    const [a, b] = k.split('|').map(Number);
    const edges = edgesBy.get(k);
    const adj = new Map();
    edges.forEach((e, i) => { for (const v of e) { if (!adj.has(v)) adj.set(v, []); adj.get(v).push(i); } });
    const used = new Array(edges.length).fill(false);
    const walk = (start, first) => {
      used[first] = true;
      const chain = [start, edges[first][0] === start ? edges[first][1] : edges[first][0]];
      for (;;) {
        const cur = chain[chain.length - 1];
        const next = (adj.get(cur) ?? []).find((j) => !used[j]);
        if (next === undefined) break;
        used[next] = true;
        chain.push(edges[next][0] === cur ? edges[next][1] : edges[next][0]);
      }
      arcs.push({ a, b, p: chain.map((v) => pts[v]) });
    };
    for (const [v, list] of adj) if (list.length !== 2) for (const j of list) if (!used[j]) walk(v, j);
    for (let j = 0; j < edges.length; j++) if (!used[j]) walk(edges[j][0], j);
  }
  return arcs;
}

/* ───────────────────────── documentos publicables ───────────────────────── */
const r1 = (x) => Math.round(x);
const r4 = (x) => Math.round(x * 1e4) / 1e4;
const pairs = (ids, pts) => ids.map((v) => [pts[v][0], pts[v][1]]);
const closed = (arr) => [...arr, arr[0]];

const refOut = (x) => ({ ref: x.ref, relacion: x.relacion, ...(x.para ? { para: [...x.para] } : {}), ...(x.localizador ? { localizador: x.localizador } : {}) });
const publicNorma = (n) => ({ titulo: n.titulo, tipo: n.tipo, ...(n.corte ? { corte: Number(n.corte) } : {}), fecha: n.fecha, ...(n.fechaDetalle ? { fechaDetalle: n.fechaDetalle } : {}), url_oficial: n.url_oficial, textoOficialLeido: n.leida === 'texto', fichaOficialLeida: n.leida !== 'ninguna', fechaVerificacion: n.fechaVerificacion, ...(n.nota ? { nota: n.nota } : {}) });

/** Documento de un corte: FeatureCollection de grupos + arcos compartidos. */
export function buildCutDoc(table, corte, features, inputBytes) {
  const spec = table.cortes[corte];
  const assignment = assignUnits(features, spec.reglas);
  if (assignment.unassigned.length) throw new Error(`corte ${corte}: unidades sin atribuir`);
  const holesAccepted = spec.huecosAceptados ?? 0;
  const { errors, report, diss } = geometryChecks(features, assignment, spec.reglas, holesAccepted, spec.defectosFuente ?? {});
  const usedNormas = new Set();
  const usedLim = new Set();
  const feats = spec.reglas.map((r, i) => {
    const g = diss.groups[i];
    const area = g.polygons.reduce((s, pg) => s + Math.abs(ringAreaKm2(closed(pairs(pg.outer.ids, diss.pts)))) - pg.holes.reduce((q, h) => q + Math.abs(ringAreaKm2(closed(pairs(h.ids, diss.pts)))), 0), 0);
    for (const x of r.normas) usedNormas.add(x.ref);
    for (const l of r.limitaciones ?? []) usedLim.add(l);
    const lp = labelPoint(g, diss.pts);
    return {
      type: 'Feature',
      properties: {
        id: `${corte}-${r.fila}`, fila: r.fila, nombre: r.nombre, ...(r.detalle ? { detalle: r.detalle } : {}),
        categoria: r.categoria, certezaExistencia: r.certezaExistencia, certeza: r.certeza, certezaLimites: r.certezaExtension, controlEfectivo: r.controlEfectivo, tipoEvidencia: r.tipoEvidencia,
        ...(r.etiqueta ? { etiqueta: r.etiqueta } : {}),
        normas: r.normas.map(refOut),
        limitaciones: [...(r.limitaciones ?? [])],
        avisos: avisosDe(r, table),
        unidades: assignment.count.get(r.id), unidadIds: features.filter((_, k) => assignment.of[k] === i).map((f) => f.properties.id).sort(), areaKm2: r1(area), rotuloEn: lp ? [r4(lp[0]), r4(lp[1])] : null,
      },
      geometry: {
        type: 'MultiPolygon',
        coordinates: g.polygons.map((pg) => [closed(pairs(pg.outer.ids, diss.pts)), ...pg.holes.map((h) => closed(pairs(h.ids, diss.pts)))]),
      },
    };
  });
  const arcs = sharedArcs(diss, spec.reglas.length).map((a) => ({ a: feats[a.a].properties.id, b: feats[a.b].properties.id, p: a.p }));
  const categorias = {};
  for (const r of spec.reglas) categorias[r.categoria] = table.categorias[r.categoria].etiqueta;
  const doc = {
    type: 'FeatureCollection',
    schemaVersion: 1,
    role: 'administrative_attribution',
    corte: Number(corte),
    label: `Atribución administrativa al censo de ${corte}`,
    warning: table.leyenda,
    geometria: { tipo: table.geometria.tipo, descripcion: table.geometria.descripcion, fronterasHistoricasAcreditadas: false, controlEfectivo: false },
    derivedFrom: `geo/censos/${corte}.geojson`,
    inputSha256: sha256(inputBytes),
    censo: { desde: spec.censo.desde, hasta: spec.censo.hasta, fechaVerificada: spec.censo.verificada, ...(spec.censo.nota ? { nota: spec.censo.nota } : {}) },
    attribution: table.geometria.fuente.cita,
    license: table.geometria.fuente.license,
    categorias,
    certezas: table.certezas,
    dimensiones: table.dimensiones,
    relaciones: table.relaciones,
    limitaciones: Object.fromEntries([...usedLim].sort().map((k) => [k, table.limitaciones[k]])),
    normas: Object.fromEntries([...usedNormas].sort().map((k) => [k, publicNorma(table.normas[k])])),
    controlesGeometricos: {
      sinUnidadesSinAtribuir: true, huecosDeLaMalla: report.huecosDeLaMalla, ladosSolapados: report.ladosMismoSentidoRepetidos,
      crucesDelContornoDeLaFuente: report.crucesDelContorno, anillosContenidosDeLaFuente: report.poligonosAnidadosSinHueco,
      ...(spec.defectosFuente?.descripcion ? { descripcionDefectosDeLaFuente: spec.defectosFuente.descripcion } : {}),
      verticesNuevos: 0,
    },
    counts: { grupos: feats.length, unidades: features.length, arcos: arcs.length, vertices: feats.reduce((s, f) => s + f.geometry.coordinates.reduce((q, p) => q + p.reduce((z, r) => z + r.length, 0), 0), 0) },
    features: feats,
    arcos: arcs,
  };
  return { doc, errors, report, assignment };
}

/** Matriz de estatus: filas = jurisdicciones; columnas = cortes habilitados. Sin geometría. */
export function buildMatrixDoc(table) {
  const cortes = Object.entries(table.cortes).filter(([, s]) => s.habilitado).map(([k]) => k).sort();
  const filasUsadas = new Map();
  const usedNormas = new Set();
  const usedLim = new Set();
  for (const corte of cortes) for (const r of table.cortes[corte].reglas) {
    if (!filasUsadas.has(r.fila)) filasUsadas.set(r.fila, {});
    filasUsadas.get(r.fila)[corte] = {
      nombre: r.nombre, ...(r.detalle ? { detalle: r.detalle } : {}), categoria: r.categoria, certezaExistencia: r.certezaExistencia, certeza: r.certeza, certezaLimites: r.certezaExtension, controlEfectivo: r.controlEfectivo, tipoEvidencia: r.tipoEvidencia,
      ...(r.etiqueta ? { etiqueta: r.etiqueta } : {}),
      normas: r.normas.map(refOut), limitaciones: [...(r.limitaciones ?? [])], avisos: avisosDe(r, table),
    };
    for (const x of r.normas) usedNormas.add(x.ref);
    for (const l of r.limitaciones ?? []) usedLim.add(l);
  }
  const orden = Object.keys(table.filas);
  return {
    schemaVersion: 1,
    role: 'status_matrix',
    label: 'Estatus administrativo por corte censal',
    warning: table.leyenda,
    nota: 'La matriz muestra el estatus administrativo atribuido a cada jurisdicción en cada censo. Las celdas vacías indican que la entidad no existía como tal en ese corte o que el corte no la distingue. No registra el período entre censos ni el control efectivo.',
    cortes: cortes.map((k) => ({ corte: Number(k), censo: { desde: table.cortes[k].censo.desde, hasta: table.cortes[k].censo.hasta, fechaVerificada: table.cortes[k].censo.verificada } })),
    categorias: Object.fromEntries(Object.entries(table.categorias).map(([k, v]) => [k, v.etiqueta])),
    certezas: table.certezas,
    dimensiones: table.dimensiones,
    relaciones: table.relaciones,
    filas: orden.filter((k) => filasUsadas.has(k)).map((k) => ({ id: k, nombre: table.filas[k].nombre, tipo: table.filas[k].tipo, celdas: filasUsadas.get(k) })),
    limitaciones: Object.fromEntries([...usedLim].sort().map((k) => [k, table.limitaciones[k]])),
    normas: Object.fromEntries([...usedNormas].sort().map((k) => [k, publicNorma(table.normas[k])])),
  };
}

export const stable = (obj) => JSON.stringify(obj) + '\n';

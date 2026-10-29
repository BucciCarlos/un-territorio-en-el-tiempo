#!/usr/bin/env node
/**
 * E18-H — Integración histórica de los informes E16-D1 a E16-D4 (aprobados por el autor).
 *
 * Aplica sobre los archivos fuente que leen los generadores (6C, 6D, 6E, 6G, 6L, 6R, 6S, contenido editorial y localizaciones) las
 * redacciones, atribuciones, reservas, fuentes y localizadores que proponen los informes, en su versión prudente cuando son CONDICIONADOS.
 * No aprueba nada, no toca aprobaciones, no levanta retenciones, no mueve geometrías ni fechas de estado.
 *
 * Idempotente: cada operación fija un valor (no acumula). `--check` no escribe: falla si algún archivo no coincide con lo que se aplicaría.
 * Las tablas de actores y de localizadores por fuente viven en `frontend/scripts/lib/history.mjs` (ACTORES_6S, LOCALIZADORES_E16).
 * Después de aplicar se regenera SOLO lo derivado con los generadores: editorial, narrative, events, corrections, lugares, estados:tiempos.
 *
 * Uso:  node research/e18/aplicar-e16.mjs [--check]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { csvEditor, parseSpans } from '../e15/lib-csv.mjs';
import { textos } from './textos-e16.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RES = join(ROOT, 'research', 'ampliacion-concurso');
const ED = join(ROOT, 'research', 'contenido-editorial');
const FE = join(ROOT, 'frontend');
const CHECK = process.argv.includes('--check');
const T = textos;

const pending = [];
const put = (file, text) => {
  const prev = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (prev === text) return;
  if (CHECK) { pending.push(file.replace(ROOT + '/', '')); return; }
  writeFileSync(file, text);
};
const saveCsv = (ed, file) => put(file, ed.text());

/** JSON con el formato exacto de JSON.stringify(…, null, 2) (todos los archivos editados lo cumplen). */
function editJson(file, mutate, { indent = 2 } = {}) {
  const raw = readFileSync(file, 'utf8');
  const j = JSON.parse(raw);
  const eol = raw.endsWith('\n') ? '\n' : '';
  if (JSON.stringify(j, null, indent) + eol !== raw) throw Error(`${file}: formato no reproducible con JSON.stringify(…, null, ${indent})`);
  mutate(j);
  put(file, JSON.stringify(j, null, indent) + eol);
}

/* ═════════════════════ 6C: eventos (un acontecimiento por línea) y fuentes ═════════════════════ */
{
  const file = join(RES, '6C-origenes-colonias', 'eventos.candidatos.json');
  let text = readFileSync(file, 'utf8');
  const editLine = (id, mutate) => {
    const re = new RegExp(`^(    )(\\{"id":"${id}".*\\})(,?)$`, 'm');
    const m = text.match(re);
    if (!m) throw Error(`6C: línea de ${id} no encontrada`);
    const obj = JSON.parse(m[2]);
    if (JSON.stringify(obj) !== m[2]) throw Error(`6C: la línea de ${id} no es reproducible`);
    mutate(obj);
    text = text.replace(re, `$1${JSON.stringify(obj).replace(/\$/g, '$$$$')}$3`);
  };
  const withSource = (e, id) => { if (!e.sources.includes(id)) e.sources.push(id); };
  editLine('sancti-spiritu-1527', (e) => {
    e.date = { start: '1527', precision: 'year; day of establishment disputed', display: T.sancti.date };
    e.warnings = [T.sancti.reserva, T.sancti.coordenada, e.warnings.find((w) => /^Registro de prioridad secundaria/.test(w)) ?? 'Registro de prioridad secundaria; no publicable en esta versión.'];
    withSource(e, 'sanchez-pinto-cocco-2021');
  });
  editLine('mendoza-1561', (e) => {
    e.warnings = [T.mendoza.reserva, ...e.warnings.filter((w) => /^La fuente escolar local/.test(w))];
    withSource(e, 'pares-mendoza-1561'); withSource(e, 'mendoza-edu-1561');
  });
  editLine('jujuy-1593', (e) => {
    e.date = { ...e.date, display: T.jujuy.date };
    withSource(e, 'unju-conmemoracion-1593');
  });
  put(file, text);

  const f = csvEditor(join(RES, '6C-origenes-colonias', 'fuentes.csv'));
  for (const s of T.fuentes6C) f.upsert(s);
  saveCsv(f, join(RES, '6C-origenes-colonias', 'fuentes.csv'));
}

/* ═════════════════════ 6R: cronología, traslados y fuentes ═════════════════════ */
{
  const dir = join(RES, '6R-fundaciones-traslados');
  const c = csvEditor(join(dir, 'cronologia-fundaciones.csv'));
  // sancti-spiritu-1527: history.start (1527-05, mes) NO se toca: es la fecha de estado de event:6C:sancti-spiritu-1527 en estados-tiempos.base.json (E16-D2 pide revisarla; queda para quien posee esa base).
  c.set('mendoza-1561', { uncertainty: `${T.mendoza.reserva} / La fuente escolar local no basta como única evidencia.` });
  c.set('buenos-aires-1580', { source_ids: '6C-S04|6C-S15|R17', uncertainty: T.ba1580.reserva });
  c.set('la-rioja-1591', { source_ids: '6C-S04|R18', uncertainty: T.larioja.reserva });
  c.set('gobernacion-tucuman-1563', { source_ids: '6C-S04|R15|R16' });
  saveCsv(c, join(dir, 'cronologia-fundaciones.csv'));

  const r = csvEditor(join(dir, 'relaciones-y-traslados.csv'));
  r.set('santa-fe-old-to-current', { evidence: T.santafe.summary, source_ids: 'R7|R19', uncertainty: T.santafe.reserva });
  saveCsv(r, join(dir, 'relaciones-y-traslados.csv'));

  const f = csvEditor(join(dir, 'fuentes-bibliograficas.csv'));
  for (const s of T.fuentes6R) f.upsert(s);
  saveCsv(f, join(dir, 'fuentes-bibliograficas.csv'));
}

/* ═════════════════════ 6S: cronología (resúmenes = observaciones), fuentes y precisión ═════════════════════ */
{
  const dir = join(RES, '6S-jurisdicciones-historicas');
  const c = csvEditor(join(dir, 'cronologia-jurisdicciones.csv'));
  for (const [id, patch] of Object.entries(T.cronologia6S)) c.set(id, patch);
  saveCsv(c, join(dir, 'cronologia-jurisdicciones.csv'));
  const f = csvEditor(join(dir, 'fuentes-y-documentos.csv'));
  for (const s of T.fuentes6S) f.upsert(s);
  saveCsv(f, join(dir, 'fuentes-y-documentos.csv'));
}

/* ═════════════════════ 6D: h32 (retenido) ═════════════════════ */
{
  const file = join(RES, '6D-conflictos-territorio', 'eventos.candidatos.json');
  editJson(file, (j) => {
    const e = j.events.find((x) => x.id === 'h32-conquista');
    e.consequence = T.h32.consequence;
    e.claims.find((c) => c.id === 'h32-conquista-consecuencia').text = T.h32.consequence;
    for (const claim of e.claims) {
      const which = claim.id === 'h32-conquista-hecho' ? 'hecho' : 'consecuencia';
      for (const f of claim.fuentes) {
        const loc = T.h32.locators[which][f.sourceId];
        if (!loc) throw Error(`h32: falta localizador para ${f.sourceId} (${which})`);
        f.locator = loc;
        if (which === 'consecuencia') f.soporta = T.h32.consequence;
      }
    }
  });
  const f = csvEditor(join(RES, '6D-conflictos-territorio', 'fuentes.csv'));
  f.set('vezub-dejong-2019', { locator: T.h32.csv['vezub-dejong-2019'] });
  f.set('ley-947-1878', { locator: T.h32.csv['ley-947-1878'] });
  f.set('navarro-floria-2002', { locator: T.h32.csv['navarro-floria-2002'] });
  saveCsv(f, join(RES, '6D-conflictos-territorio', 'fuentes.csv'));
}

/* ═════════════════════ 6E: Malvinas ═════════════════════ */
{
  const file = join(RES, '6E-malvinas', 'cronologia.candidata.json');
  editJson(file, (j) => {
    for (const [id, p] of Object.entries(T.malvinas)) {
      const e = j.eventos.find((x) => x.id === id);
      if (!e) throw Error('6E: evento inexistente ' + id);
      if (p.resumen !== undefined) e.resumen = p.resumen;
      if (p.contexto !== undefined) e.contexto = p.contexto;
      if (p.consecuencias !== undefined) e.consecuencias = p.consecuencias;
      if (p.reserva !== undefined) e.estadoCerteza.reserva = p.reserva;
      if (p.fuentes) e.fuentes = p.fuentes;
    }
  });
  const f = csvEditor(join(RES, '6E-malvinas', 'fuentes.csv'));
  for (const s of T.fuentes6E) f.upsert(s);
  saveCsv(f, join(RES, '6E-malvinas', 'fuentes.csv'));
}

/* ═════════════════════ 6G: s13 (retenida) y matriz ═════════════════════ */
{
  editJson(join(RES, '6G-direccion-narrativa', 'cronologia-maestra.json'), (j) => {
    const s = j.scenes.find((x) => x.id === 's13');
    s.map.evidence = T.s13.mapEvidence;
    s.copy.lead = T.s13.lead;
    s.copy.expand = T.s13.expand;
  });
  // La matriz no tiene clave única en la primera columna (paquete + id_origen): se edita la celda `fecha_textual` de cada fila.
  const mFile = join(RES, '6G-direccion-narrativa', 'matriz-consolidacion.csv');
  let txt = readFileSync(mFile, 'utf8');
  const quote = (v) => (/[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
  for (const [paq, id, fecha, anterior] of T.matriz) {
    const row = parseSpans(txt).find((r) => r.cells[0] === paq && r.cells[1] === id);
    if (!row) throw Error(`matriz 6G: fila inexistente ${paq},${id}`);
    if (row.cells[3] !== anterior && row.cells[3] !== fecha) throw Error(`matriz 6G: fecha inesperada en ${id}: ${row.cells[3]}`);
    const cells = [...row.cells]; cells[3] = fecha;
    const original = txt.slice(row.start, row.end);
    const cr = original.endsWith('\r') ? '\r' : '';
    txt = txt.slice(0, row.start) + cells.map(quote).join(',') + cr + txt.slice(row.end);
  }
  put(mFile, txt);
}

/* ═════════════════════ 6L: correcciones de chips (d1973, h1831) ═════════════════════ */
{
  editJson(join(RES, '6L-correcciones-publicacion', 'correcciones-chips.json'), (j) => {
    for (const [id, p] of Object.entries(T.chips6L)) {
      const c = j.correcciones.find((x) => x.id === id);
      if (!c) throw Error('6L: chip inexistente ' + id);
      Object.assign(c.propuesto, p);
    }
  });
}

/* ═════════════════════ Contenido editorial: fichas retenidas, 14.408 y su fuente ═════════════════════ */
{
  editJson(join(ED, 'fichas-retenidas.review.json'), (j) => {
    for (const [key, p] of Object.entries(T.leyes)) {
      const f = j.find((x) => x.key === key);
      if (!f) throw Error('ficha retenida inexistente ' + key);
      f.ficha.summary = p.summary;
      f.ficha.uncertainty.note = p.note;
      if (p.motivoEstado) f.ficha.editorial.motivoEstado = p.motivoEstado;
      for (const [fk, patch] of Object.entries(p.fechas ?? {})) Object.assign(f.ficha.editorial.fechas[fk], patch);
      for (const [sid, src] of Object.entries(p.sources ?? {})) f.sources[sid] = { ...f.sources[sid], ...src };
    }
  });
  editJson(join(ED, 'events.review.json'), (j) => {
    const e = j.find((x) => x.id === 'ley-14408-1955');
    const ex = e.editorial.explicacionAmpliada;
    if (!ex.includes(T.l14408.anterior) && !ex.includes(T.l14408.nueva)) throw Error('14.408: frase a reemplazar no encontrada');
    e.editorial.explicacionAmpliada = ex.replace(T.l14408.anterior, T.l14408.nueva);
    e.editorial.revisionHumana = e.editorial.revisionHumana.map((r) => (/^Averiguar cómo se separó Tierra del Fuego/.test(r) ? T.l14408.revision : r));
    if (!e.sourceIds.includes('decreto-ley-2191-1957')) e.sourceIds.push('decreto-ley-2191-1957');
    const fu = e.editorial.fuentes.find((x) => x.sourceId === 'decreto-ley-2191-1957');
    if (fu) Object.assign(fu, T.l14408.fuente); else e.editorial.fuentes.push({ sourceId: 'decreto-ley-2191-1957', ...T.l14408.fuente });
    e.editorial.fechas.acto.nota = T.l14408.notaFecha;
  });
  editJson(join(ED, 'sources.review.json'), (j) => {
    const i = j.findIndex((x) => x.id === 'decreto-ley-2191-1957');
    if (i >= 0) j[i] = T.decreto2191; else j.splice(j.findIndex((x) => x.id === 'ley-14408-1955') + 1, 0, T.decreto2191);
  });
}

/* ═════════════════════ Localizaciones (D1): Barco I–III y Santiago 1553 ═════════════════════ */
{
  const file = join(FE, 'content', 'localizaciones.base.json');
  const raw = readFileSync(file, 'utf8');
  const j = JSON.parse(raw);
  // El archivo conserva dos coordenadas con decimal explícito (-66.0, -26.0): JSON.stringify las escribe sin él.
  const fix = (s) => s.replace(/^(\s+)-66,\n(\s+)-26\n/m, '$1-66.0,\n$2-26.0\n');
  if (fix(JSON.stringify(j, null, 2) + '\n') !== raw) {
    // Primera aplicación sobre un archivo que ya fue modificado por esta misma herramienta: se admite si el único desvío es de formato.
    throw Error('localizaciones.base.json: formato no reproducible; abortado para no reescribirlo entero');
  }
  const byId = (id) => j.places.find((p) => p.id === id) ?? (() => { throw Error('lugar inexistente ' + id); })();
  const hyp = (p, id) => p.hypotheses.find((h) => h.id === id) ?? (() => { throw Error(`hipótesis inexistente ${p.id}/${id}`); })();
  for (const [placeId, spec] of Object.entries(T.lugares)) {
    const p = byId(placeId);
    for (const [hid, patch] of Object.entries(spec.hipotesis)) {
      const h = hyp(p, hid);
      for (const [k, v] of Object.entries(patch)) {
        if (k === 'sources') {
          // lista completa de fuentes de la hipótesis (ref → aporta), en el orden indicado
          h.sources = v.map(([ref, aporta]) => ({ ref, aporta }));
        } else h[k] = v;
      }
    }
    if (spec.pending) p.pending = spec.pending;
    for (const [rid, patch] of Object.entries(spec.referencias ?? {})) {
      const r = p.references.find((x) => x.id === rid);
      if (!r) throw Error(`referencia inexistente ${placeId}/${rid}`);
      Object.assign(r, patch);
    }
  }
  for (const [sid, src] of Object.entries(T.fuentesLugares)) {
    if (src === null) { delete j.sources[sid]; continue; }
    j.sources[sid] = src;
  }
  put(file, fix(JSON.stringify(j, null, 2) + '\n'));
}

if (CHECK) {
  if (pending.length) { console.error('✗ E16 no aplicado por completo en:\n  ' + pending.join('\n  ')); process.exit(1); }
  console.log('✓ E16 (D1–D4) aplicado en todos los archivos fuente');
} else {
  console.log('✓ E16 (D1–D4) aplicado. Regenerar ahora: editorial, narrative, events, corrections, lugares, estados:tiempos.');
}

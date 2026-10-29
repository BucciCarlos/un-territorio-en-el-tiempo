/**
 * E15-I — Acontecimientos de E14-R: virreinato-1776, h04-mayo, pacto-flores-1859, h28-dos-organizaciones, 6S:T31 y 6S:T34.
 * Aplica los textos finales de E14-R sobre los archivos fuente que cada generador lee (6C, 6D, 6R, 6S y la ficha 5D) y retira las fuentes
 * internas (6C:S19–S22, 6S:S47, 6D:5c-constitucion) de esas unidades. Aplicación única; después se regenera con los generadores existentes.
 *
 * Adaptación al contrato real (E14-R habla de `body`/`uncertaintyNote`, campos que los catálogos no tienen):
 *   6C → `summary` = body, `warnings[0]` = uncertaintyNote · 6D → `context` (y su afirmación) = body; la reserva se añade a `consequence`
 *   · 6S → `observaciones` (= resumen del acontecimiento) = body + reserva · 5D → `summary`, `explicacionAmpliada`, `uncertainty.note`.
 *   El `summary` corto de E14-R no tiene campo propio en 6C/6D/6S (su contenido ya está en el cuerpo).
 * Título: se aplica el de E14-R salvo que sea un recorte del vigente (entonces se conserva el más específico).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, textosE14 } from './lib-informes.mjs';
import { csvEditor } from './lib-csv.mjs';

const CHECK = process.argv.includes('--check');
const RES = join(ROOT, 'research', 'ampliacion-concurso');
const E14 = textosE14();
const T = (id) => E14[id] ?? (() => { throw Error('falta ' + id); })();
const pickTitle = (actual, nuevo) => (actual.startsWith(nuevo) ? actual : nuevo);

function rewriteJson(file, mutate, indent = 2) {
  const raw = readFileSync(file, 'utf8');
  const j = JSON.parse(raw);
  const same = JSON.stringify(j, null, indent) + '\n' === raw || JSON.stringify(j, null, indent) === raw;
  if (!same) throw Error(`${file}: el formato no es reproducible con JSON.stringify(…, ${indent}); abortado para no reescribir el archivo entero`);
  mutate(j);
  const trailing = raw.endsWith('\n') ? '\n' : '';
  writeFileSync(file, JSON.stringify(j, null, indent) + trailing);
}

if (CHECK) {
  const bad = [];
  const c6 = readFileSync(join(RES, '6C-origenes-colonias', 'eventos.candidatos.json'), 'utf8');
  const s6 = readFileSync(join(RES, '6S-jurisdicciones-historicas', 'entidades-historicas.csv'), 'utf8') + readFileSync(join(RES, '6S-jurisdicciones-historicas', 'transformaciones-territoriales.csv'), 'utf8');
  if (!c6.includes(T('event:6C:virreinato-1776').body)) bad.push('6C virreinato sin el texto final');
  if (/S47/.test(s6)) bad.push('quedan referencias a 6S:S47 en entidades/transformaciones');
  const h28 = JSON.parse(readFileSync(join(RES, '6D-conflictos-territorio', 'eventos.candidatos.json'), 'utf8')).events.find((x) => x.id === 'h28-dos-organizaciones');
  if (JSON.stringify([h28.claims, h28.sourceIds, h28.context]).includes('5c-constitucion')) bad.push('h28 conserva 5c-constitucion');
  if (bad.length) { console.error('✗ ' + bad.join('; ')); process.exit(1); }
  console.log('✓ acontecimientos E14-R integrados'); process.exit(0);
}

/* ── 6C: fuentes nuevas y virreinato-1776 ── */
{
  const f = csvEditor(join(RES, '6C-origenes-colonias', 'fuentes.csv'));
  f.upsert({ id: 'rc-virreinato-1776', titulo: 'Real Cédula de erección del Virreinato del Río de la Plata (San Ildefonso, 1 de agosto de 1776)', autor_editor: 'Carlos III de España', url: 'https://es.wikisource.org/wiki/Real_c%C3%A9dula_de_erecci%C3%B3n_del_virreinato_del_R%C3%ADo_de_la_Plata', tipo: 'Transcripción de fuente primaria', lectura_efectiva: 'Transcripción en Wikisource; lectura declarada por la investigación documental del proyecto, sin cotejo con el original archivístico', localizador_usado: 'Texto íntegro dirigido a Pedro de Cevallos (agregación de provincias y de Mendoza y San Juan)', consultada: '', licencia: 'Texto antiguo; la transcripción de Wikisource tiene sus propias condiciones por revisar', atribucion: '', usos_registrados: 'virreinato-1776', observaciones: 'Acredita la fecha del 1 de agosto de 1776.', date: '1776-08-01' });
  f.upsert({ id: 'comadran-ruiz', titulo: 'La Real Ordenanza de Intendentes de 1782 y las declaraciones de 1783. Antecedentes franceses y españoles', autor_editor: 'Jorge Comadrán Ruiz; Facultad de Filosofía y Letras, Universidad Nacional de Cuyo', url: 'https://bdigital.uncu.edu.ar/objetos_digitales/13448/comadran.pdf', tipo: 'Artículo académico', lectura_efectiva: 'Extracto local (comadran.txt): apartado IV, pp. 159–163', localizador_usado: 'pp. 159–163: creación del Virreinato en 1776 y consolidación con Vértiz', consultada: '', licencia: 'Derechos por revisar', atribucion: '', usos_registrados: 'virreinato-1776', observaciones: 'Menciona una variante aislada del «1 de septiembre de 1776» (p. 160) frente a la fecha documental del 1 de agosto.', date: '' });
  f.save();
  const file = join(RES, '6C-origenes-colonias', 'eventos.candidatos.json');
  // El archivo 6C guarda un acontecimiento por línea (JSON compacto): se reescribe solo la línea del acontecimiento.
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
  const t = T('event:6C:virreinato-1776');
  editLine('virreinato-1776', (e) => {
    e.title = pickTitle(e.title, t.title);
    e.summary = t.body;
    e.founder = 'Carlos III por Real Cédula del 1 de agosto de 1776; Pedro de Cevallos como primer virrey provisional y Juan José de Vértiz, designado virrey por la confirmación del 27 de octubre de 1777';
    e.warnings = [t.uncertaintyNote, ...e.warnings.slice(1)];
    e.sources = ['S08', 'S18', 'S11', 'rc-virreinato-1776', 'comadran-ruiz'];
  });
  editLine('mayo-1810-threshold', (m) => { m.sources = m.sources.filter((x) => !['S19', 'S20', 'S21'].includes(x)); });
  JSON.parse(text);
  writeFileSync(file, text);
}
/* ── 6R: la fila que complementa el hecho también retira las fuentes internas ── */
{
  const f = csvEditor(join(RES, '6R-fundaciones-traslados', 'cronologia-fundaciones.csv'));
  f.set('virreinato-1776', { source_ids: '6C-S08|6C-S18|6C-S11|6C-rc-virreinato-1776|6C-comadran-ruiz' });
  f.set('mayo-1810-threshold', { source_ids: '6C-S08' });
  f.save();
}
/* ── 6D: h04-mayo y h28-dos-organizaciones ── */
{
  const f = csvEditor(join(RES, '6D-conflictos-territorio', 'fuentes.csv'));
  const RIGHTS = 'Texto de época o institucional; derechos por verificar. Lectura declarada por la investigación documental del proyecto, sin cotejo en la integración editorial.';
  f.upsert({ id: 'acta-25-mayo-1810', title: 'Actas capitulares desde el 21 hasta el 25 de mayo de 1810 en Buenos Aires', url: 'https://es.wikisource.org/wiki/Actas_capitulares_desde_el_21_hasta_el_25_de_mayo_de_1810_en_Buenos_Aires', locator: 'Acta del 25 de mayo de 1810: nómina de la Junta Provisional Gubernativa y convocatoria de diputados de los cabildos del interior', reading_status: 'parcial', reading_method: 'web_text', rights: RIGHTS, source_phase: 'E14-R', author: 'Cabildo de Buenos Aires', date: '1810' });
  f.upsert({ id: 'circular-27-mayo-1810', title: 'Circular a las provincias del interior del 27 de mayo de 1810', url: 'https://es.wikisource.org/wiki/Circular_a_las_provincias_del_interior_del_27_de_mayo_de_1810', locator: 'Texto fechado en la Real Fortaleza de Buenos Aires el 27 de mayo de 1810', reading_status: 'parcial', reading_method: 'web_text', rights: RIGHTS, source_phase: 'E14-R', author: 'Junta Provisional Gubernativa', date: '1810-05-27' });
  // `mhn-catalogo` ya existe en el catálogo 6D y es compartido con otras unidades: no se redefine (el localizador de E14-R va en la afirmación de h04).
  f.save();
  const file = join(RES, '6D-conflictos-territorio', 'eventos.candidatos.json');
  rewriteJson(file, (j) => {
    const fu = (sourceId, locator, soporta, lectura) => ({ sourceId, locator, soporta, lectura });
    {
      const t = T('event:6D:h04-mayo');
      const e = j.events.find((x) => x.id === 'h04-mayo');
      e.title = pickTitle(e.title, t.title);
      e.context = t.body;
      e.consequence = `${e.consequence} ${t.uncertaintyNote}`;
      e.claims[0].text = t.body;
      e.claims[0].fuentes = [
        ...e.claims[0].fuentes.map((x) => ({ ...x, soporta: t.body })),
        fu('acta-25-mayo-1810', 'Acta del 25 de mayo de 1810', t.body, 'parcial'),
        fu('circular-27-mayo-1810', 'Circular del 27 de mayo de 1810', t.body, 'parcial'),
        fu('mhn-catalogo', 'pp. 56–63 y 70–75', t.body, 'parcial'),
      ];
    }
    {
      const t = T('event:6D:h28-dos-organizaciones');
      const e = j.events.find((x) => x.id === 'h28-dos-organizaciones');
      e.title = pickTitle(e.title, t.title);
      e.context = t.body;
      e.consequence = `${e.consequence} ${t.uncertaintyNote}`;
      e.actors = [...new Map(e.actors.map((a) => [a.name, a])).values()];
      e.sourceIds = e.sourceIds.filter((x) => x !== '5c-constitucion'); // el `canonicalSourceRecord` embebido (copia literal 5H) no se toca: es procedencia, no contenido de la unidad
      for (const c of e.claims) { c.fuentes = c.fuentes.filter((x) => x.sourceId !== '5c-constitucion'); if (c.id.endsWith('-hecho')) { c.text = t.body; c.fuentes.forEach((x) => { x.soporta = t.body; }); } }
    }
  });
}
/* ── 6S: fuentes nuevas, T31/T34 y retirada de S47 ── */
{
  const dir = join(RES, '6S-jurisdicciones-historicas');
  const f = csvEditor(join(dir, 'fuentes-y-documentos.csv'));
  const D = 'Obra antigua o institucional; reproducción por revisar';
  f.upsert({ id: 'S64', titulo: 'Estado de Buenos Aires. Fondos documentales, División Nacional (1852–1861)', url: 'https://www.argentina.gob.ar/sites/default/files/estado_de_buenos_aires.pdf', tipo: 'compilacion_institucional', consulta: '', lectura: 'lectura_parcial_declarada_sin_cotejo_nuevo', localizador: 'pp. impresas 365–371 y 374: separación de 1852, capital provisoria de la Confederación en Paraná (1854), gobernación de Pastor Obligado', derechos: D, evidencia_local: '', observaciones: 'Archivo General de la Nación; misma obra que 6D:agn-ba.' });
  f.upsert({ id: 'S65', titulo: 'Reformas a la Constitución sancionadas por la Convención Nacional «ad hoc» en Santa Fe, 23 de septiembre de 1860', url: 'http://servicios.infoleg.gob.ar/infolegInternet/anexos/165000-169999/165467/texact.htm', tipo: 'norma_constitucional', consulta: '', lectura: 'lectura_declarada_sin_cotejo_nuevo', localizador: 'Acta del 23-IX-1860; reformas a los arts. 3, 4, 5, 31, 35 y 67 inc. 1', derechos: D, evidencia_local: '', observaciones: 'Texto en Infoleg (textos constitucionales históricos).' });
  f.upsert({ id: 'S66', titulo: 'El Pacto de San José de Flores y la Unión Nacional (ReDeA. Derechos en Acción, Año 2, N.º 3, 2017)', url: 'https://revistas.unlp.edu.ar/ReDeA/article/download/3457/3519/10661', tipo: 'articulo_academico', consulta: '2026-10-28', lectura: 'extracto_local_leido', localizador: 'Guillermo Raúl Moreno, UNLP, pp. 21–24 (copia local redea_3457.txt)', derechos: 'Artículo académico; derechos por revisar', evidencia_local: '', observaciones: 'Misma obra que la fuente editorial moreno-2017.' });
  f.save();
  const c = csvEditor(join(dir, 'cronologia-jurisdicciones.csv'));
  const t31 = T('event:6S:T31'), t34 = T('event:6S:T34');
  c.set('T31', { titulo: t31.title, fuente_ids: 'S41|S64|S66', observaciones: `${t31.body} ${t31.uncertaintyNote}` });
  c.set('T34', { titulo: t34.title, fuente_ids: 'S57|S65|S66', observaciones: `${t34.body} ${t34.uncertaintyNote}` });
  c.set('T28', { fuente_ids: 'S55|S56|S41|S04' });
  c.set('T33', { fuente_ids: 'S57|S66' });
  c.save();
  const en = csvEditor(join(dir, 'entidades-historicas.csv')); en.set('E-BA-EST', { fuente_ids: 'S41|S04' }); en.save();
  const tr = csvEditor(join(dir, 'transformaciones-territoriales.csv'));
  tr.set('R27', { fuente_ids: 'S55|S41' }); tr.set('R30', { fuente_ids: 'S57' }); tr.set('R31', { fuente_ids: 'S57|S65' }); tr.save();
}
/* ── 5D: ficha del Pacto de San José de Flores ── */
{
  const dir = join(ROOT, 'research', 'contenido-editorial');
  const t = T('event:5D:pacto-flores-1859');
  const v2 = JSON.parse(readFileSync(join(ROOT, 'research', 'contenido-editorial-v2', 'sources.review.json'), 'utf8'));
  rewriteJson(join(dir, 'sources.review.json'), (s) => {
    for (const id of ['pacto-flores-1859-educar', 'moreno-2017']) if (!s.some((x) => x.id === id)) s.push(v2.find((x) => x.id === id));
  });
  rewriteJson(join(dir, 'events.review.json'), (evs) => {
    const e = evs.find((x) => x.id === 'pacto-flores-1859');
    e.title = pickTitle(e.title, t.title);
    e.summary = t.summary;
    e.uncertainty.note = t.uncertaintyNote;
    e.sourceIds = ['pacto-flores-1859', 'pacto-flores-1859-educar', 'moreno-2017'];
    e.editorial.explicacionAmpliada = `${t.body} La incorporación efectiva de Buenos Aires y los hechos posteriores (convención de reforma de 1860, Pavón en 1861) se tratan en otras unidades del atlas.`;
    e.editorial.fuentes = [...e.editorial.fuentes,
      { sourceId: 'pacto-flores-1859-educar', locator: 'páginas 1–3 del PDF: arts. 1–16 y firma del 10 de noviembre de 1859', soporta: 'el articulado del pacto y su fecha' },
      { sourceId: 'moreno-2017', locator: 'apartados II y III, pp. 22–23', soporta: 'la batalla de Cepeda, la mediación de Solano López y la firma y ratificación' }];
  });
}
console.log('✓ acontecimientos de E14-R aplicados sobre sus archivos fuente');

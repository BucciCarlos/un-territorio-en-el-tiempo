/**
 * E15-I — Seis unidades de E12-RC: scene:s13, event:6D:h32-conquista, event:6E:p1983 y las tres leyes retenidas (947, 14.037, 23.775).
 * Aplica los textos finales de E12-RC sobre los archivos fuente que cada generador lee. LAS SEIS RETENCIONES SE MANTIENEN:
 *   · s13, h32 y p1983 siguen en el grupo C de 6L (excluidos); no se les añade texto de sustitución en 6L (el validador lo prohíbe).
 *   · Las tres leyes siguen siendo `ret:*` (retenidas). Su ficha final (`record` + `ficha` de E12-RC) viaja como `fichaPropuesta` con sus fuentes,
 *     para que el hash de la unidad la cubra y el autor la revise; no se promueve a ficha 5D ni se toca excluded.json.
 * Aplicación única (parte del estado previo a E15-I). `--check` solo verifica que está aplicada.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { INFORME_E12, ROOT, textosE12, referenciasE12 } from './lib-informes.mjs';
import { csvEditor } from './lib-csv.mjs';

const CHECK = process.argv.includes('--check');
const RES = join(ROOT, 'research', 'ampliacion-concurso');
const E12 = textosE12();
const S = (id) => E12[id] ?? (() => { throw Error('falta ' + id); })();

function rewriteJson(file, mutate) {
  const raw = readFileSync(file, 'utf8');
  const j = JSON.parse(raw);
  if (JSON.stringify(j, null, 2) + '\n' !== raw) throw Error(`${file}: formato no reproducible`);
  mutate(j);
  writeFileSync(file, JSON.stringify(j, null, 2) + '\n');
}
const clean = (t) => t.replace(/ \(leída en \[[^\]]*\]\(file:[^)]*\)\)/g, '').replace(/\[([^\]]*)\]\((?:https?|file):[^)]*\)/g, '$1').replace(/[`*]/g, '');
const firstUrl = (t) => t.match(/\]\((https?:[^)\s]+)\)/)?.[1] ?? t.match(/(https?:\/\/[^\s)\]]+)/)?.[1] ?? '';

const s13 = (() => {
  const text = readFileSync(INFORME_E12, 'utf8').split(/^## Ficha 1 — `scene:s13`/m)[1].split(/^## Ficha 2/m)[0];
  const body = [0, 1].map((i) => text.match(new RegExp('- \\*\\*`body\\[' + i + '\\]`:\\*\\* `([^\\n]*)`'))?.[1]);
  if (body.some((b) => !b)) throw Error('s13: faltan body[0]/body[1]');
  return { ...S('scene:s13').campos, body };
})();

if (CHECK) {
  const bad = [];
  const g = JSON.parse(readFileSync(join(RES, '6G-direccion-narrativa', 'cronologia-maestra.json'), 'utf8')).scenes.find((x) => x.id === 's13');
  if (g.title !== s13.title || g.copy.lead !== s13.summary) bad.push('s13 sin el texto final');
  const h32 = JSON.parse(readFileSync(join(RES, '6D-conflictos-territorio', 'eventos.candidatos.json'), 'utf8')).events.find((x) => x.id === 'h32-conquista');
  if (JSON.stringify([h32.actors, h32.claims, h32.sourceIds, h32.context, h32.consequence]).includes('Calfucur')) bad.push('h32 conserva a Calfucurá como actor o fuente');
  if (!readFileSync(join(ROOT, 'research', 'contenido-editorial', 'fichas-retenidas.review.json'), 'utf8').includes('ley-23775-1990')) bad.push('faltan las fichas retenidas');
  if (bad.length) { console.error('✗ ' + bad.join('; ')); process.exit(1); }
  console.log('✓ unidades E12-RC integradas'); process.exit(0);
}

/* ── scene:s13 (6G) ── */
rewriteJson(join(RES, '6G-direccion-narrativa', 'cronologia-maestra.json'), (j) => {
  const s = j.scenes.find((x) => x.id === 's13');
  s.title = s13.title;
  // `periodLabel` (1879–1884) NO se aplica a `date.display`: el repositorio muestra «1867–1881; normas, guerras y desposesión» y su intervalo y año de estado
  // (1878) están ligados a la tabla de tiempos de estado (cartografía). Cambiarlo exige mover la fecha de estado de la escena: decisión del autor (ver informe).
  s.copy.lead = s13.summary;
  s.copy.expand = `${s13.body[0]} ${s13.body[1]}`;
  s.map.evidence = `${s13.mapNote} Sin rutas de campaña ni polígono de ocupación.`;
});

/* ── event:6D:h32-conquista (6D) ── */
{
  const j32 = S('event:6D:h32-conquista').json;
  const f = csvEditor(join(RES, '6D-conflictos-territorio', 'fuentes.csv'));
  const RIGHTS = 'Derechos de la obra por verificar. Lectura declarada por la investigación documental del proyecto, sin cotejo en la integración editorial.';
  f.upsert({ id: 'vezub-dejong-2019', title: 'El giro escritural de la historiografía mapuche: alfabetización y archivos indígenas en Pampa y Norpatagonia (siglo XIX y principios del XX)', url: 'https://doi.org/10.19137/qs.v23i3.3827', locator: 'pp. 2–5 (archivos indígenas, categoría Awkan) y 10–14 (campos de concentración de Valcheta y Choele Choel; trayectorias posteriores)', reading_status: 'parcial', reading_method: 'web_text', rights: RIGHTS + ' Licencia declarada: CC BY-NC-SA 4.0. Solo se cita; sin reproducir texto ni imágenes.', source_phase: 'E12-RC', author: 'Julio Vezub; Ingrid de Jong', date: '2019' });
  f.upsert({ id: 'cn-art75-inc17-1994', title: 'Constitución de la Nación Argentina (Ley 24.430), art. 75 inc. 17', url: 'https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto', locator: 'art. 75, inc. 17: preexistencia étnica y cultural de los pueblos indígenas argentinos', reading_status: 'parcial', reading_method: 'web_text', rights: 'Norma; texto oficial en Infoleg.', source_phase: 'E12-RC', author: 'Convención Nacional Constituyente', date: '1994' });
  // La fila del catálogo de 6D es compartida con otras unidades: su localizador NO se toca (el localizador de h32 va en su propia afirmación).
  f.set('pehuenches-conicet', { locator: 'Conjunto de evidencias: párrafos de Carripihue, Quichudeo, Inalicán y tratado de 1816; pasajes sobre capturas y traslados de fines del XIX' });
  f.save();
  rewriteJson(join(RES, '6D-conflictos-territorio', 'eventos.candidatos.json'), (j) => {
    const e = j.events.find((x) => x.id === 'h32-conquista');
    e.title = j32.title;
    e.context = j32.summary;
    e.consequence = j32.consequence;
    // E12-RC: sin Calfucurá (fallecido antes de las campañas) y con los cacicatos nombrados. Solo se nombran personas; no se inventan cargos.
    const prev = new Map(e.actors.map((a) => [a.name, a]));
    e.actors = j32.actors.map((n, i) => prev.get(n) ?? { id: 'a-' + n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-'), name: n, role: 'Jefatura indígena citada en las fuentes de la campaña', institution: 'Cacicato', territorialScope: 'Sin fronteras cerradas acreditadas' });
    const fu = (sourceId, locator, lectura) => ({ sourceId, locator, soporta: '', lectura });
    e.sourceIds = [...new Set([...(e.sourceIds ?? []).filter((x) => x !== '5c-calfucura'), 'vezub-dejong-2019', 'ley-947-1878', 'navarro-floria-2002'])];
    for (const c of e.claims) {
      c.text = c.id.endsWith('-hecho') ? j32.summary : j32.consequence;
      const prevSrc = c.fuentes.filter((x) => x.sourceId === 'pehuenches-conicet').map((x) => ({ ...x, locator: 'párrafos 12–21: campañas preparatorias de 1878 y ofensiva de 1879; traslado de prisioneros a Mendoza; reparto de mujeres y niños; registros bautismales con borramiento de filiación' }));
      c.fuentes = [...prevSrc, fu('vezub-dejong-2019', 'pp. 2–5 y 10–14', 'parcial'), fu('ley-947-1878', 'arts. 5º–10º y 19º', 'parcial'), fu('navarro-floria-2002', 'pp. 165–168', 'parcial')].map((x) => ({ ...x, soporta: c.text }));
    }
  });
}

/* ── event:6E:p1983 (6E) ── */
{
  const j83 = S('event:6E:p1983').json;
  const refs = referenciasE12()['event:6E:p1983'];
  const f = csvEditor(join(RES, '6E-malvinas', 'fuentes.csv'));
  const mk = (id, titulo, autor, url, tipo, fecha, lectura, localizador, cautela, licencia) => f.upsert({ id, titulo, autor, url, tipo, fecha_documento: fecha, consulta: '', lectura, localizador, cautela, licencia, uso: 'Cita y paráfrasis; sin reproducción', reproduccion_grafica: 'ninguna' });
  mk('alonso-2018', 'Problemas de enfoque en torno a la movilización social en la transición a la democracia en Argentina, c. 1979-1983', 'Luciano Alonso', 'https://revistes.uab.cat/rubrica/article/view/v7-n14-alonso', 'articulo_academico', '2018', 'texto_completo_declarado', 'pp. 59–61 (debate y crítica al enfoque monocausal), 62–65 (crisis de 1980–1981, huelgas) y 70–76 (Multipartidaria, derechos humanos, colapso militar)', 'Rúbrica Contemporánea, Vol. VII, N.º 14. Lectura declarada por la investigación documental del proyecto; sin cotejo en la integración editorial.', 'Derechos del artículo por verificar');
  mk('fontana-1986', 'De la crisis de Malvinas a la subordinación condicionada: Conflictos intramilitares y transición política en Argentina', 'Andrés Fontana', 'https://kellogg.nd.edu/documents/1268', 'documento_de_trabajo', '1986-08', 'solo_resumen', 'Abstract / Resumen bilingüe de la ficha oficial', 'Kellogg Institute Working Paper #74. La lectura se limita al resumen publicado: no se atribuye lectura de las páginas interiores.', 'Derechos del documento por verificar');
  mk('rodriguez-2024', 'La Guerra de Malvinas como parte de la Transición democrática. El caso de las Juventudes Políticas de Neuquén durante el conflicto bélico', 'Andrea Belén Rodríguez', 'https://www.scielo.org.ar/scielo.php?script=sci_arttext&pid=S1851-31232024000100001', 'articulo_academico', '2024', 'parcial_declarada', 'Introducción y nota 2', 'Revista Pilquen, Vol. 27, N.º 1. Lectura declarada por la investigación documental; sin cotejo en la integración editorial.', 'CC BY-NC-SA 4.0 (declarada); solo se cita, sin reproducir texto ni imágenes');
  mk('ley-22847-1983', 'Ley 22.847 de convocatoria electoral', 'Poder Ejecutivo Nacional de facto', 'https://www.argentina.gob.ar/normativa/nacional/norma-195989/texto', 'norma', '1983-07-12', 'norma_declarada', 'art. 1º: comicios generales del 30-X-1983', 'Publicada en el B.O. el 14-07-1983.', 'Norma; texto oficial en Infoleg');
  mk('ley-22972-1983', 'Ley 22.972', 'Poder Ejecutivo Nacional de facto', 'https://www.argentina.gob.ar/normativa/nacional/norma-196190/texto', 'norma', '1983-11-11', 'norma_declarada', 'art. 1º: fija el 10-XII-1983 para la toma de posesión presidencial', 'Publicada en el B.O. el 16-11-1983.', 'Norma; texto oficial en Infoleg');
  mk('dine-elecciones-1983', 'Elecciones 1983', 'Dirección Nacional Electoral (DINE)', 'https://www.argentina.gob.ar/dine/elecciones-1983', 'pagina_institucional', 's/f', 'parcial_declarada', 'resultados de las elecciones del 30-X-1983', 'Lectura declarada por la investigación documental; sin cotejo en la integración editorial.', 'CC BY 4.0 (declarada)');
  mk('cn-disp-transitoria-1-1994', 'Constitución de la Nación Argentina (Ley 24.430), Disposición Transitoria Primera', 'Convención Nacional Constituyente', 'https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto', 'norma', '1994', 'norma_declarada', 'Disposición Transitoria Primera: reclamo de soberanía por medios pacíficos', '', 'Norma; texto oficial en Infoleg');
  f.save();
  void refs;
  rewriteJson(join(RES, '6E-malvinas', 'cronologia.candidata.json'), (j) => {
    const e = j.eventos.find((x) => x.id === 'p1983');
    e.titulo = j83.title;
    e.resumen = j83.summary;
    e.contexto = j83.context;
    e.consecuencias = j83.consequence;
    e.lugar.nombre = j83.place;
    const alc = { 'alonso-2018': 'crisis económica y movilización social como causas previas', 'fontana-1986': 'resumen: conflictos intramilitares tras la derrota', 'rodriguez-2024': 'la guerra como parte de la transición', 'ley-22847-1983': 'convocatoria a las elecciones del 30-X-1983', 'ley-22972-1983': 'fecha del traspaso, 10-XII-1983', 'dine-elecciones-1983': 'elecciones de 1983', 'cn-disp-transitoria-1-1994': 'reclamo de soberanía por medios pacíficos', NAM: 'crisis de la junta y democracia en 1983' };
    const loc = { 'alonso-2018': 'pp. 59–76', 'fontana-1986': 'Abstract / Resumen', 'rodriguez-2024': 'Introducción y nota 2', 'ley-22847-1983': 'art. 1º', 'ley-22972-1983': 'art. 1º', 'dine-elecciones-1983': 'Elecciones 1983', 'cn-disp-transitoria-1-1994': 'Disposición Transitoria Primera', NAM: 'Legacy' };
    e.fuentes = Object.keys(alc).map((fuenteId) => ({ fuenteId, localizador: loc[fuenteId], alcance: alc[fuenteId] }));
    e.estadoCerteza.reserva = 'Explicación multicausal respaldada por bibliografía argentina de historia política; de Fontana (1986) se leyó solo el resumen oficial. Pendiente de revisión y decisión del autor.';
  });
}

/* ── Leyes 947, 14.037 y 23.775: ficha final como propuesta bajo retención ── */
{
  const out = [];
  for (const id of ['event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990']) {
    const { record, ficha } = S(id).json;
    // E12-RC cita períodos que el atlas no tiene («corte-1884»): se descartan los inexistentes y, si no queda ninguno, se usan los del registro 5D vigente.
    const validos = new Set(JSON.parse(readFileSync(join(ROOT, 'frontend', 'public', 'data', 'periods.json'), 'utf8')).map((x) => x.id));
    const vigente = JSON.parse(readFileSync(join(ROOT, 'research', 'contenido-editorial', 'events.review.json'), 'utf8')).find((x) => x.id === ficha.id)?.periodIds ?? [];
    const ok = ficha.periodIds.filter((x) => validos.has(x));
    ficha.periodIds = ok.length ? ok : vigente;
    const sources = {};
    for (const line of referenciasE12()[id]) {
      const m = line.match(/^- \*\*`([^`]+)`:\*\*\s*(.*)$/);
      if (m && ficha.sourceIds.includes(m[1])) sources[m[1]] = { title: clean(m[2]).trim(), url: firstUrl(m[2]) };
    }
    const missing = ficha.sourceIds.filter((k) => !sources[k]);
    if (missing.length) throw Error(`${id}: sin referencia para ${missing.join(', ')}`);
    out.push({ key: id.replace('event:ret:', 'ret:'), record, ficha, sources });
  }
  writeFileSync(join(ROOT, 'research', 'contenido-editorial', 'fichas-retenidas.review.json'), JSON.stringify(out, null, 2) + '\n');
}
console.log('✓ unidades de E12-RC aplicadas (retenciones intactas)');

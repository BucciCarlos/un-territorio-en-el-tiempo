#!/usr/bin/env node
/** Expediente de lectura, nunca importador de aprobaciones. --check no escribe. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, loadReview, defaultPaths, hashOf, REQUIRED_SCOPES, sha256 } from '../../frontend/scripts/lib/publication.mjs';
const OUT = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(OUT, '../..');
const paths = defaultPaths(join(ROOT, 'frontend'));
const review = loadReview(paths.data), inv = buildInventory(review);
const ledgerBefore = readFileSync(paths.ledger);
const groups = review.story.chapters.map((c, i) => ({ id: `B${String(i + 1).padStart(2, '0')}`, title: c.title, chapter: c.id, units: [] }));
for (const [id, title, kinds] of [
  ['B08', 'Cartografía y componentes de datos', ['component']],
  ['B09', 'Puntos de cámara, precisión y procedencia', ['point']],
  ['B10', 'Localizaciones históricas y sus hipótesis', ['place']],
  ['B11', 'Párrafos de lectura ampliada', ['paragraph']],
  ['B12', 'Símbolos textuales y cuatro fichas E8-I', ['symbol', 'symbolcard']],
  ['B13', 'Hitos culturales', ['cultural']], ['B14', 'Recursos documentales', ['resource']],
  ['B15', 'Epílogo de 2026', ['epilogue']],
]) groups.push({ id, title, kinds, units: [] });
const unassigned = { id: 'B16', title: 'Acontecimientos sin asociación explícita a un capítulo', units: [] };
const chapterForEvent = key => review.story.scenes.find(s => (review.events.sceneEvents[s.id] ?? []).includes(key))?.chapterId;
for (const u of inv.units) {
  let g;
  if (u.kind === 'scene') g = groups.find(g => g.chapter === u.content.chapter.id);
  else if (u.kind === 'event' || u.kind === 'child') {
    const key = u.kind === 'event' ? u.content.record.key : u.content.parent;
    g = groups.find(g => g.chapter && g.chapter === chapterForEvent(key));
  } else g = groups.find(g => g.kinds?.includes(u.kind));
  (g ?? unassigned).units.push(u);
}
if (unassigned.units.length) groups.push(unassigned);
const record = u => ({ id: u.id, kind: u.kind, title: u.title, sha256: u.sha256, dependeDe: u.deps, alcances: REQUIRED_SCOPES[u.kind], reconoce: u.acks, problemas: u.problems, retencion: u.denied, advertencias: u.warnings });
const blocks = groups.map(g => ({ id: g.id, titulo: g.title, unidades: g.units.map(record), sha256Bloque: hashOf(g.units.map(record)), archivo: `bloques/${g.id}.md` }));
const snapshot = { version: 1, unidades: inv.units.length, bloques: blocks, nota: 'Preparación de lectura: no contiene aprobaciones ni altera el registro real.' };
if (process.argv.includes('--check')) {
  const previous = JSON.parse(readFileSync(join(OUT, 'inventario-bloques.json'), 'utf8'));
  if (hashOf(previous) !== hashOf(snapshot)) throw new Error('El contenido, la membresía, los reconocimientos o las dependencias cambiaron. Regenerar y revisar los bloques afectados.');
  console.log(`Expediente vigente: ${inv.units.length} unidades, ${blocks.length} bloques; cero aprobaciones escritas.`);
} else {
  const DECISION_ACEPTA = 'acepto-nueva-version';
  // Pre-vuelo (E13-T): los veinte aportes se validan ANTES de escribir, para no dejar el expediente a medias si uno cambió.
  const own = JSON.parse(readFileSync(join(ROOT, 'research/e9-d/evidencia/textos-propios-examinados.json'), 'utf8'));
  // Revisiones posteriores (p. ej. E11-F): archivo ADITIVO que no reemplaza ni edita la evidencia histórica de E9-D. Solo vale con decisión del autor.
  const revPath = join(ROOT, 'research/e13/evidencia/textos-revisados-e11f.json');
  const revisados = existsSync(revPath) ? JSON.parse(readFileSync(revPath, 'utf8')) : [];
  const vigente = new Map();
  for (const r of own) {
    const file = r.archivoPublicado.replace('frontend/public/data/', '');
    const current = review.json(file).find(x => x.id === r.id);
    const text = Object.fromEntries(Object.keys(r.camposTextuales).map(k => [k, k.split('.').reduce((v, key) => v?.[key], current)]));
    let revision = null, estado = 'vigente';
    if (hashOf(text) !== r.sha256ObjetoTextual) {
      const s = revisados.find(x => x.id === r.id);
      const d = s?.decisionAutor;
      // Revisión válida = encadenada al hash histórico, con el hash vigente y una decisión EXPRESA, nominal y fechada del autor. Nada se infiere ni se completa.
      const valida = s && s.reemplazaA?.sha256ObjetoTextual === r.sha256ObjetoTextual && s.sha256ObjetoTextual === hashOf(text) && hashOf(s.camposTextuales) === s.sha256ObjetoTextual && d?.persona && d?.fecha && d?.texto && d?.decision === DECISION_ACEPTA;
      estado = valida ? 'revisado' : 'pendiente';
      if (valida) revision = s;
    }
    vigente.set(r.id, { text, revision, estado, hashHistorico: r.sha256ObjetoTextual });
  }
  const pendientes = [...vigente].filter(([, v]) => v.estado === 'pendiente').map(([id, v]) => ({ id, hashHistoricoE9D: v.hashHistorico, hashActual: hashOf(v.text) }));
  // Con --estricto un aporte textual pendiente de nueva revisión detiene la generación (para usarlo justo antes de registrar aprobaciones).
  if (process.argv.includes('--estricto') && pendientes.length) throw new Error(`Aportes textuales pendientes de nueva revisión del autor: ${pendientes.map(p => p.id).join(', ')}`);
  mkdirSync(join(OUT, 'bloques'), { recursive: true });
  writeFileSync(join(OUT, 'inventario-bloques.json'), JSON.stringify(snapshot, null, 2) + '\n');
  const cell = s => `"${String(s ?? '').replaceAll('"', '""')}"`;
  writeFileSync(join(OUT, 'decisiones-bloques.csv'), ['bloque,titulo,sha256_bloque,cantidad,decision,responsable,fecha,excepciones', ...blocks.map(b => [b.id, b.titulo, b.sha256Bloque, b.unidades.length, '', '', '', ''].map(cell).join(','))].join('\n') + '\n');
  const index = ['# Bloques exactos de revisión', '', 'No son aprobaciones. El hash de bloque identifica membresía, hashes editoriales, alcances, dependencias, reconocimientos y obstáculos. Un bloque con retenciones/problemas no puede aprobarse íntegro todavía. Los capítulos organizan la lectura; si una unidad se asocia a varios, aparece una vez y conserva sus relaciones en el contenido.', '', '| Bloque | Contenido | Unidades | Hash del bloque |', '|---|---|---:|---|'];
  for (const [i, g] of groups.entries()) {
    const b = blocks[i];
    index.push(`| [${b.id}](${b.archivo}) | ${b.titulo} | ${b.unidades.length} | \`${b.sha256Bloque}\` |`);
    const lines = [`# ${g.id} — ${g.title}`, '', `Hash de bloque: \`${b.sha256Bloque}\`. ${g.units.length} unidades. Ninguna aprobada por este documento.`, '', 'Cada objeto siguiente es el contenido exacto cubierto por el hash editorial, junto con su bibliografía. Cuando hay corrección 6L, se muestran registro y corrección, no una aprobación de la versión anterior. Para leer la presentación efectiva, usar también `frontend/docs/revision/index.html` y el visor 5206.', ''];
    for (const u of g.units) {
      lines.push(`## ${u.id} — ${u.title}`, '', `SHA-256: \`${u.sha256}\`. Alcances: ${REQUIRED_SCOPES[u.kind].join(', ')}.`, '', `Dependencias: ${u.deps.join(', ') || 'ninguna'}.`, '', `Reconocimientos expresos: ${u.acks.join(', ') || 'ninguno'}.`, '', `Retención: ${u.denied || 'no'}. Problemas: ${u.problems.join(' | ') || 'ninguno técnico'}.`, '', ...u.warnings.map(w => '- ' + w), '', '```json', JSON.stringify({ content: u.content, bibliography: u.bibliography }, null, 2), '```', '');
      if (u.denied && u.kind === 'scene') lines.push('### Texto original actualmente conservado en la revisión (sin versión aprobable)', '', '```json', JSON.stringify(review.story.scenes.find(s => s.id === u.sceneId), null, 2), '```', '');
    }
    writeFileSync(join(OUT, b.archivo), lines.join('\n'));
  }
  writeFileSync(join(OUT, 'BLOQUES-DE-REVISION.md'), index.join('\n') + '\n');
  writeFileSync(join(OUT, 'evidencia/inventario-unidades-completo.json'), JSON.stringify(inv.units, null, 2) + '\n');
  // Copia las veinte declaraciones de texto, cotejadas con los registros actuales (validadas arriba).
  const lines = ['# Veinte aportes textuales y once revisiones de catálogos', '', 'Derechos propios y revisión histórica son decisiones diferentes. Estos hashes de objeto NO son aprobaciones ni sustituyen el hash de `component:censos`.', ''];
  for (const r of own) {
    const { text, revision, estado, hashHistorico } = vigente.get(r.id);
    lines.push(`## Aporte ${r.fichaE7P2B} — ${r.id}`, '', `Archivo: \`${r.archivoPublicado}\`; insumo: \`${r.insumoEditable}\`; hash textual actual: \`${hashOf(text)}\`.`, '');
    if (estado === 'revisado') lines.push(`Texto revisado tras E11-F: reemplaza al hash histórico E9-D \`${hashHistorico}\` por decisión de ${revision.decisionAutor.persona} (${revision.decisionAutor.fecha}). La evidencia E9-D no se modificó.`, '');
    if (estado === 'pendiente') lines.push(`**PENDIENTE DE NUEVA REVISIÓN DEL AUTOR.** El texto vigente cambió respecto del examinado en E9-D (hash histórico \`${hashHistorico}\`, que sigue siendo el único con decisión de procedencia). No hay revisión posterior registrada: este texto NO hereda ninguna aceptación. La evidencia E9-D no se modificó. Comparación y procedimiento: \`research/e13/INFORME-E13-TC.md\`.`, '');
    lines.push('Titulares, aportes, asistencia, excepciones, modalidad de autorización, atribución, persona y fecha: **sin decisión**. No comprende geometrías, fotografías ni textos ajenos.', '', '```json', JSON.stringify(text, null, 2), '```', '');
  }
  const reviewRecords = [...review.json('periods.json').map(r => ({ file: 'periods.json', r })), ...review.json('layers.json').map(r => ({ file: 'layers.json', r }))].filter(({ r }) => r.validation?.status === 'pending');
  if (own.length !== 20 || reviewRecords.length !== 11) throw new Error('Cambió la cantidad de decisiones censales');
  for (const { file, r } of reviewRecords) lines.push(`## Revisión — ${r.id}`, '', `Archivo: \`frontend/public/data/${file}\`; hash del REGISTRO COMPLETO actual: \`${hashOf(r)}\` (distinto del hash parcial histórico de E9-D).`, '', 'Leer definición, fuentes, licencia, incertidumbre y promesas de representación. Decidir: revisión suficiente con reservas documentadas / corrección concreta / revisión competente pendiente. No valida un polígono ausente ni autoriza material de terceros.', '', '```json', JSON.stringify(r, null, 2), '```', '');
  writeFileSync(join(OUT, 'APORTES-Y-REVISIONES-CENSALES.md'), lines.join('\n'));
  writeFileSync(join(OUT, 'evidencia/estado-editorial.json'), JSON.stringify({ total: inv.units.length, bloques: blocks.length, aprobablesTecnicamente: inv.units.filter(u => !u.denied && !u.problems.length).length, conProblemas: inv.units.filter(u => u.problems.length).map(record), retenciones: inv.units.filter(u => u.denied).map(record), aportesTextuales: { total: own.length, revisadosTrasE9D: [...vigente].filter(([, v]) => v.estado === 'revisado').map(([id]) => id), pendientesDeNuevaRevision: pendientes }, ledgerSha256: sha256(ledgerBefore) }, null, 2) + '\n');
  console.log(`Preparados ${blocks.length} bloques, ${inv.units.length} unidades, 20 aportes (${pendientes.length} pendientes de nueva revisión) y 11 revisiones; sin decisiones registradas.`);
}
if (!ledgerBefore.equals(readFileSync(paths.ledger))) throw new Error('El registro real cambió durante la preparación.');

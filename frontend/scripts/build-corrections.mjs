#!/usr/bin/env node
/**
 * Correcciones editoriales PROPUESTAS por 6L → public/data/narrative/correcciones.json   (Fase 6M)
 *
 * Lee (solo lectura) `research/ampliacion-concurso/6L-correcciones-publicacion/{textos-corregidos,correcciones-chips}.json` y deja
 * lo que la interfaz necesita para mostrar la versión textual acotada de cada escena y las intervenciones sobre chips.
 *
 * Reglas (se verifican; el script falla si no se cumplen):
 *   · 6L dictamina 30 escenas: 25 con propuesta documental completa (grupo A), 4 pendientes (B: s01, s05, s15, s18) y 1 excluida (C: s13).
 *   · Nada se aprueba ni se publica: se conserva publicable=false y no se promueve ningún estado.
 *   · Una escena excluida (s13) NO trae ningún texto de sustitución: 6L no redactó ninguno y no se inventa.
 *   · Un chip del grupo C se marca «excluido»: la interfaz no lo muestra como acontecimiento (6L: «mantener fuera»).
 *   · Se cotejan las 16 intervenciones de chips de 6L con los acontecimientos publicados en eventos.json.
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría.
 */
import { integrateHistoryCorrections } from './lib/history.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RES = resolve(ROOT, '..', 'research', 'ampliacion-concurso', '6L-correcciones-publicacion');
const OUT = join(ROOT, 'public', 'data', 'narrative');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const rj = (f) => JSON.parse(readFileSync(join(RES, f), 'utf8'));
const sha = (f) => createHash('sha256').update(readFileSync(join(RES, f))).digest('hex');

const story = JSON.parse(readFileSync(join(OUT, 'story.json'), 'utf8'));
const events = JSON.parse(readFileSync(join(OUT, 'eventos.json'), 'utf8'));
const textos = rj('textos-corregidos.json');
const chips = rj('correcciones-chips.json');

if (textos.publicable !== false || textos.publicationApproved !== false || chips.publicable !== false) fail('6L debe seguir publicable=false.');
const sceneIds = new Set(story.scenes.map((s) => s.id));
if (textos.escenas.length !== 30 || textos.escenas.some((e) => !sceneIds.has(e.id))) fail('6L debe cubrir exactamente las 30 escenas de 6G.');

// Las referencias a la fuente cartográfica restringida no se publican por su nombre (el test de integridad de datos lo prohíbe).
// «anidado» (subescenas) se escribe «subordinado»: el test de integridad de datos prohíbe la secuencia «anida» en lo publicado y no se relaja.
const REDACT = [[/ANIDA/g, 'una fuente cartográfica de licencia restringida'], [/\banidad([oa]s?)\b/g, 'subordinad$1']];
const redact = (s) => REDACT.reduce((t, [re, to]) => t.replace(re, to), s);
const clean = (v) => (typeof v === 'string' ? redact(v) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v);

const STATUS = { A: 'propuesta_completa', B: 'pendiente', C: 'excluida' };
const scenes = {};
for (const e of textos.escenas) {
  if (!STATUS[e.grupo]) fail(`Grupo desconocido en ${e.id}: ${e.grupo}`);
  const p = e.propuesto;
  if (e.grupo === 'C' && p) fail(`${e.id}: una escena excluida no puede traer texto de sustitución.`);
  if (e.grupo !== 'C' && !p) fail(`${e.id}: falta la propuesta.`);
  scenes[e.id] = {
    grupo: e.grupo,
    status: STATUS[e.grupo],
    completa: e.propuestaDocumentalCompleta === true,
    problema: e.problema ? redact(e.problema) : null,
    propuesto: p
      ? clean({ title: p.title, date: p.date, lead: p.lead, expand: p.expand, comprehension: p.comprehension, protagonists: p.protagonists, map: p.map })
      : null,
  };
}
const count = (g) => Object.values(scenes).filter((s) => s.grupo === g).length;
if (count('A') !== 25 || count('B') !== 4 || count('C') !== 1) fail(`6L: se esperaban 25 A, 4 B y 1 C; hay ${count('A')}, ${count('B')}, ${count('C')}.`);
const pend = Object.entries(scenes).filter(([, s]) => s.grupo === 'B').map(([id]) => id).sort().join(',');
if (pend !== 's01,s05,s15,s18' || scenes.s13.grupo !== 'C') fail('6L: las pendientes deben ser s01, s05, s15, s18 y la excluida s13.');

const chipOut = {};
for (const c of chips.correcciones) {
  if (!events.events[c.id]) fail(`6L corrige un chip inexistente: ${c.id}`);
  const p = c.propuesto;
  chipOut[c.id] = {
    grupo: c.grupo,
    status: STATUS[c.grupo],
    excluded: c.grupo === 'C',
    ...(p?.date ? { date: redact(p.date) } : {}),
    ...(p?.summary ? { summary: redact(p.summary) } : {}),
    ...(p?.reservaPropuesta ? { reserva: redact(p.reservaPropuesta) } : {}),
  };
}
if (Object.keys(chipOut).length !== 16) fail(`6L: se esperaban 16 intervenciones de chips; hay ${Object.keys(chipOut).length}.`);

const out = {
  schemaVersion: 1,
  status: 'correcciones_propuestas_en_revision',
  publicable: false,
  publicationApproved: false,
  note: 'Generado por scripts/build-corrections.mjs desde research/ampliacion-concurso/6L-correcciones-publicacion. No editar a mano. Una propuesta del grupo A es una versión textual acotada lista para revisión humana: NO es una aprobación. Las escenas pendientes (B) traen un borrador para discutir y la excluida (C) no trae texto.',
  source: 'research/ampliacion-concurso/6L-correcciones-publicacion',
  inputsSha256: Object.fromEntries(['textos-corregidos.json', 'correcciones-chips.json'].map((f) => [f, sha(f)])),
  counts: { scenes: 30, completas: count('A'), pendientes: count('B'), excluidas: count('C'), chips: Object.keys(chipOut).length, chipsExcluidos: Object.values(chipOut).filter((c) => c.excluded).length },
  scenes,
  chips: chipOut,
};
if (JSON.stringify(out).includes('"coordinates"')) fail('Las correcciones no traen coordenadas.');

integrateHistoryCorrections(out);

if (CHECK) {
  const p = join(OUT, 'correcciones.json');
  if (!existsSync(p) || readFileSync(p, 'utf8') !== stable(out)) fail('public/data/narrative/correcciones.json no coincide con 6L. Ejecutar: npm run corrections');
  console.log(`✓ correcciones.json coincide con 6L (${out.counts.completas} escenas completas, ${out.counts.pendientes} pendientes, ${out.counts.excluidas} excluida, ${out.counts.chips} chips; nada aprobado)`);
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'correcciones.json'), stable(out));
  console.log(`✓ ${out.counts.completas} escenas completas, ${out.counts.pendientes} pendientes (${pend}), ${out.counts.excluidas} excluida (s13), ${out.counts.chips} intervenciones de chips (${out.counts.chipsExcluidos} excluidos).`);
}

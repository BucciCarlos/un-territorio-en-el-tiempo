#!/usr/bin/env node
/**
 * Fechas de estado de las entradas de la cronología (R2-C · E3) → public/data/estados/tiempos.json
 *
 * Entrada: content/estados-tiempos.base.json (fecha de consulta, criterio, justificación y política de geometría de cada escena, censo,
 * acontecimiento, hito cultural y del epílogo). SOLO LECTURA de: story.json, eventos.json, camara.json, viewer-metadata.json, la tabla de
 * atribuciones y el catálogo de estados. No modifica nada de la narrativa: sus hashes quedan registrados en el documento.
 * Determinista. `--check` valida y verifica que lo publicado coincide con lo que se generaría; no escribe.
 * `--revision` imprime el listado para revisión humana (lecturas representativas y orden narrativo no monótono); no escribe.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTiemposDoc, listaDeRevision, sha256, stable, validateTiempos } from './lib/estadosTiempos.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P = (p) => join(ROOT, p);
const SRC = P('content/estados-tiempos.base.json');
const OUT = P('public/data/estados/tiempos.json');
const CHECK = process.argv.includes('--check');
const REVISION = process.argv.includes('--revision');
const TODAS = process.argv.includes('--todas');
const fail = (m) => { console.error('✗ ' + m); process.exitCode = 1; };

const raw = (p) => readFileSync(P(p));
const json = (p) => JSON.parse(raw(p).toString('utf8'));
const src = JSON.parse(readFileSync(SRC, 'utf8'));
const ctx = {
  story: json('public/data/narrative/story.json'),
  eventos: json('public/data/narrative/eventos.json'),
  viewer: json('public/data/census/viewer-metadata.json'),
  jur: json('content/jurisdicciones.base.json'),
  catalogo: json('content/estados.base.json'),
  inputs: Object.fromEntries(['public/data/narrative/story.json', 'public/data/narrative/eventos.json', 'public/data/narrative/camara.json', 'public/data/census/viewer-metadata.json', 'content/jurisdicciones.base.json', 'content/estados.base.json'].map((p) => [p.split('/').at(-1), sha256(raw(p))])),
};
const { errors, warnings } = validateTiempos(src, ctx);
for (const w of warnings) console.warn('! ' + w);
if (errors.length) {
  for (const e of errors) fail(e);
  console.error(`✗ las fechas de estado no son válidas (${errors.length} problemas)`);
  process.exit(1);
}
if (REVISION) {
  const r = listaDeRevision(src, ctx);
  console.log(`# Lecturas representativas y decisiones editoriales (${r.lecturas.length})`);
  for (const l of r.lecturas.filter((x) => TODAS || x.nivel !== 'bajo')) console.log(`- [${l.nivel}] ${l.id} · ${l.criterio} · ${JSON.stringify(l.fecha)}\n    narrativo: ${l.intervaloNarrativo?.desde}…${l.intervaloNarrativo?.hasta ?? 'abierto'}\n    ${l.motivo}`);
  console.log(`\n# Orden narrativo no monótono (${r.ordenNoMonotono.length})`);
  for (const o of r.ordenNoMonotono) console.log(`- ${o.de} (${o.desde}) → ${o.a} (${o.hasta})`);
  process.exit(0);
}
const doc = buildTiemposDoc(src, ctx);
const text = stable(doc);
if (CHECK) {
  if (!existsSync(OUT)) fail('falta public/data/estados/tiempos.json. Ejecutar: npm run estados:tiempos');
  else if (readFileSync(OUT, 'utf8') !== text) fail('public/data/estados/tiempos.json no coincide con lo que se generaría (¿cambió la narrativa o la tabla?). Ejecutar: npm run estados:tiempos');
  if (process.exitCode) process.exit(1);
  const c = doc.counts;
  console.log(`✓ fechas de estado válidas y coinciden con lo publicado (${c.escenas} escenas, ${c.censos} censos, ${c.acontecimientos + c.culturales} acontecimientos, ${c.epilogos} epílogo; ${c.lecturasRepresentativas} lecturas representativas, ${c.geometriaSuprimida} con geometría suprimida)`);
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`✓ public/data/estados/tiempos.json (${(text.length / 1024).toFixed(0)} KiB)`);
}

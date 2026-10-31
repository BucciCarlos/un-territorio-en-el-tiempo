#!/usr/bin/env node
/**
 * Catálogo de estados históricos (R2-C · E1) → public/data/estados/estados.json
 *
 * Entrada: content/estados.base.json (estados, cambios, entidades, conflictos) y content/jurisdicciones.base.json (normas, limitaciones,
 * observaciones por corte: fuente única de las normas). SOLO LECTURA de ambos y de los acontecimientos narrativos.
 * Los datos conservan el bloqueo de aprobación humana; la licencia del insumo refleja la decisión editorial registrada en la tabla.
 * Determinista. `--check` valida el catálogo y verifica que lo publicado coincide con lo que se generaría; no escribe.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adyacenciasDe, buildEstadosDoc, stable, validateEstados } from './lib/estados.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CAT = join(ROOT, 'content/estados.base.json');
const JUR = join(ROOT, 'content/jurisdicciones.base.json');
const EVENTOS = join(ROOT, 'public/data/narrative/eventos.json');
const OUT = join(ROOT, 'public/data/estados/estados.json');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exitCode = 1; };

const cat = JSON.parse(readFileSync(CAT, 'utf8'));
const jur = JSON.parse(readFileSync(JUR, 'utf8'));
const eventos = existsSync(EVENTOS) ? JSON.parse(readFileSync(EVENTOS, 'utf8')).events : null;
/* E19 · vecindad de los grupos de cada portador habilitado, leída de las líneas compartidas (`arcos`) del archivo de atribución ya generado
   (salida de build-jurisdicciones; solo lectura). Sin el archivo, los grupos de ese corte quedan limitados a su observación. */
const adyacencias = adyacenciasDe(jur, (corte) => {
  const geo = join(ROOT, `public/data/geo/jurisdicciones/${corte}.json`);
  return existsSync(geo) ? JSON.parse(readFileSync(geo, 'utf8')) : null;
});
const ctx = { jur, eventos, adyacencias };
const { errors, warnings } = validateEstados(cat, ctx);
for (const w of warnings) console.warn('! ' + w);
if (errors.length) {
  for (const e of errors) fail(e);
  console.error(`✗ el catálogo de estados no es válido (${errors.length} problemas)`);
  process.exit(1);
}
const doc = buildEstadosDoc(cat, ctx);
const text = stable(doc);
if (CHECK) {
  if (!existsSync(OUT)) fail(`falta public/data/estados/estados.json. Ejecutar: npm run estados`);
  else if (readFileSync(OUT, 'utf8') !== text) fail('public/data/estados/estados.json no coincide con lo que se generaría. Ejecutar: npm run estados');
  if (process.exitCode) process.exit(1);
  console.log(`✓ catálogo de estados válido y coincide con lo publicado (${doc.counts.estados} estados, ${doc.counts.cambios} cambios, ${doc.counts.conflictos} conflictos)`);
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`✓ public/data/estados/estados.json (${(text.length / 1024).toFixed(0)} KiB; ${doc.counts.estados} estados, ${doc.counts.cambios} cambios, ${doc.counts.conflictos} conflictos)`);
}

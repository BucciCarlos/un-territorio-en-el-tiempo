#!/usr/bin/env node
/**
 * Localizaciones históricas (Fase 7B-1): content/localizaciones.base.json + content/localizaciones-indigenas.base.json → public/data/localizaciones/catalogo.json
 *
 * El catálogo se escribe a mano (hipótesis con fuentes, licencias e incertidumbres) y se valida con el MISMO contrato que usa la aplicación
 * (src/domain/places.ts). No se calcula ni se completa ninguna coordenada: si falta evidencia, el contrato no lo admite.
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría. Nunca toca content/aprobaciones.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// El catálogo reúne dos fuentes de edición: la secuencia de Ciudad del Barco (7B-1) y la capa de lugares indígenas (7B-2).
const INPUTS = ['content/localizaciones.base.json', 'content/localizaciones-indigenas.base.json'].map((f) => join(ROOT, f));
const OUT = join(ROOT, 'public/data/localizaciones/catalogo.json');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };

const bundle = buildSync({ stdin: { contents: "export * from './src/domain/places.ts';", resolveDir: ROOT, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' }).outputFiles[0].text;
const { validatePlaces } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));

const parts = INPUTS.map((f) => JSON.parse(readFileSync(f, 'utf8')));
const dup = (a, b) => a.filter((k) => b.includes(k));
for (let i = 1; i < parts.length; i++) {
  const clash = [...dup(Object.keys(parts[0].sources), Object.keys(parts[i].sources)), ...dup(parts[0].places.map((p) => p.id), parts[i].places.map((p) => p.id))];
  if (clash.length) fail(`ids repetidos entre las fuentes de edición: ${clash.join(', ')}`);
}
const pkg = { ...parts[0], note: parts.map((p) => p.note).join(' · '), sources: Object.assign({}, ...parts.map((p) => p.sources)), places: parts.flatMap((p) => p.places) };
const problems = validatePlaces(pkg, 'review');
if (problems.length) fail('El catálogo de localizaciones no cumple el contrato:\n  - ' + problems.join('\n  - '));
const text = JSON.stringify(pkg, null, 2) + '\n';
const counts = { lugares: pkg.places.length, hipotesis: pkg.places.reduce((n, p) => n + p.hypotheses.length, 0), referencias: pkg.places.reduce((n, p) => n + p.references.length, 0), fuentes: Object.keys(pkg.sources).length };
if (CHECK) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) fail('public/data/localizaciones no coincide con sus fuentes de edición (content/localizaciones*.base.json). Ejecutar: npm run lugares');
  console.log(`✓ localizaciones coinciden con su fuente (${counts.lugares} lugares, ${counts.hipotesis} hipótesis, ${counts.referencias} referencias, ${counts.fuentes} fuentes; nada aprobado)`);
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`✓ ${OUT.replace(ROOT + '/', '')}: ${counts.lugares} lugares, ${counts.hipotesis} hipótesis, ${counts.referencias} referencias, ${counts.fuentes} fuentes (${(text.length / 1024).toFixed(0)} KiB)`);
}

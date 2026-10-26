#!/usr/bin/env node
/**
 * Atribución administrativa por corte censal (R2-B1) → public/data/geo/jurisdicciones/<corte>.json
 *                                                    + public/data/jurisdicciones/matriz-estatus.json
 *
 * Entrada: content/jurisdicciones.base.json (tabla de equivalencias con norma, certeza y limitaciones por atribución)
 *          y las unidades censales ya incorporadas (public/data/geo/censos/<corte>.geojson, SOLO LECTURA).
 * Cada corte agrupa por unión topológica las unidades existentes: sin vértices nuevos, sin recortes ni suavizados.
 * NO son fronteras políticas de la época ni indican control efectivo.
 * Determinista. `--check` verifica la tabla y que lo publicado coincide con lo que se generaría; no escribe.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCutDoc, buildMatrixDoc, stable, validateTable } from './lib/jurisdicciones.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TABLE = join(ROOT, 'content/jurisdicciones.base.json');
const CENSOS = join(ROOT, 'public/data/geo/censos');
const GEO_OUT = join(ROOT, 'public/data/geo/jurisdicciones');
const MATRIX_OUT = join(ROOT, 'public/data/jurisdicciones/matriz-estatus.json');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exitCode = 1; };

const table = JSON.parse(readFileSync(TABLE, 'utf8'));
const census = new Map();
const censusBytes = (corte) => {
  if (!census.has(corte)) {
    const file = join(CENSOS, `${corte}.geojson`);
    if (!existsSync(file)) return null;
    const bytes = readFileSync(file);
    census.set(corte, { bytes, fc: JSON.parse(bytes.toString('utf8')) });
  }
  return census.get(corte);
};

const { errors } = validateTable(table, (corte) => censusBytes(corte)?.fc.features ?? null);
if (errors.length) {
  for (const e of errors) fail(e);
  console.error(`✗ la tabla de equivalencias no es válida (${errors.length} problemas)`);
  process.exit(1);
}

const outputs = new Map();
const reports = {};
for (const [corte, spec] of Object.entries(table.cortes)) {
  if (!spec.habilitado) continue;
  const c = censusBytes(corte);
  if (!c) { fail(`falta public/data/geo/censos/${corte}.geojson`); continue; }
  const { doc, errors: geo, report } = buildCutDoc(table, corte, c.fc.features, c.bytes);
  if (geo.length) { for (const e of geo) fail(`${corte}: ${e}`); continue; }
  reports[corte] = report;
  outputs.set(join(GEO_OUT, `${corte}.json`), stable(doc));
}
outputs.set(MATRIX_OUT, stable(buildMatrixDoc(table)));
if (process.exitCode) process.exit(1);

if (CHECK) {
  for (const [file, text] of outputs) {
    if (!existsSync(file)) fail(`falta ${file.slice(ROOT.length + 1)}. Ejecutar: npm run jurisdicciones`);
    else if (readFileSync(file, 'utf8') !== text) fail(`${file.slice(ROOT.length + 1)} no coincide con lo que se generaría. Ejecutar: npm run jurisdicciones`);
  }
  const expected = new Set([...outputs.keys()].map((f) => f.slice(ROOT.length + 1)));
  const present = [
    ...(existsSync(GEO_OUT) ? readdirSync(GEO_OUT).map((n) => `public/data/geo/jurisdicciones/${n}`) : []),
    ...(existsSync(dirname(MATRIX_OUT)) ? readdirSync(dirname(MATRIX_OUT)).filter((n) => n.endsWith('.json')).map((n) => `public/data/jurisdicciones/${n}`) : []),
  ];
  for (const f of present) if (!expected.has(f)) fail(`archivo no previsto: ${f}`);
  if (process.exitCode) process.exit(1);
  console.log(`✓ atribución administrativa: ${outputs.size} archivos coinciden con la tabla (${Object.keys(reports).join(', ')})`);
} else {
  for (const [file, text] of outputs) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    console.log(`✓ ${file.slice(ROOT.length + 1)} (${(text.length / 1024).toFixed(0)} KiB)`);
  }
}
for (const [corte, r] of Object.entries(reports)) console.log(`  ${corte}: ${r.unidades} unidades → ${r.grupos} grupos; huecos ${r.huecosDeLaMalla}, cruces ${r.crucesDelContorno}, anidados ${r.poligonosAnidadosSinHueco}, solapes de lado ${r.ladosMismoSentidoRepetidos}, Δsuperficie máx. ${r.diferenciaRelativaMaximaDeSuperficie.toExponential(1)}`);

#!/usr/bin/env node
/**
 * Compuerta de publicación (Fase 6P). Dos órdenes:
 *
 *   node scripts/publish.mjs check [--ledger <archivo>] [--json]
 *       Evalúa el registro de aprobaciones del autor contra el contenido actual. Muestra qué se aprobó y qué falta.
 *       Sale con código 1 si la compilación pública está BLOQUEADA (que es lo esperado mientras no haya aprobaciones).
 *
 *   node scripts/publish.mjs build [--ledger <archivo>] [--out <carpeta>] [--staging <carpeta>]
 *       1) evalúa; si está bloqueada, NO escribe nada (borra cualquier resultado previo, para que un bundle viejo no se tome por vigente);
 *       2) compone en una carpeta nueva SOLO lo aprobado; 3) verifica que nada no aprobado viaja; 4) corre `vite build --mode public`
 *       con esa carpeta como única «public»; 5) inspecciona el resultado.
 *
 * Este programa NUNCA escribe `content/aprobaciones.json` ni cambia estados: aprobar es una decisión humana.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildInventory, compose, defaultPaths, describe, evaluate, loadReview, readLedgerFile, scanLeaks } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const cmd = args[0] ?? 'check';
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : dflt;
};
const paths = defaultPaths(ROOT);
const ledgerPath = opt('--ledger', paths.ledger);
const outDir = opt('--out', join(ROOT, 'dist-public'));
const staging = opt('--staging', join(ROOT, 'build', 'public-staging'));

const review = loadReview(paths.data);
if ((review.manifest.build ?? 'review') !== 'review') {
  console.error('✗ public/data debe ser el paquete de REVISIÓN (build=review).');
  process.exit(2);
}
const inventory = buildInventory(review);
const { ledger, issues } = readLedgerFile(ledgerPath);
const evaluation = evaluate(inventory, ledger);
for (const i of issues) evaluation.blockers.unshift(i);
if (issues.length) evaluation.ok = false;

console.log(`Compilación pública · contenido de revisión: ${inventory.units.length} unidades aprobables · registro: ${ledgerPath}\n`);
console.log(describe(inventory, evaluation, ledger));

if (args.includes('--json')) {
  console.log('\n' + JSON.stringify({ ok: evaluation.ok, blockers: evaluation.blockers, approved: [...evaluation.approved.keys()] }, null, 2));
}

if (cmd === 'check') process.exit(evaluation.ok ? 0 : 1);

if (cmd !== 'build') {
  console.error(`✗ Orden desconocida: ${cmd}`);
  process.exit(2);
}

// build: nunca deja un resultado previo cuando no hay permiso para compilar
rmSync(outDir, { recursive: true, force: true });
rmSync(staging, { recursive: true, force: true });
if (!evaluation.ok) {
  console.error('\n✗ NO se genera la compilación pública: faltan aprobaciones del autor (ver arriba). No se aprobó nada por inferencia.');
  process.exit(1);
}
const { files, record } = compose(review, inventory, evaluation, ledger);
const leaks = scanLeaks(files, inventory, evaluation, review);
if (leaks.length) {
  console.error('\n✗ NO se genera la compilación pública: se detectó contenido no aprobado en el paquete:\n' + leaks.map((l) => '  - ' + l).join('\n'));
  process.exit(1);
}
mkdirSync(staging, { recursive: true });
for (const [rel, buf] of files) {
  const p = join(staging, 'data', rel); // `public/data` → `dist/data`: la carpeta de lo aprobado replica esa forma
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, buf);
}
console.log(`\n✓ Paquete público compuesto en ${staging}: ${files.size} archivos, ${record.counts.aprobadas} unidades aprobadas (${record.counts.escenas} escenas, ${record.counts.acontecimientos} acontecimientos).`);

const vite = spawnSync(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--mode', 'public'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_STAGING: staging, PUBLIC_OUT: outDir },
});
if (vite.status !== 0) process.exit(vite.status ?? 1);
const insp = spawnSync(process.execPath, [join(ROOT, 'scripts', 'inspect-public.mjs'), '--dist', outDir, '--ledger', ledgerPath], { cwd: ROOT, stdio: 'inherit' });
if (insp.status !== 0) {
  rmSync(outDir, { recursive: true, force: true });
  console.error('✗ La inspección de la compilación pública falló: se eliminó el resultado.');
  process.exit(insp.status ?? 1);
}
if (!existsSync(join(outDir, 'index.html'))) process.exit(1);
console.log(`\n✓ Compilación pública generada en ${outDir}. No es una autorización de despliegue: la publicación sigue siendo una decisión del autor.`);

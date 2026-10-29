#!/usr/bin/env node
/**
 * E18-P · Previsualización pública COMPLETA en carpeta aislada (registro de aprobaciones SINTÉTICO; no es una aprobación del autor).
 * No toca content/aprobaciones.json, dist/ ni public/data: trabaja sobre una copia descartable (publicationSandbox).
 *   node research/e18/evidencia/construir-publica-completa.mjs <carpetaSalida>
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const FRONT = resolve(fileURLToPath(import.meta.url), '../../../../frontend');
const { publicationSandbox } = await import(join(FRONT, 'scripts/testing/publication-fixture.mjs'));
const { REQUIRED_SCOPES, buildInventory, defaultPaths, loadReview, evaluate } = await import(join(FRONT, 'scripts/lib/publication.mjs'));
const outRoot = resolve(process.argv[2] ?? join(FRONT, '..', 'research/e18/evidencia/_tmp'));
rmSync(outRoot, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });
const realLedger = defaultPaths(FRONT).ledger;
const before = readFileSync(realLedger, 'utf8');

const SANDBOX = publicationSandbox(FRONT);
const inv = buildInventory(loadReview(defaultPaths(SANDBOX).data));
const mk = (u) => ({ unidad: u.id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind].map((s) => [s, true])), aprobadoPor: 'Prueba sintética E18-P', fecha: '2026-10-29', reconoce: u.acks });
const decl = 'Compilación de PRUEBA con unidades sintéticas (E18-P); no es un contenido aprobado por el autor.';

// 1) Intento de aprobar TODO, incluidas las retenciones: la compuerta debe rechazar las retenidas y las que tienen problemas.
const todo = { declaracionPublica: decl, aprobaciones: inv.units.map(mk) };
const ev = evaluate(inv, todo);
const rechazadas = ev.rejected.map((r) => ({ id: r.id, motivo: r.reason.slice(0, 160) }));
// 2) Registro válido: todas las unidades que la compuerta acepta.
const rejectedIds = new Set(ev.rejected.map((r) => r.id));
const valid = { schemaVersion: 1, declaracionPublica: decl, aprobaciones: inv.units.filter((u) => !rejectedIds.has(u.id)).map(mk) };
const ev2 = evaluate(inv, valid);
const dependientes = ev2.dropped.map((d) => d.id);
writeFileSync(join(outRoot, 'ledger-sintetico.json'), JSON.stringify(valid, null, 2));
const resumen = { unidades: inv.units.length, intentadas: todo.aprobaciones.length, rechazadasPorLaCompuerta: rechazadas, aprobadasEfectivas: ev2.approved.size, bloqueosRestantes: ev2.blockers.filter((b) => !/^Aprobación sin efecto/.test(b)), sinEfecto: dependientes };
writeFileSync(join(outRoot, 'resumen-compuerta.json'), JSON.stringify(resumen, null, 2));
console.log(JSON.stringify({ ...resumen, rechazadasPorLaCompuerta: rechazadas.map((r) => r.id) }, null, 1));

const out = join(outRoot, 'dist-public');
const built = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', join(outRoot, 'ledger-sintetico.json'), '--out', out, '--staging', join(outRoot, 'staging')], { cwd: SANDBOX, encoding: 'utf8', maxBuffer: 1 << 27 });
console.log('build', built.status, built.stdout.slice(-600), built.stderr.slice(-800));
if (readFileSync(realLedger, 'utf8') !== before) { console.error('¡el registro real cambió!'); process.exit(2); }
process.exit(built.status ?? 1);

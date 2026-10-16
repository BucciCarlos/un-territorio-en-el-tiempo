#!/usr/bin/env node
/** Evidencia de integración. No escribe datos públicos ni aprobaciones. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, defaultPaths, evaluate, loadReview, sha256 } from './lib/publication.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const refs = { '7A': '6e86070', '7B-1': '166c52f', '7B-2': '90e1764', cronologia: 'eed2cbf', '7P-B': '48240d2', '7B-2A': 'cf4f36f', '7C-P': 'ccde843' };
const commits = Object.fromEntries(Object.entries(refs).map(([phase, ref]) => [phase, git('rev-parse', `${ref}^{commit}`)]));
for (const phase of ['7A', '7B-1', '7B-2', 'cronologia', '7P-B']) assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', commits[phase], 'HEAD'], { cwd: root }).status, 0, phase);
assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', commits['7C-P'], 'HEAD'], { cwd: root }).status, 1);
assert.equal(git('ls-files', '../research/fase-7c-piloto'), '');
const paths = defaultPaths(root), review = loadReview(paths.data), inv = buildInventory(review);
const raw = readFileSync(paths.ledger), ledger = JSON.parse(raw), ev = evaluate(inv, ledger);
assert.equal(sha256(raw), 'd2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591');
assert.deepEqual(ledger.aprobaciones, []); assert.equal(ledger.declaracionPublica, ''); assert.equal(ev.ok, false);
assert.equal(new Set(inv.units.map((u) => u.id)).size, inv.units.length);
const previous = JSON.parse(readFileSync(join(root, '../research/fase-7p-bloqueos/evidencias/estado-editorial.json'))).inventario;
const oldIds = new Set(previous.map((u) => u.id));
const added = inv.units.filter((u) => !oldIds.has(u.id));
assert(added.every((u) => u.id.startsWith('place:lugar-ind-')));
assert.deepEqual(previous.filter((u) => !inv.byId.has(u.id)), []);
const global = review.camera.decisiones.filter((d) => d.escena === 'global');
for (const u of inv.units.filter((u) => u.kind === 'scene')) for (const d of global) assert(u.acks.includes(`6I:${d.id}`));
// Comparación de blobs contra la rama de preparación, sin fusionarla.
const preparationFiles = git('ls-tree', '-r', '--name-only', '--full-tree', commits['7B-2A']).split('\n').filter((p) => p.startsWith('research/fase-7b2-datos/'));
assert(preparationFiles.length > 0);
const preparation = preparationFiles.map((path) => {
  const expected = git('rev-parse', `${commits['7B-2A']}:${path}`);
  const actual = git('rev-parse', `90e1764:${path}`);
  assert.equal(actual, expected, path);
  return { path, blob: actual, incorporadoPor7B2: true, identico: true };
});
for (const f of review.json('census/SYNC.json').copiedVerbatim) assert.equal(sha256(review.bytes.get(f.published)), f.sha256);
const result = {
  fase: '7-I1', publicable: false, commits,
  mergeBasesIniciales: Object.fromEntries(['cronologia', '7P-B', '7B-2A', '7C-P'].map((p) => [p, git('merge-base', '90e1764', commits[p])])),
  preparacionYaIncorporada: preparation, piloto7CExcluido: true,
  unidades: inv.units.length, aprobadas: ev.approved.size,
  porTipo: Object.fromEntries([...new Set(inv.units.map((u) => u.kind))].map((kind) => [kind, inv.units.filter((u) => u.kind === kind).length])),
  nuevasRespecto7PB: added.map((u) => u.id), unidadesEliminadas: [],
  conProblemas: inv.units.filter((u) => u.problems.length).length, excluidas: inv.units.filter((u) => u.denied).length,
  ledgerSha256: sha256(raw), publicacionPermitida: ev.ok,
  inventario: inv.units.map((u) => ({ id: u.id, sha256: u.sha256, deps: u.deps, problemas: u.problems, reconocimientos: u.acks, exclusion: u.denied, publicable: false })),
};
if (process.argv.includes('--write')) { const out = join(root, 'docs/integracion-7-i1'); mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'trazabilidad.json'), JSON.stringify(result, null, 2) + '\n'); }
console.log(JSON.stringify({ unidades: result.unidades, aprobadas: result.aprobadas, excluidas: result.excluidas, conProblemas: result.conProblemas, nuevasRespecto7PB: added.length, archivosPreparacionIdenticos: preparation.length, piloto7CExcluido: true, ledgerSha256: result.ledgerSha256, publicacionPermitida: ev.ok }, null, 2));

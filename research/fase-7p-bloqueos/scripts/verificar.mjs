#!/usr/bin/env node
/** Diagnóstico reproducible de 7P-B. Lee exclusivamente datos actuales y la instantánea 7P-A.
 * Sin --write imprime; con --write solo escribe evidencias de investigación, nunca el ledger. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { buildInventory, evaluate, loadReview, sha256 } from '../../../frontend/scripts/lib/publication.mjs';
const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(dir, '../..');
const prior = JSON.parse(readFileSync(join(root, 'research/fase-7p-auditoria/inventario-unidades.json'))).unidades;
const review = loadReview(join(root, 'frontend/public/data'));
const inventory = buildInventory(review);
const rawLedger = readFileSync(join(root, 'frontend/content/aprobaciones.json'));
const ledger = JSON.parse(rawLedger);
const ev = evaluate(inventory, ledger);
assert.equal(sha256(rawLedger), 'd2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591');
assert.equal(inventory.units.length, 282);
assert.equal(ev.approved.size, 0);
assert.equal(ev.ok, false);
const originalDefects = prior.filter((u) => u.problemasDetectadosPor6P.length);
assert.equal(originalDefects.length, 31);
const defects = originalDefects.map((old) => {
  const u = inventory.byId.get(old.id);
  let cause, action;
  if (u.id === 'paragraph:ind-12:ind-12-1') {
    cause = 'fuente pública disponible; localizador interno'; action = 'Revisar redacción, fuente citada y derechos; aprobación individual pendiente.';
  } else if (old.problemasDetectadosPor6P.some((p) => p.includes('desalineados'))) {
    cause = 'procedencia incompleta: ficha 6C desalineada'; action = 'Recuperar edición y campos originales de cada ficha; cotejar afirmaciones. Recurso opcional excluible.';
  } else if (u.kind === 'place') {
    cause = 'fuente no verificable: R2 y bibliografía incompleta; derechos pendientes'; action = 'Cotejar cada hipótesis en originales públicos, precisar edición/pasaje y licencia. No basta reemplazar R2. Opcional.';
  } else {
    cause = 'procedencia incompleta: ficha ausente; fuente no verificable'; action = 'Recuperar ficha y documento, comprobar pasaje y derechos. No inventar título a partir de ID. Opcional.';
  }
  return { id: u.id, titulo: u.title, causa: cause, antes: old.problemasDetectadosPor6P, ahora: u.problems, resultado: u.problems.length ? 'pendiente' : 'defecto_documental_resuelto_sin_aprobacion', accionHumana: action, publicable: false };
});
const priorIds = new Set(originalDefects.map((u) => u.id));
const added = inventory.units.filter((u) => u.problems.length && !priorIds.has(u.id));
assert.equal(defects.filter((u) => !u.ahora.length).length, 1);
assert.deepEqual(added.map((u) => u.id).sort(), ['component:base-geografica', 'component:censos']);
const globals = review.camera.decisiones.filter((d) => d.escena === 'global');
assert.equal(globals.length, 6);
for (const u of inventory.units.filter((u) => u.kind === 'scene')) for (const d of globals) assert(u.acks.includes(`6I:${d.id}`));
const sync = review.json('census/SYNC.json');
for (const item of sync.copiedVerbatim) assert.equal(sha256(review.bytes.get(item.published)), item.sha256);
const result = {
  fase: '7P-B', fecha: '2026-10-16', baseCommit: '67aa23de36b90897b4267529957468fd1c0d54bd', publicable: false,
  unidades: inventory.units.length, aprobadas: ev.approved.size, excluidas: inventory.units.filter((u) => u.denied).length,
  defectosOriginales: defects.length, resueltosSinAprobacion: 1, originalesPendientes: 30,
  unidadesConProblemasActuales: inventory.units.filter((u) => u.problems.length).length,
  ledgerSha256: sha256(rawLedger), publicacionPermitida: ev.ok,
  geometriaCensal: { archivos: sync.copiedVerbatim.filter((x) => x.published.endsWith('.geojson')).length, referenciasVerbatimComprobadas: sync.copiedVerbatim.length },
  decisionesGlobales: globals,
  defectosOriginalesClasificados: defects,
  bloqueosAdicionales: added.map((u) => ({ id: u.id, sha256: u.sha256, problemas: u.problems, deps: u.deps, publicable: false })),
  inventario: inventory.units.map((u) => ({ id: u.id, sha256: u.sha256, exclusion: u.denied, problemas: u.problems, reconocimientos: u.acks, deps: u.deps, publicable: false })),
};
const rows = ['# Los 31 defectos de 7P-A, después de 7P-B', '', 'Diagnóstico reproducible; ningún resultado implica aprobación. Todos siguen no publicables.', '', '| Unidad | Causa | Resultado | Acción pendiente |', '|---|---|---|---|', ...defects.map((u) => `| \`${u.id}\` | ${u.causa} | ${u.resultado === 'pendiente' ? 'Pendiente' : 'Localizador corregido, sin aprobar'} | ${u.accionHumana} |`)];
if (process.argv.includes('--write')) {
  writeFileSync(join(dir, 'evidencias/estado-editorial.json'), JSON.stringify(result, null, 2) + '\n');
  writeFileSync(join(dir, 'DEFECTOS-31.md'), rows.join('\n') + '\n');
}
console.log(JSON.stringify({ unidades: result.unidades, aprobadas: result.aprobadas, excluidas: result.excluidas, originales: result.defectosOriginales, resueltos: 1, originalesPendientes: 30, conProblemasActuales: result.unidadesConProblemasActuales, nuevosBloqueos: added.map((u) => u.id), ledgerSha256: result.ledgerSha256, publicacionPermitida: ev.ok, verificaciones: 'OK' }, null, 2));

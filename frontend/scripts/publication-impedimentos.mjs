#!/usr/bin/env node
/**
 * Impedimentos individuales para publicar el atlas COMPLETO (R2-C / E7-P3). Solo lectura: no aprueba, no escribe aprobaciones y no excluye nada para que la
 * compuerta «pase». Lista, unidad por unidad, qué impide hoy que entre al paquete público y qué solución corresponde. `--write` guarda el informe.
 */
import { writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, defaultPaths, loadReview, readLedgerFile, evaluate } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const paths = defaultPaths(ROOT);
const review = loadReview(paths.data);
const inv = buildInventory(review);
const ledger = readLedgerFile(paths.ledger).ledger;
const ev = evaluate(inv, ledger);

const L = [];
const groups = (units) => {
  const m = new Map();
  for (const u of units) { const k = u.problems.map((p) => p.replace(/\b[\w:-]+(?=[:.,]|$)/g, (x) => x).slice(0, 110)).sort()[0] ?? ''; m.set(k, [...(m.get(k) ?? []), u.id]); }
  return m;
};
const total = (k) => inv.units.filter((u) => u.kind === k);
const por = (k) => ({ total: total(k).length, excl: total(k).filter((u) => u.denied).length, prob: total(k).filter((u) => !u.denied && u.problems.length).length, ack: total(k).filter((u) => !u.denied && u.acks.length).length });
L.push('# Impedimentos para publicar el atlas completo', '', `Generado por \`node scripts/publication-impedimentos.mjs --write\` sobre el contenido actual. Aprobaciones registradas: ${ledger.aprobaciones.length}. Declaración pública: ${String(ledger.declaracionPublica ?? '').trim() ? 'sí' : 'no'}.`, '');
L.push('## Resumen por tipo de unidad', '', '| Tipo | Unidades | Excluidas sin remedio | Con problemas a corregir | Con reconocimientos que el autor debe dar |', '|---|---:|---:|---:|---:|');
for (const k of ['scene', 'event', 'child', 'symbol', 'cultural', 'paragraph', 'point', 'resource', 'place', 'epilogue', 'symbolcard', 'component']) { const x = por(k); L.push(`| ${k} | ${x.total} | ${x.excl} | ${x.prob} | ${x.ack} |`); }
L.push('', '## Componentes cartográficos y de datos', '');
for (const u of total('component')) {
  L.push(`### ${u.id}${u.required ? ' (obligatorio)' : ''}`, '', u.title, '');
  if (!u.problems.length) L.push('- Sin problemas pendientes: solo falta la aprobación del autor.');
  for (const p of u.problems.slice(0, 12)) L.push(`- ${p}`);
  if (u.problems.length > 12) L.push(`- … y ${u.problems.length - 12} más del mismo tipo`);
  L.push('');
}
L.push('## Exclusiones que ningún registro puede levantar (el alcance «completo» no las puede incluir tal como están)', '');
for (const k of ['scene', 'event', 'child', 'cultural', 'resource']) {
  const d = total(k).filter((u) => u.denied);
  if (d.length) { L.push(`### ${k} (${d.length})`, ''); for (const u of d) L.push(`- \`${u.id}\` — ${u.denied}`); L.push(''); }
}
L.push('## Escenas con problemas a corregir antes de poder aprobarlas', '');
const sc = total('scene').filter((u) => !u.denied && u.problems.length);
if (!sc.length) L.push('Ninguna.'); else for (const [msg, ids] of groups(sc)) L.push(`- ${ids.length}× ${msg} — ${ids.slice(0, 8).map((i) => `\`${i}\``).join(', ')}${ids.length > 8 ? '…' : ''}`);
L.push('', '## Acontecimientos con problemas', '');
const evs = total('event').filter((u) => !u.denied && u.problems.length);
if (!evs.length) L.push('Ninguno.'); else for (const [msg, ids] of groups(evs)) L.push(`- ${ids.length}× ${msg} — ${ids.slice(0, 6).map((i) => `\`${i}\``).join(', ')}${ids.length > 6 ? '…' : ''}`);
L.push('', '## Qué reconocimientos expresos pide la compuerta (el autor los escribe en su aprobación)', '');
const acks = new Map();
for (const u of inv.units.filter((u) => !u.denied)) for (const a of u.acks) acks.set(a, (acks.get(a) ?? 0) + 1);
for (const [a, n] of [...acks].sort((x, y) => y[1] - x[1]).slice(0, 25)) L.push(`- \`${a}\` — ${n} unidades`);
L.push('', '## Bloqueos de la compuerta hoy', '');
for (const b of ev.blockers.slice(0, 12)) L.push(`- ${b}`);
L.push('', '## Soluciones propuestas', '',
  '1. **Derechos del insumo censal.** Resolver `geometria.fuente.license` (hoy `pending`) en `content/jurisdicciones.base.json` cuando la cadena de derechos de las bases de Rodríguez (CEUR-CONICET) y los archivos 3B esté cerrada; regenerar (`npm run jurisdicciones`, `npm run estados`). Eso desbloquea a la vez `component:jurisdicciones` y `component:estados` (ambos solo fallan por esa licencia).',
  '2. **Retenciones.** Los acontecimientos retenidos y los de 6L (grupo C) no tienen versión aprobable. Para conservar el atlas completo se requiere resolver cada expediente, revisar una versión respaldada y autorizar expresamente el cambio de su retención. Una aprobación en el registro no la levanta. No se borran, vacían ni esconden para que la compuerta pase.',
  '3. **Fuentes sin ficha o internas.** Completar la ficha pública (URL verificable) de cada fuente señalada o reemplazarla; el informe las agrupa arriba.',
  '4. **Reconocimientos.** El autor los incluye en `reconoce` de cada aprobación; este informe los cuenta por tipo.',
  '5. **Vectores IGN 7T.** Permanecen en investigación (`TERRITORIAL_PREVIEW_FILE`, solo `vite` en desarrollo); no existe unidad ni componente que los incluya. Publicarlos exige la licencia vectorial del IGN y un componente nuevo con su aprobación.');
const text = L.join('\n') + '\n';
if (process.argv.includes('--write')) { writeFileSync(join(ROOT, 'PUBLICACION-IMPEDIMENTOS.md'), text); console.log('Escrito PUBLICACION-IMPEDIMENTOS.md'); } else process.stdout.write(text);

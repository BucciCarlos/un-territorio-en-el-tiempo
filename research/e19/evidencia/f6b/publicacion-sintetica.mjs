/** SOLO ENSAYO: compila fuera del repositorio con aprobaciones y procedencias adaptadas en una copia descartable. No despliega. */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { publicationSandbox } from '../../../../frontend/scripts/testing/publication-fixture.mjs';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, requiredScopesOf, scanLeaks } from '../../../../frontend/scripts/lib/publication.mjs';
const originalRoot = fileURLToPath(new URL('../../../../frontend/', import.meta.url));
const outIndex = process.argv.indexOf('--out');
const outDir = resolve(outIndex >= 0 ? process.argv[outIndex + 1] : '/tmp/e19-f6b/public-synthetic');
if (!outDir.startsWith('/tmp/') || existsSync(outDir)) throw new Error('El ensayo requiere una carpeta nueva bajo /tmp; nunca sobrescribe una salida existente.');
const realLedger = join(originalRoot, 'content/aprobaciones.json');
const before = readFileSync(realLedger), sha = (b) => createHash('sha256').update(b).digest('hex');
const root = publicationSandbox(originalRoot), paths = defaultPaths(root);
const docPath = join(paths.data, 'territorios/historicos.json');
const doc = JSON.parse(readFileSync(docPath));
const selected = ['6D:h04-mayo', '6D:h08-tucuman'];
// Solo estas citas del fixture se adaptan a unidades aprobables. La procedencia real y todos sus datos quedan intactos.
for (const a of doc.acontecimientosVisuales) if (selected.includes(a.evento)) a.segun = `${a.evento} › start`;
doc.expediciones.find((e) => e.id === 'solis-1516').segun = '6R:solis-estuario-1516 › start';
// Asentamiento completo para comprobar BT sobre ciudad: conservar ambas ubicaciones y sus extremos.
// Solo el fixture acredita su continuidad mediante una cita sintética aprobable; no se altera la procedencia real.
const tucuman = doc.asentamientos.find((a) => a.id === 'san-miguel-de-tucuman');
tucuman.ubicaciones[1].fin.segun = '6C:tucuman-ibatín-1565 › continuidad sintética exclusiva de este ensayo';
writeFileSync(docPath, JSON.stringify(doc, null, 2) + '\n');
const review = loadReview(paths.data), inventory = buildInventory(review);
const ids = ['component:censos', 'component:base-geografica', 'component:limites-actuales', 'component:territorios-historicos', 'scene:qc-solis', 'scene:s03', 'scene:s06', 'scene:s07', 'event:6R:solis-estuario-1516', ...selected.map((k) => `event:${k}`), 'point:buenos-aires', 'point:tucuman', 'event:6C:tucuman-ibatín-1565', 'event:6R:ibatín-to-la-toma-1685', 'place:lugar-barco-i'];
const ledger = { schemaVersion: 1, declaracionPublica: 'ENSAYO SINTÉTICO F6B: las autorizaciones son ficticias y no habilitan publicación real.', aprobaciones: ids.map((id) => { const u = inventory.byId.get(id); if (!u) throw new Error(id); return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba sintética', fecha: '2026-10-30', alcance: Object.fromEntries(requiredScopesOf(u).map((s) => [s, true])), reconoce: u.acks }; }) };
const evaluation = evaluate(inventory, ledger);
if (!evaluation.ok) throw new Error(evaluation.blockers.join('\n'));
const composed = compose(review, inventory, evaluation, ledger, { generatedOn: '2026-10-30' });
const leaks = scanLeaks(composed.files, inventory, evaluation, review);
if (leaks.length) throw new Error(leaks.join('\n'));
const outputName = basename(outDir);
const base = join(outDir, '..'); mkdirSync(base, { recursive: true });
const ledgerPath = join(root, 'content', 'f6b-aprobaciones-sinteticas.json');
writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
const result = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--ledger', ledgerPath, '--out', outDir, '--staging', join(root, 'f6b-staging')], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
writeFileSync(join(base, `${outputName}-build.log`), result.stdout + result.stderr);
if (!readFileSync(realLedger).equals(before)) throw new Error('Cambió el registro real; interrumpir y revisar.');
const report = { adaptacionAsentamientoSoloFixture: { id: tucuman.id, cambio: 'ubicaciones[1].fin.segun pasa de propuesta a cita sintética aprobable; ambas ubicaciones, puntos, fechas y extremo de continuidad se conservan', datosRealesIntactos: true }, sintetico: true, noAutorizaPublicacion: true, comando: 'node research/e19/evidencia/f6b/publicacion-sintetica.mjs --out <carpeta nueva en /tmp>', outDir, codigo: result.status, scanLeaks: leaks, aprobacionesSoloFixture: ledger.aprobaciones, ledgerRealSha256Antes: sha(before), ledgerRealSha256Despues: sha(readFileSync(realLedger)), casos: [{ hash: '#h=qc-solis', codigo: 'FC', evento: '6R:solis-estuario-1516' }, { hash: '#h=s06&e=6D%3Ah04-mayo', codigo: 'IN', evento: '6D:h04-mayo' }, { hash: '#h=s07&e=6D%3Ah08-tucuman', codigo: 'BT', evento: '6D:h08-tucuman' }], retenciones: inventory.units.filter((u) => u.denied).map((u) => ({ id: u.id, aprobada: evaluation.approved.has(u.id) })), archivos: [...composed.files.keys()].sort(), archivosNuncaSolicitables: ['narrative/areas-originarias.json', 'narrative/correcciones.json', 'editorial/README.json'] };
writeFileSync(join(base, `${outputName}-result.json`), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ codigo: result.status, outDir, scanLeaks: leaks, realLedgerIntacto: true, casos: report.casos }));
if (result.status !== 0) { console.error(result.stdout.slice(-1600) + result.stderr.slice(-1600)); process.exit(1); }

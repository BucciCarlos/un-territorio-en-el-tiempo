/** E19-V3: checks de datos sin regenerar, integridad y ensayo público aislado.
 * Desde cualquier cwd: node research/e19/evidencia/v3/verificar.mjs
 * Repetición: --synthetic-out /tmp/e19-v3/<salida-nueva>. Nunca sobrescribe una compilación.
 * Solo escribe checks.json y publicacion-sintetica.json junto a este archivo;
 * la compilación sintética y su registro ficticio se mantienen bajo /tmp.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { buildInventory, defaultPaths, evaluate, loadReview } from '../../../../frontend/scripts/lib/publication.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const front = join(root, 'frontend');
const baselineArg = process.argv.indexOf('--baseline');
const baselineFile = resolve(baselineArg >= 0 ? process.argv[baselineArg + 1] : '/home/bucci/respaldos/E19-V3-preimplementacion-20261031-095049/HASHES-RASTREADOS.json');
const syntheticArg = process.argv.indexOf('--synthetic-out');
const syntheticOut = resolve(syntheticArg >= 0 ? process.argv[syntheticArg + 1] : '/tmp/e19-v3/public-synthetic-v3');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const hashFile = (path) => sha(readFileSync(path));
const readJSON = (path) => JSON.parse(readFileSync(path, 'utf8'));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const paths = defaultPaths(front);
const ledgerBefore = readFileSync(paths.ledger);
const baseline = readJSON(baselineFile);
const backupManifest = readJSON(join(dirname(baselineFile), 'MANIFIESTO.json'));
const backupFiles = new Map(backupManifest.map((entry) => [entry.ruta, entry.sha256]));
const baselinePaths = new Map([...Object.entries(baseline), ...backupFiles]);
const protectedPath = (path) => /^(data\/|frontend\/public\/data\/|frontend\/content\/|frontend\/scripts\/|research\/e19\/propuestas\/)/.test(path)
  || /^research\/e19\/(E19-P-DIAGNOSTICO-PLAN|E19-VR-MANUAL-VISUAL|CONTRATO-E19|AGENTE-F6[ABC]|INFORME-E19-I)\.md$/.test(path)
  || /^frontend\/src\/.*epilogue/i.test(path)
  || path === 'frontend/src/story/EpilogueHud.tsx';
const captures = backupManifest.filter((entry) => /^research\/e19\/evidencia\/(capturas-tanda[12]|caso1776)\/.*\.png$/.test(entry.ruta));
const expectedDenied = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'].sort();
const report = {
  version: 'E19-V3', fechaInicio: new Date().toISOString(),
  comando: 'node research/e19/evidencia/v3/verificar.mjs',
  alcance: '15 checks sin regenerar; bloqueo público real esperado; integridad; ensayo sintético aislado. No ejecuta la suite completa ni una compilación ordinaria.',
  git: { rama: git('branch', '--show-current'), head: git('rev-parse', 'HEAD'), e18: git('rev-parse', 'e18-estable-20261029^{}') },
  baseline: { archivo: baselineFile, sha256: hashFile(baselineFile), manifiestoSha256: hashFile(join(dirname(baselineFile), 'MANIFIESTO.json')) },
  entorno: { node: process.version, plataforma: process.platform, ATLAS_DATA_DIR: join(root, 'data/derived/fase5b/baseline-3b') },
  checks: [], errores: [],
};

function integrity() {
  const protectedFiles = [...baselinePaths].filter(([path]) => protectedPath(path)).map(([path, expected]) => {
    const current = existsSync(join(root, path)) ? hashFile(join(root, path)) : null;
    return { ruta: path, sha256Antes: expected, sha256Actual: current, identico: expected === current };
  });
  const originalCaptures = captures.map((entry) => ({ ruta: entry.ruta, bytesAntes: entry.bytes, bytesActuales: existsSync(join(root, entry.ruta)) ? statSync(join(root, entry.ruta)).size : null, sha256Antes: entry.sha256, sha256Actual: existsSync(join(root, entry.ruta)) ? hashFile(join(root, entry.ruta)) : null }));
  const review = loadReview(paths.data), inventory = buildInventory(review);
  const ledger = readJSON(paths.ledger), evaluation = evaluate(inventory, ledger);
  const stableE18 = JSON.parse(execFileSync('git', ['show', '601705a7e7a24a34ec0a49009b99a9c7c41a357b:research/e18/evidencia/unidades-final.json'], { cwd: root, encoding: 'utf8', maxBuffer: 4 << 20 })).unidades;
  const prior = readJSON(join(root, 'research/e19/evidencia/f6b/inventario-actual.json'));
  const units = inventory.units.map((unit) => ({ id: unit.id, sha256: unit.sha256, retenida: !!unit.denied }));
  const missingIds = stableE18.filter((unit) => !inventory.byId.has(unit.id)).map((unit) => unit.id);
  const extraIds = units.filter((unit) => !stableE18.some((previous) => previous.id === unit.id)).map((unit) => unit.id).sort();
  const editorialChanges = prior.filter((unit) => inventory.byId.get(unit.id)?.sha256 !== unit.sha256).map((unit) => ({ id: unit.id, antes: unit.sha256, actual: inventory.byId.get(unit.id)?.sha256 ?? null }));
  const denied = inventory.units.filter((unit) => unit.denied).map((unit) => unit.id).sort();
  const annual = readJSON(join(root, 'research/e19/evidencia/matriz-anual.json'));
  const years = annual.anios.map((row) => row.anio);
  const annualOK = annual.total === 511 && years.length === 511 && years.every((year, i) => year === 1516 + i);
  const errors = [];
  if (protectedFiles.some((file) => !file.identico)) errors.push('Cambió o falta un archivo protegido respecto del respaldo pre-V3.');
  if (captures.length !== 170 || originalCaptures.some((file) => file.bytesAntes !== file.bytesActuales || file.sha256Antes !== file.sha256Actual)) errors.push('Las 170 capturas originales no coinciden íntegramente con el respaldo.');
  if (stableE18.length !== 303 || missingIds.length || JSON.stringify(extraIds) !== JSON.stringify(['component:territorios-historicos']) || units.length !== 304 || new Set(units.map((unit) => unit.id)).size !== 304) errors.push('Inventario distinto de los 303 IDs E18 más el componente territorial.');
  if (editorialChanges.length) errors.push('Cambió algún hash editorial respecto de F6B/F6C.');
  if (JSON.stringify(denied) !== JSON.stringify(expectedDenied) || denied.some((id) => evaluation.approved.has(id))) errors.push('Las seis retenciones no coinciden o alguna figura aprobada.');
  if (ledger.aprobaciones.length || !readFileSync(paths.ledger).equals(ledgerBefore)) errors.push('El registro real de aprobaciones cambió o dejó de estar vacío.');
  if (evaluation.ok) errors.push('La publicación real quedó habilitada inesperadamente.');
  if (!annualOK) errors.push('La matriz anual no cubre exactamente 1516–2026 (511 períodos).');
  return { ok: errors.length === 0, errores: errors, archivosProtegidos: protectedFiles, capturasOriginales: originalCaptures, inventario: { total: units.length, originalesE18: stableE18.length, idsFaltantes: missingIds, idsNuevos: extraIds, hashesEditorialesCambiados: editorialChanges, unidades: units }, retenciones: denied.map((id) => ({ id, aprobada: evaluation.approved.has(id) })), aprobacionesReales: ledger.aprobaciones.length, registroSha256: hashFile(paths.ledger), publicacionRealHabilitada: evaluation.ok, matrizAnual: { total: years.length, desde: years[0], hasta: years.at(-1), secuenciaIntegra: annualOK, sha256: hashFile(join(root, 'research/e19/evidencia/matriz-anual.json')), resumen: annual.resumen } };
}

function run(command, args, { cwd = front, expectedExit = 0, env = {}, note } = {}) {
  const start = performance.now();
  const result = spawnSync(command, args, { cwd, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 16 << 20 });
  // Estos comandos solo imprimen información local de validación. No se recopila el entorno.
  const entry = { comando: [command, ...args], cwd, ...(Object.keys(env).length ? { entornoExplicito: env } : {}), inicio: new Date(Date.now() - (performance.now() - start)).toISOString(), segundos: Number(((performance.now() - start) / 1000).toFixed(3)), salida: result.stdout ?? '', stderr: result.stderr ?? '', exit: result.status, exitEsperado: expectedExit, correcto: result.status === expectedExit && !result.error, ...(note ? { nota: note } : {}), ...(result.error ? { error: result.error.message } : {}) };
  console.log(`${entry.correcto ? 'OK' : 'ERROR'} ${args[0]} (${entry.exit}, ${entry.segundos}s)`);
  return entry;
}

try {
  report.integridadInicial = integrity();
  if (!report.integridadInicial.ok) throw new Error(report.integridadInicial.errores.join(' '));
  const scripts = ['build-editorial', 'build-narrative', 'build-events', 'build-resources', 'build-provincial-reference', 'build-places', 'build-jurisdicciones', 'build-estados', 'build-estados-tiempos', 'build-territorios-historicos'];
  for (const script of scripts) report.checks.push(run(process.execPath, [`scripts/${script}.mjs`, '--check']));
  report.checks.push(run(process.execPath, ['scripts/sync-data.mjs', '--check'], { env: { ATLAS_DATA_DIR: report.entorno.ATLAS_DATA_DIR } }));
  // Este integrador heredado reescribe una evidencia incluso con --check. La guardia
  // acepta únicamente bytes ya idénticos y NO escribe: una discrepancia provoca fallo.
  const readOnlyGuard = `import fs from 'node:fs';import {syncBuiltinESMExports} from 'node:module';import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';fs.writeFileSync=(path,data,options)=>{const next=Buffer.isBuffer(data)?data:Buffer.from(data,typeof options==='string'?options:'utf8');if(!fs.existsSync(path)||!fs.readFileSync(path).equals(next))throw new Error('La escritura solicitada no coincide con la evidencia existente: '+path);console.log('Guardia READ-ONLY: evidencia idéntica; escritura omitida: '+path);};syncBuiltinESMExports();await import(pathToFileURL(resolve(process.argv[1])).href);`;
  report.checks.push(run(process.execPath, ['--input-type=module', '-e', readOnlyGuard, '../research/e19/evidencia/integrar-aplicabilidad.mjs', '--check'], { note: 'Sin modificar el integrador original. writeFileSync se convierte exclusivamente en una comparación; si difiere, falla.' }));
  report.checks.push(run(process.execPath, ['../research/e19/evidencia/integrar-territorios.mjs', '--check']));
  report.checks.push(run(process.execPath, ['node_modules/vite-node/vite-node.mjs', '../research/e19/evidencia/matriz-anual.ts', '--', '--check']));
  report.checks.push(run(process.execPath, ['../research/e19/evidencia/f6b/publicacion-inventario.mjs', '--check']));
  report.publicacionReal = run(process.execPath, ['scripts/publish.mjs', 'check', '--json'], { expectedExit: 1, note: 'Bloqueo legítimo esperado: cero aprobaciones reales, derechos y declaración pendientes. No es un fallo técnico.' });
  const guardBytes = readFileSync(paths.ledger);
  if (!syntheticOut.startsWith('/tmp/') || existsSync(syntheticOut)) throw new Error('El ensayo sintético requiere una carpeta NUEVA bajo /tmp. No se sobrescribe ninguna salida.');
  report.publicacionSintetica = run(process.execPath, ['research/e19/evidencia/f6b/publicacion-sintetica.mjs', '--out', syntheticOut], { cwd: root, note: 'Compila solo una copia descartable; las autorizaciones ficticias nunca se escriben en el registro real.' });
  const syntheticResult = join(dirname(syntheticOut), `${syntheticOut.split('/').at(-1)}-result.json`);
  if (existsSync(syntheticResult)) {
    const synthetic = readJSON(syntheticResult);
    writeFileSync(join(here, 'publicacion-sintetica.json'), JSON.stringify({ fuente: syntheticResult, fuenteSha256: hashFile(syntheticResult), ...synthetic }, null, 2) + '\n');
    report.publicacionSintetica.evidencia = 'research/e19/evidencia/v3/publicacion-sintetica.json';
    if (synthetic.codigo !== 0 || synthetic.scanLeaks.length || synthetic.retenciones.length !== 6 || synthetic.retenciones.some((entry) => entry.aprobada) || synthetic.ledgerRealSha256Antes !== synthetic.ledgerRealSha256Despues) report.errores.push('El resultado sintético no respeta sus compuertas de integridad.');
  } else report.errores.push('No se produjo el resultado de publicación sintética.');
  if (!readFileSync(paths.ledger).equals(guardBytes)) report.errores.push('El ensayo sintético alteró el registro real.');
  report.integridadFinal = integrity();
  if (!report.integridadFinal.ok) report.errores.push(...report.integridadFinal.errores);
} catch (error) {
  report.errores.push(error.message ?? String(error));
}
report.fechaFin = new Date().toISOString();
report.resumen = { checks: report.checks.length, checksCorrectos: report.checks.filter((entry) => entry.correcto).length, bloqueoPublicoEsperado: report.publicacionReal?.correcto ?? false, ensayoSinteticoCorrecto: report.publicacionSintetica?.correcto ?? false, integridadFinalCorrecta: report.integridadFinal?.ok ?? false };
report.ok = report.checks.length === 15 && report.checks.every((entry) => entry.correcto) && report.publicacionReal?.correcto && report.publicacionSintetica?.correcto && report.integridadFinal?.ok && !report.errores.length;
writeFileSync(join(here, 'checks.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ok: !!report.ok, ...report.resumen, errores: report.errores }));
if (!report.ok) process.exitCode = 1;

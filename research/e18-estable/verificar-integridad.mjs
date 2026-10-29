#!/usr/bin/env node
/** Solo lectura del producto; escribe inventario/hash y clasificación en el destino. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, loadReview, defaultPaths } from '../../frontend/scripts/lib/publication.mjs';
import { scanDir } from '../../frontend/scripts/check-public-texts.mjs';
const root = resolve(fileURLToPath(import.meta.url), '../../..');
const out = resolve(process.argv[2]);
const publicDir = process.argv[3] && resolve(process.argv[3]);
mkdirSync(out, { recursive: true });
const inventory = buildInventory(loadReview(defaultPaths(join(root, 'frontend')).data));
const prior = JSON.parse(readFileSync(join(root, 'research/e18/evidencia/unidades-final.json'))).unidades;
const units = inventory.units.map(u => ({ id: u.id, sha256: u.sha256, kind: u.kind, denied: u.denied ?? null, problems: u.problems, acks: u.acks }));
const changed = units.filter(u => prior.find(x => x.id === u.id)?.sha256 !== u.sha256);
const removed = prior.filter(u => !units.some(x => x.id === u.id));
const retained = units.filter(u => u.denied).map(u => u.id).sort();
const expectedRetained = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'].sort();
const ledgerBytes = readFileSync(join(root, 'frontend/content/aprobaciones.json'));
const ledger = JSON.parse(ledgerBytes);
const data = { total: units.length, idsUnicos: new Set(units.map(u => u.id)).size, cambiosFrenteCierreE18: changed, removed, retained,
  ledgerSha256: createHash('sha256').update(ledgerBytes).digest('hex'), aprobaciones: ledger.aprobaciones.length,
  declaracionPublica: ledger.declaracionPublica, units };
writeFileSync(join(out, 'unidades.json'), JSON.stringify(data, null, 2) + '\n');
if (units.length !== 303 || data.idsUnicos !== 303 || changed.length || removed.length || ledger.aprobaciones.length || ledger.declaracionPublica || JSON.stringify(retained) !== JSON.stringify(expectedRetained)) throw new Error('La integridad E18 no coincide con el cierre aceptado.');
if (publicDir) {
  const scan = scanDir(publicDir);
  for (const issue of scan.dataIssues) {
    const p = issue.path;
    issue.exposure = p === 'statement' || p === 'license.name' ? 'fixture_sintetico'
      : /\.rights$/.test(p) ? 'filtrada_en_ficha_derechos'
      : /\.map\.evidence$/.test(p) ? 'filtrada_en_mapa_dato_descargable'
      : /locators|\.lectura$/.test(p) ? 'fuente_filtrado_parcial_y_bibliografia_sin_filtro'
      : 'visible_o_consultable_en_publico';
  }
  writeFileSync(join(out, 'textos-publicos.json'), JSON.stringify(scan, null, 2) + '\n');
  console.log('Control público (diagnóstico; hallazgos no corregidos):', JSON.stringify(Object.fromEntries(Object.entries(scan).map(([k, v]) => [k, v.length]))));
}
console.log('303 IDs y hashes E18 intactos; seis retenciones; registro real sin aprobaciones.');

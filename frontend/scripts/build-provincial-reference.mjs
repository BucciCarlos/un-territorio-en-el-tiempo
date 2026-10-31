#!/usr/bin/env node
/**
 * Límites provinciales ACTUALES de referencia (Fase 6H) → public/data/geo/referencia/limites-provinciales-actuales.json
 *
 * Se derivan de la base censal de 2010 ya incorporada (public/data/geo/censos/2010.geojson, CC BY 2.5 AR del productor, aceptada con reserva sobre insumos previos): un lado compartido por
 * dos unidades de provincias ACTUALES distintas es un tramo del límite provincial actual (ver src/map/provinces.ts, la misma
 * función que usa el modo censal). No hay fuente nueva ni geometría nueva. NO son fronteras de ninguna época.
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { geoArea, geoBounds, geoCentroid, geoContains } from 'd3-geo';
import { validateTable } from './lib/jurisdicciones.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IN = join(ROOT, 'public/data/geo/censos/2010.geojson');
const OUT = join(ROOT, 'public/data/geo/referencia/limites-provinciales-actuales.json');
const CHECK = process.argv.includes('--check');
// Fuente única de la decisión editorial de licencia; no modifica los cálculos geográficos.
const cartographicTable = JSON.parse(readFileSync(join(ROOT, 'content/jurisdicciones.base.json'), 'utf8'));
const metadataErrors = validateTable(cartographicTable).errors;
if (metadataErrors.length) throw new Error('Metadatos cartográficos inválidos: ' + metadataErrors.join('; '));
const source = cartographicTable.geometria.fuente;
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };

const bundle = buildSync({
  stdin: { contents: "export * from './src/map/provinces.ts';", resolveDir: ROOT, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node',
}).outputFiles[0].text;
const { provincialLines } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));

const raw = readFileSync(IN);
const fc = JSON.parse(raw.toString('utf8'));
/* 7T-E2: conservar todos los lados interprovinciales de 2010. Nunca recortarlos
   con la extensión de un censo anterior: ese recorte eliminaba parte de la Puna. */
const complete = provincialLines(fc.features);
const lines = complete.map((l) => l.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]));
/* Rótulos: nombre ACTUAL de la provincia (atributo de la base), centroide ponderado por área de sus unidades y caja geográfica. */
const byProv = new Map();
for (const f of fc.features) {
  const k = f.properties.prov_cod;
  if (!byProv.has(k)) byProv.set(k, { name: f.properties.prov_nombre_actual, feats: [] });
  byProv.get(k).feats.push(f);
}
const r4 = (x) => Math.round(x * 1e4) / 1e4;
const labels = [...byProv.entries()]
  .filter(([k]) => k !== '99')
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([code, entry]) => {
    let { name, feats } = entry;
    // La provincia 94 agrupa también el sector antártico y las islas del Atlántico Sur reclamadas: se rotula solo por sus unidades continentales.
    const cont = feats.filter((f) => f.properties.marco === 'continental_o_proximo');
    if (cont.length > 0) feats = cont;
    if (code === '94') name = 'Tierra del Fuego';
    let w = 0, x = 0, y = 0;
    for (const f of feats) { const a = geoArea(f); const [cx, cy] = geoCentroid(f); w += a; x += cx * a; y += cy * a; }
    const [[x0, y0], [x1, y1]] = geoBounds({ type: 'FeatureCollection', features: feats });
    const ideal = [x / w, y / w];
    const inside = p => feats.some(f => geoContains(f, p));
    let at = ideal;
    // El centroide de una provincia cóncava (Salta) puede caer en otra provincia.
    if (!inside(at)) {
      const candidates = feats.map(f => geoCentroid(f)).filter(inside);
      candidates.sort((a,b) => Math.hypot(a[0]-ideal[0],a[1]-ideal[1])-Math.hypot(b[0]-ideal[0],b[1]-ideal[1]));
      if (!candidates.length) fail('No hay ancla interior comprobable para '+name);
      at = candidates[0];
    }
    return { code, name, at: [r4(at[0]), r4(at[1])], anchorMethod: at===ideal ? 'centroide ponderado interior' : 'centroide interior de unidad de la provincia, próximo al centroide ponderado', bbox: [[r4(x0), r4(y0)], [r4(x1), r4(y1)]] };
  });
if (lines.length < 10) fail('Se esperaban decenas de tramos provinciales.');
const doc = {
  schemaVersion: 1,
  role: 'contemporary_reference',
  label: 'Límites provinciales actuales (referencia)',
  warning: 'Referencia contemporánea aproximada derivada de unidades de 2010 (procesamiento 3B), sin recorte a 1869. No equivale a delimitación oficial IGN actual. No son fronteras de la época de ningún hecho ni de ningún corte censal.',
  derivedFrom: 'geo/censos/2010.geojson',
  inputSha256: createHash('sha256').update(raw).digest('hex'),
  clippedTo: null,
  method: 'todos los lados compartidos por unidades 2010 de provincias distintas (prov_cod), sin recorte temporal; coordenadas redondeadas a cuatro decimales; sin geometría nueva',
  attribution: source.cita + ' Esta referencia usa únicamente el corte 2010: lados interprovinciales, redondeo y anclas de rótulo. No es cartografía oficial IGN actualizada a 2026.',
  license: source.license,
  labels,
  counts: { lines: lines.length, labels: labels.length, vertices: lines.reduce((n, l) => n + l.length, 0) },
  lines,
};
const text = JSON.stringify(doc) + '\n';
if (CHECK) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) fail('public/data/geo/referencia no coincide con la base censal de 2010. Ejecutar: npm run provincias');
  console.log(`✓ límites provinciales de referencia coinciden con la base 2010 (${doc.counts.lines} tramos, ${doc.counts.vertices} vértices)`);
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`✓ ${doc.counts.lines} tramos / ${doc.counts.vertices} vértices de límites provinciales actuales (${(text.length / 1024).toFixed(0)} KiB)`);
}

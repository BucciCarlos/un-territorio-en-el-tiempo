#!/usr/bin/env node
/**
 * Límites provinciales ACTUALES de referencia (Fase 6H) → public/data/geo/referencia/limites-provinciales-actuales.json
 *
 * Se derivan de la base censal de 2010 ya incorporada (public/data/geo/censos/2010.geojson, CC BY 2.5 AR): un lado compartido por
 * dos unidades de provincias ACTUALES distintas es un tramo del límite provincial actual (ver src/map/provinces.ts, la misma
 * función que usa el modo censal). No hay fuente nueva ni geometría nueva. NO son fronteras de ninguna época.
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { geoArea, geoBounds, geoCentroid } from 'd3-geo';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IN = join(ROOT, 'public/data/geo/censos/2010.geojson');
const OUT = join(ROOT, 'public/data/geo/referencia/limites-provinciales-actuales.json');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };

const bundle = buildSync({
  stdin: { contents: "export * from './src/map/provinces.ts'; export * from './src/story/outline.ts';", resolveDir: ROOT, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node',
}).outputFiles[0].text;
const { provincialLines, outerRings } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));

const raw = readFileSync(IN);
const fc = JSON.parse(raw.toString('utf8'));
/* Se recortan al contorno de referencia (base de 1869, la que dibuja la escena): los tramos de la Puna que quedan fuera de él no se muestran. */
const base1869 = JSON.parse(readFileSync(join(ROOT, 'public/data/geo/censos/1869.geojson'), 'utf8'));
const rings = outerRings(base1869.features).map((r) => r.coords);
const inRings = (x, y) => {
  let inside = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const distSeg = (x, y, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
};
const nearEdge = (x, y, tol) => rings.some((r) => r.some((p, i) => i > 0 && distSeg(x, y, r[i - 1], p) < tol));
const TOL = 0.06; // ≈ 6 km: lo que cae sobre el borde por diferencias de simplificación sigue dentro
const keep = (p) => inRings(p[0], p[1]) || nearEdge(p[0], p[1], TOL);
const clipped = [];
for (const l of provincialLines(fc.features)) {
  let cur = [];
  for (const p of l) { if (keep(p)) cur.push(p); else { if (cur.length > 1) clipped.push(cur); cur = []; } }
  if (cur.length > 1) clipped.push(cur);
}
const lines = clipped.map((l) => l.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]));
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
    return { code, name, at: [r4(x / w), r4(y / w)], bbox: [[r4(x0), r4(y0)], [r4(x1), r4(y1)]] };
  });
if (lines.length < 10) fail('Se esperaban decenas de tramos provinciales.');
const doc = {
  schemaVersion: 1,
  role: 'contemporary_reference',
  label: 'Límites provinciales actuales (referencia)',
  warning: 'Son los límites provinciales de HOY, aproximados por las unidades de la base censal de 2010. No son fronteras de la época de ningún hecho ni de ningún corte censal.',
  derivedFrom: 'geo/censos/2010.geojson',
  inputSha256: createHash('sha256').update(raw).digest('hex'),
  clippedTo: { file: 'geo/censos/1869.geojson', sha256: createHash('sha256').update(readFileSync(join(ROOT, 'public/data/geo/censos/1869.geojson'))).digest('hex') },
  method: 'lados compartidos por unidades de provincias actuales distintas (prov_cod), recortados al contorno de referencia; sin geometría nueva',
  attribution: 'Rodríguez, G. M. (2022; v. 2026v2). Base cartográfica de departamentos para los censos nacionales de la República Argentina. CEUR-CONICET. CC BY 2.5 AR. Geometrías simplificadas, recortadas y derivadas para la web (cambios respecto del original).',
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

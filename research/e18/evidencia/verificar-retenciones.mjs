#!/usr/bin/env node
/**
 * E18-P · Retenciones: ningún id, título ni campo de contenido retenido (s13, 6D:h32-conquista, 6E:p1983, tres leyes ret:, textoRetenido, fichaPropuesta)
 * aparece en la compilación pública de la previsualización sintética, aunque el registro sintético haya intentado aprobarlas (la compuerta las rechazó).
 *   node verificar-retenciones.mjs <carpeta dist-public> <resumen-compuerta.json>
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const FRONT = resolve(fileURLToPath(import.meta.url), '../../../../frontend');
const { buildInventory, defaultPaths, loadReview } = await import(join(FRONT, 'scripts/lib/publication.mjs'));
const dist = resolve(process.argv[2]); const resumen = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const inv = buildInventory(loadReview(defaultPaths(FRONT).data));
const RET = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'];
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(dist).filter((f) => /\.(json|js|css|html|geojson)$/.test(f)).map((f) => [relative(dist, f), readFileSync(f, 'utf8')]);
let bad = 0;
const report = (ok, msg) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FALLA'} ${msg}`); };
const rej = new Map(resumen.rechazadasPorLaCompuerta.map((r) => [r.id, r.motivo]));
for (const id of RET) {
  const u = inv.byId.get(id);
  report(!!u && rej.has(id), `${id}: la compuerta lo rechazó aunque el registro sintético lo aprobó (${(rej.get(id) ?? 'NO RECHAZADO').slice(0, 70)})`);
  const needles = [id, id.split(':').slice(1).join(':'), u?.title].filter((x) => x && x.length >= 8 && !/^s13$/.test(x));
  const hits = [];
  for (const [rel, text] of files) for (const n of needles) if (text.includes(n)) hits.push(`${rel}: «${n.slice(0, 50)}»`);
  report(hits.length === 0, `${id}: ni id ni título en el paquete público${hits.length ? ' → ' + hits.slice(0, 4).join(' | ') : ''}`);
}
for (const tok of ['"id":"s13"', '"id": "s13"', '"textoRetenido"', '"fichaPropuesta"', 'h32-conquista', '6E:p1983', 'ret:ley-']) {
  const hits = files.filter(([rel, t]) => t.includes(tok)).map(([rel]) => rel);
  report(hits.length === 0, `ninguna aparición de ${tok}${hits.length ? ' en ' + hits.join(', ') : ''}`);
}
const story = JSON.parse(files.find(([r]) => r === 'data/narrative/story.json')[1]);
report(!story.scenes.some((s) => s.id === 's13'), `story.json sin la escena s13 (${story.scenes.length} escenas)`);
const ev = JSON.parse(files.find(([r]) => r === 'data/narrative/eventos.json')[1]);
const ids = Object.keys(ev.events ?? {});
report(!ids.some((i) => /h32-conquista|p1983|^ret:/.test(i)), `eventos.json sin h32, p1983 ni ret:* (${ids.length} acontecimientos)`);
console.log(bad ? `\n${bad} FALLA(S)` : '\nRetenciones: todo en orden.');
process.exit(bad ? 1 : 0);

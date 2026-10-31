import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { proyectarAntes, proyectarAntesEditorial } from './lib/antes.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const base = read('content/antes.base.json'), camera = read('public/data/narrative/camara.json');
// Ambos archivos son insumos de revisión. Solo regiones puede integrar el componente cuyo hash aprueba el autor.
for (const [name, data] of [['regiones', proyectarAntes(base, camera)], ['editorial', proyectarAntesEditorial(base, camera)]]) {
  const salida = JSON.stringify(data, null, 2) + '\n';
  // El editorial (fichas en revisión, fuentes y notas internas) nunca va a public/: lo sirve solo la vista local (antesEditorialPlugin).
  const path = name === 'editorial'
    ? resolve(root, 'revision-local/antes/editorial.json')
    : resolve(root, `public/data/antes/${name}.json`);
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== salida) { console.error(`ANTES: ${name} desactualizado`); process.exitCode = 1; }
    else console.log(`ANTES: ${name} verificado`);
  } else { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, salida); console.log(`ANTES: ${name} actualizado`); }
}

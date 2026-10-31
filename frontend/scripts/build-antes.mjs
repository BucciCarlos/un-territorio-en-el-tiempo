import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { proyectarAntes } from './lib/antes.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const salida = JSON.stringify(proyectarAntes(read('content/antes.base.json'), read('public/data/narrative/camara.json')), null, 2) + '\n';
const path = resolve(root, 'public/data/antes/regiones.json');
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== salida) { console.error('ANTES: proyección desactualizada'); process.exitCode = 1; }
  else console.log('ANTES: proyección verificada');
} else { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, salida); console.log('ANTES: proyección actualizada'); }

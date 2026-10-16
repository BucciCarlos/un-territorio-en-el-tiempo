// Comprueba el validador REAL de 7A, sin alterar código, dependencias o pruebas del frontend.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo=resolve(root,'../..');
const require=createRequire(import.meta.url);
const dependencyRoot=process.env.TERRITORIO_7B2_TYPESCRIPT_ROOT || resolve(repo,'frontend');
const ts=require(require.resolve('typescript',{paths:[dependencyRoot]}));
const source=await readFile(resolve(repo,'frontend/src/domain/places.ts'),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ES2020}}).outputText;
const {validatePlaces,placeGlyphs}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const pkg=JSON.parse(await readFile(resolve(root,'propuesta-7a.json'),'utf8'));
const errors=validatePlaces(pkg);
if(errors.length) throw new Error(errors.join('\n'));
if(pkg.places.some(p=>p.sceneIds.length || p.hypotheses.some(h=>h.coordinates || h.verifiedBy || h.uncertaintyMeters!==undefined))) throw new Error('La proyección documental activó un punto, una escena o un verificador humano.');
if(placeGlyphs(pkg,'cualquier-escena').length) throw new Error('La preparación produce marcadores.');
console.log(`Contrato 7A real: ${pkg.places.length} lugares válidos, sin puntos ni escenas activas.`);

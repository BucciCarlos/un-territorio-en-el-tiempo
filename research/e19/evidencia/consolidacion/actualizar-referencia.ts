/** Solo mantenimiento de hashes/título del epílogo: reutiliza todos los planes V3B.
 * No consulta años, no resuelve escenas ni regenera cartografía. */
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {serializeV3Matrix} from '../v3/matriz';
import {buildInventory,loadReview} from '../../../../frontend/scripts/lib/publication.mjs';
const root=resolve(import.meta.dirname,'../../../..');
const matrix=JSON.parse(readFileSync(resolve(root,'research/e19/evidencia/barco-ajuste/matriz.json'),'utf8'));
const inventory=buildInventory(loadReview(resolve(root,'frontend/public/data')));
const epilogue=inventory.byId.get('epilogue:main')!;
const row=matrix.filas.find((r:{id:string})=>r.id==='epilogue:main');
row.titulo=epilogue.title;row.hashEditorial=epilogue.sha256;
for(const input of matrix.insumos) input.sha256=createHash('sha256').update(readFileSync(resolve(root,input.archivo))).digest('hex');
const out=serializeV3Matrix(matrix);
writeFileSync(new URL('./matriz.json',import.meta.url),out.json);
writeFileSync(new URL('./matriz.csv',import.meta.url),out.csv);
console.log('Referencia técnica actualizada: planes y geometrías V3B reutilizados; sin consultas temporales nuevas.');

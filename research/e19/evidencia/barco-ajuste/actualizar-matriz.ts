import {writeFileSync} from 'node:fs';
import {buildV3Matrix,serializeV3Matrix} from '../v3/matriz';
const output=serializeV3Matrix(buildV3Matrix({observaciones:[]}));
writeFileSync(new URL('./matriz.json',import.meta.url),output.json);
writeFileSync(new URL('./matriz.csv',import.meta.url),output.csv);
console.log('Matriz actualizada; capturas históricas V3 y V3B preservadas.');

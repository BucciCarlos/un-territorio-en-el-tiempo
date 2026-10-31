import{buildV3Matrix,serializeV3Matrix}from'../v3/matriz';
import{writeFileSync,readFileSync}from'node:fs';import{fileURLToPath}from'node:url';
const output=serializeV3Matrix(buildV3Matrix({observaciones:[]}));
for(const [ext,value]of Object.entries(output)){const p=fileURLToPath(new URL(`matriz.${ext}`,import.meta.url));if(process.argv.includes('--check')){if(readFileSync(p,'utf8')!==value)throw Error('Matriz V3B desactualizada')}else writeFileSync(p,value)}
console.log('Matriz V3B: 304 identidades; datos/código vigentes; no certifica capturas previas');

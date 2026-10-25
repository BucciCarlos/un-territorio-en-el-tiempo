/** Exporta solo para análisis externo; no escribe datos de aplicación ni aprobaciones. */
import{readFileSync,writeFileSync,mkdirSync,realpathSync}from'node:fs';
import{resolve,dirname,relative}from'node:path';import{fileURLToPath}from'node:url';import{createRequire}from'node:module';import{execFileSync}from'node:child_process';
const repo=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),frontend=resolve(repo,'frontend');
const at=process.argv.indexOf('--out');if(at<0||!process.argv[at+1])throw Error('Falta --out externo');
const requested=resolve(process.argv[at+1]);if(!relative(repo,requested).startsWith('../'))throw Error('Salida debe ser externa');
mkdirSync(requested,{recursive:true});const out=realpathSync(requested);if(!relative(repo,out).startsWith('../'))throw Error('Salida real debe ser externa');
const{buildSync}=createRequire(resolve(frontend,'package.json'))('esbuild');
const code=buildSync({stdin:{contents:"export * from './src/story/outline.ts';export * from './src/map/provinces.ts';export * from './src/map/projection.ts';",resolveDir:frontend,loader:'ts'},bundle:true,write:false,format:'esm',platform:'node'}).outputFiles[0].text;
const{outerRings,provincialLines,makeProjection}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const census=y=>JSON.parse(readFileSync(resolve(frontend,`public/data/geo/censos/${y}.geojson`),'utf8')).features;
const f=census(2010),projection=makeProjection(1440,900,24);let error=0;
for(const feat of f.filter(f=>['10','18','22','34','38','54','66','86','90'].includes(f.properties.prov_cod))){
 const rings=feat.geometry.type==='Polygon'?feat.geometry.coordinates:feat.geometry.coordinates.flat();
 for(const ring of rings)for(const p of ring){const q=projection.invert(projection(p));error=Math.max(error,Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]));}
}
writeFileSync(resolve(out,'derivados.json'),JSON.stringify({outline1869:outerRings(census(1869)),outline2010:outerRings(f),fullLines2010:provincialLines(f),projectionRoundTripMaxDegrees:error}));
// Baseline explícito y reproducible: último commit antes de esta intervención.
writeFileSync(resolve(out,'limites-antes.json'),execFileSync('git',['show','2ae40f92502540cc72784c60c704143660b67b55:frontend/public/data/geo/referencia/limites-provinciales-actuales.json'],{cwd:repo}));
console.log('Exportación externa; error de ida y vuelta de proyección:',error);

#!/usr/bin/env node
/** Compilación técnica con staging vacío: no concede aprobaciones ni genera una entrega publicable. */
import { build, preview, loadEnv } from 'vite';
import { mkdtempSync, mkdirSync, readdirSync, statSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const temp=mkdtempSync(join(tmpdir(),'territorial-public-isolation-'));
const original=Object.fromEntries(['PUBLIC_STAGING','PUBLIC_OUT','TERRITORIAL_PREVIEW_FILE'].map(k=>[k,process.env[k]]));
let server;
try{
 const file=process.env.TERRITORIAL_PREVIEW_FILE??loadEnv('development',root,'TERRITORIAL_PREVIEW_FILE').TERRITORIAL_PREVIEW_FILE;
 if(!file)throw new Error('Configurar un archivo externo de investigación antes de verificar el aislamiento.');
 mkdirSync(join(temp,'staging'));process.env.PUBLIC_STAGING=join(temp,'staging');process.env.PUBLIC_OUT=join(temp,'out');process.env.TERRITORIAL_PREVIEW_FILE=file;
 await build({root,configFile:join(root,'vite.config.ts'),mode:'public',logLevel:'silent'});
 const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):[p];});
 const files=walk(join(temp,'out'));const body=files.map(p=>readFileSync(p,'utf8')).join('\n');
 const forbidden=['/__territorial-preview','fechaTerritorial',file,'ign-local-18','ign-local-15','ign-local-11','ign-jurisdicciones-11','ign-referencia-11','1852 · dos organizaciones nominales','1782 · referencia IGN parcial','1820–1825 · referencia IGN parcial'];
 const leaks=forbidden.filter(s=>body.includes(s));
 server=await preview({root,configFile:join(root,'vite.config.ts'),mode:'public',logLevel:'silent',preview:{host:'127.0.0.1',port:0,strictPort:true}});
 const port=server.httpServer.address().port, requests=[];
 for(const route of ['/__territorial-preview','/@fs'+file]){
  const response=await fetch(`http://127.0.0.1:${port}${route}`);const text=await response.text();
  requests.push({route,status:response.status,type:response.headers.get('content-type'),exposesGeometry:text.includes('FeatureCollection')||['ign-local-18','ign-local-15','ign-local-11'].some(id=>text.includes(id))});
 }
 const result={emptyStaging:true,files:files.map(p=>p.replace(join(temp,'out'),'')),leaks,requests};
 console.log(JSON.stringify(result,null,2));if(leaks.length||requests.some(r=>r.exposesGeometry))process.exitCode=1;
}finally{
 if(server)await new Promise(r=>server.httpServer.close(r));
 rmSync(temp,{recursive:true,force:true});
 for(const[k,v]of Object.entries(original)){if(v===undefined)delete process.env[k];else process.env[k]=v;}
}

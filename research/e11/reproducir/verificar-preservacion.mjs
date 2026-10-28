import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const task='/home/bucci/Proyectos/atlas-ensayo-e11-20261028';
const repo='/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05';
const mod=await import(repo+'/frontend/scripts/lib/publication.mjs');
const inv=root=>mod.buildInventory(mod.loadReview(root+'/frontend/public/data')).units;
const actual=inv(repo),baseline=inv(task+'/baseline'),candidate=inv(task+'/candidato');
const compare=(a,b)=>a.filter(u=>b.find(v=>v.id===u.id)?.sha256!==u.sha256).map(u=>({id:u.id,before:u.sha256,after:b.find(v=>v.id===u.id)?.sha256,deps:b.find(v=>v.id===u.id)?.deps}));
const initial=JSON.parse(fs.readFileSync(task+'/evidencia/estado-inicial.json'));
const changed=[],missing=[];
for(const [rel,sha] of Object.entries(initial.files)) {const p=path.join(repo,rel);if(!fs.existsSync(p)){missing.push(rel);continue;}const now=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');if(now!==sha)changed.push({path:rel,before:sha,after:now});}
const out={checkedFiles:Object.keys(initial.files).length,changed,missing,actualUnits:actual.length,actualVsBaseline:compare(baseline,actual),experimentalChanges:compare(baseline,candidate),units:actual.map(u=>({id:u.id,sha256:u.sha256,kind:u.kind,deps:u.deps}))};
fs.writeFileSync(task+'/evidencia/preservacion-y-hashes.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({...out,units:undefined}));
if(changed.length||missing.length||out.actualVsBaseline.length)process.exitCode=1;

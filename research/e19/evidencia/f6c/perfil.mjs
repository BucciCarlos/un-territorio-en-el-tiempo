import {puppeteer,abrir,hashDe,entradaDe,SCEN,heap,metricas} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});
const results=[];
try {for (const ver of ['e18','previo']) for (const sc of SCEN.filter(s=>['atribucion','traslados'].includes(s.id))) {
const base=ver==='e18'?'http://127.0.0.1:4361/':'http://127.0.0.1:4381/'; const {ctx,page,cdp}=await abrir(browser,base,hashDe(sc.a));
await heap(cdp);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:100});await cdp.send('Profiler.start');
for(let i=0;i<40;i++){let d=i%2?sc.a:sc.b;await page.evaluate((h,e)=>window.__medir(h,e,'id',120),hashDe(d),entradaDe(d));}
const {profile}=await cdp.send('Profiler.stop');writeFileSync(`/tmp/e19-f6c/${ver}-${sc.id}.cpuprofile`,JSON.stringify(profile));
const counts=new Map();for(const id of profile.samples??[]) counts.set(id,(counts.get(id)??0)+1);
const top=profile.nodes.map(n=>({...n.callFrame,samples:counts.get(n.id)??0})).sort((a,b)=>b.samples-a.samples).slice(0,35);
const dom=await page.evaluate(()=>({nodes:document.querySelectorAll('*').length,attrs:[...document.querySelectorAll('[data-group]')].map(e=>e.dataset.group),svg:document.querySelector('svg')?.outerHTML.length}));
results.push({ver,scenario:sc.id,top,dom,heap:await heap(cdp)});await ctx.close();}
}finally{writeFileSync('/tmp/e19-f6c/perfiles.json',JSON.stringify(results,null,2));await browser.close();}

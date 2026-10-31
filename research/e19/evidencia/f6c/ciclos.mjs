/** Diagnóstico retenido: ciclos repetidos con GC, sin profiler; separado del benchmark principal. */
import {puppeteer,abrir,hashDe,entradaDe,heap,SCEN,VERS} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});const rows=[];
try{for(const [ver,base] of Object.entries(VERS))for(const sc of SCEN.filter(s=>['atribucion','traslados'].includes(s.id))){const {ctx,page,cdp,done,errs}=await abrir(browser,base,hashDe(sc.a));const hs=[await heap(cdp)];const nodes=[];
for(let block=0;block<5;block++){for(let i=0;i<24;i++){const d=i%2?sc.a:sc.b;const v=await page.evaluate((h,e)=>window.__medir(h,e,'id',120),hashDe(d),entradaDe(d));if(v.timeout)throw Error('Timeout');}hs.push(await heap(cdp));nodes.push(await page.evaluate(()=>document.querySelectorAll('*').length));}
rows.push({ver,scenario:sc.id,transitions:120,heaps:hs,nodes,requests:done.map(d=>d.url),errors:errs});await ctx.close();console.log(ver,sc.id,hs.map(x=>Math.round(x/1024)));}
}finally{writeFileSync(process.argv[2],JSON.stringify({fecha:new Date().toISOString(),rows},null,2));await browser.close();}

/** Control causal de carga: mismo s14 antes/después de cargar el censo1869. NO sustituye el benchmark frío. */
import {puppeteer,abrir,heap,VERS} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});const rows=[];
try{for(let rep=0;rep<5;rep++)for(const [ver,base] of (rep%2?Object.entries(VERS).reverse():Object.entries(VERS))){const {ctx,page,cdp,done,errs}=await abrir(browser,base,'#h=s14');const h0=await heap(cdp),n0=done.length;
await page.evaluate(()=>window.__medir('#p=corte-1869','census:corte-1869','id',120));const hc=await heap(cdp);
await page.evaluate(()=>window.__medir('#h=s14','scene:s14','id',120));const h1=await heap(cdp);
rows.push({rep,ver,heapDirecto:h0,heapCenso:hc,heapRetorno:h1,requestsBefore:done.slice(0,n0).map(d=>d.url),requestsNew:done.slice(n0).map(d=>d.url),errors:errs});await ctx.close();}}
finally{writeFileSync(process.argv[2],JSON.stringify({nota:'diagnóstico de carga; no se usa para aprobar el presupuesto original',rows},null,2));await browser.close();}

/** Diagnóstico separado: un solo evaluate para todos los cambios; controla overhead de automatización e historial. No sustituye medición principal. */
import {puppeteer,abrir,heap,metricas,INSTR} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});const rows=[];
try{for(const [ver,base] of [['e18','http://127.0.0.1:4361/'],['optimizado','http://127.0.0.1:4385/']])for(const modo of ['append','replace']){
 const {ctx,page,cdp,errs}=await abrir(browser,base,'#h=s14');
 if(modo==='replace')await page.evaluate(INSTR.replace('else location.hash = hash;',"else { history.replaceState(null, '', hash); window.dispatchEvent(new PopStateEvent('popstate')); window.dispatchEvent(new HashChangeEvent('hashchange')); }"));
 await page.exposeFunction('__collectHeapF6C',async()=>{const h=await heap(cdp),m=await metricas(cdp);return{heap:h,nodes:m.Nodes,documents:m.Documents,listeners:m.JSEventListeners};});
 const samples=await page.evaluate(async()=>{
  const cambiar=async i=>{const id=i%2?'s14':'s15';const r=await window.__medir('#h='+id,'scene:'+id,'id',120);if(r.timeout)throw Error('timeout');};
  for(let i=0;i<48;i++)await cambiar(i);
  const out=[];
  for(let block=0;block<=6;block++){
   if(block)for(let i=0;i<24;i++)await cambiar(i);
   out.push({cambiosTrasCalentamiento:block*24,...await window.__collectHeapF6C(),historyLength:history.length,elementos:document.querySelectorAll('*').length,grupos:[...document.querySelectorAll('[data-group]')].map(e=>e.getAttribute('data-group')).sort()});
  }return out;
 });
 rows.push({ver,modo,warmup:48,transicionesMedidas:144,samples,errors:errs});console.log(ver,modo,samples.map(s=>Math.round(s.heap/1024)));await ctx.close();
}}finally{writeFileSync(process.argv[2],JSON.stringify({nota:'control de automatización (un evaluate) y acumulación de historial; no reemplaza cifras p95 originales',fecha:new Date().toISOString(),rows},null,2));await browser.close();}

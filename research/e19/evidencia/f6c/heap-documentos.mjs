/** Snapshots diagnósticos privados en /tmp; solo sus resúmenes/hashes se incorporan a evidencias. */
import {puppeteer,abrir,heap,hashDe,entradaDe} from './instrumento.mjs';
import {createWriteStream,writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});const rows=[];
try{for(const [ver,base]of[['e18','http://127.0.0.1:4361/'],['optimizado','http://127.0.0.1:4385/']]){
 const {ctx,page,cdp,done,errs}=await abrir(browser,base,'#h=s14');for(let i=0;i<12;i++){const id=i%2?'s14':'s15';await page.evaluate((h,e)=>window.__medir(h,e,'id',120),hashDe(id),entradaDe(id));}
 const h=await heap(cdp);const filename=`/tmp/e19-f6c/${ver}-final.heapsnapshot`,stream=createWriteStream(filename);cdp.on('HeapProfiler.addHeapSnapshotChunk',({chunk})=>stream.write(chunk));await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});await new Promise(r=>stream.end(r));rows.push({ver,heap:h,snapshot:filename,requests:done.map(x=>x.url),errors:errs});await ctx.close();console.log(ver,'snapshot');
}}finally{writeFileSync('/tmp/e19-f6c/heap-documentos.json',JSON.stringify(rows,null,2));await browser.close();}

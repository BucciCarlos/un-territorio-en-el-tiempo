/** Navegador real F6B: navegación, capas actuales y paquete público sintético sin aprobaciones reales. */
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
const require=createRequire('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/package.json');
const puppeteer=require('puppeteer-core');
const out=process.argv[2];mkdirSync(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const results=[];const pause=()=>new Promise(r=>setTimeout(r,500));
try{for(const [name,width,height]of[['desk',1366,850],['mob360',360,640],['mob390',390,844]]){
 const page=await browser.newPage();await page.setViewport({width,height,deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const errors=[],requests=[],httpFailures=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)httpFailures.push({status:r.status(),url:r.url()});});page.on('request',r=>requests.push(r.url()));
 const snap=()=>page.evaluate(()=>{const s=document.querySelector('[data-testid="story"]');return{consulta:s?.dataset.consulta,id:s?.dataset.temporalId,limites:document.querySelector('[data-testid="toggle-limites"]')?.getAttribute('aria-checked'),esquema:document.querySelector('[data-testid="esquema-direccion"]')?.textContent,insignia:document.querySelector('[data-testid="settlement-tucuman"]')?.getAttribute('data-insignia'),icono:document.querySelector('[data-testid="settlement-buenos-aires"]')?.getAttribute('data-icon'),ciudadTucuman:!!document.querySelector('[data-asentamiento="san-miguel-de-tucuman"]'),hist:document.querySelectorAll('[data-testid^="hcity-"]').length};});
 await page.goto('http://127.0.0.1:4381/#h=s05',{waitUntil:'networkidle0'});await pause();const direct=await snap();
 await page.keyboard.press('ArrowRight');await pause();const next=await snap();await page.keyboard.press('ArrowLeft');await pause();const back=await snap();
 if(direct.id!==back.id||direct.consulta!==back.consulta||direct.id===next.id)throw Error('Navegación temporal inconsistente');
 await page.click('[data-testid="toggle-limites"]');await pause();const on=await snap();await page.screenshot({path:`${out}/limites-on-${name}.jpg`,quality:75});
 await page.click('[data-testid="toggle-limites"]');await pause();const off=await snap();
 if(on.limites!=='true'||off.limites!=='false'||on.consulta!==off.consulta){ console.log({name,on,off});await page.screenshot({path:`${out}/fallo-limites-${name}.jpg`});throw Error('Interruptor afecta fecha'); }
 await page.goto('http://127.0.0.1:4381/#p=corte-1869',{waitUntil:'networkidle0'});await pause();const census=await snap();await page.screenshot({path:`${out}/censo-${name}.jpg`,quality:75});
 await page.goto('http://127.0.0.1:4381/#h=malvinas-07',{waitUntil:'networkidle0'});await pause();
 await page.click('.sx-thread button');await page.waitForFunction(()=>document.querySelector('[data-testid="story"]').dataset.temporalId==='scene:malvinas-01');
 const pasoInicial=await snap();await page.screenshot({path:`${out}/pasos-${name}.jpg`,quality:75});
 const publicRows=[];const requestStart=requests.length;
 for(const [id,hash]of[['solis','#h=qc-solis'],['mayo','#h=s06&e=6D%3Ah04-mayo'],['batalla','#h=s07&e=6D%3Ah08-tucuman']]){
  await page.goto('http://127.0.0.1:4382/'+hash,{waitUntil:'networkidle0'});await pause();const state=await snap();
  if(id==='solis'&&!state.esquema)throw Error('FC público ausente');if(id==='mayo'&&state.icono!=='politico')throw Error('IN público ausente');if(id==='batalla'&&state.insignia!=='desplazada')throw Error('BT público sin ciudad');
  publicRows.push({id,hash,...state});await page.screenshot({path:`${out}/public-${id}-${name}.jpg`,quality:75});
 }
 const publicRequests=requests.slice(requestStart);const leaks=publicRequests.filter(u=>/__territorial-preview|areas-originarias|localizaciones-indigenas\.base|research\//.test(u));
 if(leaks.length||errors.length||httpFailures.length)throw Error(JSON.stringify({leaks,errors,httpFailures}));
 results.push({name,width,height,direct,next,back,on,off,census,pasoInicial,publicRows,publicRequests,leaks,errors,httpFailures});await page.close();console.log(name,'ok');
}}finally{await browser.close();writeFileSync(`${out}/navegacion-publica.json`,JSON.stringify(results,null,2));}

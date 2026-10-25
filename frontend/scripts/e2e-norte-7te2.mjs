/** Cotejo local por capas; nunca guarda imágenes del piloto en el repositorio ni arranca servidores. */
import puppeteer from 'puppeteer-core';
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs';import {resolve,relative}from'node:path';
const out=resolve(process.env.SHOTS_DIR??'/tmp/territorio-7te2/visual'),phase=process.env.PHASE??'antes';mkdirSync(out,{recursive:true});
if(!relative(realpathSync(resolve('..')),realpathSync(out)).startsWith('../'))throw Error('Salida debe ser externa');
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[],checks=[],errors=[];const ok=(name,pass)=>{checks.push({name,pass:!!pass});console.log((pass?'PASS ':'FAIL ')+name);};
try{
 const p=await browser.newPage();p.on('pageerror',e=>errors.push(String(e)));await p.setViewport({width:1440,height:900});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 for(const[date,scene]of[['1782','qc-intendencias'],['1820','s10'],['1852','s11&e=h28-dos-organizaciones'],['1884','s14'],['1989','malvinas-08'],['2026','s20']]){
  await p.goto(`http://127.0.0.1:5199/?fechaTerritorial=${date}#h=${scene}`,{waitUntil:'networkidle0'});await p.waitForSelector('[data-testid=story-world]');
  await p.$eval('[data-testid=cam-overview]',e=>e.click());await new Promise(r=>setTimeout(r,250));
  const inspect=()=>p.evaluate(()=>({url:location.href,territory:[...document.querySelectorAll('[data-testid=territorial-layer] path')].map(p=>({id:p.getAttribute('data-source-id'),layer:p.closest('[data-layer-id]').getAttribute('data-layer-id')})),labels:document.querySelector('[data-testid=territorial-labels]')?.textContent??'',legend:document.querySelector('[data-testid=territorial-legend]')?.textContent??'',reference:!!document.querySelector('[data-testid=story-provinces]'),referenceChars:document.querySelector('[data-testid=story-provinces]')?.getAttribute('d')?.length,mesh:[...document.querySelectorAll('.shape--census')].some(p=>getComputedStyle(p).stroke!=='none')}));
  const historical=await inspect();await p.$eval('[data-testid=toggle-limites]',e=>e.click());await new Promise(r=>setTimeout(r,250));const modern=await inspect();
  if(['1852','1989','2026'].includes(date))await p.screenshot({path:resolve(out,`${phase}-${date}-actual.png`)});
  results.push({date,historical,modern});console.log(date,historical.territory.length,modern.territory.length,modern.referenceChars);
  if(phase==='despues'){
   ok(date+': referencia actual opcional y sin malla',modern.reference&&!modern.mesh);
   ok(date+': documentación histórica conservada',historical.territory.length===0||modern.legend.includes('NO APROBADA'));
   if(['1820','1884','1989','2026'].includes(date))ok(date+': referencia anterior no mezclada con provincias actuales',modern.territory.length===0&&modern.legend.includes('no se superpone'));
   if(date==='1989')ok('1989: rótulos anteriores fechados al ver solo historia',historical.labels.includes('1852'));
  }
 }
 if(phase==='despues'){
  await p.goto('http://127.0.0.1:5199/#h=malvinas-09&e=p1989',{waitUntil:'networkidle0'});
  ok('acontecimiento real 1989, sin inspector',await p.evaluate(()=>document.querySelector('[data-testid=territorial-legend]')?.textContent.includes('Fecha del relato: 1989-10-19')&&!location.search));
  await p.$eval('[data-testid=toggle-limites]',e=>e.click());await new Promise(r=>setTimeout(r,250));
  await p.screenshot({path:resolve(out,'despues-1989-real.png')});
 }
 await p.setViewport({width:390,height:844});await p.goto('http://127.0.0.1:5199/?fechaTerritorial=1989#h=malvinas-08',{waitUntil:'networkidle0'});await p.$eval('[data-testid=toggle-limites]',e=>e.click());await new Promise(r=>setTimeout(r,250));await p.screenshot({path:resolve(out,`${phase}-movil.png`)});
 if(phase==='despues')ok('móvil: sin desborde y con referencia',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&!!document.querySelector('[data-testid=story-provinces]')));
 ok('sin errores JS',errors.length===0);writeFileSync(resolve(out,`${phase}.json`),JSON.stringify({phase,results,checks,errors},null,2));if(checks.some(c=>!c.pass))process.exitCode=1;
}finally{await browser.close()}

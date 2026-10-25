/** Comparación local; capturas con IGN fuera del repositorio. No inicia servidores. */
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { resolve,relative } from 'node:path';
const out=resolve(process.env.SHOTS_DIR??'/tmp/territorio-7te'), phase=process.env.PHASE??'antes';
mkdirSync(out,{recursive:true});if(!relative(realpathSync(resolve('..')),realpathSync(out)).startsWith('../'))throw Error('Usar salida externa');
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[],errors=[],checks=[];
const ok=(name,pass)=>{checks.push({name,pass:!!pass});console.log((pass?'PASS ':'FAIL ')+name);};
const cases=[['1617','#h=qc-gobernaciones'],['1782','#h=qc-intendencias'],['1820','#h=s10'],['1852','?fechaTerritorial=1852#h=s11&e=h28-dos-organizaciones'],['1867','#h=s13'],['1884','?fechaTerritorial=1884#h=s14'],['censo','#p=corte-1914'],['actual','#h=s20']];
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));
 await page.setViewport({width:1440,height:900});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 for(const [name,link]of cases){
  await page.goto('http://127.0.0.1:5199/'+link,{waitUntil:'networkidle0'});await page.waitForSelector('[data-testid=story-world]');
  await page.$eval('[data-testid=cam-overview]',el=>el.click());await new Promise(r=>setTimeout(r,400));
  const state=await page.evaluate(()=>({url:location.href,scene:document.querySelector('[data-testid=story]')?.getAttribute('data-scene'),svgElements:document.querySelectorAll('.sx-map__svg *').length,
   paths:[...document.querySelectorAll('.sx-map__svg path')].map(p=>({layer:p.closest('[data-testid]')?.getAttribute('data-testid'),id:p.getAttribute('data-source-id'),kind:p.getAttribute('data-base')??p.getAttribute('data-ref'),chars:(p.getAttribute('d')??'').length,moves:(p.getAttribute('d')?.match(/M/g)??[]).length,stroke:getComputedStyle(p).stroke,fill:getComputedStyle(p).fill,opacity:getComputedStyle(p).strokeOpacity})).filter(p=>p.chars>1000),
   territory:[...document.querySelectorAll('[data-testid=territorial-layer] path')].map(p=>p.getAttribute('data-source-id')),
   notice:document.querySelector('[data-testid=territorial-legend]')?.textContent??'',hatch:document.querySelectorAll('[data-ref=hatch]').length,
   meshVisible:[...document.querySelectorAll('.shape--census')].filter(p=>getComputedStyle(p).stroke!=='none'||!['transparent','rgba(0, 0, 0, 0)'].includes(getComputedStyle(p).fill)).length,
   baseFill:getComputedStyle(document.querySelector('[data-base=tierra]')).fill,referenceFill:getComputedStyle(document.querySelector('[data-ref=land]')).fill,
   tone:document.querySelector('[data-testid=story-reference]')?.getAttribute('data-tone'),
  }));
  if(['1617','1782','1867'].includes(name))await page.screenshot({path:resolve(out,`${phase}-${name}.png`)});
  let perf;
  if(['1617','1782','1867'].includes(name)){
   perf=await page.evaluate(async()=>{
    const svg=document.querySelector('.sx-map__svg');const times=[];let prev=performance.now();
    svg.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:1100,clientY:400,buttons:1,view:window}));
    for(let i=0;i<60;i++){
     window.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:1100+Math.sin(i/8)*70,clientY:400+Math.cos(i/8)*30,buttons:1,view:window}));
     await new Promise(requestAnimationFrame);const now=performance.now();times.push(now-prev);prev=now;
    }
    window.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,view:window}));
    const sorted=times.slice(5).sort((a,b)=>a-b);return{frames:55,medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted[Math.floor(sorted.length*.95)],over33ms:sorted.filter(t=>t>33.4).length,totalMs:times.reduce((a,b)=>a+b,0)};
   });
  }
  if(phase!=='antes'){ok(name+': sin trama/halo ni relleno nacional',state.hatch===0&&state.referenceFill==='none');ok(name+': sin malla estadística visible',state.meshVisible===0);if(state.territory.length)ok(name+': reserva y fecha cartográfica',state.notice.includes('NO APROBADA')&&state.notice.includes('vigencia no acreditada'));}
  results.push({name,state,perf});console.log(name,JSON.stringify({ids:state.territory,svg:state.svgElements,largest:state.paths.sort((a,b)=>b.chars-a.chars).slice(0,3).map(p=>[p.layer,p.id,p.chars,p.moves]),perf}));
 }
 if(phase!=='antes'){
  ok('misma base física en las ocho fechas',new Set(results.map(r=>r.state.baseFill)).size===1);
  await page.goto('http://127.0.0.1:5199/#h=qc-intendencias',{waitUntil:'networkidle0'});
  await page.$eval('[data-testid=toggle-limites]',el=>el.click());await new Promise(r=>setTimeout(r,150));
  ok('referencia actual opcional sin relleno',await page.evaluate(()=>document.querySelector('[data-testid=story-provinces]')&&getComputedStyle(document.querySelector('[data-ref=land]')).fill==='none'));
  await page.$eval('[data-testid=toggle-limites]',el=>el.click());
  const beforeZoom=await page.$eval('[data-testid=story-world]',el=>el.getAttribute('transform'));
  await page.mouse.move(1120,430);await page.mouse.wheel({deltaY:-160});await new Promise(r=>setTimeout(r,400));
  ok('zoom real conserva cinco jurisdicciones',await page.evaluate(old=>document.querySelector('[data-testid=story-world]').getAttribute('transform')!==old&&document.querySelectorAll('[data-testid=territorial-layer] path').length===5,beforeZoom));
  const url=page.url();await page.$eval('[data-testid=champions-toggle]',el=>el.click());await new Promise(r=>setTimeout(r,300));
  ok('Campeones: tres estrellas, panel y modo autónomo intactos',await page.evaluate(()=>document.querySelectorAll('[data-testid^=star-]').length===3&&document.querySelector('[data-testid=champions-panel]')&&!document.querySelector('[data-testid=territorial-layer]')&&document.querySelector('[data-testid=story-reference]').getAttribute('data-emphasis')==='theme')&&page.url()===url);
  await page.$eval('[data-testid=champions-toggle]',el=>el.click());await new Promise(r=>setTimeout(r,300));ok('salir de Campeones restituye la cartografía',await page.$$eval('[data-testid=territorial-layer] path',p=>p.length===5));
  await page.goto('http://127.0.0.1:5199/#h=qc-gobernaciones',{waitUntil:'networkidle0'});
  await page.$eval('[data-testid=rail-qc-intendencias]',el=>el.click());await new Promise(r=>setTimeout(r,300));await page.goBack();await new Promise(r=>setTimeout(r,300));
  ok('Atrás vuelve a 1617 sin geometría futura',await page.evaluate(()=>location.hash==='#h=qc-gobernaciones'&&!document.querySelector('[data-testid=territorial-layer]')));
  await page.goto('http://127.0.0.1:5199/#h=s01',{waitUntil:'networkidle0'});ok('Antes: controles y sombras conservados',await page.evaluate(()=>!!document.querySelector('[data-testid=sites-toggle]')&&!!document.querySelector('[data-testid=story-indigenous]')));
  await page.goto('http://127.0.0.1:5199/#h=malvinas-01',{waitUntil:'networkidle0'});ok('Malvinas: acceso e hilo conservados',await page.evaluate(()=>document.querySelector('[data-testid=story]').getAttribute('data-scene')==='malvinas-01'));
 }
 await page.setViewport({width:390,height:844});await page.goto('http://127.0.0.1:5199/#h=qc-intendencias',{waitUntil:'networkidle0'});await page.screenshot({path:resolve(out,`${phase}-movil.png`)});
 results.push({name:'movil',state:await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,territory:document.querySelectorAll('[data-testid=territorial-layer] path').length,notice:document.querySelector('[data-testid=territorial-legend]')?.textContent}))});
 if(phase!=='antes'){ok('móvil: sin desborde y con jurisdicciones',!results.at(-1).state.overflow&&results.at(-1).state.territory===5);ok('sin errores JavaScript',errors.length===0);if(checks.some(c=>!c.pass))process.exitCode=1;}
 writeFileSync(resolve(out,`${phase}.json`),JSON.stringify({phase,checks,atUTC:new Date().toISOString(),viewport:[1440,900],results,errors},null,2));
}finally{await browser.close()}

/** E19-V3: Chrome real sobre builds aislados. No prepara ni modifica la aplicación.
 * V3_BASE / V3_BEFORE opcionales; --piloto limita a controles; --public prueba paquete sintético.
 * Las capturas automáticas NO implican inspección humana. visual.json lo registra por separado. */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE=dirname(fileURLToPath(import.meta.url)), ROOT=resolve(HERE,'../../../..');
const require=createRequire(resolve(ROOT,'frontend/package.json')), puppeteer=require('puppeteer-core');
const story=JSON.parse(readFileSync(resolve(ROOT,'frontend/public/data/narrative/story.json'))), events=JSON.parse(readFileSync(resolve(ROOT,'frontend/public/data/narrative/eventos.json')));
const BASE=process.env.V3_BASE??'http://127.0.0.1:4407/', BEFORE=process.env.V3_BEFORE??'http://127.0.0.1:4396/';
const OUT=process.env.V3_OUTPUT??HERE; mkdirSync(resolve(OUT,'capturas'),{recursive:true});
const controls=[['1516','#h=qc-solis'],['1527','#h=s02'],['1553','#h=qc-santiago'],['1573','#h=qc-cordoba'],['1617','#h=qc-gobernaciones&fecha=1617'],['1651','#h=qc-santa-fe-traslado&fecha=1651'],['1776','#h=s05'],['1783','#h=qc-reforma-intendencias'],['1812','#h=s07&e=6D%3Ah08-tucuman'],['1817','#h=s08&e=6D%3Ah19-andes'],['1820','#h=qc-autonomias'],['1834','#h=qc-jujuy'],['1859','#h=s12&e=5D%3Apacto-flores-1859'],['1869','#p=corte-1869'],['1874','#h=s14&fecha=1874'],['1880','#h=s14&fecha=1880'],['1884','#h=s14'],['1947','#p=corte-1947'],['1960','#p=corte-1960'],['1982','#h=malvinas-07&fecha=1982'],['1990','#h=s17'],['2026','#h=malvinas-10&fecha=2026'],['1982-combate','#h=malvinas-07&e=6E%3Ag0528'],['1685','#h=qc-ibatin-traslado'],['red','#h=qc-red-norte']];
const inspect=()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
 const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&getComputedStyle(e).visibility!=='hidden'};
 const processes=[...document.querySelectorAll('[data-testid="narrative-process"]')].map(e=>({eventId:e.dataset.evento,eventIds:(e.dataset.eventos??e.dataset.evento).split(' '),anchor:e.dataset.ancla,family:e.dataset.familia,regional:e.dataset.regional,visible:visible(e),rect:rect(e),anchorTransform:e.querySelector('[data-testid="process-anchor"]')?.getAttribute('transform'),anchorXY:(()=>{const m=e.querySelector('[data-testid="process-anchor"]')?.transform.baseVal.consolidate()?.matrix;return m?[m.e,m.f]:null})(),direction:!!e.querySelector('[data-testid="illustrative-direction"]')}));
 const covered=[];for(const e of document.querySelectorAll('[data-testid="story-controls"] button,[data-testid="story-controls"] a,[data-testid="hud"] button,.sx-top button')){if(!visible(e))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||x>innerWidth||y<0||y>innerHeight)continue;let clipped=false;for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),b=p.getBoundingClientRect();if(/auto|scroll|hidden/.test(s.overflowY)&&(y<b.top||y>b.bottom))clipped=true;}if(clipped)continue;const t=document.elementFromPoint(x,y);if(t&&!e.contains(t)&&!t.contains(e))covered.push(e.dataset.testid??e.textContent.trim().slice(0,45));}
 const overlap=(a,b)=>{const x=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)),y=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));return x*y;};
 const texts=[...document.querySelectorAll('[data-testid="story-svg"] text')].filter(visible);const collisions=[];
 for(const a of texts.filter(t=>t.classList.contains('sx-process__label')))for(const b of texts){if(a===b||a.contains(b)||b.contains(a))continue;const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();if(overlap(ar,br)>Math.min(ar.width*ar.height,br.width*br.height)*.2)collisions.push([a.textContent,b.textContent]);}
 const s=document.querySelector('[data-testid="story"]'),m=document.querySelector('[data-testid="story-map"]');
 return {scene:s?.dataset.scene,consulta:s?.dataset.consulta,selection:s?.dataset.temporalId,plan:m?.dataset.processPlan??null,world:document.querySelector('[data-testid="story-world"]')?.getAttribute('transform'),worldMatrix:(()=>{const m=document.querySelector('[data-testid="story-world"]')?.transform.baseVal.consolidate()?.matrix;return m?[m.a,m.b,m.c,m.d,m.e,m.f]:null})(),zoom:m?.dataset.zoom,processes,links:[...document.querySelectorAll('[data-testid^="hlink-"]')].map(n=>n.dataset.testid),cities:document.querySelectorAll('[data-testid^="hcity-"]').length,seats:document.querySelectorAll('[data-testid^="horg-"]').length,groups:document.querySelectorAll('[data-testid="attribution-layer"] [data-group]').length,places:document.querySelectorAll('.sx-place').length,scheme:!!document.querySelector('[data-testid="esquema-direccion"]'),nongeographic:!!document.querySelector('[data-testid="nongeographic-expedition"]'),covered,collisions,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1};
};
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const observations=[],errors=[],navigation=[],zooms=[];
try{
 for(const [width,height] of [[1366,768],[1440,900]]){
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await page.setViewport({width,height,deviceScaleFactor:1});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const items=controls.map(([name,hash])=>({name,hash,id:hash.startsWith('#p=')?'census:'+hash.slice(3):hash.includes('&e=')?'event:'+decodeURIComponent(hash.split('&e=')[1]):'scene:'+hash.slice(3).split('&')[0],type:'control'}));
  if(!process.argv.includes('--piloto')){
   for(const id of story.sequence)items.push({name:'escena-'+id,hash:'#h='+id,id:'scene:'+id,type:'escena'});
   if(width===1366)for(const [key] of Object.entries(events.events)){
    const scene=Object.keys(events.sceneEvents).filter(s=>events.sceneEvents[s].includes(key)).sort((a,b)=>Number(a==='s13')-Number(b==='s13'))[0];if(scene)items.push({name:'evento-'+key.replaceAll(/[^a-zA-Z0-9-]/g,'_'),hash:'#h='+scene+'&e='+encodeURIComponent(key),id:'event:'+key,type:'evento'});
   }
  }
  for(const item of items){
   const response=await page.goto(BASE+item.hash,{waitUntil:'networkidle0'});if(response&&!response.ok())throw new Error(`Compilación no disponible: ${response.status()} ${BASE}`);await page.waitForSelector('[data-testid="story-svg"]');await page.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,60));
   const state=await page.evaluate(inspect),rel=`capturas/${item.name}-${width}.jpg`;await page.screenshot({path:resolve(OUT,rel),type:'jpeg',quality:84});
   observations.push({id:item.id,hash:item.hash,tipo:item.type,viewport:{width,height},captura:ROOT===resolve(OUT,'../../../..')?'research/e19/evidencia/v3/'+rel:resolve(OUT,rel),inspeccionada:false,objetosDibujados:state.processes.filter(p=>p.visible).flatMap(p=>(p.eventIds??[p.eventId]).map(id=>id+':'+p.anchor)),estado:state});
  }
  // Cada zoom usa la cámara real; no se inyectan transformaciones ni coordenadas de pruebas.
  for(const hash of ['#h=qc-solis','#h=qc-santa-fe-traslado','#h=s07&e=6D%3Ah08-tucuman']){
   await page.goto(BASE+hash,{waitUntil:'networkidle0'});const before=await page.evaluate(inspect);
   await page.click('button[aria-label="Acercar"]');await new Promise(r=>setTimeout(r,500));
   const after=await page.evaluate(inspect);const changed=before.zoom!==after.zoom;if(!changed)throw new Error('El ensayo no produjo zoom real: '+hash);const m0=before.worldMatrix,m1=after.worldMatrix;const anchored=after.processes.every(p=>{const a=before.processes.find(q=>q.anchor===p.anchor);return !a?.anchorXY||!p.anchorXY||!m0||!m1||Math.hypot((a.anchorXY[0]-m0[4])/m0[0]*m1[0]+m1[4]-p.anchorXY[0],(a.anchorXY[1]-m0[5])/m0[3]*m1[3]+m1[5]-p.anchorXY[1])<1});if(!anchored)throw new Error('Ancla despegada del mapa al hacer zoom');zooms.push({hash,viewport:{width,height},before,after,changed,anchored});
   await page.screenshot({path:resolve(OUT,`capturas/zoom-${hash.slice(3).split('&')[0]}-${width}.jpg`),type:'jpeg',quality:84});
  }
  // Mismo foco semántico por entrada directa y navegación de ida y vuelta.
  for(const hash of ['#h=qc-solis','#h=s05','#h=qc-santa-fe-traslado','#h=s07&e=6D%3Ah08-tucuman']){
   await page.goto(BASE+hash,{waitUntil:'networkidle0'});const direct=await page.evaluate(inspect);
   await page.evaluate(()=>{location.hash='#h=s14'});await new Promise(r=>setTimeout(r,400));await page.evaluate(h=>{location.hash=h},hash);await new Promise(r=>setTimeout(r,500));const sequential=await page.evaluate(inspect);
   navigation.push({hash,viewport:{width,height},direct:direct.plan,sequential:sequential.plan,equal:direct.plan===sequential.plan,covered:sequential.covered});
  }
  await page.close();
 }
 // Antes/después en iguales resoluciones; el cambio de cámara es una mejora de composición declarada.
 const beforePage=await browser.newPage();await beforePage.setViewport({width:1366,height:768,deviceScaleFactor:1});await beforePage.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 for(const [name,hash]of controls.slice(0,13)){await beforePage.goto(BEFORE+hash,{waitUntil:'networkidle0'});await beforePage.screenshot({path:resolve(OUT,`capturas/antes-${name}-1366.jpg`),type:'jpeg',quality:84})}await beforePage.close();
 const mobile=await browser.newPage();await mobile.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});await mobile.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const mobileChecks=[];for(const [name,hash]of controls.filter(([n])=>['1516','1651','1982'].includes(n))){await mobile.goto(BASE+hash,{waitUntil:'networkidle0'});mobileChecks.push({name,...await mobile.evaluate(inspect)});await mobile.screenshot({path:resolve(OUT,`capturas/minimo-movil-${name}.jpg`),type:'jpeg',quality:84})}await mobile.close();
 writeFileSync(resolve(OUT,'visual.json'),JSON.stringify({nota:'Capturas reales. inspeccionada solo se cambia tras lectura visual expresa. Conteos SVG no sustituyen el plan semántico.',base:BASE,observaciones:observations,navegacion:navigation,zoom:zooms,movilMinimo:mobileChecks,errores:errors},null,2)+'\n');
 console.log(JSON.stringify({observaciones:observations.length,errores:errors,controlesTapados:observations.filter(o=>o.estado.covered.length).map(o=>({id:o.id,tapados:o.estado.covered})),solapamientos:observations.filter(o=>o.estado.collisions.length).length,navegacionCorrecta:navigation.every(n=>n.equal)}));
}finally{await browser.close()}

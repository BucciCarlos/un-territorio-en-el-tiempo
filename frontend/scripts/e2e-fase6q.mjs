#!/usr/bin/env node
/** 6Q-B: un único SVG, historia/censos/Malvinas, URL, carreras, teclado, móvil y accesibilidad. */
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const BASE=(process.env.BASE_URL??'http://localhost:4173/').replace(/\/?$/,'/');
const SHOTS=process.env.SHOTS_DIR;
if(SHOTS)mkdirSync(SHOTS,{recursive:true});
const meta=JSON.parse(readFileSync(new URL('../public/data/census/viewer-metadata.json',import.meta.url)));
const results=[];
const ok=(name,pass,detail='')=>{results.push({name,pass:!!pass,detail});console.log(`${pass?'PASS':'FAIL'} ${name} ${detail}`)};
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=(p,id)=>p.$eval(`[data-testid="${id}"]`,e=>e.click());
const shot=async(p,name)=>{if(SHOTS)await p.screenshot({path:join(SHOTS,name+'.png')});};
async function open(hash,w=1440,h=900){const p=await browser.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(String(e)));await p.setViewport({width:w,height:h});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.goto(BASE+hash,{waitUntil:'networkidle0'});await p.waitForSelector('[data-ref=land]');return p;}
async function axe(p,label){await p.addScriptTag({path:new URL('../node_modules/axe-core/axe.min.js',import.meta.url).pathname});const errors=await p.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>v.id+':'+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join('|'));});ok('axe '+label,errors.length===0,errors.join('; '));}
try {
 const p=await open('#h=s08');
 await p.evaluate(()=>{window.savedMap=document.querySelector('[data-testid=story-svg]');window.savedWorld=document.querySelector('[data-testid=story-world]').getAttribute('transform');});
 ok('una cronología: 54 escenas, diez censos y diez subescenas Malvinas',await p.evaluate(()=>document.querySelectorAll('[data-entry-kind=scene]').length===54&&document.querySelectorAll('[data-entry-kind=census]').length===10&&document.querySelectorAll('[data-nested=true]').length===10));
 ok('1816 sin polígonos censales ni fronteras políticas inventadas',await p.evaluate(()=>!document.querySelector('.shape--census')&&!document.querySelector('[data-category=administrative_jurisdiction]')));
 await p.focus('[data-testid=rail-s08]'); await p.keyboard.press('ArrowRight');
 ok('teclado de la regla actualiza estación y URL',await p.evaluate(()=>location.hash==='#h=s09'&&document.activeElement?.getAttribute('data-testid')==='rail-s09'));
 await p.keyboard.press('ArrowLeft'); await p.$eval('[data-testid=story-svg]',e=>e.focus()); await p.keyboard.press('ArrowRight');
 ok('flechas del SVG mueven cámara sin cambiar el tiempo',await p.evaluate(()=>location.hash==='#h=s08'&&document.querySelector('[data-testid=story-map]').dataset.camera==='free'));
 await click(p,'cam-scene'); await p.evaluate(()=>{window.savedWorld=document.querySelector('[data-testid=story-world]').getAttribute('transform');});
 await shot(p,'01-historia-1816');
 await click(p,'rail-corte-1869');await p.waitForFunction(()=>document.querySelectorAll('.shape--census').length===291);
 ok('historia → censo conserva exactamente SVG y transformación',await p.evaluate(()=>window.savedMap===document.querySelector('[data-testid=story-svg]')&&window.savedWorld===document.querySelector('[data-testid=story-world]').getAttribute('transform')));
 ok('sólo una instancia interactiva y un grupo de unidades',await p.evaluate(()=>document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length===1&&document.querySelectorAll('[data-testid=census-layer]').length===1));
 await p.select('[data-testid=census-hud] select','flags');
 ok('coloreado por flags reales',await p.$eval('[data-testid=census-layer]',e=>e.dataset.indicator==='flags'));
 await click(p,'toggle-limites');
 ok('límites actuales independientes y leyenda explícita',await p.evaluate(()=>!!document.querySelector('[data-testid=census-provinces]')&&/Divisiones actuales/.test(document.querySelector('[data-testid=legend-provinces]').textContent)&&document.querySelectorAll('.shape--census').length===291));
 await shot(p,'02-censo-1869');
 await click(p,'champions-toggle'); await click(p,'star-1986');
 ok('las estrellas culturales no cambian el año censal principal',await p.evaluate(()=>location.hash==='#p=corte-1869'&&document.querySelector('[data-testid=champions]').dataset.count==='2'));

 let total=0;
 for(const cut of meta.cortes){await click(p,'rail-'+cut.periodId);await p.waitForFunction(n=>document.querySelectorAll('.shape--census').length===n,{},cut.entities);total+=cut.entities;ok('censo '+cut.year+': '+cut.entities+' geometrías, URL y atributo coherentes',await p.evaluate(c=>location.hash==='#p='+c.periodId&&document.querySelector('[data-testid=census-layer]').dataset.layerId===c.layerId&&document.querySelector('[data-testid=census-layer]').dataset.indicator==='flags',cut));}
 ok('los diez cortes conservan 4770 unidades',total===4770);
 ok('los diez censos no alteran las estrellas culturales',await p.$eval('[data-testid=champions]',e=>e.dataset.count==='2'));
 await click(p,'champions-toggle');
 await click(p,'census-details');await p.waitForSelector('.unit-list__item');
 await p.type('[aria-label="Buscar unidades"] input','graneros');
 ok('búsqueda accesible disponible',await p.$eval('[data-testid=units-count]',e=>/unidades/.test(e.textContent)));
 await p.$eval('[aria-label="Buscar unidades"] input',e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));});
 // Elegir desde la lista usa el mismo SVG y muestra campos del corte.
 await p.$eval('.unit-list__item',e=>e.click());
 ok('selección de lista resalta una unidad y abre su ficha',!!await p.$('[data-testid=selected-shape]')&&!!await p.$('[data-testid=unit-card]'));
 await shot(p,'03-censo-ficha');
 await click(p,'close-context');await click(p,'rail-corte-2001');await p.waitForFunction(()=>document.querySelector('[data-testid=census-layer]')?.dataset.layerId==='division-censal-2001');
 ok('nuevo corte descarta selección incompatible',!await p.$('[data-testid=selected-shape]'));
 await click(p,'rail-s11');await p.waitForSelector('[data-testid=hud]');
 ok('volver a 1853 retira todas las unidades sin reemplazar mapa',await p.evaluate(()=>!document.querySelector('.shape--census')&&window.savedMap===document.querySelector('[data-testid=story-svg]')&&document.querySelector('[data-testid=hud]').dataset.sceneId==='s11'));
 await p.goBack();await p.waitForSelector('[data-testid=census-hud]');ok('Atrás recupera el censo',await p.evaluate(()=>location.hash==='#p=corte-2001'));
 await p.goForward();await p.waitForSelector('[data-testid=hud]');ok('Adelante recupera historia',await p.evaluate(()=>location.hash==='#h=s11'));
 const ids=await p.$$eval('[data-entry-kind=scene]',es=>es.map(e=>e.dataset.testid.replace('rail-','')));
 for(const id of ids){await click(p,'rail-'+id);await p.waitForFunction(id=>document.querySelector('[data-testid=hud]')?.dataset.sceneId===id,{},id);}
 ok('54 escenas históricas siguen accesibles con el mismo mapa',await p.evaluate(()=>window.savedMap===document.querySelector('[data-testid=story-svg]')));
 await click(p,'rail-s13');ok('exclusión editorial intacta',await p.$eval('[data-testid=hud-pending]',e=>e.dataset.grupo==='C')&&!await p.$('[data-testid=hud-events]'));
 await click(p,'malvinas-access'); await click(p,'malvinas-next');
 ok('acceso Malvinas conserva su recorrido contextual de diez pasos',await p.$eval('[data-testid=hud]',e=>e.dataset.sceneId==='malvinas-02'));
 await click(p,'rail-malvinas-06');ok('Malvinas conserva aviso de guerra y salto',!!await p.$('[data-testid=hud-gate]'));
 await shot(p,'04-malvinas');
 await click(p,'rail-s08');await axe(p,'historia escritorio');
 await click(p,'rail-corte-1914');await p.waitForFunction(()=>document.querySelectorAll('.shape--census').length===454);await click(p,'census-details');await axe(p,'censo con ficha escritorio');await click(p,'close-context');
 await p.reload({waitUntil:'networkidle0'});ok('recarga conserva estación censal',await p.evaluate(()=>location.hash==='#p=corte-1914'&&document.querySelectorAll('.shape--census').length===454));
 ok('sin errores de página',p.errors.length===0,p.errors.join('|'));await p.close();
 const race=await open('#h=s08');await race.setRequestInterception(true);let held;
 race.on('request',r=>{if(r.url().endsWith('/1895.geojson'))held=r;else r.continue();});
 await click(race,'rail-corte-1895');await race.waitForSelector('[data-testid=map-loading]');await click(race,'rail-corte-1914');await race.waitForFunction(()=>document.querySelectorAll('.shape--census').length===454);if(held)await held.continue().catch(()=>{});await sleep(100);
 ok('respuesta tardía no reemplaza el último censo',await race.evaluate(()=>location.hash==='#p=corte-1914'&&document.querySelector('[data-testid=census-layer]').dataset.layerId==='division-censal-1914'));await race.close();
 const flight=await open('#h=s02'); await flight.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
 await click(flight,'rail-s08'); await flight.waitForFunction(()=>document.querySelector('[data-testid=story-map]').dataset.camera==='flying');
 await flight.waitForFunction(()=>document.querySelector('[data-testid=story-map]').dataset.camera==='framed',{timeout:12000});
 ok('historia conserva el vuelo animado y termina en su encuadre',await flight.$eval('[data-testid=story-map]',e=>e.dataset.frame==='focus'&&e.dataset.scene==='s08'));
 await click(flight,'rail-s02'); await flight.waitForFunction(()=>document.querySelector('[data-testid=story-map]').dataset.camera==='flying');
 await click(flight,'rail-corte-1869'); await flight.waitForFunction(()=>document.querySelector('[data-testid=story-map]').dataset.camera==='free');
 const heldTransform=await flight.$eval('[data-testid=story-world]',e=>e.getAttribute('transform'));await sleep(300);
 ok('entrar al censo cancela un vuelo anterior y conserva su cámara',heldTransform===await flight.$eval('[data-testid=story-world]',e=>e.getAttribute('transform')));await flight.close();
 for(const [w,h] of [[390,844],[320,640]]){const mobile=await open('#p=corte-1869',w,h);await mobile.waitForFunction(()=>document.querySelectorAll('.shape--census').length===291);
  ok('móvil '+w+': un mapa sin desborde horizontal',await mobile.evaluate(()=>document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length===1&&document.documentElement.scrollWidth<=innerWidth+1));
  ok('móvil '+w+': año seleccionado visible y regla desplazable',await mobile.evaluate(()=>{const t=document.querySelector('[aria-current=step]'),r=t.getBoundingClientRect(),rail=document.querySelector('[data-testid=rail]');return r.left>=0&&r.right<=innerWidth&&rail.scrollWidth>rail.clientWidth&&getComputedStyle(rail).overflowX==='auto';}));
  ok('móvil '+w+': control de exploración visible y operable',await mobile.$eval('[data-testid=guided-toggle]',e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>=40));
  await mobile.click('[data-testid=guided-toggle]'); ok('móvil '+w+': exploración libre activa',await mobile.$eval('[data-testid=story]',e=>e.dataset.guided==='false')); await mobile.click('[data-testid=guided-toggle]');
  await shot(mobile,'05-censo-movil-'+w);await click(mobile,'census-details');await axe(mobile,'móvil '+w+' censo');await shot(mobile,'06-ficha-movil-'+w);await click(mobile,'close-context');await click(mobile,'rail-s08');await axe(mobile,'móvil '+w+' historia');ok('móvil '+w+': historia sin capas censales',!await mobile.$('.shape--census'));await mobile.close();}
} catch(error){ok('ejecución completa',false,String(error.stack??error));}
finally{await browser.close();}
if(process.env.REPORT_JSON)writeFileSync(process.env.REPORT_JSON,JSON.stringify({base:BASE,resultados:results,total:results.length,fallos:results.filter(r=>!r.pass).length},null,2));
console.log(`${results.filter(r=>r.pass).length}/${results.length} verificaciones superadas`);
process.exit(results.some(r=>!r.pass)?1:0);

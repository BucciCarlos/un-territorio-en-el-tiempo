#!/usr/bin/env node
/** 6Q-C: estaciones documentales, secuencia sin pines, fuentes, móvil y persistencia. */
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const BASE=(process.env.BASE_URL??'http://localhost:4393/').replace(/\/?$/,'/');
const SHOTS=process.env.SHOTS_DIR??'docs/capturas-fase6qc';mkdirSync(SHOTS,{recursive:true});
const plan=JSON.parse(readFileSync(new URL('../content/historia-6qc.json',import.meta.url)));
const results=[];
const ok=(name,pass,detail='')=>{results.push({name,pass:!!pass,detail});console.log(`${pass?'PASS':'FAIL'} ${name} ${detail}`);};
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const click=(p,id)=>p.$eval(`[data-testid="${id}"]`,e=>e.click());
const go=async(p,id)=>{await click(p,'rail-'+id);await p.waitForFunction(id=>document.querySelector('[data-testid=hud]')?.dataset.sceneId===id,{},id);};
const shot=(p,id)=>p.screenshot({path:join(SHOTS,id+'.png')});
const errors=[];
async function open(hash,w=1440,h=900){const p=await browser.newPage();p.on('pageerror',e=>errors.push(String(e)));await p.setViewport({width:w,height:h});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.goto(BASE+hash,{waitUntil:'networkidle0'});await p.waitForSelector('[data-ref=land]');return p;}
async function axe(p,name){await p.addScriptTag({path:new URL('../node_modules/axe-core/axe.min.js',import.meta.url).pathname});const violations=await p.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>v.id+':'+v.nodes.map(n=>n.target.join(' ')).slice(0,4).join('|'));});ok('accesibilidad '+name,violations.length===0,violations.join(';'));}
async function sourceLinks(p,container){
 const codes=await p.$$eval(`${container} [data-code]`,es=>[...new Set(es.map(e=>e.dataset.code))]);const links=[];
 for(const code of codes){await p.$eval(`${container} [data-code="${code}"]`,e=>e.click());await p.waitForSelector(`#fuente-${code}[data-highlighted=true]`);links.push(...await p.$$eval(`#fuente-${code} a`,es=>es.map(e=>e.href)));await p.$eval('.bib-library .bib-close',e=>e.click());await p.waitForSelector('.bib-library',{hidden:true});}
 return {codes,links};
}
try{
 const p=await open('#h=s03');await p.evaluate(()=>window.historicalMap=document.querySelector('[data-testid=story-svg]'));
 for(const [i,id]of ['s03','qc-barco-ii','qc-barco-iii','qc-santiago'].entries()){
  if(i)await p.$eval(`[data-testid=barco-sequence] [data-state-order="${i+1}"]`,e=>e.click());
  await p.waitForFunction(id=>document.querySelector('[data-testid=hud]')?.dataset.sceneId===id,{},id);
  ok('estado '+(i+1)+' del Barco/Santiago: fecha, URL y navegación vinculada',await p.evaluate(({id,i})=>location.hash==='#h='+id&&document.querySelector('[data-testid=hud-display]').textContent===String(1550+i)&&document.querySelectorAll('[data-testid=barco-sequence] button').length===4,{id,i}));
  ok('estado '+(i+1)+': ningún pin, ruta ni geometría inventada (7B-1: encuadre regional y solo referencias de hoy)',await p.evaluate(()=>!document.querySelector('[data-testid=story-ring]')&&!document.querySelector('.shape--census')&&![...document.querySelectorAll('.sx-city')].some(e=>/santiago/.test(e.textContent))&&document.querySelector('[data-testid=story-map]').dataset.frame==='focus'&&[...document.querySelectorAll('.sx-place')].every(e=>e.dataset.kind==='referencia_contemporanea')&&![...document.querySelectorAll('[data-testid=story-svg] polyline,[data-testid=story-svg] line,[data-testid=story-svg] marker')].some(e=>!e.closest('defs'))));/* 7B-1: los cuatro estados encuadran su región (foco); lo único que se dibuja en la capa de localizaciones son referencias de HOY, sin pines históricos ni rutas */
  await shot(p,'0'+(i+1)+'-'+id);
 }
 await click(p,'chip-6C:santiago-del-estero-1553');await click(p,'focus-ficha');
 ok('Santiago: fuentes consultables y controversia de fecha anual',await p.evaluate(()=>/1553/.test(document.querySelector('[data-testid=record-card]').textContent)&&!!document.querySelector('[data-testid=record-sources] [data-code]')&&/1.5 km|1,5 km|25.*julio|continuidad/i.test(document.querySelector('[data-testid=record-card]').textContent)));
 const santiagoSources=await sourceLinks(p,'[data-testid=record-sources]');ok('Santiago: los códigos llevan a la referencia original de CONICET',santiagoSources.links.some(url=>url.startsWith('https://ri.conicet.gov.ar')));
 await shot(p,'05-santiago-fuentes');await click(p,'close-context');
 for(const s of plan.scenes){await go(p,s.id);ok('estación '+s.id+' con el mismo mapa',await p.evaluate(()=>window.historicalMap===document.querySelector('[data-testid=story-svg]')&&document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length===1));}
 await go(p,'qc-reforma-intendencias');await shot(p,'06-intendencias');await click(p,'chip-6S:T10');await click(p,'focus-ficha');
 ok('intendencias: entidades, relaciones y fuentes sin polígonos',await p.evaluate(()=>!!document.querySelector('[data-testid=historical-entities]')&&!!document.querySelector('[data-testid=historical-relations]')&&document.querySelectorAll('[data-testid=historical-evidence] [data-code]').length>0&&!document.querySelector('[data-category=administrative_jurisdiction]')));
 const intendenciasSources=await sourceLinks(p,'[data-testid=historical-evidence]');ok('intendencias: las fuentes conservan su enlace externo en la ficha',intendenciasSources.links.some(url=>/^https:/.test(url)));
 await p.$eval('[data-testid=historical-entities]',e=>e.open=true);await shot(p,'07-dependencias-ficha');await axe(p,'ficha administrativa escritorio');await click(p,'close-context');
 await go(p,'qc-autonomias');ok('jerarquía: un acontecimiento principal y ampliación opcional',await p.evaluate(()=>document.querySelectorAll('[data-testid=hud-events] .sx-chip:not(.sx-chip--more)').length===1&&!!document.querySelector('[data-testid=chips-more]')));await shot(p,'08-autonomias');
 await go(p,'qc-cordoba');await click(p,'chip-6C:cordoba-1573');await click(p,'focus-ficha');
 ok('relación colonial sin atribuir expedición directa desde Santiago',await p.evaluate(()=>/origen de la expedición: no acreditado/i.test(document.querySelector('[data-testid=colonial-connection]').textContent)));await click(p,'close-context');
 await go(p,'qc-san-julian');await click(p,'chip-6R:magallanes-san-julian-1520');await click(p,'focus-ficha');
 ok('presencia Aónikenk documental con precisión y fuente',await p.evaluate(()=>{const e=document.querySelector('[data-testid=indigenous-evidence]');return /Aónikenk/.test(e.textContent)&&/sin sitio puntual/.test(e.textContent)&&!!e.querySelector('[data-code]');}));const aonikenkSources=await sourceLinks(p,'[data-testid=indigenous-evidence]');ok('Aónikenk: la evidencia conserva su enlace externo y su código',aonikenkSources.links.some(url=>/^https:/.test(url)));await click(p,'close-context');
 await go(p,'qc-antes-censo');await click(p,'rail-corte-1869');await p.waitForSelector('[data-testid=census-hud]');
 ok('organización nacional conduce al censo de 1869 conservando el mapa',await p.evaluate(()=>location.hash==='#p=corte-1869'&&window.historicalMap===document.querySelector('[data-testid=story-svg]')));
 await p.goBack();await p.waitForSelector('[data-testid=hud]');ok('Atrás recupera la estación documental',await p.evaluate(()=>location.hash==='#h=qc-antes-censo'));
 await go(p,'qc-barco-ii');await p.reload({waitUntil:'networkidle0'});ok('recarga del enlace nuevo conserva estado y cuatro pasos',await p.evaluate(()=>document.querySelector('[data-testid=hud]').dataset.sceneId==='qc-barco-ii'&&document.querySelectorAll('[data-testid=barco-sequence] button').length===4));
 await axe(p,'Barco escritorio');await p.close();
 for(const width of [390,320]){
  const m=await open('#h=qc-barco-ii',width,width===390?844:640);
  ok('móvil '+width+': sin desborde y una sola superficie',await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelectorAll('[aria-roledescription="mapa interactivo"]').length===1));
  ok('móvil '+width+': cuatro estados visibles al abrir',await m.evaluate(()=>{const list=document.querySelector('[data-testid=barco-sequence] ol').getBoundingClientRect(),box=document.querySelector('.sx-hud__text').getBoundingClientRect();return list.top>=box.top&&list.bottom<=box.bottom;}));
  await m.$eval('[data-testid=barco-sequence] [data-state-order="3"]',e=>e.scrollIntoView({block:'center'}));
  const button=await m.$('[data-testid=barco-sequence] [data-state-order="3"]');await button.click();await m.waitForFunction(()=>location.hash==='#h=qc-barco-iii');
  ok('móvil '+width+': transición con control visible y operable',await m.evaluate(()=>document.querySelector('[data-testid=hud]').dataset.sceneId==='qc-barco-iii'));
  await shot(m,'09-barco-movil-'+width);await axe(m,'Barco móvil '+width);await m.close();
 }
 ok('sin errores de página',errors.length===0,errors.join('|'));
} catch(e){ok('ejecución completa',false,String(e.stack??e));}finally{await browser.close();}
const report={phase:'6Q-C',results,passed:results.filter(r=>r.pass).length,failed:results.filter(r=>!r.pass).length};
writeFileSync(process.env.REPORT_JSON??'docs/medicion-fase6qc.json',JSON.stringify(report,null,2)+'\n');
console.log(`${report.passed}/${results.length}; fallos ${report.failed}`);if(report.failed)process.exitCode=1;

#!/usr/bin/env node
/** Piloto REAL externo, opt-in; nunca inicia/detiene servidores ni guarda imágenes en el repositorio. */
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
const BASE=process.env.BASE_URL??'http://127.0.0.1:5199/';
const OUT=resolve(process.env.SHOTS_DIR??'/tmp/un-territorio-7t-b2/visual');
mkdirSync(OUT,{recursive:true});
const rel=relative(realpathSync(resolve('..')),realpathSync(OUT));
if(!rel.startsWith('../'))throw new Error('Las imágenes de investigación deben permanecer fuera del repositorio.');
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[];let failures=0;
const ok=(name,pass,detail)=>{results.push({name,pass,detail});if(!pass)failures++;console.log(`${pass?'PASS':'FAIL'} ${name}`);};
const digest=async page=>page.evaluate(()=>({
  layers:[...document.querySelectorAll('[data-testid=territorial-layer] > g[data-layer-id]')].map(g=>({id:g.dataset.layerId,mode:g.dataset.temporalMode,ids:[...g.querySelectorAll('path')].map(p=>p.dataset.sourceId)})),
  paths:document.querySelectorAll('[data-testid=territorial-layer] path').length,
  census:!!document.querySelector('[data-testid=census-layer]'),
  legend:document.querySelector('[data-testid=territorial-legend]')?.textContent??'',
  currentReference:!!document.querySelector('[data-testid=story-provinces]'),
  horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
}));
const open=async(page,url,expected)=>{
 await page.goto(url,{waitUntil:'networkidle0',timeout:60000});
 await page.waitForSelector('[data-testid=rail]');
 if(expected)await page.waitForFunction(n=>document.querySelectorAll('[data-testid=territorial-layer] path').length===n,{timeout:20000},expected);
 else await new Promise(r=>setTimeout(r,300));
 return digest(page);
};
const shot=async(page,name)=>{const path=resolve(OUT,name+'.png');await page.screenshot({path});return{file:name+'.png',sha256:createHash('sha256').update(readFileSync(path)).digest('hex')};};
try{
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.setViewport({width:1440,height:900});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const cases=[['1776','s05',0],['1782','qc-intendencias',5],['1810','s06',5],['1820','s10',5],['1825','s10',5],['1852','s11',6],['1869',null,6]];
 const census=JSON.parse(readFileSync('public/data/census/viewer-metadata.json','utf8'));
 const period=census.cortes[0].periodId;
 for(const[year,scene,count]of cases){
  const hash=scene?'#h='+scene:'#p='+period;
  const d=await open(p,`${BASE}?fechaTerritorial=${year}${hash}`,count);
  const expectedIDs=count===6?['3','4','7','8','9','10']:['1','7','8','9','12'];
  ok(`fecha ${year}: ${count} polígonos reales, sin corte futuro`,d.paths===count&&d.layers.every(l=>l.id===(count===6?'ign-jurisdicciones-15':'ign-jurisdicciones-18')&&JSON.stringify(l.ids)===JSON.stringify(expectedIDs)),{url:p.url(),...d});
  if(count)ok(`fecha ${year}: estado documental y reserva visibles`,d.legend.includes('NO APROBADA')&&d.legend.includes('vigencia no acreditada')&&!d.legend.includes('Geometría respaldada'),d.layers);
  if(['1852','1869'].includes(year)){await p.$eval('[data-testid=cam-overview]',el=>el.click());await new Promise(r=>setTimeout(r,250));}
  if(['1782','1852','1869'].includes(year))results.push({name:'captura '+year,pass:true,detail:await shot(p,year)});
 }
 const first=await open(p,BASE+'#h=s06&e=h04-mayo',5);
 ok('cronología normal 1810: capa colonial anterior',first.layers[0]?.id==='ign-jurisdicciones-18'&&!first.legend.includes('Consulta de investigación'),first);
 await p.$eval('[data-testid=rail] [data-entry-kind=census]',el=>el.click());
 await p.waitForFunction(()=>document.querySelectorAll('[data-testid=territorial-layer] path').length===6&&document.querySelector('[data-testid=census-layer]'));
 const atCensus=await digest(p);ok('navegación SPA al censo conserva territorio y añade estadística',atCensus.paths===6&&atCensus.census&&!atCensus.currentReference,atCensus);
 await p.goBack();await p.waitForFunction(()=>document.querySelectorAll('[data-testid=territorial-layer] path').length===5);
 const back=await digest(p);ok('historial hacia atrás recupera las entidades anteriores',JSON.stringify(back.layers)===JSON.stringify(first.layers),back.layers);
 await p.goForward();await p.waitForFunction(()=>document.querySelectorAll('[data-testid=territorial-layer] path').length===6);
 await p.$eval('[data-testid=rail-s10]',el=>el.click());await p.waitForFunction(()=>document.querySelectorAll('[data-testid=territorial-layer] path').length===5&&!document.querySelector('[data-testid=census-layer]'));
 ok('abandonar el censo no elimina las fronteras', (await digest(p)).paths===5);
 const direct=await open(p,BASE+'#p='+period,6);await p.reload({waitUntil:'networkidle0'});await p.waitForFunction(()=>document.querySelectorAll('[data-testid=territorial-layer] path').length===6);
 ok('enlace censal directo y recarga reproducen las mismas entidades',JSON.stringify((await digest(p)).layers)===JSON.stringify(direct.layers));
 await p.setViewport({width:390,height:844});const mobile=await open(p,BASE+'#h=qc-intendencias',5);
 ok('390 px: mapa real, reserva visible y sin desbordamiento horizontal',mobile.paths===5&&!mobile.horizontalOverflow,mobile);
 results.push({name:'captura móvil',pass:true,detail:await shot(p,'1782-mobile')});
 ok('sin errores JavaScript en el navegador',errors.length===0,errors);
 writeFileSync(resolve(OUT,'resultados.json'),JSON.stringify({base:BASE,atUTC:new Date().toISOString(),failures,results},null,2));
}finally{await browser.close();}
if(failures)process.exitCode=1;

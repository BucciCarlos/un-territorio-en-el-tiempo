#!/usr/bin/env node
import puppeteer from 'puppeteer-core';
import { mkdirSync, readFileSync, writeFileSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { publicationSandbox } from './testing/publication-fixture.mjs';
import { buildInventory, loadReview, REQUIRED_SCOPES } from './lib/publication.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const BASE=process.env.BASE_URL ?? 'http://127.0.0.1:5174/';
const SHOTS=resolve(ROOT,process.env.SHOTS_DIR ?? 'docs/capturas-7fb'); mkdirSync(SHOTS,{recursive:true});
const results=[],metrics={},lifecycle=[]; let stage='launch',expectedDisconnect=false; const ledgerBefore=readFileSync(join(ROOT,'content/aprobaciones.json'));
const ok=(name,pass,detail='')=>{results.push({name,pass:!!pass,detail});console.log(`${pass?'PASS':'FAIL'} ${name} ${detail}`);};
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH ?? '/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
const browserVersion=await browser.version();
const record=(event,detail={})=>{lifecycle.push({event,stage,at:new Date().toISOString(),...detail});if(lifecycle.length>80)lifecycle.shift();};
browser.on('disconnected',()=>record('browser-disconnected',{expected:expectedDisconnect}));

async function page(w=1440,h=900,touch=false,base=BASE,hash='h=s14') {
 stage=`open ${w}x${h} #${hash}`;
 const p=await browser.newPage();p.on('pageerror',e=>errors.push(String(e)));
 p.on('error',e=>record('page-crash',{message:String(e)}));
 p.on('framedetached',f=>record('frame-detached',{url:f.url(),pageClosed:p.isClosed()}));
 p.on('close',()=>record('page-closed'));
 await p.setViewport({width:w,height:h,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(`${base}#${hash}`,{waitUntil:'networkidle0',timeout:60000});await p.waitForSelector('[data-testid=story]');return p;
}
const click=async(p,selector)=>{await p.waitForSelector(selector,{visible:true});await p.click(selector);};
async function citation(p){await click(p,'[data-testid=open-context]');await click(p,'#sx-tab-fuentes');await p.waitForSelector('.sx-drawer [data-citation][data-code]');const selector='.sx-drawer [data-citation][data-code]';await p.$eval(selector,e=>e.scrollIntoView({block:'center'}));return {selector,code:await p.$eval(selector,e=>e.dataset.code)};}
const highlighted=(p,code)=>p.$eval(`[id="fuente-${code}"]`,e=>({highlight:e.dataset.highlighted,focused:document.activeElement===e,rect:{top:e.querySelector('.bib-entry-code strong').getBoundingClientRect().top,bottom:e.querySelector('.bib-entry-code strong').getBoundingClientRect().bottom}}));
async function axe(p,label){await p.addScriptTag({path:join(ROOT,'node_modules/axe-core/axe.min.js')});const violations=await p.evaluate(async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,targets:v.nodes.slice(0,4).map(n=>n.target)})));ok(`axe ${label}`,!violations.length,JSON.stringify(violations));}
let publicServer;
try{
 const p=await page();stage='desktop citations';const c=await citation(p);const original=await p.evaluate(()=>({hash:location.hash,scene:document.querySelector('[data-testid=story]').dataset.scene,scroll:document.querySelector('[data-testid=drawer-panel]').scrollTop}));
 const before=await p.$eval(c.selector,e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}));
 await p.hover(c.selector);await p.waitForSelector('[role=tooltip]');
 const tip=await p.$eval('[role=tooltip]',e=>({text:e.textContent,controls:e.querySelectorAll('a,button').length,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}));
 ok('escritorio: vista previa dentro del viewport',tip.top>=0&&tip.bottom<=900);
 ok('escritorio: hover textual sin URL ni acción adicional',!tip.controls&&!/https?:\/\//.test(tip.text)&&tip.text.includes(c.code));
 const after=await p.$eval(c.selector,e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}));ok('hover no desplaza ni redimensiona la interfaz',JSON.stringify(before)===JSON.stringify(after));
 await axe(p,'vista previa escritorio');
 await p.screenshot({path:join(SHOTS,'01-hover-desktop.png')});await p.mouse.move(1,1);await p.waitForFunction(()=>!document.querySelector('[role=tooltip]'));ok('hover cierra al retirar cursor',true);
 await p.focus(c.selector);await p.waitForSelector('[role=tooltip]');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('[role=tooltip]'));
 ok('Escape retira la vista previa sin cerrar el contexto ni cambiar escena',await p.$eval('[data-testid=drawer]',e=>e.dataset.open==='true')&&await p.evaluate(()=>location.hash)===original.hash);
 await p.focus('#sx-tab-fuentes');
 for(let i=0;i<30;i++){await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement?.matches('[data-citation][data-code]')))break;}
 ok('Tab alcanza el código bibliográfico con foco visible',await p.$eval(c.selector,e=>document.activeElement===e&&e.matches(':focus-visible')));
 await p.keyboard.press('Enter');await p.waitForSelector('.bib-library');
 let active=await highlighted(p,c.code);ok('Enter abre ficha exacta, resaltada y enfocada',active.highlight==='true'&&active.focused);ok('posicionamiento de la ficha dentro de pantalla',active.rect.top>=0&&active.rect.bottom<=900,JSON.stringify(active.rect));
 const hash=await p.evaluate(()=>location.hash);await p.keyboard.press('ArrowRight');ok('flechas de biblioteca no cambian escena',await p.evaluate(()=>location.hash)===hash);
 await p.keyboard.press('Tab');
 ok('Tab desde la ficha exacta alcanza su desplegable, sin volver al encabezado',await p.evaluate(code=>document.activeElement.tagName==='SUMMARY'&&document.getElementById('fuente-'+code).contains(document.activeElement),c.code));
 await p.keyboard.press('Enter');
 let reachedLink=false;
 for(let i=0;i<20;i++){await p.keyboard.press('Tab');reachedLink=await p.evaluate(code=>document.activeElement.tagName==='A'&&document.getElementById('fuente-'+code).contains(document.activeElement),c.code);if(reachedLink)break;}
 ok('teclado recorre desplegables y alcanza el enlace de la fuente elegida',reachedLink);
 ok('foco de teclado permanece dentro de biblioteca',await p.evaluate(()=>!!document.activeElement.closest('.bib-library')));
 await axe(p,'biblioteca escritorio');await p.screenshot({path:join(SHOTS,'02-biblioteca-desktop.png')});
 await click(p,'.bib-tools input');await p.type('.bib-tools input','Rodríguez');ok('búsqueda por autor o institución',await p.$$eval('.bib-entry',es=>es.length)>0);
 await p.$eval('.bib-tools input',e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await p.select('.bib-tools select','ARQ');await click(p,'.bib-library .bib-close');await p.waitForFunction(()=>!document.querySelector('.bib-library'));
 // El cierre restaura el foco en requestAnimationFrame, después de retirar el diálogo.
 await p.waitForFunction(selector=>document.activeElement?.matches(selector),{},c.selector);
 const restored=await p.evaluate(()=>({hash:location.hash,scene:document.querySelector('[data-testid=story]').dataset.scene,scroll:document.querySelector('[data-testid=drawer-panel]').scrollTop,focused:!!document.activeElement.matches('[data-citation]')}));
 ok('regreso conserva escena, hash, desplazamiento y foco de la cita',original.hash===restored.hash&&original.scene===restored.scene&&Math.abs(original.scroll-restored.scroll)<2&&restored.focused,JSON.stringify(restored));
 const start=performance.now();await click(p,c.selector);await p.waitForSelector(`[id="fuente-${c.code}"]`);metrics.desktopOpenMilliseconds=performance.now()-start;
 ok('clic directo restablece filtros y encuentra exactamente la fuente',await p.$eval('.bib-tools select',e=>e.value)===''&&(await highlighted(p,c.code)).highlight==='true');
 await p.goBack({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.querySelector('.bib-library'));
 await p.waitForFunction(()=>document.activeElement?.matches('[data-citation]'));
 ok('Atrás restaura la escena y el foco de la cita',await p.evaluate(()=>location.hash)===original.hash);
 await p.goForward({waitUntil:'domcontentloaded'});await p.waitForSelector('.bib-library');
 ok('Adelante recupera la ficha exacta y su foco',(await highlighted(p,c.code)).focused);
 const links=await p.$$eval(`[id="fuente-${c.code}"] a`,es=>es.map(e=>({url:e.href,rel:e.rel,target:e.target})));ok('enlaces externos seguros desde la biblioteca',links.length>0&&links.every(l=>/^https?:/.test(l.url)&&l.rel.includes('noopener')&&l.target==='_blank'));
 await click(p,'.bib-library .bib-close');await p.waitForFunction(()=>!document.querySelector('.bib-library'));
 const deep=await p.$$eval('.sx-drawer [data-citation][data-code]',es=>{const last=es.at(-1);last.scrollIntoView({block:'center'});return{alias:last.dataset.citation,top:document.querySelector('[data-testid=drawer-panel]').scrollTop};});
 const deepSelector=`.sx-drawer [data-citation=${JSON.stringify(deep.alias)}]`;
 await p.$eval(deepSelector,e=>e.click());await p.waitForSelector('.bib-library');await click(p,'.bib-library .bib-close');await p.waitForFunction(()=>!document.querySelector('.bib-library'));
 const deepReturn=await p.evaluate(()=>({top:document.querySelector('[data-testid=drawer-panel]').scrollTop,alias:document.activeElement.dataset.citation}));
 ok('retorno restaura un desplazamiento no nulo del cajón y su cita exacta',deep.top>0&&Math.abs(deep.top-deepReturn.top)<2&&deep.alias===deepReturn.alias,JSON.stringify({before:deep.top,after:deepReturn.top}));
 await p.$eval(c.selector,e=>{e.scrollIntoView({block:'center'});e.click();});await p.waitForSelector('.bib-library');
 await p.reload({waitUntil:'networkidle0'});await p.waitForSelector(`[id="fuente-${c.code}"]`);ok('ancla bibliográfica estable sobre ruta histórica al recargar',(await highlighted(p,c.code)).highlight==='true');await p.close();

 const general=await page(1440,900,false,BASE,'h=s14&fuente=biblioteca');await general.waitForSelector('.bib-library');
 ok('recarga de biblioteca general sin falso error de referencia',await general.$('[role=alert]')===null);
 await click(general,'.bib-library .bib-close');await general.waitForFunction(()=>document.activeElement?.dataset.testid==='bibliography-access');
 ok('enlace general retorna el foco al acceso bibliográfico del mapa',await general.evaluate(()=>location.hash==='#h=s14'));await general.close();
 for(const [w,h] of [[390,844],[320,640]]){
  const m=await page(w,h,true);stage=`mobile ${w}x${h}`;const ref=await citation(m);const initial=await m.evaluate(()=>location.hash);
  const layout=await m.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,header:[...document.querySelectorAll('.sx-top > *')].map(e=>({l:e.getBoundingClientRect().left,r:e.getBoundingClientRect().right,w:e.getBoundingClientRect().width})).filter(e=>e.w>0)}));
  ok(`${w}: navegación nueva sin overflow`,layout.doc<=w&&layout.header.every(e=>e.l>=0&&e.r<=w+1),JSON.stringify(layout));
  await m.tap(ref.selector);await m.waitForSelector('.bib-preview');ok(`${w}: tocar abre tarjeta sin simular hover`,await m.$('[role=tooltip]')===null);
  const box=await m.$eval('.bib-preview',e=>({t:e.getBoundingClientRect().top,b:e.getBoundingClientRect().bottom,w:e.getBoundingClientRect().width}));ok(`${w}: tarjeta táctil dentro del viewport y separada del borde inferior`,box.t>=0&&box.b<=h-40&&box.w<=w-20,JSON.stringify(box));
  await axe(m,`vista previa ${w}`);await m.screenshot({path:join(SHOTS,`03-preview-${w}.png`)});
  await m.touchscreen.tap(3,3);await m.waitForFunction(()=>!document.querySelector('.bib-preview'));await m.waitForFunction(alias=>document.activeElement?.dataset.citation===alias,{},await m.$eval(ref.selector,e=>e.dataset.citation));ok(`${w}: cierre tocando fuera devuelve foco a la cita`,true);
  await m.tap(ref.selector);await m.waitForSelector('.bib-preview');await m.tap('.bib-preview .bib-close');await m.waitForFunction(()=>!document.querySelector('.bib-preview'));await m.waitForFunction(alias=>document.activeElement?.dataset.citation===alias,{},await m.$eval(ref.selector,e=>e.dataset.citation));ok(`${w}: control accesible de cierre devuelve el foco`,true);
  await m.tap(ref.selector);await m.tap('.bib-preview .bib-primary');await m.waitForSelector('.bib-library');ok(`${w}: Ver fuente completa posiciona y resalta`,(await highlighted(m,ref.code)).highlight==='true');
  ok(`${w}: fichas verticales sin overflow`,await m.$eval('.bib-library',e=>e.scrollWidth<=e.clientWidth+1));await axe(m,`biblioteca ${w}`);await m.screenshot({path:join(SHOTS,`04-biblioteca-${w}.png`)});
  await m.tap('.bib-library .bib-close');await m.waitForFunction(()=>!document.querySelector('.bib-library'));ok(`${w}: vuelve a la misma escena`,await m.evaluate(()=>location.hash)===initial);
  // Entrada híbrida: el mismo dispositivo puede cambiar a ratón o teclado.
  await m.mouse.move(1,1);await m.hover(ref.selector);await m.waitForSelector('[role=tooltip]');ok(`${w}: dispositivo híbrido admite hover real de ratón`,true);
  await m.close();
 }
 stage='map regressions';const regression=await page();
 const heads=await regression.$$eval('.sx-seg__head',es=>es.map(e=>e.textContent.trim()));ok('cronología I–VI y censos/Malvinas como hitos internos',heads.length===6&&await regression.$$eval('.sx-seg[data-chapter="censos"],.sx-seg[data-chapter="cap-7"]',es=>es.length)===0,JSON.stringify(heads));
 for(const id of ['s03','qc-barco-ii','qc-santiago','s01','malvinas-03']){await regression.goto(`${BASE}#h=${id}`,{waitUntil:'networkidle0'});ok(`regresión escena ${id}: mapa SVG y Natural Earth`,await regression.$eval('[data-testid=story-map]',e=>e.dataset.geobase==='ready'&&!!e.querySelector('svg')));}
 await regression.goto(`${BASE}#p=corte-1895`,{waitUntil:'networkidle0'});ok('censo 1895 conserva modo y entidades',await regression.$eval('[data-testid=story]',e=>e.dataset.mode==='censos'));await regression.close();

 stage='synthetic public build';const sandbox=publicationSandbox(ROOT);const review=loadReview(join(sandbox,'public/data'));const inv=buildInventory(review);const ids=['component:censos','scene:s11','event:5D:constitucion-1853'];
 const ledger={declaracionPublica:'Compilación sintética de prueba, sin aprobación del contenido real.',aprobaciones:ids.map(id=>{const u=inv.byId.get(id);return {unidad:id,sha256:u.sha256,alcance:Object.fromEntries(REQUIRED_SCOPES[u.kind].map(k=>[k,true])),aprobadoPor:'Fixture aislado',fecha:'2026-10-20',reconoce:u.acks};})};writeFileSync(join(sandbox,'content/aprobaciones.json'),JSON.stringify(ledger));
 const built=spawnSync(process.execPath,['scripts/publish.mjs','build'],{cwd:sandbox,encoding:'utf8',timeout:90000});ok('Vite público sintético real en copia aislada',built.status===0,(built.stdout+built.stderr).slice(-400));
 if(built.status===0){
  const inspected=spawnSync(process.execPath,['scripts/inspect-public.mjs'],{cwd:sandbox,encoding:'utf8',timeout:30000});ok('inspector público conserva controles y hashes',inspected.status===0,(inspected.stdout+inspected.stderr).slice(-200));
  publicServer=createServer((req,res)=>{try{const path=join(sandbox,'dist-public',decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));if(!path.startsWith(join(sandbox,'dist-public')+'/'))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.geojson':'application/json','.woff2':'font/woff2'})[extname(path)]??'application/octet-stream');statSync(path);createReadStream(path).pipe(res);}catch{res.writeHead(404);res.end();}});await new Promise(r=>publicServer.listen(0,'127.0.0.1',r));
  const pub=await page(390,844,true,`http://127.0.0.1:${publicServer.address().port}/`,'h=s11');await click(pub,'[data-testid=bibliography-access]');
  ok('biblioteca pública excluye fuentes indígenas y documentos internos no aprobados',await pub.$$eval('.bib-entry',es=>es.every(e=>!e.textContent.includes('politis-2016')&&!e.textContent.includes('research/'))));
  ok('proyección 5D conserva código de obra existente',await pub.$$eval('.bib-entry',es=>es.some(e=>e.textContent.includes('5D:constitucion-1853')&&!!e.dataset.code)));await axe(pub,'compilación sintética móvil');await pub.close();
 }
 ok('consola JavaScript sin errores',errors.length===0,JSON.stringify(errors));ok('ledger real byte por byte intacto',readFileSync(join(ROOT,'content/aprobaciones.json')).equals(ledgerBefore));
}catch(e){record('failure',{message:String(e),connected:browser.connected});ok('ejecución completa',false,String(e.stack));}finally{expectedDisconnect=true;await browser.close();if(publicServer)await new Promise(r=>publicServer.close(r));writeFileSync(resolve(ROOT,process.env.REPORT_JSON??'docs/medicion-fase7fb.json'),JSON.stringify({phase:'7F-B',base:BASE,browser:browserVersion,stage,lifecycle,browserExitCode:browser.process()?.exitCode,results,metrics,errors,passed:results.filter(r=>r.pass).length,failed:results.filter(r=>!r.pass).length},null,2)+'\n');}
if(results.some(r=>!r.pass))process.exitCode=1;

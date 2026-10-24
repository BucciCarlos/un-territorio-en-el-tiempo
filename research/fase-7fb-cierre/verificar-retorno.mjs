/** Regresión C2-01: tres retornos; HISTORY=1 agrega enlaces directos e historial. Solo navegación local. */
import puppeteer from '../../frontend/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {writeFileSync} from 'node:fs';
const base=process.env.BASE_URL??'http://127.0.0.1:4190/';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw Error('Solo servidor local');
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[],traces=[],errors=[];
const citation='.sx-drawer [data-citation][data-code="LEG-001"]';
try{
 for(const [width,height] of [[1440,900],[390,844],[320,640]]){
  const p=await browser.newPage();p.on('pageerror',e=>errors.push(String(e)));
  await p.setViewport({width,height,isMobile:width<900,hasTouch:width<900});
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await p.evaluateOnNewDocument(()=>{
   window.__navigation=[];
   window.__snapshot=()=>{
    const el=document.querySelector('[data-testid=story]');
    let fiber=el?.[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))],selection=null;
    while(fiber){
     if(typeof fiber.type==='function'){
      for(let hook=fiber.memoizedState;hook;hook=hook.next){
       const state=hook.queue?.lastRenderedState;
       if(state&&typeof state==='object'&&'selection' in state){
        const s=state.selection;selection=s?{id:s.id,kind:s.kind,sceneId:s.sceneId}:null;break;
       }
      }
      if(selection)break;
     }
     fiber=fiber.return;
    }
    return {hash:location.hash,reactSelection:selection,renderedScene:el?.dataset.scene,source:document.querySelector('.bib-entry[data-highlighted=true]')?.dataset.code,foreignContext:!!document.querySelector('#fuente-HIS-118 .bib-selected-use')};
   };
   for(const method of ['pushState','replaceState']){
    const original=history[method];history[method]=function(...args){const result=original.apply(this,args);window.__navigation.push({event:method,...window.__snapshot()});return result;};
   }
   for(const event of ['hashchange','popstate'])addEventListener(event,e=>window.__navigation.push({event,oldURL:e.oldURL,newURL:e.newURL,...window.__snapshot()}));
  });
  const mark=async label=>p.evaluate(label=>window.__navigation.push({event:label,...window.__snapshot()}),label);
  const settled=async(scene,source)=>p.waitForFunction((scene,source)=>document.querySelector('[data-testid=story]')?.dataset.scene===scene&&(source?document.getElementById('fuente-'+source)===document.activeElement:!document.querySelector('.bib-library')),{},scene,source);
  await p.goto(base+'#h=s16',{waitUntil:'networkidle0'});await settled('s16');await mark('initial-direct-s16');
  await p.click('[data-testid=open-context]');await p.click('#sx-tab-fuentes');
  await p.$eval(citation,e=>e.scrollIntoView({block:'center'}));
  if(width>=900){await p.focus(citation);await p.keyboard.press('Enter');}
  else{await p.tap(citation);await p.tap('.bib-preview .bib-primary');}
  await settled('s16','LEG-001');await mark('open-original-source');
  await p.evaluate(()=>{location.hash='h=s14&fuente=HIS-118'});
  await settled('s14','HIS-118');await mark('other-scene-and-source');
  if(process.env.HISTORY==='1'){
   await p.goBack();await settled('s16','LEG-001');await mark('back-original-source');
   results.push({name:`${width}: Atrás recupera s16 y LEG-001 sin contexto ajeno`,pass:await p.$eval('#fuente-LEG-001',e=>!e.querySelector('.bib-selected-use'))});
   await p.goForward();await settled('s14','HIS-118');await mark('forward-other-source');
   results.push({name:`${width}: Adelante recupera s14 y HIS-118 sin contexto ajeno`,pass:await p.$eval('#fuente-HIS-118',e=>!e.querySelector('.bib-selected-use'))});
  }
  if(width>=900)await p.keyboard.press('Escape');else await p.tap('.bib-library .bib-close');
  await p.waitForFunction(()=>!document.querySelector('.bib-library')&&location.hash==='#h=s16');
  // Un frame de commit permite observar el estado React, sin ocultar la divergencia con una recarga.
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
  await mark('closed-return');const actual=await p.evaluate(()=>window.__snapshot());
  results.push({name:`${width}: retorno sincroniza URL, React y escena`,pass:actual.hash==='#h=s16'&&actual.renderedScene==='s16'&&actual.reactSelection?.sceneId==='s16',actual});
  if(process.env.HISTORY==='1'){
   await p.waitForFunction(()=>document.activeElement?.matches('[data-citation], [data-testid=bibliography-access]'));
   results.push({name:`${width}: foco de retorno accesible`,pass:await p.evaluate(()=>!!document.activeElement?.matches('[data-citation], [data-testid=bibliography-access]'))});
   await p.goBack();await settled('s16','LEG-001');await mark('back-after-close');
   await p.goForward();await settled('s16');await mark('forward-after-close');
   results.push({name:`${width}: Atrás y Adelante tras cierre mantienen s16`,pass:await p.evaluate(()=>location.hash==='#h=s16'&&window.__snapshot().reactSelection?.sceneId==='s16')});
   const direct=await browser.newPage();direct.on('pageerror',e=>errors.push(String(e)));
   await direct.setViewport({width,height,isMobile:width<900,hasTouch:width<900});
   await direct.goto(base+'#h=s14&fuente=HIS-118',{waitUntil:'networkidle0'});
   await direct.waitForFunction(()=>document.querySelector('[data-testid=story]')?.dataset.scene==='s14'&&document.getElementById('fuente-HIS-118')===document.activeElement);
   const openedDirect=await direct.evaluate(()=>({hash:location.hash,scene:document.querySelector('[data-testid=story]')?.dataset.scene,temporal:document.querySelector('[data-testid=story]')?.dataset.temporalId}));
   await direct.click('.bib-library .bib-close');
   await direct.waitForFunction(()=>!document.querySelector('.bib-library')&&document.activeElement?.matches('[data-testid=bibliography-access]'));
   results.push({name:`${width}: enlace directo y cierre conservan s14`,openedDirect,pass:await direct.evaluate(()=>location.hash==='#h=s14'&&document.querySelector('[data-testid=story]')?.dataset.temporalId==='scene:s14')});
   await direct.close();
  }
  traces.push({width,events:await p.evaluate(()=>window.__navigation)});await p.close();
 }
}catch(e){results.push({name:'ejecución completa',pass:false,error:String(e.stack)});}
finally{
 await browser.close();
 const report={results,traces,errors,failed:results.filter(r=>!r.pass).length+errors.length};
 writeFileSync(process.env.REPORT_JSON??'/tmp/7fc3-retorno.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({results,errors,failed:report.failed},null,2));if(report.failed)process.exitCode=1;
}

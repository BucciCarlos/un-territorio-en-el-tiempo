/** Consulta local de regresión 7F-C; no sigue enlaces externos ni modifica datos o aprobaciones. */
import puppeteer from '../../frontend/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {writeFileSync,mkdirSync} from 'node:fs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../frontend');
const base=process.env.BASE_URL??'http://127.0.0.1:4190/';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const dir=process.env.SHOTS_DIR??'/tmp/7fc-e2e/metadatos';mkdirSync(dir,{recursive:true});const results=[],errors=[];
try {
 for(const [width,height] of [[1440,900],[390,844],[320,640]]){
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));await page.setViewport({width,height,isMobile:width<900,hasTouch:width<900});
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.goto(base.replace(/\/?$/,'/')+'#h=s16',{waitUntil:'networkidle0'});await page.waitForSelector('[data-testid=story]');
  await page.click('[data-testid=open-context]');await page.click('#sx-tab-fuentes');
  const citation='.sx-drawer [data-citation][data-code="LEG-001"]';await page.waitForSelector(citation,{visible:true});await page.$eval(citation,e=>e.scrollIntoView({block:'center'}));
  if(width>=900){
   await page.hover(citation);await page.waitForSelector('[role=tooltip]');
   const preview=await page.$eval('[role=tooltip]',e=>({text:e.textContent,controls:e.querySelectorAll('a,button').length}));
   results.push({name:`${width}: LEG-001 hover textual sin botón adicional`,pass:preview.text.includes('LEG-001')&&preview.controls===0,preview});
   await page.click(citation);
  }else{
   await page.tap(citation);await page.waitForSelector('.bib-preview');
   const preview=await page.$eval('.bib-preview',e=>({text:e.textContent,action:e.querySelector('.bib-primary')?.textContent}));
   results.push({name:`${width}: LEG-001 primer toque y acción contextual`,pass:preview.text.includes('LEG-001')&&preview.action==='Ver fuente completa',preview});
   await page.tap('.bib-preview .bib-primary');
  }
  await page.waitForFunction(()=>{const e=document.getElementById('fuente-LEG-001');return e?.dataset.highlighted==='true'&&document.activeElement===e});
  results.push({name:`${width}: LEG-001 abre entrada exacta con foco`,pass:await page.$eval('#fuente-LEG-001',e=>e.textContent.includes('1955'))});
  if(width<900)await page.tap('[data-testid=bibliography] .bib-close');else await page.click('[data-testid=bibliography] .bib-close');
  await page.waitForFunction(selector=>!document.querySelector('[data-testid=bibliography]')&&document.activeElement?.matches(selector),{},citation);
  results.push({name:`${width}: LEG-001 regresa a escena y restaura foco`,pass:await page.evaluate(()=>location.hash==='#h=s16'&&document.querySelector('[data-testid=story]').dataset.scene==='s16')});

  // Cobertura 7F-C2: cambio de obra y escena con una cita activa, y reapertura al volver.
  if(width>=900){await page.focus(citation);await page.keyboard.press('Enter');}
  else{await page.tap(citation);await page.tap('.bib-preview .bib-primary');}
  await page.waitForSelector('#fuente-LEG-001 .bib-selected-use');
  const originalContext=await page.$eval('#fuente-LEG-001 .bib-selected-use',e=>e.textContent);
  await page.evaluate(()=>{location.hash='h=s14&fuente=HIS-118'});
  await page.waitForFunction(()=>document.querySelector('[data-testid=story]')?.dataset.scene==='s14'&&document.getElementById('fuente-HIS-118')===document.activeElement);
  results.push({name:`${width}: cambio de escena y obra sin contexto heredado`,pass:await page.$eval('#fuente-HIS-118',e=>e.dataset.highlighted==='true'&&!e.querySelector('.bib-selected-use')&&e.textContent.includes('Las mujeres en la Independencia'))});
  if(width>=900)await page.keyboard.press('Escape');else await page.tap('[data-testid=bibliography] .bib-close');
  await page.waitForFunction(()=>!document.querySelector('[data-testid=bibliography]')&&location.hash==='#h=s16');
  const returned=await page.evaluate(()=>({hash:location.hash,scene:document.querySelector('[data-testid=story]')?.dataset.scene}));
  const returnedCorrectly=returned.hash==='#h=s16'&&returned.scene==='s16';
  results.push({name:`${width}: retorno desde otra escena conserva escena de origen`,pass:returnedCorrectly,actual:returned});
  // Aislar las comprobaciones siguientes si el retorno dejó URL y escena desincronizadas.
  if(!returnedCorrectly){
   await page.reload({waitUntil:'networkidle0'});
   await page.waitForSelector('[data-testid=story]');await page.click('[data-testid=open-context]');await page.click('#sx-tab-fuentes');
  }
  await page.waitForSelector(citation,{visible:true});await page.$eval(citation,e=>e.scrollIntoView({block:'center'}));
  if(width>=900){await page.focus(citation);await page.keyboard.press('Enter');}
  else{await page.tap(citation);await page.tap('.bib-preview .bib-primary');}
  await page.waitForSelector('#fuente-LEG-001 .bib-selected-use');
  results.push({name:`${width}: reabrir cita recupera su propio localizador`,pass:await page.$eval('#fuente-LEG-001 .bib-selected-use',e=>e.textContent)===originalContext});

  for(const [code,word] of [['HIS-118','Las mujeres en la Independencia'],['HIS-119','Las princesas de la Independencia'],['HIS-083','Fondos Documentales'],['HIS-089','Cancionero Popular de Jujuy']]){
   await page.evaluate(code=>{location.hash='h=s16&fuente='+code},code);
   await page.waitForFunction(code=>{const e=document.getElementById('fuente-'+code);return e?.dataset.highlighted==='true'&&document.activeElement===e},{timeout:10000},code);
   const actual=await page.$eval('#fuente-'+code,e=>({text:e.textContent,hasForeignContext:!!e.querySelector('.bib-selected-use'),highlighted:e.dataset.highlighted,focused:document.activeElement===e,links:[...e.querySelectorAll('.bib-entry-links a')].map(a=>a.href),top:e.querySelector('.bib-entry-code').getBoundingClientRect().top,overflow:document.querySelector('.bib-library').scrollWidth>document.querySelector('.bib-library').clientWidth+1}));
   results.push({name:`${width} ${code}: ficha exacta, enlace, foco, resaltado y anchura`,pass:actual.text.includes(word)&&!actual.hasForeignContext&&actual.highlighted==='true'&&actual.focused&&actual.links.length>0&&!actual.overflow&&actual.top>=0&&actual.top<height,actual});
   if(code==='HIS-089')await page.screenshot({path:dir+`/carrizo-${width}.png`});
  }
  const input='[data-testid=bibliography] input[type=search]';await page.click(input);await page.type(input,'HIS-118');
  await page.waitForFunction(()=>document.querySelectorAll('.bib-entry').length===1);
  const searchPass=await page.$eval('.bib-entry',e=>e.dataset.code==='HIS-118'&&e.textContent.includes('Las mujeres en la Independencia'));
  results.push({name:`${width}: buscar código nuevo`,pass:searchPass});await page.screenshot({path:dir+`/mujeres-${width}.png`});
  await page.addScriptTag({path:root+'/node_modules/axe-core/axe.min.js'});const violations=await page.evaluate(async()=> (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})));
  results.push({name:`${width}: axe ficha corregida`,pass:violations.length===0,violations});await page.close();
 }
}catch(e){results.push({name:'ejecución completa',pass:false,error:String(e.stack)})}
finally{await browser.close();results.push({name:'sin errores de página',pass:!errors.length,errors});writeFileSync(process.env.REPORT_JSON??dir+'/resultados.json',JSON.stringify({phase:'7F-C',results,failed:results.filter(r=>!r.pass).length},null,2)+'\n');console.log(results.map(({name,pass})=>({name,pass})));if(results.some(r=>!r.pass))process.exitCode=1}

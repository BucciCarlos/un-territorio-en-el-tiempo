import puppeteer from '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {mkdirSync,writeFileSync} from 'node:fs';
const root='/home/bucci/Proyectos/atlas-ensayo-e11-20261028/evidencia';mkdirSync(root+'/capturas',{recursive:true});const results=[];
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const ok=(name,pass,detail)=>{results.push({name,pass:!!pass,detail});console.log(pass?'PASS':'FAIL',name,detail??'');};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{for(const [version,port]of[['3B',5210],['5B.1',5211]])for(const width of[1440,390]){
 const p=await browser.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.setViewport({width,height:width===390?844:900,isMobile:width===390,hasTouch:width===390});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const go=async hash=>{await p.goto(`http://127.0.0.1:${port}/`+hash,{waitUntil:'networkidle0'});await p.waitForSelector('[data-ref=land]');};
 const counts={1869:291,1895:424,1914:454,1947:482,1960:508,1970:508,1980:519,1991:524,2001:533,2010:527};
 for(const year of[1869,1895,1914,1947,1960,1970,1980,1991,2001,2010]){
  await go('#p=corte-'+year);await p.waitForFunction(({year,n})=>document.querySelector('[data-testid=census-layer]')?.dataset.layerId==='division-censal-'+year&&document.querySelectorAll('[data-testid=census-layer] path[data-unit-id]').length===n,{timeout:30000},{year,n:counts[year]});
  const info=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,units:document.querySelectorAll('[data-testid=census-layer] path[data-unit-id]').length,attribution:document.querySelector('[data-testid=attribution-layer]')?.dataset.corte??null}));
  ok(`${version} ${width}: censo ${year}`,info.units===counts[year]&&info.overflow===0,info);
  if([1869,1895,1947,1960,1970,1991].includes(year)){await p.$$eval('button',es=>es.find(e=>e.textContent.includes('Encuadrar todo el corte')).click());await sleep(300);await p.screenshot({path:root+`/capturas/${version}-${width}-${year}.png`});}
 }
 for(const [year,id]of[[1869,'1869-06902'],[1895,'1895-02031'],[1960,'1960-02021'],[1960,'1960-06153'],[1970,'1970-02021']]){
  await go('#p=corte-'+year);await p.waitForSelector('[data-testid=census-layer] path');await p.$eval('[data-testid=census-details]',e=>e.click());await p.waitForSelector('input[type=search]');await p.$eval('input[type=search]',e=>e.select());await p.keyboard.press('Backspace');await p.type('input[type=search]',id.split('-')[1]);await p.waitForSelector(`button[data-unit-id="${id}"]`);await p.$eval(`button[data-unit-id="${id}"]`,e=>e.click());await p.waitForSelector('[data-testid=selected-shape]');await p.$eval('[data-testid=close-context]',e=>e.click());await sleep(450);
  const shape=await p.$eval('[data-testid=selected-shape]',e=>({commands:e.getAttribute('d').length,overflow:document.documentElement.scrollWidth-innerWidth}));ok(`${version} ${width}: selección ${id}`,shape.commands>0&&shape.overflow===0,shape);await p.screenshot({path:root+`/capturas/${version}-${width}-${id}-detalle.png`});
 }
 for(const scene of['s14','malvinas-07']){await go('#h='+scene);await p.waitForFunction(scene=>document.querySelector('[data-testid=hud]')?.dataset.sceneId===scene,{},scene);await sleep(200);ok(`${version} ${width}: ${scene} sin heredar geometría`,await p.evaluate(()=>!document.querySelector('[data-testid=attribution-layer]')&&!document.querySelector('[data-testid=census-layer]')));}
 await go('#epilogo');await p.waitForSelector('[data-testid=epilogue]');ok(`${version} ${width}: epílogo y 65 hitos`,await p.evaluate(()=>document.querySelectorAll('[data-entry-kind]').length===65));ok(`${version} ${width}: sin errores`,errors.length===0,errors);await p.close();
}}catch(e){ok('Recorrido visual completo',false,String(e.stack));}finally{await browser.close();writeFileSync(root+'/visual.json',JSON.stringify({results},null,2)+'\n');console.log('RESULTADO',results.filter(r=>r.pass).length+'/'+results.length);process.exitCode=results.every(r=>r.pass)?0:1;}

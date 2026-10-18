#!/usr/bin/env node
/** Comparación local contra la base. Conserva los umbrales previos documentados en 7-I1;
 * no reemplaza ni modifica las comprobaciones absolutas de los E2E 7A/7B. */
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const reference=process.env.REFERENCE_URL,current=process.env.BASE_URL??'http://127.0.0.1:4175/';
if(!reference)throw Error('Indicar REFERENCE_URL de una copia local inmutable del commit de referencia.');
for(const url of [reference,current]) if(!['127.0.0.1','localhost','[::1]'].includes(new URL(url).hostname))throw Error('Comparación exclusivamente local.');
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const scenarios=[{name:'escritorio-lugares',hash:'h=s01',width:1440,height:900,explore:true},{name:'escritorio-barco',hash:'h=qc-barco-iii',width:1440,height:900},{name:'movil-lugares-cpu4',hash:'h=s01',width:390,height:844,explore:true,touch:true,cpu:4}];
const referenceCommit=process.env.REFERENCE_COMMIT??'05bb89162d1a1bee2113232da5332ba3980db958';
const samples=[];
async function measure(base,scenario){
 const p=await browser.newPage();await p.setViewport({width:scenario.width,height:scenario.height,isMobile:!!scenario.touch,hasTouch:!!scenario.touch});
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
 if(scenario.cpu)await(await p.createCDPSession()).send('Emulation.setCPUThrottlingRate',{rate:scenario.cpu});
 await p.goto(base.replace(/\/?$/,'/')+'#'+scenario.hash,{waitUntil:'networkidle0'});await p.waitForSelector('[data-base=tierra]');await sleep(500);
 if(scenario.explore){await p.$eval('[data-testid=sites-toggle]',e=>e.click());await p.$eval('[data-testid=sites-explore-switch]',e=>{if(!e.checked)e.click();});await p.focus('[data-testid=sites-toggle]');await p.keyboard.press('Escape');await sleep(300);}
 await p.evaluate(()=>{window.__frames=[];window.__stop=false;let last=performance.now();const loop=t=>{window.__frames.push(t-last);last=t;if(!window.__stop)requestAnimationFrame(loop);};requestAnimationFrame(loop);});
 const initialZoom=await p.$eval('[data-testid=story-map]',e=>Number(e.dataset.zoom));let peakZoom=initialZoom;
 const box=await(await p.$('[data-testid=story-svg]')).boundingBox();
 if(scenario.touch){
  for(let i=0;i<6;i++){await p.$eval('button[aria-label="Acercar"]',e=>e.click());await sleep(110);}
  peakZoom=await p.$eval('[data-testid=story-map]',e=>Number(e.dataset.zoom));
  await p.touchscreen.touchStart(box.x+160,box.y+200);for(let i=0;i<24;i++){await p.touchscreen.touchMove(box.x+160+i*3,box.y+200+i*2);await sleep(16);}await p.touchscreen.touchEnd();
  for(let i=0;i<6;i++){await p.$eval('button[aria-label="Alejar"]',e=>e.click());await sleep(110);}
 }else{
  await p.mouse.move(box.x+box.width*.5,box.y+box.height*.3);for(let i=0;i<24;i++){await p.mouse.wheel({deltaY:-150});await sleep(16);}
  peakZoom=await p.$eval('[data-testid=story-map]',e=>Number(e.dataset.zoom));
  await p.mouse.down();for(let i=0;i<36;i++){await p.mouse.move(box.x+box.width*.5+i*6,box.y+box.height*.3+i*3);await sleep(8);}await p.mouse.up();for(let i=0;i<24;i++){await p.mouse.wheel({deltaY:150});await sleep(16);}
 }
 if(!(peakZoom>initialZoom*1.05))throw Error(`La interacción no amplió el mapa: ${scenario.name} (${initialZoom} → ${peakZoom})`);
 const frames=await p.evaluate(()=>{window.__stop=true;return window.__frames.slice(2);});await p.close();
 if(!frames.length)throw Error('Medición sin fotogramas');
 const sorted=[...frames].sort((a,b)=>a-b);return{initialZoom,peakZoom,frames:frames.length,meanMs:frames.reduce((a,b)=>a+b,0)/frames.length,p95Ms:sorted[Math.floor(sorted.length*.95)],longFrameFraction:frames.filter(f=>f>50).length/frames.length};
}
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
try{
 for(const scenario of scenarios)for(let round=0;round<3;round++)for(const version of round%2?['current','reference']:['reference','current']){
  const metric=await measure(version==='reference'?reference:current,scenario);samples.push({scenario:scenario.name,round:round+1,version,...metric});console.log(JSON.stringify(samples.at(-1)));
 }
 const comparisons=scenarios.map(s=>{
  const summary=version=>Object.fromEntries(['meanMs','p95Ms','longFrameFraction'].map(key=>[key,median(samples.filter(r=>r.scenario===s.name&&r.version===version).map(r=>r[key]))]));
  const before=summary('reference'),after=summary('current');const limits={meanMs:before.meanMs+Math.max(4,before.meanMs*.20),p95Ms:before.p95Ms+Math.max(16.7,before.p95Ms*.25),longFrameFraction:before.longFrameFraction+.05};
  return{scenario:s.name,before,after,limits,pass:after.meanMs<=limits.meanMs&&after.p95Ms<=limits.p95Ms&&after.longFrameFraction<=limits.longFrameFraction};
 });
 const report={referenceCommit,reference,current,browser:await browser.version(),method:'Tres repeticiones por versión y escenario, orden alternado, medianas. Sin otro test simultáneo. Mismos umbrales comparativos documentados antes de esta fase en FRONTEND-FASE7-I1.md; los E2E originales conservan sus umbrales absolutos.',samples,comparisons};
 writeFileSync(process.env.REPORT_JSON??'docs/fase7fb-rendimiento-comparado.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(comparisons,null,2));if(comparisons.some(c=>!c.pass))process.exitCode=1;
}finally{await browser.close();}

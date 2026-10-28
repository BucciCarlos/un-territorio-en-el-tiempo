import puppeteer from '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {writeFileSync} from 'node:fs';
const root='/home/bucci/Proyectos/atlas-ensayo-e11-20261028';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const samples=[],errors=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const q=values=>{const a=[...values].sort((a,b)=>a-b);return {median:a[Math.floor(a.length/2)],p95:a[Math.min(a.length-1,Math.ceil(a.length*.95)-1)],max:a.at(-1)};};
try {
for(const width of [1440,390]) for(let round=0;round<5;round++) for(const version of (round%2?['5B.1','3B']:['3B','5B.1'])) {
 const context=await browser.createBrowserContext(),p=await context.newPage(),cdp=await p.createCDPSession();
 await p.setViewport({width,height:width===390?844:900,hasTouch:width===390,isMobile:width===390});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:width===390?4:1});
 p.on('pageerror',e=>errors.push(String(e)));
 await p.evaluateOnNewDocument(()=>{window.__long=[];new PerformanceObserver(l=>window.__long.push(...l.getEntries().map(e=>({start:e.startTime,ms:e.duration})))).observe({entryTypes:['longtask']});});
 await p.goto(`http://127.0.0.1:${version==='3B'?5210:5211}/#p=corte-1960`,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('[data-testid=census-layer]')?.dataset.layerId==='division-censal-1960'&&document.querySelectorAll('path[data-unit-id]').length===508&&!document.querySelector('[data-testid=map-loading]'),{timeout:40000});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await p.evaluate(()=>{window.__frames=[];window.__running=true;window.__start=performance.now();let last=performance.now();const tick=t=>{window.__frames.push(t-last);last=t;if(window.__running)requestAnimationFrame(tick);};requestAnimationFrame(tick);});
 const box=await(await p.$('[data-testid=story-svg]')).boundingBox();
 const x=box.x+box.width*.7,y=box.y+box.height*(width===390?.18:.4);
 const hit=await p.evaluate(({x,y})=>{const svg=document.querySelector('[data-testid=story-svg]'),el=document.elementFromPoint(x,y);return {onMap:svg?.contains(el),tag:el?.tagName,cls:el?.getAttribute('class')};},{x,y});
 if(!hit.onMap)throw new Error('El gesto cae fuera del mapa visible: '+JSON.stringify(hit));
 const transform=()=>p.$eval('[data-testid=story-world]',e=>e.getAttribute('transform'));
 const beforeTransform=await transform();
 await p.mouse.move(x,y);await p.mouse.down();
 for(let i=0;i<36;i++){await p.mouse.move(x+Math.sin(i/8)*65,y+i);await sleep(16);}await p.mouse.up();
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const afterDrag=await transform();let duringZoom;
 for(let i=0;i<16;i++){await p.mouse.wheel({deltaY:i<8?-120:120});await sleep(24);if(i===7)duringZoom=await transform();}await sleep(450);
 if(afterDrag===beforeTransform||duringZoom===afterDrag)throw new Error('El gesto no cambió la cámara');
 const data=await p.evaluate(()=>{window.__running=false;return {frames:window.__frames.slice(2),longTasks:window.__long.filter(t=>t.start>=window.__start),layer:document.querySelector('[data-testid=census-layer]')?.dataset.layerId,units:document.querySelectorAll('path[data-unit-id]').length};});
 if(data.layer!=='division-censal-1960'||data.units!==508)throw new Error('La geometría censal desapareció');
 const sample={width,version,round,hit,beforeTransform,afterDrag,duringZoom,...data,meanMs:data.frames.reduce((a,b)=>a+b,0)/data.frames.length,frame:q(data.frames),over50:data.frames.filter(f=>f>50).length/data.frames.length};samples.push(sample);
 console.log(JSON.stringify({width,version,round,mean:sample.meanMs,p95:sample.frame.p95,over50:sample.over50,longTasks:sample.longTasks.length}));await context.close();
}
}catch(e){errors.push(String(e.stack));}
const summary=[];
for(const width of [1440,390])for(const version of ['3B','5B.1']){const rows=samples.filter(s=>s.width===width&&s.version===version);if(rows.length)summary.push({width,version,n:rows.length,meanMs:q(rows.map(s=>s.meanMs)),frameP95Ms:q(rows.map(s=>s.frame.p95)),fractionOver50:q(rows.map(s=>s.over50)),longTasks:q(rows.map(s=>s.longTasks.length))});}
writeFileSync(root+'/evidencia/fluidez-censal-1960.json',JSON.stringify({browser:await browser.version(),method:'1960 visible con 508 polígonos; 5 rondas alternadas, red local; escritorio CPU1, móvil emulado CPU4; arrastre y rueda mediante ratón sobre SVG visible con cambios de transformación verificados; rAF no equivale a FPS de dispositivo físico',summary,samples,errors},null,2)+'\n');
await browser.close();process.exitCode=errors.length?1:0;

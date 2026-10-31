/** F6C: mismo instrumento F6B; versiones y viewport parametrizados. Sin perfiles durante la medición. */
import {puppeteer,escenario,VERS,SCEN} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const reps=Number(process.argv[2]??10),out=process.argv[3];if(!out)throw Error('Falta salida');
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});
const res={schema:'f6c-perf-1',fecha:new Date().toISOString(),browser:await browser.version(),reps,viewport:[Number(process.env.PERF_WIDTH??1366),Number(process.env.PERF_HEIGHT??850)],bases:VERS,escenarios:[]};
try{for(let rep=0;rep<reps;rep++){const keys=Object.keys(VERS),rot=rep%keys.length;let orden=[...keys.slice(rot),...keys.slice(0,rot)];if(Math.floor(rep/keys.length)%2)orden.reverse();for(const sc of SCEN.filter(s=>!process.env.PERF_SCENARIOS || process.env.PERF_SCENARIOS.split(',').includes(s.id)))for(const ver of orden)res.escenarios.push({rep,...await escenario(browser,ver,sc)});console.log('rep',rep+1,'/',reps);writeFileSync(out,JSON.stringify(res));}}finally{writeFileSync(out,JSON.stringify(res));await browser.close();}

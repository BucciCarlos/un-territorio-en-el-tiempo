import {puppeteer,recorrido,anios,abrir,sleep,heap} from './instrumento.mjs';
import {writeFileSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--js-flags=--expose-gc']});const out={fecha:new Date().toISOString(),nota:'diagnósticos separados, una repetición; no sustituyen diez contextos principales',recorridos:[],anual:null,rapidos:[]};
try{
 for(const v of ['e18','previo','optimizado'])out.recorridos.push(await recorrido(browser,v,false));
 out.anual=await anios(browser,1516,2026,90);
 const {ctx,page,cdp,errs}=await abrir(browser,'http://127.0.0.1:4385/','#h=s14&fecha=1874');
 for(const years of [[1982,1890,1874],[1890,1982],[1982,1880,1878,1874],[1874,1890]]){
  await page.evaluate(async ys=>{for(const y of ys){location.hash=`#h=s14&fecha=${y}`;await new Promise(r=>setTimeout(r,8));}},years);
  const last=years.at(-1);await page.waitForFunction(y=>document.querySelector('[data-testid="story"]').dataset.consulta===`${y}-01-01..${y}-12-31`,{},last);await sleep(200);
  const state=await page.evaluate(()=>({consulta:document.querySelector('[data-testid="story"]').dataset.consulta,corte:document.querySelector('[data-testid="attribution-layer"]')?.dataset.corte??null,grupos:[...document.querySelectorAll('[data-group]')].map(e=>e.getAttribute('data-group')).sort()}));
  if(last===1982&&state.corte!==null)throw Error('Supresión perdida');if(last===1890&&state.corte!=='1895')throw Error('Portador anterior');if(last===1874&&!state.grupos.includes('1869-santa-fe'))throw Error('Grupo perdido');out.rapidos.push({years,state});
 }
 out.rapidHeap=await heap(cdp);out.errors=errs;await ctx.close();
}finally{writeFileSync(process.argv[2],JSON.stringify(out));await browser.close();}

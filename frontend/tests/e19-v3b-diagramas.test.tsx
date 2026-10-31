import {readFileSync}from'node:fs';import{resolve}from'node:path';import{describe,it,expect}from'vitest';import{render}from'@testing-library/react';
import { narrativeProcesses, processFrame } from '../src/story/mapa/narrativeProcesses';
import { layoutProcesses, NarrativeProcessLayer } from '../src/map/NarrativeProcessLayer';
import{loadRealData}from'./helpers';import{buildScenes}from'../src/story/scenes';import{earlyDiagram,EarlyProcessDiagram}from'../src/story/mapa/EarlyProcessDiagram';import{consultaDirecta}from'../src/temporal/consulta';import{acontecimientosFuturos}from'../src/story/mapa/contexto';
const d=loadRealData();const scenes=buildScenes(d.editorial!,d.narrative!,d.narrativeGeo,d.narrativeEvents,d.narrativeCorrections,d.resources);const doc=JSON.parse(readFileSync(resolve(__dirname,'../public/data/territorios/historicos.json'),'utf8'));const t=JSON.parse(readFileSync(resolve(__dirname,'../public/data/estados/tiempos.json'),'utf8'));
const diagram=(id:string,y:string)=>{const s=scenes.find(s=>s.id===id)!;const f=consultaDirecta(y).fecha!;return earlyDiagram(s,null,acontecimientosFuturos(s,f,t,null),doc,f)};
describe('V3B: vínculos esquemáticos, sin nuevas geografías ni presencias futuras',()=>{
 it.each([['s03','1550',['barco-i']],['qc-barco-ii','1551',['barco-i','barco-ii']],['qc-barco-iii','1552',['barco-ii','barco-iii']],['qc-santiago','1553',['barco-iii','santiago-del-estero']]])('%s muestra en el mapa solo el asiento o par del paso actual',(id,y,expected)=>{
   const scene=scenes.find(s=>s.id===id)!; const fecha=consultaDirecta(y).fecha!;
   const plan=narrativeProcesses({scene,fecha,focusKey:null,futuros:acontecimientosFuturos(scene,fecha,t,null),doc,historical:null});
   expect(plan.map(p=>p.sequenceSeat?.id)).toEqual(expected);
   expect(plan.map(p=>p.anchor)).toEqual((expected as string[]).map(id=>{const p=doc.asentamientos.find((a:any)=>a.id===id).ubicaciones[0].punto;return[p.lon,p.lat]}));
   expect(plan.filter(p=>p.sequenceSeat?.previous)).toHaveLength(expected.length-1);
   expect(diagram(id,y)).toBeNull();
   expect(processFrame(plan)).toMatchObject({ring:false,clase:'region_aproximada'});
   const frame=processFrame(plan)!;
   const marks=layoutProcesses(plan,([x,y])=>[600+(x-frame.center[0])*220/frame.radiusDeg,400-(y-frame.center[1])*220/frame.radiusDeg],[],[0,0,1200,800],false).marks;
   expect(marks.every(m=>m.label)).toBe(true);
   const {container}=render(<svg><NarrativeProcessLayer marks={marks}/></svg>);
   const links=container.querySelectorAll('[data-testid="schematic-transfer"]');
   expect(links).toHaveLength(expected.length-1);
   if(expected.length>1){expect(links[0]?.getAttribute('data-from')).toBe(expected[0]);expect(links[0]?.getAttribute('data-to')).toBe(expected[1]);expect(links[0]?.textContent).toMatch(/no ruta/);}
   expect(container.querySelectorAll('[data-asiento]')).toHaveLength(expected.length);
 });
 it('no reconstruye relaciones ausentes del documento público ni conserva el énfasis después de 1553',()=>{
  const scene=scenes.find(s=>s.id==='qc-santiago')!,fecha=consultaDirecta('1553').fecha!;
  const input={scene,fecha,focusKey:null,futuros:new Set<string>(),doc:{...doc,conexiones:[]},historical:null};
  expect(narrativeProcesses(input).some(p=>p.sequenceSeat)).toBe(false);
  expect(narrativeProcesses({...input,doc,fecha:consultaDirecta('1554').fecha!}).some(p=>p.sequenceSeat)).toBe(false);
  expect(narrativeProcesses({...input,doc,futuros:new Set(['6C:santiago-del-estero-1553'])})).toEqual([]);
 });
 it('las concesiones son paralelas y no se conectan como un viaje o sucesión',()=>{const p=diagram('qc-concesiones','1534')!;expect(p.kind).toBe('concesiones');expect(p.nodes.map(n=>n.id)).toEqual(['6S:T01','6S:T02']);const{container}=render(<EarlyProcessDiagram diagram={p}/>);expect(container.querySelector('line')).toBeNull();expect(p.note).toMatch(/no geográfico/);});
 it('1542 no afirma que ya se haya instalado el virrey ni localiza Lima',()=>{const p=diagram('qc-peru','1542')!;expect(p.title).toBe('Creación ≠ instalación');expect(p.nodes).toHaveLength(1);expect(p.nodes[0]?.detail).toMatch(/instalación en otro momento/);expect(p.note).toMatch(/sin sede puntual/);});
 it('ni retenciones, ni consulta sin fecha, ni un énfasis fuera de la secuencia activan el diagrama',()=>{expect(diagram('s13','1878')).toBeNull();expect(diagram('qc-santiago','1776')).toBeNull();expect(earlyDiagram(scenes[0]!,null,new Set(),doc,null)).toBeNull()});
});

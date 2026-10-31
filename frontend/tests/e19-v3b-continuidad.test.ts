import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {describe,it,expect} from 'vitest';
import {loadRealData} from './helpers';
import {buildScenes} from '../src/story/scenes';
import {narrativeProcesses} from '../src/story/mapa/narrativeProcesses';
import {capasEnConsulta,type TerritoriosDoc} from '../src/domain/territorios';
import {consultaDirecta} from '../src/temporal/consulta';
import {acontecimientosFuturos,contextoDeEscena} from '../src/story/mapa/contexto';
import {prepararDocumentos,consultarTemporal} from '../src/temporal/estadoAtlas';
const json=(p:string)=>JSON.parse(readFileSync(resolve(__dirname,'../public/data',p),'utf8'));
const data=loadRealData();const scenes=buildScenes(data.editorial!,data.narrative!,data.narrativeGeo,data.narrativeEvents,data.narrativeCorrections,data.resources);
const doc:TerritoriosDoc=json('territorios/historicos.json');const tiempos=json('estados/tiempos.json');const docs=prepararDocumentos(json('estados/estados.json'),tiempos);
function plan(id:string,year:string){const scene=scenes.find(s=>s.id===id)!;const fecha=consultaDirecta(year).fecha!;return narrativeProcesses({scene,focusKey:null,futuros:acontecimientosFuturos(scene,fecha,tiempos,null),doc,historical:capasEnConsulta(doc,fecha,contextoDeEscena(scene,null,{atribucion:false,representacion:new Map()})),geoBase:json('geo/base/base-fisica-sudamerica.json'),fecha});}
describe('V3B: anclajes conservadores y continuidad sin memoria de navegación',()=>{
 it.each([['qc-san-julian','1520'],['qc-entradas','1543'],['qc-peru','1542']])('%s tiene referencia regional sin área ni precisión puntual', (id,year)=>{const p=plan(id,year);expect(p.some(x=>x.regional)).toBe(true);expect(p.every(x=>!('geometry'in x))).toBe(true)});
 it('Almagro se representa en 1535, nunca se adelanta a las concesiones de 1534',()=>{expect(plan('qc-concesiones','1535').some(x=>x.eventId==='6R:almagro-noa-1535-1536')).toBe(true);expect(plan('qc-concesiones','1534').some(x=>x.eventId==='6R:almagro-noa-1535-1536')).toBe(false)});
 it('1982 conserva el continente aplicable y no atribuye las islas como situación uniforme',()=>{const v=consultarTemporal(consultaDirecta('1982'),null,docs,'revision','parcial-v1')!;expect(v.resultado.parcial!.grupos.some(g=>g.entidad==='cordoba')).toBe(true);expect(v.resultado.parcial!.grupos.some(g=>g.entidad==='antartida-islas')).toBe(false);expect(v.control.map(c=>c.control.agente)).toEqual(['Reino Unido','Argentina','Reino Unido']);});
});

describe('V3B: invariantes de persistencia y esquemas sin precisión inventada',()=>{
 it('los 511 años mantienen las ciudades vigentes al cambiar de escena, foco y acontecimiento',()=>{
  for(let y=1516;y<=2026;y++){
   const f=consultaDirecta(String(y)).fecha!;
   const empty={sceneId:null,eventos:new Set<string>(),entidades:new Set<string>(),lugaresEnEscena:new Set<string>(),puntosDeAcontecimiento:new Set<string>(),atribucion:false,representacion:new Map()};
   const baseline=capasEnConsulta(doc,f,empty).ciudades.filter(c=>c.estado!=='antecedente').map(c=>c.key).sort();
   for(const id of ['s03','qc-santiago','s07','malvinas-07']){
    const sc=scenes.find(s=>s.id===id)!;const ctx=contextoDeEscena(sc,sc.events[0]?.key??null,{atribucion:false,representacion:new Map()});
    expect(capasEnConsulta(doc,f,ctx).ciudades.filter(c=>c.estado!=='antecedente').map(c=>c.key).sort(),`${y}/${id}`).toEqual(baseline);
   }
  }
 });
 it('las ubicaciones abandonadas y los asientos previos no se vuelven ciudades activas permanentes',()=>{
  for(const [id,year]of [['barco-i','1552'],['barco-ii','1553'],['barco-iii','1554'],['sancti-spiritu','1530']]as const){
   const f=consultaDirecta(year).fecha!;const sc=scenes.find(s=>s.id==='s07')!;
   expect(capasEnConsulta(doc,f,contextoDeEscena(sc,null,{atribucion:false,representacion:new Map()})).ciudades.some(c=>c.asentamiento===id)).toBe(false);
  }
 });
});

import{continuityReferences}from'../src/temporal/continuityReferences';
describe('V3B: continuidad complementaria sin ensamblar portadores',()=>{
 it.each([['1885','buenos-aires',1869],['1885','salta',1869],['1944','antartida-islas',1895],['1956','antartida-islas',1947]])('%s conserva %s como referencia retrospectiva independiente', (year,entity,cut)=>{const v=consultarTemporal(consultaDirecta(String(year)),null,docs,'revision','parcial-v1')!;expect(continuityReferences(v)).toContainEqual(expect.objectContaining({entidad:entity,corte:cut}));expect(v.resultado.parcial!.grupos.some(g=>g.entidad===entity)).toBe(false);});
 it('una observación censal no se transforma en un conjunto de cortes',()=>{const v=consultarTemporal(consultaDirecta('1885'),null,docs,'revision','parcial-v1')!;v.resultado.consulta.tipo='censo';expect(continuityReferences(v)).toEqual([])});
 it('exige aplicabilidad a todo el período y respeta la supresión insular',()=>{for(const y of ['1516','1982','1995','2026'])expect(continuityReferences(consultarTemporal(consultaDirecta(y),null,docs,'revision','parcial-v1')!).some(r=>r.entidad==='antartida-islas')).toBe(false);const v=consultarTemporal(consultaDirecta('1885'),null,docs,'revision','parcial-v1')!;const d=structuredClone(v);d.parcial!.entidades.forEach(e=>e.tramos.forEach(t=>t.hasta='1885-01-01'));expect(continuityReferences(d)).toEqual([]);});
});

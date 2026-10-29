import { syntheticReview } from './publicationFixture';
import { describe, it, expect } from 'vitest';
import { loadRealData, diskFetch } from './helpers';
import { loadAtlasData } from '../src/data/loader';
import { validateNarrativeEvents } from '../src/domain/validateNarrative';
import { adaptResearchCatalog } from '../src/temporal/research';
import { validateTemporalCatalog } from '../src/temporal/validate';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
const normalized = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', "import {normalizeHistory,canonicalHistoryKey} from './scripts/lib/history.mjs'; console.log(JSON.stringify({catalog:normalizeHistory(),aliases:['6S:T08','6S:T12','6S:T09'].map(canonicalHistoryKey)}));"], {cwd:resolve(__dirname,'..'),encoding:'utf8'}));
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline, resolveTemporalHash, entryHash } from '../src/temporal/navigation';
import { buildInventory, evaluate, compose, scanLeaks, REQUIRED_SCOPES } from '../scripts/lib/publication.mjs';
import { DATA_DIR } from './helpers';
const data=loadRealData(), pkg=data.narrativeEvents!;
const scenes=buildScenes(data.editorial!,data.narrative!,data.narrativeGeo,pkg,data.narrativeCorrections,data.resources);
const entries=buildUnifiedTimeline(scenes,data);
describe('6Q-C: profundidad histórica y límites documentales',()=>{
 it('el paquete completo pasa carga e integridad sin relajar contratos',async()=>{
  expect(validateNarrativeEvents(pkg,data.narrative,data.narrativeGeo,data.editorial)).toEqual([]);
  expect(validateTemporalCatalog(adaptResearchCatalog(pkg))).toEqual([]);
  await expect(loadAtlasData('/data',diskFetch())).resolves.toBeDefined();
 });
 it('normaliza las tablas originales, conserva fuentes separadas y deduplica equivalencias explícitas',()=>{
  const n=normalized.catalog;
  expect(n.records).toHaveLength(69);expect(n.entities).toHaveLength(48);expect(n.seats).toHaveLength(8);expect(n.expeditions).toHaveLength(8);expect(n.relations).toHaveLength(31);
  expect(normalized.aliases[0]).toBe('6C:virreinato-1776');
  expect(normalized.aliases[1]).toBe('6D:h04-mayo');
  expect(normalized.aliases[2]).toBe('5D:ordenanza-intendentes-1782');
  expect(pkg.fuentes['6R:R1']!.title).not.toBe(normalized.catalog.sources['6S:S01'].title);
  expect(pkg.events['6S:T08']).toBeUndefined();expect(pkg.events['6C:mayo-1810-threshold']).toBeUndefined();
  for(const s of scenes)expect(new Set(s.events.map(e=>e.key)).size).toBe(s.events.length);
 });
 it('conserva cuatro estados Barco/Santiago con fechas anuales, sin pines ni trayectorias',()=>{
  const ids=['s03','qc-barco-ii','qc-barco-iii','qc-santiago'];
  for(const [i,id]of ids.entries()){
   const s=scenes.find(s=>s.id===id)!;expect(s.dateLine).toBe(String(1550+i));
   expect(s.continuitySteps?.map(s=>s.order)).toEqual([1,2,3,4]);
   expect(s.events).toHaveLength(1);expect(s.events[0]!.frame).toBeNull();
   expect(s.events[0]!.record.history?.representation.kind).toBe('none');
   expect(s.frame).toEqual({kind:'overview'});
  }
  const cat=adaptResearchCatalog(pkg);expect(cat.geometries).toEqual([]);expect(cat.layers).toEqual([]);
  expect(cat.relations.every(r=>r.spatialOperation==='none')).toBe(true);
  expect(cat.relations.find(r=>r.id==='relation:6R:barco-i-to-ii')!.time.eventDate!.earliest!.year).toBe(1551);
 });
 it('separa exploración, establecimiento y fundación; las ciudades no aparecen adelantadas',()=>{
  const ids=entries.map(e=>e.id);
  for(const [a,b]of [['qc-solis','qc-san-julian'],['qc-san-julian','qc-caboto'],['qc-caboto','s02'],['s02','s03'],['s03','qc-barco-ii'],['qc-barco-ii','qc-barco-iii'],['qc-barco-iii','qc-santiago'],['qc-intendencias','qc-reforma-intendencias']])expect(ids.indexOf('scene:'+a)).toBeLessThan(ids.indexOf('scene:'+b));
  expect(pkg.sceneEvents.s04).toEqual(['6C:mendoza-1561','6C:san-juan-1562']);
  expect(pkg.sceneEvents.s02).toEqual(['6C:sancti-spiritu-1527']);
 });
 it('los vínculos de Santiago distinguen relación indirecta y origen no comprobado, con actores y fuentes',()=>{
  const connections=Object.values(pkg.events).flatMap(e=>e.history?.connections??[]);
  expect(connections).toHaveLength(5);
  for(const c of connections){expect(c.origin).toBe('Santiago del Estero');expect(c.direct).toBe(false);expect(c.expeditionOrigin).toBeNull();expect(c.sourceIds.length).toBeGreaterThan(0);expect(c.actors.length).toBeGreaterThan(0);}
 });
 it('mantiene presencia indígena documental y no deriva territorios del régimen colonial',()=>{
  const p=pkg.events['6R:magallanes-san-julian-1520']!.history!.presence![0]!;
  expect(p.people).toBe('Aónikenk');expect(p.precision).toMatch(/sin sitio puntual/);expect(p.sourceIds).toEqual(['6R:R13']);
  expect(data.narrativeAreas!.publicable).toBe(false);
  expect(data.narrativeAreas!.publicacion).toBe('excluida_de_toda_compilacion_publica');
 });
 it('incorpora todas las nuevas estaciones al enlace, recarga y navegación, con diez censos intactos',()=>{
  expect(entries).toHaveLength(65);
  for(const e of entries)expect(resolveTemporalHash(entryHash(e),entries,scenes)?.id).toBe(e.id);
  expect(entries.filter(e=>e.kind==='census').map(e=>e.kind==='census'&&e.referenceYear)).toEqual([1869,1895,1914,1947,1960,1970,1980,1991,2001,2010]);
  expect(resolveTemporalHash('#h=mayo-1810-threshold',entries,scenes)?.id).toBe('event:6D:h04-mayo');
 });
 it('rechaza geometrías, fuentes ausentes y pines del Barco aun si alguien manipula el paquete',()=>{
  const p=structuredClone(pkg);const h=p.events['6R:barco-ii-1551']!.history!;
  (h.representation as any).kind='historical-point';h.relations[0]!.sourceIds=['inexistente'];
  p.events['6R:barco-ii-1551']!.cobertura={clase:'referencia_contextual',localizaciones:['santiago'],necesidad:'ancla_disponible'};
  const codes=validateNarrativeEvents(p,data.narrative,data.narrativeGeo,data.editorial).map(i=>i.code);
  expect(codes).toEqual(expect.arrayContaining(['research-geometry','research-source','research-pin']));
 });
 it('incluye detalles y cámara contextual en hashes; aprobar una escena no aprueba acontecimientos',()=>{
  const r=syntheticReview(DATA_DIR),inv=buildInventory(r);
  // E15-I: T34 ya no cita 6S:S47; el defecto se reintroduce de forma sintética y sigue detectándose.
  expect(inv.byId.get('event:6S:T34')!.problems).toEqual([]);
  const sint=syntheticReview(DATA_DIR);sint.events.events['6S:T34']!.sources.push({ref:'6S:S47',locators:[],lectura:null});
  expect(buildInventory(sint).byId.get('event:6S:T34')!.problems.join(' ')).toMatch(/fuente (ausente|sin ficha en el catálogo).*6S:S47/);
  const ledger={declaracionPublica:'Prueba sintética',aprobaciones:['component:censos','scene:qc-barco-ii'].map(id=>{const u=inv.byId.get(id)!;return {unidad:id,sha256:u.sha256,alcance:Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map(s=>[s,true])),aprobadoPor:'Prueba sintética',fecha:'2026-10-15',reconoce:u.acks};})};
  const evaluation=evaluate(inv,ledger);expect(evaluation.ok).toBe(true);
  const out=compose(r,inv,evaluation,ledger);expect(scanLeaks(out.files,inv,evaluation,r)).toEqual([]);
  const events=JSON.parse(out.files.get('narrative/eventos.json')!.toString());expect(events.events).toEqual({});
  r.events.events['6R:barco-ii-1551'].history.relations[0].description+=' cambio';
  expect(buildInventory(r).byId.get('event:6R:barco-ii-1551')!.sha256).not.toBe(inv.byId.get('event:6R:barco-ii-1551')!.sha256);
  r.story.scenes.find((s: any)=>s.id==='qc-peru').cameraContext.radiusDeg+=1;
  expect(buildInventory(r).byId.get('scene:qc-peru')!.sha256).not.toBe(inv.byId.get('scene:qc-peru')!.sha256);
 });
});

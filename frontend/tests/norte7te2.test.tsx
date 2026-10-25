/** Comparación del paquete local; no importa vectores IGN de investigación. */
import { afterEach,describe,expect,it } from 'vitest';
import { render,cleanup } from '@testing-library/react';
import { geoContains,geoMercator } from 'd3-geo';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { provincialLines } from '../src/map/provinces';
import { REFERENCE_LAYER_ID,CURRENT_REFERENCE_LAYER_ID } from '../src/history/model';
import { createTerritorialProvider } from '../src/temporal/territory';
import { TerritorialLayer,TerritorialLegend } from '../src/map/TerritorialLayer';
import { entry,fixture } from './territorial-fixture';
import { readCensusGeo } from './helpers';
const reference=JSON.parse(readFileSync(resolve(__dirname,'../public/data/geo/referencia/limites-provinciales-actuales.json'),'utf8'));
afterEach(cleanup);
describe('7T-E2 · norte contemporáneo sin recorte retrospectivo',()=>{
 it('separa el censo inicial de la silueta moderna y conserva cada tramo interprovincial de 2010',()=>{
  expect(REFERENCE_LAYER_ID).toBe('division-censal-1869');expect(CURRENT_REFERENCE_LAYER_ID).toBe('division-censal-2010');
  const full=provincialLines(readCensusGeo(2010).features).map(l=>l.map(([x,y])=>[Math.round(x*1e4)/1e4,Math.round(y*1e4)/1e4]));
  expect(reference.lines).toEqual(full);expect(reference.clippedTo).toBeNull();
  expect(reference.counts.vertices).toBe(3467); // inventario del derivado completo cotejado
  expect(reference.license.status).toBe('pending');
 });
 it('los nueve rótulos norteños pertenecen a la provincia que nombran, incluido Salta',()=>{
  const features=readCensusGeo(2010).features;
  for(const code of ['38','66','34','22','54','18','86','10','90']){
   const label=reference.labels.find((l:any)=>l.code===code);
   expect(label).toBeTruthy();expect(features.filter(f=>f.properties!.prov_cod===code).some(f=>geoContains(f,label.at))).toBe(true);
  }
  expect(reference.labels.find((l:any)=>l.code==='66').anchorMethod).toContain('unidad de la provincia');
 });
 it('al activar referencias actuales retira solo el documento anterior, conservando fecha, fuentes y reservas',async()=>{
  const f=fixture();f.geometries.g1820!.features[0]!.properties={Nombre:'Jurisdicción sintética'};
  const p=createTerritorialProvider(f);const plan=p.plan({selection:entry('1989'),revision:1,buildMode:'review',enabledLayerIds:[],currentReferenceEnabled:false})[0]!;
  const drawings=[{plan,geometryId:plan.geometries[0]!.id,fc:await p.load(plan.geometries[0]!,new AbortController().signal)}];
  const projection=geoMercator();
  const r=render(<><svg><TerritorialLayer drawings={drawings} projection={projection} currentReferenceEnabled/></svg><TerritorialLegend drawings={drawings} currentReferenceEnabled/></>);
  expect(r.container.querySelector('[data-testid=territorial-layer]')).toBeNull();
  expect(r.container).toHaveTextContent('no se superpone');expect(r.container).toHaveTextContent('1989');expect(r.container).toHaveTextContent('NO APROBADA');
  r.rerender(<><svg><TerritorialLayer drawings={drawings} projection={projection}/></svg><TerritorialLegend drawings={drawings}/></>);
  expect(r.container.querySelector('[data-testid=territorial-labels]')).toHaveTextContent('ref. 1820');
 });
});

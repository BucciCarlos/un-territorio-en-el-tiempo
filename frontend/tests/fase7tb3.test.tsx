/** Fixtures sintéticos: nunca contienen las geometrías IGN externas. */
import { describe, expect, it } from 'vitest';
import { createTerritorialProvider } from '../src/temporal/territory';
import { fixture, entry } from './territorial-fixture';
import type { TerritorialPreview } from '../src/temporal/territory';
const input = (): TerritorialPreview => {
  const f = fixture();
  for (const s of f.snapshots) {s.referenceOnly=true;s.cartographicDate=entry(s.id.slice(1)).anchor;}
  f.snapshots[1]!.cartographicDate={...entry('1820').anchor,label:'1820–1825',precision:'range',latest:entry('1825').anchor.latest};
  for (const g of f.catalog.geometries) {g.role='contextual-region';g.quality='contextual';g.validity=null;}
  f.catalog.geometries.push({...structuredClone(f.catalog.geometries[0]!),id:'g1852'});
  f.catalog.layers.push({...structuredClone(f.catalog.layers[0]!),id:'l1852',geometryIds:['g1852']});
  f.geometries.g1852=structuredClone(f.geometries.g1782!);
  f.snapshots.push({...structuredClone(f.snapshots[0]!),id:'s1852',cartographicDate:entry('1852').anchor,layerIds:['l1852'],limitations:['Fixture de dos organizaciones nominales; no control ni vigencia certificada']});
  return f;
};
const q=(date:string,census=false)=>({selection:entry(date,census),revision:1,buildMode:'review' as const,enabledLayerIds:[],currentReferenceEnabled:false});
describe('7T-B3 · continuidad de tercera referencia documental',()=>{
  it('reemplaza el documento anterior sin acumular divisiones interiores y sin anticipar formas',()=>{
    const p=createTerritorialProvider(input());
    expect(['1782','1810','1820','1825','1852','1869','1880','1884'].map(d=>p.plan(q(d)).map(x=>x.snapshot.id))).toEqual([
      ['s1782'],['s1782'],['s1782'],['s1782'],['s1852'],['s1852'],['s1852'],['s1852']]);
    expect(p.plan(q('1776'))).toEqual([]);
    expect(p.plan(q('1852-01-01'))[0]!.snapshot.id).toBe('s1820');
    expect(p.plan(q('1852-09-11'))[0]!.snapshot.id).toBe('s1820');
  });
  it('se conserva entre censo y acontecimiento, enlaces directos y navegación inversa',()=>{
    const p=createTerritorialProvider(input());
    const direct=createTerritorialProvider(input()).plan(q('1869',true));
    expect(p.plan(q('1869',true))).toEqual(direct);
    expect(p.plan(q('1880'))[0]!.snapshot.id).toBe('s1852');
    expect(p.plan(q('1810'))[0]!.snapshot.id).toBe('s1782');
    expect(p.plan(q('1869',true))).toEqual(direct);
    expect(p.plan(q('1869'))[0]!.snapshot).toEqual(direct[0]!.snapshot);
  });
  it('nunca convierte el documento en vigencia y sigue cerrado a publicación y exclusiones',()=>{
    const f=input(),p=createTerritorialProvider(f);
    expect(p.plan(q('1852'))[0]!.temporalMode).toBe('documentary-reference');
    for(const d of ['1853','1869','1880','1884']) {
      const plan=p.plan(q(d))[0]!;
      expect(plan.temporalMode).toBe('earlier-reference');expect(plan.geometries[0]!.validity).toBeNull();
      expect(plan.warnings.join(' ')).toContain('no acredita vigencia');
    }
    expect(p.plan({...q('1869'),buildMode:'public'})).toEqual([]);
    f.catalog.layers[2]!.publication.status='excluded';
    expect(createTerritorialProvider(f).plan(q('1869'))[0]!.snapshot.id).toBe('s1820');
  });
});

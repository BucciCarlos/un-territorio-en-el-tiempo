/** Solo geometrías sintéticas, no cartografía IGN. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { geoIdentity, geoMercator, type GeoProjection } from 'd3-geo';
import type { Feature, MultiPolygon } from 'geojson';
import { territorialDisplay } from '../src/map/territorialDisplay';
import { TerritorialLayer } from '../src/map/TerritorialLayer';
import { createTerritorialProvider } from '../src/temporal/territory';
import { entry, fixture } from './territorial-fixture';
afterEach(cleanup);
const ring=(x:number,y:number,w:number,h:number)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
describe('7T-E · dibujo territorial estable sin alterar las fuentes',()=>{
  it('omite componentes costeros sublegibles, preservando entidad, componente mayor y una isla legible',()=>{
    const f:Feature<MultiPolygon>={type:'Feature',properties:{synthetic:true},geometry:{type:'MultiPolygon',coordinates:[
      [ring(0,0,50,50)], [ring(60,0,1,1)], [ring(62,0,10,.2)], [ring(80,0,6,6)]
    ]}};
    const before=JSON.stringify(f);
    const result=territorialDisplay(f,geoIdentity() as unknown as GeoProjection);
    expect((result.geometry as MultiPolygon).coordinates).toHaveLength(2);
    expect((result.geometry as MultiPolygon).coordinates[1]).toEqual(f.geometry.coordinates[3]);
    expect(result.properties).toEqual(f.properties);expect(JSON.stringify(f)).toBe(before);
    // Una jurisdicción entera pequeña nunca desaparece por su tamaño.
    const tiny={...f,geometry:{...f.geometry,coordinates:[f.geometry.coordinates[1]!]}};
    expect((territorialDisplay(tiny,geoIdentity() as unknown as GeoProjection).geometry as MultiPolygon).coordinates).toHaveLength(1);
  });
  it('generaliza vértices de dibujo, mantiene cierre y extremos y conserva el original',()=>{
    const points=Array.from({length:100},(_,i)=>[i/10,0]);
    const f:Feature={type:'Feature',properties:{synthetic:true},geometry:{type:'Polygon',coordinates:[[...points,[10,10],[0,10],[0,0]]]}};
    const original=JSON.stringify(f), result=territorialDisplay(f,geoIdentity() as unknown as GeoProjection);
    if(result.geometry.type!=='Polygon')throw Error('tipo');
    const r=result.geometry.coordinates[0]!;
    expect(r.length).toBeLessThan(10);expect(r[0]).toEqual(r[r.length-1]);expect(r).toContainEqual([10,10]);expect(JSON.stringify(f)).toBe(original);
  });
  it('el zoom reutiliza trazados y centroides; cambiar proyección sí los reconstruye',async()=>{
    const provider=createTerritorialProvider(fixture());
    const plan=provider.plan({selection:entry('1810'),revision:1,buildMode:'review',enabledLayerIds:[],currentReferenceEnabled:false})[0]!;
    const fc=await provider.load(plan.geometries[0]!,new AbortController().signal),drawings=[{plan,fc,geometryId:plan.geometries[0]!.id}];
    const projection=geoMercator(), spy=vi.spyOn(projection,'stream');
    const r=render(<svg><TerritorialLayer drawings={drawings} projection={projection} scale={1}/></svg>);
    const calls=spy.mock.calls.length,path=r.container.querySelector('path')!.getAttribute('d');
    expect(calls).toBeGreaterThan(0);
    r.rerender(<svg><TerritorialLayer drawings={drawings} projection={projection} scale={5}/></svg>);
    expect(spy.mock.calls.length).toBe(calls);expect(r.container.querySelector('path')!.getAttribute('d')).toBe(path);
    const next=geoMercator().scale(200), nextSpy=vi.spyOn(next,'stream');
    r.rerender(<svg><TerritorialLayer drawings={drawings} projection={next} scale={5}/></svg>);
    expect(nextSpy).toHaveBeenCalled();expect(r.container.querySelector('path')!.getAttribute('d')).not.toBe(path);
  });
});

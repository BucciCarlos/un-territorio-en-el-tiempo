/** Solo fixtures; las geometrías IGN de investigación nunca se importan desde tests o código versionado. */
import { describe, expect, it } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { geoMercator } from 'd3-geo';
import { createTerritorialProvider } from '../src/temporal/territory';
import { TerritorialLayer, TerritorialLegend } from '../src/map/TerritorialLayer';
import { fixture, entry } from './territorial-fixture';
import { unknownDate } from '../src/temporal/time';
const contextual = () => {
  const input = fixture();
  for (const s of input.snapshots) s.referenceOnly = true;
  for (const g of input.catalog.geometries) { g.role = 'contextual-region'; g.quality = 'contextual'; g.validity = null; }
  return input;
};
const q = (date: string) => ({selection:entry(date),revision:1,buildMode:'review' as const,enabledLayerIds:[],currentReferenceEnabled:false});
afterEach(cleanup);
describe('7T-B2 · reproducción documental sin certificar vigencias',()=>{
  it('una geometría contextual no necesita vigencia inventada y nunca se rotula respaldada',()=>{
    const input=contextual();const p=createTerritorialProvider(input);
    expect(p.plan(q('1782-02-01'))[0]!.temporalMode).toBe('earlier-reference');
    expect(p.plan(q('1810'))[0]!.geometries[0]!.validity).toBeNull();
    expect(p.plan(q('1700'))).toEqual([]);
    expect(p.plan({...q('1810'),buildMode:'public'})).toEqual([]);
  });
  it('no introduce el año futuro ni transforma una referencia anual en un día preciso',()=>{
    const input=contextual();input.snapshots[0]!.cartographicDate=entry('1782').anchor;
    const p=createTerritorialProvider(input);
    expect(p.plan(q('1781'))).toEqual([]);
    expect(p.plan(q('1782'))[0]!.temporalMode).toBe('documentary-reference');
    expect(p.plan(q('1782-01-01'))).toEqual([]);
    expect(p.plan(q('1783'))[0]!.temporalMode).toBe('earlier-reference');
  });
  it('un documento 1820–1825 no se anticipa a 1820 ni a un momento incierto de 1825',()=>{
    const input=contextual(); input.snapshots[1]!.cartographicDate={label:'1820–1825',precision:'range',earliest:entry('1820').anchor.earliest,latest:entry('1825').anchor.latest};
    const p=createTerritorialProvider(input);
    expect(['1820','1825','1852','1869','1810'].map(d=>p.plan(q(d))[0]!.snapshot.id)).toEqual(['s1782','s1782','s1820','s1820','s1782']);
    expect(p.plan({...q('1820'),selection:{...entry('1820'),anchor:unknownDate('antes')}})).toEqual([]);
  });
  it('requiere la modalidad documental explícita y no acepta contextual como control efectivo',()=>{
    const input=contextual(); delete input.snapshots[0]!.referenceOnly;
    expect(createTerritorialProvider(input).plan(q('1810'))).toEqual([]);
    input.snapshots[0]!.referenceOnly=true;input.catalog.layers[0] = {...input.catalog.layers[0]!,kind:'documented-control'};
    expect(()=>createTerritorialProvider(input)).toThrow(/incompatible/);
  });
  it('renderiza nombres de origen y tipología, sin inventar una frontera nacional ni rellenar la base',async()=>{
    const input=contextual();input.geometries.g1782!.features[0]!.properties={Nombre:'Intendencia de prueba',OBJECTID:7};
    const p=createTerritorialProvider(input),plan=p.plan(q('1810'))[0]!;
    const drawings=[{plan,geometryId:'g1782',fc:await p.load(plan.geometries[0]!,new AbortController().signal)}];
    render(<><svg><TerritorialLayer drawings={drawings} projection={geoMercator()}/></svg><TerritorialLegend drawings={drawings}/></>);
    expect(screen.getByTestId('territorial-layer').querySelector('path')).toHaveAttribute('data-source-id','7');
    expect(screen.getByTestId('territorial-layer').querySelector('path')).toHaveAttribute('fill','none');
    expect(screen.getByTestId('territorial-labels')).toHaveTextContent('prueba');
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent('no acreditado');
    expect(screen.getByTestId('territorial-legend')).not.toHaveTextContent('Geometría respaldada');
  });
});

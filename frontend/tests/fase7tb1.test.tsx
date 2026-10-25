import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, act } from '@testing-library/react';
import { geoMercator } from 'd3-geo';
import { fixture, entry } from './territorial-fixture';
import { createTerritorialProvider } from '../src/temporal/territory';
import { useTerritory } from '../src/temporal/useTerritory';
import { TerritorialLayer, TerritorialLegend } from '../src/map/TerritorialLayer';
import { BuildKindContext } from '../src/story/buildMode';
import { Story } from '../src/story/Story';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline, resolveTemporalHash } from '../src/temporal/navigation';
import { initialTemporalState, temporalReducer } from '../src/temporal/state';
import { unknownDate } from '../src/temporal/time';
import type { TerritorialProvider } from '../src/temporal/territory';
import type { TimelineEntry } from '../src/temporal/model';
import { diskFetch, loadRealData } from './helpers';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const query = (date: string, census = false) => ({ selection: entry(date, census), revision: 1, buildMode: 'review' as const, enabledLayerIds: [], currentReferenceEnabled: false });
function Harness({ selection, provider, review = true }: { selection: TimelineEntry; provider: TerritorialProvider; review?: boolean }) {
  const t = useTerritory(selection, 1, review, provider);
  return <BuildKindContext.Provider value={review ? 'review' : 'public'}><svg><TerritorialLayer drawings={t.drawings} projection={geoMercator()} /></svg><TerritorialLegend drawings={t.drawings} />{t.error}</BuildKindContext.Provider>;
}

describe('7T-B1 · motor territorial, fixtures sintéticos', () => {
  it('conserva referencia entre acontecimiento, censo y otro acontecimiento; retroceder reproduce el mismo resultado', () => {
    const p = createTerritorialProvider(fixture());
    const ids = ['1812','1869','1880','1812'].map((d,i) => p.plan(query(d,i===1)).map(x => x.snapshot.id));
    expect(ids).toEqual([['s1782'],['s1820'],['s1820'],['s1782']]);
  });
  it('distingue período respaldado de referencia anterior, sin mutar vigencias ni aprobar', () => {
    const input = fixture(), before = JSON.stringify(input), p = createTerritorialProvider(input);
    expect(p.plan(query('1782-02-01'))[0]!.temporalMode).toBe('supported');
    const plan = p.plan(query('1812'))[0]!;
    expect(plan.temporalMode).toBe('earlier-reference'); expect(plan.warnings.join(' ')).toMatch(/no acredita vigencia/);
    expect(plan.layer.publication.publicable).toBe(false); expect(JSON.stringify(input)).toBe(before);
  });
  it('no anticipa geometría futura, de fecha desconocida, candidata o excluida', () => {
    const input = fixture(), p = createTerritorialProvider(input);
    expect(p.plan(query('1700'))).toEqual([]);
    expect(p.plan({ ...query('1812'), selection: { ...entry('1812'), anchor: unknownDate('sin fecha') } })).toEqual([]);
    const futureLayer=fixture(); futureLayer.catalog.layers[0]!.time.geometryValidity={ ...futureLayer.catalog.geometries[1]!.validity! };
    expect(createTerritorialProvider(futureLayer).plan(query('1812'))).toEqual([]);
    input.catalog.geometries[0]!.validity!.start = entry('1800').anchor;
    input.catalog.geometries[0]!.validity!.end = entry('1801').anchor;
    expect(createTerritorialProvider(input).plan(query('1790'))).toEqual([]);
    input.catalog.geometries[0]!.quality = 'candidate';
    expect(createTerritorialProvider(input).plan(query('1812'))).toEqual([]);
    input.catalog.geometries[0]!.quality = 'verified'; input.catalog.layers[0]!.publication.status = 'excluded';
    expect(createTerritorialProvider(input).plan(query('1812'))).toEqual([]);
  });
  it('requiere elección documental expresa para persistir y rechaza cortes ambiguos o censos reclasificados', () => {
    const input = fixture(); input.snapshots[0]!.allowEarlierReference = false;
    expect(createTerritorialProvider(input).plan(query('1812'))).toEqual([]);
    input.snapshots.push({ ...input.snapshots[0]!, id: 'duplicado' });
    expect(() => createTerritorialProvider(input)).toThrow(/ambiguos/);
    const bad = fixture(); bad.catalog.geometries[0]!.quality = 'statistical-reconstruction';
    expect(() => createTerritorialProvider(bad)).toThrow();
  });
  it('no activa cartografía de fecha anual antes del fin de su incertidumbre', () => {
    const input = fixture(); input.snapshots[0]!.cartographicDate = entry('1782').anchor;
    const p = createTerritorialProvider(input);
    expect(p.plan(query('1782-06-01'))).toEqual([]);
    expect(p.plan(query('1783'))[0]!.snapshot.id).toBe('s1782');
  });
  it('resuelve enlaces directos e historial sin utilizar el mapa visitado anteriormente', () => {
    const data = loadRealData(), scenes = buildScenes(data.editorial!,data.narrative!,data.narrativeGeo,data.narrativeEvents,data.narrativeCorrections,data.resources);
    const entries = buildUnifiedTimeline(scenes,data), p = createTerritorialProvider(fixture());
    const resolve = (hash: string) => resolveTemporalHash(hash,entries,scenes)!;
    const direct = resolve('#h=s07&e=h08-tucuman');
    let state = temporalReducer(initialTemporalState(), { type: 'select', entry: direct });
    const before = p.plan({ ...query('1812'), selection: state.selection! });
    state = temporalReducer(state,{type:'select',entry:entries.find(x=>x.kind==='census')!});
    expect(p.plan({ ...query('1869'),selection:state.selection! })[0]!.snapshot.id).toBe('s1820');
    state = temporalReducer(state,{type:'select',entry:resolve('#h=s07&e=h08-tucuman')});
    expect(p.plan({ ...query('1812'),selection:state.selection! })).toEqual(before);
  });
  it('dibuja sobre el censo con fecha, fuente y reserva; conserva jerarquía política', async () => {
    const input = fixture(); input.catalog.layers.push({ ...input.catalog.layers[0]!,id:'main',kind:'historical-boundary',geometryIds:['main-g'] });
    input.catalog.geometries.push({ ...input.catalog.geometries[0]!,id:'main-g',role:'historical-boundary' });
    input.snapshots[0]!.layerIds.push('main'); input.geometries['main-g'] = input.geometries.g1782!;
    render(<Harness selection={entry('1812',true)} provider={createTerritorialProvider(input)} />);
    await screen.findByTestId('territorial-layer');
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent('Fecha del relato: 1812');
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent('Cartografía: 1782-01-01');
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent('FIXTURE SINTÉTICO');
    const paths=screen.getByTestId('territorial-layer').querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('fill','none'); expect(paths[0]).toHaveAttribute('stroke-width','1.1'); expect(paths[1]).toHaveAttribute('stroke-width','1.8');
  });
  it('integra el proveedor en Story para un enlace censal real, sin sustituir sus datos', async () => {
    vi.stubGlobal('matchMedia', () => ({matches:true,addEventListener:()=>{},removeEventListener:()=>{}}));
    window.history.replaceState(null,'','#p=c1869');
    const data=loadRealData(), before=JSON.stringify(data);
    // Usa el ID censal real, no el supuesto ID del enlace anterior.
    window.history.replaceState(null,'','#p='+data.census!.cortes[0]!.periodId);
    render(<Story data={data} dataBase="./data/" fetchImpl={diskFetch()} territorialProvider={createTerritorialProvider(fixture())} />);
    await screen.findByTestId('territorial-layer'); await screen.findByTestId('census-layer');
    const svg=screen.getByTestId('story-svg');
    expect(svg.querySelector('[data-testid=census-layer]')!.compareDocumentPosition(svg.querySelector('[data-testid=territorial-layer]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(JSON.stringify(data)).toBe(before);
  });
  it('descarta cargas tardías y oculta inmediatamente el corte anterior al retroceder', async () => {
    const p=createTerritorialProvider(fixture()); let finish!: () => void;
    const original=p.load; p.load=vi.fn((g,signal)=>g.id==='g1820' ? new Promise<Awaited<ReturnType<typeof original>>>(resolve=>{finish=()=>{void original(g,new AbortController().signal).then(resolve);};}) : original(g,signal));
    const r=render(<Harness selection={entry('1869',true)} provider={p}/>);
    await waitFor(()=>expect(p.load).toHaveBeenCalled());
    r.rerender(<Harness selection={entry('1700')} provider={p}/>);
    await act(async()=>finish()); expect(screen.queryByTestId('territorial-layer')).toBeNull();
  });
  it('bloquea planes, cargas y render público aunque se suministre un proveedor provisional', async () => {
    const p=createTerritorialProvider(fixture()); p.load=vi.fn(p.load);
    expect(p.plan({...query('1812'),buildMode:'public'})).toEqual([]);
    render(<Harness selection={entry('1812')} provider={p} review={false}/>);
    expect(p.load).not.toHaveBeenCalled(); expect(screen.queryByTestId('territorial-layer')).toBeNull(); expect(screen.queryByTestId('territorial-legend')).toBeNull();
  });
  it('rechaza geometrías inválidas y cancelación sin modificar los originales', async () => {
    const input=fixture(), p=createTerritorialProvider(input), before=JSON.stringify(input);
    await p.load(input.catalog.geometries[0]!,new AbortController().signal); expect(JSON.stringify(input)).toBe(before);
    const ctrl=new AbortController();ctrl.abort();await expect(p.load(input.catalog.geometries[0]!,ctrl.signal)).rejects.toMatchObject({name:'AbortError'});
    input.geometries.g1782!.features[0]!.geometry={type:'Point',coordinates:[0,0]};
    await expect(createTerritorialProvider(input).load(input.catalog.geometries[0]!,new AbortController().signal)).rejects.toThrow(/inválida/);
  });
});

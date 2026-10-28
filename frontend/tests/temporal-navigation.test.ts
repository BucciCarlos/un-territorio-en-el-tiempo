import { describe, it, expect } from 'vitest';
import { buildUnifiedTimeline, declaredSceneTime, entryHash, focusEntry, resolveTemporalHash } from '../src/temporal/navigation';
import { buildScenes } from '../src/story/scenes';
import { initialTemporalState, temporalReducer } from '../src/temporal/state';
import { dayOrder } from '../src/temporal/time';
import { loadRealData } from './helpers';
const data=loadRealData();
const scenes=buildScenes(data.editorial!,data.narrative!,data.narrativeGeo,data.narrativeEvents,data.narrativeCorrections,data.resources);
const entries=buildUnifiedTimeline(scenes,data);
describe('contrato de navegación temporal unificada',()=>{
  it('conserva 54 escenas y diez censos, con 6R/6S y sin cultura al eje principal, más el epílogo como único hito editorial',()=>{
    expect(entries).toHaveLength(65); expect(new Set(entries.map((e)=>e.id)).size).toBe(65);
    expect(entries.filter((e)=>e.kind==='scene')).toHaveLength(54);
    expect(entries.filter((e)=>e.kind==='census')).toHaveLength(10);
    expect(entries.filter((e)=>e.kind==='epilogue').map((e)=>e.id)).toEqual(['epilogo:malvinas-2026']);
    expect(entries.some((e)=>e.kind==='cultural'||/6[RS]:/.test(e.id))).toBe(false);
    expect(entries.every((e)=>e.publication.publicable===false)).toBe(true);
  });
  it('ordena por inicio documentado, sin reducir ni reagrupar como censos las escenas anteriores a 1869',()=>{
    expect(entries[0]!.id).toBe('scene:s01');
    const dated=entries.slice(1,-1).flatMap((e)=>e.anchor.earliest?[dayOrder(e.anchor.earliest)]:[]); // el epílogo cierra la cronología por decisión editorial, no por orden de fecha
    expect(dated).toEqual([...dated].sort((a,b)=>a-b));
    expect(entries.findIndex((e)=>e.id==='scene:s08')).toBeLessThan(entries.findIndex((e)=>e.id==='census:corte-1869'));
    expect(entries.findIndex((e)=>e.id==='scene:s14')).toBeGreaterThan(entries.findIndex((e)=>e.id==='census:corte-1869'));
  });
  it('la fecha documental del panorama Malvinas no pasa a ser vigencia política de 1764 a 2009',()=>{
    const e=entries.find((e)=>e.id==='scene:malvinas-01')!;
    expect(e.time.sceneInterval!.start.precision).toBe('unknown');
    expect(e.time.documentDate!.label).toBe('2009'); expect(e.time.geometryValidity).toBeUndefined();
  });
  it('resuelve todos los enlaces canónicos y conserva los diez pasos de Malvinas',()=>{
    for(const e of entries) expect(resolveTemporalHash(entryHash(e),entries,scenes)?.id).toBe(e.id);
    expect(entries.filter((e)=>e.kind==='scene'&&e.sceneId.startsWith('malvinas-'))).toHaveLength(10);
    expect(resolveTemporalHash('#h=malvinas',entries,scenes)?.id).toBe('scene:malvinas-01');
  });
  it('un acontecimiento conserva fecha propia y escena de contexto sin cambiar el año censal',()=>{
    const s=scenes.find((s)=>s.id==='s08')!; const event=s.events.find((e)=>!e.retained)!;
    const e=focusEntry(s,event.key)!; expect(e.kind).toBe('event'); expect(e.time.eventDate).toBeDefined();
    expect(resolveTemporalHash(entryHash(e),entries,scenes)).toEqual(e);
    const state=temporalReducer(initialTemporalState(),{type:'select',entry:e}); expect(state.lastSceneId).toBe('s08');
  });
  it('no deduce fechas de prosa libre ni usa antecedentes como inicio del intervalo principal',()=>{
    expect(declaredSceneTime('Un documento de 1776 describe otra época').anchor.precision).toBe('unknown');
    expect(declaredSceneTime('1990–2009; antecedente de 1955').anchor.earliest!.year).toBe(1990);
    expect(declaredSceneTime('1881–1884 y después').span.end.precision).toBe('unknown');
    expect(declaredSceneTime('14 de junio de 1982–2021').span.end.precision).toBe('year');
  });
  it('los enlaces desconocidos no abren contenido no presente y la portada limpia selecciones',()=>{
    expect(resolveTemporalHash('#h=no-existe',entries,scenes)).toBeNull();
    expect(resolveTemporalHash('#h=%E0%A4%A',entries,scenes)).toBeNull();
    let s=temporalReducer(initialTemporalState(),{type:'select',entry:entries.find((e)=>e.kind==='census')!});
    s=temporalReducer(s,{type:'unit',id:'1869-99000'}); s=temporalReducer(s,{type:'cover'});
    expect(s.selection).toBeNull(); expect(s.selectedUnitId).toBeNull();
  });
  it('una compilación parcial sólo tiene entradas para las escenas del paquete filtrado',()=>{
    const subset=buildUnifiedTimeline(scenes.filter((s)=>s.id==='s02'),data);
    expect(subset.filter((e)=>e.kind==='scene')).toHaveLength(1);
    expect(resolveTemporalHash('#h=s08',subset,scenes.filter((s)=>s.id==='s02'))).toBeNull();
  });
});

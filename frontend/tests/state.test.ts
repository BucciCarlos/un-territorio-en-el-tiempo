import { describe, expect, it } from 'vitest';
import { atlasReducer, initialState, isLayerVisible } from '../src/state/atlasReducer';
import { censusUnitRows, describeMap, eventsForPeriod, filterUnits, layersForPeriod, sortUnits, sourcesForPeriod } from '../src/state/selectors';
import { loadRealData, readCensusGeo } from './helpers';
import { syntheticData } from './fixtures/synthetic';

const ids = ['a', 'b', 'c'];

describe('reducer del atlas', () => {
  it('cambiar de período limpia el evento seleccionado', () => {
    let s = initialState('a');
    s = atlasReducer(s, { type: 'selectEvent', id: 'e1' });
    expect(s.selectedEventId).toBe('e1');
    expect(s.tab).toBe('events');
    s = atlasReducer(s, { type: 'selectPeriod', id: 'b' });
    expect(s.periodId).toBe('b');
    expect(s.selectedEventId).toBeNull();
  });

  it('avanzar y retroceder respeta los extremos', () => {
    let s = initialState('a');
    s = atlasReducer(s, { type: 'step', delta: -1, periodIds: ids });
    expect(s.periodId).toBe('a');
    s = atlasReducer(s, { type: 'step', delta: 1, periodIds: ids });
    s = atlasReducer(s, { type: 'step', delta: 1, periodIds: ids });
    s = atlasReducer(s, { type: 'step', delta: 1, periodIds: ids });
    expect(s.periodId).toBe('c');
  });

  it('la elección de capas del usuario prevalece sobre el valor por defecto', () => {
    const layer = { id: 'l', defaultVisible: true };
    let s = initialState('a');
    expect(isLayerVisible(s, layer)).toBe(true);
    s = atlasReducer(s, { type: 'setLayerVisible', id: 'l', visible: false });
    expect(isLayerVisible(s, layer)).toBe(false);
    s = atlasReducer(s, { type: 'selectPeriod', id: 'b' });
    expect(isLayerVisible(s, layer)).toBe(false);
  });
});

describe('estado de unidades censales', () => {
  it('seleccionar una unidad con foco pide encuadrar; cambiar de período limpia selección y foco (los ids no son estables entre cortes)', () => {
    let s = initialState('a');
    s = atlasReducer(s, { type: 'selectUnit', id: 'u1', focus: true });
    expect(s.selectedUnitId).toBe('u1');
    expect(s.focus).toEqual({ id: 'u1', nonce: 1 });
    s = atlasReducer(s, { type: 'selectUnit', id: 'u2' });
    expect(s.focus?.id).toBe('u1'); // sin pedido de foco nuevo
    s = atlasReducer(s, { type: 'selectUnit', id: 'u2', focus: true });
    expect(s.focus?.nonce).toBe(2);
    s = atlasReducer(s, { type: 'selectPeriod', id: 'b' });
    expect(s.selectedUnitId).toBeNull();
    expect(s.focus).toBeNull();
  });

  it('mostrar la ficha abre la pestaña Unidades y la hoja', () => {
    const s = atlasReducer(initialState('a'), { type: 'showUnitPanel' });
    expect(s.tab).toBe('units');
    expect(s.sheetOpen).toBe(true);
  });
});

describe('selectores', () => {
  const data = loadRealData();

  it('las capas disponibles dependen del período', () => {
    const pre = layersForPeriod(data, 'precolonial').map((l) => l.id);
    const mid = layersForPeriod(data, 'corte-1895').map((l) => l.id);
    expect(pre).not.toContain('acontecimientos');
    expect(pre).not.toContain('reclamados-disputados');
    expect(mid).toContain('acontecimientos');
    expect(mid.length).toBeGreaterThan(pre.length);
  });

  it('la fuente censal ya está incorporada; la referencia del IGN sigue en evaluación', () => {
    const { incorporated, candidates } = sourcesForPeriod(data, 'corte-1869');
    expect(incorporated.map((s) => s.id)).toContain('conicet-deptos-censales');
    expect(candidates.map((s) => s.id)).not.toContain('conicet-deptos-censales');
    expect(candidates.map((s) => s.id)).toContain('ign-capas-sig');
  });

  it('los 10 cortes tienen capa censal; los períodos generales no', () => {
    for (const y of [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010]) {
      expect(layersForPeriod(data, `corte-${y}`).filter((l) => l.geometry).map((l) => l.id)).toEqual([`division-censal-${y}`]);
    }
    for (const id of ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad']) {
      expect(layersForPeriod(data, id).some((l) => l.geometry)).toBe(false);
    }
  });

  it('describeMap avisa que no hay cartografía histórica y cuenta acontecimientos', () => {
    const period = data.periods.find((p) => p.id === 'corte-1869')!;
    const txt = describeMap({ period, visibleLayers: [], eventsOnMap: 0, eventsTotal: 0 });
    expect(txt).toMatch(/pendiente de validación/i);
    expect(txt).toMatch(/No hay acontecimientos/);
  });

  it('describeMap nombra la capa censal, su categoría y la cantidad de unidades', () => {
    const period = data.periods.find((p) => p.id === 'corte-1869')!;
    const layer = data.layers.find((l) => l.id === 'division-censal-1869')!;
    const txt = describeMap({ period, visibleLayers: [layer], eventsOnMap: 0, eventsTotal: 0, units: 291 });
    expect(txt).toContain('División censal reconstruida');
    expect(txt).toContain('291 unidades censales');
  });

  it('con datos sintéticos, describeMap cuenta los acontecimientos ubicados', () => {
    const d = syntheticData();
    const period = d.periods.find((p) => p.id === 'virreinato')!;
    const layer = d.layers.find((l) => l.id === 'jurisdicciones-administrativas')!;
    const txt = describeMap({ period, visibleLayers: [layer], eventsOnMap: 1, eventsTotal: 2 });
    expect(txt).toContain('Jurisdicción administrativa');
    expect(txt).toContain('1 de 2');
    expect(eventsForPeriod(d, 'virreinato')).toHaveLength(2);
  });

  it('la búsqueda de unidades ignora acentos y mayúsculas y filtra por provincia actual', () => {
    const rows = censusUnitRows(readCensusGeo(1914));
    expect(filterUnits(rows, 'CORDOBA', '').every((r) => /c[oó]rdoba/i.test(r.props.nombre + (r.props.prov_nombre_actual ?? '')))).toBe(true);
    expect(filterUnits(rows, 'cordoba', '').length).toBeGreaterThan(0);
    const bsas = filterUnits(rows, '', '06');
    expect(bsas.length).toBeGreaterThan(50);
    expect(bsas.every((r) => r.props.prov_cod === '06')).toBe(true);
    expect(filterUnits(rows, 'graneros', '').map((r) => r.id)).toHaveLength(2);
    expect(filterUnits(rows, 'zzzzzz', '')).toEqual([]);
    const sorted = sortUnits(rows);
    expect(sorted).toHaveLength(rows.length);
  });
});

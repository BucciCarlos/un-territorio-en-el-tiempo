/**
 * R2-D / UX-M1 · rótulos, leyenda y móvil. jsdom no calcula el diseño: se comprueban la política de prioridad (función pura), el contrato de CSS que hace visibles las muestras
 * y los textos, y el comportamiento por fecha. Las mediciones reales (solapes, áreas táctiles, recortes) están en el informe con capturas antes/después.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { geoMercator } from 'd3-geo';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { COMPACT_LABEL, labelRect, visibleProvLabels } from '../src/story/StoryMap';
import { territorialLabelPoints } from '../src/map/TerritorialLayer';
import { createTerritorialProvider } from '../src/temporal/territory';
import { fechaLegible } from '../src/temporal/estadoAtlas';
import { fixture, entry } from './territorial-fixture';
import { diskFetch } from './helpers';

const css = readFileSync(resolve(__dirname, '../src/styles/story.css'), 'utf8');
const id = { k: 1, applyX: (x: number) => x, applyY: (y: number) => y };
const insets = { top: 0, right: 0, bottom: 0, left: 0 };

describe('prioridad de rótulos', () => {
  const boxes = [
    { name: 'Buenos Aires', at: [200, 300] as [number, number], size: 60 },
    { name: 'Córdoba', at: [150, 200] as [number, number], size: 50 },
    { name: 'Salta', at: [120, 80] as [number, number], size: 40 },
    { name: 'Chaco', at: [210, 130] as [number, number], size: 36 },
    { name: 'Jujuy', at: [140, 40] as [number, number], size: 20 },
  ];
  it('pantalla compacta: antes ningún rótulo superaba el umbral de 80 px; ahora se colocan los que caben, el menor queda fuera y ninguno se encima', () => {
    expect(COMPACT_LABEL.minSize).toBeLessThan(80);
    const compact = visibleProvLabels(boxes, id, true, insets, 390, 360);
    expect(compact.map((l) => l.name)).toEqual(['Buenos Aires', 'Córdoba', 'Salta', 'Chaco']); // Jujuy (20 px) no alcanza el umbral
    const rects = compact.map((l) => labelRect(l, COMPACT_LABEL.charW));
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) expect(rects[i]![0] < rects[j]![2] && rects[j]![0] < rects[i]![2] && rects[i]![1] < rects[j]![3] && rects[j]![1] < rects[i]![3]).toBe(false);
  });
  it('escritorio: el umbral (64 px) y el ancho estimado no cambian', () => {
    expect(visibleProvLabels(boxes, id, false, insets, 1200, 900)).toEqual([]);
    expect(visibleProvLabels([{ ...boxes[0]!, size: 70 }], id, false, insets, 1200, 900).map((l) => l.name)).toEqual(['Buenos Aires']);
  });
  it('el máximo por nivel limita el número de rótulos en pantallas compactas', () => {
    expect(visibleProvLabels(boxes, id, true, insets, 390, 360, [], { max: 2 })).toHaveLength(2);
  });
  it('lo ya colocado en un nivel superior se respeta: los nombres actuales nunca lo pisan', () => {
    const historicos = visibleProvLabels(boxes.slice(0, 1), id, true, insets, 390, 360);
    const actuales = visibleProvLabels([{ name: 'Buenos Aires · hoy', at: [200, 302], size: 60 }, { name: 'Córdoba · hoy', at: [150, 202], size: 50 }], id, true, insets, 390, 360, historicos.map((l) => labelRect(l, COMPACT_LABEL.charW)));
    expect(actuales.map((l) => l.name)).toEqual(['Córdoba · hoy']);
  });
  it('las referencias 7T aplicables reservan su lugar mediante sus propios puntos de rótulo, sin duplicar la lógica de la capa', () => {
    const p = createTerritorialProvider(fixture());
    const plan = p.plan({ selection: entry('1782-02-01'), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false })[0]!;
    const fc = { type: 'FeatureCollection' as const, features: [{ type: 'Feature' as const, properties: { Nombre: 'Intendencia de Salta' }, geometry: { type: 'Polygon' as const, coordinates: [[[-65, -30], [-64, -30], [-64, -29], [-65, -30]]] } }] };
    const pts = territorialLabelPoints([{ plan, fc, geometryId: 'g' }], geoMercator());
    expect(pts).toHaveLength(1);
    expect(pts[0]!.text).toBe('Salta');
    expect(pts[0]!.at.every(Number.isFinite)).toBe(true);
  });
});

describe('contrato de CSS móvil', () => {
  it('las muestras de la leyenda ya no se ocultan en pantallas angostas', () => {
    expect(css).not.toMatch(/\.sx\[data-wide="false"\] \.sx-sw \{ display: none; \}/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-sw \{ display: inline-block; width: 14px;/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-sw--prov, \.sx\[data-wide="false"\] \.sx-sw--base \{ height: 0;/);
  });
  it('el estado consultado puede ocupar dos líneas y las categorías van en línea (chips)', () => {
    expect(css).toMatch(/legend-estado"\] > span \{ display: -webkit-box; -webkit-line-clamp: 2;/);
    expect(css).toMatch(/\.sx-legend__row\[data-chip\] \{ display: inline-flex;/);
  });
  it('los rótulos del mapa usan un cuerpo menor en móvil y los nombres actuales siguen diferenciados (cursiva/dorado y «· hoy»)', () => {
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-attrlabels text, \.sx\[data-wide="false"\] \.sx-provlabels text \{ font-size: 9px;/);
    expect(css).toMatch(/\.sx-provlabels\[data-secondary="true"\] text \{[^}]*fill: rgb\(244 196 96/);
  });
  it('enlaces y botones de la escena tienen área táctil de 40 px en dispositivos táctiles, sin tocar el Rail', () => {
    expect(css).toMatch(/@media \(pointer: coarse\) \{[^}]*\.sx-hud__estado \.sx-link[^}]*min-height: 40px/);
    expect(css).not.toMatch(/pointer: coarse[^}]*rail-cap/);
  });
});

describe('fechas cortas para móvil', () => {
  it('un rango de la misma fecha de incertidumbre se abrevia sin elegir un día', () => {
    expect(fechaLegible('1884-10-01', '1884-10-16').corto).toBe('del 1 al 16 de octubre de 1884');
    expect(fechaLegible('1947-04-19', '1947-05-12').corto).toBe('del 19 de abril al 12 de mayo de 1947');
    expect(fechaLegible('1862-10-13', '1862-10-13').corto).toBe('13 de octubre de 1862');
  });
});

describe('rótulos por fecha en la aplicación', () => {
  function mockMedia(wide: boolean) {
    window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  }
  beforeEach(() => { window.history.replaceState(null, '', '#'); });
  afterEach(async () => { await new Promise((r) => setTimeout(r, 15)); delete (window as { matchMedia?: unknown }).matchMedia; });
  const open = async (hash: string, wide: boolean) => { mockMedia(wide); window.history.replaceState(null, '', hash); render(<App dataBase="/data" fetchImpl={diskFetch() as never} />); await screen.findByTestId(hash.startsWith('#p=') ? 'census-hud' : 'hud', {}, { timeout: 8000 }); };

  it('móvil: el censo de 1869 muestra los nombres de su época (antes, ninguno) y ningún nombre actual sin «· hoy»', async () => {
    await open('#p=corte-1869', false);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    await waitFor(() => expect(screen.getByTestId('attribution-labels').querySelectorAll('text').length).toBeGreaterThan(0));
    fireEvent.click(screen.getByTestId('toggle-limites'));
    await screen.findByTestId('census-provinces');
    const hist = [...screen.getByTestId('attribution-labels').querySelectorAll('text')].map((t) => t.textContent!.toLowerCase());
    expect(new Set(hist).size).toBe(hist.length);
    for (const t of screen.queryAllByTestId('story-province-labels').flatMap((g) => [...g.querySelectorAll('text')])) { expect(t.textContent).toMatch(/ · hoy$/); expect(hist).not.toContain(t.textContent!.replace(/ · hoy$/, '').toLowerCase()); }
  });
  /* E19 (cambio intencional): s14 tiene reconstrucción parcial; solo se rotulan las jurisdicciones dibujadas, nunca los territorios en transición. */
  it('fecha incierta (s14): solo se rotulan jurisdicciones dibujadas; ningún territorio en transición; sin rótulos territoriales de documentos', async () => {
    await open('#h=s14', false);
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const labels = [...(screen.queryByTestId('attribution-labels')?.querySelectorAll('text') ?? [])].map((t) => t.textContent!);
    for (const t of ['Formosa', 'Misiones', 'La Pampa', 'Chubut', 'Neuquén', 'Río Negro', 'Santa Cruz', 'Tierra del Fuego']) expect(labels).not.toContain(t);
    expect(screen.queryByTestId('territorial-labels')).toBeNull();
  });
  it('la leyenda móvil marca las categorías como chips y el estado usa la fecha corta', async () => {
    await open('#p=corte-1947', false);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    for (const c of ['provincia', 'territorio_nacional']) { const r = screen.getByTestId(`legend-attr-${c}`); expect(r).toHaveAttribute('data-chip', 'true'); expect(r).toHaveAttribute('data-mobile', 'true'); }
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/del 19 de abril al 12 de mayo de 1947/);
  });
  it('no se muestran rótulos de una referencia fuera de su fecha: 1970 no lleva «ref. 18xx» ni nombres de 1852', async () => {
    await open('#p=corte-1970', true);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(document.body.textContent).not.toMatch(/ref\. 1[78]\d\d|Confederación Argentina/);
  });
});

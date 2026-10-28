import { useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { EventRecord } from '../src/domain/narrativeEvents';
import { Rail } from '../src/story/Rail';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { railEventTheme, railGlyphTheme, railSceneTheme, RAIL_CHANGE_DESCRIPTION } from '../src/story/railThemes';
import { loadRealData } from './helpers';

const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(scenes, data);
const scene = (id: string) => scenes.find((s) => s.id === id)!;
const record = (extra: Partial<EventRecord> = {}): EventRecord => ({ key: 'test', id: 'test', pkg: 'test', title: 'Título sin efecto', date: '1800', state: 'candidato', review: {}, ...extra });
const ticks = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.sx-rail .sx-tick')];
function InteractiveRail() {
  const [index, setIndex] = useState(0);
  return <Rail scenes={scenes} entries={entries} activeIndex={index} onGo={setIndex} />;
}
beforeEach(() => window.history.replaceState(null, '', '/'));
afterEach(() => window.history.replaceState(null, '', '/'));

describe('clasificación conservadora de Rail', () => {
  it.each([
    ['agreement', { kind: 'acuerdo_diplomatico' }], ['law', { kind: 'norma_interna' }],
    ['conflict', { kind: 'combate' }], ['settlement', { kind: 'foundation' }],
    ['exploration', { kind: 'overland-expedition' }], ['change', { kind: 'division' }],
    ['generic', { kind: 'hecho' }],
  ] as const)('clasifica %s desde metadatos explícitos', (theme, metadata) => {
    expect(railEventTheme(record(metadata))).toBe(theme);
  });
  it('no infiere de título, fecha, capítulo ni editorialId; tampoco de children sin procedencia 6D', () => {
    for (const title of ['Batalla y guerra', 'Tratado de paz', 'Constitución', 'Fundación', 'Exploración']) {
      expect(railEventTheme(record({ title, editorialId: 'tratado-cuadrilatero-1822' }))).toBe('generic');
    }
    expect(railEventTheme(record({ children: data.narrativeEvents!.events['6D:h08-tucuman']!.children }))).toBe('generic');
    expect(railEventTheme(data.narrativeEvents!.events['6D:h08-tucuman']!)).toBe('conflict');
  });
  it('los documentos del hilo de guerra no se convierten en conflictos', () => {
    expect(railEventTheme(data.narrativeEvents!.events['6E:g0402']!)).toBe('conflict');
    expect(railEventTheme(data.narrativeEvents!.events['6E:g0403-onu']!)).toBe('law');
  });
  it('conserva genéricas las 19 escenas mixtas de la auditoría C, sin resolver un foco por mayoría', () => {
    const mixed = ['qc-concesiones', 's06', 's07', 's08', 's10', 's11', 's12', 'qc-estados', 's14', 's15', 's16', 's18',
      'malvinas-03', 's20', 'malvinas-05', 'malvinas-06', 'malvinas-07', 'malvinas-08', 'malvinas-09'];
    for (const id of mixed) expect(railSceneTheme(scene(id)), id).toBe('generic');
    for (const s of scenes) expect(railSceneTheme({ ...s, events: [...s.events].reverse() })).toBe(railSceneTheme(s));
  });
  it('exclusiones, eventos retenidos o metadatos desconocidos nunca añaden un tema inventado', () => {
    expect(railSceneTheme({ ...scene('s02'), excluded: true })).toBe('generic');
    expect(railSceneTheme({ ...scene('s02'), events: [] })).toBe('generic');
    const source = scene('s02').events[0]!;
    expect(railSceneTheme({ ...scene('s02'), events: [{ ...source, retained: true }] })).toBe('generic');
    expect(railSceneTheme({ ...scene('s02'), events: [source, { ...source, record: record() }] })).toBe('generic');
  });
  it('el fallback depende del tamaño y del dibujo, sin borrar la categoría del clasificador', () => {
    for (const size of [7, 9] as const) {
      for (const theme of ['census', 'exploration', 'change', 'law', 'generic'] as const) expect(railGlyphTheme(theme, size)).toBe(theme);
      expect(railGlyphTheme('conflict', size)).toBe('generic');
    }
    for (const theme of ['agreement', 'settlement'] as const) {
      expect(railGlyphTheme(theme, 7)).toBe('generic');
      expect(railGlyphTheme(theme, 9)).toBe(theme);
    }
    expect(railEventTheme(record({ kind: 'combate' }))).toBe('conflict');
    expect(railEventTheme(record({ kind: 'acuerdo_diplomatico' }))).toBe('agreement');
    expect(railEventTheme(record({ kind: 'foundation' }))).toBe('settlement');
  });
});

describe('Rail: activación general y comportamiento existente', () => {
  it('activa los temas por defecto en escenas homogéneas y los diez censos, sin interfaz del piloto', () => {
    const { container } = render(<InteractiveRail />);
    expect(ticks(container)).toHaveLength(65);
    expect(container.querySelectorAll('.sx-tick[data-entry-kind="census"][data-rail-glyph="census"]')).toHaveLength(10);
    expect(container.querySelectorAll('.sx-tick[data-entry-kind="epilogue"]:not([data-rail-glyph])')).toHaveLength(1); // el epílogo no usa glifos de escena ni de censo
    for (const id of ['qc-caboto', 'qc-san-julian']) expect(screen.getByTestId(`rail-${id}`)).toHaveAttribute('data-rail-glyph', 'exploration');
    expect(screen.getByTestId('rail-qc-barco-iii')).toHaveAttribute('data-rail-glyph', 'settlement');
    expect(screen.getByTestId('rail-qc-autonomias')).toHaveAttribute('data-rail-glyph', 'change');
    expect(screen.getByTestId('rail-qc-reforma-1860')).toHaveAttribute('data-rail-glyph', 'law');
    expect(screen.queryByTestId('rail-pilot-preview')).toBeNull();
    expect(container.querySelector('details, .rail-pilot')).toBeNull();
  });
  it('el antiguo parámetro no activa, desactiva ni añade ningún componente', () => {
    const snapshot = (root: HTMLElement) => ticks(root).map((t) => ({ id: t.dataset.testid, glyph: t.dataset.railGlyph,
      name: t.getAttribute('aria-label'), year: t.querySelector('.sx-tick__year')!.textContent, run: t.closest('.sx-run')!.getAttribute('data-run') }));
    const baseline = render(<InteractiveRail />); const original = snapshot(baseline.container); baseline.unmount();
    for (const query of ['/?railPilot=1', '/?railPilot=0']) {
      window.history.replaceState(null, '', query);
      const view = render(<InteractiveRail />);
      expect(snapshot(view.container)).toEqual(original);
      expect(screen.queryByTestId('rail-pilot-preview')).toBeNull();
      view.unmount();
    }
  });
  it('mantiene los 65 IDs (64 hitos previos más el epílogo) y su orden, áreas de selección estructurales y el hilo transversal de Malvinas', () => {
    const { container } = render(<InteractiveRail />);
    const items = ticks(container);
    expect(items.map((t) => t.dataset.testid)).toEqual(entries.map((e) => `rail-${e.kind === 'census' ? e.periodId : e.kind === 'scene' ? e.sceneId : e.id}`));
    expect(within(screen.getByTestId('rail')).getAllByRole('radio')).toHaveLength(65);
    expect(container.querySelectorAll('.sx-run[data-run="thread"] .sx-tick')).toHaveLength(13);
    expect(container.querySelectorAll('.sx-seg[data-chapter="cap-7"]')).toHaveLength(0);
    for (const id of ['qc-concesiones', 's06', 's07', 's08', 's10', 's11', 's12', 'qc-estados', 's14', 's15', 's16', 's18',
      'malvinas-03', 's20', 'malvinas-05', 'malvinas-06', 'malvinas-07', 'malvinas-08', 'malvinas-09']) {
      expect(screen.getByTestId(`rail-${id}`)).not.toHaveAttribute('data-rail-glyph');
    }
    for (const marker of container.querySelectorAll('.rail-glyph')) {
      expect(marker).toHaveAttribute('aria-hidden', 'true'); expect(marker).toHaveAttribute('focusable', 'false');
    }
  });
  it('no recupera escenas o acontecimientos ausentes de una selección pública reducida', () => {
    const selected = [scene('qc-caboto')];
    const subset = entries.filter((e) => e.kind === 'census' || e.kind === 'scene' && e.sceneId === 'qc-caboto');
    const { container } = render(<Rail scenes={selected} entries={subset} activeIndex={0} onGo={() => undefined} />);
    expect(ticks(container)).toHaveLength(11);
    expect(container.querySelectorAll('.rail-glyph')).toHaveLength(11);
    expect(screen.queryByTestId('rail-s02')).toBeNull();
    expect(screen.getByTestId('rail-qc-caboto')).toHaveAttribute('data-rail-glyph', 'exploration');
  });
  it('sin entradas censales también clasifica todas las escenas recibidas', () => {
    render(<Rail scenes={scenes} activeIndex={0} onGo={() => undefined} />);
    expect(screen.getByTestId('rail-qc-san-julian')).toHaveAttribute('data-rail-glyph', 'exploration');
    expect(screen.queryByTestId('rail-corte-1895')).toBeNull();
  });
  it('flechas, Home/End, Enter, selección, aria-current y foco funcionan por defecto', async () => {
    const user = userEvent.setup(); render(<InteractiveRail />);
    const first = screen.getByTestId('rail-s01'); act(() => first.focus());
    await user.keyboard('{ArrowRight}');
    const next = screen.getByTestId('rail-qc-solis');
    expect(next).toHaveFocus(); expect(next).toHaveAttribute('aria-checked', 'true'); expect(next).toHaveAttribute('aria-current', 'step');
    await user.keyboard('{End}');
    const last = within(screen.getByTestId('rail')).getAllByRole('radio').at(-1)!;
    expect(last).toHaveFocus(); expect(last).toHaveAttribute('aria-current', 'step');
    await user.keyboard('{Home}'); expect(first).toHaveFocus();
    await user.click(screen.getByTestId('rail-s02'));
    await user.keyboard('{Enter}'); expect(screen.getByTestId('rail-s02')).toHaveAttribute('aria-checked', 'true');
  });
  it('explica la bifurcación en el propio hito, conservando fecha y título como nombre accesible', () => {
    render(<InteractiveRail />);
    const tick = screen.getByTestId('rail-qc-gobernaciones');
    expect(tick).toHaveAttribute('aria-description', RAIL_CHANGE_DESCRIPTION);
    expect(tick).toHaveAttribute('title', expect.stringContaining(RAIL_CHANGE_DESCRIPTION));
    fireEvent.focus(tick);
    expect(screen.getByTestId('rail-tip')).toHaveTextContent(RAIL_CHANGE_DESCRIPTION);
    expect(tick.getAttribute('aria-label')).not.toContain(RAIL_CHANGE_DESCRIPTION);
  });
});

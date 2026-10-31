/** Regresión F6C: la reutilización espacial no retiene fechas ni elude la aplicabilidad. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import * as paths from '../src/map/attributionPaths';
import * as glyph from '../src/story/RailMarker';
import { diskFetch } from './helpers';

beforeEach(() => {
  window.matchMedia = ((media: string) => ({ matches: media.includes('prefers-reduced-motion') || media.includes('min-width: 900px'), media, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => vi.restoreAllMocks());
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); });
const groups = () => [...document.querySelectorAll('[data-group]')].map(e => e.getAttribute('data-group')).sort();

it('reutiliza los trazados entre s14/s15 sin congelar fecha, grupos, supresión ni portador al seguir navegando', async () => {
  const build = vi.spyOn(paths, 'buildAttributionPaths');
  window.history.replaceState(null, '', '#h=s14');
  render(<App dataBase="http://test.local/data/" fetchImpl={diskFetch()} />);
  await waitFor(() => expect(groups()).toEqual(['1869-antartida-islas', '1869-buenos-aires', '1869-salta']), { timeout: 8000 });
  const initial = build.mock.calls.length;
  go('#h=s15');
  await waitFor(() => expect(screen.getByTestId('story')).toHaveAttribute('data-temporal-id', 'scene:s15'));
  expect(groups()).toEqual(['1869-antartida-islas', '1869-buenos-aires', '1869-salta']);
  expect(build.mock.calls.length).toBe(initial);
  go('#h=s15&fecha=1874');
  await waitFor(() => expect(groups()).toContain('1869-santa-fe'));
  expect(build.mock.calls.length).toBeGreaterThan(initial);
  expect(screen.getByTestId('story').dataset.consulta).toBe('1874-01-01..1874-12-31');
  go('#h=s15&fecha=1982');
  await waitFor(() => expect(screen.queryByTestId('attribution-layer')).toBeNull());
  go('#h=s15&fecha=1890');
  await waitFor(() => expect(screen.getByTestId('attribution-layer')).toHaveAttribute('data-corte', '1895'));
  expect(groups().every(g => g!.startsWith('1895-'))).toBe(true);
  go('#h=s14');
  await waitFor(() => expect(groups()).toEqual(['1869-antartida-islas', '1869-buenos-aires', '1869-salta']));
});

it('no vuelve a renderizar la regla al cambiar solo el año; sí actualiza la selección y conserva los clics', async () => {
  const markers = vi.spyOn(glyph, 'RailMarker');
  window.history.replaceState(null, '', '#h=s14');
  render(<App dataBase="http://test.local/data/" fetchImpl={diskFetch()} />);
  await waitFor(() => expect(groups()).toEqual(['1869-antartida-islas', '1869-buenos-aires', '1869-salta']), { timeout: 8000 });
  const initial = markers.mock.calls.length;
  go('#h=s14&fecha=1874');
  await waitFor(() => expect(groups()).toContain('1869-santa-fe'));
  expect(markers.mock.calls.length).toBe(initial);
  expect(screen.getByTestId('rail-s14')).toHaveAttribute('aria-checked', 'true');
  fireEvent.click(screen.getByTestId('rail-s15'));
  await waitFor(() => expect(screen.getByTestId('story')).toHaveAttribute('data-temporal-id', 'scene:s15'));
  expect(screen.getByTestId('rail-s14')).toHaveAttribute('aria-checked', 'false');
  expect(screen.getByTestId('rail-s15')).toHaveAttribute('aria-checked', 'true');
  expect(markers.mock.calls.length).toBeGreaterThan(initial);
});

/**
 * Fase 7T-C — cronología horizontal arrastrable.
 * jsdom no hace disposición ni desplazamiento real: se cubre la lógica del gesto (arrastre ≠ clic), el teclado, la sincronía con la URL y las reglas de CSS.
 * El comportamiento real con mouse y dedo (320, 390, 1440) está medido en research/fase-7t-c/INFORME-7T-C.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { DRAG_THRESHOLD } from '../src/story/Rail';
import { diskFetch } from './helpers';

const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const BASE = '/data';
function mockMedia() {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash: string) => { window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={diskFetch()} />); };
/** Eventos de puntero del mouse con coordenadas (jsdom no trae PointerEvent con clientX en todas las versiones). */
const ptr = (el: Element, type: 'pointerDown' | 'pointerMove' | 'pointerUp', x: number) => {
  const ev = new MouseEvent(type.toLowerCase(), { bubbles: true, cancelable: true, clientX: x, button: 0 });
  Object.assign(ev, { pointerId: 1, pointerType: 'mouse' });
  fireEvent(el, ev);
};

describe('7T-C · arrastrar la regla', () => {
  it('es una única regla con un solo grupo de selección, y se declara arrastrable por CSS (mouse: agarrar; dedo: pan-x)', async () => {
    renderApp('#h=s10');
    const rail = await screen.findByTestId('rail', {}, { timeout: 8000 });
    expect(document.querySelectorAll('[data-testid=rail]')).toHaveLength(1);
    expect(rail.querySelectorAll('[role=radiogroup]')).toHaveLength(1);
    expect(css).toMatch(/\.sx-rail \{[^}]*touch-action: pan-x[^}]*cursor: grab/);
    expect(css).toMatch(/\.sx-rail\[data-dragging="true"\] \{[^}]*cursor: grabbing[^}]*user-select: none/);
  });

  it('un arrastre con el mouse desplaza la regla, marca data-dragging y NO cambia de escena aunque se suelte sobre un hito', async () => {
    renderApp('#h=s10');
    const rail = await screen.findByTestId('rail', {}, { timeout: 8000 });
    const hash = window.location.hash;
    const tick = screen.getByTestId('rail-s08');
    rail.scrollLeft = 500;
    ptr(rail, 'pointerDown', 300);
    ptr(rail, 'pointerMove', 300 - DRAG_THRESHOLD); // en el umbral todavía no es un arrastre
    expect(rail).not.toHaveAttribute('data-dragging');
    ptr(rail, 'pointerMove', 200);
    expect(rail).toHaveAttribute('data-dragging', 'true');
    expect(rail.scrollLeft).toBe(600); // 500 − (200 − 300)
    ptr(tick, 'pointerMove', 150); // el movimiento sobre un hito sigue siendo del arrastre
    ptr(rail, 'pointerUp', 150);
    fireEvent.click(tick); // el clic que cierra el arrastre se descarta
    expect(rail).not.toHaveAttribute('data-dragging');
    expect(window.location.hash).toBe(hash);
  });

  it('arrastre de vuelta: retrocede; y después del arrastre un clic normal vuelve a elegir el hito', async () => {
    renderApp('#h=s10');
    const rail = await screen.findByTestId('rail', {}, { timeout: 8000 });
    rail.scrollLeft = 500;
    ptr(rail, 'pointerDown', 100); ptr(rail, 'pointerMove', 300); ptr(rail, 'pointerUp', 300);
    expect(rail.scrollLeft).toBe(300);
    fireEvent.click(screen.getByTestId('rail-s08')); // clic residual del arrastre: se descarta
    expect(window.location.hash).toBe('#h=s10');
    await new Promise((r) => setTimeout(r, 5)); // el descarte caduca solo
    fireEvent.click(screen.getByTestId('rail-s08'));
    await waitFor(() => expect(window.location.hash).toBe('#h=s08'));
  });

  it('un clic sin arrastre (o con un temblor bajo el umbral) elige el hito', async () => {
    renderApp('#h=s10');
    const rail = await screen.findByTestId('rail', {}, { timeout: 8000 });
    ptr(rail, 'pointerDown', 300); ptr(rail, 'pointerMove', 300 + DRAG_THRESHOLD); ptr(rail, 'pointerUp', 300 + DRAG_THRESHOLD);
    expect(rail).not.toHaveAttribute('data-dragging');
    fireEvent.click(screen.getByTestId('rail-s08'));
    await waitFor(() => expect(window.location.hash).toBe('#h=s08'));
  });

  it('la regla no es parte del mapa: arrastrarla no puede mover el encuadre (el mapa escucha sus propios gestos, en su SVG)', async () => {
    const { container } = renderApp('#h=s10');
    const rail = await screen.findByTestId('rail', {}, { timeout: 8000 });
    expect(rail.closest('[data-testid=story-svg], .sx-map')).toBeNull();
    const svg = container.querySelector('[data-testid=story-svg]')!;
    expect(svg.contains(rail)).toBe(false);
    const before = svg.querySelector('g')?.getAttribute('transform');
    ptr(rail, 'pointerDown', 300); ptr(rail, 'pointerMove', 100); ptr(rail, 'pointerUp', 100);
    expect(svg.querySelector('g')?.getAttribute('transform')).toBe(before);
  });
});

describe('7T-C · teclado, foco y sincronía', () => {
  it('las flechas recorren los hitos, el foco acompaña, aria-checked/aria-current siguen al marcador y la URL se sincroniza', async () => {
    const user = userEvent.setup();
    renderApp('#h=s10');
    await screen.findByTestId('rail', {}, { timeout: 8000 });
    const start = screen.getByTestId('rail-s10');
    start.focus();
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(window.location.hash).not.toBe('#h=s10'));
    const active = document.querySelector<HTMLElement>('.sx-tick[aria-checked="true"]')!;
    expect(active).toHaveFocus();
    expect(active).toHaveAttribute('aria-current', 'step');
    expect(document.querySelectorAll('.sx-tick[aria-checked="true"]')).toHaveLength(1);
    expect(window.location.hash).toContain(active.dataset.testid!.replace('rail-', ''));
  });

  it('el enlace directo a un corte censal marca ese hito dentro de la misma regla', async () => {
    renderApp('#p=corte-1914');
    const tick = await screen.findByTestId('rail-corte-1914', {}, { timeout: 8000 });
    expect(tick).toHaveAttribute('aria-checked', 'true');
    expect(tick.closest('[data-run="census"]')).not.toBeNull();
  });
});

describe('7T-C · espacio reservado', () => {
  it('la franja inferior tiene fondo propio (el mapa no se transparenta bajo hitos y créditos) y la página no se desplaza horizontalmente', () => {
    expect(css).toMatch(/\.sx-rail \{ background: rgb\(4 9 16 \/ 0\.97\); border-top:/);
    expect(css).toMatch(/\.sx-rail \{ overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; \}/);
    expect(css).toMatch(/\.sx \{[^}]*overflow: hidden/);
  });
});

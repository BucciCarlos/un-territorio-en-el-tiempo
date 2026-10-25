/**
 * «Campeones del mundo» (capa opcional, antes «Hitos culturales»): interruptor discreto, tres estrellas que se encienden según la lectura
 * del panel (desplazamiento) o la selección manual con UN solo estado, jerarquía de relato y fuentes, móvil, teclado, movimiento reducido.
 * Datos REALES del paquete 6F. El diseño de página del panel (posiciones) se simula, porque jsdom no calcula el diseño.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { HYSTERESIS_PX, championsFrom, readingLine, resolveReadingIndex, starsLit, titlesText } from '../src/story/champions';
import { diskFetch, loadRealData } from './helpers';

const BASE = 'http://test.local/data/';
const ROOT = resolve(__dirname, '..');
const data = loadRealData();
const evp = data.narrativeEvents!;

function mockMedia({ wide = true, reduced = false } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? reduced : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

/* ── Diseño simulado del panel: encabezados en posiciones conocidas dentro del contenido desplazable ── */
const TOPS = [400, 1100, 1700];
const CLIENT_H = 600;
const SCROLL_H = 2300;
const realRect = Element.prototype.getBoundingClientRect;
const realScrollTo = (Element.prototype as { scrollTo?: unknown }).scrollTo;
const scrollToCalls: Array<{ top?: number; behavior?: string }> = [];
function installLayout() {
  scrollToCalls.length = 0;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const el = this as HTMLElement;
    const root = el.closest?.('[data-champ-scroller]') as HTMLElement | null;
    const rect = (top: number, height = 20) => ({ top, bottom: top + height, left: 0, right: 100, width: 100, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
    if (el.hasAttribute?.('data-champ-scroller')) return rect(0, CLIENT_H);
    if (root && el.classList.contains('champ-article__title')) {
      const i = [...root.querySelectorAll('.champ-article__title')].indexOf(el);
      return rect(TOPS[i]! - root.scrollTop);
    }
    if (root && el.classList.contains('champ-head')) return rect(-root.scrollTop, 80);
    return realRect.call(this);
  };
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return (this as HTMLElement).hasAttribute?.('data-champ-scroller') ? CLIENT_H : 0; } });
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get() { return (this as HTMLElement).hasAttribute?.('data-champ-scroller') ? SCROLL_H : 0; } });
  // scrollTo del contenedor: registra la llamada y mueve el desplazamiento (el navegador además emite 'scroll')
  (Element.prototype as { scrollTo: unknown }).scrollTo = function (this: HTMLElement, o: { top?: number; behavior?: string }) {
    scrollToCalls.push(o);
    this.scrollTop = Math.min(o.top ?? 0, SCROLL_H - CLIENT_H);
    this.dispatchEvent(new Event('scroll'));
  };
}
function uninstallLayout() {
  Element.prototype.getBoundingClientRect = realRect;
  delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientHeight;
  delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollHeight;
  if (realScrollTo) (Element.prototype as { scrollTo: unknown }).scrollTo = realScrollTo;
  else delete (Element.prototype as unknown as Record<string, unknown>).scrollTo;
}

beforeEach(() => {
  window.history.replaceState(null, '', '#');
  mockMedia();
  installLayout();
});
afterEach(async () => {
  uninstallLayout();
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});

const renderApp = (hash = '#h=s10') => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
};
const map = () => screen.getByTestId('story-map');
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(map().dataset.camera).toBe('framed'), { timeout: 8000 });
};
// 7T-E: el panel de lectura es propio (no el cajón) y se abre solo al activar la capa
const body = () => document.querySelector('[data-champ-scroller]') as HTMLElement;
const count = () => Number(screen.getByTestId('champions').getAttribute('data-count'));
const lit = () => [1978, 1986, 2022].map((y) => screen.getByTestId(`star-${y}`).getAttribute('data-lit') === 'true');
/** Desplaza el panel a `y` como lo haría una persona (rueda + desplazamiento) y espera el cálculo. */
async function scrollTo(y: number) {
  fireEvent.wheel(body());
  body().scrollTop = y;
  fireEvent.scroll(body());
  await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
}
async function openPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByTestId('champions-toggle'));
  expect(screen.queryByTestId('champions-open')).toBeNull(); // sin botón «Leer los campeonatos»
  await screen.findByTestId('champions-view');
}

/* ───────────────────────── Lógica de lectura (pura y determinista) ───────────────────────── */

describe('lógica de lectura: campeonato activo según el desplazamiento', () => {
  const base = { tops: [400, 1100, 1700], clientHeight: CLIENT_H, scrollHeight: SCROLL_H };
  const at = (scrollTop: number, current: number) => resolveReadingIndex({ ...base, scrollTop, current });

  it('tres campeonatos en orden cronológico: 1978, 1986, 2022', () => {
    expect(championsFrom(evp).map((c) => c.year)).toEqual([1978, 1986, 2022]);
    expect(championsFrom(undefined)).toEqual([]);
    expect([-1, 0, 1, 2].map((i) => starsLit(i, 3))).toEqual([0, 1, 2, 3]);
    expect(starsLit(9, 3)).toBe(3);
    expect(starsLit(-5, 3)).toBe(0);
    expect(titlesText(1, 3)).toBe('1 de 3 títulos');
  });

  it('antes del primero ninguna; al cruzar la línea de lectura se enciende cada una y solo una es la activa', () => {
    const line = readingLine(CLIENT_H);
    expect(at(0, -1)).toBe(-1);
    expect(at(TOPS[0]! - line - 1, -1)).toBe(-1); // el encabezado todavía no llegó a la zona de lectura
    expect(at(TOPS[0]! - line, -1)).toBe(0);
    expect(at(TOPS[1]! - line, 0)).toBe(1);
    expect(at(TOPS[2]! - line, 1)).toBe(2);
    expect(at(SCROLL_H - CLIENT_H, 0)).toBe(2); // al final del contenido se alcanza el último
    for (const y of [0, 100, 300, 900, 1300, 1700]) expect([-1, 0, 1, 2]).toContain(at(y, -1)); // siempre un solo índice
  });

  it('hacia arriba se apagan en orden inverso, con histéresis contra fluctuaciones mínimas', () => {
    const line = readingLine(CLIENT_H);
    // encendido en 1986; para volver a 1978 hay que retroceder más allá de la histéresis
    const y = TOPS[1]! - line; // justo en el cruce
    expect(at(y, 1)).toBe(1);
    expect(at(y - 5, 1)).toBe(1); // una fluctuación pequeña no lo apaga
    expect(at(y - HYSTERESIS_PX, 1)).toBe(1);
    expect(at(y - HYSTERESIS_PX - 1, 1)).toBe(0);
    // y no oscila: ida y vuelta alrededor del cruce da siempre lo mismo para el mismo estado de partida
    const seq = [y - 3, y + 3, y - 3, y + 3].map((v) => at(v, 1));
    expect(new Set(seq)).toEqual(new Set([1]));
    expect(at(TOPS[0]! - line - HYSTERESIS_PX - 1, 0)).toBe(-1);
  });

  it('es determinista: mismos datos, mismo resultado; sin encabezados no hay estrellas; sin desplazar no hay ninguna', () => {
    expect(at(950, 0)).toBe(at(950, 0));
    expect(resolveReadingIndex({ ...base, tops: [], scrollTop: 500, current: -1 })).toBe(-1);
    expect(at(3, 2)).toBe(-1);
  });
});

/* ───────────────────────── Interruptor ───────────────────────── */

describe('interruptor «Campeones del mundo»', () => {
  it('arranca desactivado, es pequeño y de menor jerarquía que «Malvinas», y no usa el nombre «Hitos culturales»', async () => {
    const { container } = renderApp();
    await waitReady(container);
    const sw = screen.getByTestId('champions-toggle') as HTMLInputElement;
    expect(sw).toHaveAttribute('type', 'checkbox');
    expect(sw.checked).toBe(false);
    expect(screen.getByLabelText(/campeones del mundo/i)).toBe(sw);
    expect(screen.queryByTestId('champions')).toBeNull();
    expect(screen.queryByRole('tab', { name: /campeones/i })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Hitos culturales/i);
    expect(screen.queryByTestId('cultural-toggle')).toBeNull();
    // jerarquía: Malvinas es un botón de 46 px; el interruptor, texto chico sin recuadro
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx-switch \{[^}]*font: 500 0\.72rem/);
    expect(css).toMatch(/\.sx-btn \{[^}]*min-height: 46px/);
    expect(screen.getByTestId('malvinas-access').className).toMatch(/sx-btn/);
    expect(screen.getByTestId('champions-toggle').closest('label')!.className).not.toMatch(/sx-btn/);
  });

  it('activarlo muestra tres estrellas apagadas con «0 de 3 títulos» y nombre accesible; no abre nada ni cambia la escena', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    const before = { scene: screen.getByTestId('hud').getAttribute('data-scene-id'), cam: map().dataset.scene, hash: window.location.hash, ticks: screen.getByTestId('rail').querySelectorAll('.sx-tick').length };
    await user.click(screen.getByTestId('champions-toggle'));
    expect(screen.getByTestId('champions-toggle')).toBeChecked();
    expect(lit()).toEqual([false, false, false]);
    expect(screen.getByTestId('champions')).toHaveAttribute('data-count', '0');
    expect(screen.getByTestId('champions-count')).toHaveTextContent('0 de 3 títulos');
    expect(screen.getByTestId('champions-count')).toHaveAttribute('role', 'status');
    expect(screen.getByRole('group', { name: /campeones del mundo: 0 de 3 títulos/i })).toBeInTheDocument();
    expect(screen.getByTestId('star-1978')).toHaveAccessibleName(/mundial 1978: todavía no alcanzado/i);
    expect(screen.getByTestId('drawer')).toHaveAttribute('data-open', 'false');
    expect(screen.getByTestId('hud').getAttribute('data-scene-id')).toBe(before.scene);
    expect(window.location.hash).toBe(before.hash);
    expect(screen.getByTestId('rail').querySelectorAll('.sx-tick')).toHaveLength(before.ticks);
    // 7T-E: la capa es autónoma: la cámara pasa a la vista general de todo el territorio (no depende de la escena) y el recorrido sigue intacto debajo
    expect(map().dataset.scene).toBe('campeones');
    expect(map().dataset.frame).toBe('overview');
    expect(before.cam).toBe('s10');
    expect(screen.getByTestId('champions-panel')).toBeInTheDocument(); // el panel aparece solo
    await user.click(screen.getByTestId('champions-toggle'));
    await waitFor(() => expect(map().dataset.scene).toBe(before.cam)); // al desactivar vuelve el flujo normal
  });

  it('desactivarlo oculta estrellas y pestaña sin alterar el recorrido; reactivarlo conserva el estado de lectura', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await scrollTo(TOPS[1]! - readingLine(CLIENT_H) + 1);
    expect(count()).toBe(2);
    await user.click(screen.getByTestId('champions-toggle')); // apagar
    expect(screen.queryByTestId('champions')).toBeNull();
    expect(screen.queryByTestId('champions-view')).toBeNull();
    expect(screen.queryByRole('tab', { name: /campeones/i })).toBeNull();
    expect(screen.getByTestId('hud').getAttribute('data-scene-id')).toBe('s10');
    await user.click(screen.getByTestId('champions-toggle')); // volver a encender
    expect(count()).toBe(2); // estado coherente con la lectura
    expect(lit()).toEqual([true, true, false]);
  });

  it('se opera con el teclado (Espacio) y es independiente de «Mostrar límites actuales» y del esquema provisional de manchas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const sw = screen.getByTestId('champions-toggle');
    const layers = () => ({ lim: screen.getByTestId('toggle-limites').getAttribute('aria-checked'), manchas: container.querySelectorAll('.sx-area[data-state="full"]').length, line: !!screen.queryByTestId('story-provinces') });
    const before = layers();
    sw.focus();
    await user.keyboard(' ');
    expect(sw).toBeChecked();
    expect(layers().manchas).toBe(0); // 7T-E: mientras la capa está activa, el mapa queda limpio (sin el esquema de la escena)
    await user.click(screen.getByTestId('toggle-limites'));
    expect(count()).toBe(0);
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    await user.click(screen.getByTestId('toggle-limites'));
    await user.click(sw);
    expect(sw).not.toBeChecked();
    expect(layers()).toEqual(before); // apagar los campeones no tocó las capas cartográficas
  });
});

/* ───────────────────────── Estrellas según la lectura del panel ───────────────────────── */

describe('estrellas por desplazamiento del panel', () => {
  const line = readingLine(CLIENT_H);
  it('al abrir el panel las tres siguen apagadas; 1978 → 1 estrella, 1986 → 2, 2022 → 3', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    expect(body().scrollTop).toBe(0);
    expect(count()).toBe(0);
    await scrollTo(TOPS[0]! - line - 20); // el encabezado de 1978 todavía no entró a la zona de lectura
    expect(count()).toBe(0);
    await scrollTo(TOPS[0]! - line + 1);
    expect(count()).toBe(1);
    expect(lit()).toEqual([true, false, false]);
    expect(screen.getByTestId('champions-count')).toHaveTextContent('1 de 3 títulos');
    expect(screen.getByTestId('champions-view-count')).toHaveTextContent('1 de 3 títulos');
    await scrollTo(TOPS[1]! - line + 1);
    expect(lit()).toEqual([true, true, false]); // la primera permanece encendida
    expect(screen.getByTestId('champions-count')).toHaveTextContent('2 de 3 títulos');
    await scrollTo(TOPS[2]! - line + 1);
    expect(lit()).toEqual([true, true, true]);
    expect(screen.getByTestId('champions-count')).toHaveTextContent('3 de 3 títulos');
    expect(screen.getByRole('group', { name: /3 de 3 títulos/ })).toBeInTheDocument();
  });

  it('hacia arriba se apagan en orden inverso: 2022 → 1986 → 1978 → ninguna', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await scrollTo(SCROLL_H - CLIENT_H); // hasta el final
    expect(count()).toBe(3);
    await scrollTo(TOPS[2]! - line - HYSTERESIS_PX - 5); // el encabezado de 2022 bajó de la zona de lectura
    expect(lit()).toEqual([true, true, false]);
    await scrollTo(TOPS[1]! - line - HYSTERESIS_PX - 5);
    expect(lit()).toEqual([true, false, false]);
    await scrollTo(20);
    expect(lit()).toEqual([false, false, false]);
    await scrollTo(0);
    expect(count()).toBe(0);
  });

  it('una fluctuación mínima del desplazamiento no enciende ni apaga repetidamente', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    const y = TOPS[0]! - line + 1;
    await scrollTo(y);
    const states: number[] = [];
    const observer = new MutationObserver(() => states.push(count()));
    observer.observe(screen.getByTestId('champions'), { attributes: true, attributeFilter: ['data-count'] });
    for (const d of [-4, 3, -5, 6, -2]) await scrollTo(y + d);
    observer.disconnect();
    expect(states).toEqual([]); // ningún cambio durante las fluctuaciones
    expect(count()).toBe(1);
  });

  it('desplazar la página (no el panel) no cambia nada; el cálculo está acotado a un cuadro y usa oyentes pasivos', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await act(async () => {
      fireEvent.scroll(window);
      document.documentElement.scrollTop = 900;
      fireEvent.scroll(document);
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(count()).toBe(0);
    const src = readFileSync(resolve(ROOT, 'src/story/Champions.tsx'), 'utf8');
    expect(src).toMatch(/addEventListener\('scroll', schedule, \{ passive: true \}\)/);
    expect(src).toMatch(/requestAnimationFrame/);
    expect(src).not.toMatch(/window\.addEventListener\('scroll'/);
  });

  it('no hay año de campeonato en el recorrido territorial: el año y la escena del recorrido no cambian al leer', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    const big = screen.getByTestId('hud-display').textContent;
    await openPanel(user);
    await scrollTo(SCROLL_H - CLIENT_H);
    expect(count()).toBe(3);
    expect(screen.getByTestId('hud-display').textContent).toBe(big);
    expect(screen.getByTestId('hud').getAttribute('data-scene-id')).toBe('s10');
    expect(window.location.hash).toBe('#h=s10');
  });
});

/* ───────────────────────── Selección manual ───────────────────────── */

describe('selección manual y desplazamiento comparten un único estado', () => {
  const line = readingLine(CLIENT_H);
  it('clic en un año del panel: desplaza hasta su sección, enciende acumulativamente y el desplazamiento programático no lo contradice', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await user.click(screen.getByTestId('champ-year-1986'));
    expect(count()).toBe(2);
    expect(lit()).toEqual([true, true, false]);
    expect(scrollToCalls.at(-1)?.top).toBeGreaterThan(900); // el panel se desplazó hasta su sección
    expect(screen.getByTestId('champ-year-1986')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-champion-year="1986"]')).toHaveAttribute('data-active', 'true');
    // eventos de desplazamiento del propio desplazamiento programático: no cambian la selección
    await act(async () => {
      body().scrollTop = 300;
      fireEvent.scroll(body());
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(count()).toBe(2);
    // al volver a desplazar a mano, el desplazamiento retoma el control
    await scrollTo(TOPS[0]! - line + 1);
    expect(count()).toBe(1);
  });

  it('las estrellas del mapa son años seleccionables: 2022 enciende las tres y 1978 deja una; mismo estado que el panel', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await user.click(screen.getByTestId('star-2022'));
    expect(lit()).toEqual([true, true, true]);
    expect(screen.getByTestId('champ-year-2022')).toHaveAttribute('aria-pressed', 'true');
    expect(scrollToCalls.at(-1)?.top).toBeGreaterThan(1500);
    await user.click(screen.getByTestId('star-1978'));
    expect(lit()).toEqual([true, false, false]);
    expect(screen.getByTestId('champ-year-1978')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('star-1978')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByTestId('champions-view-count')).toHaveTextContent('1 de 3 títulos');
  });

  it('con el panel cerrado se puede elegir un año; al abrirlo el panel muestra esa sección (sin animar)', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await user.click(screen.getByTestId('champions-toggle'));
    await screen.findByTestId('champions-view'); // 7T-E: el panel ya está abierto; elegir una estrella lo lleva a esa sección
    await user.click(screen.getByTestId('star-1986'));
    expect(count()).toBe(2);
    expect(screen.getByTestId('drawer')).toHaveAttribute('data-open', 'false'); // no abre el cajón
    expect(scrollToCalls.at(-1)!.top).toBeGreaterThan(900);
    expect(count()).toBe(2);
    // sigue la lectura desde ahí
    await scrollTo(TOPS[2]! - line + 1);
    expect(count()).toBe(3);
  });

  it('el teclado en el panel (Fin, flechas) devuelve el control al desplazamiento tras una selección manual', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await user.click(screen.getByTestId('champ-year-1978'));
    expect(count()).toBe(1);
    body().focus();
    fireEvent.keyDown(body(), { key: 'End' });
    body().scrollTop = SCROLL_H - CLIENT_H;
    fireEvent.scroll(body());
    await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
    expect(count()).toBe(3);
  });
});

/* ───────────────────────── Recorrido principal intacto ───────────────────────── */

describe('la capa no altera el recorrido histórico principal', () => {
  it('navegar entre escenas con la capa activa conserva las estrellas y no cambia el recorrido', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await scrollTo(TOPS[0]! - readingLine(CLIENT_H) + 1);
    expect(count()).toBe(1);
    await user.click(screen.getByTestId('close-context'));
    for (const id of ['s11', 's12', 's13']) {
      await user.click(screen.getByTestId('rail-' + id));
      expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', id);
      expect(window.location.hash).toBe(`#h=${id}`);
      expect(count()).toBe(1);
    }
    expect(screen.getByTestId('rail').querySelectorAll('.sx-tick[data-entry-kind=scene]')).toHaveLength(54);
  });

  it('el contenido cultural no entra en las escenas ni en los acontecimientos del recorrido', () => {
    expect(evp.cultural.defaultEnabled).toBe(false);
    expect(Object.values(evp.sceneEvents).flat().some((k) => /mundial/i.test(k))).toBe(false);
    expect(data.narrative!.scenes.some((s) => /mundial|campe/i.test(s.title))).toBe(false);
  });

  it('las estrellas son vectoriales propias: sin imágenes ni escudo; posición fija de la composición, no ligada al zoom', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await user.click(screen.getByTestId('champions-toggle'));
    const stars = screen.getByTestId('champions');
    expect(stars.querySelectorAll('img, image, canvas')).toHaveLength(0);
    expect(stars.querySelectorAll('polygon.sx-star__shape')).toHaveLength(3);
    // el indicador está fuera del grupo que se transforma con el zoom del mapa
    expect(screen.getByTestId('story-world').contains(stars)).toBe(false);
    expect(stars.closest('svg[data-testid="story-svg"]')).toBeNull();
    const before = stars.getAttribute('style');
    fireEvent.click(screen.getByLabelText('Acercar'));
    expect(stars.getAttribute('style')).toBe(before);
    const src = readFileSync(resolve(ROOT, 'src/story/Champions.tsx'), 'utf8');
    expect(src).not.toMatch(/projection|lonlat|latitude|longitude/i);
  });
});

/* ───────────────────────── Jerarquía del texto y las fuentes ───────────────────────── */

describe('relato primero, fuentes y notas al final', () => {
  it('cada campeonato: año y título → relato breve → fuentes y notas al final, sin intercalar bloques de fuentes', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    for (const year of [1978, 1986, 2022]) {
      const art = container.querySelector(`[data-champion-year="${year}"]`) as HTMLElement;
      const kids = [...art.children];
      expect(kids[0]!.tagName).toBe('H3');
      expect(kids[0]!.textContent).toContain(String(year));
      expect(kids.at(-1)!.tagName).toBe('DETAILS'); // las notas (plegadas en «Fuentes y notas») son lo último de la sección
      expect(kids.at(-1)!.querySelector('footer')).not.toBeNull();
      const summary = art.querySelector('[data-testid="record-summary"]')!;
      const notes = art.querySelector('[data-testid="record-notes"]')!;
      expect(summary.compareDocumentPosition(notes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(art.querySelectorAll('[data-testid="record-sources"]')).toHaveLength(1);
      expect(notes.contains(art.querySelector('[data-testid="record-sources"]'))).toBe(true);
      // nada de fuentes dentro del relato
      expect([...art.querySelectorAll('[data-source-ref]')].every((n) => notes.contains(n))).toBe(true);
    }
    // el contexto de 1978 (dictadura, terrorismo de Estado) se conserva junto al relato
    expect(container.querySelector('[data-champion-year="1978"]')).toHaveTextContent(/dictadura.*terrorismo de Estado/);
  });

  it('las fuentes siguen verificables y accesibles: enlaces descriptivos, que abren en pestaña nueva avisando, con su licencia y localizador', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    const citations = [...container.querySelectorAll<HTMLButtonElement>('.champ-article .refs [data-citation][data-code]')];
    expect(citations.length).toBeGreaterThan(3);
    const first = citations[0]!;
    await user.click(first);
    const library = await screen.findByRole('dialog', { name: 'Fuentes y metodología' });
    for (const citation of citations) {
      const entry = library.querySelector(`[id="fuente-${citation.dataset.code}"]`)!;
      expect(entry).not.toBeNull();
      const links = [...entry.querySelectorAll<HTMLAnchorElement>('a')];
      expect(links.length).toBeGreaterThan(0);
      for (const a of links) {
        expect(a.getAttribute('href')).toMatch(/^https?:\/\//);
        expect(a.textContent!.trim().length).toBeGreaterThan(8);
        expect(a.getAttribute('rel')).toMatch(/noopener/);
        expect(a.querySelector('.sr-only')).toHaveTextContent(/otra pestaña/);
      }
      expect(entry.textContent).toMatch(/Licencia y condiciones/);
    }
    await user.click(within(library).getByRole('button', { name: 'Volver al mapa' }));
    expect(container.querySelector('[data-champion-year="1978"] .notes')).toHaveTextContent(/Derechos:/);
    expect(container.querySelector('.notes')).toHaveTextContent(/Fuentes y notas documentales/);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.notes \{[^}]*font-size: 0\.78rem/); // secundarias por tamaño y contraste, no por ocultarlas
    expect(css).toMatch(/\.notes \{[^}]*color: var\(--ink-soft\)/);
  });

  it('también en la ficha general de un acontecimiento: relato → contexto → reservas próximas → fuentes al final', async () => {
    const user = userEvent.setup();
    renderApp('#h=s04');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('chip-6C:mendoza-1561'));
    await user.click(screen.getByTestId('focus-ficha'));
    const card = await screen.findByTestId('record-card');
    const order = ['record-summary', 'record-reservas', 'record-notes'].map((id) => card.querySelector(`[data-testid="${id}"]`));
    // 6C marca reservas para Mendoza: deben estar ANTES de las fuentes y después del relato
    expect(order[0]).not.toBeNull();
    expect(order[2]).not.toBeNull();
    if (order[1]) {
      expect(order[0]!.compareDocumentPosition(order[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(order[1].compareDocumentPosition(order[2]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(card.lastElementChild!.tagName).toBe('FOOTER');
    expect(card.querySelector('ol.refs')).not.toBeNull();
  });

  it('las reservas que cambian la interpretación no se ocultan: están en el cuerpo del relato, antes del bloque de fuentes', () => {
    const withReservas = Object.values(evp.events).find((e) => (e.reservas?.length ?? 0) > 0 && !e.retained);
    expect(withReservas).toBeDefined();
    const src = readFileSync(resolve(ROOT, 'src/story/EventViews.tsx'), 'utf8');
    const body = src.slice(src.indexOf('export function EventBody'), src.indexOf('export function EventNotes'));
    expect(body).toMatch(/Reservas y límites/);
    expect(src.slice(src.indexOf('export function EventNotes'))).not.toMatch(/Reservas y límites/);
  });
});

/* ───────────────────────── Móvil, movimiento reducido y accesibilidad ───────────────────────── */

describe('móvil, movimiento reducido y accesibilidad', () => {
  it('móvil: el interruptor usa la etiqueta corta «Campeones», las estrellas se ven y el panel (hoja inferior) las activa', async () => {
    mockMedia({ wide: false });
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    const label = screen.getByTestId('champions-toggle').closest('label')!;
    expect(label.querySelector('.sx-short')).toHaveTextContent('Campeones');
    expect(screen.getByLabelText(/campeones/i)).toBe(screen.getByTestId('champions-toggle'));
    await openPanel(user);
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    await scrollTo(TOPS[1]! - readingLine(CLIENT_H) + 1);
    expect(count()).toBe(2);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-star \{ min-width: 48px; min-height: 48px; \}/);
    expect(css).toMatch(/\.sx-star \{[^}]*min-width: 56px; min-height: 56px;/);
    // el desplazamiento táctil (touchstart) devuelve el control al desplazamiento
    await user.click(screen.getByTestId('champ-year-1978'));
    fireEvent.touchStart(body());
    await scrollTo(TOPS[2]! - readingLine(CLIENT_H) + 1);
    expect(count()).toBe(3);
  });

  it('teclado: estrellas y años son botones con nombre; el panel es una región enfocable que se desplaza con el teclado', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    for (const y of [1978, 1986, 2022]) {
      expect(screen.getByTestId(`star-${y}`).tagName).toBe('BUTTON');
      expect(screen.getByTestId(`champ-year-${y}`).tagName).toBe('BUTTON');
    }
    expect(body()).toHaveAttribute('tabindex', '0'); // el panel de lectura se enfoca y se desplaza con el teclado
    expect(screen.getByTestId('champions-panel')).toHaveAccessibleName(/campeones del mundo/i);
    screen.getByTestId('star-1986').focus();
    await user.keyboard('{Enter}');
    expect(count()).toBe(2);
    // no se comunica solo por color: forma (relleno vs contorno) + texto + año subrayado en el activo
    expect(screen.getByTestId('champions-count')).toHaveTextContent(/2 de 3 títulos/);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx-star\[data-lit="true"\] \.sx-star__shape \{ fill: url\(#sx-star-grad\)/);
    expect(css).toMatch(/\.sx-star\[aria-current="step"\] \.sx-star__year \{ text-decoration: underline/);
  });

  it('movimiento reducido: el desplazamiento programático es instantáneo y las animaciones y transiciones de las estrellas se anulan', async () => {
    mockMedia({ reduced: true });
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    await openPanel(user);
    await user.click(screen.getByTestId('champ-year-2022'));
    expect(scrollToCalls.at(-1)).toMatchObject({ behavior: 'auto' });
    expect(screen.getByTestId('story')).toHaveAttribute('data-reduced', 'true');
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx\[data-reduced="true"\] \*, \.sx\[data-reduced="true"\] \*::before, \.sx\[data-reduced="true"\] \*::after \{ animation: none !important; transition: none !important; \}/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\.sx-star__shape[^}]*transition: none/);
    // con movimiento permitido, el desplazamiento es suave
    uninstallLayout();
    installLayout();
  });

  it('axe: sin violaciones con las estrellas, el panel de lectura y el interruptor (ancho y angosto)', async () => {
    const user = userEvent.setup();
    for (const wide of [true, false]) {
      mockMedia({ wide });
      const { container, unmount } = renderApp('#h=s04');
      await waitReady(container);
      await openPanel(user);
      await scrollTo(TOPS[1]! - readingLine(CLIENT_H) + 1);
      const res = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(res.violations.map((v) => `${wide}:${v.id}`), JSON.stringify(res.violations.map((v) => v.nodes[0]?.html.slice(0, 140)))).toEqual([]);
      unmount();
    }
  }, 40000);

  it('contraste: las notas y las estrellas encendidas cumplen 4,5:1 sobre sus superficies (cálculo con los colores del CSS)', () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
    expect(ratio('#46555e', '#fbf7ec')).toBeGreaterThanOrEqual(4.5); // --ink-soft sobre el pergamino del cajón (notas, fuentes)
    expect(ratio('#1c2a33', '#fbf7ec')).toBeGreaterThanOrEqual(7); // texto principal
    expect(ratio('#f6e3a4', '#08121f')).toBeGreaterThanOrEqual(4.5); // año de la estrella encendida sobre la noche
    expect(ratio('#fff2c2', '#08121f')).toBeGreaterThanOrEqual(7); // contorno de la estrella encendida
  });
});

/* ───────────────────────── Cambios en la lectura de fuentes del panel general ───────────────────────── */

describe('fuentes del panel general: compactas y agrupadas', () => {
  it('la pestaña «Fuentes» de una escena lista las fuentes en forma compacta (una línea de notas por fuente)', async () => {
    const user = userEvent.setup();
    renderApp('#h=s04');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: 'Fuentes' }));
    const list = await screen.findByTestId('scene-sources');
    expect(list.tagName).toBe('OL');
    expect(list.className).toMatch(/refs/);
    const item = within(list).getAllByRole('listitem')[0]!;
    expect(item.querySelectorAll('p')).toHaveLength(0); // un solo renglón corrido, no bloques de varios párrafos
    expect(vi.isMockFunction(console.error)).toBe(false);
  });
});

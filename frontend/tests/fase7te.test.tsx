/**
 * Fase 7T-E — «Campeones del mundo» como capa autónoma: Argentina completa, tres estrellas flotantes sin cápsula, panel compacto que aparece solo.
 * La lógica de encendido por lectura sigue cubierta por campeones.test.tsx. Las medidas reales (1440, 390, 320) están en research/fase-7t-e/INFORME-7T-E.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { diskFetch } from './helpers';

const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const champSrc = readFileSync(resolve(__dirname, '..', 'src/story/Champions.tsx'), 'utf8');
const BASE = '/data';
function mockMedia({ wide = true } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash: string) => { window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={diskFetch()} />); };
const ready = (c: HTMLElement) => waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });

describe('7T-E · la capa es autónoma del año y de la escena', () => {
  it('al activarla: vista general de todo el territorio, panel abierto sin botón «Leer los campeonatos» y el recorrido intacto debajo', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s11');
    await ready(container);
    const sceneBefore = screen.getByTestId('hud').getAttribute('data-scene-id');
    await user.click(screen.getByTestId('champions-toggle'));
    const map = screen.getByTestId('story-map');
    expect(map.dataset.scene).toBe('campeones');
    expect(map.dataset.frame).toBe('overview');
    expect(await screen.findByTestId('champions-panel')).toBeInTheDocument();
    expect(screen.queryByTestId('champions-open')).toBeNull();
    expect(screen.queryByText(/Leer los campeonatos|Leer\s+los campeonatos/)).toBeNull();
    expect(screen.getByTestId('champions-view-count')).toHaveTextContent('0 de 3 títulos');
    expect(window.location.hash).toBe('#h=s11');
    expect(screen.getByTestId('hud').getAttribute('data-scene-id')).toBe(sceneBefore);
    expect(screen.getByTestId('story')).toHaveAttribute('data-champions', 'true');
  });

  it('mientras está activa no se ve nada atado a la escena (ciudades, ficha de región, lugares, territorio de época) y al apagarla vuelve', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s11');
    await ready(container);
    await waitFor(() => expect(container.querySelector('[data-testid=story-settlements]')).not.toBeNull());
    await user.click(screen.getByTestId('champions-toggle'));
    await waitFor(() => expect(container.querySelector('[data-testid=story-settlements]')).toBeNull());
    expect(container.querySelector('[data-testid=territorial-layer]')).toBeNull();
    expect(container.querySelectorAll('.sx-evicon, .sx-site')).toHaveLength(0);
    await user.click(screen.getByTestId('champions-toggle'));
    await waitFor(() => expect(container.querySelector('[data-testid=story-settlements]')).not.toBeNull());
    expect(screen.queryByTestId('champions-panel')).toBeNull();
    expect(screen.queryByTestId('champions')).toBeNull();
    expect(screen.getByTestId('story-map').dataset.scene).toBe('s11');
  });

  it('en un corte censal la capa también encuadra todo el territorio sin su malla y se apaga volviendo al corte', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#p=corte-1914');
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(454), { timeout: 8000 });
    await user.click(screen.getByTestId('champions-toggle'));
    expect(screen.getByTestId('story-map').dataset.frame).toBe('overview');
    expect(await screen.findByTestId('champions-panel')).toBeInTheDocument();
    await user.click(screen.getByTestId('champions-toggle'));
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(454));
    expect(window.location.hash).toBe('#p=corte-1914');
  });

  it('la lectura ya no es una pestaña del cajón: el cajón conserva el interruptor en «Mapa y límites»', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s11');
    await ready(container);
    await user.click(screen.getByTestId('open-context'));
    expect(screen.queryByRole('tab', { name: 'Campeones' })).toBeNull();
    await user.click(screen.getByRole('tab', { name: /mapa y límites/i }));
    expect(screen.getByTestId('champions-switch')).toHaveAttribute('aria-checked', 'false');
  });
});

describe('7T-E · estrellas flotantes y panel compacto', () => {
  it('las estrellas no tienen cápsula ni recuadro, son más grandes, no usan imágenes ni el escudo de ninguna asociación y siguen siendo botones con nombre', async () => {
    const bar = css.match(/\.sx-champ__bar \{[^}]*\}/)![0];
    expect(bar).not.toMatch(/background|border|backdrop|padding/);
    expect(css).toMatch(/\.sx-star__svg \{ width: 54px; height: 54px;/);
    expect(css).toMatch(/\.sx-star \{[^}]*min-width: 56px; min-height: 56px;/);
    expect(champSrc).not.toMatch(/<image|<img|\.png|\.jpe?g|\.svg['"]/); // solo vectorial propio
    const { container } = renderApp('#h=s10');
    await ready(container);
    await userEvent.setup().click(screen.getByTestId('champions-toggle'));
    for (const y of [1978, 1986, 2022]) expect(screen.getByTestId(`star-${y}`).tagName).toBe('BUTTON');
    expect(screen.getByTestId('champions').querySelectorAll('.sx-star')).toHaveLength(3);
    expect(screen.getByTestId('champions-count')).toHaveTextContent('0 de 3 títulos');
  });

  it('el panel es oscuro e integrado, ocupa poco y en pantallas anchas se coloca a la derecha del mapa, sobre el Atlántico', async () => {
    const panel = css.match(/\.sx-champ-panel \{[^}]*\}/)![0];
    expect(panel).toMatch(/background: rgb\(6 14 25/);
    expect(css).toMatch(/\.sx\[data-wide="true"\] \.sx-champ-panel \{[^}]*width: 300px/);
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await ready(container);
    await user.click(screen.getByTestId('champions-toggle'));
    const el = await screen.findByTestId('champions-panel');
    expect(el.style.maxHeight).not.toBe('');
    expect(parseInt(el.style.maxHeight, 10)).toBeLessThanOrEqual(510);
    expect(parseInt(el.style.width, 10)).toBeLessThanOrEqual(330);
  });

  it('en pantallas angostas el panel ocupa el lugar del texto de la escena (que se retira solo mientras dura la capa)', async () => {
    expect(css).toMatch(/\.sx\[data-champions="true"\]\[data-wide="false"\] \.sx-hud/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-champ-panel \{[^}]*max-height: 28dvh/);
    mockMedia({ wide: false });
    const { container } = renderApp('#h=s10');
    await ready(container);
    await userEvent.setup().click(screen.getByTestId('champions-toggle'));
    expect(await screen.findByTestId('champions-panel')).toBeInTheDocument();
    expect(screen.getByTestId('story')).toHaveAttribute('data-champions', 'true');
  });

  it('contenido del panel: encabezado con «n de 3 títulos», años 1978/1986/2022, texto del campeonato activo y fuentes plegadas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await ready(container);
    await user.click(screen.getByTestId('champions-toggle'));
    const view = await screen.findByTestId('champions-view');
    expect(view.querySelector('.champ-head__title')).toHaveTextContent('Campeones del mundo');
    for (const y of [1978, 1986, 2022]) expect(screen.getByTestId(`champ-year-${y}`)).toBeInTheDocument();
    expect(view.querySelectorAll('.champ-article')).toHaveLength(3);
    expect(view.querySelectorAll('details.champ-notes > footer, details.champ-notes footer').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByTestId('cultural-note')).toHaveTextContent(/fuera de la historia territorial/);
  });
});

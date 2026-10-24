/**
 * Fase 7D-S1 — correcciones críticas de interfaz en pantallas pequeñas.
 * jsdom no calcula disposición: aquí se cubre lo verificable sin navegador (comportamiento del HUD compacto, atribución completa
 * en el DOM y reglas de CSS que impiden volver a recortarla). Las medidas reales (320×640, 390×844…) se documentan en
 * research/fase-7d-s1/INFORME-7D-S1.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { diskFetch } from './helpers';

const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const BASE = '/data';

function mockMedia({ wide = true } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia({ wide: false }); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash: string) => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
};

describe('7D-S1 · HUD compacto: «Leer el resumen»', () => {
  it('ofrece un botón de despliegue con aria-expanded que alterna y se reinicia al cambiar de escena', async () => {
    const user = userEvent.setup();
    renderApp('#h=s10');
    const toggle = await screen.findByTestId('hud-expand', {}, { timeout: 8000 });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByTestId('hud')).toHaveAttribute('data-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('hud')).toHaveAttribute('data-expanded', 'true');
    await user.click(screen.getByTestId('nav-next'));
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-expanded', 'false'));
  });

  it('no quita texto del DOM: la síntesis y los enlaces de contexto siguen presentes aunque el HUD arranque compacto', async () => {
    renderApp('#h=s10');
    await screen.findByTestId('hud-expand', {}, { timeout: 8000 });
    expect(screen.getByTestId('hud-synthesis').textContent?.length).toBeGreaterThan(40);
    expect(screen.getByTestId('open-hechos')).toBeInTheDocument();
    expect(screen.getByTestId('nav-prev')).toBeInTheDocument();
    expect(screen.getByTestId('open-context')).toBeInTheDocument();
  });

  it('el compactado vive solo en CSS, solo para composición apilada y baja, y no toca el foco en un acontecimiento', () => {
    const rule = css.match(/@media \(max-height: 700px\) \{[\s\S]*?\n\}\n/g)?.find((r) => r.includes('hud__expand'));
    expect(rule).toBeTruthy();
    expect(rule).toContain('[data-wide="false"]');
    expect(rule).toContain('[data-focus="scene"][data-expanded="false"]');
    // en pantallas altas el botón de despliegue no existe visualmente
    expect(css).toMatch(/\.sx-hud__expand \{ display: none; \}/);
  });
});

describe('7D-S1 · atribuciones: completas, sin recorte y con enlace visible', () => {
  it('el texto de atribución contiene todos los créditos exigidos y el enlace a la atribución completa', async () => {
    renderApp('#h=s06');
    const attr = await screen.findByTestId('map-attribution', {}, { timeout: 8000 });
    await waitFor(() => expect(attr.textContent).toMatch(/CC BY 2\.5 AR/), { timeout: 8000 });
    expect(attr.textContent).toMatch(/Rodríguez/);
    expect(attr.textContent).toMatch(/Natural Earth/);
    expect(screen.getByTestId('attr-more')).toHaveAttribute('aria-label', expect.stringMatching(/atribución completa/));
  });

  it('la regla de CSS ya no recorta con elipsis ni oculta el desborde, y el botón de créditos mide 44×44', () => {
    const attr = css.match(/\.sx-attr \{[^}]*\}/)?.[0] ?? '';
    expect(attr).not.toMatch(/text-overflow/);
    expect(attr).not.toMatch(/white-space:\s*nowrap/);
    expect(attr).not.toMatch(/overflow:\s*hidden/);
    const more = css.match(/\.sx-attr__more \{[^}]*\}/)?.[0] ?? '';
    expect(more).toMatch(/width: 44px/);
    expect(more).toMatch(/height: 44px/);
    // la línea de tiempo cede la altura extra de la atribución en varias líneas
    expect(css).toContain('var(--attr-x, 0px)');
  });
});

describe('7D-S1 · 320 px: controles dentro del ancho', () => {
  it('la fila de navegación y la barra superior tienen reglas propias bajo 400 px', () => {
    const block = css.match(/@media \(max-width: 400px\) \{[\s\S]*?\n\}\n/g)?.find((r) => r.includes('.sx-wordmark')) ?? '';
    expect(block).toContain('.sx-hud__nav .sx-btn');
    expect(block).toContain('.sx-top .sx-btn');
    expect(block).toContain('.sx-nav { flex-wrap: nowrap');
  });
});

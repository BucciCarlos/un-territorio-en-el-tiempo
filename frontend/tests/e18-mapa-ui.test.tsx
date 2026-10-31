/**
 * E18 · Mapa histórico en la aplicación: silueta permanente, capas por vigencia, consistencia al navegar, corte censal, Malvinas y leyenda.
 * Datos REALES de public/data (vista de revisión).
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { App } from '../src/App';
import { controlledFetch, diskFetch } from './helpers';

const BASE = 'http://test.local/data/';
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
const renderApp = (hash: string, fetchImpl: any = diskFetch()) => { window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={fetchImpl} />); };
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
};
const hcities = (c: HTMLElement) => [...c.querySelectorAll('[data-testid^="hcity-"]')].map((e) => `${e.getAttribute('data-asentamiento')}:${e.getAttribute('data-state')}`).sort();
const go = (hash: string) => { window.history.replaceState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); };

describe('E18 · capa 1: silueta del territorio argentino actual', () => {
  it('se ve desde la primera escena, sin trazo de frontera, y no depende de «Mostrar límites actuales»', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const sil = screen.getByTestId('ref-silhouette');
    expect(sil.getAttribute('d')).toBeTruthy();
    expect(screen.getByTestId('story-reference').contains(sil)).toBe(true);
    expect(screen.getByTestId('legend-silueta')).toHaveTextContent(/Territorio argentino actual — referencia geográfica, no frontera de la época/);
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('ref-silhouette')).toBe(sil);
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('ref-silhouette')).toBe(sil);
    expect(screen.queryByTestId('story-provinces')).toBeNull(); // apagado: ninguna provincia actual queda trazada
    const css = readFileSync(resolve(__dirname, '../src/styles/mapa-historico.css'), 'utf8');
    expect(css).toMatch(/\.sx-silueta \{ fill: [^;]+; stroke: none;/);
  });

  it('sigue presente en escenas coloniales, en un corte censal, en el siglo XX y en Malvinas', async () => {
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    for (const h of ['#h=s05', '#p=corte-1869', '#h=s16', '#h=s19']) {
      go(h);
      await waitFor(() => expect(container.querySelector('[data-testid="ref-silhouette"]')).not.toBeNull());
    }
  });
});

describe('E18 · capas 2, 3 y 5 por vigencia, consistentes al navegar', () => {
  it('avanzar y retroceder: s04 → s05 → s02 da el mismo mapa que entrar directo, sin ciudades futuras', async () => {
    const direct = renderApp('#h=s02');
    await waitReady(direct.container);
    await waitFor(() => expect(hcities(direct.container).length).toBeGreaterThan(0));
    const s02 = hcities(direct.container);
    direct.unmount();
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    // E19 tanda 2: el encuadre de conjunto de s04 ya no se estira hasta Gaboto (Sancti Spíritu, abandonado en 1529): se centra en las ciudades vigentes
    // de Cuyo, y Santiago del Estero (vigente) queda fuera del recuadro, no fuera del mapa histórico.
    await waitFor(() => expect(hcities(container)).toEqual(expect.arrayContaining(['mendoza:vigente'])));
    expect(hcities(container).join(' ')).not.toMatch(/sancti-spiritu|cordoba/);
    go('#h=s05');
    await waitFor(() => expect(hcities(container).join(' ')).toMatch(/cordoba/));
    go('#h=s02');
    await waitFor(() => expect(hcities(container)).toEqual(s02));
    expect(s02).toEqual(['sancti-spiritu:vigente']);
  });

  it('una batalla aparece sobre el contexto sin reemplazarlo: el acontecimiento encima, la ciudad debajo sin rótulo duplicado', async () => {
    const { container } = renderApp('#h=s07');
    await waitReady(container);
    await waitFor(() => expect(container.querySelector('[data-testid="historical-layers"]')).not.toBeNull());
    const under = container.querySelector('[data-under-event="true"]');
    expect(under).not.toBeNull();
    expect(under!.querySelector('text')).toBeNull();
    const hist = screen.getByTestId('historical-layers');
    const settle = screen.getByTestId('story-settlements');
    expect(!!(hist.compareDocumentPosition(settle) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('organizaciones con halo y rótulo en su sede (sin polígonos); leyenda solo con lo presente', async () => {
    const { container } = renderApp('#h=qc-autonomias');
    await waitReady(container);
    await waitFor(() => expect(container.querySelector('[data-testid^="horg-"]')).not.toBeNull());
    const orgs = screen.getByTestId('historical-layers').querySelector('.sx-horgs')!;
    expect(orgs.querySelectorAll('path, polygon, polyline')).toHaveLength(0);
    expect(orgs.querySelectorAll('circle').length).toBeGreaterThan(0);
    expect(screen.getByTestId('legend-h-organizacion')).toHaveTextContent(/sin límites/);
    expect(screen.getByTestId('legend-historical')).toHaveTextContent(/jurisdicciones de época.*sin geometría verificada.*no se dibujan sus límites/i);
    go('#h=s01');
    await waitFor(() => expect(screen.queryByTestId('legend-h-organizacion')).toBeNull());
    expect(container.querySelector('[data-testid="historical-layers"]')).toBeNull();
  });

  it('corte censal: ciudades vigentes sin rótulos y sin sedes de época (la atribución reconstruida es la representación)', async () => {
    const { container } = renderApp('#p=corte-1869');
    await waitFor(() => expect(container.querySelector('[data-testid^="hcity-"]')).not.toBeNull(), { timeout: 8000 });
    expect(container.querySelector('[data-testid^="horg-"]')).toBeNull();
    expect(container.querySelector('.sx-hcity text')).toBeNull();
  });

  it('la secuencia del Barco: solo el par actual, vínculo esquemático y ningún itinerario acreditado', async () => {
    const { container } = renderApp('#h=qc-barco-iii');
    await waitReady(container);
    // Cambio solicitado por el autor: en 1552 se compara II con III; I no se acumula.
    await waitFor(() => expect(container.querySelectorAll('[data-asiento]')).toHaveLength(2));
    expect([...container.querySelectorAll('[data-asiento]')].map(n => n.getAttribute('data-asiento'))).toEqual(['barco-ii', 'barco-iii']);
    expect(container.querySelector('[data-asiento="barco-ii"]')!.getAttribute('data-asiento-previo')).toBe('true');
    expect(container.querySelector('[data-asentamiento="barco-i"]')).toBeNull();
    expect(container.querySelector('[data-testid="schematic-transfer"]')!.getAttribute('data-link')).toBe('barco-ii-iii');
    expect(container.querySelector('[data-testid^="hlink-"]')).toBeNull();
    go('#h=s04');
    await waitFor(() => expect(container.querySelector('[data-asentamiento="mendoza"]')).not.toBeNull());
    expect(container.querySelector('[data-asentamiento^="barco"]')).toBeNull();
  });

  /* E19 (cambio intencional): sin el archivo de capas históricas ya NO se acumulan ciudades de escenas anteriores (sin vigencia verificable un
     marcador de fundación no es una ciudad activa: caso 1776, Gaboto/Santa Fe la Vieja) y la escena muestra solo sus acontecimientos YA ocurridos en la
     fecha consultada (s04: 2-III-1561, fundación de Mendoza; San Juan 1562 y las posteriores no se muestran como ocurridas). */
  it('sin el archivo de capas históricas: sin ciudades heredadas, solo los acontecimientos ya ocurridos de la escena, y la silueta', async () => {
    const f = controlledFetch();
    f.fail('territorios/historicos.json');
    const { container } = renderApp('#h=s04', f.fn);
    await waitReady(container);
    expect(screen.getByTestId('ref-silhouette')).toBeInTheDocument();
    expect(container.querySelectorAll('.sx-city[data-kind="earlier"]').length).toBe(0);
    await waitFor(() => expect([...container.querySelectorAll('.sx-city')].map((e) => e.getAttribute('data-testid'))).toEqual(['settlement-mendoza']));
    expect(container.querySelector('[data-testid="historical-layers"]')).toBeNull();
  });
});

/**
 * E19 · integración en el visor: UNA consulta temporal común para atribución, ciudades y sedes; contrato parcial; sustitución de sedes por entidad;
 * orden de capas (rótulos arriba); consulta directa de revisión dentro de la misma escena y descarte de respuestas asíncronas antiguas.
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); });
const layer = () => screen.queryByTestId('attribution-layer');
const grupos = () => [...(layer()?.querySelectorAll('[data-group]') ?? [])].map((e) => (e as HTMLElement).dataset.group!).sort();
const sedes = (c: HTMLElement) => [...c.querySelectorAll('[data-testid^="horg-"]')].map((e) => e.getAttribute('data-entidades')!).join(' ');

describe('consulta directa de revisión dentro de la misma escena', () => {
  it('una fecha directa anterior veta también el acontecimiento enfocado, sin anticipar Tucumán 1812 en 1516', async () => {
    const calls: string[] = [];
    const fetchDisk = diskFetch();
    renderApp('#h=s07&e=6D%3Ah08-tucuman&fecha=1516', async (url: string) => { calls.push(url); return fetchDisk(url); });
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1516-01-01..1516-12-31'));
    await waitFor(() => expect(calls.some((url) => url.endsWith('/territorios/historicos.json'))).toBe(true));
    await act(async () => { await new Promise((r) => setTimeout(r, 100)); });
    expect(screen.getByTestId('story-map').getAttribute('data-process-plan')).not.toContain('6D:h08-tucuman');
    expect(document.querySelector('[data-evento="6D:h08-tucuman"]')).toBeNull();
    expect(document.querySelector('[data-testid="settlement-tucuman"]')).toBeNull();
  });
  // E19 tanda 2: con las aplicabilidades de H5, en 1874 el Chaco (territorio) usa la forma homóloga y Santa Fe conserva la de 1869.
  it('s14 con fecha=1874: atribución 1869 por jurisdicción; Chaco con forma homóloga; sedes cedidas a su propia atribución; la leyenda lo explica', async () => {
    const { container } = renderApp('#h=s14&fecha=1874');
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1869'), { timeout: 8000 });
    expect(screen.getByTestId('story').dataset.consulta).toBe('1874-01-01..1874-12-31');
    expect(layer()!.dataset.contrato).toBe('parcial-v1');
    expect(grupos()).toContain('1869-chaco');
    expect(grupos()).toContain('1869-cordoba');
    expect(grupos()).toContain('1869-santa-fe');
    expect(sedes(container)).not.toMatch(/6S:E-CBA|6S:E-SF/);
    expect(screen.getByTestId('legend-consulta-directa').textContent).toMatch(/1874/);
    expect(screen.getByTestId('legend-attribution-parcial').textContent).toMatch(/jurisdicciones/);
  });

  it('cambiar de año dentro de la misma escena actualiza todas las capas a la vez (1874 → enero de 1880 → escena sin fecha directa)', async () => {
    renderApp('#h=s14&fecha=1874');
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1869'), { timeout: 8000 });
    const g1874 = grupos();
    go('#h=s14&fecha=1880-01');
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1880-01-01..1880-01-31'));
    await waitFor(() => expect(grupos()).not.toEqual(g1874));
    expect(grupos()).not.toContain('1869-patagonia'); // la gobernación de 1878 no tiene forma (H5)
    go('#h=s14');
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1884-10-01..1884-10-16'));
    await waitFor(() => expect(grupos().sort()).toEqual(['1869-antartida-islas', '1869-buenos-aires', '1869-salta']), { timeout: 8000 }); // H5: solo cubren 1–16-X
  });

  it('una respuesta antigua no reemplaza la consulta vigente: el archivo de 1869 retenido llega después de pasar a 1884 y no se dibuja', async () => {
    const net = controlledFetch();
    net.hold('geo/jurisdicciones/1869.json');
    renderApp('#h=s14&fecha=1874', net.fn);
    await waitFor(() => expect(net.calls).toContain('geo/jurisdicciones/1869.json'), { timeout: 8000 });
    go('#h=s14&fecha=1890'); // E19 tanda 2: 1890 usa el portador 1895
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1895'), { timeout: 8000 });
    await act(async () => { net.release('geo/jurisdicciones/1869.json'); await new Promise((r) => setTimeout(r, 120)); });
    expect(layer()?.dataset.corte).toBe('1895');
    expect(grupos().every((g) => g.startsWith('1895-'))).toBe(true);
  });

  it.each([['popstate', 'hashchange'], ['hashchange', 'popstate']])('el cambio anual real conserva fecha con los dos eventos del navegador (%s, %s)', async (primero, segundo) => {
    renderApp('#h=s14&fecha=1874');
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1874-01-01..1874-12-31'));
    act(() => {
      window.history.replaceState(null, '', '#h=s14&fecha=1880');
      window.dispatchEvent(primero === 'popstate' ? new PopStateEvent('popstate') : new HashChangeEvent('hashchange'));
    });
    act(() => { window.dispatchEvent(segundo === 'popstate' ? new PopStateEvent('popstate') : new HashChangeEvent('hashchange')); });
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1880-01-01..1880-12-31'));
    expect(new URLSearchParams(window.location.hash.slice(1)).get('fecha')).toBe('1880');
  });

  it('una fecha no estructurada se ignora (no se extrae un año de un texto)', async () => {
    renderApp('#h=s14&fecha=hacia%201874');
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1884-10-01..1884-10-16'), { timeout: 8000 });
    expect(screen.queryByTestId('legend-consulta-directa')).toBeNull();
  });
});

describe('orden de capas y sedes', () => {
  it('los rótulos históricos van en un grupo propio encima de los acontecimientos; las sedes son aros pequeños sin relleno de área', async () => {
    const { container } = renderApp('#h=qc-autonomias');
    await waitFor(() => expect(container.querySelector('[data-testid^="horg-"]')).not.toBeNull(), { timeout: 8000 });
    const svg = screen.getByTestId('story-svg');
    const order = [...svg.querySelectorAll('[data-testid="historical-layers"], [data-testid="story-settlements"], [data-testid="historical-labels"]')].map((e) => e.getAttribute('data-testid'));
    expect(order.indexOf('historical-layers')).toBeLessThan(order.indexOf('historical-labels'));
    if (order.includes('story-settlements')) expect(order.indexOf('story-settlements')).toBeLessThan(order.indexOf('historical-labels'));
    for (const c of container.querySelectorAll('.sx-horg__halo')) expect(Number(c.getAttribute('r'))).toBeLessThanOrEqual(9);
  });
  it('1812 (piloto C): la batalla de Tucumán es una insignia BT desplazada sobre la ciudad vigente, clasificada por ID; la ciudad sigue debajo', async () => {
    const { container } = renderApp('#h=s07&e=6D%3Ah08-tucuman');
    await waitFor(() => expect(container.querySelector('[data-testid="settlement-tucuman"]')).not.toBeNull(), { timeout: 8000 });
    await waitFor(() => expect(container.querySelector('[data-testid="settlement-tucuman"]')!.getAttribute('data-insignia')).toBe('desplazada'));
    expect(container.querySelector('[data-testid="settlement-tucuman"]')!.getAttribute('data-icon')).toBe('batalla');
    expect(container.querySelector('[data-asentamiento="san-miguel-de-tucuman"][data-under-event="true"]')).not.toBeNull();
  });
  it('1810: la clasificación IN integrada usa el glifo institucional y conserva la ciudad', async () => {
    const { container } = renderApp('#h=s06&e=6D%3Ah04-mayo');
    await waitFor(() => expect(container.querySelector('[data-testid="settlement-buenos-aires"]')?.getAttribute('data-icon')).toBe('politico'), { timeout: 8000 });
    expect(container.querySelector('[data-asentamiento="buenos-aires"]')).not.toBeNull();
  });
  it('1516 (Solís): señal regional sobre el mapa y dirección ilustrativa sin ruta ni ciudades coloniales', async () => {
    const { container } = renderApp('#h=qc-solis');
    // V3 sustituye intencionadamente el recuadro por una señal proyectada. No basta con buscar texto.
    const direction = await screen.findByTestId('illustrative-direction', {}, { timeout: 4000 });
    expect(direction.closest('[data-testid="story-svg"]')).not.toBeNull();
    const process = direction.closest('[data-testid="narrative-process"]')!;
    expect(process).toHaveAttribute('data-regional', 'true');
    expect(process).toHaveAttribute('data-ruta', 'ninguna');
    expect(process.textContent).toMatch(/no itinerario documentado/);
    expect(process.querySelector('polygon,ellipse,circle')).toBeNull();
    expect(screen.queryByTestId('esquema-direccion')).toBeNull();
    await new Promise((r) => setTimeout(r, 200));
    expect(container.querySelectorAll('[data-testid^="hcity-"]').length).toBe(0);
  });
});

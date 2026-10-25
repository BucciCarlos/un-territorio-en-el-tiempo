/**
 * Fase 7D-M1 — unificación visual del mapa azul y los censos.
 * jsdom no pinta: se cubre la paleta de las unidades censales (azul, translúcida), la jerarquía de trazos y las reglas de CSS.
 * Las capturas antes/después están en research/fase-7d-m1/INFORME-7D-M1.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { CENSUS_BLUE, censusClass } from '../src/map/censusStyle';
import type { CensusUnitProperties } from '../src/domain/census';
import { visibleProvLabels } from '../src/story/StoryMap';
import { diskFetch } from './helpers';

const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const BASE = '/data';
const unit = (over: Partial<CensusUnitProperties> = {}) => ({ id: 'u', nombre: 'U', anio: 1914, prov_cod: '06', marco: 'continental_o_proximo', flags: [], ...over }) as unknown as CensusUnitProperties;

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

describe('7D-M1 · paleta censal', () => {
  it('las unidades del corte y el marco continental usan el azul acero del mapa base, no el beige', () => {
    expect(censusClass(unit(), 'division').color).toBe(CENSUS_BLUE);
    expect(censusClass(unit(), 'marco').color).toBe(CENSUS_BLUE);
    expect(CENSUS_BLUE).not.toMatch(/dbc8a4/i);
    const channel = (i: number) => parseInt(CENSUS_BLUE.slice(i, i + 2), 16);
    expect(channel(5)).toBeGreaterThan(channel(1)); // más azul que rojo: no es beige
  });

  it('se conservan las clases y etiquetas de los demás indicadores (insular, advertencias, provincia)', () => {
    expect(censusClass(unit({ marco: 'insular_o_antartico' }), 'marco').label).toBe('Insular o antártico');
    expect(censusClass(unit({ flags: ['poligono_aproximado_segun_autor'] }), 'flags').label).toBe('Con advertencias');
    expect(censusClass(unit({ prov_nombre_actual: 'Salta' } as Partial<CensusUnitProperties>), 'province').label).toBe('Salta');
    expect(censusClass(unit(), 'division').label).toBe('Unidad estadística reconstruida');
  });
});

describe('7D-M1 · jerarquía de trazos y transparencia (CSS)', () => {
  it('las unidades censales son un relleno translúcido: el mapa azul se ve debajo', () => {
    const fill = Number(/\.sx \.shape--census \{ fill-opacity: ([\d.]+); \}/.exec(css)![1]);
    expect(fill).toBeGreaterThan(0.1);
    expect(fill).toBeLessThanOrEqual(0.4);
    // las unidades con polígono aproximado según el autor siguen siendo más tenues que el resto
    expect(Number(/\.sx \.shape--census\[data-approx="true"\] \{ fill-opacity: ([\d.]+); \}/.exec(css)![1])).toBeLessThan(fill);
  });

  it('contorno del país > límites actuales (discontinuos, solo si se activan) > unidades censales', () => {
    const w = (re: RegExp) => Number(re.exec(css)![1]);
    const frame = w(/\.sx-census-frame path \{[^}]*stroke-width: ([\d.]+)/);
    const prov = css.match(/\.sx-prov--census \{[^}]*\}/)![0];
    expect(w(/\.sx-prov--census \{[^}]*stroke-width: ([\d.]+)/)).toBeGreaterThan(0.3 * 4);
    expect(frame).toBeGreaterThanOrEqual(1.5);
    // los límites actuales se distinguen del contorno continuo por su trazo discontinuo
    expect(prov).toMatch(/stroke-dasharray/);
  });

  it('las etiquetas provinciales conservan un halo oscuro y subieron de contraste', () => {
    const rule = css.match(/\.sx-provlabels text \{[^}]*\}/)![0];
    expect(rule).toMatch(/paint-order: stroke/);
    expect(Number(/fill: rgb\(\d+ \d+ \d+ \/ ([\d.]+)\)/.exec(rule)![1])).toBeGreaterThanOrEqual(0.8);
  });
});

describe('7D-M1 · el corte censal conserva su información', () => {
  it('el corte 1914 sigue mostrando 454 unidades con su aviso «no es frontera política» y el contorno de referencia', async () => {
    window.history.replaceState(null, '', '#p=corte-1914');
    const { container } = render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(454), { timeout: 8000 });
    expect(screen.getByTestId('census-frame')).toBeInTheDocument();
    const first = container.querySelector<SVGElement>('.shape--census')!;
    expect(first.style.fill).not.toBe('');
    expect(first.querySelector('title')!.textContent).toMatch(/Unidad estadística, no frontera política/);
    // los límites actuales no se activan solos en el corte
    expect(screen.queryByTestId('census-provinces')).toBeNull();
  });
});

describe('7D-M1 · rótulos provinciales sin colisiones', () => {
  const id = { k: 1, applyX: (x: number) => x, applyY: (y: number) => y };
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  it('si dos rótulos se pisarían gana el de la provincia más grande y el otro se omite; los separados se conservan', () => {
    const boxes: Array<{ name: string; at: [number, number]; size: number }> = [
      { name: 'La Pampa', at: [400, 300], size: 120 },
      { name: 'Buenos Aires', at: [430, 302], size: 200 },
      { name: 'Salta', at: [200, 100], size: 90 },
    ];
    const names = visibleProvLabels(boxes, id, false, insets, 1000, 800).map((l) => l.name);
    expect(names).toContain('Buenos Aires');
    expect(names).not.toContain('La Pampa');
    expect(names).toContain('Salta');
  });
  it('respeta el umbral de tamaño en pantalla y los bordes del encuadre', () => {
    const boxes = [{ name: 'Chico', at: [400, 300] as [number, number], size: 10 }, { name: 'Fuera', at: [2000, 300] as [number, number], size: 300 }];
    expect(visibleProvLabels(boxes, id, false, insets, 1000, 800)).toEqual([]);
  });
});

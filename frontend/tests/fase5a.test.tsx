import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { layoutRuler } from '../src/components/Timeline';
import { computeComposition } from '../src/map/composition';
import { buildNarrative, commonWarnings, flattenSteps, stepForPeriod } from '../src/narrative/build';
import { APPROVED_EDITORIAL_BEATS, type EditorialBeat } from '../src/narrative/editorial';
import { pickActiveStep, scrollProgress } from '../src/narrative/spy';
import { diskFetch, loadRealData } from './helpers';

const data = loadRealData();

describe('composición de la página', () => {
  it('escritorio: columna de texto, cajón y reserva para la regla temporal; el mapa conserva espacio útil', () => {
    const c = computeComposition('overlay', 1440, 900);
    expect(c.stageH).toBeNull();
    expect(c.colW).toBeGreaterThanOrEqual(300);
    expect(c.colW).toBeLessThanOrEqual(500);
    expect(c.padding.left).toBe(c.colW + 24);
    expect(c.padding.bottom).toBeGreaterThanOrEqual(c.tlH);
    expect(900 - c.padding.top - c.padding.bottom).toBeGreaterThan(600);
  });
  it('apilada: el escenario tiene alto acotado y el encuadre no se invierte en 320×568', () => {
    const sizes: Array<[number, number]> = [[320, 568], [320, 640], [390, 844], [768, 1024]];
    for (const [w, h] of sizes) {
      const c = computeComposition('stacked', w, h);
      expect(c.stageH).toBeGreaterThanOrEqual(420);
      expect(c.stageH! - c.padding.top - c.padding.bottom).toBeGreaterThan(100);
      expect(w - c.padding.left - c.padding.right).toBeGreaterThan(200);
    }
  });
});

describe('seguimiento del paso activo (sin scroll-jacking)', () => {
  const boxes = [{ id: 'a', anchor: 700 }, { id: 'b', anchor: 1500 }, { id: 'c', anchor: 2300 }];
  it('antes del primer paso no hay paso activo; luego manda el último cuyo centro cruzó la línea', () => {
    expect(pickActiveStep(boxes, 400)).toBeNull();
    expect(pickActiveStep(boxes, 700)).toBe('a');
    expect(pickActiveStep(boxes, 1499)).toBe('a');
    expect(pickActiveStep(boxes, 1600)).toBe('b');
    expect(pickActiveStep(boxes, 9999)).toBe('c');
  });
  it('el avance se acota entre 0 y 1', () => {
    expect(scrollProgress(-5, 800, 5000)).toBe(0);
    expect(scrollProgress(2100, 800, 5000)).toBeCloseTo(0.5);
    expect(scrollProgress(9999, 800, 5000)).toBe(1);
  });
});

describe('regla temporal: geometría', () => {
  const ruler = (w: number) => layoutRuler(data.periods, w);
  it('tres grupos separados; los cortes censales a escala de año, los generales equiespaciados', () => {
    const { groups } = ruler(1300);
    expect(groups.map((g) => g.key)).toEqual(['span', 'snapshot', 'present']);
    const snap = groups[1]!.items;
    expect(snap).toHaveLength(10);
    const px = (y: number) => snap.find((i) => i.p.start.year === y)!.x;
    // misma escala: (1895−1869)/(1914−1895) = 26/19
    expect((px(1895) - px(1869)) / (px(1914) - px(1895))).toBeCloseTo(26 / 19, 5);
    const span = groups[0]!.items.map((i) => i.x);
    expect(span[1]! - span[0]!).toBe(span[2]! - span[1]!);
    // hay ruptura entre grupos
    expect(groups[1]!.left).toBeGreaterThan(groups[0]!.left + groups[0]!.width);
  });
  it('en pantallas angostas la separación mínima entre cortes sigue siendo táctil (≥ 44 px)', () => {
    const { groups } = ruler(300);
    const xs = groups[1]!.items.map((i) => i.x);
    const min = Math.min(...xs.slice(1).map((x, i) => x - xs[i]!));
    expect(min).toBeGreaterThanOrEqual(44);
  });
});

describe('recorrido narrativo', () => {
  const chapters = buildNarrative(data);
  const steps = flattenSteps(chapters);
  it('organiza la evidencia: cómo leer → diez cortes → períodos sin mapa → revisión', () => {
    expect(chapters.map((c) => c.id)).toEqual(['leer', 'cortes', 'sin-mapa', 'revision']);
    expect(chapters[1]!.steps).toHaveLength(10);
    expect(chapters[2]!.steps.map((s) => s.periodId)).toEqual(['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad']);
  });
  it('cada período del atlas tiene su paso y los pasos de corte coinciden con las cifras del paquete', () => {
    for (const p of data.periods) expect(stepForPeriod(chapters, p.id), p.id).toBeDefined();
    for (const cut of data.census!.cortes) {
      const s = stepForPeriod(chapters, cut.periodId)!;
      expect(s.kind).toBe('cut');
      expect(s.facts[0]!.value).toBe(cut.entities.toLocaleString('es-AR'));
    }
  });
  it('los textos salen del paquete: advertencias esenciales textuales y matices solo específicos de cada corte', () => {
    const read = steps.find((s) => s.id === 'leer-mapa')!;
    expect(read.notes.map((n) => n.title)).toContain('No representa territorios indígenas');
    const common = commonWarnings(data.census!.cortes);
    expect(common.has('NO_CONTROL_EFECTIVO')).toBe(true);
    const s1869 = stepForPeriod(chapters, 'corte-1869')!;
    expect(s1869.notes.map((n) => n.title)).toContain('Unidades de tabulación muy extensas');
    for (const s of steps.filter((x) => x.kind === 'cut')) expect(s.notes.map((n) => n.title)).not.toContain('Reconstrucción retrospectiva');
  });
  it('no declara validación ni inventa hechos: el paso de revisión dice que nada está validado', () => {
    const r = steps.find((s) => s.id === 'revision-estado')!;
    expect(r.heading).toMatch(/nada está validado/i);
    expect(JSON.stringify(chapters)).not.toMatch(/validado por|historiográficamente validad/i);
  });
  it('la ranura editorial (4C) está vacía y, cuando se aprueben piezas, se insertan en el paso de su período', () => {
    expect(APPROVED_EDITORIAL_BEATS).toHaveLength(0);
    expect(steps.every((s) => s.editorial.length === 0)).toBe(true);
    const beat: EditorialBeat = { id: 'b1', periodId: 'corte-1914', heading: 'Prueba', paragraphs: ['x'], sourceIds: [], validation: { status: 'in_review' } };
    const withBeat = buildNarrative(data, [beat]);
    expect(stepForPeriod(withBeat, 'corte-1914')!.editorial).toEqual([beat]);
    expect(stepForPeriod(withBeat, 'corte-1895')!.editorial).toEqual([]);
  });
});

describe('página única con el recorrido', () => {
  it('divisiones censales: el recorrido complementario explica los cortes y no incluye la historia como si fuera cartografía', async () => {
    window.history.replaceState(null, '', '#p=corte-1869');
    render(<App dataBase="http://test.local/data/" fetchImpl={diskFetch() as any} />);
    await screen.findAllByRole('heading', { level: 1 });
    const nav = screen.getByRole('region', { name: /recorrido por la evidencia cartográfica/i });
    expect(within(nav).getByRole('heading', { level: 2, name: /cómo leer este mapa/i })).toBeInTheDocument();
    expect(within(nav).queryByRole('heading', { level: 2, name: /lo que todavía no tiene mapa/i })).toBeNull();
    expect(within(nav).getByText(/Nada está validado todavía/)).toBeInTheDocument();
  });
});

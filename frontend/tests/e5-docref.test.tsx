/**
 * R2-C / E5-A · consulta documental explícita de referencias de época (solo vista de revisión) y jerarquía visual del estado histórico.
 * Las geometrías son sintéticas (la estructura reproduce las del piloto real: `referenceOnly`, sin vigencia, sin persistencia automática).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Story } from '../src/story/Story';
import { createTerritorialProvider, type TerritorialPreview } from '../src/temporal/territory';
import { parseDate } from '../src/temporal/time';
import { fixture, entry } from './territorial-fixture';
import { diskFetch, loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');

/** Dos documentos de referencia (1782 y 1852), como el piloto real, sin vigencia geométrica. */
function pilot(): TerritorialPreview {
  const base = fixture();
  const proto = base.catalog.layers[0]!, g0 = base.catalog.geometries[0]!;
  for (const [id, label] of [['1782', '1782 · referencia IGN parcial'], ['1852', '1852 · dos organizaciones nominales']] as const) {
    base.catalog.geometries.push({ ...g0, id: 'g-' + id, role: 'contextual-region', quality: 'contextual', validity: null });
    base.catalog.layers.push({ ...proto, id: 'l-' + id, geometryIds: ['g-' + id] });
    base.geometries['g-' + id] = structuredClone(base.geometries.g1782!);
    base.snapshots.push({ id: 's-' + id, seriesId: 'jurisdicciones-nominales-parcial', cartographicDate: { ...parseDate(id), label }, layerIds: ['l-' + id], allowEarlierReference: true, referenceOnly: true, limitations: ['Referencia documental; no acredita vigencia'] });
  }
  base.snapshots = base.snapshots.filter((s) => s.id.startsWith('s-'));
  return base;
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const mount = (hash: string, provider = createTerritorialProvider(pilot())) => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
  window.history.replaceState(null, '', hash);
  return render(<Story data={loadRealData()} dataBase="./data/" fetchImpl={diskFetch()} territorialProvider={provider} />);
};
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new PopStateEvent('popstate')); });
const q = { revision: 1, buildMode: 'review' as const, enabledLayerIds: [], currentReferenceEnabled: false };

describe('proveedor: documentos consultables', () => {
  const p = createTerritorialProvider(pilot());
  it('lista solo documentos de referencia, ordenados por fecha, y los planifica como consulta explícita (nunca como vigencia)', () => {
    expect(p.documents!().map((d) => d.id)).toEqual(['s-1782', 's-1852']);
    const plans = p.documentPlan!('s-1852', 1);
    expect(plans).toHaveLength(1);
    expect(plans[0]).toMatchObject({ explicit: true, temporalMode: 'documentary-reference' });
    expect(plans[0]!.warnings.join(' ')).toMatch(/Consulta documental explícita.*no acredita vigencia jurídica ni control efectivo/);
  });
  it('un snapshot respaldado por vigencia o un id desconocido no se ofrece como documento; el plan por fecha sigue sin persistir la referencia anterior', () => {
    expect(createTerritorialProvider(fixture()).documents!()).toEqual([]);
    expect(p.documentPlan!('no-existe', 1)).toEqual([]);
    expect(p.plan({ ...q, selection: entry('1970') }).map((x) => x.temporalMode)).toEqual(['earlier-reference']);
    expect(p.plan({ ...q, selection: entry('1970') }).some((x) => x.explicit)).toBe(false);
  });
});

describe('control «Referencias de época» en la aplicación', () => {
  it('sin proveedor o sin documentos no hay control', async () => {
    mount('#h=s14', createTerritorialProvider(fixture()));
    await screen.findByTestId('hud');
    expect(screen.queryByTestId('docref')).toBeNull();
  });
  it('elegir un documento lo dibuja con su advertencia, rotulado como consulta explícita, sin cambiar la escena ni la fecha del relato', async () => {
    mount('#h=s06');
    fireEvent.click(await screen.findByTestId('docref-toggle'));
    expect(screen.getByTestId('docref-menu')).toHaveTextContent(/no fronteras vigentes/);
    fireEvent.click(screen.getByTestId('docref-s-1852'));
    const layer = await screen.findByTestId('territorial-layer');
    expect(layer.querySelector('[data-explicit="true"]')).toBeTruthy();
    expect(layer.querySelector('path')!.getAttribute('fill')).not.toBe('none'); // unidades diferenciadas con relleno suave
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent(/Consulta documental explícita \(no depende de la fecha del relato\)/);
    expect(screen.getByTestId('territorial-legend')).toHaveTextContent(/vigencia no acreditada/);
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's06');
    expect(window.location.hash).toBe('#h=s06');
  });
  it('no persiste: al cambiar de selección el documento desaparece y no vuelve al regresar', async () => {
    mount('#h=s06');
    fireEvent.click(await screen.findByTestId('docref-toggle'));
    fireEvent.click(screen.getByTestId('docref-s-1782'));
    await screen.findByTestId('territorial-layer');
    go('#h=s14');
    await waitFor(() => expect(screen.queryByTestId('territorial-layer')).toBeNull());
    go('#h=s06');
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId('territorial-layer')).toBeNull();
  });
  it('sobre un censo, la reconstrucción censal se retira mientras se consulta el documento (una capa histórica a la vez) y vuelve al ocultarlo', async () => {
    mount('#p=corte-1869');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    fireEvent.click(screen.getByTestId('docref-toggle'));
    fireEvent.click(screen.getByTestId('docref-s-1852'));
    await screen.findByTestId('territorial-layer');
    await waitFor(() => expect(screen.queryByTestId('attribution-layer')).toBeNull());
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/reconstrucción del censo de 1869/); // el estado resuelto sigue informado
    fireEvent.click(screen.getByTestId('docref-toggle'));
    fireEvent.click(screen.getByTestId('docref-none'));
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(screen.queryByTestId('territorial-layer')).toBeNull();
  });
});

describe('jerarquía visual', () => {
  it('con un estado histórico a la vista el contorno actual pasa a tono tenue', async () => {
    mount('#p=corte-1869');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-tone', 'faint');
    expect(screen.getByTestId('census-frame')).toHaveAttribute('data-quiet', 'true');
  });
  it('sin estado histórico (escena sin geometría) el contorno mantiene su tono normal fuera de los capítulos coloniales', async () => {
    // E19 (cambio intencional): s14 tiene ahora reconstrucción parcial; la escena sin geometría de referencia es la guerra de 1982 (supresión vigente).
    mount('#h=malvinas-07');
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-tone', 'normal');
  });
  it('las categorías de la atribución se separan por color (más opacidad) y el contorno del censo se atenúa', () => {
    expect(css).toMatch(/\.sx-attr__fill\[data-cat="provincia"\] \{ fill: rgb\(120 178 212 \/ 0\.36\)/);
    expect(css).toMatch(/\.sx-attr__fill\[data-cat="territorio_nacional"\] \{ fill: rgb\(226 184 108 \/ 0\.36\)/);
    expect(css).toMatch(/\.sx-census-frame\[data-quiet="true"\] path \{ stroke: rgb\(236 225 196 \/ 0\.38\)/);
  });
  it('el control solo se monta en la vista de revisión y la compilación pública conserva su guarda', () => {
    const story = readFileSync(resolve(ROOT, 'src/story/Story.tsx'), 'utf8');
    expect(story).toMatch(/reviewControls=\{__BUILD_MODE__ !== 'public' && review/);
  });
});

/**
 * R2-B2 · capa de atribución administrativa en el mapa de los cortes censales.
 * jsdom no pinta: se comprueba qué se dibuja, qué se pide a la red, cómo se comporta el interruptor de límites actuales y qué dice la leyenda.
 * Las capturas y la medición de rendimiento están en el informe técnico de la fase.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { ATTRIBUTION_CUTS, parseAttribution, shortName } from '../src/domain/jurisdictions';
import { COINCIDENCE_TOLERANCE_DEG, currentLinesNotDrawn, arcStyle, simplifyScreen } from '../src/map/attributionPaths';
import { visibleProvLabels } from '../src/story/StoryMap';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, REQUIRED_SCOPES } from '../scripts/lib/publication.mjs';
import { controlledFetch, diskFetch, memoryFetch, readJSON } from './helpers';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
const BASE = '/data';
const doc = (y: number) => readJSON<any>(`geo/jurisdicciones/${y}.json`);

function mockMedia() {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});

const open = async (year: number, fetchImpl: unknown = diskFetch()) => {
  window.history.replaceState(null, '', `#p=corte-${year}`);
  render(<App dataBase={BASE} fetchImpl={fetchImpl as never} />);
  await screen.findByTestId('census-layer', {}, { timeout: 8000 });
};
const toggle = () => screen.getByTestId('toggle-limites');

describe('capa de atribución por corte', () => {
  it.each(ATTRIBUTION_CUTS)('%i: dibuja un relleno por grupo y líneas solo entre jurisdicciones; la consulta de unidades sigue en la capa censal', async (y) => {
    await open(y);
    const layer = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(layer.dataset.corte).toBe(String(y));
    expect(layer.dataset.boundaries).toBe('retrospective');
    expect(layer.getAttribute('pointer-events')).toBe('none');
    expect(layer.querySelectorAll('.sx-attr__fill')).toHaveLength(doc(y).features.length);
    expect(layer.querySelectorAll('.sx-attr__arc').length).toBeGreaterThan(0);
    expect(layer.querySelectorAll('.sx-attr__arc').length).toBeLessThanOrEqual(3);
    expect(screen.getByTestId('census-layer').querySelectorAll('[data-unit-id]').length).toBeGreaterThan(200);
    expect(screen.getByTestId('census-frame')).toBeInTheDocument(); // el contorno actual sigue siendo el de referencia
  });

  it('la leyenda identifica la capa como reconstrucción retrospectiva y lista las categorías presentes, más el contorno actual como referencia', async () => {
    await open(1947);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const legend = screen.getByTestId('legend-attribution');
    expect(legend.textContent).toMatch(/Atribución administrativa al censo de 1947/);
    expect(legend.textContent).toMatch(/reconstrucción retrospectiva dentro del contorno actual/);
    expect(legend.textContent).toMatch(/no son las fronteras exactas de la época ni indican control efectivo/);
    expect(legend.querySelector('.sx-legend__brief')!.textContent).toMatch(/no fronteras exactas de la época/);
    expect(legend.textContent).toMatch(/a qué jurisdicción corresponde cada área según las normas citadas/);
    for (const c of ['provincia', 'territorio_nacional', 'jurisdiccion_especial', 'territorio_reclamado']) expect(screen.getByTestId(`legend-attr-${c}`)).toBeInTheDocument();
    expect(screen.queryByTestId('legend-attr-referencia_estadistica')).toBeNull();
    expect(screen.getByTestId('legend-attr-contour').textContent).toMatch(/no es frontera de época/);
  });

  it('los rótulos de la atribución se colocan primero y el rótulo de lo que no es provincia no depende solo del color (cursiva)', async () => {
    await open(1895);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    await waitFor(() => expect(screen.getByTestId('attribution-labels').querySelectorAll('text').length).toBeGreaterThan(0));
    const texts = [...screen.getByTestId('attribution-labels').querySelectorAll('text')];
    expect(texts.every((t) => ['provincia', 'territorio_nacional', 'jurisdiccion_especial', 'territorio_reclamado', 'referencia_estadistica'].includes(t.dataset.cat ?? ''))).toBe(true);
    expect(css).toMatch(/\.sx-attrlabels text:not\(\[data-cat="provincia"\]\) \{ font-style: italic; \}/);
    expect(css).toMatch(/\.sx-attr__arc--abierta \{[^}]*stroke-dasharray/);
    expect(css).not.toMatch(/\.sx-attrlabels text \{[^}]*font-style: italic/);
  });

  it('1914 (condicionado a Los Andes) y los cortes sin atribución no piden ni dibujan nada nuevo', async () => {
    const net = controlledFetch();
    await open(1914, net.fn);
    expect(screen.queryByTestId('attribution-layer')).toBeNull();
    expect(net.calls.some((c) => c.startsWith('geo/jurisdicciones/'))).toBe(false);
  });

  it('solo se pide el archivo del corte abierto', async () => {
    const net = controlledFetch();
    await open(1960, net.fn);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(net.calls.filter((c) => c.startsWith('geo/jurisdicciones/'))).toEqual(['geo/jurisdicciones/1960.json']);
  });

  it('si el archivo falta o es inválido, el corte se lee igual y no aparece ninguna capa ni mensaje de error', async () => {
    const net = controlledFetch();
    net.fail('geo/jurisdicciones/1895.json');
    await open(1895, net.fn);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId('attribution-layer')).toBeNull();
    expect(screen.queryByTestId('map-error')).toBeNull();
    expect(screen.getByTestId('census-layer')).toBeInTheDocument();
  });

  it('una capa que afirmara fronteras históricas acreditadas o control efectivo se rechaza y no se dibuja', async () => {
    const bad = doc(1947); bad.geometria.fronterasHistoricasAcreditadas = true;
    expect(() => parseAttribution(bad, 1947)).toThrow(/reconstrucciones/);
    const ctl = doc(1947); ctl.features[0].properties.controlEfectivo = 'efectivo';
    expect(() => parseAttribution(ctl, 1947)).toThrow(/control efectivo/);
    expect(() => parseAttribution(doc(1947), 1960)).toThrow(/corresponde al corte/);
    await open(1947, diskFetch({ 'geo/jurisdicciones/1947.json': bad }));
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId('attribution-layer')).toBeNull();
  });
});

describe('interruptor «Mostrar límites actuales»: agrega, nunca sustituye', () => {
  it('con el interruptor encendido la atribución histórica permanece y se agregan solo líneas actuales que no repiten una línea histórica, más tenues', async () => {
    await open(1895);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(screen.queryByTestId('census-provinces')).toBeNull();
    const before = screen.getByTestId('attribution-layer').innerHTML;
    fireEvent.click(toggle());
    const extra = await screen.findByTestId('census-provinces');
    expect(extra.getAttribute('class')).toMatch(/sx-prov--secondary/);
    expect(Number(extra.getAttribute('data-deduped'))).toBeGreaterThan(0);
    expect(Number(extra.getAttribute('data-deduped'))).toBeLessThan(Number(extra.getAttribute('data-total')));
    expect(screen.getByTestId('attribution-layer').innerHTML).toBe(before);
    expect(screen.getByTestId('legend-provinces').textContent).toMatch(/se dibuja una sola, sin que eso afirme que el límite de la época fuera el actual/);
    expect(screen.getByTestId('legend-provinces').textContent).toMatch(/Línea punteada dorada.*no se oculta/);
    expect(screen.getByTestId('legend-provinces').textContent).toMatch(/Sus nombres llevan «· hoy»/);
    expect(screen.getByTestId('legend-provinces').querySelector('.sx-sw--prov-secondary')).toBeTruthy();
    fireEvent.click(toggle());
    await waitFor(() => expect(screen.queryByTestId('census-provinces')).toBeNull());
    expect(screen.getByTestId('attribution-layer').innerHTML).toBe(before);
  });

  it('cuando ninguna línea actual queda por agregar, no se dibuja nada duplicado y la leyenda lo dice sin afirmar nada sobre la época', async () => {
    await open(1991);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    fireEvent.click(toggle());
    await waitFor(() => expect(screen.getByTestId('legend-provinces').textContent).toMatch(/En este corte no se agrega ninguna línea/));
    expect(screen.queryByTestId('census-provinces')).toBeNull();
    const txt = screen.getByTestId('legend-provinces').textContent!;
    expect(txt).toMatch(/propiedad de la reconstrucción, no un dato de la época/);
    expect(txt).not.toMatch(/coinciden los límites históricos/i);
    expect(screen.getByTestId('attribution-layer').querySelectorAll('.sx-attr__fill')).toHaveLength(doc(1991).features.length);
  });

  it('el rótulo de una provincia actual no repite al de la atribución histórica ni se coloca encima', () => {
    const t = { k: 1, applyX: (x: number) => x, applyY: (y: number) => y };
    const insets = { top: 0, right: 0, bottom: 0, left: 0 };
    const hist = visibleProvLabels([{ name: 'Córdoba', at: [500, 400], size: 300 }], t, false, insets, 1200, 900);
    const rect = (l: { name: string; x: number; y: number }): [number, number, number, number] => { const hw = l.name.length * 4.2 + 6; return [l.x - hw, l.y - 9, l.x + hw, l.y + 5]; };
    const cur = visibleProvLabels([{ name: 'Santa Fe', at: [505, 402], size: 250 }, { name: 'Salta', at: [800, 200], size: 200 }], t, false, insets, 1200, 900, hist.map(rect));
    expect(cur.map((l) => l.name)).toEqual(['Salta']);
  });

  it('las líneas actuales se distinguen de las históricas por color, patrón y grosor; el contorno actual se atenúa con el interruptor encendido (CSS)', () => {
    const rule = (sel: string) => new RegExp(sel.replace(/[.[\]()]/g, '\\$&') + ' \\{([^}]*)\\}').exec(css)![1]!;
    const num = (r: string, p: string) => Number(new RegExp(p + ': ([\\d.]+)').exec(r)![1]);
    const cur = rule('.sx-prov--secondary');
    const firm = rule('.sx-attr__arc--firme'), terr = rule('.sx-attr__arc--territorial'), open = rule('.sx-attr__arc--abierta');
    expect(cur).toMatch(/stroke-dasharray: 0\.1 5/);
    expect(cur).toMatch(/stroke-linecap: round/);
    expect(cur).toMatch(/stroke: rgb\(244 196 96/); // dorado saturado: no es el pálido de las líneas históricas
    expect(firm).not.toMatch(/stroke-dasharray/);
    expect(terr).not.toMatch(/stroke-dasharray/);
    expect(open).toMatch(/stroke-dasharray: 6 3/);
    // más gruesas e intensas las históricas; el punteado actual cubre mucho menos superficie por tramo
    expect(num(firm, 'stroke-width')).toBeGreaterThanOrEqual(1.5);
    expect(num(terr, 'stroke-width')).toBeGreaterThanOrEqual(1.5);
    // contorno actual atenuado con la atribución: más fino y tenue que el estilo de «solicitado» sin atribución
    const contour = /\.sx-ref\[data-emphasis="requested"\]\[data-attribution="true"\] \.sx-ref__land \{([^}]*)\}/.exec(css)![1]!;
    expect(contour).toMatch(/stroke: rgb\(167 193 207 \/ 0\.3\)/);
    expect(num(contour, 'stroke-width')).toBeLessThanOrEqual(1);
    expect(contour).toMatch(/stroke-dasharray: 1 5/);
    // el estilo existente sin atribución no cambia
    expect(css).toMatch(/\.sx-prov--census \{ stroke: #f3dc9a; stroke-width: 1\.9; stroke-opacity: 0\.78; stroke-dasharray: 7 3; \}/);
  });

  it('con el interruptor encendido, el contorno de referencia declara que hay atribución (para atenuarlo) y los rótulos actuales se marcan «· hoy», se distinguen de los históricos y no se repiten', async () => {
    await open(1895);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(screen.getByTestId('story-reference').dataset.attribution).toBe('true');
    fireEvent.click(toggle());
    await waitFor(() => expect(screen.getByTestId('story-reference').dataset.emphasis).toBe('requested'));
    const hist = [...screen.getByTestId('attribution-labels').querySelectorAll('text')].map((t) => t.textContent!.toLowerCase());
    const now = screen.queryByTestId('story-province-labels');
    for (const t of now ? [...now.querySelectorAll('text')] : []) {
      expect(t.textContent).toMatch(/ · hoy$/);
      expect(t.dataset.current).toBe('true');
      expect(hist).not.toContain(t.textContent!.replace(/ · hoy$/, '').toLowerCase());
    }
    expect(css).toMatch(/\.sx-provlabels\[data-secondary="true"\] text \{[^}]*text-transform: none/);
  });

  it('el grupo disperso de la Antártida, Malvinas e islas no se rotula en el mapa (su punto visible caería sobre islas del extremo sur); sí consta en la leyenda y el panel', async () => {
    for (const y of [1947, 1960, 1991]) {
      const d = doc(y);
      const g = d.features.find((f: any) => f.properties.fila === 'antartida-islas');
      expect(g.properties.categoria).toBe('territorio_reclamado');
    }
    await open(1947);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    for (const t of screen.getByTestId('attribution-labels').querySelectorAll('text')) expect(t.textContent).not.toMatch(/antártico|malvinas/i);
    expect(screen.getByTestId('legend-attr-territorio_reclamado')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Unidades y fuentes'));
    expect((await screen.findByTestId('attr-group-antartida-islas')).textContent).toMatch(/Sector Antártico/);
  });

  it('los rótulos de la atribución respetan lo que tapa la interfaz (la leyenda): se pasan los obstáculos medidos a la colocación', () => {
    const t = { k: 1, applyX: (x: number) => x, applyY: (y: number) => y };
    const insets = { top: 0, right: 0, bottom: 0, left: 0 };
    const free = visibleProvLabels([{ name: 'Chubut', at: [500, 500], size: 200 }], t, false, insets, 1200, 900);
    const covered = visibleProvLabels([{ name: 'Chubut', at: [500, 500], size: 200 }], t, false, insets, 1200, 900, [[450, 480, 650, 560]]);
    expect(free).toHaveLength(1);
    expect(covered).toHaveLength(0);
  });
});

describe('funciones de dibujo', () => {
  it('currentLinesNotDrawn: omite los tramos sobre una línea histórica y conserva los que no', () => {
    const arcs = [{ p: [[0, 0], [1, 0]] as Array<[number, number]> }];
    const cur: Array<Array<[number, number]>> = [[[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1]]];
    const r = currentLinesNotDrawn(cur, arcs);
    expect(r.omittedSegments).toBe(1);
    expect(r.totalSegments).toBe(3);
    expect(r.lines).toEqual([[[1, 0], [2, 0]], [[0, 1], [1, 1]]]);
    const near = currentLinesNotDrawn([[[0, COINCIDENCE_TOLERANCE_DEG / 2], [1, COINCIDENCE_TOLERANCE_DEG / 2]]], arcs);
    expect(near.omittedSegments).toBe(1);
    expect(currentLinesNotDrawn([[[0, 0.5], [1, 0.5]]], arcs).omittedSegments).toBe(0);
  });
  it('simplifyScreen: generaliza a 1 px y conserva extremos', () => {
    const pts: Array<[number, number]> = Array.from({ length: 50 }, (_, i) => [i, i % 2 ? 0.2 : 0]);
    const s = simplifyScreen(pts);
    expect(s[0]).toEqual(pts[0]);
    expect(s[s.length - 1]).toEqual(pts[49]);
    expect(s.length).toBeLessThan(pts.length / 4);
  });
  it('estilos de línea: sólida entre provincias o jurisdicciones especiales, arena con territorio, punteada con espacio reclamado o referencia estadística', () => {
    expect(arcStyle('provincia', 'provincia')).toBe('firme');
    expect(arcStyle('provincia', 'jurisdiccion_especial')).toBe('firme');
    expect(arcStyle('provincia', 'territorio_nacional')).toBe('territorial');
    expect(arcStyle('territorio_nacional', 'territorio_reclamado')).toBe('abierta');
    expect(arcStyle('provincia', 'referencia_estadistica')).toBe('abierta');
  });
  it('nombres cortos para el mapa', () => {
    expect(shortName('Provincia de Córdoba')).toBe('Córdoba');
    expect(shortName('Territorio Nacional del Chaco')).toBe('Chaco');
    expect(shortName('Patagonia')).toBe('Patagonia');
  });
});

describe('panel «Censo»: certeza y limitaciones sin mensajes internos', () => {
  it('lista cada grupo con las cuatro dimensiones, el fundamento enlazado y las limitaciones; el texto no contiene lenguaje de desarrollo', async () => {
    await open(1991);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    fireEvent.click(screen.getByText('Unidades y fuentes'));
    const panel = await screen.findByTestId('attribution-panel');
    expect(panel.querySelector('[data-testid="attribution-warning"]')!.textContent).toBe(doc(1991).warning);
    const tdf = panel.querySelector('[data-testid="attr-group-tierra-del-fuego"]') as HTMLDetailsElement;
    expect(tdf).toBeTruthy();
    expect(tdf.textContent).toMatch(/Existencia/);
    expect(tdf.textContent).toMatch(/Condición administrativa/);
    expect(tdf.textContent).toMatch(/Límites geográficos/);
    expect(tdf.textContent).toMatch(/Control efectivo.*no se representa/);
    expect(tdf.textContent).toMatch(/artículo 1 de la Ley 23\.775.*observado.*no se promulgó/);
    expect(tdf.querySelector('a[href^="https://"]')).toBeTruthy();
    expect(panel.textContent).not.toMatch(/R2-|B1|B2|prototipo|research\/|borrador|TODO/i);
    expect(screen.getByTestId('census-no-mesh').textContent).toMatch(/atribuciones administrativas de abajo/);
  });
});

describe('compilación pública: solo lo aprobado, solo lo declarado', () => {
  const paths = defaultPaths(ROOT);
  const approve = (inv: any, ids: string[]) => ({
    declaracionPublica: 'Compilación de prueba.',
    aprobaciones: ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-25', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s: string) => [s, true])), reconoce: [...u.acks] }; }),
  });

  it('sin el componente aprobado, el manifiesto no declara cortes y el visor no pide ningún archivo de atribución', async () => {
    const review = syntheticReview(paths.data);
    const inv = buildInventory(review);
    const ledger = approve(inv, ['component:censos', 'scene:s02']);
    const out = compose(review, inv, evaluate(inv, ledger), ledger, { generatedOn: '2026-10-25' });
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.jurisdicciones).toBeUndefined();
    const mem = memoryFetch(out.files);
    await open(1947, mem.fn);
    await new Promise((r) => setTimeout(r, 200));
    expect(mem.calls.some((c) => c.includes('jurisdicciones'))).toBe(false);
    expect(screen.queryByTestId('attribution-layer')).toBeNull();
  });

  it('aprobado (con la licencia resuelta por el autor, simulada en memoria), el manifiesto declara solo los cortes aprobados y el visor los usa', async () => {
    const review = syntheticReview(paths.data);
    for (const f of review.files.filter((x: string) => x.startsWith('geo/jurisdicciones/'))) {
      review.bytes.set(f, Buffer.from(review.bytes.get(f)!.toString('utf8').replace('"status":"pending"', '"status":"verified"')));
    }
    const inv = buildInventory(review);
    expect(inv.byId.get('component:jurisdicciones')!.problems).toEqual([]);
    const ledger = approve(inv, ['component:censos', 'component:jurisdicciones', 'scene:s02']);
    const ev = evaluate(inv, ledger);
    expect(ev.ok).toBe(true);
    const out = compose(review, inv, ev, ledger, { generatedOn: '2026-10-25' });
    const declared = JSON.parse(out.files.get('manifest.json')!.toString()).files.jurisdicciones as Record<string, string>;
    expect(Object.keys(declared).sort()).toEqual(['1869', '1895', '1947', '1960', '1991']);
    expect(declared['1947' as keyof typeof declared]).toBe('geo/jurisdicciones/1947.json');
    expect(out.files.has('jurisdicciones/matriz-estatus.json')).toBe(false); // la matriz es otro componente, no aprobado
    const mem = memoryFetch(out.files);
    await open(1947, mem.fn);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(mem.calls.filter((c) => c.includes('jurisdicciones'))).toEqual(['geo/jurisdicciones/1947.json']);
  });

  it('con el archivo real (licencia pendiente) la compuerta rechaza aprobar el componente', () => {
    const review = loadReview(paths.data);
    const inv = buildInventory(review);
    const ev = evaluate(inv, approve(inv, ['component:jurisdicciones']));
    expect(ev.approved.has('component:jurisdicciones')).toBe(false);
  });
});

void act;

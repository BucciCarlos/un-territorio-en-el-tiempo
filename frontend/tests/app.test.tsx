import { render, screen, within, waitFor, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App, Atlas, defaultPeriodId } from '../src/App';
import { prepareForD3 } from '../src/map/prepare';
import { makePath, makeProjection } from '../src/map/projection';
import { computeComposition } from '../src/map/composition';
import { CENSUS_YEARS, controlledFetch, diskFetch, loadRealData, readCensusGeo } from './helpers';
import { syntheticData, syntheticGeo } from './fixtures/synthetic';

const BASE = 'http://test.local/data/';
type User = ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  window.history.replaceState(null, '', '#');
});

// d3-drag (dentro de d3-zoom) limpia su manejador de clic con setTimeout(0) tras cada pulsación;
// se le cede un tick para que no se ejecute después de desmontar jsdom.
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
});

const renderReal = (hash = '', fetchImpl: any = diskFetch()) => {
  window.history.replaceState(null, '', hash || '#');
  return render(<App dataBase={BASE} fetchImpl={fetchImpl} />);
};
const timeline = () => screen.getByRole('radiogroup', { name: /períodos históricos y cortes censales/i });
const goTo = (user: User, name: RegExp) => user.click(within(timeline()).getByRole('radio', { name }));
const shapes = (c: HTMLElement) => c.querySelectorAll('.shape--census');
const waitShapes = (c: HTMLElement, n: number) => waitFor(() => expect(shapes(c)).toHaveLength(n), { timeout: 8000 });
const tab = (name: RegExp) => screen.getByRole('tab', { name });

/* ───────────────────────── Períodos narrativos (sin geometrías) ───────────────────────── */

/* La historia inmersiva (modo principal) se prueba en tests/fase6a.test.tsx. */

/* ───────────────────────── Línea de tiempo ───────────────────────── */

describe('línea de tiempo de las divisiones censales (modo complementario)', () => {
  it('muestra solo los diez cortes, a escala, con su rótulo de reconstrucción retrospectiva', async () => {
    renderReal('#p=corte-1869');
    await screen.findByRole('radiogroup');
    const groups = [...document.querySelectorAll('.timeline__group')];
    expect(groups.map((g) => g.getAttribute('data-group'))).toEqual(['snapshot']);
    expect(groups[0]!.querySelectorAll('[role=radio]')).toHaveLength(10);
    expect(groups[0]!).toHaveTextContent(/Cortes censales · reconstrucciones retrospectivas/);
    expect(document.querySelector('.timeline__caption')).toHaveTextContent(/no una cronología cartográfica continua/i);
    await screen.findByTestId('map-attribution'); // espera la carga diferida del corte
  });

  it('se opera con teclado a través de los diez cortes (flechas, Inicio, Fin)', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByRole('radiogroup');
    const radios = within(timeline()).getAllByRole('radio');
    expect(radios).toHaveLength(10);
    const checked = () => radios.find((r) => r.getAttribute('aria-checked') === 'true')!;
    expect(checked()).toBe(radios[0]);
    expect(radios[0]).toHaveAttribute('tabindex', '0');
    expect(radios[1]).toHaveAttribute('tabindex', '-1');
    radios[0]!.focus();
    await user.keyboard('{ArrowRight}');
    expect(checked()).toBe(radios[1]);
    expect(radios[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(checked()).toBe(radios[9]);
    expect(screen.getByRole('heading', { level: 2, name: 'Corte censal 2010' })).toBeInTheDocument();
    await user.keyboard('{Home}');
    expect(checked()).toBe(radios[0]);
  });

  it('los botones anterior/siguiente funcionan y se deshabilitan en los extremos', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByRole('radiogroup');
    const prev = screen.getByRole('button', { name: /período anterior/i });
    const next = screen.getByRole('button', { name: /período siguiente/i });
    expect(prev).toBeDisabled();
    await user.click(next);
    expect(screen.getByRole('heading', { level: 2, name: 'Corte censal 1895' })).toBeInTheDocument();
    expect(prev).toBeEnabled();
  });

  it('el enlace #p= abre las divisiones censales; sin enlace se abre la historia; un #p= general cae en el primer corte', async () => {
    expect(defaultPeriodId(loadRealData())).toBe('corte-1869');
    const first = renderReal('');
    expect(await screen.findByTestId('cover')).toBeInTheDocument();
    first.unmount();
    const second = renderReal('#p=corte-1914');
    expect(await screen.findByRole('heading', { level: 2, name: 'Corte censal 1914' })).toBeInTheDocument();
    second.unmount();
    renderReal('#p=precolonial');
    expect(await screen.findByRole('heading', { level: 2, name: 'Corte censal 1869' })).toBeInTheDocument();
  });
});

/* ───────────────────────── Cortes censales reales ───────────────────────── */

describe('cortes censales con los datos reales', () => {
  it('carga diferida: solo se descarga el corte seleccionado', async () => {
    const net = controlledFetch();
    const { container } = renderReal('#p=corte-1869', net.fn);
    await waitShapes(container, 291);
    expect(net.calls.filter((c) => c.endsWith('.geojson'))).toEqual(['geo/censos/1869.geojson']);
  });

  it('mientras descarga, muestra «cargando» y no el estado «pendiente de validación»', async () => {
    const net = controlledFetch();
    net.hold('geo/censos/1869.geojson');
    const { container } = renderReal('#p=corte-1869', net.fn);
    expect(await screen.findByTestId('map-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('map-empty')).toBeNull();
    act(() => net.release('geo/censos/1869.geojson'));
    await waitShapes(container, 291);
    expect(screen.queryByTestId('map-loading')).toBeNull();
  });

  it('dibuja las geometrías reales y rotula su naturaleza, fuente, licencia y estado', async () => {
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    const chip = container.querySelector('[data-layer-chip="division-censal-1869"]')!;
    expect(chip).toHaveTextContent('División estadística reconstruida · no es control ni jurisdicción');
    expect(screen.getByTestId('map-attribution')).toHaveTextContent(/Rodríguez/);
    expect(screen.getByTestId('map-attribution')).toHaveTextContent(/CC BY 2\.5 AR/);
    expect(screen.getByTestId('map-attribution')).toHaveTextContent(/simplificadas/);
    expect(screen.getByRole('group', { name: /291 unidades censales/ })).toBeInTheDocument();
  });

  it('expresa en el período las advertencias esenciales (reconstrucción, no jurisdicción, no control, no indígena, no frontera, simplificación)', async () => {
    renderReal('#p=corte-1895');
    await screen.findByTestId('census-warnings');
    const box = screen.getByTestId('census-warnings');
    for (const w of ['RECONSTRUCCION_RETROSPECTIVA', 'ESTADISTICA_NO_JURISDICCION', 'NO_CONTROL_EFECTIVO', 'NO_TERRITORIO_INDIGENA', 'NO_FRONTERA_DE_EPOCA', 'SIMPLIFICACION_WEB']) {
      expect(box.querySelector(`[data-warning="${w}"]`), w).not.toBeNull();
    }
    expect(box).toHaveTextContent(/No indica control efectivo/);
    expect(box).toHaveTextContent(/No representa territorios indígenas/);
    expect(box).toHaveTextContent(/El contorno es el actual/);
    await screen.findByTestId('map-attribution'); // espera la carga diferida del corte antes de terminar
  });

  it('la capa se muestra «pendiente de validación», en revisión y NO validada; no se elevan estados', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1895');
    await screen.findByTestId('census-warnings');
    await user.click(tab(/capas/i));
    const card = document.querySelector('li.layer[data-layer-id="division-censal-1895"]') as HTMLElement;
    expect(card.querySelector('.badge[data-status="pending_validation"]')).toHaveTextContent('Cartografía pendiente de validación');
    expect(card.querySelector('.badge[data-validation="in_review"]')).toHaveTextContent('En revisión');
    expect(card.querySelector('.badge[data-validation="validated"]')).toBeNull();
    expect(within(card).getByTestId('review-note')).toHaveTextContent(/falta revisión histórica humana/i);
    expect(card.querySelector('.layer__cat')).toHaveTextContent(/^División censal reconstruida · /);
    // la ranura de jurisdicción formal sigue vacía y se distingue de la reconstrucción censal
    const slot = document.querySelector('[data-layer-id="jurisdicciones-administrativas"]') as HTMLElement;
    expect(slot.querySelector('.badge[data-status="no_data"]')).not.toBeNull();
  });

  it('los diez cortes se renderizan con el número exacto de unidades declarado', async () => {
    const user = userEvent.setup();
    const data = loadRealData();
    const { container } = renderReal('#p=corte-1869');
    await screen.findByRole('radiogroup');
    let total = 0;
    for (const y of CENSUS_YEARS) {
      await goTo(user, new RegExp(`Corte censal ${y}`));
      const expected = data.census!.cortes.find((c) => c.year === y)!.entities;
      await waitShapes(container, expected);
      total += expected;
      expect(container.querySelector(`[data-layer-id="division-censal-${y}"]`)).not.toBeNull();
      expect(container.querySelectorAll('[data-layer-id^="division-censal"]')).toHaveLength(1);
    }
    expect(total).toBe(4770);
  }, 60000);

  it('cada trazado del DOM es la geometría de SU unidad (id ↔ área representada)', async () => {
    const { container } = renderReal('#p=corte-1914');
    await waitShapes(container, 454);
    // el mapa de pruebas mide 800×600 (valor por defecto sin diseño) y usa los márgenes de la composición apilada
    const path = makePath(makeProjection(800, 600, computeComposition('stacked', window.innerWidth, window.innerHeight).padding));
    const fc = prepareForD3(readCensusGeo(1914));
    const byId = new Map(fc.features.map((f) => [String(f.properties!.id), path(f)]));
    for (const el of container.querySelectorAll('.shape--census')) {
      expect(el.getAttribute('d'), el.getAttribute('data-unit-id')!).toBe(byId.get(el.getAttribute('data-unit-id')!));
    }
  });

  it('Montecarlo (Misiones, 1947) no tiene geometría y se declara; el Sector Antártico fuera del encuadre se anuncia', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1947');
    await waitShapes(container, 482);
    // «Montecarlo» y «San Pedro» comparten LINK_ 54422: el id 1947-54422 es de San Pedro; Montecarlo no tiene trazado.
    expect(readCensusGeo(1947).features.some((f) => f.properties!.nombre === 'Montecarlo')).toBe(false);
    expect(container.querySelectorAll('[data-unit-id]')).toHaveLength(482);
    const outside = await screen.findByTestId('map-outside');
    expect(outside).toHaveTextContent(/Fuera del encuadre inicial, pero incluidas en el corte/);
    expect(outside).toHaveTextContent(/Sector Antartico e Islas del Atlantico Sur/);
    expect(container.querySelector('[data-marco="insular_o_antartico"]')).not.toBeNull(); // se dibuja, no se oculta
    await user.click(tab(/unidades/i));
    expect(screen.getByTestId('excluded-units')).toHaveTextContent(/Montecarlo/);
    expect(screen.getByTestId('excluded-units')).toHaveTextContent(/No se inventó ninguna geometría/);
    expect(screen.getByTestId('excluded-units')).toHaveTextContent(/LINK_ 54422/);
    // la unidad que conserva ese código se identifica por su nombre, sin asumir correspondencia
    await user.type(screen.getByLabelText(/buscar por nombre o código/i), '54422');
    expect(document.querySelectorAll('.unit-list__item')).toHaveLength(1);
    expect(document.querySelector('.unit-list__item')).toHaveTextContent('San Pedro');
  });

  it('en 1869 (solo Malvinas, que cabe en el encuadre) no hay aviso de unidades fuera de encuadre', async () => {
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    expect(screen.queryByTestId('map-outside')).toBeNull();
  });
});

/* ───────────────────────── Selección de unidades ───────────────────────── */

describe('selección de unidades y atributos', () => {
  it('seleccionar en el mapa resalta EXACTAMENTE la unidad pulsada y muestra su tarjeta', async () => {
    const { container } = renderReal('#p=corte-1895');
    await waitShapes(container, 424);
    const target = container.querySelector('[data-unit-id="1895-94-islas-malvinas"]') as SVGPathElement;
    expect(target).not.toBeNull();
    fireEvent.click(target); // clic directo: d3-zoom en jsdom no admite los mousedown sintéticos de user-event
    const card = await screen.findByTestId('map-unit-card');
    expect(card).toHaveTextContent('Islas Malvinas');
    expect(screen.getByTestId('selected-shape').getAttribute('d')).toBe(target.getAttribute('d'));
    // alternar: volver a pulsar deselecciona
    fireEvent.click(target);
    expect(screen.queryByTestId('map-unit-card')).toBeNull();
    expect(screen.queryByTestId('selected-shape')).toBeNull();
  });

  it('«Ver atributos» abre la pestaña Unidades con SOLO los campos del archivo', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    fireEvent.click(container.querySelector('[data-unit-id="1869-99000"]')!); // «Patagonia resto»
    await user.click(within(screen.getByTestId('map-unit-card')).getByRole('button', { name: /ver atributos/i }));
    const card = await screen.findByTestId('unit-card');
    expect(card).toHaveTextContent('Patagonia resto');
    expect(card).toHaveTextContent(/Sin provincia actual · código 99 \(convención del autor: no es una provincia\)/);
    expect(card).toHaveTextContent(/no es estable entre cortes/);
    expect(card).toHaveTextContent(/No se muestran superficies/);
    for (const forbidden of [/km²/i, /hect[aá]reas/i, /control efectivo del estado/i, /ocupaci[oó]n/i]) {
      expect(card.textContent).not.toMatch(forbidden);
    }
    // fuente y licencia consultables desde la ficha
    await user.click(within(card).getByText(/Fuente y licencia/));
    expect(card).toHaveTextContent(/CC BY 2\.5 AR/);
    expect(card).toHaveTextContent(/Rodríguez/);
    expect(card).toHaveTextContent(/Departamentos_1869\.shp/);
  });

  it('entidad sin código y con identificador derivado: se explica sin inventar (Malvinas 1869)', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByTestId('census-warnings');
    await user.click(tab(/unidades/i));
    await screen.findByRole('list', { name: /unidades censales del corte/i });
    await user.type(screen.getByLabelText(/buscar por nombre o código/i), 'malvinas');
    const items = screen.getAllByRole('button', { pressed: false }).filter((b) => b.hasAttribute('data-unit-id'));
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('sin LINK_');
    await user.click(items[0]!);
    const card = screen.getByTestId('unit-card');
    expect(card).toHaveTextContent('Sin código en la fuente');
    expect(card.querySelector('[data-flag="id_derivado"]')).not.toBeNull();
    expect(card).toHaveTextContent(/Islas y sector antártico/);
    expect(card).toHaveTextContent(/No indica administración efectiva/);
    expect(card).toHaveTextContent(/Insular o antártico/);
  });

  it('la lista es una alternativa completa al mapa: búsqueda sin acentos, filtro por provincia y operación por teclado', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1914');
    await screen.findByTestId('census-warnings');
    await user.click(tab(/unidades/i));
    await screen.findByRole('list', { name: /unidades censales del corte/i });
    expect(screen.getByTestId('units-count')).toHaveTextContent(/454 unidades/);
    const search = screen.getByLabelText(/buscar por nombre o código/i);
    await user.type(search, 'CORDOBA');
    expect(screen.getByTestId('units-count')).toHaveTextContent(/de 454 unidades/);
    await user.clear(search);
    await user.type(search, 'graneros');
    expect(screen.getByTestId('units-count')).toHaveTextContent(/2 de 454/);
    // teclado: Tab hasta el primer resultado y Enter
    await user.tab(); // select de provincia
    await user.tab(); // primer resultado
    const first = document.activeElement as HTMLElement;
    expect(first).toHaveAttribute('data-unit-id');
    await user.keyboard('{Enter}');
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('unit-card')).toHaveTextContent('Graneros');
    // filtro por provincia
    await user.clear(search);
    await user.selectOptions(screen.getByLabelText(/provincia actual/i), '06');
    expect(Number(/(\d+) de 454/.exec(screen.getByTestId('units-count').textContent!)![1])).toBeGreaterThan(50);
    await user.type(search, 'zzzz');
    expect(screen.getByText(/ninguna unidad coincide/i)).toBeInTheDocument();
  });

  it('elegir una unidad en la lista la resalta en el mapa', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1960');
    await waitShapes(container, 508);
    await user.click(tab(/unidades/i));
    await user.type(screen.getByLabelText(/buscar por nombre o código/i), 'puerto la plata');
    await user.click(document.querySelector('.unit-list__item')!);
    const sel = screen.getByTestId('selected-shape');
    expect(sel.getAttribute('d')).toBe(container.querySelector(`[data-unit-id="${document.querySelector('.unit-list__item')!.getAttribute('data-unit-id')}"]`)!.getAttribute('d'));
    expect(screen.getByTestId('unit-card').querySelector('[data-flag="poligono_aproximado_segun_autor"]')).not.toBeNull();
    expect(screen.getByTestId('unit-card')).toHaveTextContent(/aproximada o artificial/);
  });

  it('cambiar de corte limpia la selección (los ids no son estables entre cortes)', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1895');
    await waitShapes(container, 424);
    fireEvent.click(container.querySelector('[data-unit-id="1895-94-islas-malvinas"]')!);
    expect(screen.getByTestId('map-unit-card')).toBeInTheDocument();
    await goTo(user, /Corte censal 1914/);
    expect(screen.queryByTestId('map-unit-card')).toBeNull();
    await waitShapes(container, 454);
    expect(screen.queryByTestId('selected-shape')).toBeNull();
  });

  it('Escape en el mapa quita la selección', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    fireEvent.click(container.querySelector('[data-unit-id="1869-99000"]')!);
    expect(screen.getByTestId('map-unit-card')).toBeInTheDocument();
    act(() => (screen.getByRole('group', { name: /mapa del período/i }) as unknown as SVGElement).focus());
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('map-unit-card')).toBeNull();
  });
});

/* ───────────────────────── Cambio rápido de período y fallos ───────────────────────── */

describe('carreras de red y fallos de carga', () => {
  it('cambio rápido 1895 → 1914 con 1895 retrasada: gana el último período elegido', async () => {
    const user = userEvent.setup();
    const net = controlledFetch();
    net.hold('geo/censos/1895.geojson');
    const { container } = renderReal('#p=corte-1869', net.fn);
    await waitShapes(container, 291);
    await goTo(user, /Corte censal 1895/);
    expect(await screen.findByTestId('map-loading')).toBeInTheDocument();
    await goTo(user, /Corte censal 1914/);
    await waitShapes(container, 454);
    act(() => net.release('geo/censos/1895.geojson')); // llega tarde
    await new Promise((r) => setTimeout(r, 80));
    expect(shapes(container)).toHaveLength(454);
    expect(container.querySelector('[data-layer-id="division-censal-1914"]')).not.toBeNull();
    expect(container.querySelector('[data-layer-id="division-censal-1895"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Corte censal 1914' })).toBeInTheDocument();
  });

  it('una respuesta fallida muestra error con «Reintentar» y se recupera', async () => {
    const user = userEvent.setup();
    const net = controlledFetch();
    net.fail('geo/censos/1895.geojson');
    const { container } = renderReal('#p=corte-1895', net.fn);
    const err = await screen.findByTestId('map-error');
    expect(err).toHaveTextContent(/respondió 503/);
    expect(screen.queryByTestId('map-empty')).toBeNull();
    expect(shapes(container)).toHaveLength(0);
    await user.click(tab(/unidades/i));
    expect(screen.getByTestId('units-error')).toBeInTheDocument();
    net.unfail('geo/censos/1895.geojson');
    await user.click(within(err).getByRole('button', { name: /reintentar/i }));
    await waitShapes(container, 424);
    expect(screen.queryByTestId('map-error')).toBeNull();
  });

  it('un archivo corrupto no se dibuja y se informa', async () => {
    const real = diskFetch();
    const bad = async (u: string) => {
      if (!u.endsWith('1869.geojson')) return real(u);
      return { ok: true, status: 200, json: async () => ({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: null }] }) };
    };
    const { container } = renderReal('#p=corte-1869', bad);
    expect(await screen.findByTestId('map-error')).toHaveTextContent(/no pasa la verificación/);
    expect(shapes(container)).toHaveLength(0);
  });

  it('ocultar la capa censal la saca del mapa y la pestaña Unidades lo informa sin romperse', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    await user.click(tab(/capas/i));
    await user.click(screen.getByRole('checkbox', { name: /divisiones censales 1869/i }));
    expect(shapes(container)).toHaveLength(0);
    await user.click(tab(/unidades/i));
    expect(screen.getByTestId('units-empty')).toBeInTheDocument();
  });
});

/* ───────────────────────── Paquete de datos inválido ───────────────────────── */

describe('estados de error del paquete de datos', () => {
  it('muestra error y permite reintentar cuando falla la red', async () => {
    const user = userEvent.setup();
    let fail = true;
    const real = diskFetch();
    const flaky = async (u: string) => (fail ? { ok: false, status: 500, json: async () => ({}) } : real(u));
    renderReal('#p=corte-1869', flaky);
    expect(await screen.findByRole('alert')).toHaveTextContent(/no se pudieron cargar/i);
    fail = false;
    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('rechaza un paquete con fuente restringida (ANIDA) y lo explica', async () => {
    const sources = loadRealData().sources;
    sources.push({
      id: 'anida-capa', kind: 'cartographic', title: 'Capa X', evidence: 'institutional',
      license: { name: 'CC BY-NC-ND 4.0', status: 'verified', url: 'https://x.test' },
    });
    renderReal('', diskFetch({ 'sources.json': sources }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/verificación de integridad/i);
    expect(alert).toHaveTextContent(/licencia restringida/i);
    expect(screen.queryByRole('radiogroup')).toBeNull();
  });

  it('rechaza un paquete que marca un corte como validado sin revisión humana', async () => {
    const layers = loadRealData().layers.map((l) =>
      l.id === 'division-censal-1869'
        ? { ...l, dataStatus: 'validated' as const, validation: { status: 'validated' as const } }
        : l,
    );
    renderReal('', diskFetch({ 'layers.json': layers }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/revisión humana/i);
  });

  it('rechaza metadatos de corte sin las advertencias esenciales', async () => {
    const census = loadRealData().census!;
    census.cortes[0]!.advertencias = census.cortes[0]!.advertencias.filter((w) => w !== 'NO_CONTROL_EFECTIVO');
    renderReal('', diskFetch({ 'census/viewer-metadata.json': census }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/advertencia esencial NO_CONTROL_EFECTIVO/);
  });

  it('rechaza JSON inválido', async () => {
    const real = diskFetch();
    const broken = async (u: string) =>
      u.endsWith('periods.json') ? { ok: true, status: 200, json: async () => { throw new Error('x'); } } : real(u);
    renderReal('', broken);
    expect(await screen.findByRole('alert')).toHaveTextContent(/JSON válido/);
  });
});

/* ───────────────────────── Panel, leyenda, móvil ───────────────────────── */

describe('panel, leyenda y accesibilidad', () => {
  it('el mapa tiene alternativa textual y controles de teclado, incluido «ver todo»', async () => {
    renderReal('#p=corte-1869');
    const map = await screen.findByRole('group', { name: /mapa del período/i });
    expect(map).toHaveAttribute('tabindex', '0');
    for (const n of [/acercar/i, /alejar/i, /encuadre inicial/i, /ver todo el conjunto cargado/i]) {
      expect(screen.getByRole('button', { name: n })).toBeInTheDocument();
    }
    await screen.findByTestId('map-attribution'); // espera la carga diferida del corte antes de terminar
  });

  it('las pestañas (cinco) se recorren con flechas', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByTestId('census-warnings');
    expect(screen.getAllByRole('tab')).toHaveLength(5);
    tab(/período/i).focus();
    await user.keyboard('{ArrowRight}');
    expect(tab(/capas/i)).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(tab(/unidades/i)).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(tab(/fuentes/i)).toHaveAttribute('aria-selected', 'true');
  });

  it('la leyenda incluye la categoría «división censal reconstruida» junto a las originales', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByTestId('census-warnings');
    await user.click(tab(/capas/i));
    const legend = screen.getByRole('heading', { name: 'Leyenda' }).closest('section')!;
    expect(within(legend).getByText('División censal reconstruida')).toBeInTheDocument();
    expect(within(legend).getByText(/No es jurisdicción formal, control efectivo, frontera de época ni territorio indígena/)).toBeInTheDocument();
    for (const t of [/Límites aproximados/, /Período impreciso/, /Fuentes contradictorias/, /Reconstrucción retrospectiva/, /Jurisdicción nominal/]) {
      expect(within(legend).getAllByText(t).length).toBeGreaterThan(0);
    }
    expect(legend.querySelectorAll('.legend__list')[0]!.querySelectorAll('li')).toHaveLength(6);
  });

  it('la pestaña Fuentes muestra la fuente censal incorporada con licencia, atribución y condiciones, y el enlace «atribución completa» del mapa lleva allí', async () => {
    const user = userEvent.setup();
    const { container } = renderReal('#p=corte-1869');
    await waitShapes(container, 291);
    await user.click(within(screen.getByTestId('map-attribution')).getByRole('button', { name: /atribución completa/i }));
    expect(tab(/fuentes/i)).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent(/Base cartográfica de departamentos/);
    expect(panel).toHaveTextContent(/Atribución obligatoria/);
    expect(panel).toHaveTextContent(/Indicar los cambios realizados/);
    expect(panel).toHaveTextContent(/Trasladar el aviso de no oficialidad del autor/);
  });

  it('en móvil la hoja inferior se abre y cierra con un botón accesible', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByTestId('census-warnings');
    const handle = screen.getByRole('button', { name: /ver detalle/i });
    expect(handle).toHaveAttribute('aria-expanded', 'false');
    await user.click(handle);
    expect(screen.getByRole('button', { name: /cerrar detalle/i })).toHaveAttribute('aria-expanded', 'true');
  });

  it('el panel de acontecimientos muestra el estado de ausencia (los acontecimientos son de la Fase 4C)', async () => {
    const user = userEvent.setup();
    renderReal('#p=corte-1869');
    await screen.findByTestId('census-warnings');
    await user.click(tab(/hechos/i));
    expect(screen.getByTestId('events-empty')).toHaveTextContent(/sin acontecimientos documentados/i);
  });
});

/* Fixtures SINTÉTICAS (tests/fixtures/synthetic.ts): camino «con datos» para capas no censales. */
describe('mapa con datos sintéticos de prueba (capas no censales)', () => {
  const geoFetch = (fc: unknown = syntheticGeo) => diskFetch({ 'geo/test-layer.geojson': fc });
  // Los datos de prueba se muestran en el modo de divisiones censales con «Virreinato» como parada de la regla (para ejercitar capas no censales).
  const asCensusMode = () => {
    const d = syntheticData();
    d.periods = d.periods.map((p) => (p.id === 'virreinato' ? { ...p, kind: 'snapshot' as const } : p));
    window.history.replaceState(null, '', '#p=corte-1869');
    return d;
  };
  const mount = () => render(<Atlas data={asCensusMode()} dataBase={BASE} fetchImpl={geoFetch()} />);
  const toVirreinato = async (user: User) => {
    await user.click(within(timeline()).getByRole('radio', { name: /Virreinato/ }));
  };

  it('dibuja la capa con la codificación de su categoría y rotula su naturaleza', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    await toVirreinato(user);
    await waitFor(() => expect(container.querySelectorAll('.shape:not(.shape--census)')).toHaveLength(1));
    const path = container.querySelector('.shape:not(.shape--census)') as SVGPathElement;
    expect(path.getAttribute('style')).toContain('pat-administrative_jurisdiction');
    expect(path.getAttribute('data-feature-id')).toBe('test-feature');
    expect(container.querySelector('.shape__halo')).not.toBeNull();
    expect(screen.getByRole('list', { name: /capas visibles en el mapa/i })).toHaveTextContent(/reconstrucción/i);
    expect(screen.queryByTestId('map-empty')).toBeNull();
  });

  it('solo dibuja marcadores de eventos con ubicación documentada; el otro se lista sin marcador', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    await toVirreinato(user);
    const markers = container.querySelectorAll('.marker');
    expect(markers).toHaveLength(1);
    expect(markers[0]).toHaveAttribute('aria-label', expect.stringContaining('Hecho sintético ubicado'));
    expect(container.querySelector('.marker__uncertainty')).not.toBeNull();
    await user.click(tab(/hechos/i));
    const list = screen.getByRole('tabpanel');
    expect(within(list).getByText(/Hecho sintético sin lugar/)).toBeInTheDocument();
    expect(within(list).getByText(/Sin ubicación documentada: no se muestra en el mapa/)).toBeInTheDocument();
    expect(within(list).getAllByText(/Fuentes y licencia \(1\)/)).toHaveLength(2);
  });

  it('el marcador se activa con teclado y resalta el evento en el panel', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    await toVirreinato(user);
    const marker = container.querySelector('.marker') as SVGGElement;
    act(() => marker.focus());
    await user.keyboard('{Enter}');
    expect(marker).toHaveAttribute('aria-pressed', 'true');
    expect(tab(/hechos/i)).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelector('.event[data-selected="true"]')).toHaveTextContent(/Hecho sintético ubicado/);
    await user.keyboard('{Enter}');
    expect(marker).toHaveAttribute('aria-pressed', 'false');
  });

  it('un GeoJSON que no cumple el contrato no se dibuja y se informa el error', async () => {
    const user = userEvent.setup();
    const bad = structuredClone(syntheticGeo);
    bad.features[0]!.properties = {};
    const { container } = render(<Atlas data={asCensusMode()} dataBase={BASE} fetchImpl={geoFetch(bad)} />);
    await toVirreinato(user);
    expect(await screen.findByText(/no pasa la verificación/i, { selector: '.map__error *' })).toBeInTheDocument();
    expect(container.querySelectorAll('.shape:not(.shape--census)')).toHaveLength(0);
  });
});


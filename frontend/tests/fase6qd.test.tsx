/**
 * Fase 6Q-D — refinamiento visual y experiencia cartográfica.
 * Cubre lo que el E2E (scripts/e2e-fase6qd.mjs) no puede medir en jsdom: reglas de activación, fichas derivadas de datos reales,
 * ausencia de nombres/ubicaciones inventados, orden y accesibilidad de la columna de controles, secuencias sin rutas ni pines y
 * conservación de las restricciones de 6P.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes } from '../src/story/scenes';
import { areasView } from '../src/story/layers';
import { evidenceCardsFor } from '../src/story/IndigenousInfo';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { diskFetch, loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const BASE = '/data';
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');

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
const renderApp = (hash: string) => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
};
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
};
const lobes = (c: HTMLElement) => [...c.querySelectorAll<SVGElement>('.sx-area')];

describe('6Q-D · pueblos originarios: activación automática y límites del prototipo', () => {
  it('el régimen documentado activa el esquema solo en s01: ninguna otra de las 54 escenas lo tiene disponible', () => {
    const pkg = data.narrativeAreas!;
    const on = scenes.filter((s) => areasView(s, pkg).available && areasView(s, pkg).defaultOn).map((s) => s.id);
    expect(on).toEqual(['s01']);
    expect(scenes).toHaveLength(54);
  });

  it('el paquete sigue siendo prototipo no publicable, sin geometrías, sin aprobaciones y excluido de lo público (6P intacto)', () => {
    const pkg = data.narrativeAreas!;
    expect(pkg.publicable).toBe(false);
    expect(pkg.publicationApproved).toBe(false);
    expect(pkg.publicacion).toBe('excluida_de_toda_compilacion_publica');
    expect(pkg.review.publication).toBe('not_approved');
    expect(JSON.stringify(pkg)).not.toMatch(/"(coordinates|polygons?|geometry|geometries|LineString|Polygon|MultiPolygon)"/i);
    const ledger = JSON.parse(readFileSync(resolve(ROOT, 'content/aprobaciones.json'), 'utf8'));
    expect(JSON.stringify(ledger)).not.toMatch(/"decision"\s*:\s*"aprobado"|"approved"\s*:\s*true/);
  });

  it('en revisión, s01 muestra las manchas sin interruptor; al avanzar se retiran y no vuelven en escenas posteriores', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    expect(screen.queryByRole('switch', { name: /prototipo|manchas/i })).toBeNull();
    expect(screen.getByTestId('story-indigenous')).toHaveAttribute('data-on', 'true');
    expect(lobes(container).length).toBeGreaterThanOrEqual(15);
    await user.click(screen.getByTestId('nav-next'));
    expect(lobes(container)).toHaveLength(0);
    await user.click(screen.getByTestId('rail-s05'));
    expect(lobes(container)).toHaveLength(0);
  });

  it('las manchas son elipses uniformes: sin región, sin pueblo, sin nombres y con la intensidad fija (no codifica población)', async () => {
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const ls = lobes(container);
    for (const l of ls) {
      expect(l.hasAttribute('data-region')).toBe(false);
      expect(l.getAttribute('aria-label')).toBeNull();
      expect(l.style.opacity).toBe('1');
    }
    const svgText = container.querySelector('[data-testid="story-svg"]')!.textContent ?? '';
    for (const region of Object.values(data.narrativeAreas!.regions)) expect(svgText).not.toContain(region); // ningún rótulo de región sobre el mapa
    for (const g of data.narrativeAreas!.groups) expect(svgText).not.toMatch(new RegExp(g.label, 'i'));
    expect(container.querySelector('[data-testid="story-indigenous-labels"]')).toBeNull();
  });

  it('la tarjeta del esquema es general: no nombra pueblos ni ubicaciones y admite puntero, tacto y teclado', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    // puntero
    fireEvent.pointerEnter(lobes(container)[0]!, { pointerType: 'mouse', clientX: 40, clientY: 40 });
    const tip = await screen.findByTestId('areas-tip');
    expect(tip).toHaveAttribute('role', 'tooltip');
    fireEvent.pointerLeave(lobes(container)[0]!);
    await waitFor(() => expect(screen.queryByTestId('areas-tip')).toBeNull());
    // tacto: el toque (clic) fija la tarjeta; Escape la cierra. Que el hover táctil no la abra se comprueba en el E2E móvil (jsdom no emite PointerEvent).
    fireEvent.click(lobes(container)[1]!, { clientX: 50, clientY: 50 });
    expect(await screen.findByTestId('areas-tip')).toHaveAttribute('data-pinned', 'true');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByTestId('areas-tip')).toBeNull());
    // teclado: la insignia es un botón con aria-expanded/aria-controls
    const badge = screen.getByTestId('provisional-badge');
    expect(badge.tagName).toBe('BUTTON');
    expect(badge).toHaveAttribute('aria-controls');
    await user.click(badge);
    const card = screen.getByTestId('provisional-card');
    expect(badge).toHaveAttribute('aria-expanded', 'true');
    expect(card.textContent).toMatch(/sin validación territorial/i);
    expect(card.textContent).not.toMatch(/diaguita|calchaqu|guaran[ií]|tehuelche|mapuche|wich[ií]|qom|mocov[ií]|huarpe|selk|yag[aá]n|querand|charr[uú]a|comechingon|aónikenk/i);
    await user.keyboard('{Escape}');
    expect(badge).toHaveAttribute('aria-expanded', 'false');
  });

  it('la leyenda de las escenas posteriores declara ausencia de datos, no ausencia de pueblos', async () => {
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    const row = screen.getByTestId('legend-indigenous');
    expect(row).toHaveTextContent(/presencia indígena:.*sin áreas validadas/is);
    expect(row).toHaveTextContent(/no significa que no existiera ni que desapareciera con las ciudades o jurisdicciones coloniales/i);
  });
});

describe('6Q-D · fichas de evidencia indígena: solo lo documentado, sin ubicaciones ni nombres inventados', () => {
  const evp = data.narrativeEvents;
  const withCards = scenes.map((s) => ({ id: s.id, cards: evidenceCardsFor(s, evp, data.resources) })).filter((x) => x.cards.length > 0);

  it('solo existen en las dos escenas que ya tienen evidencia con fuente: Aguadita (s01) y Aónikenk (San Julián)', () => {
    expect(withCards.map((x) => x.id).sort()).toEqual(['qc-san-julian', 's01']);
    expect(withCards.every((x) => x.cards.length === 1)).toBe(true);
  });

  it('cada ficha trae fuente, región, período, precisión, descripción y reserva, y ninguna se ubica en el mapa', () => {
    for (const { id, cards } of withCards) for (const c of cards) {
      for (const k of ['title', 'region', 'period', 'description', 'precision', 'warning'] as const) expect(c[k].trim().length, `${id}.${k}`).toBeGreaterThan(5);
      expect(c.source.label.trim().length, id).toBeGreaterThan(5);
      expect(c.source.url, id).toMatch(/^https?:\/\//);
      expect(JSON.stringify(c), id).not.toMatch(/-?\d{1,3}\.\d{4,}/); // sin coordenadas
      expect(Object.keys(c).sort(), id).toEqual(['description', 'id', 'people', 'period', 'precision', 'region', 'source', 'title', 'warning']);
    }
  });

  it('Aguadita no atribuye identidad étnica; Aónikenk conserva el pueblo tal como lo da la fuente y la reserva del relato mediado', () => {
    const ag = withCards.find((x) => x.id === 's01')!.cards[0]!;
    expect(ag.people).toBeNull();
    expect(ag.precision).toMatch(/Sin ubicación en el mapa/);
    expect(ag.warning).toMatch(/Sin coordenadas ni polígono/);
    const ao = withCards.find((x) => x.id === 'qc-san-julian')!.cards[0]!;
    expect(ao.people).toBe('Aónikenk');
    expect(ao.period).toMatch(/no inicio ni fin/);
    expect(ao.warning).toMatch(/Relato mediado/);
  });

  it('las fichas salen de los paquetes del proyecto: ningún texto de ficha es nuevo ni se asocia a una mancha', () => {
    const hist = JSON.stringify(evp);
    const res = JSON.stringify(data.resources);
    for (const { cards } of withCards) for (const c of cards) {
      const text = (c.people ? c.description : c.description);
      expect(hist.includes(text) || res.includes(text.replaceAll('"', '\\"')), c.id).toBe(true);
    }
  });

  it('en la interfaz: botón con aria-expanded, abre con foco/clic, muestra fuente enlazada y se cierra con Escape; no se ubica en el mapa', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const chip = screen.getByRole('button', { name: /^Aguadita/ });
    expect(chip).toHaveAttribute('aria-expanded', 'false');
    await user.click(chip);
    expect(chip).toHaveAttribute('aria-expanded', 'true');
    const card = screen.getByTestId('evidence-card');
    expect(card).toHaveTextContent(/La fuente no atribuye una identidad étnica/);
    await user.click(within(card).getByRole('button', { name: /ARQ-011/ }));
    const library = await screen.findByRole('dialog', { name: 'Fuentes y metodología' });
    expect(library.querySelector('#fuente-ARQ-011 a[href="https://zenodo.org/records/13285470"]')).not.toBeNull();
    await user.click(within(library).getByRole('button', { name: 'Volver al mapa' }));
    expect(container.querySelector('[data-testid^="settlement-"]')).toBeNull(); // la evidencia no agrega marcadores
    await user.keyboard('{Escape}');
    expect(chip).toHaveAttribute('aria-expanded', 'false');
  });

  it('también se consultan en la pestaña «Mapa y límites» (alternativa accesible para móvil y lectores de pantalla)', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-san-julian');
    await waitReady(container);
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: /mapa/i }));
    const sec = await screen.findByTestId('notes-indigenous-evidence');
    expect(sec).toHaveTextContent(/Aónikenk/);
    expect(sec).toHaveTextContent(/Fuente:/);
    expect(sec).toHaveTextContent(/ninguna se ubica en el mapa/i);
  });
});

describe('6Q-D · columna de controles del mapa', () => {
  it('orden: Campeones, límites actuales, acercar, alejar, vista general, volver al encuadre; cada uno con nombre accesible', async () => {
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    const group = screen.getByTestId('story-controls');
    expect(group).toHaveAttribute('role', 'group');
    const names = [...group.querySelectorAll<HTMLElement>('input, button')].map((e) => (e.getAttribute('aria-label') ?? e.closest('label')?.textContent ?? e.textContent ?? '').trim());
    // (en jsdom no se aplica el CSS que oculta la variante corta del rótulo; en el navegador el nombre es «Campeones del mundo»)
    expect(names.map((n) => n.replace('Campeones del mundoCampeones', 'Campeones del mundo'))).toEqual(['Campeones del mundo', 'Mostrar límites actuales', 'Acercar', 'Alejar', 'Vista general', 'Volver al encuadre', 'Explorar sin narración']);
    expect(within(group).getByTestId('champions-toggle')).toHaveAttribute('role', 'switch');
    expect(within(group).getByTestId('toggle-limites')).toHaveAttribute('role', 'switch');
  });

  it('no hay interruptor del prototipo ni botones duplicados; el estado de cada control se conserva', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    expect(screen.getAllByTestId('toggle-limites')).toHaveLength(1);
    expect(screen.getAllByTestId('champions-toggle')).toHaveLength(1);
    expect(screen.getAllByTestId('cam-overview')).toHaveLength(1);
    expect(screen.getAllByTestId('cam-scene')).toHaveLength(1);
    await user.click(screen.getByTestId('toggle-limites'));
    await user.click(screen.getByTestId('champions-toggle'));
    await user.click(screen.getByTestId('rail-s10'));
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('champions-toggle')).toBeChecked();
  });

  it('en pantallas angostas «Campeones» vuelve a la barra superior y los controles forman una fila compacta de íconos', async () => {
    mockMedia({ wide: false });
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    expect(within(screen.getByTestId('story-controls')).queryByTestId('champions-toggle')).toBeNull();
    expect(container.querySelector('.sx-top [data-testid="champions-toggle"]')).not.toBeNull();
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-map__controls \{[^}]*flex-direction: row; flex-wrap: nowrap;/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-ctl \{ min-width: 40px; min-height: 40px; \}/);
  });

  it('CSS: columna vertical junto al borde derecho, sin recuadro común, áreas táctiles de 44 px y foco visible', () => {
    expect(css).toMatch(/\.sx-map__controls \{[^}]*right: var\(--pad\);[^}]*flex-direction: column; align-items: flex-end;/);
    expect(css).not.toMatch(/\.sx-map__controls \{[^}]*(background|border):/);
    expect(css).toMatch(/\.sx-ctl \{\s*min-width: 44px; min-height: 44px;/);
    expect(css).toMatch(/\.sx-tog:focus-visible/);
    expect(css).toMatch(/\.sx\[data-wide="true"\]\[data-drawer="true"\] \.sx-map__controls \{ right: calc\(var\(--drawer-w\) \+ 20px\); \}/);
  });

  it('la leyenda es compacta y se despliega a pedido; las atribuciones obligatorias siguen visibles', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    const toggle = screen.getByTestId('legend-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'sx-legend-rows');
    expect(screen.getByTestId('map-attribution')).toHaveTextContent(/CC BY/);
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('map-reference-note')).toHaveAttribute('data-open', 'true');
  });
});

describe('6Q-D · secuencias sin rutas ni pines: Ciudad del Barco y Malvinas', () => {
  it('los cuatro estados se presentan como una secuencia con indicador, progreso, fechas y un mismo componente montado', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    const nav = screen.getByTestId('barco-sequence');
    const svg = screen.getByTestId('story-svg');
    const order = ['s03', 'qc-barco-ii', 'qc-barco-iii', 'qc-santiago'];
    for (let i = 0; i < 4; i++) {
      if (i) await user.click(nav.querySelector<HTMLElement>(`[data-state-order="${i + 1}"]`)!);
      expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', order[i]);
      expect(screen.getByTestId('barco-sequence')).toBe(nav); // se transiciona; no se vuelve a montar
      expect(within(nav).getByText(`Estado ${i + 1} de 4`)).toBeInTheDocument();
      expect(nav.getAttribute('style')).toContain(`--step: ${i}`);
      expect(nav.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
      expect(nav.querySelectorAll('li[data-done="true"]')).toHaveLength(i);
      expect(screen.getByTestId('story-svg')).toBe(svg);
      // ni rutas, ni flechas, ni pines, ni polígonos de asentamiento
      expect(container.querySelectorAll('[data-testid="story-svg"] polyline, [data-testid="story-svg"] marker, [data-testid="story-svg"] [class*="route"]')).toHaveLength(0);
      expect(container.querySelector('[data-testid="story-ring"]')).toBeNull();
      expect(container.querySelector('[data-testid^="settlement-"][data-testid*="barco"], [data-testid^="settlement-"][data-testid*="santiago"]')).toBeNull();
    }
    expect([...nav.querySelectorAll('li strong')].map((e) => e.textContent)).toEqual(['1550', '1551', '1552', '1553']);
  });

  it('el CSS del indicador anima una línea tipográfica, no un recorrido: sin elementos de mapa ni trayectorias', () => {
    const hud = readFileSync(resolve(ROOT, 'src/story/Hud.tsx'), 'utf8');
    expect(hud).not.toMatch(/<(polyline|path|marker|line)\b/);
    expect(css).toMatch(/\.sx-continuity ol::after \{[^}]*transition: width/);
  });

  it('Malvinas: diez pasos, el actual nombrado, navegación por indicador y el aviso de guerra conservado', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=malvinas-03');
    await waitReady(container);
    const nav = screen.getByTestId('malvinas-steps');
    expect(within(nav).getAllByRole('button')).toHaveLength(10);
    expect(nav).toHaveTextContent('Paso 3 de 10');
    expect(nav.querySelector('[aria-current="step"]')).toHaveAttribute('aria-label', expect.stringMatching(/^Paso 3:/));
    await user.click(within(nav).getAllByRole('button')[5]!);
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-06');
    expect(screen.getByTestId('hud-gate')).toHaveTextContent(/entra en el tiempo de una guerra/i);
    expect(screen.getByTestId('malvinas-steps')).toHaveTextContent('Paso 6 de 10');
  });
});

describe('6Q-D · jerarquía del relato, censos y una sola instancia cartográfica', () => {
  it('cada escena muestra como máximo tres acontecimientos y un principal; el resto, por divulgación progresiva', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s18');
    await waitReady(container);
    const list = screen.getByTestId('hud-events');
    expect(list.querySelectorAll('[data-testid^="chip-"]').length).toBeLessThanOrEqual(3);
    expect(list.querySelectorAll('[data-principal="true"]')).toHaveLength(1);
    await user.click(screen.getByTestId('chips-more'));
    expect(list.querySelectorAll('[data-testid^="chip-"]').length).toBeGreaterThan(3);
    expect(screen.getByTestId('open-context')).toHaveTextContent('Fuentes y reservas');
  });

  it('las precisiones de una transformación administrativa quedan plegadas en la escena y completas en la evidencia', async () => {
    const { container } = renderApp('#h=qc-reforma-intendencias');
    await waitReady(container);
    const t = screen.getByTestId('historical-transformation');
    expect(t).toHaveTextContent('→');
    const d = t.querySelector('details')!;
    expect(d.open).toBe(false);
    expect(d).toHaveTextContent(/continuidad|cambia una etapa/i);
  });

  it('los diez censos siguen en la cronología y entrar a uno conserva el mismo SVG; la jerarquía de líneas distingue contorno y unidades', async () => {
    const user = userEvent.setup();
    const entries = buildUnifiedTimeline(scenes, data);
    expect(entries.filter((e) => e.kind === 'census')).toHaveLength(10);
    const { container } = renderApp('#h=s11');
    await waitReady(container);
    const svg = screen.getByTestId('story-svg');
    await user.click(screen.getByTestId('rail-corte-1869'));
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(291), { timeout: 8000 });
    expect(screen.getByTestId('story-svg')).toBe(svg);
    expect(container.querySelectorAll('[aria-roledescription="mapa interactivo"]')).toHaveLength(1);
    expect(screen.getByTestId('census-frame')).toBeInTheDocument();
    expect(css).toMatch(/\.sx-census-frame path \{[^}]*stroke-width: 1\.6/);
    expect(css).toMatch(/\.sx-prov--census \{[^}]*stroke-width: 1\.9/);
    const unit = container.querySelector<SVGElement>('.shape--census')!;
    expect(parseFloat(unit.style.strokeWidth)).toBeLessThanOrEqual(0.5);
  });

  it('Campeones conserva su interruptor, sus tres estrellas y su independencia de la historia', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    const sw = screen.getByTestId('champions-toggle');
    expect(sw).not.toBeChecked();
    await user.click(sw);
    expect(screen.getByTestId('champions')).toHaveAttribute('data-count', '0');
    expect(screen.getByTestId('champions').querySelectorAll('.sx-star')).toHaveLength(3);
    await user.click(screen.getByTestId('star-1986'));
    expect(screen.getByTestId('champions')).toHaveAttribute('data-count', '2');
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's10'); // elegir un año cultural no cambia la escena
  });

  it('el código nuevo no importa nada del paquete de investigación ni de data/ y no agrega dependencias', () => {
    const info = readFileSync(resolve(ROOT, 'src/story/IndigenousInfo.tsx'), 'utf8');
    expect([...info.matchAll(/from '([^']+)'/g)].map((m) => m[1]).every((from) => /^(react|\.\.\/domain\/|\.\/)/.test(from!) || from === '../bibliography/Bibliography')).toBe(true); // solo tipos de dominio y componentes propios
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['@fontsource/cormorant-garamond', 'd3-geo', 'd3-selection', 'd3-zoom', 'react', 'react-dom']);
  });
});

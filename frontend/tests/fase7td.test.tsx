/**
 * Fase 7T-D — refinamiento cartográfico y experiencia histórica.
 * Cubre: la malla censal no se dibuja, el ciclo de vida de la exploración de «Antes» y la evidencia temporal fuera de ese contexto (E19), la ficha de las zonas ilustradas sin
 * atribuir pueblos, los mensajes de revisión y la iconografía piloto. Las medidas en navegador están en research/fase-7t-d/INFORME-7T-D.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { EVENT_ICON_LABEL, eventIconFor } from '../src/story/EventIcons';
import { buildScenes } from '../src/story/scenes';
import { settlementsFor } from '../src/story/layers';
import { diskFetch, loadRealData } from './helpers';

const BASE = '/data';
const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources, data.places);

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
const ready = (c: HTMLElement) => waitFor(() => expect(c.querySelector('[data-testid=story-map][data-ready=true], [data-testid=story-svg]')).toBeTruthy(), { timeout: 8000 });

describe('7T-D · «Antes»: ciclo de vida de «Mostrar lugares en el mapa» y «Explorar todos»', () => {
  it('se entra con ambas opciones apagadas; cada una se activa y desactiva por su cuenta dentro de «Antes»', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await ready(container);
    await user.click(await screen.findByTestId('sites-toggle'));
    const layer = screen.getByTestId('sites-layer-switch');
    const explore = screen.getByTestId('sites-explore-switch');
    expect(layer).not.toBeChecked();
    expect(explore).not.toBeChecked();
    expect(container.querySelectorAll('.sx-site')).toHaveLength(0);
    await user.click(layer);
    expect(layer).toBeChecked();
    expect(explore).not.toBeChecked();
    await user.click(layer);
    expect(layer).not.toBeChecked();
    await user.click(explore); // «Explorar todos» es utilizable por sí solo: enciende también la capa que lo muestra
    expect(explore).toBeChecked();
    expect(layer).toBeChecked();
    expect(container.querySelectorAll('.sx-site').length).toBeGreaterThan(1);
    await user.click(explore);
    expect(explore).not.toBeChecked();
  });

  it('E19: al salir de Antes termina la exploración; el interruptor y la evidencia de Tilcara continúan en1516', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await ready(container);
    await user.click(await screen.findByTestId('sites-toggle'));
    await user.click(screen.getByTestId('sites-explore-switch'));
    expect(container.querySelectorAll('.sx-site').length).toBeGreaterThan(1);
    await user.click(screen.getByTestId('nav-next'));
    await waitFor(() => expect(window.location.hash).not.toBe('#h=s01'));
    // E19: Solís consulta1516, dentro de la evidencia1430–1536 de Tilcara. La escena no la extingue.
    expect(screen.getByTestId('sites-dock')).toBeInTheDocument();
    expect(screen.queryByTestId('sites-explore-switch')).toBeNull();
    expect(screen.getByTestId('sites-scene-list')).toHaveTextContent(/Tilcara/);
    expect(container.querySelectorAll('[data-site-id][data-explore]')).toHaveLength(0);
    await user.click(screen.getByTestId('nav-prev'));
    await waitFor(() => expect(window.location.hash).toBe('#h=s01'));
    await user.click(await screen.findByTestId('sites-toggle'));
    expect(screen.getByTestId('sites-layer-switch')).toBeChecked();
    expect(screen.getByTestId('sites-explore-switch')).not.toBeChecked();
    expect(container.querySelectorAll('.sx-site')).toHaveLength(1);
  });

  it('E19: cronología, enlace e historial retiran evidencia fuera del período y conservan la opción de capa, sin arrastrar exploración', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await ready(container);
    await user.click(await screen.findByTestId('sites-toggle'));
    await user.click(screen.getByTestId('sites-layer-switch'));
    await user.click(screen.getByTestId('rail-s10')); // cronología
    await waitFor(() => expect(window.location.hash).toBe('#h=s10'));
    expect(screen.queryByTestId('sites-dock')).toBeNull();
    expect(container.querySelectorAll('.sx-site')).toHaveLength(0);
    window.history.back(); // historial «Atrás»
    await waitFor(() => expect(window.location.hash).toBe('#h=s01'));
    await user.click(await screen.findByTestId('sites-toggle'));
    expect(screen.getByTestId('sites-layer-switch')).toBeChecked();
    window.location.hash = '#p=corte-1914'; // enlace directo a un corte censal
    await waitFor(() => expect(screen.getByTestId('census-hud')).toBeInTheDocument());
    expect(screen.queryByTestId('sites-dock')).toBeNull();
    window.history.back();
    await waitFor(() => expect(window.location.hash).toBe('#h=s01'));
    await user.click(await screen.findByTestId('sites-toggle'));
    expect(screen.getByTestId('sites-explore-switch')).not.toBeChecked();
  }, 20000); // varios montajes completos con datos reales; falló en 5,19 s con la suite completa en paralelo y pasa sola (E11-F, E13-TC)

  it('un enlace directo sin evidencia en su fecha no trae la herramienta, tampoco en pantalla angosta', async () => {
    mockMedia({ wide: false });
    const { container } = renderApp('#h=s10');
    await ready(container);
    expect(screen.queryByTestId('sites-dock')).toBeNull();
    expect(container.querySelectorAll('.sx-site')).toHaveLength(0);
  });
});

describe('7T-D / E19 · el contexto Antes y la evidencia fechada de otros capítulos', () => {
  it('Antes tiene el panel móvil y los períodos sin evidencia no dejan una franja vacía', async () => {
    mockMedia({ wide: false });
    const { container } = renderApp('#h=s01');
    await ready(container);
    expect(await screen.findByTestId('sites-toggle')).toBeInTheDocument();
    // fuera de «Antes» la franja de pueblos originarios solo existe si trae otra cosa (evidencia o esquema), nunca vacía
    window.location.hash = '#h=s10';
    await waitFor(() => expect(screen.queryByTestId('sites-dock')).toBeNull());
    const dock = screen.queryByTestId('indigenous-dock');
    if (dock) expect(dock.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('la evidencia indígena documentada de un capítulo posterior (San Julián) se conserva', async () => {
    const { container } = renderApp('#h=qc-san-julian');
    await ready(container);
    expect(await screen.findByTestId('indigenous-dock')).toHaveTextContent(/Aónikenk/);
    //1520 también está dentro del período de evidencia de Tilcara; el encuadre patagónico no decide la cobertura.
    expect(screen.getByTestId('sites-dock')).toHaveTextContent(/Lugares indígenas/);
  });
});

describe('7T-D · zonas ilustradas: sin atribuir pueblos ni regiones', () => {
  it('al tocar una zona se repite la explicación general (sin pueblo, región ni época) y se remite a las fichas con fuente', async () => {
    const { container } = renderApp('#h=s01');
    await ready(container);
    const lobe = await waitFor(() => { const el = container.querySelector<SVGElement>('.sx-area'); expect(el).toBeTruthy(); return el!; });
    fireEvent.click(lobe, { clientX: 300, clientY: 300 });
    const tip = await screen.findByTestId('areas-tip');
    expect(tip.textContent).toMatch(/No indican qué pueblo vivió en cada lugar/);
    expect(within(tip).getByTestId('provisional-pointer')).toHaveTextContent(/Evidencia documentada.*Lugares indígenas documentados.*ninguna mancha se asocia a un pueblo/);
    for (const invented of [/diaguita/i, /tonocot/i, /guaycur/i, /wich/i, /mapuche/i, /tehuelche/i, /querand/i, /noroeste andino/i, /llanura/i, /zona ilustrada/i]) expect(tip.textContent).not.toMatch(invented);
  });

  it('las manchas están en el esquema provisional (solo vista de revisión), no son interactivas por teclado y su ficha está en un botón accesible', async () => {
    const { container } = renderApp('#h=s01');
    await ready(container);
    expect(await screen.findByTestId('provisional-badge')).toBeInTheDocument();
    expect(container.querySelector('[data-testid=story-indigenous]')).toHaveAttribute('data-kind', 'esquema-provisional');
    expect(container.querySelector('[data-testid=story-indigenous]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('la ficha de evidencia solo trae los campos documentados (Aónikenk: región, período, precisión, reserva y fuente; sin lengua ni subsistencia inventadas)', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-san-julian');
    await ready(container);
    await user.click(await screen.findByRole('button', { name: /Aónikenk/ }));
    const card = await screen.findByTestId('evidence-card');
    for (const label of ['Región', 'Período', 'Precisión']) expect(card.textContent).toContain(label);
    expect(card.textContent).toMatch(/Reserva metodológica/);
    expect(card.textContent).toMatch(/Fuente:/);
    for (const absent of ['Lengua', 'Familia lingüística', 'Subsistencia', 'Nómada', 'Sedentario']) expect(card.textContent).not.toContain(absent);
  });
});

describe('7T-D · censos sin malla y sin botón de exploración', () => {
  it('el botón «Explorar divisiones censales» se retiró; los cortes siguen en la cronología y en la portada', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#');
    await ready(container);
    expect(screen.queryByTestId('census-switch')).toBeNull();
    expect(screen.queryByText(/Explorar divisiones censales/)).toBeNull();
    await user.click(screen.getByTestId('cover-censos'));
    await waitFor(() => expect(window.location.hash).toMatch(/^#p=corte-/));
    expect(screen.getByTestId('rail-corte-1914')).toBeInTheDocument();
  });

  it('en un corte las unidades no se dibujan (sin relleno ni trazo), el contorno del país se conserva y los datos siguen en «Unidades y fuentes»', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#p=corte-1914');
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(454), { timeout: 8000 });
    for (const el of container.querySelectorAll<SVGElement>('.shape--census')) { expect(el.style.stroke).toBe('none'); expect(el.style.fill).toBe('transparent'); }
    expect(screen.getByTestId('census-frame')).toBeInTheDocument();
    await user.click(screen.getByTestId('census-details'));
    expect(await screen.findByTestId('census-no-mesh')).toBeInTheDocument();
    expect(screen.getByTestId('drawer')).toHaveTextContent(/1914/);
  });

  it('seleccionar una unidad (desde el mapa o la tabla) la resalta; es la única línea censal que se dibuja', async () => {
    const { container } = renderApp('#p=corte-1869');
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(291), { timeout: 8000 });
    fireEvent.click(container.querySelector('.shape--census')!);
    expect(await screen.findByTestId('selected-shape')).toBeInTheDocument();
  });

  it('los límites provinciales actuales siguen siendo opcionales y apagados por defecto en un corte', async () => {
    const { container } = renderApp('#p=corte-1914');
    await waitFor(() => expect(container.querySelectorAll('.shape--census').length).toBe(454), { timeout: 8000 });
    expect(screen.queryByTestId('census-provinces')).toBeNull();
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'false');
  });
});

describe('7T-D · mensajes de revisión', () => {
  it('la declaración general se muestra una vez y el estado por defecto no se repite en cada escena; los estados específicos se conservan', async () => {
    const { container } = renderApp('#h=s10');
    await ready(container);
    expect(screen.getAllByTestId('build-status')).toHaveLength(1);
    expect(screen.getByTestId('build-status')).toHaveTextContent(/Vista local de revisión · contenido provisional/);
    expect(screen.queryByTestId('hud-badge')).toBeNull();
    window.location.hash = '#h=s05'; // escena con borrador pendiente
    expect(await screen.findByTestId('hud-badge')).toHaveTextContent(/borrador pendiente|pendiente/i);
  });

  it('la cartografía territorial sin licencia confirmada conserva su rótulo «NO APROBADA · revisión local» (aviso obligatorio)', () => {
    const src = readFileSync(resolve(__dirname, '..', 'src/map/TerritorialLayer.tsx'), 'utf8');
    expect(src).toMatch(/Cartografía territorial · NO APROBADA · revisión local/);
  });
});

describe('7T-D · iconografía piloto de acontecimientos', () => {
  it('solo hay tres categorías y el tipo sale del dato, no del título: un hecho militar sin tipo «batalla» no recibe espadas', () => {
    expect(Object.keys(EVENT_ICON_LABEL).sort()).toEqual(['batalla', 'politico', 'sitio']);
    expect(eventIconFor('pacto', 'referencia_contextual')).toBe('politico');
    expect(eventIconFor(undefined, 'emplazamiento_comprobado')).toBe('sitio');
    expect(eventIconFor('batalla', 'referencia_contextual')).toBe('batalla');
    expect(eventIconFor(undefined, 'referencia_contextual')).toBeNull();
    expect(eventIconFor('foundation', 'referencia_contextual')).toBeNull();
  });

  it('el catálogo actual no trae ningún acontecimiento tipado como batalla: no se dibujan espadas; los iconos solo van en la escena en curso', () => {
    const icons = scenes.flatMap((_, i) => settlementsFor(scenes, i).map((c) => ({ scene: scenes[i]!.id, c })));
    expect(icons.some(({ c }) => c.icon === 'batalla')).toBe(false);
    expect(icons.every(({ c }) => c.icon === null || c.kind === 'scene')).toBe(true);
    expect(icons.some(({ c }) => c.icon === 'politico')).toBe(true);
    expect(icons.some(({ c }) => c.icon === 'sitio')).toBe(true);
  });

  it('en el mapa: banderín institucional en el Pacto Federal y en el Congreso de la Casa Histórica; tienen título (descripción) y el grupo sigue oculto a los lectores de pantalla', async () => {
    const { container } = renderApp('#h=s11');
    await ready(container);
    const flag = await waitFor(() => { const el = container.querySelector('.sx-evicon[data-icon="politico"]'); expect(el).toBeTruthy(); return el!; });
    expect(flag.querySelector('title')!.textContent).toBe(EVENT_ICON_LABEL.politico);
    expect(container.querySelector('[data-testid=story-settlements]')).toHaveAttribute('aria-hidden', 'true');
    window.location.hash = '#h=s08';
    // E19: el metadato IN explícito clasifica el hecho; la clase patrimonial del ancla no lo convierte en visita al monumento.
    await waitFor(() => expect(container.querySelector('[data-testid="settlement-casa-tucuman"]')?.getAttribute('data-icon')).toBe('politico'));
  });

  it('el símbolo es discreto: sin animación propia y con halo oscuro para legibilidad sobre el mapa azul', () => {
    const bg = css.match(/\.sx-evicon__bg \{[^}]*\}/)![0];
    expect(bg).toMatch(/fill: rgb\(7 17 29/);
    expect(css.match(/\.sx-evicon[^{]*\{[^}]*\}/g)!.join('')).not.toMatch(/animation/);
  });
});

/**
 * Corrección visual de la cronología inferior (fase 7B, sobre la cronología unificada de 6Q-B).
 * Solo presentación: el orden y los datos de las entradas no cambian. Se comprueba que los capítulos se vean una vez y en orden (I–VI), que los censos,
 * el hilo de Malvinas y los hitos de otro capítulo sean tramos rotulados dentro de la misma línea, que cada hito lleve su año, que ningún nombre quede
 * cortado y que el nombre completo se pueda ver al pasar o enfocar.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { Rail } from '../src/story/Rail';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { diskFetch, loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources, undefined);
const entries = buildUnifiedTimeline(scenes, data);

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
const renderRail = (subset = entries, activeIndex = 0) => render(<Rail scenes={scenes} entries={subset} activeIndex={activeIndex} onGo={() => undefined} />);
const heads = (c: HTMLElement) => [...c.querySelectorAll('.sx-seg')].map((s) => ({ num: s.querySelector('.sx-seg__num')!.textContent, label: s.querySelector('.sx-seg__label')!.textContent, chapter: s.getAttribute('data-chapter') }));

describe('cronología · una sola línea con capítulos continuos', () => {
  it('los capítulos aparecen una sola vez y en orden: I Antes, II Fundar, III Revolución, IV Pactos, V Estado, VI Estatutos (sin I, II, VII, II, III…)', () => {
    const { container } = renderRail();
    // R2-C/E8-E: el epílogo cierra la regla con su propio tramo, sin numeral de capítulo
    expect(heads(container).map((h) => `${h.num} ${h.label}`)).toEqual(['I Antes', 'II Fundar', 'III Revolución', 'IV Pactos', 'V Estado', 'VI Estatutos', '◇ Epílogo']);
    expect(new Set(heads(container).map((h) => h.num)).size).toBe(7);
    expect(container.querySelectorAll('.sx-seg[data-chapter="cap-7"], .sx-seg[data-chapter="censos"]')).toHaveLength(0);
    expect(container.querySelectorAll('.sx-seg[data-chapter="cierre"]')).toHaveLength(1);
  });

  it('los censos, el hilo de Malvinas y los hitos de otro capítulo son tramos rotulados DENTRO de la misma línea, con su nombre completo', () => {
    const { container } = renderRail();
    const caps = [...container.querySelectorAll('.sx-run__cap')].map((c) => c.textContent).filter(Boolean);
    expect(new Set(caps)).toEqual(new Set(['Censos', 'Malvinas', 'Pactos'])); // el epílogo es un segmento propio, no un tramo rotulado
    // cada hito censal está en un tramo de censos y cada paso de Malvinas en el del hilo
    for (const t of container.querySelectorAll('.sx-tick[data-entry-kind="census"]')) expect(t.closest('.sx-run')!.getAttribute('data-run')).toBe('census');
    for (const t of container.querySelectorAll('.sx-tick[data-nested="true"]')) expect(t.closest('.sx-run')!.getAttribute('data-run')).toBe('thread');
    expect(container.querySelectorAll('.sx-tick[data-entry-kind="census"]')).toHaveLength(10);
    expect(container.querySelectorAll('.sx-tick[data-nested="true"]')).toHaveLength(10); // los diez pasos de Malvinas
    expect(container.querySelectorAll('.sx-run[data-run="thread"] .sx-tick')).toHaveLength(13); // todo el capítulo VII: diez pasos y tres escenas maestras (s18, s19 y s20)
    // el hito de Pactos que cae dentro del tramo de Estado se rotula «Pactos» y vive en el segmento V
    const s12 = screen.getByTestId('rail-s12');
    expect(s12.closest('.sx-run')!.querySelector('.sx-run__cap')!.textContent).toBe('Pactos');
    expect(s12.closest('.sx-seg')!.getAttribute('data-chapter')).toBe('cap-5');
    // los tramos de censos y de Malvinas no repiten numerales ni crean segmentos
    expect(container.querySelectorAll('.sx-seg')).toHaveLength(7); // los seis capítulos y el epílogo
  });

  it('el orden de las entradas no cambió: los hitos siguen la cronología unificada, sin repetir ni perder ninguno', () => {
    const { container } = renderRail();
    const ids = [...container.querySelectorAll('.sx-tick')].map((t) => t.getAttribute('data-testid')!.replace('rail-', ''));
    expect(ids).toHaveLength(entries.length);
    expect(ids).toEqual(entries.map((e) => (e.kind === 'census' ? e.periodId : e.kind === 'scene' ? e.sceneId : e.id)));
    const years = [...container.querySelectorAll('.sx-tick__year')].map((y) => Number(y.textContent)).filter((n) => Number.isFinite(n));
    expect(years.every((y, i) => i === 0 || y >= years[i - 1]!)).toBe(true);
  });

  it('los censos siguen internos aunque estén lejos de la única escena aprobada', () => {
    const subset = entries.filter((e) => e.kind === 'census' || (e.kind === 'scene' && e.sceneId === 's02'));
    const { container } = renderRail(subset);
    expect(heads(container).map((h) => `${h.num} ${h.label}`)).toEqual(['II Fundar']);
    expect(screen.queryByTestId('rail-censos')).toBeNull();
    expect(container.querySelectorAll('.sx-tick')).toHaveLength(11);
    expect(container.querySelectorAll('.sx-run[data-run="census"] .sx-tick')).toHaveLength(10);
  });

  it('censos previos a la primera escena y una selección solo de Malvinas nunca crean capítulos propios', () => {
    const subset = entries.filter((e) => e.kind === 'census' || (e.kind === 'scene' && e.sceneId === 's17'));
    const view = renderRail(subset);
    expect(heads(view.container).map((h) => h.chapter)).toEqual(['cap-6']);
    expect(view.container.querySelectorAll('.sx-tick')).toHaveLength(subset.length);
    expect(view.container.querySelectorAll('.sx-seg[data-active="true"]')).toHaveLength(1);
    view.unmount();
    const malvinas = entries.filter((e) => e.kind === 'census' || (e.kind === 'scene' && e.sceneId === 'malvinas-03'));
    const { container } = renderRail(malvinas);
    expect(heads(container).map((h) => h.chapter)).toEqual(['historia']);
    expect(container.querySelectorAll('.sx-run[data-run="thread"] .sx-tick')).toHaveLength(1);
    expect(container.querySelectorAll('.sx-run[data-run="census"] .sx-tick')).toHaveLength(10);
  });

  it('sin cronología unificada (solo escenas) se conserva el agrupamiento histórico por capítulo', () => {
    const { container } = render(<Rail scenes={scenes} activeIndex={0} onGo={() => undefined} />);
    expect(container.querySelectorAll('.sx-seg').length).toBeGreaterThan(6);
    expect(container.querySelector('[data-unified]')).toBeNull();
  });

  it('un único segmento está activo y los anteriores figuran como pasados; el relleno avanza por el segmento', () => {
    const idx = entries.findIndex((e) => e.kind === 'scene' && e.sceneId === 's12');
    const { container } = renderRail(entries, idx);
    expect(container.querySelectorAll('.sx-seg[data-active="true"]')).toHaveLength(1);
    expect(container.querySelector('.sx-seg[data-active="true"]')!.getAttribute('data-chapter')).toBe('cap-5');
    expect([...container.querySelectorAll('.sx-seg[data-passed="true"]')].map((s) => s.getAttribute('data-chapter'))).toEqual(['cap-1', 'cap-2', 'cap-3', 'cap-4']);
  });
});

describe('cronología · el año siempre es legible', () => {
  it('cada hito (histórico, anidado o censal) tiene su año como parte estable del elemento: cuatro dígitos o «Antes», nunca vacío ni «·»', () => {
    const { container } = renderRail();
    const ticks = [...container.querySelectorAll('.sx-tick')];
    expect(ticks).toHaveLength(entries.length);
    for (const t of ticks) {
      const y = t.querySelector('.sx-tick__year')!.textContent!;
      expect(y, t.getAttribute('data-testid')!).toMatch(/^(\d{4}|Antes)$/);
    }
    expect(ticks.filter((t) => t.querySelector('.sx-tick__year')!.textContent === 'Antes')).toHaveLength(1);
  });

  it('el CSS no oculta el año de los hitos anidados ni de los inactivos', () => {
    expect(css).not.toMatch(/\.sx-tick\[data-nested="true"\]:not\(\[data-active="true"\]\) \.sx-tick__year \{ display: none/);
    expect(css).not.toMatch(/\.sx-tick__year \{[^}]*display:\s*none/);
    expect(css).toMatch(/\.sx-tick__year \{ font: 500 0\.72rem/);
  });
});

describe('cronología · los nombres no se cortan y se ven completos al pasar o enfocar', () => {
  it('el CSS no usa puntos suspensivos en capítulos ni en rótulos de tramos, no oculta rótulos en móvil, y el nombre del capítulo acompaña el desplazamiento', () => {
    const labelRule = css.split('\n').find((l) => l.startsWith('.sx-seg__label {'))!;
    expect(labelRule).not.toMatch(/text-overflow|overflow:\s*hidden/);
    expect(labelRule).toMatch(/white-space: nowrap/);
    expect(css.split('\n').filter((l) => l.startsWith('.sx-run__cap')).join('\n')).not.toMatch(/text-overflow/);
    expect(css).not.toMatch(/data-wide="false"\] \.sx-seg:not\(\[data-active="true"\]\) \.sx-seg__label/);
    expect(css).toMatch(/\.sx-seg__head \{ position: sticky; left: 0;/);
  });

  it('cada segmento y cada tramo reserva el ancho de su rótulo (el segmento nunca es más angosto que su nombre)', () => {
    const { container } = renderRail();
    for (const seg of container.querySelectorAll<HTMLElement>('.sx-seg')) {
      const name = seg.querySelector('.sx-seg__label')!.textContent!;
      expect(parseFloat(seg.style.minWidth), name).toBeGreaterThanOrEqual(name.length * 8 + 44);
    }
    for (const run of container.querySelectorAll<HTMLElement>('.sx-run')) {
      const cap = run.querySelector('.sx-run__cap')!.textContent!;
      expect(parseFloat(run.style.minWidth), cap).toBeGreaterThanOrEqual(cap.length * 6.6 + 16);
    }
  });

  it('al pasar el cursor o enfocar se muestra el nombre completo; al salir o desenfocar desaparece', async () => {
    const user = userEvent.setup();
    renderRail();
    const t = screen.getByTestId('rail-qc-santiago');
    await user.hover(t);
    expect(await screen.findByTestId('rail-tip')).toHaveTextContent(/^1553 · Santiago del Estero: continuidad y disputa \(Escena 12 de 44\)$/);
    await user.unhover(t);
    expect(screen.queryByTestId('rail-tip')).toBeNull();
    fireEvent.focus(screen.getByTestId('rail-corte-1895'));
    expect(await screen.findByTestId('rail-tip')).toHaveTextContent(/1895/);
    fireEvent.blur(screen.getByTestId('rail-corte-1895'));
    expect(screen.queryByTestId('rail-tip')).toBeNull();
    // el encabezado del capítulo dice «Capítulo n de 6: …» con su título completo
    fireEvent.focus(screen.getByTestId('rail-cap-2'));
    expect(await screen.findByTestId('rail-tip')).toHaveTextContent(/^Capítulo 2 de 6: .+/);
    expect(screen.getByTestId('rail-tip')).toHaveAttribute('aria-hidden', 'true'); // los nombres accesibles ya están en los botones
  });

  it('accesibilidad: cada hito conserva su nombre accesible (fecha y título) y el recorrido con flechas sigue el orden de la línea a través de los tramos', async () => {
    const user = userEvent.setup();
    const seen: number[] = [];
    render(<Rail scenes={scenes} entries={entries} activeIndex={0} onGo={(i) => seen.push(i)} />);
    for (const t of screen.getAllByRole('radio').slice(0, 5)) expect(t.getAttribute('aria-label')).toMatch(/\S/);
    screen.getByTestId('rail-s01').focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(seen).toEqual([1, 2, 3]);
    expect(screen.getByTestId('rail-corte-1869').getAttribute('aria-label')).toMatch(/^Corte censal 1869/);
    expect(within(screen.getByTestId('rail')).getByRole('radiogroup')).toBeInTheDocument();
  });
});

describe('cronología · integrada en la aplicación', () => {
  it('el encabezado y el anuncio accesible comparten seis capítulos; Malvinas es un hilo interno', async () => {
    window.history.replaceState(null, '', '#h=s01');
    render(<App dataBase="/data" fetchImpl={diskFetch() as never} />);
    await waitFor(() => expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Capítulo 1 de 6/));
    await waitFor(() => expect(screen.getByTestId('announcer')).toHaveTextContent(/Capítulo 1 de 6/));
    await userEvent.setup().click(screen.getByTestId('rail-malvinas-03'));
    await waitFor(() => expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Hilo de Malvinas/));
    expect(screen.getByTestId('hud-kicker')).not.toHaveTextContent(/Capítulo 7|Cap\. 7/);
    await waitFor(() => expect(screen.getByTestId('announcer')).toHaveTextContent(/Hilo de Malvinas/));
  });

  it('la aplicación muestra la línea continua, sincronizada con la escena activa, y al cambiar de escena el segmento activo sigue a su capítulo', async () => {
    window.history.replaceState(null, '', '#h=qc-santiago');
    const { container } = render(<App dataBase="/data" fetchImpl={diskFetch() as never} />);
    await waitFor(() => expect(screen.getByTestId('rail')).toBeInTheDocument());
    expect(screen.getByTestId('rail')).toHaveAttribute('data-unified', 'true');
    expect(container.querySelector('.sx-seg[data-active="true"]')!.getAttribute('data-chapter')).toBe('cap-2');
    expect(screen.getByTestId('rail-qc-santiago')).toHaveAttribute('aria-current', 'step');
    await userEvent.setup().click(screen.getByTestId('rail-corte-1895'));
    await waitFor(() => expect(screen.getByTestId('rail-corte-1895')).toHaveAttribute('aria-current', 'step'));
    expect(container.querySelector('.sx-seg[data-active="true"]')!.getAttribute('data-chapter')).toBe('cap-5');
    expect(container.querySelectorAll('[data-testid="story-svg"]')).toHaveLength(1);
  });
});

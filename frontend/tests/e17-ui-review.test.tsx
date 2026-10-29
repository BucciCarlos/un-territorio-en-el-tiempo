/**
 * E17 · interfaz de la vista de revisión (datos REALES de public/data):
 *  · numeración coherente: seis capítulos cronológicos + un hilo temático de Malvinas; «Escena k de T» sigue el orden en que se recorre el atlas;
 *  · la escena excluida (s13) muestra un aviso de revisión rotulado, nunca un párrafo narrativo ni jerga interna;
 *  · la portada cuenta capítulos y escenas del conjunto efectivo y ofrece sus accesos;
 *  · reglas de CSS: la insignia de revisión no se oculta en móvil, las áreas táctiles son de 44 px y la portada se desplaza con sus accesos a la vista.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes, labelSequence } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { diskFetch, loadRealData } from './helpers';

const BASE = 'http://test.local/data/';
const data = loadRealData();
const base = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(base, data);
const order = entries.flatMap((e) => (e.kind === 'scene' ? [e.sceneId] : []));
const labelled = labelSequence(base, order);
const byId = (id: string) => labelled.find((s) => s.id === id)!;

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
const renderApp = (hash = '') => {
  window.history.replaceState(null, '', hash || '#');
  return render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
};

describe('E17 · numeración de capítulos y escenas', () => {
  it('«Escena k de T» sigue el orden cronológico del recorrido: 1, 2, 3… sin saltos ni retrocesos, y solo cuenta los seis capítulos', () => {
    const main = order.map((id) => byId(id)).filter((s) => s.chapterId !== 'cap-7');
    const numbers = main.map((s) => Number(/Escena (\d+) de (\d+)$/.exec(s.position)![1]));
    expect(numbers).toEqual(main.map((_, i) => i + 1));
    expect(new Set(main.map((s) => /de (\d+)$/.exec(s.position)![1]))).toEqual(new Set([String(main.length)]));
    expect(main.length).toBe(base.filter((s) => s.chapterId !== 'cap-7').length); // 41: no se cuentan s18, s19 ni s20
    // Antes (la regla original) s18–s20 figuraban como «Escena 42–44 de 44» entre las escenas de los capítulos 2–4
    for (const id of ['s18', 's19', 's20']) expect(byId(id).position).toMatch(/^Escena de Malvinas \d de 3$/);
  });

  it('seis capítulos cronológicos («Capítulo n de 6») y un hilo de Malvinas con «Paso k de 10»; ningún capítulo 7', () => {
    for (const s of labelled.filter((x) => x.chapterId !== 'cap-7')) {
      expect(s.kicker).toMatch(/^Capítulo [1-6] de 6 · /);
      expect(s.kickerShort).toMatch(/^Cap\. [1-6] de 6 · Escena \d+ de 41$/);
    }
    const steps = labelled.filter((s) => s.kind === 'nested');
    expect(steps.map((s) => s.position)).toEqual(Array.from({ length: 10 }, (_, i) => `Paso ${i + 1} de 10`));
    for (const s of labelled.filter((x) => x.chapterId === 'cap-7')) {
      expect(s.kicker).toMatch(/^Hilo de Malvinas · /);
      expect(s.kicker).not.toMatch(/Capítulo \d/);
      expect(s.kickerShort).not.toMatch(/Cap\. \d/);
    }
  });

  it('un conjunto reducido (modalidad pública) se numera sobre sus propias escenas', () => {
    const subset = base.filter((s) => ['s02', 's11', 'malvinas-04'].includes(s.id));
    const ids = order.filter((id) => subset.some((s) => s.id === id));
    const l = labelSequence(subset, ids);
    expect(l.find((s) => s.id === 's02')!.position).toBe('Escena 1 de 2');
    expect(l.find((s) => s.id === 's11')!.position).toBe('Escena 2 de 2');
    expect(l.find((s) => s.id === 'malvinas-04')!.position).toBe('Paso 1 de 1');
  });
});

describe('E17 · portada', () => {
  it('cuenta seis capítulos cronológicos y el hilo de Malvinas aparte, con la declaración de revisión rotulada', async () => {
    renderApp('#');
    const cover = await screen.findByTestId('cover');
    expect(cover).toHaveTextContent(/6 capítulos cronológicos/);
    expect(cover).toHaveTextContent(/recorrido temático de Malvinas: 10 pasos/);
    expect(cover).not.toHaveTextContent(/7 capítulos/);
    expect(screen.getByTestId('cover-review')).toHaveTextContent(/Vista de revisión/);
    expect(screen.getByTestId('cover-start')).toBeInTheDocument();
    expect(screen.getByTestId('cover-malvinas')).toBeInTheDocument();
  });
});

describe('E17 · escena excluida (s13): aviso de revisión, no narración', () => {
  it('la escena no tiene texto narrativo; el aviso es una insignia rotulada «Revisión», sin jerga interna', async () => {
    expect(byId('s13').synthesis).toBe('');
    expect(byId('s13').excluded).toBe(true);
    const { container } = renderApp('#h=s13');
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's13'));
    expect(screen.queryByTestId('hud-synthesis')).toBeNull();
    expect(container.querySelector('.sx-hud__synth')).toBeNull();
    const notice = screen.getByTestId('hud-pending');
    expect(notice).toHaveAttribute('role', 'note');
    expect(notice).toHaveAttribute('aria-label', 'Aviso de revisión');
    expect(notice).toHaveTextContent(/Revisión.*Excluida\./);
    expect(notice).toHaveTextContent(/No se muestra su desarrollo/);
    expect(screen.getByTestId('hud')).not.toHaveTextContent(/bloqueo|\(6L\)|fase de correcciones|persista/i);
    expect(screen.getByTestId('hud-badge')).toHaveTextContent(/Excluida/);
    expect(screen.queryByTestId('hud-events')).toBeNull();
    expect(screen.getByTestId('open-hechos')).toHaveTextContent(/^Contexto y fuentes$/); // no «0 acontecimientos»
  });

  it('el cajón muestra el motivo dentro de «Información de revisión», fuera de la narración', async () => {
    renderApp('#h=s13');
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's13'));
    screen.getByTestId('open-context').click();
    const info = await screen.findByTestId('scene-review-info');
    expect(info).toHaveTextContent(/Información de revisión · no forma parte de la narración/);
    expect(info).toHaveTextContent(/No se muestra su desarrollo ni sus acontecimientos mientras siga excluida/);
    expect(screen.queryByTestId('scene-expand')).toBeNull();
  });
});

describe('E17 · estado de revisión visible en cada escena', () => {
  it('una escena sin estado específico lleva la insignia general (visible solo donde la barra superior no la muestra); una pendiente, la específica', async () => {
    renderApp('#h=s10');
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's10'));
    expect(screen.getByTestId('hud-review-state')).toHaveTextContent(/En revisión · contenido provisional/);
    expect(screen.getByTestId('hud-review-state')).toHaveClass('sx-hud__badge--general');
    expect(screen.queryByTestId('hud-badge')).toBeNull();
  });
});

describe('E17 · reglas de interfaz (CSS)', () => {
  const css = readFileSync(resolve(__dirname, '../src/styles/story.css'), 'utf8');
  const e17 = css.slice(css.indexOf('E17 · interfaz'));

  it('la insignia de estado ya no se oculta en pantallas angostas', () => {
    expect(css).not.toMatch(/\.sx\[data-wide="false"\] \.sx-hud__badge \{ display: none; \}/);
    expect(e17).toMatch(/\.sx\[data-wide="false"\] \.sx-hud__badge \{ display: block;/);
    expect(e17).toMatch(/@media \(max-width: 430px\) \{ \.sx\[data-wide="false"\] \.sx-hud__badge--general \{ display: block; \} \}/);
  });

  it('la portada apilada se ve completa o se desplaza dentro de su caja, con los accesos fijos al pie', () => {
    expect(e17).toMatch(/\.sx\[data-wide="false"\] \.sx-cover \{\s*max-height: min\(66dvh/);
    expect(e17).toMatch(/\.sx\[data-wide="false"\] \.sx-cover__actions \{\s*position: sticky; bottom: 0;/);
    expect(e17).toMatch(/overflow-y: auto/);
  });

  it('las pantallas bajas apaisadas usan la composición «de costado» (texto a la izquierda, mapa a la derecha)', () => {
    expect(e17).toMatch(/\.sx\[data-side="true"\] \.sx-hud, \.sx\[data-side="true"\] \.sx-cover \{/);
    expect(e17).toMatch(/\.sx\[data-side="true"\] \.sx-dock \{ left: calc\(min\(46vw, 430px\) \+ 10px\)/);
  });

  it('los controles principales miden al menos 44 × 44 px en pantallas angostas o táctiles', () => {
    expect(e17).toMatch(/\.sx\[data-wide="false"\] \.sx-ctl, [^{]*\{ min-width: 44px; min-height: 44px; \}/);
    expect(e17).toMatch(/@media \(pointer: coarse\) \{[^}]*min-width: 44px; min-height: 44px;/);
    expect(e17).toMatch(/\.sx\[data-wide="false"\] \.sx-thread button \{ min-width: 44px; min-height: 44px; \}/);
  });
});

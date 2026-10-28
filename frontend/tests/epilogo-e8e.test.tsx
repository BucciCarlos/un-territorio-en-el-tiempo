/**
 * R2-C / E8-E — epílogo «El recorrido continúa».
 * Datos REALES. El epílogo es un hito editorial propio: no es una escena, no tiene geometría ni estado territorial y no desplaza a Malvinas 2026.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline, entryHash, resolveTemporalHash } from '../src/temporal/navigation';
import { consultarSeleccion, prepararDocumentos } from '../src/temporal/estadoAtlas';
import { EPILOGUE_HASH, EPILOGUE_ID } from '../src/story/epilogue';
import { diskFetch, loadRealData, readJSON } from './helpers';

const BASE = 'http://test.local/data/';
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(scenes, data);
const epilogue = entries.find((e) => e.kind === 'epilogue')!;
// El texto ya no está en el código: se lee del paquete de datos, como lo hace la aplicación.
const EPILOGUE_TITLE = data.epilogue!.title;
const EPILOGUE_PARAGRAPHS: string[] = data.epilogue!.paragraphs;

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
const renderApp = (hash = '#') => { window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={diskFetch()} />); };

describe('E8-E · cronología', () => {
  it('es la última entrada, una sola, con la fecha 2026 y sin intervalo, geometría ni escena propios', () => {
    expect(entries.at(-1)).toBe(epilogue);
    expect(entries.filter((e) => e.kind === 'epilogue')).toHaveLength(1);
    expect(epilogue).toMatchObject({ id: EPILOGUE_ID, kind: 'epilogue', title: EPILOGUE_TITLE });
    expect(epilogue.anchor).toMatchObject({ label: '2026', precision: 'year' });
    expect(epilogue.time.sceneInterval).toBeUndefined();
    expect(epilogue.time.geometryValidity).toBeUndefined();
    expect(epilogue.publication.publicable).toBe(false);
    expect(scenes.map((s) => s.id)).not.toContain('epilogo');
  });
  it('conserva las 54 escenas y los diez censos, en el mismo orden relativo que antes', () => {
    const rest = entries.slice(0, -1);
    expect(rest).toHaveLength(64);
    expect(rest.filter((e) => e.kind === 'scene')).toHaveLength(54);
    expect(rest.filter((e) => e.kind === 'census').map((e) => e.kind === 'census' && e.referenceYear)).toEqual([1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010]);
    expect(rest.at(-1)!.id).toBe('scene:malvinas-10');
  });
  it('Malvinas 2026 queda intacta: sus fechas reales no se mueven ni se reasignan al epílogo', () => {
    const m10 = scenes.find((s) => s.id === 'malvinas-10')!;
    expect(m10.dateLine).toMatch(/^2026/);
    const dates = Object.fromEntries(m10.events.map((e) => [e.key, e.date]));
    expect(dates['6E:p2026-ar']).toMatch(/^2026-01-03/);
    expect(dates['6E:p2026-uk']).toMatch(/^2026-09-15/);
    const t = readJSON<{ entradas: Record<string, { fechaDeEstado?: { valor: string } }> }>('estados/tiempos.json').entradas;
    expect(t['scene:malvinas-10']!.fechaDeEstado!.valor).toBe('2026');
    expect(t['event:6E:p2026-ar']!.fechaDeEstado!.valor).toBe('2026-01-03');
    expect(t['event:6E:p2026-uk']!.fechaDeEstado!.valor).toBe('2026-09-15');
    expect(entries.find((e) => e.id === 'scene:malvinas-10')!.anchor.label).toBe('2026');
  });
  it('enlace canónico: #epilogo ida y vuelta, también con «fuente», sin pisar los demás enlaces', () => {
    expect(entryHash(epilogue)).toBe(EPILOGUE_HASH);
    expect(resolveTemporalHash('#epilogo', entries, scenes)).toBe(epilogue);
    expect(resolveTemporalHash('#epilogo&fuente=biblioteca', entries, scenes)).toBe(epilogue);
    for (const e of entries) expect(resolveTemporalHash(entryHash(e), entries, scenes)?.id).toBe(e.id);
    expect(resolveTemporalHash('#h=malvinas-10', entries, scenes)?.id).toBe('scene:malvinas-10');
    expect(resolveTemporalHash('#p=corte-2010', entries, scenes)?.id).toBe('census:corte-2010');
    expect(resolveTemporalHash('#epilogo', entries.slice(0, -1), scenes)).toBeNull();
  });
});

describe('E8-E · datos temporales (E3, sin_estado)', () => {
  it('no duplica la entrada conceptual: sigue habiendo un único epilogo:* en tiempos.json, sin estado ni fecha de estado', () => {
    const t = readJSON<{ entradas: Record<string, Record<string, unknown>> }>('estados/tiempos.json').entradas;
    expect(Object.keys(t).filter((k) => k.startsWith('epilogo:'))).toEqual([EPILOGUE_ID]);
    expect(t[EPILOGUE_ID]).toMatchObject({ modo: 'sin_estado', tipo: 'epilogo', motivo: 'epilogo_editorial', marcador: { etiqueta: '2026', anio: 2026 } });
    expect(t[EPILOGUE_ID]!.fechaDeEstado).toBeUndefined();
    // el concepto editorial vive en la fuente de E3 (la proyección de revisión no lo copia); el título del hito es exactamente ese concepto
    const base = JSON.parse(readFileSync(resolve(__dirname, '../content/estados-tiempos.base.json'), 'utf8')).entradas as Record<string, { concepto?: string }>;
    expect(Object.keys(base).filter((k) => k.startsWith('epilogo:'))).toEqual([EPILOGUE_ID]);
    expect(epilogue.title).toBe(base[EPILOGUE_ID]!.concepto);
  });
  it('el resolutor responde «sin estado»: ni portador, ni entidades, ni geometría, antes o después de consultar otros cortes', () => {
    const docs = prepararDocumentos(readJSON('estados/estados.json'), readJSON('estados/tiempos.json'));
    const censo = entries.find((e) => e.id === 'census:corte-1991')!;
    for (const compilacion of ['revision', 'publica'] as const) {
      const antes = consultarSeleccion(epilogue, docs, compilacion)!;
      expect(consultarSeleccion(censo, docs, compilacion)!.situacion).toBe('con_estado');
      const despues = consultarSeleccion(epilogue, docs, compilacion)!;
      expect(despues).toMatchObject({ entradaId: EPILOGUE_ID, situacion: 'sin_estado', fecha: null, portador: null, naturaleza: 'sin_geometria', entidades: [] });
      expect(despues).toEqual(antes);
    }
  });
});

describe('E8-E · texto editorial', () => {
  const text = EPILOGUE_PARAGRAPHS.join(' ');
  it('cubre los cinco mensajes pedidos, breve y sin afirmaciones históricas nuevas', () => {
    expect(text).toMatch(/resultado de procesos históricos, sociales y políticos/);
    expect(text).toMatch(/límites, jurisdicciones y formas de organización cambiaron/);
    expect(text).toMatch(/no puede entenderse solo como una sucesión de mapas/);
    expect(text).toMatch(/fuentes documentales permiten investigar, contrastar y revisar/);
    expect(text).toMatch(/proyecto abierto/);
    expect(text).toMatch(/ampliarse y corregirse con nuevas fuentes documentadas/);
    expect(text.split(/\s+/).length).toBeLessThan(110);
    expect(EPILOGUE_PARAGRAPHS.length).toBeLessThanOrEqual(5);
  });
  it('no introduce fechas, cifras ni nombres de hechos, y evita el lenguaje promocional o de agradecimiento', () => {
    expect(text).not.toMatch(/\d/);
    expect(text).not.toMatch(/gracias|agradec|invitamos|descubr|increíble|extraordinari|único|mejor|revolucionari|¡|!/i);
    expect(text).not.toMatch(/Malvinas|Buenos Aires|Constitución|virreinato|provincia/i);
  });
});

describe('E8-E · navegación y experiencia (escritorio)', () => {
  it('desde Malvinas 2026, «Siguiente» llega al epílogo; «Anterior» vuelve; el último hito deshabilita «Siguiente»', async () => {
    const user = userEvent.setup();
    renderApp('#h=malvinas-10');
    expect(await screen.findByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-10');
    await user.click(screen.getByTestId('nav-next'));
    const ep = await screen.findByTestId('epilogue');
    expect(within(ep).getByRole('heading', { level: 1, name: EPILOGUE_TITLE })).toBeInTheDocument();
    expect(screen.queryByTestId('hud')).toBeNull();
    expect(window.location.hash).toBe('#epilogo');
    expect(document.title).toBe(`${EPILOGUE_TITLE} — Un territorio en el tiempo`);
    expect(screen.getByTestId('story')).toHaveAttribute('data-temporal-id', EPILOGUE_ID);
    expect(screen.getByTestId('story')).toHaveAttribute('data-mode', 'epilogo');
    expect(screen.getByTestId('nav-next')).toBeDisabled();
    expect(screen.getByTestId('nav-prev')).toBeEnabled();
    EPILOGUE_PARAGRAPHS.forEach((p, i) => expect(screen.getByTestId(`epilogue-p${i + 1}`)).toHaveTextContent(p));
    await waitFor(() => expect(screen.getByTestId('announcer')).toHaveTextContent(/Epílogo\. 2026\. El recorrido continúa/));
    await user.click(screen.getByTestId('nav-prev'));
    expect(await screen.findByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-10');
    expect(window.location.hash).toBe('#h=malvinas-10');
    expect(screen.queryByTestId('epilogue')).toBeNull();
  });

  it('en la regla es un hito propio y distinto: último, activo y con nombre accesible; la escena de Malvinas 2026 sigue en su sitio', async () => {
    const user = userEvent.setup();
    renderApp('#epilogo');
    await screen.findByTestId('epilogue');
    const rail = screen.getByTestId('rail');
    const ticks = rail.querySelectorAll<HTMLElement>('.sx-tick');
    expect(ticks).toHaveLength(65);
    const tick = screen.getByTestId(`rail-${EPILOGUE_ID}`);
    expect(ticks[64]).toBe(tick);
    expect(tick).toHaveAttribute('data-entry-kind', 'epilogue');
    expect(tick).toHaveAttribute('aria-current', 'step');
    expect(tick).toHaveAttribute('aria-label', 'Epílogo, 2026: El recorrido continúa');
    expect(tick).not.toHaveAttribute('data-rail-glyph');
    expect(tick.closest('.sx-seg')).toHaveAttribute('data-chapter', 'cierre');
    expect(rail.querySelectorAll('[data-entry-kind="epilogue"]')).toHaveLength(1);
    expect(rail.querySelectorAll('[data-entry-kind="census"]')).toHaveLength(10);
    expect(screen.getByTestId('rail-malvinas-10')).toHaveAttribute('data-entry-kind', 'scene');
    expect(screen.getByTestId('rail-malvinas-10').closest('.sx-run')).toHaveAttribute('data-run', 'thread');
    await user.click(screen.getByTestId('rail-malvinas-10'));
    expect(await screen.findByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-10');
    await user.click(screen.getByTestId(`rail-${EPILOGUE_ID}`));
    expect(await screen.findByTestId('epilogue')).toBeInTheDocument();
  });

  it('acceso directo (#epilogo) y recarga restauran el epílogo; «Recorrer de nuevo» vuelve al primer hito', async () => {
    const user = userEvent.setup();
    const first = renderApp('#epilogo');
    await screen.findByTestId('epilogue');
    first.unmount();
    const second = renderApp('#epilogo');
    expect(await screen.findByTestId('epilogue')).toBeInTheDocument();
    expect(window.location.hash).toBe('#epilogo');
    await user.click(screen.getByTestId('epilogue-restart'));
    expect(await screen.findByTestId('hud')).toHaveAttribute('data-scene-id', 's01');
    second.unmount();
  });

  it('no dibuja ninguna geometría histórica: ni cortes, ni atribución, ni territorio; la leyenda lo dice y no hereda el estado de otro hito', async () => {
    const user = userEvent.setup();
    renderApp('#p=corte-1991');
    await screen.findByTestId('census-hud');
    await waitFor(() => expect(document.querySelector('.shape--census, [data-testid=census-layer]')).not.toBeNull(), { timeout: 8000 });
    await user.keyboard('{End}');
    await screen.findByTestId('epilogue');
    await waitFor(() => expect(document.querySelector('.shape--census, [data-testid=census-layer]')).toBeNull());
    expect(document.querySelector('[data-testid=attribution-layer], [data-ref="attribution"]')).toBeNull();
    expect(screen.getByTestId('legend-epilogue')).toHaveTextContent(/no dibuja jurisdicciones/);
    for (const id of ['legend-historical', 'legend-estado', 'legend-attribution', 'legend-census', 'legend-indigenous', 'legend-cities', 'hud-estado']) expect(screen.queryByTestId(id), id).toBeNull();
    expect(screen.getByTestId('map-reference-note')).toHaveTextContent(/Contorno actual/);
  });

  it('el contexto ampliado muestra solo «Mapa y límites» y créditos, no el contenido de una escena', async () => {
    const user = userEvent.setup();
    renderApp('#epilogo');
    await screen.findByTestId('epilogue');
    await user.click(screen.getByTestId('attr-more'));
    const drawer = await screen.findByTestId('drawer');
    expect(drawer).toHaveAttribute('data-open', 'true');
    expect(within(drawer).queryByRole('tab', { name: /^Escena$/ })).toBeNull();
    expect(within(drawer).queryByTestId('estado-territorial')).toBeNull();
  });

  it('«Consultar las fuentes» abre la biblioteca de fuentes', async () => {
    const user = userEvent.setup();
    renderApp('#epilogo');
    await screen.findByTestId('epilogue');
    await user.click(screen.getByTestId('epilogue-sources'));
    expect(await screen.findByTestId('bibliography-overlay')).toBeInTheDocument();
  });
});

describe('E8-E · móvil (composición apilada)', () => {
  it('usa la misma entrada y los mismos controles en composición angosta', async () => {
    mockMedia({ wide: false });
    const user = userEvent.setup();
    renderApp('#h=malvinas-10');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('nav-next'));
    const ep = await screen.findByTestId('epilogue');
    expect(screen.getByTestId('story')).toHaveAttribute('data-wide', 'false');
    for (const id of ['nav-prev', 'nav-next', 'epilogue-restart', 'epilogue-sources']) expect(within(ep).getByTestId(id)).toBeInTheDocument();
    expect(screen.getByTestId('legend-epilogue')).toBeInTheDocument();
    expect(screen.getByTestId(`rail-${EPILOGUE_ID}`)).toHaveAttribute('aria-current', 'step');
    expect(window.location.hash).toBe('#epilogo');
  });
});

describe('E8-E · estilos y compuerta de publicación', () => {
  it('el epílogo reutiliza el HUD y define su marcador de regla; no se agregan gráficos', () => {
    const css = readFileSync(resolve(__dirname, '../src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx-tick\[data-entry-kind="epilogue"\]/);
    expect(css).toMatch(/\.sx-epilogue__title/);
  });
  it('sin texto en el paquete (edición pública sin aprobación) no hay epílogo: ni en la cronología ni en el enlace', () => {
    const publicEntries = buildUnifiedTimeline(scenes, { ...data, epilogue: undefined });
    expect(publicEntries).toHaveLength(64);
    expect(publicEntries.some((e) => e.kind === 'epilogue')).toBe(false);
    expect(resolveTemporalHash('#epilogo', publicEntries, scenes)).toBeNull();
  });
  it('el registro real de aprobaciones sigue vacío: ninguna herramienta aprobó el epílogo ni las fichas', () => {
    const ledger = JSON.parse(readFileSync(resolve(__dirname, '../content/aprobaciones.json'), 'utf8'));
    expect(ledger.aprobaciones).toEqual([]);
    expect(ledger.estado).toBe('sin_aprobaciones');
  });
});

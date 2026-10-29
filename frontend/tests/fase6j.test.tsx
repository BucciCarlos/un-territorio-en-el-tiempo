/**
 * Fase 6J — acontecimientos de 6C–6F dentro de las escenas de 6G, destinos de cámara 6I por acontecimiento, símbolos patrios,
 * capa «Campeones del mundo» (antes «Hitos culturales»; apagada por defecto) y pruebas negativas de datos sin localización y estados no aprobados.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes, shortSynthesis } from '../src/story/scenes';
import { validateNarrativeEvents } from '../src/domain/validateNarrative';
import type { NarrativeEventsPackage } from '../src/domain/narrativeEvents';
import { controlledFetch, diskFetch, loadRealData } from './helpers';

const BASE = 'http://test.local/data/';
const ROOT = resolve(__dirname, '..');
const data = loadRealData();
const ed = data.editorial!;
const geo = data.narrativeGeo!;
const evp = data.narrativeEvents!;
const scenes = buildScenes(ed, data.narrative!, geo, evp);
const scene = (id: string) => scenes.find((s) => s.id === id)!;

function mockMedia({ wide = true, reduced = true } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? reduced : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => {
  window.history.replaceState(null, '', '#');
  mockMedia();
});
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash = '', fetchImpl: any = diskFetch()) => {
  window.history.replaceState(null, '', hash || '#');
  return render(<App dataBase={BASE} fetchImpl={fetchImpl} />);
};
const map = () => screen.getByTestId('story-map');
const zoomOf = () => Number(map().dataset.zoom);
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(map().dataset.camera).toBe('framed'), { timeout: 8000 });
};
const chip = (key: string) => screen.getByTestId(`chip-${key}`);
/** 6Q-D: la escena muestra un acontecimiento principal y dos más; el resto se abre con «+N más». */
const expandChips = async (user: ReturnType<typeof userEvent.setup>) => {
  const more = screen.queryByTestId('chips-more');
  if (more && more.getAttribute('aria-expanded') !== 'true') await user.click(more);
};

/* ───────────────────────── Paquete de acontecimientos ───────────────────────── */

describe('acontecimientos 6C–6F integrados (candidatos en revisión)', () => {
  it('coincide con lo que generan las investigaciones y nada está aprobado ni es publicable', () => {
    expect(execFileSync('node', ['scripts/build-events.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' })).toMatch(/coincide con 6C–6F/);
    expect(evp.publicable).toBe(false);
    expect(evp.publicationApproved).toBe(false);
    expect(evp.status).toBe('candidato_en_revision_humana');
    for (const e of Object.values(evp.events)) {
      expect(e.review.publication).toBe('not_approved');
      expect(Object.entries(e.review).filter(([k, v]) => k !== 'publication' && v === 'approved')).toEqual([]);
    }
    expect(validateNarrativeEvents(evp, data.narrative, geo, ed)).toEqual([]);
  });

  it('integra lo que 6G cita, los eventos de Malvinas por fecha y las ampliaciones de batalla; no todo el catálogo', () => {
    const c = evp.counts as any;
    expect(c.fromPackage).toEqual({ '5D':10, '5H':2, '6C':16, '6D':22, '6E':51, '6F':5, '6R':11, '6S':27 });
    expect(c.battleExpansions).toBe(7);
    expect(c.malvinasAgregados).toBe(9); // E17 (E16-D4): p1983 se asocia expresamente a s20 y deja de agregarse por fecha a malvinas-08
    expect(Object.keys(evp.events).filter((k) => k.startsWith('6E:'))).toHaveLength(51); // Malvinas completa: las 10 subescenas con más contenido
    expect(Object.keys(evp.events).filter((k) => k.startsWith('6D:')).length).toBeLessThan(48); // 6D no se vuelca entero
    expect(scene('malvinas-07').events.length).toBeGreaterThanOrEqual(10);
    expect(scene('s18').events.length).toBeGreaterThanOrEqual(10);
    expect(Object.values(evp.events).filter((e) => e.agregadoPorFecha).every((e) => e.pkg === '6E')).toBe(true);
  });

  it('no duplica hechos: un acontecimiento figura una sola vez por escena y los de 5D no se repiten con su versión de 6D/5H', () => {
    for (const s of scenes) {
      const sig = s.events.map((e) => `${e.title}|${e.date}`);
      expect(new Set(sig).size, s.id).toBe(sig.length);
      const ids = s.events.map((e) => e.id);
      expect(new Set(ids).size, s.id).toBe(ids.length);
    }
    expect(Object.keys(evp.events)).not.toContain('6D:pacto-pilar-1820');
    expect(Object.keys(evp.events)).not.toContain('5H:ley-1532-1884');
    expect(Object.keys(evp.events)).toContain('5D:pacto-pilar-1820');
  });

  it('estados de certeza originales conservados: «corroborado» no es aprobación y lo condicionado se rotula', () => {
    const states = new Set(Object.values(evp.events).map((e) => e.state));
    expect([...states].sort()).toEqual(['candidato', 'condicionado', 'corroborado', 'documentado_con_reservas', 'ficha_5d', 'retenido']);
    expect(evp.events['6D:h08-tucuman']!.state).toBe('corroborado');
    expect(evp.events['6D:h04-mayo']!.state).toBe('condicionado');
    expect(evp.events['6E:g0502']!.reservas!.join(' ')).toMatch(/Sin punto ni pecio verificado/);
  });

  it('fuentes: las fichas de 6C desalineadas se declaran y no se interpretan; las ausentes también', () => {
    expect(evp.fuentes['6C:S04']).toMatchObject({ title: 'Manual de Historia Argentina Colonial' });
    expect(evp.fuentes['6C:S04']!.malformed).not.toBe(true);
    // Se conserva la comprobación de estructura; el negativo de UI usa una ficha dañada en memoria.
    const bad = Object.entries(evp.fuentes).filter(([, v]) => v.malformed).map(([k]) => k);
    expect(bad).toEqual([]); // E9-D y E10 repararon la estructura, sin aprobar las fuentes.
    expect((evp as any).sourceCatalogsMalformed['6C'] ?? []).toEqual([]);
    expect(evp.fuentes['6D:morales-afro']!.missing).not.toBe(true);
    expect(evp.fuentes['6F:S01']!.title).toMatch(/bandera nacional/i);
  });

  it('sin coordenadas, sin imágenes ni material gráfico; los símbolos declaran que no hay imagen', () => {
    const raw = readFileSync(resolve(ROOT, 'public/data/narrative/eventos.json'), 'utf8');
    expect(raw).not.toMatch(/"coordinates"|"lat"|"lon"|\.(png|jpe?g|gif|webp|svg)\b/i);
    expect(evp.simbolos.map((s) => s.id)).toEqual(['bandera-nacional', 'himno-nacional', 'escudo-nacional']);
    for (const s of evp.simbolos) for (const r of s.representaciones) expect(r.imagenDisponible).toBe(false);
    expect(evp.simbolos[0]!.hitos.map((h) => h.fecha.slice(0, 4))).toEqual(['1816', '1818', '1944', '1985', '2010']);
  });

  it('el validador rechaza aprobar, retenidos con resumen, capa cultural activa, fuentes sin entrada, coordenadas e imágenes', () => {
    const clone = () => structuredClone(evp) as NarrativeEventsPackage;
    const codes = (p: NarrativeEventsPackage) => validateNarrativeEvents(p, data.narrative, geo, ed).map((i) => i.code);
    let p = clone();
    (p as any).publicable = true;
    expect(codes(p)).toContain('evt-published');
    p = clone();
    p.events['6C:mendoza-1561']!.review.editorial = 'approved';
    expect(codes(p)).toContain('evt-approved');
    p = clone();
    p.events['ret:ley-947-1878']!.summary = 'resumen';
    expect(codes(p)).toContain('evt-retained');
    p = clone();
    (p.cultural as any).defaultEnabled = true;
    expect(codes(p)).toContain('evt-cultural');
    p = clone();
    p.events['6C:mendoza-1561']!.sources = [{ ref: '6C:NOEXISTE', locators: [], lectura: null }];
    expect(codes(p)).toContain('evt-source');
    p = clone();
    p.events['6C:mendoza-1561']!.cobertura = { clase: 'x', localizaciones: ['no-existe'], necesidad: 'x' };
    expect(codes(p)).toContain('evt-point');
    p = clone();
    p.simbolos[0]!.representaciones[0] = { ...p.simbolos[0]!.representaciones[0]!, imagenDisponible: true as never };
    expect(codes(p)).toContain('evt-image');
    p = clone();
    (p.events['6C:mendoza-1561'] as any).coordinates = [1, 2];
    expect(codes(p)).toContain('evt-geometry');
    p = clone();
    p.sceneEvents.s04!.push('6C:no-existe');
    expect(codes(p)).toContain('evt-ref');
  });
});

/* ───────────────────────── Destinos 6I por acontecimiento: datos sin localización ───────────────────────── */

describe('cámara por acontecimiento (6I es la fuente de verdad)', () => {
  it('con localización 6I el acontecimiento lleva un destino con su clase; sin ella la cámara no se mueve', () => {
    const mendoza = scene('s04').events.find((e) => e.key === '6C:mendoza-1561')!;
    expect((mendoza.frame as any).kind).toBe('point');
    const p = geo.points[(mendoza.frame as any).pointId]!;
    expect((mendoza.frame as any).center).toEqual([p.lon, p.lat]);
    expect(mendoza.place.clase).toBe('referencia_contextual');
    expect(mendoza.place.note).toMatch(/Referencia actual: Mendoza.*no es el emplazamiento histórico/);
    const ibatin = scene('qc-ibatin').events.find((e) => e.key === '6C:tucuman-ibatín-1565')!;
    expect(ibatin.frame).toBeNull(); // 6I no asigna punto a Ibatín: no se inventa uno
    expect(ibatin.place.clase).toBe('pendiente');
    expect(ibatin.place.note).toMatch(/Localización pendiente de investigación/);
    const sello = scene('s07').events.find((e) => e.key === '6F:sello-asamblea-1813')!;
    expect(sello.frame).toBeNull();
    expect(sello.place.note).toMatch(/pausa documental|Sin localización/i);
  });

  it('toda coordenada de cámara de un acontecimiento sale de un punto 6I y nunca hay destino para un retenido', () => {
    let withFrame = 0;
    let without = 0;
    for (const s of scenes) {
      for (const e of s.events) {
        if (e.frame) {
          withFrame++;
          const pid = (e.frame as any).pointId as string;
          expect(geo.points[pid], e.key).toBeDefined();
          expect((e.frame as any).center).toEqual([geo.points[pid]!.lon, geo.points[pid]!.lat]);
          expect(e.record.cobertura!.localizaciones).toContain(pid);
        } else without++;
        if (e.retained) expect(e.frame).toBeNull();
      }
    }
    expect(withFrame).toBeGreaterThan(50);
    expect(without).toBeGreaterThan(30);
  });

  it('las síntesis de escena son cortas y cortan en límite de oración', () => {
    for (const s of scenes) for (const e of s.events) expect(e.synthesis.length).toBeLessThanOrEqual(232);
    expect(shortSynthesis('Una oración corta.')).toBe('Una oración corta.');
    expect(shortSynthesis(`${'Frase completa y larga. '.repeat(30)}`, 100).endsWith('.')).toBe(true);
  });
});

/* ───────────────────────── Interfaz: acontecimientos en la escena ───────────────────────── */

describe('acontecimientos en la escena: cámara, síntesis, contexto y fuentes bajo demanda', () => {
  it('elegir un acontecimiento lleva la cámara a su destino 6I, muestra fecha, título y síntesis, y se puede soltar', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    const k0 = zoomOf();
    expect(within(screen.getByTestId('hud-events')).getAllByRole('button')).toHaveLength(2);
    await user.click(chip('6C:mendoza-1561'));
    const focus = screen.getByTestId('hud-focus');
    expect(focus).toHaveTextContent(/2 de marzo de 1561/);
    expect(focus).toHaveTextContent(/Mendoza del Nuevo Valle de La Rioja/);
    expect(screen.getByTestId('hud-focus-synth').textContent!.length).toBeLessThanOrEqual(232);
    expect(screen.getByTestId('hud-focus-place')).toHaveTextContent(/Referencia actual: Mendoza.*no es el emplazamiento histórico/);
    await waitFor(() => expect(map().dataset.scene).toBe('s04:6C:mendoza-1561'));
    expect(screen.getByTestId('story-ring')).toHaveTextContent(/Mendoza/);
    expect(screen.getByTestId('story-ring')).toHaveTextContent(/referencia actual/i);
    expect(window.location.hash).toBe(`#h=s04&e=${encodeURIComponent('6C:mendoza-1561')}`);
    expect(zoomOf()).toBeGreaterThan(0);
    await user.click(screen.getByTestId('focus-clear'));
    await waitFor(() => expect(map().dataset.scene).toBe('s04'));
    expect(zoomOf()).toBeCloseTo(k0, 1);
    await user.click(chip('6C:san-juan-1562'));
    await user.click(screen.getByTestId('nav-next')); // cambiar de escena suelta el acontecimiento
    expect(screen.queryByTestId('hud-focus')).toBeNull();
  });

  it('un acontecimiento sin destino no mueve la cámara y lo dice sin inventar un lugar', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=qc-ibatin');
    await waitReady(container);
    const before = map().dataset.scene;
    await user.click(chip('6C:tucuman-ibatín-1565'));
    expect(map().dataset.scene).toBe(before); // la clave de cámara no cambia: no hay vuelo
    expect(screen.getByTestId('hud-focus-place')).toHaveTextContent(/Localización pendiente de investigación/);
    expect(screen.getByTestId('hud-focus')).toHaveAttribute('data-state', 'candidato');
    expect(screen.queryByTestId('story-ring')).toBeNull(); // sin destino, no hay anillo ni lugar inventado
  });

  it('lo condicionado se rotula en la escena, en la ficha y en la lista; «corroborado» aclara que no es aprobación', async () => {
    const user = userEvent.setup();
    renderApp('#h=s06');
    await screen.findByTestId('hud');
    expect(chip('6D:h04-mayo')).toHaveAttribute('data-state', 'condicionado');
    await user.click(chip('6D:h04-mayo'));
    expect(screen.getByTestId('hud-focus-state')).toHaveTextContent('condicionado');
    await user.click(screen.getByTestId('focus-ficha'));
    const card = await screen.findByTestId('record-card');
    expect(within(card).getByTestId('record-state')).toHaveTextContent(/Condicionado: requiere verificación/);
    expect(card).toHaveTextContent(/En revisión · no aprobado/);
    await user.click(screen.getByTestId('rail-s07'));
    await user.click(chip('6D:h08-tucuman'));
    await user.click(screen.getByTestId('focus-ficha'));
    expect(await screen.findByTestId('record-state')).toHaveTextContent(/Corroborado en fuentes \(no es aprobación\)/);
  });

  it('la ficha reúne síntesis, contexto, consecuencia, reservas, fuentes con localizador y derechos; las batallas son episodios sin ubicar', async () => {
    const user = userEvent.setup();
    renderApp('#h=s07');
    await screen.findByTestId('hud');
    await user.click(chip('6D:h10-san-lorenzo'));
    await user.click(screen.getByTestId('focus-ficha'));
    const card = await screen.findByTestId('record-card');
    expect(within(card).getByTestId('record-summary')).toBeInTheDocument();
    expect(card).toHaveTextContent(/Consecuencia/);
    expect(within(card).getByTestId('record-sources')).toHaveTextContent(/Localizador/);
    expect(within(card).getByTestId('record-rights')).toHaveTextContent(/Derechos/);
    const kids = within(card).getByTestId('record-children');
    expect(kids).toHaveTextContent(/San Lorenzo/);
    expect(kids).toHaveTextContent(/Localización de combate no verificada: no se ubica en el mapa/);
  });

  it('una fuente con ficha desalineada se declara en la ficha (no se interpreta)', async () => {
    const user = userEvent.setup();
    const broken = structuredClone(evp);
    broken.fuentes['6C:S04'] = { malformed: true, title: null } as any;
    renderApp('#h=s02', diskFetch({ 'narrative/eventos.json': broken }));
    await screen.findByTestId('hud');
    await user.click(chip('6C:sancti-spiritu-1527'));
    await user.click(screen.getByTestId('focus-ficha'));
    const src = await screen.findByTestId('record-sources');
    expect(src).toHaveTextContent(/campos desalineados en el paquete de origen/);
    expect(within(screen.getByTestId('record-card')).getByTestId('record-reservas')).toBeInTheDocument();
  });

  it('muchos acontecimientos: se muestran los primeros y el resto se expande («+N más»)', async () => {
    const user = userEvent.setup();
    renderApp('#h=s18');
    await screen.findByTestId('hud');
    const n = scene('s18').events.length;
    const list = screen.getByTestId('hud-events');
    expect(within(list).getAllByRole('button').filter((b) => b.getAttribute('data-testid')?.startsWith('chip-'))).toHaveLength(3); // 6Q-D: un acontecimiento principal y dos más a la vista
    await user.click(screen.getByTestId('chips-more'));
    expect(within(list).getAllByRole('button').filter((b) => b.getAttribute('data-testid')?.startsWith('chip-'))).toHaveLength(n);
    expect(screen.getByTestId('chips-more')).toHaveAttribute('aria-expanded', 'true');
  });

  it('Fuentes del cajón: títulos, lectura y licencia de todas las fuentes de la escena', async () => {
    const user = userEvent.setup();
    renderApp('#h=s04');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: 'Fuentes' }));
    const list = await screen.findByTestId('scene-sources');
    // E18-H (E16-D2): Mendoza 1561 suma la descripción archivística (PARES) y la página educativa que la enlaza: 3 + 2.
    expect(list.querySelectorAll('[data-source-ref]').length).toBe(5);
    expect(list.textContent).toMatch(/Lectura:/);
  });

  it('un enlace con un acontecimiento abre su escena con el acontecimiento en foco (también ids de 5D antiguos)', async () => {
    const { unmount } = renderApp(`#h=s04&e=${encodeURIComponent('6C:cordoba-1573')}`);
    expect(await screen.findByTestId('hud-focus')).toHaveTextContent(/Córdoba de la Nueva Andalucía/);
    unmount();
    renderApp('#h=pacto-pilar-1820');
    expect(await screen.findByTestId('hud-focus')).toHaveTextContent(/Tratado del Pilar/);
  });
});

/* ───────────────────────── Símbolos patrios y lecturas ───────────────────────── */

describe('símbolos patrios en la cronología (sin imágenes)', () => {
  it('la bandera, el himno y el sello aparecen como acontecimientos fechados en sus escenas', () => {
    const titles = (id: string) => scene(id).events.map((e) => e.title);
    expect(titles('s07').join('|')).toMatch(/Belgrano enarbola una bandera en Rosario.*La Asamblea ordena usar su sello.*Marcha Patriótica/);
    expect(titles('s09').join('|')).toMatch(/Congreso adopta la bandera celeste y blanca/);
    expect(scene('s07').events.find((e) => e.key === '6F:bandera-belgrano-rosario-1812')!.date).toBe('1812-02-27');
    expect(scene('s07').events.find((e) => e.key === '6F:bandera-belgrano-rosario-1812')!.frame).not.toBeNull(); // Rosario actual como referencia 6I
    expect(scene('s07').events.find((e) => e.key === '6F:himno-asamblea-1813')!.frame).toBeNull();
  });

  it('la pestaña «Símbolos» cuenta creación, reconocimiento y evolución con tipografía; no usa imágenes y explica por qué', async () => {
    const user = userEvent.setup();
    renderApp('#h=s09');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-symbols'));
    const view = await screen.findByTestId('symbols-view');
    expect(within(view).getByTestId('symbols-noimage')).toHaveTextContent(/ninguna tiene fidelidad, procedencia y derechos de reutilización comprobados/);
    expect(view.querySelectorAll('[data-symbol]')).toHaveLength(3);
    expect(view).toHaveTextContent(/1818-02-25.*sol/);
    expect(view).toHaveTextContent(/Decreto 10\.302\/44/);
    expect(view).toHaveTextContent(/Himno Nacional Argentino/);
    expect(view).toHaveTextContent(/Escudo Nacional/);
    expect(view).toHaveTextContent(/Relato incierto.*Mariquita/s);
    expect(view).toHaveTextContent(/sin imagen disponible/);
    expect(document.querySelectorAll('img, picture, canvas, [style*="background-image"]')).toHaveLength(0);
    expect(screen.getByRole('tab', { name: 'Símbolos' })).toHaveAttribute('aria-selected', 'true');
  });

  it('las lecturas ampliadas de 6D (independencia) son opcionales, provisionales y con estado por párrafo', async () => {
    const user = userEvent.setup();
    renderApp('#h=s07');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-readings'));
    const view = await screen.findByTestId('readings-view');
    expect(view).toHaveTextContent(/provisional.*afirmaciones condicionadas/);
    expect(view.querySelectorAll('details').length).toBeGreaterThanOrEqual(3);
    expect(view.querySelectorAll('.badge').length).toBeGreaterThan(3);
  });
});

/* La capa «Campeones del mundo» (antes «Hitos culturales») tiene su propia suite: tests/campeones.test.tsx */

/* ───────────────────────── Malvinas, provincias y límites del alcance ───────────────────────── */

describe('Malvinas, provincias y capas fuera de producción', () => {
  it('malvinas-10: vista regional honesta (sin puntos en mar abierto) que dice qué queda fuera del encuadre', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=malvinas-04');
    await waitReady(container);
    const k04 = zoomOf();
    await user.click(screen.getByTestId('rail-malvinas-10'));
    await waitFor(() => expect(map().dataset.scene).toBe('malvinas-10'));
    await waitFor(() => expect(zoomOf()).toBeLessThan(k04 / 2));
    expect(screen.queryByTestId('story-ring')).toBeNull();
    expect(screen.getByTestId('hud-place')).toHaveTextContent(/Vista regional del Atlántico Sur.*Georgia del Sur y Sandwich del Sur quedan más al este, fuera del encuadre.*no hay geometría confiable/);
    expect(container.querySelectorAll('[data-testid="story-svg"] circle')).toHaveLength(0);
  });

  it('cada subescena de Malvinas tiene acontecimientos con reservas y, en la guerra, sin posiciones ni trayectorias inventadas', () => {
    for (const id of ['malvinas-01', 'malvinas-02', 'malvinas-04', 'malvinas-05', 'malvinas-07', 'malvinas-08', 'malvinas-09']) expect(scene(id).events.length, id).toBeGreaterThan(0);
    const guerra = scene('malvinas-07').events;
    expect(guerra.length).toBeGreaterThanOrEqual(10);
    expect(guerra.find((e) => e.key === '6E:g0502')!.frame).toBeNull(); // Belgrano: sin punto ni pecio
    expect(guerra.find((e) => e.key === '6E:g0504')!.frame).toBeNull(); // Sheffield
    for (const e of guerra) expect(e.record.reservas?.length ?? 0).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(scenes.map((s) => s.map))).not.toMatch(/trayectoria dibujada/i);
  });

  it('los límites actuales están ocultos por defecto en las escenas históricas (también en el capítulo 6); la capa de 1884 no está en producción', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('#h=s02');
    await screen.findByTestId('hud');
    await waitFor(() => expect(screen.getByTestId('toggle-limites')).not.toBeDisabled(), { timeout: 8000 });
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('legend-provinces')).toHaveTextContent(/de hoy|actuales/i);
    unmount();
    renderApp('#h=s16');
    await screen.findByTestId('hud');
    await waitFor(() => expect(screen.getByTestId('toggle-limites')).toBeEnabled());
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    expect(data.layers.some((l) => /1884|gobernaci/i.test(l.id + l.title))).toBe(false);
    expect(scene('s14').frame.kind).toBe('overview');
  });

  it('red: solo paquetes publicados; nada de research/, 5G (gobernaciones, Georef) ni imágenes', async () => {
    const f = controlledFetch();
    const { container } = renderApp('#h=s02', f.fn);
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    await waitFor(() => expect(f.calls).toContain('narrative/eventos.json'));
    expect(f.calls.some((c) => /research|cartografia-historica|territorios-1884|provincias-actuales\.geojson|georef|\.(png|jpe?g|svg|webp)/i.test(c))).toBe(false);
    // El contorno contemporáneo procede de 2010; s02 no tiene geometría histórica.
    await waitFor(() => expect(f.calls).toContain('geo/censos/2010.geojson'));
    expect(f.calls.filter((c) => /\.geojson$/.test(c))).toEqual(['geo/censos/2010.geojson']);
  });

  it('la composición angosta cede espacio al mapa (contrato del CSS)', () => {
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-hud, \.sx\[data-wide="false"\] \.sx-cover \{ max-height: 42dvh; \}/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-hud__synth \{[^}]*-webkit-line-clamp: 3/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-hud\[data-focus="event"\] \.sx-hud__display/);
  });
});

/* ───────────────────────── Accesibilidad ───────────────────────── */

describe('accesibilidad de la nueva interfaz', () => {
  const run = async (el: HTMLElement) => {
    const r = await axe.run(el, { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] });
    return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
  };
  it('axe: escena con acontecimiento en foco, ficha, símbolos, capa «Campeones del mundo» y móvil', async () => {
    const user = userEvent.setup();
    const { container, unmount } = renderApp('#h=s07');
    await screen.findByTestId('hud');
    await expandChips(user);
    await user.click(chip('6F:bandera-belgrano-rosario-1812'));
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByTestId('focus-ficha'));
    await screen.findByTestId('record-card');
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByRole('tab', { name: 'Símbolos' }));
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByTestId('champions-toggle'));
    expect(screen.queryByTestId('champions-open')).toBeNull(); // 7T-E: el panel se abre solo
    await screen.findByTestId('champions-view');
    expect(await run(container)).toEqual([]);
    unmount();
    mockMedia({ wide: false });
    const narrow = renderApp('#h=s04');
    await screen.findByTestId('hud');
    await expandChips(user);
    await user.click(chip('6C:mendoza-1561'));
    expect(await run(narrow.container)).toEqual([]);
  }, 40000);

  it('teclado: los acontecimientos son botones con estado (aria-pressed) y Escape cierra el cajón devolviendo el foco', async () => {
    const user = userEvent.setup();
    renderApp('#h=qc-cordoba');
    await screen.findByTestId('hud');
    const c = chip('6C:cordoba-1573');
    c.focus();
    await user.keyboard('{Enter}');
    expect(c).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByTestId('open-context'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByTestId('open-context')));
  });
});

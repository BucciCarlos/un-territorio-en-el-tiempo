/**
 * Fase 6M — jerarquía cartográfica e integración visual de la historia temprana:
 *  · presencia indígena como ILUSTRACIÓN difusa (sin polígonos), con régimen por escena para no superponerla a la jurisdicción colonial;
 *  · ciudades de referencia (6I), contorno actual tenue, «Mostrar límites actuales» como interruptor INDEPENDIENTE;
 *  · correcciones editoriales de 6L (25 completas, 4 pendientes, 1 excluida, 16 chips) sin aprobar nada;
 *  · guiado/libre, censos con jerarquía gráfica, móvil, accesibilidad.
 * Datos REALES publicados en public/data.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes } from '../src/story/scenes';
import { areasView, settlementsFor } from '../src/story/layers';
import { validateNarrativeAreas, validateNarrativeCorrections } from '../src/domain/validateNarrative';
import type { NarrativeAreasPackage } from '../src/domain/narrativeAreas';
import type { NarrativeCorrectionsPackage } from '../src/domain/narrativeCorrections';
import { controlledFetch, diskFetch, loadRealData } from './helpers';

const BASE = 'http://test.local/data/';
const ROOT = resolve(__dirname, '..');
const data = loadRealData();
const ed = data.editorial!;
const geo = data.narrativeGeo!;
const evp = data.narrativeEvents!;
const areas = data.narrativeAreas!;
const cor = data.narrativeCorrections!;
const scenes = buildScenes(ed, data.narrative!, geo, evp, cor);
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
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(map().dataset.camera).toBe('framed'), { timeout: 8000 });
};
const lobes = (c: HTMLElement) => [...c.querySelectorAll<SVGElement>('.sx-area')];
const clone = <T,>(x: T) => structuredClone(x);

/* ───────────────────────── Presencia indígena: ilustración difusa ───────────────────────── */

describe('prototipo interno de manchas (6P): sin respaldo documental, solo en la vista local de revisión', () => {
  it('el paquete se declara PROTOTIPO INTERNO de diseño, excluido de la compilación pública, documenta su falta de base y no aprueba nada', () => {
    expect(areas.kind).toBe('illustrative_diffuse_areas');
    expect(areas.role).toBe('prototipo_interno_de_diseno');
    expect(areas.publicacion).toBe('excluida_de_toda_compilacion_publica');
    expect(areas.status).toBe('ilustracion_aproximada_en_revision');
    expect(areas.publicable).toBe(false);
    expect(areas.publicationApproved).toBe(false);
    expect(areas.review).toMatchObject({ indigenousConsultation: 'pending', historical: 'pending', editorial: 'pending', publication: 'not_approved' });
    expect(areas.basis).toMatch(/no hay mapa de pueblos ni consulta indígena/i);
    expect(areas.basis).toMatch(/6O.*no encontró un conjunto de datos nacional/i);
    expect(areas.warning).toMatch(/prototipo interno de diseño, sin respaldo documental/i);
    expect(areas.note).toMatch(/NO representan la presencia de ningún pueblo en ninguna fecha/);
    expect(areas.note).toMatch(/la presencia colonial no es prueba de la desaparición de ningún pueblo/i);
    expect(areas.groups.length).toBeGreaterThanOrEqual(8);
    expect(validateNarrativeAreas(areas, data.narrative)).toEqual([]);
  });

  it('ningún lóbulo es pequeño (sin precisión artificial) y no hay polígonos, líneas ni geometrías', () => {
    for (const g of areas.groups) for (const l of g.lobes) {
      expect(l.rx).toBeGreaterThanOrEqual(areas.minRadiusDeg);
      expect(l.ry).toBeGreaterThanOrEqual(areas.minRadiusDeg);
    }
    expect(readFileSync(resolve(ROOT, 'public/data/narrative/areas-originarias.json'), 'utf8')).not.toMatch(/"(coordinates|polygons?|geometry|geometries|LineString|Polygon|MultiPolygon)"/i);
  });

  it('el validador rechaza publicar, aprobar, geometrías, precisión artificial, regiones desconocidas y quitar zonas por la presencia colonial', () => {
    const codes = (p: NarrativeAreasPackage) => validateNarrativeAreas(p, data.narrative).map((i) => i.code);
    let p = clone(areas);
    (p as any).publicable = true;
    expect(codes(p)).toContain('area-published');
    p = clone(areas);
    p.review.historical = 'approved';
    expect(codes(p)).toContain('area-approved');
    p = clone(areas);
    p.groups[0]!.lobes[0]!.rx = 0.1;
    expect(codes(p)).toContain('area-precision');
    p = clone(areas);
    (p.groups[0] as any).polygon = [[0, 0]];
    expect(codes(p)).toContain('area-geometry');
    p = clone(areas);
    p.groups[0]!.region = 'atlantida';
    expect(codes(p)).toContain('area-region');
    p = clone(areas);
    p.regimes.s01!.states.noa = 'brillante' as never;
    expect(codes(p)).toContain('area-state');
    p = clone(areas);
    (p as any).kind = 'political_polygons';
    expect(codes(p)).toContain('area-kind');
    p = clone(areas);
    (p as any).publicacion = 'incluida';
    expect(codes(p)).toContain('area-prototype');
    // la aparición de jurisdicciones coloniales NO es prueba de desaparición: ninguna escena atenúa ni oculta una zona
    for (const st of ['hidden', 'dim'] as const) {
      p = clone(areas);
      p.regimes.s01!.states.noa = st;
      expect(codes(p), st).toContain('area-disappearance');
    }
  });

  it('ninguna escena retira ni atenúa una zona por la presencia colonial; solo s01 tiene régimen y el régimen documentado lo activa automáticamente (6Q-D)', () => {
    for (const [id, r] of Object.entries(areas.regimes)) {
      expect(Object.values(r.states).every((v) => v === 'full'), id).toBe(true);
      expect(r.defaultOn, id).toBe(true);
      expect(r.note, id).toMatch(/automáticamente.*sin interruptor.*no se reactiva sobre escenas posteriores/);
      expect(r.note).toMatch(/no se retira ni se atenúa por la aparición de ciudades o jurisdicciones coloniales/);
    }
    expect(Object.keys(areas.regimes)).toEqual(['s01']);
    expect(areasView(scene('s01'), areas).available).toBe(true);
    for (const s of scenes.filter((x) => x.id !== 's01')) expect(areasView(s, areas).available, s.id).toBe(false);
  });

  it('6Q-D: en s01 las manchas aparecen solas (sin interruptor), son elipses suaves, sin nombres ni rótulos de región y rotuladas como esquema provisional', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    expect(screen.queryByRole('switch', { name: /prototipo|manchas/i })).toBeNull();
    const ls = lobes(container);
    expect(ls.length).toBe(areas.groups.reduce((n, g) => n + g.lobes.length, 0));
    for (const l of ls) {
      expect(l.tagName.toLowerCase()).toBe('ellipse');
      expect(l.getAttribute('fill')).toMatch(/^url\(#sx-blob-\d\)$/);
      expect(l.getAttribute('data-state')).toBe('full');
      expect(l.hasAttribute('data-region')).toBe(false); // ninguna mancha se asocia a una región o pueblo
      expect((l as SVGElement).style.opacity).toBe('1'); // la intensidad no codifica ningún dato: es uniforme
    }
    expect(screen.getByTestId('story-indigenous').querySelector('path, polygon, polyline')).toBeNull();
    expect(screen.getByTestId('story-indigenous')).toHaveAttribute('mask', 'url(#sx-areas-mask)'); // recurso de composición, documentado en el código
    expect(container.querySelector('#sx-areas-mask')).not.toBeNull();
    expect(screen.getByTestId('legend-areas')).toHaveTextContent(/prototipo interno de diseño.*sin respaldo documental.*no son evidencia/i);
    expect(screen.queryByTestId('story-indigenous-labels')).toBeNull(); // sin nombres de región sobre las manchas
    expect(container.querySelector('[data-testid^="area-label-"]')).toBeNull();
    // la insignia accesible ofrece la explicación general (sin nombres ni ubicaciones)
    const badge = screen.getByTestId('provisional-badge');
    expect(badge).toHaveAttribute('aria-expanded', 'false');
    await user.click(badge);
    expect(badge).toHaveAttribute('aria-expanded', 'true');
    const card = screen.getByTestId('provisional-card');
    expect(card).toHaveTextContent(/esquema visual provisional.*sin validación territorial/is);
    expect(card).toHaveTextContent(/no indican qué pueblo vivió en cada lugar/i);
    expect(card).toHaveTextContent(/no mide población ni influencia/);
    expect(card.textContent).not.toMatch(/diaguita|calchaqu|guaran|tehuelche|mapuche|wich|qom|mocov|huarpe|selk|yag[aá]n|querand|charr[uú]a/i);
    // pasar el cursor por una mancha muestra la misma explicación general
    fireEvent.pointerEnter(lobes(container)[0]!, { pointerType: 'mouse', clientX: 10, clientY: 10 });
    expect(await screen.findByTestId('areas-tip')).toHaveTextContent(/esquema visual provisional/i);
  });

  it('desde s02 el prototipo no se ofrece ni se dibuja: las ciudades fundadas no ocultan ninguna zona ni «reemplazan» a nadie', async () => {
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    expect(lobes(container).length).toBe(0);
    expect(screen.queryByTestId('legend-areas')).toBeNull();
    // E18 (cambio intencional): las ciudades de la escena son las de sus acontecimientos (Mendoza y San Juan); las anteriores siguen por su vigencia
    // en la capa histórica (Santiago del Estero) y Sancti Spíritu (abandonado en 1529) ya no se arrastra.
    // E19 (cambio intencional): la escena consulta su fecha de estado (2-III-1561): Mendoza; San Juan (1562) todavía no se muestra como ocurrida.
    expect(container.querySelectorAll('.sx-city').length).toBe(1);
    // E19 tanda 2: el encuadre de s04 (Cuyo, sin Gaboto) deja a Santiago fuera del recuadro; Mendoza sigue en la capa histórica.
    await waitFor(() => expect(container.querySelector('[data-asentamiento="mendoza"]')).not.toBeNull());
    expect(container.querySelector('[data-asentamiento="sancti-spiritu"], [data-testid="settlement-gaboto"]')).toBeNull();
  });

  it('6Q-D: las manchas se retiran al salir de s01, no se reactivan sobre escenas posteriores y vuelven solas al regresar a s01', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(lobes(container).every((l) => l.getAttribute('data-state') === 'full')).toBe(true);
    await user.click(screen.getByTestId('nav-next'));
    expect(lobes(container).length).toBe(0);
    expect(screen.queryByTestId('provisional-badge')).toBeNull();
    expect(screen.queryByTestId('legend-areas')).toBeNull();
    // La ausencia en el mapa se declara como ausencia de datos, no de pueblos
    expect(screen.getByTestId('legend-indigenous')).toHaveTextContent(/presencia indígena.*sin áreas validadas.*no significa que no existiera ni que desapareciera/is);
    for (const id of ['s03', 's05', 's10']) {
      await user.click(screen.getByTestId('rail-' + id));
      expect(lobes(container).length, id).toBe(0);
    }
    await user.click(screen.getByTestId('wordmark'));
    await user.click(screen.getByTestId('rail-s01'));
    expect(lobes(container).every((l) => l.getAttribute('data-state') === 'full')).toBe(true);
    expect(lobes(container).length).toBeGreaterThan(0);
  });
});

/* ───────────────────────── Interruptor «Mostrar límites actuales» ───────────────────────── */

describe('«Mostrar límites actuales»: capa de referencia independiente de las capas históricas', () => {
  it('es un interruptor accesible: rol switch, nombre, estado, teclado (Espacio y Enter) y objetivo táctil de 44 px en el CSS', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s02');
    await waitReady(container);
    const sw = screen.getByRole('switch', { name: /mostrar límites actuales/i });
    expect(sw).toBe(screen.getByTestId('toggle-limites'));
    expect(sw).toHaveAttribute('aria-checked', 'false');
    sw.focus();
    await user.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Enter}');
    expect(sw).toHaveAttribute('aria-checked', 'false');
    // está entre los controles del mapa
    expect(within(screen.getByTestId('story-controls')).getByTestId('toggle-limites')).toBe(sw);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx-ctl \{\s*min-width: 44px; min-height: 44px;/);
    expect(css).toMatch(/\.sx-ctl--toggle\[aria-checked="true"\]/);
    expect(css).toMatch(/\.sx-tog, \.sx-map__controls \.sx-switch \{[^}]*min-height: 40px/);
  });

  it('muestra solo líneas finas y tenues rotuladas «divisiones actuales», nunca las de la época', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s03');
    await waitReady(container);
    await user.click(screen.getByTestId('toggle-limites'));
    const line = await screen.findByTestId('story-provinces');
    expect(line).toHaveAttribute('data-tone', 'faint');
    expect(screen.getByTestId('legend-provinces')).toHaveTextContent(/divisiones actuales.*nunca las de la época/i);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx-prov\[data-tone="faint"\] \{[^}]*stroke-width: 0\.8/);
  });

  it('es INDEPENDIENTE de las capas históricas: encender o apagar los límites actuales no toca las manchas ni las ciudades', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    const snapshot = () => ({
      lobes: lobes(container).map((l) => `${l.getAttribute('data-state')}:${(l as SVGElement).style.opacity}`).join('|'),
      legendHist: screen.getByTestId('legend-historical').textContent,
      areasLegend: screen.getByTestId('legend-areas').textContent,
    });
    const base = snapshot();
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('story-provinces')).toBeInTheDocument();
    expect(snapshot()).toEqual(base); // lo histórico no cambió
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    expect(snapshot()).toEqual(base); // y al apagarlo se conserva TODO lo histórico
  });

  it('las ciudades no dependen de los límites actuales: se ven con y sin ellos', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    // E18: también las ciudades persistentes de la capa histórica (.sx-hcity) son independientes del interruptor.
    await waitFor(() => expect(container.querySelector('.sx-hcity')).not.toBeNull());
    const cities = () => [...container.querySelectorAll('.sx-city, .sx-hcity')].map((c) => c.getAttribute('data-testid')).join('|');
    const base = cities();
    expect(container.querySelectorAll('.sx-city').length).toBe(1); // E19: Mendoza (acontecimiento ya ocurrido en la fecha de la escena)
    await user.click(screen.getByTestId('toggle-limites'));
    expect(cities()).toBe(base);
    await user.click(screen.getByTestId('toggle-limites'));
    expect(cities()).toBe(base);
  });

  it('la elección de la persona sobre los límites actuales se conserva al pasar de escena en escena, también hacia atrás', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    await user.click(screen.getByTestId('toggle-limites')); // encender límites
    for (const id of ['qc-solis', 's02', 'qc-barco-ii', 's04']) {
      await user.click(screen.getByTestId('rail-'+id));
      expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', id);
      expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByTestId('story-provinces')).toBeInTheDocument();
    }
    await user.click(screen.getByTestId('nav-prev'));
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'true');
  });

  it('en el CSS y los datos no hay una referencia compartida: los límites actuales no se usan como sustituto de jurisdicciones de época', async () => {
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    // lo único con rol de capa es la referencia actual
    expect(container.querySelectorAll('[data-layer-role]')).toHaveLength(1);
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-layer-role', 'contemporary_reference');
    expect(screen.getByTestId('legend-historical')).toHaveTextContent(/jurisdicciones de época.*sin geometría verificada.*no se dibujan/i);
    expect(data.layers.some((l) => /1884|gobernaci|virreinato/i.test(l.id + l.title))).toBe(false);
  });

  it('si falla la referencia provincial, el interruptor queda deshabilitado y las capas históricas siguen', async () => {
    const f = controlledFetch();
    f.fail('geo/referencia/limites-provinciales-actuales.json');
    const { container } = renderApp('#h=s04', f.fn);
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toBeDisabled();
    expect(container.querySelectorAll('.sx-city').length).toBe(1); // E19: ver arriba
    // E19 tanda 2: el encuadre de s04 (Cuyo, sin Gaboto) deja a Santiago fuera del recuadro; Mendoza sigue en la capa histórica.
    await waitFor(() => expect(container.querySelector('[data-asentamiento="mendoza"]')).not.toBeNull());
  });
});

/* ───────────────────────── Contorno tenue, ciudades y escenas tempranas ───────────────────────── */

describe('historia temprana: más visual, menos referencia actual', () => {
  it('el tono narrativo no enciende la referencia actual: solo el usuario o la capa temática la resaltan', async () => {
    const { container, unmount } = renderApp('#h=s06');
    await waitReady(container);
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-tone', 'faint');
    expect(container.querySelector('[data-ref="halo"]')).toBeNull();
    unmount();
    const r2 = renderApp('#h=s16');
    await waitReady(r2.container);
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-tone', 'normal');
    const css = readFileSync(resolve(ROOT, 'src/styles/mapBase.css'), 'utf8');
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-emphasis', 'none');
    expect(r2.container.querySelector('[data-ref="hatch"]')).toBeNull();
    expect(css).toMatch(/\.sx-ref__land \{ fill: none;[^}]*stroke: none/);
  });

  it('las ciudades de las fundaciones se acumulan (avance de la organización) y salen solo de destinos 6I de acontecimientos', () => {
    const names = (id: string) => settlementsFor(scenes, scene(id).index).map((c) => c.pointId);
    expect(names('s02')).toEqual(['gaboto']);
    expect(names('s03')).toEqual(['gaboto']);
    expect(names('s04')).toEqual(expect.arrayContaining(['gaboto', 'mendoza', 'san-juan']));
    expect(names('s04').length).toBeGreaterThan(names('s03').length);
    expect(names('s01')).toEqual([]);
    for (const s of scenes) for (const c of settlementsFor(scenes, s.index)) {
      const p = geo.points[c.pointId]!;
      expect([c.lon, c.lat]).toEqual([p.lon, p.lat]);
      expect(p.clase).not.toBe('region_aproximada');
    }
    // años solo de fundaciones (capítulo 2)
    expect(settlementsFor(scenes, scene('s04').index).find((c) => c.pointId === 'mendoza')!.year).toBe('1561');
  });

  it('las fundaciones con puntos de referencia se encuadran como conjunto sin dibujar un territorio: la vista de conjunto no lleva anillo', async () => {
    for (const id of ['s04']) {
      const f = scene(id).frame as any;
      expect(f.kind).toBe('point');
      expect(f.sub).toBe('vista de conjunto');
      expect(f.ring).toBe(false);
      expect(f.pointId).toBe(`conjunto:${id}`);
    }
    expect(scene('s02').frame).toMatchObject({ kind: 'point', pointId: 'gaboto' }); // una sola ciudad: se conserva el destino de 6I
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    expect(screen.queryByTestId('story-ring')).toBeNull();
    expect(screen.getByTestId('legend-cities')).toHaveTextContent(/ubicación actual, no el sitio histórico/i);
  });

  it('la leyenda declara las categorías distintas y que no se dibujan jurisdicciones sin geometría verificada; el prototipo se rotula aparte', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s04');
    await waitReady(container);
    const legend = screen.getByTestId('map-reference-note');
    expect(legend).toHaveTextContent(/contorno actual \(referencia aproximada, base 2010\)/i);
    expect(legend).toHaveTextContent(/ciudades \(ubicación actual/i);
    expect(legend).toHaveTextContent(/jurisdicciones de época:.*sin geometría verificada; no se dibujan/i);
    expect(legend).toHaveTextContent(/presencia indígena:.*sin áreas validadas/i); // 6Q-D: lo que no se dibuja se declara; no implica ausencia
    expect(screen.getByTestId('legend-toggle')).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByTestId('attr-more'));
    const notes = await screen.findByTestId('map-notes');
    for (const t of [/Referencia actual\./, /Jurisdicción colonial o división de época\./, /Ciudades\./, /Prototipo interno de diseño \(manchas\)\./]) expect(notes).toHaveTextContent(t);
    expect(notes).toHaveTextContent(/sin respaldo documental.*no son evidencia ni representan a ningún pueblo en ninguna fecha.*no se retiran por la presencia colonial/is);
    expect(screen.queryByTestId('notes-areas')).toBeNull(); // el aviso de escena solo existe donde el prototipo se ofrece (s01)
  });

  it('red: el prototipo y las correcciones se cargan como paquetes de la vista de revisión; nada de research/', async () => {
    const f = controlledFetch();
    const { container } = renderApp('#h=s01', f.fn);
    await waitReady(container);
    expect(f.calls).toContain('narrative/areas-originarias.json');
    expect(f.calls).toContain('narrative/correcciones.json');
    expect(f.calls.some((c) => /research|territorios-1884|georef|\.(png|jpe?g|svg|webp)/i.test(c))).toBe(false);
  });
});

/* ───────────────────────── Correcciones 6L ───────────────────────── */

describe('correcciones de 6L integradas en textos y chips (nada aprobado)', () => {
  it('coincide con 6L: 25 escenas con propuesta completa, 4 pendientes (s01, s05, s15, s18) y s13 excluida', () => {
    expect(execFileSync('node', ['scripts/build-corrections.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' })).toMatch(/25 escenas completas, 4 pendientes, 1 excluida, 16 chips/);
    expect(cor.publicable).toBe(false);
    expect(cor.publicationApproved).toBe(false);
    const g = (x: string) => Object.entries(cor.scenes).filter(([, s]) => s.grupo === x).map(([id]) => id);
    expect(g('A')).toHaveLength(25);
    expect(g('B').sort()).toEqual(['s01', 's05', 's15', 's18']);
    expect(g('C')).toEqual(['s13']);
    expect(validateNarrativeCorrections(cor, data.narrative, evp)).toEqual([]);
  });

  it('el validador rechaza publicar, dar texto a la excluida, perder pendientes y corregir chips inexistentes', () => {
    const codes = (p: NarrativeCorrectionsPackage) => validateNarrativeCorrections(p, data.narrative, evp).map((i) => i.code);
    let p = clone(cor);
    (p as any).publicationApproved = true;
    expect(codes(p)).toContain('cor-published');
    p = clone(cor);
    p.scenes.s13!.propuesto = clone(p.scenes.s02!.propuesto);
    expect(codes(p)).toContain('cor-excluded');
    p = clone(cor);
    p.scenes.s05!.grupo = 'A';
    expect(codes(p)).toEqual(expect.arrayContaining(['cor-pending']));
    p = clone(cor);
    p.chips['6C:no-existe'] = { grupo: 'A', status: 'propuesta_completa', excluded: false };
    expect(codes(p)).toContain('cor-chip');
    p = clone(cor);
    p.chips['6D:h32-conquista']!.excluded = false;
    expect(codes(p)).toContain('cor-chip-excluded');
  });

  it('el texto visible de las escenas A es el propuesto por 6L; las B muestran borrador y lo dicen; s13 no muestra desarrollo', () => {
    for (const [id, c] of Object.entries(cor.scenes)) {
      const s = scene(id);
      if (c.grupo === 'C') {
        expect(s.excluded).toBe(true);
        expect(s.synthesis).toBe(''); // E17: la escena excluida no tiene narración; su aviso es una insignia de revisión (badge / hud-pending)
        expect(s.expand).toBe('');
        expect(s.events).toEqual([]);
        expect(s.symbols).toBe(false);
        expect(s.readings).toEqual([]);
      } else {
        expect(s.title).toBe(c.propuesto!.title);
        expect(s.synthesis).toBe(c.propuesto!.lead);
        expect(s.expand).toBe(c.propuesto!.expand);
        expect(s.dateLine).toBe(c.propuesto!.date.display);
      }
      expect(s.correction!.grupo).toBe(c.grupo);
      expect(s.review.publication).toBe('not_approved');
    }
    expect(scene('s04').dateLine).toBe('1561–1562'); // 6Q-C separa las fundaciones posteriores para no adelantarlas a Cuyo.
    expect(scene('s04').display).toBe('1561–1562');
    expect(scene('s05').badge).toMatch(/borrador pendiente · no aprobada/i);
    expect(scene('s13').badge).toMatch(/excluida de la propuesta · no aprobada/i);
    expect(scene('s02').badge).toMatch(/propuesta en revisión · no aprobada/i);
  });

  it('las 16 intervenciones sobre chips: fecha/síntesis propuestas aplicadas; los de grupo C quedan fuera; los retenidos no se promueven', () => {
    expect(Object.keys(cor.chips)).toHaveLength(16);
    const chips = scenes.flatMap((s) => s.events);
    const find = (k: string) => chips.find((e) => e.key === k);
    // aplicadas
    expect(find('6C:sancti-spiritu-1527')).toMatchObject({ date: '1527', year: '1527' });
    expect(find('6C:sancti-spiritu-1527')!.synthesis).toMatch(/Puerto Gaboto/);
    expect(find('6E:d1973')!.synthesis).toMatch(/Resolución 3160/);
    expect(find('6E:g0504')!.synthesis).toMatch(/no equivale a la de su hundimiento/);
    expect(find('5D:ley-1532-1884')!.date).toMatch(/sanción 1 de octubre y promulgación 16 de octubre/);
    expect(find('6F:tierra-del-fuego-territorio-1957')!.date).toMatch(/dictado 28 de febrero, vigencia 1 de marzo, publicación 19 de marzo/);
    // grupo C: fuera
    for (const k of ['6D:h32-conquista', '6E:p1983', 'ret:ley-947-1878']) expect(find(k), k).toBeUndefined();
    // retenidos que siguen: nombrados, sin resumen ni ficha (no se promueven)
    for (const k of ['ret:ley-14037-1951', 'ret:ley-23775-1990']) {
      const e = find(k)!;
      expect(e.retained).toBe(true);
      expect(e.synthesis).toBe('');
      expect(e.hasFicha).toBe(false);
    }
    // grupo B con texto: llevan su corrección, marcada pendiente
    expect(find('6E:h1831')!.correction).toMatchObject({ grupo: 'B', status: 'pendiente' });
    // ninguna corrección promueve un estado
    for (const e of chips) expect(['ficha_5d', 'corroborado', 'condicionado', 'documentado_con_reservas', 'candidato', 'retenido']).toContain(e.state);
  });

  it('en la escena una pendiente se ve claramente pendiente (aviso y «Qué falta») y s13 está excluida, sin romper la navegación', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s05');
    await waitReady(container);
    expect(screen.getByTestId('hud-pending')).toHaveAttribute('data-grupo', 'B');
    expect(screen.getByTestId('hud-pending')).toHaveTextContent(/pendiente.*falta revisión especializada/i);
    expect(screen.getByTestId('hud-badge')).toHaveTextContent(/borrador pendiente/i);
    expect(screen.getByTestId('rail-s05')).toHaveAttribute('data-pending', 'B');
    await user.click(screen.getByTestId('open-pending'));
    expect(await screen.findByTestId('scene-correction')).toHaveTextContent(/pendiente.*borrador.*no una versión completa/i);
    await user.click(screen.getByTestId('close-context'));
    // s13
    await user.click(screen.getByTestId('rail-s13'));
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's13');
    expect(screen.getByTestId('hud-pending')).toHaveAttribute('data-grupo', 'C');
    expect(screen.queryByTestId('hud-synthesis')).toBeNull(); // E17: ningún párrafo narrativo para la escena excluida
    expect(screen.getByTestId('hud-pending')).toHaveTextContent(/excluida.*no se muestra su desarrollo/i);
    expect(screen.getByTestId('hud-pending')).not.toHaveTextContent(/bloqueo|6L|fase/i);
    expect(screen.queryByTestId('hud-events')).toBeNull();
    expect(screen.getByTestId('rail-s13')).toHaveAttribute('data-pending', 'C');
    await user.click(screen.getByTestId('nav-next'));
    expect(screen.getByTestId('census-hud')).toHaveTextContent('1869');
    await user.click(screen.getByTestId('nav-prev'));
    await user.click(screen.getByTestId('open-context'));
    const tab = await screen.findByTestId('scene-tab');
    expect(within(tab).getByTestId('scene-correction')).toHaveTextContent(/excluida/i);
    expect(within(tab).queryByTestId('scene-expand')).toBeNull();
  });

  it('la ficha de un chip corregido muestra la propuesta de 6L como no aprobada y conserva el texto anterior', async () => {
    const user = userEvent.setup();
    renderApp('#h=s02');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('chip-6C:sancti-spiritu-1527'));
    await user.click(screen.getByTestId('focus-ficha'));
    const note = await screen.findByTestId('record-correction');
    expect(note).toHaveTextContent(/corrección propuesta por 6L \(en revisión, no aprobada\)/i);
    expect(note).toHaveTextContent(/Fecha propuesta: 1527/);
    expect(screen.getByTestId('record-summary')).toHaveTextContent(/Puerto Gaboto/);
    expect(screen.getByTestId('record-previous')).toBeInTheDocument();
  });
});

/* ───────────────────────── Guiado vs libre, censos, accesos ───────────────────────── */

describe('guiado como modo principal; libre retira el texto; la historia pesa más que los censos', () => {
  it('en libre se retira el HUD censal y se conserva el mapa, sin desconectar la cronología', async () => {
    const user=userEvent.setup(); renderApp('#p=corte-1895'); await screen.findByTestId('census-hud');
    const svg=screen.getByTestId('story-svg'); await user.click(screen.getByTestId('guided-toggle'));
    expect(screen.getByTestId('story')).toHaveAttribute('data-exploring','true');
    expect(screen.getByTestId('guided-toggle')).toHaveTextContent(/Volver al recorrido guiado/);
    expect(screen.getByTestId('story-svg')).toBe(svg);
  });

  it('jerarquía gráfica censal: provincias gruesas y oscuras; unidades finas y grises claras; la entrada a los censos es un acceso secundario', () => {
    const css = readFileSync(resolve(ROOT, 'src/styles/stage.css'), 'utf8');
    const rule = (sel: string) => css.match(new RegExp(`${sel.replace(/[.[\]()]/g, '\\$&')}\\s*\\{([^}]*)\\}`))![1]!;
    const w = (b: string) => Number(/stroke-width:\s*([\d.]+)/.exec(b)![1]);
    expect(w(rule('.shape--prov')) / w(rule('.shape--census'))).toBeGreaterThanOrEqual(7);
    const story = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(story).toMatch(/\.sx-top__census \{[^}]*font-size: 0\.74rem/);
  });

  it('la capa «Campeones del mundo» sigue apagada por defecto y no cambia la historia territorial', async () => {
    const { container } = renderApp('#h=s02');
    await waitReady(container);
    expect(screen.getByTestId('champions-toggle')).not.toBeChecked();
    expect(screen.queryByTestId('champions')).toBeNull();
    expect(evp.cultural.defaultEnabled).toBe(false);
  });
});

/* ───────────────────────── Malvinas, móvil y accesibilidad ───────────────────────── */

describe('Malvinas conserva su bloque prudente; móvil y accesibilidad', () => {
  it('Malvinas: aviso de guerra, reservas y vista regional intactos; sus lugares actuales se rotulan como referencia', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=malvinas-06');
    await waitReady(container);
    expect(screen.getByTestId('hud-gate')).toHaveTextContent(/entra en el tiempo de una guerra/i);
    expect(scene('malvinas-10').place.note).toMatch(/Georgia del Sur y Sandwich del Sur.*fuera del encuadre/);
    expect(scene('malvinas-10').place.note).toMatch(/sin límites ni soberanía codificados|Sin límites ni soberanía codificados/i);
    await user.click(screen.getByTestId('gate-skip'));
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-09');
    // ninguna manchas indígena ni jurisdicción en Malvinas
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    // E4: malvinas-09 (1990–1991) tiene un marco aplicable según el resolutor temporal. Se dibuja SOLO como reconstrucción censal retrospectiva (no frontera de época ni control), con su fecha y su fuente en la leyenda.
    expect(screen.queryByTestId('legend-historical')).toBeNull();
    expect(screen.getByTestId('legend-estado')).toHaveTextContent(/Estado territorial/);
    expect(screen.getByTestId('legend-attribution')).toHaveTextContent(/reconstrucción, no fronteras exactas de la época/);
    // …y se identifica como REFERENCIA condicionada del censo de 1960 con la fecha consultada (19-10-1989), no como frontera exacta ni observación
    const estadoRow = screen.getByTestId('legend-estado');
    expect(estadoRow).toHaveAttribute('data-naturaleza', 'referencia_censal_condicionada');
    expect(estadoRow).toHaveTextContent(/19 de octubre de 1989/);
    expect(estadoRow).toHaveTextContent(/censo de 1960/);
    expect(estadoRow).toHaveTextContent(/no es una geometría exacta de esa fecha/);
    const capa = await screen.findByTestId('attribution-layer');
    expect(capa).toHaveAttribute('data-uso', 'referencia_condicionada');
    expect(capa).toHaveAttribute('data-corte', '1960');
    for (const s of scenes.filter((x) => x.chapterId === 'cap-7')) expect(s.review.publication).toBe('not_approved');
  });

  it('móvil: los interruptores caben en la fila de controles con etiqueta corta y nombre accesible completo; la cámara compone bajo ellos', () => {
    const story = readFileSync(resolve(ROOT, 'src/story/StoryMap.tsx'), 'utf8');
    expect(story).toMatch(/aria-label="Mostrar límites actuales"/);
    expect(story).toMatch(/<span className="sx-short" aria-hidden="true">Límites<\/span>/);
    const css = readFileSync(resolve(ROOT, 'src/styles/story.css'), 'utf8');
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-map__controls \{[^}]*flex-direction: row; flex-wrap: nowrap;/);
    expect(readFileSync(resolve(ROOT, 'src/story/Story.tsx'), 'utf8')).toMatch(/story-controls/); // insets de móvil bajo la fila de controles
  });

  it('móvil: las capas y el interruptor funcionan en la versión angosta', async () => {
    mockMedia({ wide: false });
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toBeInTheDocument();
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull(); // 6Q-D: las manchas de s01 no se encienden a mano
    expect(lobes(container).length).toBeGreaterThan(0);
    await user.click(screen.getByTestId('toggle-limites'));
    expect(await screen.findByTestId('story-provinces')).toBeInTheDocument();
  });

  it('axe: sin violaciones con manchas, ciudades, límites actuales y la escena pendiente (ancha y angosta)', async () => {
    const user = userEvent.setup();
    for (const wide of [true, false]) {
      mockMedia({ wide });
      for (const hash of ['#h=s01', '#h=s04', '#h=s05']) {
        const { container, unmount } = renderApp(hash);
        await waitReady(container);
        await user.click(screen.getByTestId('toggle-limites'));
        const res = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
        expect(res.violations.map((v) => `${wide}:${hash}:${v.id}`), JSON.stringify(res.violations.map((v) => v.nodes[0]?.html.slice(0, 120)))).toEqual([]);
        unmount();
      }
    }
  }, 60000);
});

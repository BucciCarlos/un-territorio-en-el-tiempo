/**
 * Fase 6H — integración de 6G (7 capítulos, 20 escenas, 10 pasos de Malvinas) en la experiencia inmersiva, límites provinciales
 * actuales de referencia (historia y censos) y modo guiado como principal.
 * Datos REALES: paquete editorial 5D, estructura narrativa 6G publicada en public/data/narrative y base censal.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { bigDisplay, buildScenes, radiusFor, resolveSceneId, shortYear } from '../src/story/scenes';
import { provincialLines } from '../src/map/provinces';
import { validateNarrative, validateNarrativeGeo } from '../src/domain/validateNarrative';
import type { NarrativePackage } from '../src/domain/narrative';
import { controlledFetch, diskFetch, loadRealData, readCensusGeo, readJSON } from './helpers';

const BASE = 'http://test.local/data/';
const ROOT = resolve(__dirname, '..');
const data = loadRealData();
const ed = data.editorial!;
const narrative = data.narrative!;
const geo = data.narrativeGeo!;
const evPkg = data.narrativeEvents!;
const scenes = buildScenes(ed, narrative, geo, evPkg, data.narrativeCorrections);

function mockMedia({ wide = true, reduced = false } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? reduced : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => {
  window.history.replaceState(null, '', '#');
  mockMedia({ reduced: true });
});
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15)); // d3-drag limpia su manejador con setTimeout(0)
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});

const renderApp = (hash = '', fetchImpl: any = diskFetch()) => {
  window.history.replaceState(null, '', hash || '#');
  return render(<App dataBase={BASE} fetchImpl={fetchImpl} />);
};
type User = ReturnType<typeof userEvent.setup>;
const hud = () => screen.getByTestId('hud');
const map = () => screen.getByTestId('story-map');
const zoomOf = () => Number(map().dataset.zoom);
const sceneId = () => hud().getAttribute('data-scene-id');
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(map().dataset.camera).toBe('framed'), { timeout: 8000 });
};
const next = (u: User) => u.click(screen.getByTestId('nav-next'));

/* ───────────────────────── Paquete narrativo 6G ───────────────────────── */

describe('estructura narrativa 6G integrada (propuesta en revisión)', () => {
  it('7 capítulos, 44 escenas maestras y 10 pasos de Malvinas, en el orden de lectura de 6G', () => {
    expect(narrative.counts).toMatchObject({ chapters: 7, masterScenes: 44, nestedScenes: 10 });
    expect(scenes).toHaveLength(54);
    expect(scenes.filter((s) => s.kind === 'master')).toHaveLength(44);
    expect(scenes.filter((s) => s.kind === 'nested')).toHaveLength(10);
    expect(scenes[0]!.id).toBe('s01');
    const ids = scenes.map((s) => s.id);
    expect(ids.indexOf('malvinas-01')).toBe(ids.indexOf('s18') - 1); // el primer paso abre el capítulo 7
    expect(ids.slice(-6)).toEqual(['malvinas-05', 'malvinas-06', 'malvinas-07', 'malvinas-08', 'malvinas-09', 'malvinas-10']);
    expect([...new Set(scenes.map((s) => s.chapterOrder))]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(narrative.chapters.map((c) => c.title)).toContain('Malvinas: historia, territorio y soberanía');
    scenes.forEach((s, i) => expect(s.index).toBe(i));
  });

  it('nada está aprobado: todo gate sigue pendiente, la publicación «no aprobada» y cada escena se rotula como propuesta en revisión', () => {
    expect(narrative.publicationApproved).toBe(false);
    expect(narrative.publicationEligible).toBe(false);
    expect(narrative.status).toBe('propuesta_en_revision_humana');
    for (const s of scenes) {
      expect(s.review.publication).toBe('not_approved');
      expect(Object.entries(s.review).filter(([k, v]) => k !== 'publication' && v === 'approved')).toEqual([]);
      expect(s.badge).toMatch(/(propuesta en revisión|borrador pendiente|excluida de la propuesta) · no aprobada/i);
    }
    expect(narrative.optionalLayers.every((l) => l.defaultEnabled === false && l.integrated === false && l.publicationEligible === false)).toBe(true);
  });

  it('el validador rechaza aprobar, publicar, perder el conteo o traer coordenadas', () => {
    const clone = (): NarrativePackage => structuredClone(narrative);
    expect(validateNarrative(clone(), ed)).toEqual([]);
    const codes = (n: NarrativePackage) => validateNarrative(n, ed).map((i) => i.code);
    let n = clone();
    (n as any).publicationApproved = true;
    expect(codes(n)).toContain('nar-published');
    n = clone();
    n.scenes[3]!.review.editorial = 'approved';
    expect(codes(n)).toContain('nar-approved');
    n = clone();
    n.scenes[3]!.review.publication = 'approved';
    expect(codes(n)).toContain('nar-publication');
    n = clone();
    n.scenes[0]!.hechos[0]!.editorialId = 'no-existe';
    expect(codes(n)).toContain('nar-hecho');
    n = clone();
    n.sequence = n.sequence.slice(1);
    expect(codes(n)).toContain('nar-sequence');
    n = clone();
    (n.scenes[1] as any).coordinates = [1, 2];
    expect(codes(n)).toContain('nar-geometry');
    n = clone();
    n.scenes.find((s) => s.kind === 'nested')!.parentSceneId = 'inexistente';
    expect(codes(n)).toContain('nar-nested');
  });

  it('el paquete publicado coincide con lo que generaría 6G, y los límites provinciales con la base de 2010', () => {
    expect(execFileSync('node', ['scripts/build-narrative.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' })).toMatch(/coincide con 6G y 6I/);
    expect(execFileSync('node', ['scripts/build-provincial-reference.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' })).toMatch(/coinciden con la base 2010/);
  });

  it('un acontecimiento que 5D retiene como condicionado se nombra pero no se presenta como hecho ni tiene ficha', () => {
    const retained = scenes.flatMap((s) => s.events.filter((e) => e.retained).map((e) => [s.id, e.id]));
    // la Ley 947 (escena 13, excluida por 6L) ya no se muestra como chip; 6L: «no promover retenidos»
    expect(retained).toEqual([['s16', 'ley-14037-1951'], ['s17', 'ley-23775-1990']]);
    for (const s of scenes) for (const e of s.events) if (e.retained) { expect(e.editorialId).toBeUndefined(); expect(e.synthesis).toBe(''); expect(e.frame).toBeNull(); expect(e.hasFicha).toBe(false); }
    expect(scenes.flatMap((s) => s.events).filter((e) => e.editorialId).every((e) => ed.events.some((x) => x.id === e.editorialId))).toBe(true);
    // Salinas Grandes (1841) y el Gran Alzamiento Diaguita (1630), condicionados en 5D, no están en ninguna escena.
    // E18: se comprueba por id y por título de esos acontecimientos; el nombre histórico «Tucumán, Juríes y Diaguitas» (real provisión
    // de 1563, texto aprobado de qc-tucuman) es legítimo y no equivale a presentar el alzamiento como hecho.
    const refs = JSON.stringify(narrative.scenes.map((s: any) => s.hechos ?? []));
    expect(refs).not.toMatch(/salinas-grandes-1841|alzamiento-diaguita-1630/);
    expect(JSON.stringify(narrative)).not.toMatch(/Salinas Grandes|Gran Alzamiento Diaguita|alzamiento diaguita/i);
  });

  it('el texto de cada escena sale de 6G con las correcciones propuestas por 6L (A completa, B borrador, C sin texto); el destino de cámara sale de 6I según su clase', () => {
    const cor = data.narrativeCorrections!;
    for (const s of scenes) {
      const raw = narrative.scenes.find((r) => r.id === s.id)!;
      const c = cor.scenes[s.id];
      if (!c) { expect(s.title).toBe(raw.title); expect(s.synthesis).toBe(raw.lead); expect(s.review.publication).toBe('not_approved'); continue; }
      if (c.grupo === 'C') {
        expect(s.excluded).toBe(true);
        expect(s.title).toBe(raw.title);
        expect(s.comprehension).toBe('');
        expect(s.events).toEqual([]);
        continue;
      }
      expect(s.title).toBe(c.propuesto!.title);
      expect(s.synthesis).toBe(c.propuesto!.lead);
      expect(s.comprehension).toBe(c.propuesto!.comprehension);
    }
    const byClass = (c: string) => scenes.filter((s) => s.geo?.clase === c).map((s) => s.id);
    expect(byClass('emplazamiento_comprobado')).toEqual(['s08']);
    expect(byClass('referencia_contextual')).toHaveLength(17);
    expect(byClass('region_aproximada')).toHaveLength(8);
    expect(byClass('sin_respaldo')).toEqual(['s03', 's09', 'malvinas-05', 'malvinas-09']);
    for (const id of byClass('sin_respaldo')) {
      const s = scenes.find((x) => x.id === id)!;
      expect(s.frame.kind).toBe('overview'); // sin destino: vista general, sin inventar coordenadas
      expect(s.place.framed).toBe(false);
      expect(s.place.note).toMatch(/^Pausa documental/);
    }
    expect(scenes.find((s) => s.id === 's14')!.frame.kind).toBe('overview'); // la capa de 1884 no se activa ni se encuadra un destino
  });

  it('los destinos de cámara respetan la clase: referencia actual ≠ emplazamiento histórico; región ≠ territorio', () => {
    const note = (id: string) => scenes.find((s) => s.id === id)!.place.note;
    expect(note('s02')).toMatch(/^Referencia actual: Gaboto.*no es el emplazamiento histórico/);
    // s03 queda documental; Santa Fe la Vieja conserva su sitio patrimonial en la estación de 1573.
    expect(note('s03')).toMatch(/^Pausa documental/);
    const santaFe = scenes.find((s) => s.id === 'qc-cordoba')!.events.find((e) => e.key === '6C:santa-fe-1573')!;
    expect(santaFe.place.note).toMatch(/^Sitio histórico comprobado \(punto representativo de un edificio o parque actual\).*no señala el acto exacto/);
    expect((santaFe.frame as any).sub).toBe('sitio comprobado');
    expect(note('s13')).toMatch(/^Región aproximada: .*Sin límites, ocupación ni posiciones dibujadas/);
    const f = scenes.find((s) => s.id === 's02')!.frame as any;
    expect(f.kind).toBe('point');
    expect(f.ring).toBe(true);
    expect(f.sub).toBe('referencia actual');
    expect((scenes.find((s) => s.id === 's13')!.frame as any).ring).toBe(false); // una región no lleva anillo de lugar
    expect(scenes.find((s) => s.id === 's03')!.frame).toEqual({kind:'overview'});
    expect((scenes.find((s) => s.id === 'malvinas-10')!.frame as any).sub).toBe('vista regional'); // sin puntos sueltos en mar abierto
  });

  it('toda coordenada de cámara sale de un punto 6I (ninguna inventada) y el zoom de diseño se traduce a una ventana acotada', () => {
    for (const s of scenes) {
      const f = s.frame as any;
      if (f.kind === 'point' && String(f.pointId).startsWith('conjunto:')) {
        // vista de conjunto: el centro sale del rectángulo de puntos 6I (no se inventa nada)
        const lons = Object.values(geo.points).map((p) => p.lon);
        const lats = Object.values(geo.points).map((p) => p.lat);
        expect(f.center[0]).toBeGreaterThanOrEqual(Math.min(...lons));
        expect(f.center[0]).toBeLessThanOrEqual(Math.max(...lons));
        expect(f.center[1]).toBeGreaterThanOrEqual(Math.min(...lats));
        expect(f.center[1]).toBeLessThanOrEqual(Math.max(...lats));
        expect(f.ring).toBe(false);
      } else if (f.kind === 'point') {
        const p = geo.points[f.pointId]!;
        expect(f.center).toEqual([p.lon, p.lat]);
        expect(f.radiusDeg).toBeGreaterThanOrEqual(1.2);
        const context = narrative.scenes.find(x=>x.id===s.id)?.cameraContext;
        if (context) { expect(f.radiusDeg).toBe(27); expect(f.ring).toBe(false); expect(f.basis).toBe(context.note); }
        else { expect(f.radiusDeg).toBeLessThanOrEqual(14); expect(f.basis).toMatch(/Precisión:/); }
      }
      for (const e of s.events) if (e.frame) expect(geo.points[(e.frame as any).pointId]).toBeDefined();
    }
    expect(radiusFor(10, 'volar')).toBe(2.1); // ciudad actual: misma ventana que el encuadre del Pilar de 6A
    expect(radiusFor(14, 'volar')).toBe(1.5);
    expect(radiusFor(2.6, 'mantener')).toBe(8.08);
    expect(radiusFor(10, 'pausa_con_contexto')).toBe(3.36);
    expect(radiusFor(null, 'volar')).toBe(4.2);
    expect(radiusFor(100, 'volar')).toBe(1.2);
  });

  it('el validador de destinos 6I rechaza publicar, resolver decisiones, puntos inexistentes, destinos sin respaldo con coordenadas y rutas', () => {
    const clone = () => structuredClone(geo);
    expect(validateNarrativeGeo(clone(), narrative)).toEqual([]);
    const codes = (g: typeof geo) => validateNarrativeGeo(g, narrative).map((i) => i.code);
    let g = clone();
    (g as any).publicable = true;
    expect(codes(g)).toContain('geo-published');
    g = clone();
    g.decisiones[0]!.estado = 'aprobada';
    expect(codes(g)).toContain('geo-decision');
    g = clone();
    g.scenes.s02!.principal = 'no-existe';
    expect(codes(g)).toContain('geo-ref');
    g = clone();
    g.scenes.s09!.center = [-60, -30];
    expect(codes(g)).toContain('geo-nodest');
    g = clone();
    g.scenes.s08!.clase = 'emplazamiento_comprobado';
    g.scenes.s08!.principal = 'cordoba';
    expect(codes(g)).toContain('geo-class');
    g = clone();
    (g as any).rutas = [[1, 2]];
    expect(codes(g)).toContain('geo-geometry');
    g = clone();
    g.points.gaboto!.atribucion = '';
    expect(codes(g)).toContain('geo-attribution');
  });

  it('fecha grande, línea de tiempo y enlaces antiguos', () => {
    expect(bigDisplay('1820–1825')).toEqual({ display: '1820–1825', size: 'span' });
    expect(bigDisplay('2–22 de enero de 1833; secuencia documentada')).toEqual({ display: '1833', size: 'year' });
    expect(bigDisplay('1527; día tradicional por cotejar')).toEqual({ display: '1527', size: 'year' });
    expect(bigDisplay('Antes de la colonización; intervalo amplio sin fecha única')).toEqual({ display: 'Antes', size: 'span' });
    expect(shortYear('1561–1594; selección')).toBe('1561');
    expect(shortYear('Antes de la colonización')).toBe('Antes');
    expect(resolveSceneId(scenes, 's10')).toEqual({ index: scenes.findIndex((s) => s.id === 's10'), eventId: null });
    expect(resolveSceneId(scenes, 'pacto-pilar-1820')).toEqual({ index: scenes.findIndex((s) => s.id === 's10'), eventId: '5D:pacto-pilar-1820' });
    expect(scenes[resolveSceneId(scenes, 'gp-3')!.index]!.periodId).toBe('gp-3');
    expect(scenes[resolveSceneId(scenes, 'malvinas')!.index]!.id).toBe('malvinas-01');
    expect(resolveSceneId(scenes, 'no-existe')).toBeNull();
  });
});

/* ───────────────────────── Límites provinciales actuales de referencia ───────────────────────── */

describe('límites provinciales actuales de referencia (derivados, sin geometría nueva)', () => {
  const sq = (x: number, prov: string): any => ({ type: 'Feature', properties: { prov_cod: prov }, geometry: { type: 'Polygon', coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] } });

  it('solo hay línea entre unidades de provincias distintas', () => {
    const diff = provincialLines([sq(0, '06'), sq(1, '14')]);
    expect(diff).toHaveLength(1);
    expect(diff[0]!.every((p) => p[0] === 1)).toBe(true); // el lado x = 1
    expect(provincialLines([sq(0, '06'), sq(1, '06')])).toEqual([]);
  });

  it('el archivo publicado se declara contemporáneo y no histórico, y todo vértice sale de la base de 2010', () => {
    const ref = readJSON<any>('geo/referencia/limites-provinciales-actuales.json');
    expect(ref.role).toBe('contemporary_reference');
    expect(ref.warning).toMatch(/no son fronteras de la época/i);
    expect(ref.attribution).toMatch(/CC BY 2\.5 AR/);
    expect(ref.lines.length).toBeGreaterThan(15);
    expect(ref.labels.map((l: any) => l.name)).toEqual(expect.arrayContaining(['Buenos Aires', 'Córdoba', 'Chubut', 'Tierra del Fuego']));
    const keys = new Set<string>();
    const walk = (c: any): void => (typeof c[0] === 'number' ? void keys.add(`${(Math.round(c[0] * 1e4) / 1e4).toFixed(4)},${(Math.round(c[1] * 1e4) / 1e4).toFixed(4)}`) : c.forEach(walk));
    for (const f of readCensusGeo(2010).features) walk((f.geometry as any).coordinates);
    for (const l of ref.lines) for (const p of l) expect(keys.has(`${p[0].toFixed(4)},${p[1].toFixed(4)}`)).toBe(true);
  });

  it('en la historia los límites actuales están ocultos por defecto, se muestran con «Mostrar límites actuales» rotulados como divisiones de HOY y se apagan', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s10');
    await waitReady(container);
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    const toggle = screen.getByTestId('toggle-limites');
    expect(toggle).toHaveAttribute('role', 'switch');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await user.click(toggle);
    await waitFor(() => expect(screen.getByTestId('story-provinces')).toBeInTheDocument());
    expect(screen.getByTestId('story-provinces').getAttribute('d')!.length).toBeGreaterThan(500);
    expect(screen.getByTestId('legend-provinces')).toHaveTextContent(/divisiones actuales/i);
    expect(screen.getByTestId('legend-provinces')).toHaveTextContent(/nunca las de la época/i);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    expect(screen.queryByTestId('legend-provinces')).toBeNull();
  });

  it('también en el capítulo 6 la referencia actual requiere elección explícita', async () => {
    const user=userEvent.setup(); const {container}=renderApp('#h=s16'); await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked','false');
    await user.click(screen.getByTestId('toggle-limites'));
    // E19 (cambio intencional): s16 (28-II-1957) tiene ahora reconstrucción parcial aplicable; los límites actuales se AGREGAN como trazado secundario
    // y sus nombres solo aparecen si no repiten uno de la reconstrucción. La elección explícita sigue siendo necesaria.
    expect(await screen.findByTestId('story-provinces')).toHaveAttribute('class', expect.stringMatching(/sx-prov/));
  });

  it('en la apertura precolonial los límites actuales están ocultos; la elección de la persona se conserva entre escenas', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s01');
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('story-provinces')).toBeInTheDocument();
    await next(user); // la elección de la persona se conserva
    expect(screen.getByTestId('story-provinces')).toBeInTheDocument();
  });

  it('distingue referencias, atribución retrospectiva y signos de acontecimiento sin nuevas superficies territoriales', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s12');
    await waitReady(container);
    await user.click(screen.getByTestId('toggle-limites'));
    await waitFor(() => expect(screen.getByTestId('story-provinces')).toBeInTheDocument());
    const svg = screen.getByTestId('story-svg');
    // 7A: la base geográfica física (costa, lagos y ríos de HOY, sin fronteras) también se dibuja como trazado, siempre como referencia de orientación
    // 7T-D: los símbolos del piloto de iconografía (bandera, monumento, espadas) son marcas de 14 px, no trazados territoriales
    // E19 (cambio intencional): s12 (13-X-1862) dibuja la atribución retrospectiva aplicable por jurisdicción (AT, `data-boundaries="retrospective"`);
    // sigue sin haber fronteras de época ni otras capas territoriales.
    // V3: corchetes y glifos de tamaño gráfico, anclados al mapa; no son una delimitación ni un itinerario.
    const processPaths = [...svg.querySelectorAll('[data-testid="narrative-process"][data-ruta="ninguna"] path.sx-process__corners, [data-testid="narrative-process"][data-ruta="ninguna"] path.sx-process__glyph')];
    const allowed = [...svg.querySelectorAll('.sx-grat path, .sx-ref path, .sx-base path, pattern line, .sx-evicon path, [data-testid="attribution-layer"][data-boundaries="retrospective"] path, path.sx-prov'), ...processPaths]; // límites actuales agregados (secundarios) sobre la atribución
    for (const p of svg.querySelectorAll('path')) expect(allowed.includes(p), p.outerHTML.slice(0, 80)).toBe(true);
    expect(screen.getByTestId('story-reference')).toHaveAttribute('data-layer-role', 'contemporary_reference');
    expect(container.querySelector('[data-layer-category], [data-layer-id], .marker, .shape--census')).toBeNull();
  });

  it('la referencia actual optativa se dibuja sobre las unidades del mismo SVG', async () => {
    const user=userEvent.setup(); const {container}=renderApp('#p=corte-1895');
    await waitFor(()=>expect(container.querySelectorAll('.shape--census').length).toBe(424));
    expect(screen.queryByTestId('census-provinces')).toBeNull();
    await waitFor(()=>expect(screen.getByTestId('toggle-limites')).toBeEnabled()); await user.click(screen.getByTestId('toggle-limites'));
    const prov=await screen.findByTestId('census-provinces'); const kids=[...screen.getByTestId('story-world').children];
    expect(kids.indexOf(prov)).toBeGreaterThan(kids.findIndex((k)=>k.getAttribute('data-layer-id')));
    expect(screen.getByTestId('legend-provinces')).toHaveTextContent(/referencia/);
  });

  it('contrato visual del CSS: provincial grueso y oscuro; unidad interna más fina y gris clara; sin competir', () => {
    const css = readFileSync(resolve(ROOT, 'src/styles/stage.css'), 'utf8');
    const rule = (sel: string) => css.match(new RegExp(`${sel.replace(/[.[\]()]/g, '\\$&')}\\s*\\{([^}]*)\\}`))![1]!;
    const width = (body: string) => Number(/stroke-width:\s*([\d.]+)/.exec(body)![1]);
    const prov = rule('.shape--prov');
    const unit = rule('.shape--census');
    expect(width(prov)).toBeGreaterThanOrEqual(2);
    expect(width(unit)).toBeLessThanOrEqual(0.35);
    expect(width(prov) / width(unit)).toBeGreaterThan(4);
    const hex = /stroke:\s*#([0-9a-f]{6})/i.exec(unit)![1]!;
    const lum = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    expect(Math.max(...lum) - Math.min(...lum)).toBeLessThan(30); // gris (sin tinte)
    expect(Math.min(...lum)).toBeGreaterThan(150); // claro
    expect(/stroke:\s*#([0-9a-f]{6})/i.exec(prov)![1]!.startsWith('10')).toBe(true); // tinta oscura
  });
});

/* ───────────────────────── Portada y navegación ───────────────────────── */

describe('portada y recorrido guiado', () => {
  it('la portada ofrece el recorrido guiado como acción principal y declara la propuesta en revisión', async () => {
    renderApp('');
    expect(await screen.findByRole('heading', { level: 1, name: /un territorio en el tiempo/i })).toBeInTheDocument();
    expect(screen.getByTestId('cover-start')).toHaveTextContent(/comenzar el recorrido guiado/i);
    expect(screen.getByTestId('cover')).toHaveTextContent(/6 capítulos cronológicos · 41 escenas · recorrido temático de Malvinas: 10 pasos/); // E17: seis capítulos cronológicos; Malvinas es un hilo temático, no un capítulo
    expect(screen.getByTestId('cover')).toHaveTextContent(/nada está aprobado para publicar/i);
    expect(screen.queryByTestId('hud')).toBeNull();
    expect(screen.getByTestId('malvinas-access')).toBeInTheDocument();
    // 7T-D: el botón «Explorar divisiones censales» se retiró (los cortes siguen en la cronología y en la portada)
    expect(screen.queryByTestId('census-switch')).toBeNull();
    expect(screen.getByTestId('cover-censos')).toBeInTheDocument();
    expect(window.location.hash).toBe('');
  });

  it('Siguiente recorre las 65 estaciones (54 escenas, diez censos y el epílogo) sin perder ninguna', async () => {
    const user=userEvent.setup(); renderApp('#h=s01'); await screen.findByTestId('hud');
    const ids=[...screen.getByTestId('rail').querySelectorAll('.sx-tick')].map((e)=>e.getAttribute('data-testid')!.replace('rail-',''));
    const seen:string[]=[];
    const idOfHash=()=>location.hash==='#epilogo'?'epilogo:malvinas-2026':location.hash.replace(/^#(?:h|p)=/,'');
    for(let i=0;i<65;i++) { seen.push(idOfHash()); if(i<64) await next(user); }
    expect(seen).toEqual(ids); expect(screen.getByTestId('nav-next')).toBeDisabled();
    expect(screen.getByTestId('epilogue')).toBeInTheDocument();
  },40000);

  it('cada escena muestra capítulo, posición, fecha, título, síntesis de 6G y la etiqueta de revisión', async () => {
    const user = userEvent.setup();
    renderApp('#h=s10');
    await screen.findByTestId('hud');
    expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Capítulo 4 de 6.*Provincias, pactos y dos organizaciones.*Escena 29 de 41/); // E17: la numeración cuenta solo las escenas de los capítulos cronológicos
    expect(screen.getByTestId('hud-display')).toHaveTextContent('1820–1825');
    expect(screen.getByTestId('hud-title')).toHaveTextContent('Después de 1820, las provincias negocian');
    expect(screen.getByTestId('hud-synthesis')).toHaveTextContent(/Tras la crisis de 1820, las provincias concertaron pactos/);
    // 7T-D: la declaración general vive en la barra superior; el estado por defecto ya no se repite en cada escena (el dato `scene.badge` se conserva)
    expect(screen.getByTestId('build-status')).toHaveTextContent(/vista local de revisión/i);
    expect(screen.queryByTestId('hud-badge')).toBeNull();
    expect(screen.getByTestId('hud-place')).toHaveTextContent(/Referencia actual: Pilar.*no es el emplazamiento histórico/);
    expect(screen.getByTestId('open-hechos')).toHaveTextContent(/5 acontecimientos/);
    await user.click(screen.getByTestId('rail-s05'));
    expect(screen.getByTestId('hud-dateline')).toHaveTextContent(/1776–1784; creación, confirmación y organización/); // la reserva de 6G se conserva en texto
    expect(screen.getByTestId('hud-display')).toHaveTextContent('1776–1784');
  });

  it('la línea de tiempo integra los 7 capítulos y las 54 escenas; elegir un capítulo cambia atmósfera y marca', async () => {
    const user = userEvent.setup();
    renderApp('#h=s01');
    const rail = await screen.findByTestId('rail');
    // Cronología continua (7B): seis segmentos —los capítulos I–VI, cada uno una vez y en orden—; los censos y el hilo de Malvinas son tramos rotulados dentro de ellos
    const segs=[...rail.querySelectorAll('.sx-seg')].map((s)=>s.getAttribute('data-chapter'));
    // R2-C/E8-E: el epílogo cierra la regla en su propio tramo («cierre»), fuera de los capítulos I–VI
    expect(segs).toEqual(['cap-1','cap-2','cap-3','cap-4','cap-5','cap-6','cierre']);
    expect(rail.querySelectorAll('.sx-tick')).toHaveLength(65);
    expect(rail.querySelectorAll('.sx-tick[data-nested="true"]')).toHaveLength(10);
    expect(screen.getByTestId('story')).toHaveAttribute('data-tone', '1');
    await user.click(screen.getByTestId('rail-cap-5'));
    expect(sceneId()).toBe('qc-estados');
    expect(screen.getByTestId('story')).toHaveAttribute('data-tone', '5');
    expect(screen.getByTestId('rail-qc-estados')).toHaveAttribute('aria-current', 'step');
    expect(rail.querySelector('.sx-seg[data-chapter="cap-4"]')).toHaveAttribute('data-passed', 'true');
    await user.click(screen.getByTestId('rail-malvinas-07'));
    expect(sceneId()).toBe('malvinas-07');
    expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Paso 7 de 10/);
  });

  it('teclado: ← → navegan, Inicio y Fin saltan; con el mapa enfocado las flechas mueven la cámara', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('#h=s02');
    await waitReady(container);
    await user.keyboard('{ArrowRight}');
    expect(sceneId()).toBe('qc-concesiones');
    await user.keyboard('{End}');
    expect(screen.getByTestId('epilogue')).toBeInTheDocument(); // Fin llega al epílogo, último hito
    expect(location.hash).toBe('#epilogo');
    await user.keyboard('{ArrowLeft}');
    expect(sceneId()).toBe('malvinas-10');
    await user.keyboard('{Home}');
    expect(sceneId()).toBe('s01');
    await waitFor(() => expect(screen.getByTestId('announcer')).toHaveTextContent(/Escena 1 de 41.*Capítulo 1 de 6/));
    screen.getByTestId('story-svg').focus();
    await user.keyboard('{ArrowRight}');
    expect(sceneId()).toBe('s01');
  });

  it('enlaces: una escena, un hito 5D antiguo (abre su escena con el hito en foco) y un período 5D', async () => {
    const { unmount } = renderApp('#h=pacto-pilar-1820');
    expect(await screen.findByTestId('hud-title')).toHaveTextContent(/Después de 1820/);
    expect(await screen.findByTestId('hud-focus')).toHaveTextContent(/Tratado del Pilar/);
    unmount();
    const b = renderApp('#h=gp-3');
    expect((await screen.findByTestId('hud')).getAttribute('data-scene-id')).toBe('s06');
    b.unmount();
    renderApp('#h=malvinas');
    expect((await screen.findByTestId('hud')).getAttribute('data-scene-id')).toBe('malvinas-01');
  });
});

/* ───────────────────────── Malvinas (el detalle de acontecimientos está en tests/fase6j.test.tsx) ───────────────────────── */

describe('Malvinas', () => {
  it('acceso propio, cámara a su destino 6I, posiciones por separado y aviso antes de la guerra', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('');
    await screen.findByTestId('cover');
    await user.click(screen.getByTestId('malvinas-access'));
    await waitReady(container);
    expect(sceneId()).toBe('malvinas-01');
    expect(map()).toHaveAttribute('data-frame', 'focus');
    expect(screen.getByTestId('hud-place')).toHaveTextContent(/Región aproximada: Malvinas/);
    expect(screen.getByTestId('hud-synthesis')).toHaveTextContent(/Malvinas, Georgias del Sur y Sandwich del Sur requieren referencias geográficas diferenciadas/);
    await user.click(screen.getByTestId('rail-malvinas-05'));
    await waitFor(() => expect(map().dataset.frame).toBe('overview')); // pausa documental
    await user.click(screen.getByTestId('rail-malvinas-06'));
    expect(sceneId()).toBe('malvinas-06');
    expect(screen.getByTestId('hud-gate')).toHaveTextContent(/entra en el tiempo de una guerra/i);
    await user.click(screen.getByTestId('gate-skip'));
    expect(sceneId()).toBe('malvinas-09');
  });
});

/* ───────────────────────── Cajón ───────────────────────── */

describe('contexto de la escena (cajón)', () => {
  it('«Escena» muestra qué comprender, ampliación, hechos con sus fuentes por id y el estado de revisión; nada aprobado', async () => {
    const user = userEvent.setup();
    renderApp('#h=s10');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-context'));
    const tab = await screen.findByTestId('scene-tab');
    expect(within(tab).getByTestId('scene-comprehension')).toHaveTextContent(/La caída del gobierno central abrió autonomías y pactos/);
    expect(within(tab).getByTestId('scene-expand')).toHaveTextContent(/Los pactos del Pilar de 1820 y del Cuadrilátero de 1822 y la Ley fundamental de 1825 pertenecen a momentos distintos/);
    expect(within(tab).getByTestId('scene-gates-note')).toHaveTextContent(/Ninguna revisión está aprobada/);
    const list = within(tab).getByTestId('scene-hechos');
    expect(list.querySelectorAll('[data-hecho-id]')).toHaveLength(5);
    expect(list).toHaveTextContent(/Tratado del Pilar/);
    expect(list.querySelectorAll('button').length).toBeGreaterThanOrEqual(5); // todos tienen ficha propia (5D o 6C–6F)
    const review = within(tab).getByTestId('scene-review');
    for (const b of review.querySelectorAll('.badge')) expect(b.textContent).toMatch(/pendiente|no aprobada|no aplica/);
    expect(review).toHaveTextContent(/Publicación/);
    expect(within(tab).getByTestId('scene-rights')).toHaveTextContent(/licencia/i);
  });

  it('desde la lista se abre la ficha 5D (fechas con estado, fuentes con localizador); un hecho retenido no tiene ficha', async () => {
    const user = userEvent.setup();
    renderApp('#h=s10');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-context'));
    const tabs = within(screen.getByRole('tablist', { name: /secciones del contexto/i }));
    expect(tabs.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Escena', 'Lectura', 'Período', 'Fuentes', 'Mapa y límites']);
    const pilar = screen.getByTestId('scene-hechos').querySelector('[data-hecho-id="pacto-pilar-1820"]')!;
    await user.click(within(pilar as HTMLElement).getByRole('button', { name: /abrir ficha/i }));
    const card = await screen.findByTestId('hito-card');
    expect(card).toHaveTextContent('En revisión · no validado');
    expect(within(card).getByTestId('hito-sources')).toHaveTextContent(/Localizador/);
    expect(within(card).getByTestId('hito-dates')).toHaveTextContent(/verificada/);
    expect(tabs.getAllByRole('tab').map((t) => t.textContent)).toContain('Ficha');
    // escena 16: la Ley 14.037 está retenida por 5D (la escena 13 quedó excluida por 6L)
    await user.click(screen.getByTestId('rail-s16'));
    await user.click(screen.getByTestId('open-hechos'));
    const note = await screen.findByTestId('hecho-retenido');
    expect(note).toHaveTextContent(/condicionado/);
    expect(note.closest('li')!.querySelector('button')).toBeNull();
  });

  it('«Mapa y límites»: provincias actuales como referencia, evidencia de la escena, intención de cámara 6G y atribución', async () => {
    const user = userEvent.setup();
    renderApp('#h=s14');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('attr-more'));
    const notes = await screen.findByTestId('map-notes');
    expect(within(notes).getByTestId('notes-provinces')).toHaveTextContent(/Límites actuales \(referencia\).*no para decir cómo estaba dividido el territorio/);
    expect(within(notes).getByTestId('notes-layers')).toHaveTextContent(/No se dibuja ninguna/);
    expect(within(notes).getByTestId('notes-evidence')).toHaveTextContent(/no representa límites ni posiciones históricas no verificadas/);
    expect(notes).toHaveTextContent(/Vista nacional estática; ninguna animación de expansión/);
    expect(within(notes).getByTestId('notes-attribution')).toHaveTextContent(/CC BY 2\.5 AR/);
    expect(within(notes).getByTestId('notes-attribution')).toHaveTextContent(/límites provinciales se derivaron/);
  });

  it('6I en el cajón: clase y atribución de cada coordenada, decisiones humanas pendientes (no resueltas) y bloqueos registrados', async () => {
    const user = userEvent.setup();
    renderApp('#h=s02');
    await screen.findByTestId('hud');
    expect(screen.getByTestId('attr-places')).toHaveTextContent(/Georef.*GeoNames.*OpenStreetMap \(ODbL\)/);
    await user.click(screen.getByTestId('open-hechos'));
    const decisions = await screen.findByTestId('scene-decisions');
    expect(decisions).toHaveTextContent(/9 de mayo de 1527.*9 de junio/);
    expect(decisions).toHaveTextContent(/Propuesta, no aplicada/);
    expect(decisions).toHaveTextContent(/bloquea la publicación/);
    await user.click(screen.getByRole('tab', { name: /mapa y límites/i }));
    expect(await screen.findByTestId('notes-geo-class')).toHaveTextContent(/referencia contextual.*Gaboto.*no es un marcador del acontecimiento.*no es el emplazamiento histórico/);
    const pts = screen.getByTestId('notes-geo-points');
    expect(pts).toHaveTextContent(/precisión: ciudad o toponimo actual/);
    expect(pts).toHaveTextContent(/error no certificado por la fuente/);
    expect(pts).toHaveTextContent(/Atribución \(CC BY 4\.0\): Servicio Georef/);
    const pending = screen.getByTestId('notes-geo-pending');
    expect(pending).toHaveTextContent(/36 decisiones humanas/);
    expect(pending).toHaveTextContent(/ninguna se resolvió/);
    expect(pending).toHaveTextContent(/10 fichas de fuentes del paquete 6C.*6C:S04/);
  });

  it('una escena sin destino no muestra atribución de lugares ni punto; explica que es una pausa', async () => {
    const user = userEvent.setup();
    renderApp('#h=s09');
    await screen.findByTestId('hud');
    expect(screen.queryByTestId('attr-places')).toBeNull();
    await user.click(screen.getByTestId('attr-more'));
    expect(await screen.findByTestId('notes-geo-class')).toHaveTextContent(/sin respaldo.*vista general/);
    expect(screen.queryByTestId('notes-geo-points')).toBeNull();
  });

  it('en Malvinas el cajón recuerda los tres planos que no se mezclan', async () => {
    const user = userEvent.setup();
    renderApp('#h=s19');
    await screen.findByTestId('hud');
    await user.click(screen.getByTestId('open-hechos'));
    const planes = await screen.findByTestId('scene-planes');
    expect(planes).toHaveTextContent(/Posición argentina/);
    expect(planes).toHaveTextContent(/Administración efectiva/);
    expect(planes).toHaveTextContent(/Antecedentes diplomáticos/);
  });
});

/* ───────────────────────── Red y accesibilidad ───────────────────────── */

describe('datos y accesibilidad', () => {
  it('solo se piden los paquetes 5D/6G publicados, la silueta contemporánea de 2010 y la referencia provincial; nada de research/ ni de 5G', async () => {
    const f = controlledFetch();
    const { container } = renderApp('#h=s10', f.fn);
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    await waitFor(() => expect(f.calls).toContain('geo/referencia/limites-provinciales-actuales.json'));
    expect(f.calls.filter((c) => /\.geojson$/.test(c))).toEqual(['geo/censos/2010.geojson']);
    expect(f.calls).toContain('narrative/story.json');
    expect(f.calls).toContain('narrative/camara.json');
    expect(f.calls.some((c) => /research|cartografia-historica|editorial-v2|territorios-1884|provincias-actuales\.geojson|georef/i.test(c))).toBe(false);
  });

  it('si falla la referencia provincial la historia se lee igual y el botón queda deshabilitado', async () => {
    const f = controlledFetch();
    f.fail('geo/referencia/limites-provinciales-actuales.json');
    const { container } = renderApp('#h=s02', f.fn);
    await waitReady(container);
    expect(screen.getByTestId('toggle-limites')).toBeDisabled();
    expect(screen.queryByTestId('story-provinces')).toBeNull();
    expect(screen.queryByTestId('legend-provinces')).toBeNull();
    expect(screen.getByTestId('hud-title')).toBeInTheDocument();
  });

  const run = async (el: HTMLElement) => {
    const r = await axe.run(el, { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] });
    return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
  };
  it('axe: sin violaciones en portada, escena con provincias, escena con cajón abierto, Malvinas con aviso y versión angosta', async () => {
    const user = userEvent.setup();
    const { container, unmount } = renderApp('');
    await screen.findByTestId('cover');
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByTestId('cover-start'));
    await next(user);
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByTestId('rail-s10'));
    await user.click(screen.getByTestId('open-context'));
    await screen.findByTestId('scene-tab');
    expect(await run(container)).toEqual([]);
    await user.click(screen.getByTestId('close-context'));
    await user.click(screen.getByTestId('rail-malvinas-06'));
    expect(await run(container)).toEqual([]);
    unmount();
    mockMedia({ wide: false, reduced: true });
    const narrow = renderApp('#h=s10');
    await screen.findByTestId('hud');
    expect(screen.getByTestId('story')).toHaveAttribute('data-wide', 'false');
    expect(await run(narrow.container)).toEqual([]);
  }, 40000);

  it('movimiento permitido: la cámara vuela de la vista general al destino 6I de la escena (zoom intermedio) y termina encuadrada', async () => {
    mockMedia({ reduced: false });
    const user = userEvent.setup();
    const { container } = renderApp('#h=s09'); // pausa documental: vista general
    await waitReady(container);
    await user.click(screen.getByTestId('rail-s10'));
    await waitFor(() => expect(map().dataset.camera).toBe('flying'), { timeout: 3000 });
    const seen = new Set<number>();
    await waitFor(() => { seen.add(zoomOf()); expect(map().dataset.camera).toBe('framed'); }, { timeout: 6000, interval: 40 });
    expect(seen.size).toBeGreaterThan(2);
  }, 20000);
});

/* ───────────────────────── Censos: guiado principal, libre secundaria ───────────────────────── */

describe('divisiones censales: recorrido guiado como modo principal', () => {
  it('la estación censal abre con lectura guiada y un único control explícito de exploración', async () => {
    const {container}=renderApp('#p=corte-1869'); await waitFor(()=>expect(container.querySelectorAll('.shape--census').length).toBe(291));
    expect(screen.getByTestId('story')).toHaveAttribute('data-guided','true');
    expect(screen.getByTestId('guided-toggle')).toHaveAttribute('aria-pressed','true');
    expect(screen.getAllByTestId('guided-toggle')).toHaveLength(1);
  });
  it('exploración libre conserva su elección al cambiar de corte y permite volver a leerlo', async () => {
    const user=userEvent.setup(); renderApp('#p=corte-1869'); await screen.findByTestId('census-hud');
    await user.click(screen.getByTestId('guided-toggle')); await user.click(screen.getByTestId('rail-corte-1914'));
    expect(screen.getByTestId('story')).toHaveAttribute('data-guided','false');
    await user.click(screen.getByTestId('guided-toggle')); expect(screen.getByTestId('story')).toHaveAttribute('data-guided','true');
    expect(screen.getByTestId('census-hud')).toHaveTextContent('1914');
  });
  it('seleccionar una unidad no permite que el texto cambie el censo elegido', async () => {
    const {container}=renderApp('#p=corte-1869'); await waitFor(()=>expect(container.querySelectorAll('.shape--census').length).toBe(291));
    const svg=screen.getByTestId('story-svg');
    (container.querySelector('[data-unit-id]') as SVGElement).dispatchEvent(new MouseEvent('click',{bubbles:true}));
    await screen.findByTestId('selected-shape'); expect(location.hash).toBe('#p=corte-1869'); expect(screen.getByTestId('story-svg')).toBe(svg);
  });

  it('el CSS retira el recorrido en libre y destaca el estado guiado', () => {
    const css = readFileSync(resolve(ROOT, 'src/styles/stage.css'), 'utf8');
    expect(css).toMatch(/\.atlas\[data-guided="false"\] \.narrative \{ display: none; \}/);
    expect(css).toMatch(/\.modebar__state \{[^}]*background: var\(--gold-hi\)/);
    expect(css).toMatch(/\.modebar\[data-guided="false"\] \.modebar__state \{[^}]*dashed/);
  });
});

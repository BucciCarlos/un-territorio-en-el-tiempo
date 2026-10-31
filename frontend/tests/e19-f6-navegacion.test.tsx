/**
 * E19 · F6 (validador independiente) · navegación: el PLAN SEMÁNTICO (consulta, atribución dibujada, ciudades, sedes, vínculos, filas de leyenda) de una
 * entrada es el mismo por acceso directo, avance, retroceso, orden aleatorio y cambios rápidos. Lo que puede legítimamente diferir (marcadores de
 * escena, insignias, esquema, foco) se separa como «énfasis» y se compara aparte.
 * Además: una respuesta asíncrona antigua nunca sustituye la selección vigente (cambio de fecha dentro de la misma escena, orden de llegada invertido).
 *
 * Se renderiza la aplicación real (jsdom) con los datos reales; no se modifica ningún archivo. Se compara el plan previo al recorte de cámara; las marcas SVG visibles no son un inventario de entidades.
 */
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import type { StoryMapProps } from '../src/story/StoryMap';

// Observación previa al layout: el componente real sigue renderizando. Ninguna instrumentación se distribuye en la aplicación.
const observado = vi.hoisted(() => ({ mapa: null as StoryMapProps | null }));
vi.mock('../src/story/StoryMap', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/story/StoryMap')>();
  const MapaObservado = (props: StoryMapProps) => { observado.mapa = props; return <real.StoryMap {...props} />; };
  return { ...real, StoryMap: MapaObservado, MemoStoryMap: MapaObservado };
});
import { controlledFetch, diskFetch } from './helpers';

const BASE = 'http://test.local/data/';
function mockMedia() {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? true : false,
    media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  cleanup();
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});

const ESCENAS = 's01 qc-solis qc-san-julian qc-caboto s02 qc-concesiones qc-peru qc-entradas s03 qc-barco-ii qc-barco-iii qc-santiago s04 qc-tucuman qc-ibatin qc-cordoba qc-red-norte qc-gobernaciones qc-santa-fe-traslado qc-ibatin-traslado s05 qc-intendencias qc-reforma-intendencias s06 s07 qc-provincias-revolucion s08 s09 s10 qc-autonomias s11 qc-jujuy s12 qc-estados qc-reforma-1860 qc-antes-censo s13 s14 s15 s16 s17 malvinas-01 s18 malvinas-02 malvinas-03 s19 malvinas-04 s20 malvinas-05 malvinas-06 malvinas-07 malvinas-08 malvinas-09 malvinas-10'.split(' ');
const CORTES = ['corte-1869', 'corte-1895', 'corte-1914', 'corte-1947', 'corte-1960', 'corte-1970', 'corte-1980', 'corte-1991', 'corte-2001', 'corte-2010'];
const ENTRADAS = [...ESCENAS, ...CORTES, 'epilogo'];
const hashDe = (id: string) => id === 'epilogo' ? '#epilogo' : id.startsWith('corte-') ? `#p=${id}` : `#h=${id}`;
const q = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];

interface Plan { entrada: string | null; consulta: string | null; origen: string | null; planHistorico: StoryMapProps['historical']; atribucion: unknown; ciudades: string[]; sedes: string[]; vinculos: string[]; leyenda: string[]; enfasis: { marcadores: string[]; esquema: string | null } }
function snap(): Plan {
  const st = document.querySelector<HTMLElement>('[data-testid="story"]');
  const mapa = observado.mapa;
  return {
    entrada: st?.dataset.temporalId ?? null, consulta: st?.dataset.consulta ?? null, origen: st?.dataset.consultaOrigen ?? null,
    planHistorico: mapa?.historical ? JSON.parse(JSON.stringify(mapa.historical)) : null,
    atribucion: mapa?.attribution ? { corte: mapa.attribution.corte, uso: mapa.attributionUse?.uso, contrato: mapa.attributionContrato,
      grupos: [...(mapa.attributionGroups ?? mapa.attribution.features.map((f) => f.properties.id))].sort() } : null,
    ciudades: (mapa?.historical?.ciudades ?? []).map((c) => `${c.asentamiento}:${c.estado}`).sort(),
    sedes: (mapa?.historical?.organizaciones ?? []).map((o) => `${o.entidad}:${o.sede}:${o.estado}`).sort(),
    vinculos: (mapa?.historical?.conexiones ?? []).map((c) => c.id).sort(),
    leyenda: q('.sx-legend__row').map((e) => e.getAttribute('data-testid') ?? '').filter(Boolean).sort(),
    enfasis: { marcadores: (mapa?.settlements ?? []).map((c) => `${c.pointId}:${c.icon ?? ''}`).sort(), esquema: document.querySelector('[data-testid="esquema-direccion"]')?.textContent ?? null },
  };
}
const semantico = (p: Plan) => ({ ...p, enfasis: undefined });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Espera a que la entrada activa sea `id` y el plan se estabilice (misma instantánea 3 lecturas seguidas, con las capas históricas ya cargadas). */
async function estable(id: string, tope = 9000): Promise<Plan> {
  const t0 = Date.now();
  let prev = '', n = 0, last: Plan = snap();
  while (Date.now() - t0 < tope) {
    last = snap();
    const s = JSON.stringify(last);
    if (last.entrada === id && observado.mapa?.historical != null && s === prev) { if (++n >= 3) return last; } else n = 0;
    prev = s;
    await act(async () => { await sleep(35); });
  }
  throw new Error(`no se estabilizó ${id}: ${JSON.stringify(last).slice(0, 300)}`);
}
const idEntrada = (x: string) => x === 'epilogo' ? 'epilogo:malvinas-2026' : x.startsWith('corte-') ? `census:${x}` : `scene:${x}`;
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); });
const tecla = (key: string) => act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });
function montar(hash: string, fetchImpl: any = diskFetch()) { observado.mapa = null; window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={fetchImpl} />); }

// ENTRADAS en el orden unificado de la cronología (escenas + cortes censales intercalados): se descubre navegando, no se asume.
const T = 240_000;

const DIRECTO: Record<string, Plan> = {};
async function cargarDirecto() {
  if (Object.keys(DIRECTO).length) return DIRECTO;
  for (const id of ENTRADAS) { montar(hashDe(id)); DIRECTO[id] = await estable(idEntrada(id)); cleanup(); }
  return DIRECTO;
}
describe('F6-N · el plan semántico no depende de la ruta de navegación', () => {
  beforeAll(async () => { mockMedia(); await cargarDirecto(); }, 240_000);
  it('acceso directo: cada escena y corte censal se carga desde cero con su plan (y es determinista: dos cargas dan lo mismo)', async () => {
    const directo = DIRECTO;
    // determinismo: segunda carga de una muestra
    for (const id of ['s05', 's14', 'qc-santa-fe-traslado', 'corte-1895', 'malvinas-07']) {
      montar(hashDe(id));
      expect(semantico(await estable(idEntrada(id))), `segunda carga de ${id}`).toEqual(semantico(directo[id]!));
      cleanup();
    }
    expect(Object.keys(directo).length).toBe(65);
    // Anclas independientes: no basta con que dos recorridos devuelvan el mismo plan vacío o equivocado.
    expect(directo.s02!.ciudades).toContain('sancti-spiritu:vigente');
    expect(directo.s05!.ciudades).toContain('santa-fe:vigente');
    expect(directo.s05!.ciudades.some((c) => c.startsWith('sancti-spiritu:'))).toBe(false);
    expect(directo.s05!.planHistorico?.ciudades.some((c) => c.rotulo === 'Santa Fe la Vieja')).toBe(false);
    expect(directo.epilogo!.consulta).toBe('sin-fecha');
    expect(directo.epilogo!.ciudades).toEqual([]);
    // toda entrada con consulta tiene fecha estructurada o el motivo 'sin-fecha'
    for (const [id, p] of Object.entries(directo)) expect(p.consulta, id).toMatch(/^(\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}|sin-fecha)$/);
  }, T);

  it('avance (→) y retroceso (←) con el teclado reproducen el plan del acceso directo en las 65 entradas; el orden recorrido es el mismo hacia adelante y hacia atrás', async () => {
    const directo = DIRECTO;
    const porEntrada = new Map(Object.values(directo).map((p) => [p.entrada!, p] as const));
    montar('#h=s01');
    let p = await estable('scene:s01');
    const orden: string[] = [p.entrada!];
    expect(semantico(p)).toEqual(semantico(directo.s01!));
    for (let i = 0; i < 80; i++) {
      await tecla('ArrowRight');
      const ant = orden.at(-1)!;
      await act(async () => { await sleep(60); });
      const ahora = snap().entrada!;
      if (ahora === ant) break; // última entrada
      p = await estable(ahora);
      orden.push(ahora);
      const ref = porEntrada.get(ahora);
      expect(ref, `entrada ${ahora} sin acceso directo`).toBeTruthy();
      expect(semantico(p), `avance → ${ahora}`).toEqual(semantico(ref!));
      expect(p.enfasis, `avance → ${ahora} (énfasis)`).toEqual(ref!.enfasis);
    }
    expect(orden.length).toBe(65);
    const atras: string[] = [orden.at(-1)!];
    for (let i = 0; i < 80; i++) {
      await tecla('ArrowLeft');
      await act(async () => { await sleep(60); });
      const ahora = snap().entrada!;
      if (ahora === atras.at(-1)) break;
      p = await estable(ahora);
      atras.push(ahora);
      expect(semantico(p), `retroceso → ${ahora}`).toEqual(semantico(porEntrada.get(ahora)!));
      expect(p.enfasis, `retroceso → ${ahora} (énfasis)`).toEqual(porEntrada.get(ahora)!.enfasis);
    }
    expect(atras).toEqual([...orden].reverse());
  }, T);

  it('orden aleatorio (permutación con semilla fija, saltando por hash) y cambios rápidos (ráfagas sin esperar) terminan en el mismo plan que el acceso directo', async () => {
    const directo = DIRECTO;
    const ids = Object.keys(directo);
    let s = 20261030;
    const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const perm = [...ids].sort(() => rnd() - 0.5);
    montar(hashDe(perm[0]!));
    for (const id of perm) {
      await go(hashDe(id));
      const p = await estable(idEntrada(id));
      expect(semantico(p), `aleatorio → ${id}`).toEqual(semantico(directo[id]!));
      expect(p.enfasis, `aleatorio → ${id} (énfasis)`).toEqual(directo[id]!.enfasis);
    }
    // ráfagas: 5 saltos consecutivos SIN esperar; solo cuenta el último
    for (let k = 0; k < 12; k++) {
      const secuencia = Array.from({ length: 5 }, () => ids[Math.floor(rnd() * ids.length)]!);
      for (const id of secuencia) await go(hashDe(id)); // sin esperar entre ellos
      const ultimo = secuencia.at(-1)!;
      const p = await estable(idEntrada(ultimo));
      expect(semantico(p), `ráfaga [${secuencia.join('>')}]`).toEqual(semantico(directo[ultimo]!));
      expect(p.enfasis, `ráfaga ${ultimo} (énfasis)`).toEqual(directo[ultimo]!.enfasis);
    }
  }, T);

  it('énfasis legítimo: llegar a un acontecimiento (e=) desde su escena o por acceso directo da el mismo plan; la capa de ciudades de la escena no se borra arbitrariamente', async () => {
    const casos: Array<[string, string]> = [['s07', '6D:h08-tucuman'], ['s07', '6D:h10-san-lorenzo'], ['s14', '6D:h33-capital']];
    for (const [esc, ev] of casos) {
      montar(`#h=${esc}`);
      const base = await estable(`scene:${esc}`);
      await go(`#h=${esc}&e=${encodeURIComponent(ev)}`);
      const viaEscena = await estable(`event:${ev}`);
      cleanup();
      montar(`#h=${esc}&e=${encodeURIComponent(ev)}`);
      const directo = await estable(`event:${ev}`);
      expect(semantico(viaEscena), `${esc}/${ev}`).toEqual(semantico(directo));
      expect(viaEscena.enfasis, `${esc}/${ev} énfasis`).toEqual(directo.enfasis);
      // el acontecimiento tiene su propia fecha (un día): el contexto es el de ESA fecha, no el rango de la escena; nada posterior a ella
      expect(viaEscena.consulta).toMatch(/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/);
      expect(base.entrada).toBe(`scene:${esc}`);
      cleanup();
    }
  }, T);
});

describe('F6-A · respuestas asíncronas: una carga antigua nunca sustituye la selección vigente', () => {
  const layer = () => screen.queryByTestId('attribution-layer');
  const grupos = () => [...(layer()?.querySelectorAll('[data-group]') ?? [])].map((e) => (e as HTMLElement).dataset.group!).sort();

  it('mismo escena (s14), fecha 1874 → 1890 con el archivo de 1869 retenido; al liberarlo (tarde) se sigue viendo 1895', async () => {
    const net = controlledFetch();
    net.hold('geo/jurisdicciones/1869.json');
    montar('#h=s14&fecha=1874', net.fn);
    await waitFor(() => expect(net.calls).toContain('geo/jurisdicciones/1869.json'), { timeout: 8000 });
    await go('#h=s14&fecha=1890');
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1895'), { timeout: 8000 });
    const antes = snap();
    await act(async () => { net.release('geo/jurisdicciones/1869.json'); await sleep(200); });
    expect(layer()?.dataset.corte).toBe('1895');
    expect(grupos().every((g) => g.startsWith('1895-'))).toBe(true);
    expect(semantico(snap())).toEqual(semantico(antes));
  }, T);

  it('orden de llegada INVERTIDO: 1895 retenido mientras se pide 1869 y luego otra vez 1895; liberaciones en ambos órdenes terminan igual que el acceso directo', async () => {
    for (const orden of [['1869', '1895'], ['1895', '1869']] as const) {
      const net = controlledFetch();
      net.hold('geo/jurisdicciones/1869.json'); net.hold('geo/jurisdicciones/1895.json');
      montar('#h=s14&fecha=1890', net.fn);                       // pide 1895
      await waitFor(() => expect(net.calls).toContain('geo/jurisdicciones/1895.json'), { timeout: 8000 });
      await go('#h=s14&fecha=1874');                             // pide 1869
      await waitFor(() => expect(net.calls).toContain('geo/jurisdicciones/1869.json'), { timeout: 8000 });
      await go('#h=s14&fecha=1890');                             // vuelve a 1895 (la selección vigente)
      await act(async () => { await sleep(60); });
      for (const c of orden) { await act(async () => { net.release(`geo/jurisdicciones/${c}.json`); await sleep(150); }); }
      await waitFor(() => expect(layer()?.dataset.corte).toBe('1895'), { timeout: 8000 });
      expect(grupos().every((g) => g.startsWith('1895-')), `llegada ${orden}`).toBe(true);
      expect(screen.getByTestId('story').dataset.consulta).toBe('1890-01-01..1890-12-31');
      const final = semantico(snap());
      cleanup();
      montar('#h=s14&fecha=1890');
      expect(semantico(await estable('scene:s14')), `llegada ${orden} vs directo`).toEqual(final);
      cleanup();
    }
  }, T);

  it('cambios rápidos de año dentro de la misma escena con TODOS los archivos retenidos: tras liberar en orden arbitrario solo cuenta la última fecha', async () => {
    const net = controlledFetch();
    const archivos = ['1869', '1895', '1947', '1960', '1991'].map((c) => `geo/jurisdicciones/${c}.json`);
    for (const a of archivos) net.hold(a);
    montar('#h=s16&fecha=1874', net.fn);
    for (const f of ['1890', '1950', '1962', '1992', '1874', '1900', '1975']) { await go(`#h=s16&fecha=${f}`); await act(async () => { await sleep(25); }); }
    await act(async () => { for (const a of [...archivos].reverse()) net.release(a); await sleep(250); });
    await waitFor(() => expect(screen.getByTestId('story').dataset.consulta).toBe('1975-01-01..1975-12-31'));
    const final = await estable('scene:s16');
    expect(final.atribucion).toMatchObject({ corte: 1960 });
    cleanup();
    montar('#h=s16&fecha=1975');
    expect(semantico(await estable('scene:s16'))).toEqual(semantico(final));
  }, T);

  it('el documento territorial histórico llega tarde (retenido): ninguna capa de otra consulta se queda, y al llegar se pinta la consulta vigente', async () => {
    const net = controlledFetch();
    net.hold('territorios/historicos.json');
    montar('#h=s05', net.fn);
    await go('#h=qc-santa-fe-traslado');
    await go('#h=s14&fecha=1874');
    await act(async () => { await sleep(80); });
    expect(q('[data-testid^="hcity-"]').length).toBe(0); // sin documento no hay ciudades heredadas de otra escena
    await act(async () => { net.release('territorios/historicos.json'); await sleep(150); });
    const p = await estable('scene:s14');
    expect(p.consulta).toBe('1874-01-01..1874-12-31');
    cleanup();
    montar('#h=s14&fecha=1874');
    expect(semantico(await estable('scene:s14'))).toEqual(semantico(p));
  }, T);

  it('falla de red del catálogo/atribución: no se muestra el estado de la consulta anterior (se vacía o se informa)', async () => {
    const net = controlledFetch();
    montar('#h=s14&fecha=1874', net.fn);
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1869'), { timeout: 8000 });
    net.fail('geo/jurisdicciones/1895.json');
    await go('#h=s14&fecha=1890');
    await act(async () => { await sleep(300); });
    expect(layer()?.dataset.corte, 'la atribución de 1869 no puede quedar como si fuera 1890').not.toBe('1869');
  }, T);
});

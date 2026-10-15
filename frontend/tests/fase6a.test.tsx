/**
 * Fase 6A (pruebas puras que siguen vigentes en 6H): cámara virtual, encuadres sin coordenadas inventadas y contorno exterior.
 * Las pruebas de la experiencia (escenas 6G, navegación, cajón, accesibilidad) están en tests/fase6h.test.tsx.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { focusTransform, resolveFocus } from '../src/story/frames';
import { centerOn, easeInOutCubic, fitBounds, flightDuration, freeRegion, fromView, sameTransform, toView, zoomPath, type View } from '../src/story/camera';
import { makeProjection } from '../src/map/projection';
import { outerRings, ringsToPath } from '../src/story/outline';
import { readCensusGeo } from './helpers';

const ref1869 = readCensusGeo(1869);

/* ───────────────────────── Cámara: matemática pura ───────────────────────── */

describe('cámara virtual (matemática)', () => {
  const W = 1200, H = 800, INS = { top: 60, right: 80, bottom: 120, left: 400 };

  it('encuadrar una caja la deja centrada y contenida en la zona libre', () => {
    const f = freeRegion(W, H, INS);
    const b: [[number, number], [number, number]] = [[300, 100], [500, 700]];
    const t = fitBounds(b, W, H, INS, 0.9);
    const x0 = t.x + t.k * b[0][0], x1 = t.x + t.k * b[1][0], y0 = t.y + t.k * b[0][1], y1 = t.y + t.k * b[1][1];
    expect(x0).toBeGreaterThanOrEqual(f.x0);
    expect(x1).toBeLessThanOrEqual(f.x0 + f.w);
    expect(y0).toBeGreaterThanOrEqual(f.y0);
    expect(y1).toBeLessThanOrEqual(f.y0 + f.h);
    expect((x0 + x1) / 2).toBeCloseTo(f.cx, 5);
    expect((y0 + y1) / 2).toBeCloseTo(f.cy, 5);
  });

  it('centrar un punto lo lleva al centro de la zona libre; toView/fromView son inversas', () => {
    const t = centerOn([640, 410], 5, W, H, INS);
    const f = freeRegion(W, H, INS);
    expect(t.x + t.k * 640).toBeCloseTo(f.cx, 6);
    expect(t.y + t.k * 410).toBeCloseTo(f.cy, 6);
    const back = fromView(toView(t, W, H, INS), W, H, INS);
    expect(back.k).toBeCloseTo(t.k, 9);
    expect(back.x).toBeCloseTo(t.x, 6);
    expect(back.y).toBeCloseTo(t.y, 6);
  });

  it('el zoom suave parte y llega exactamente a las vistas pedidas, y se aleja en un salto largo', () => {
    const a: View = [100, 100, 200];
    const b: View = [1800, 1500, 150];
    const p = zoomPath(a, b);
    expect(p.at(0)[0]).toBeCloseTo(a[0], 6);
    expect(p.at(0)[2]).toBeCloseTo(a[2], 6);
    expect(p.at(1)[0]).toBeCloseTo(b[0], 6);
    expect(p.at(1)[1]).toBeCloseTo(b[1], 6);
    expect(p.at(1)[2]).toBeCloseTo(b[2], 6);
    const widest = Math.max(...Array.from({ length: 21 }, (_, i) => p.at(i / 20)[2]));
    expect(widest).toBeGreaterThan(Math.max(a[2], b[2]) * 2); // «alejar, cruzar y acercar»
    // sin movimiento lateral: solo acerca
    const z = zoomPath([0, 0, 400], [0, 0, 100]);
    expect(z.at(1)[2]).toBeCloseTo(100, 6);
  });

  it('el movimiento nunca es brusco ni interminable; el easing es monótono', () => {
    expect(flightDuration(0)).toBeGreaterThanOrEqual(900);
    expect(flightDuration(1e9)).toBeLessThanOrEqual(2400);
    let last = -1;
    for (let i = 0; i <= 20; i++) {
      const e = easeInOutCubic(i / 20);
      expect(e).toBeGreaterThanOrEqual(last);
      last = e;
    }
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
    expect(sameTransform({ k: 2, x: 5, y: 5 }, { k: 2, x: 5.2, y: 5 })).toBe(true);
    expect(sameTransform({ k: 2, x: 5, y: 5 }, { k: 3, x: 5, y: 5 })).toBe(false);
  });
});


/* ───────────────────────── Encuadres: coordenadas solo desde 6I ───────────────────────── */

describe('encuadres de cámara: ninguna coordenada escrita en el código', () => {
  it('el código de encuadres no trae coordenadas ni nombres de lugar: todo sale de los destinos 6I', () => {
    const src = readFileSync(resolve(__dirname, '../src/story/frames.ts'), 'utf8');
    expect(src).not.toMatch(/-?\d{1,3}\.\d{3,}/); // ningún decimal de coordenada
    expect(src).not.toMatch(/FRAME_SPECS|matchUnits|reference-units|Pilar|Malvinas|Santa Fe/); // desaparecieron los encuadres de 6A por coincidencia de nombres
  });

  it('la vista general no tiene encuadre y un punto 6I se centra en la zona libre y acerca', () => {
    expect(resolveFocus({ kind: 'overview' })).toBeNull();
    const proj = makeProjection(1400, 900, 24);
    const ins = { top: 70, right: 70, bottom: 130, left: 640 };
    const f = resolveFocus({ kind: 'point', pointId: 'x', center: [-58.9, -34.46], radiusDeg: 2.1, ring: true, placeLabel: 'Pilar', sub: 'referencia actual', basis: 'prueba', clase: 'referencia_contextual' })!;
    const t = focusTransform(f, proj, 1400, 900, ins);
    const c = proj(f.center)!;
    const fr = freeRegion(1400, 900, ins);
    expect(t.x + t.k * c[0]).toBeCloseTo(fr.cx, 4);
    expect(t.y + t.k * c[1]).toBeCloseTo(fr.cy, 4);
    const overview = fitBounds([[0, 0], [1400, 900]], 1400, 900, ins);
    expect(t.k).toBeGreaterThan(overview.k * 3);
    // una ventana más ancha acerca menos
    const wide = focusTransform({ ...f, radiusDeg: 9 }, proj, 1400, 900, ins);
    expect(wide.k).toBeLessThan(t.k / 3);
  });
});

/* ───────────────────────── Contorno exterior (rendimiento sin inventar geometría) ───────────────────────── */

describe('contorno exterior de la capa de referencia', () => {
  const sq = (x: number, y: number, nombre: string, marco = 'continental_o_proximo'): any => ({
    type: 'Feature', properties: { nombre, marco },
    geometry: { type: 'Polygon', coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] },
  });

  it('dos unidades contiguas se funden en un solo contorno; el lado compartido desaparece', () => {
    const rings = outerRings([sq(0, 0, 'a'), sq(1, 0, 'b')]);
    expect(rings).toHaveLength(1);
    const c = rings[0]!.coords;
    expect(c[0]).toEqual(c.at(-1));
    const xs = c.map((p) => p[0]);
    expect(Math.min(...xs)).toBe(0);
    expect(Math.max(...xs)).toBe(2);
    // el lado compartido (1,0)–(1,1) no es una arista del contorno
    const edges = c.slice(1).map((p, i) => [c[i]!, p] as const);
    expect(edges.some(([p, q]) => p[0] === 1 && q[0] === 1 && Math.abs(p[1] - q[1]) === 1 && Math.min(p[1], q[1]) === 0)).toBe(false);
    expect(edges).toHaveLength(6);
  });

  it('un hueco entre unidades queda como anillo propio (no se rellena) y el rótulo de marco se conserva', () => {
    const ring = [[0, 0], [3, 0], [3, 3], [0, 3], [0, 0]];
    const hole = [[1, 1], [1, 2], [2, 2], [2, 1], [1, 1]];
    const donut: any = { type: 'Feature', properties: { marco: 'continental_o_proximo' }, geometry: { type: 'Polygon', coordinates: [ring, hole] } };
    const rings = outerRings([donut, sq(10, 10, 'isla', 'insular_o_antartico')]);
    expect(rings).toHaveLength(3);
    expect(rings.filter((r) => r.marco === 'insular_o_antartico')).toHaveLength(1);
    const filled: any = sq(1, 1, 'relleno');
    expect(outerRings([donut, filled]).filter((r) => r.coords.some((p) => p[0] === 1.5))).toHaveLength(0);
    expect(outerRings([donut, filled])).toHaveLength(1); // el hueco rellenado ya no es borde
  });

  it('con la base real de 1869: todos los anillos cierran y ningún lado de un anillo es una división interior', () => {
    const t0 = performance.now();
    const rings = outerRings(ref1869.features);
    const ms = performance.now() - t0;
    expect(rings.length).toBeGreaterThan(5);
    for (const r of rings) expect(r.coords[0]).toEqual(r.coords.at(-1));
    const vertices = rings.reduce((n, r) => n + r.coords.length, 0);
    const all = ref1869.features.reduce((n, f) => n + JSON.stringify((f.geometry as any).coordinates).split('],[').length, 0);
    expect(vertices).toBeLessThan(all / 3); // mucho menos trazado que las unidades por separado
    expect(ms).toBeLessThan(1500);
    // todo vértice del contorno pertenece a alguna unidad de la base (no se crea ningún punto)
    const keys = new Set<string>();
    const walk = (c: any): void => (typeof c[0] === 'number' ? void keys.add(`${c[0].toFixed(5)},${c[1].toFixed(5)}`) : c.forEach(walk));
    for (const f of ref1869.features) walk((f.geometry as any).coordinates);
    for (const r of rings) for (const p of r.coords) expect(keys.has(`${p[0].toFixed(5)},${p[1].toFixed(5)}`)).toBe(true);
    const proj = makeProjection(1000, 800, 24);
    const d = ringsToPath(rings, (p) => proj(p) as [number, number] | null);
    expect(d.startsWith('M')).toBe(true);
    expect((d.match(/Z/g) ?? []).length).toBe(rings.length);
  });
});


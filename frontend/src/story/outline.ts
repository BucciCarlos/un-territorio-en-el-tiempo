/**
 * Contorno exterior de la capa de referencia (Fase 6A).
 *
 * Las unidades de la base censal comparten sus lados exactamente. Un lado que pertenece a una sola unidad es borde exterior
 * (costa, límite del país actual o hueco de la base); uno compartido por dos unidades es una división interior y se elimina.
 * Se obtiene así el MISMO contorno que dibujan las unidades, sin dibujar ninguna división interior y con ~4 veces menos vértices
 * (el trazado de contornos es lo más caro del mapa). No se calcula ni se inventa geometría: solo se descartan lados compartidos.
 */
import type { Feature, Position } from 'geojson';

export interface OutlineRing {
  coords: Array<[number, number]>;
  marco: string;
}

const KEY_DIGITS = 5; // ≈ 1 m: tolerancia para reconocer un vértice compartido

function* polygonRings(f: Feature): Generator<Position[]> {
  const g = f.geometry;
  if (!g) return;
  if (g.type === 'Polygon') yield* g.coordinates;
  else if (g.type === 'MultiPolygon') for (const poly of g.coordinates) yield* poly;
}

export function outerRings(features: Feature[]): OutlineRing[] {
  const ids = new Map<string, number>();
  const pts: Array<[number, number]> = [];
  const vid = (p: Position) => {
    const k = `${p[0]!.toFixed(KEY_DIGITS)},${p[1]!.toFixed(KEY_DIGITS)}`;
    let id = ids.get(k);
    if (id === undefined) {
      id = pts.length;
      ids.set(k, id);
      pts.push([p[0]!, p[1]!]);
    }
    return id;
  };

  // lado (par ordenado de vértices) → cuántas veces aparece y a qué marco pertenece
  const seen = new Map<string, { a: number; b: number; n: number; marco: string }>();
  for (const f of features) {
    const marco = String((f.properties as { marco?: string } | null)?.marco ?? '');
    for (const ring of polygonRings(f)) {
      for (let i = 0; i + 1 < ring.length; i++) {
        const a = vid(ring[i]!);
        const b = vid(ring[i + 1]!);
        if (a === b) continue;
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        const cur = seen.get(k);
        if (cur) cur.n += 1;
        else seen.set(k, { a, b, n: 1, marco });
      }
    }
  }

  const edges = [...seen.values()].filter((e) => e.n === 1);
  const adj = new Map<number, number[]>();
  edges.forEach((e, i) => {
    for (const v of [e.a, e.b]) {
      const l = adj.get(v);
      if (l) l.push(i);
      else adj.set(v, [i]);
    }
  });
  const used = new Array<boolean>(edges.length).fill(false);
  const rings: OutlineRing[] = [];
  for (let i0 = 0; i0 < edges.length; i0++) {
    if (used[i0]) continue;
    used[i0] = true;
    const first = edges[i0]!;
    const chain = [first.a, first.b];
    let cur = first.b;
    while (cur !== chain[0]) {
      const nextIdx = (adj.get(cur) ?? []).find((j) => !used[j]);
      if (nextIdx === undefined) break;
      used[nextIdx] = true;
      const e = edges[nextIdx]!;
      cur = e.a === cur ? e.b : e.a;
      chain.push(cur);
    }
    if (chain.length >= 4 && chain[0] === chain[chain.length - 1]) {
      rings.push({ coords: chain.map((v) => pts[v]!), marco: first.marco });
    }
  }
  return rings;
}

/** Trazado SVG de anillos ya proyectados (`project` devuelve px o `null`). */
export function ringsToPath(rings: OutlineRing[], project: (p: [number, number]) => [number, number] | null): string {
  const out: string[] = [];
  for (const r of rings) {
    const parts: string[] = [];
    for (const c of r.coords) {
      const p = project(c);
      if (p) parts.push(`${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
    }
    if (parts.length >= 3) out.push(`M${parts.join('L')}Z`);
  }
  return out.join('');
}

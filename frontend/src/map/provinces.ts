/**
 * Líneas provinciales ACTUALES de referencia, derivadas de las unidades de la base censal (Fase 6H).
 *
 * Cada unidad de la base lleva la provincia ACTUAL a la que hoy pertenece (`prov_cod`). Un lado compartido por dos
 * unidades de provincias distintas es un tramo del límite provincial actual. No se agrega ninguna geometría nueva:
 * se reutilizan lados que ya existen en la base. NO son divisiones de la época del corte ni del hecho que se cuenta.
 */
import type { Feature, Position } from 'geojson';

export type Polyline = Array<[number, number]>;

function* rings(f: Feature): Generator<Position[]> {
  const g = f.geometry;
  if (!g) return;
  if (g.type === 'Polygon') yield* g.coordinates;
  else if (g.type === 'MultiPolygon') for (const p of g.coordinates) yield* p;
}

const DIGITS = 5;

export function provincialLines(features: Feature[]): Polyline[] {
  const ids = new Map<string, number>();
  const pts: Array<[number, number]> = [];
  const vid = (p: Position) => {
    const k = `${p[0]!.toFixed(DIGITS)},${p[1]!.toFixed(DIGITS)}`;
    let id = ids.get(k);
    if (id === undefined) {
      id = pts.length;
      ids.set(k, id);
      pts.push([p[0]!, p[1]!]);
    }
    return id;
  };
  // lado → provincias que lo usan (como máximo se guardan dos)
  const seen = new Map<string, { a: number; b: number; provs: string[] }>();
  for (const f of features) {
    const prov = String((f.properties as { prov_cod?: string } | null)?.prov_cod ?? '');
    for (const ring of rings(f)) {
      for (let i = 0; i + 1 < ring.length; i++) {
        const a = vid(ring[i]!);
        const b = vid(ring[i + 1]!);
        if (a === b) continue;
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        const cur = seen.get(k);
        if (cur) cur.provs.push(prov);
        else seen.set(k, { a, b, provs: [prov] });
      }
    }
  }
  const edges = [...seen.values()].filter((e) => e.provs.length === 2 && e.provs[0] !== e.provs[1]);
  const adj = new Map<number, number[]>();
  edges.forEach((e, i) => {
    for (const v of [e.a, e.b]) {
      const l = adj.get(v);
      if (l) l.push(i);
      else adj.set(v, [i]);
    }
  });
  const used = new Array<boolean>(edges.length).fill(false);
  const lines: Polyline[] = [];
  const walk = (start: number, firstEdge: number) => {
    used[firstEdge] = true;
    const e0 = edges[firstEdge]!;
    const chain = [start, e0.a === start ? e0.b : e0.a];
    for (;;) {
      const cur = chain[chain.length - 1]!;
      const nxt = (adj.get(cur) ?? []).find((j) => !used[j]);
      if (nxt === undefined) break;
      used[nxt] = true;
      const e = edges[nxt]!;
      chain.push(e.a === cur ? e.b : e.a);
    }
    lines.push(chain.map((v) => pts[v]!));
  };
  // primero desde los extremos (grado ≠ 2: cruces y puntas), después los lazos cerrados
  for (const [v, list] of adj) if (list.length !== 2) for (const j of list) if (!used[j]) walk(v, j);
  for (let j = 0; j < edges.length; j++) if (!used[j]) walk(edges[j]!.a, j);
  return lines;
}

export function polylinesToPath(lines: Polyline[], project: (p: [number, number]) => [number, number] | null): string {
  const out: string[] = [];
  for (const l of lines) {
    const parts: string[] = [];
    for (const c of l) {
      const p = project(c);
      if (p) parts.push(`${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
    }
    if (parts.length >= 2) out.push(`M${parts.join('L')}`);
  }
  return out.join('');
}

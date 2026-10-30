import type { AttributionDoc, AdminCategory } from '../domain/jurisdictions';
import { DISPLAY_TOLERANCE, MIN_COMPONENT_AREA, MIN_COMPONENT_SPAN } from './territorialDisplay';

type Pt = [number, number];
type Project = (p: Pt) => Pt | null;

/** Douglas–Peucker en coordenadas de PANTALLA de la proyección base (como 7T-E): el zoom transforma este dibujo, no lo recalcula. */
export function simplifyScreen(points: Pt[], tolerance = DISPLAY_TOLERANCE): Pt[] {
  if (points.length < 4) return points;
  const keep = new Set([0, points.length - 1]);
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = points[a]!;
    const [bx, by] = points[b]!;
    const dx = bx - ax, dy = by - ay, den = dx * dx + dy * dy;
    let err = tolerance * tolerance, at = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i]!;
      const t = den ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / den)) : 0;
      const d = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2;
      if (d > err) { err = d; at = i; }
    }
    if (at >= 0) { keep.add(at); stack.push([a, at], [at, b]); }
  }
  return [...keep].sort((p, q) => p - q).map((i) => points[i]!);
}

const projectAll = (coords: number[][], project: Project): Pt[] | null => {
  const out: Pt[] = [];
  for (const c of coords) { const p = project([c[0]!, c[1]!]); if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null; out.push(p); }
  return out;
};
const ringArea = (pts: Pt[]) => { let a = 0; for (let i = 1; i < pts.length; i++) a += pts[i - 1]![0] * pts[i]![1] - pts[i]![0] * pts[i - 1]![1]; return Math.abs(a / 2); };
const bbox = (pts: Pt[]) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { w: x1 - x0, h: y1 - y0 }; };
const fmt = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

export interface GroupShape { id: string; d: string; label: { at: Pt; size: number } | null }
export type ArcStyle = 'firme' | 'territorial' | 'abierta';
/** Línea entre dos jurisdicciones: sólida entre provincias o jurisdicciones especiales, arena si interviene un territorio nacional, discontinua si interviene un espacio reclamado o una referencia estadística. */
export function arcStyle(a: AdminCategory, b: AdminCategory): ArcStyle {
  if (a === 'territorio_reclamado' || b === 'territorio_reclamado' || a === 'referencia_estadistica' || b === 'referencia_estadistica') return 'abierta';
  if (a === 'territorio_nacional' || b === 'territorio_nacional') return 'territorial';
  return 'firme';
}

/** E19 · líneas compartidas compatibles con los rellenos dibujados: una línea se traza solo si sus DOS lados se dibujan (contrato parcial-v1). */
export function arcosDibujables<T extends { a: string; b: string }>(arcos: readonly T[], grupos: ReadonlySet<string> | null): T[] {
  return grupos ? arcos.filter((x) => grupos.has(x.a) && grupos.has(x.b)) : [...arcos];
}

/**
 * Trazados generalizados de una atribución: rellenos por grupo y líneas compartidas por estilo. El contorno exterior NO se traza: es el contorno actual.
 * E19: con `grupos` (contrato parcial) solo se dibujan esos rellenos y las líneas entre dos grupos dibujados; sin él (marco completo), todo el archivo.
 */
export function buildAttributionPaths(doc: AttributionDoc, project: Project, grupos: ReadonlySet<string> | null = null): { groups: GroupShape[]; arcs: Record<ArcStyle, string> } {
  const groups: GroupShape[] = doc.features.filter((f) => !grupos || grupos.has(f.properties.id)).map((f) => {
    const parts: Array<{ rings: Pt[][]; area: number; span: number; w: number; h: number }> = [];
    for (const poly of f.geometry.coordinates) {
      const rings = poly.map((r) => projectAll(r, project));
      if (rings.some((r) => !r)) continue;
      const outer = rings[0]!;
      const bb = bbox(outer);
      parts.push({ rings: rings as Pt[][], area: ringArea(outer), span: Math.max(bb.w, bb.h), w: bb.w, h: bb.h });
    }
    if (!parts.length) return { id: f.properties.id, d: '', label: null };
    const largest = parts.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
    const kept = parts.filter((p) => p === largest || (p.span >= MIN_COMPONENT_SPAN && p.area >= MIN_COMPONENT_AREA));
    const d = kept.map((p) => p.rings.map((r) => fmt(simplifyScreen(r)) + 'Z').join('')).join('');
    const at = f.properties.rotuloEn ? project(f.properties.rotuloEn) : null;
    return { id: f.properties.id, d, label: at ? { at, size: Math.min(largest.w, largest.h) } : null };
  });
  const cat = new Map(doc.features.map((f) => [f.properties.id, f.properties.categoria]));
  const parts: Record<ArcStyle, string[]> = { firme: [], territorial: [], abierta: [] };
  for (const a of arcosDibujables(doc.arcos, grupos)) {
    const pts = projectAll(a.p, project);
    if (!pts || pts.length < 2) continue;
    parts[arcStyle(cat.get(a.a)!, cat.get(a.b)!)].push(fmt(simplifyScreen(pts)));
  }
  return { groups, arcs: { firme: parts.firme.join(''), territorial: parts.territorial.join(''), abierta: parts.abierta.join('') } };
}

/* ───────── límites actuales sin duplicar los trazos históricos ───────── */
const segDist2 = (p: Pt, a: Pt, b: Pt) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], den = dx * dx + dy * dy;
  const t = den ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / den)) : 0;
  return (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
};

/** Tolerancia (grados) con que un tramo actual se considera dibujado ya por una línea histórica: ≈ 1,3 km. Es una decisión de DIBUJO: no afirma que el límite de la época fuera el actual. */
export const COINCIDENCE_TOLERANCE_DEG = 0.012;

/**
 * Tramos de los límites actuales que NO caen sobre una línea de atribución del corte. Lo que cae encima ya está dibujado por la capa histórica (se dibuja una sola vez).
 * Devuelve también cuántos tramos se omitieron, para informarlo.
 */
export function currentLinesNotDrawn(lines: Pt[][], arcs: Array<{ p: Array<[number, number]> }>, tolerance = COINCIDENCE_TOLERANCE_DEG): { lines: Pt[][]; omittedSegments: number; totalSegments: number } {
  const cell = 0.1;
  const grid = new Map<string, Array<[Pt, Pt]>>();
  for (const a of arcs) for (let i = 0; i + 1 < a.p.length; i++) {
    const p = a.p[i]!, q = a.p[i + 1]!;
    for (let gx = Math.floor((Math.min(p[0], q[0]) - tolerance) / cell); gx <= Math.floor((Math.max(p[0], q[0]) + tolerance) / cell); gx++)
      for (let gy = Math.floor((Math.min(p[1], q[1]) - tolerance) / cell); gy <= Math.floor((Math.max(p[1], q[1]) + tolerance) / cell); gy++) {
        const k = `${gx},${gy}`;
        const list = grid.get(k);
        if (list) list.push([p, q]); else grid.set(k, [[p, q]]);
      }
  }
  const tol2 = tolerance * tolerance;
  const near = (pt: Pt) => (grid.get(`${Math.floor(pt[0] / cell)},${Math.floor(pt[1] / cell)}`) ?? []).some(([a, b]) => segDist2(pt, a, b) <= tol2);
  const out: Pt[][] = [];
  let omitted = 0, total = 0;
  for (const line of lines) {
    let cur: Pt[] = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i]!, b = line[i + 1]!;
      total++;
      const covered = near(a) && near(b) && near([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      if (covered) { omitted++; if (cur.length > 1) out.push(cur); cur = []; }
      else { if (!cur.length) cur.push(a); cur.push(b); }
    }
    if (cur.length > 1) out.push(cur);
  }
  return { lines: out, omittedSegments: omitted, totalSegments: total };
}

/** Líneas (lon/lat) → trazado de pantalla generalizado a 1 px. */
export function linesToPath(lines: Pt[][], project: Project): string {
  const out: string[] = [];
  for (const l of lines) { const pts = projectAll(l, project); if (pts && pts.length > 1) out.push(fmt(simplifyScreen(pts))); }
  return out.join('');
}

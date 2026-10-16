/**
 * Disposición en pantalla de los lugares indígenas (7B-2): proyecta, agrupa los que se superponen y coloca rótulos sin pisar controles, ciudades ni otras fichas.
 * Presentación pura: recibe posiciones ya proyectadas por el mapa y nunca trae coordenadas propias.
 */
import type { IndigenousCategory } from '../domain/places';
import { clusterPoints } from '../domain/indigenous';
import type { Box, ViewRect } from './placesLayout';

export interface SiteMarker {
  id: string;
  name: string;
  at: [number, number];
  category: IndigenousCategory;
  /** Visible solo por la exploración (sin período verificado para esta escena). */
  explore: boolean;
  sensitive: boolean;
}
export interface PlacedSite { marker: SiteMarker; x: number; y: number; label: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' } | null }
export interface PlacedCluster { ids: string[]; names: string[]; x: number; y: number }

const hits = (boxes: Box[], b: Box) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);

export function layoutSites(input: {
  markers: SiteMarker[];
  at: (lonlat: [number, number]) => [number, number] | null;
  obstacles: Box[];
  boxes: Box[];
  view: ViewRect;
  compact: boolean;
}): { singles: PlacedSite[]; clusters: PlacedCluster[]; boxes: Box[] } {
  const { markers, at, obstacles, view } = input;
  const boxes: Box[] = [...input.boxes];
  const inView = (x: number, y: number, m = 8) => x >= view.left - m && x <= view.right + m && y >= view.top - m && y <= view.bottom + m;
  const covered = (x: number, y: number) => obstacles.some((o) => x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3]);
  const pts = markers.flatMap((m) => {
    const p = at(m.at);
    return p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && inView(p[0], p[1]) && !covered(p[0], p[1]) ? [{ id: m.id, x: p[0], y: p[1], m }] : [];
  });
  const groups = clusterPoints(pts, input.compact ? 30 : 24);
  const clusters: PlacedCluster[] = [];
  const singles: PlacedSite[] = [];
  const reserved = new Map<string, Box>();
  for (const g of groups) {
    const r = g.items.length > 1 ? 13 : 9;
    const b: Box = [g.x - r, g.y - r, g.x + r, g.y + r];
    reserved.set(g.ids.join('|'), b);
    boxes.push(b);
  }
  for (const g of groups) {
    const key = g.ids.join('|');
    if (g.items.length > 1) { clusters.push({ ids: g.ids, names: g.items.map((i) => i.m.name), x: g.x, y: g.y }); continue; }
    const { x, y, m } = g.items[0]!;
    const w = m.name.length * 6.6 + 10;
    const tries: Array<{ dx: number; dy: number; anchor: 'start' | 'end' | 'middle'; box: Box }> = [
      { dx: 12, dy: 4, anchor: 'start', box: [x + 11, y - 10, x + 12 + w, y + 9] },
      { dx: -12, dy: 4, anchor: 'end', box: [x - 12 - w, y - 10, x - 11, y + 9] },
      { dx: 0, dy: -13, anchor: 'middle', box: [x - w / 2, y - 28, x + w / 2, y - 11] },
      { dx: 0, dy: 23, anchor: 'middle', box: [x - w / 2, y + 11, x + w / 2, y + 28] },
      { dx: 12, dy: 22, anchor: 'start', box: [x + 11, y + 8, x + 12 + w, y + 27] },
      { dx: 12, dy: -10, anchor: 'start', box: [x + 11, y - 28, x + 12 + w, y - 9] },
      { dx: -12, dy: 22, anchor: 'end', box: [x - 12 - w, y + 8, x - 11, y + 27] },
      { dx: -12, dy: -10, anchor: 'end', box: [x - 12 - w, y - 28, x - 11, y - 9] },
    ];
    const others = boxes.filter((b) => b !== reserved.get(key));
    const ok = tries.find((t) => t.box[0] >= view.left && t.box[2] <= view.right && t.box[1] >= view.top - 6 && t.box[3] <= view.bottom + 6 && !hits(others, t.box));
    if (ok) boxes.push(ok.box);
    singles.push({ marker: m, x, y, label: ok ? { dx: ok.dx, dy: ok.dy, anchor: ok.anchor } : null });
  }
  return { singles, clusters, boxes };
}

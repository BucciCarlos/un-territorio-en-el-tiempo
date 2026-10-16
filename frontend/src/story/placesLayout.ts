/**
 * Disposición en pantalla de las localizaciones (7B-1): marcadores de referencias de hoy, rótulos de región del estado actual y de los demás estados de
 * la secuencia. Es PRESENTACIÓN pura (sin coordenadas propias): recibe posiciones ya proyectadas y evita pisar controles, marcadores y rótulos.
 */
import type { PlaceGlyph, PlaceTag, PlaceView } from '../domain/places';

/** Lo que el mapa dibuja de las localizaciones de la escena (datos del catálogo ya resueltos; el mapa no trae coordenadas propias). */
export interface PlaceLayerData { glyphs: PlaceGlyph[]; tags: PlaceTag[]; river: PlaceView['highlightRiver'] | null }

export type Box = [number, number, number, number];
export interface ViewRect { left: number; top: number; right: number; bottom: number }
export interface PlacedMarker { glyph: PlaceGlyph; p: [number, number]; label: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' } | null }
export interface PlacedTag { tag: PlaceTag; x: number; y: number; box: Box; /** Subtítulo en una o dos líneas (pantallas angostas). */ lines: string[] }

const hits = (boxes: Box[], b: Box) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);

export function layoutPlaces(input: {
  glyphs: PlaceGlyph[];
  tags: PlaceTag[];
  at: (lonlat: [number, number]) => [number, number] | null;
  /** Zonas tapadas por la interfaz. */
  obstacles: Box[];
  /** Todo lo ya ocupado (obstáculos, ciudades y sus rótulos). */
  boxes: Box[];
  view: ViewRect;
  /** Pantalla angosta: la ficha actual usa letras menores y subtítulo en dos líneas. */
  compact?: boolean;
  /** Rótulo del cauce actual resaltado: posición del vértice más cercano a la región y texto. */
  river?: { at: [number, number] | null; label: string };
}): { markers: PlacedMarker[]; tags: PlacedTag[]; river: { x: number; y: number; anchor: 'start' | 'end' } | null; boxes: Box[] } {
  const { glyphs, tags, at, obstacles, view } = input;
  const boxes: Box[] = [...input.boxes];
  const inView = (x: number, y: number, m = 8) => x >= view.left - m && x <= view.right + m && y >= view.top - m && y <= view.bottom + m;
  const covered = (x: number, y: number) => obstacles.some((o) => x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3]);

  const markers: PlacedMarker[] = [];
  const pts = glyphs.flatMap((g) => {
    const p = g.at ? at(g.at) : null;
    return p && inView(p[0], p[1]) && !covered(p[0], p[1]) ? [{ g, p }] : [];
  });
  const reserved = new Map<(typeof pts)[number], Box>();
  for (const pt of pts) { const b: Box = [pt.p[0] - 7, pt.p[1] - 7, pt.p[0] + 7, pt.p[1] + 7]; reserved.set(pt, b); boxes.push(b); }
  for (const pt of pts) {
    const { g, p } = pt;
    const w = (g.label.length + (g.kind === 'referencia_contemporanea' ? 9 : 0)) * 6.4 + 8;
    const tries: Array<{ dx: number; dy: number; anchor: 'start' | 'end' | 'middle'; box: Box }> = [
      { dx: 10, dy: 4, anchor: 'start', box: [p[0] + 9, p[1] - 10, p[0] + 10 + w, p[1] + 9] },
      { dx: -10, dy: 4, anchor: 'end', box: [p[0] - 10 - w, p[1] - 10, p[0] - 9, p[1] + 9] },
      { dx: 0, dy: -12, anchor: 'middle', box: [p[0] - w / 2, p[1] - 26, p[0] + w / 2, p[1] - 9] },
      { dx: 0, dy: 21, anchor: 'middle', box: [p[0] - w / 2, p[1] + 9, p[0] + w / 2, p[1] + 26] },
      { dx: 10, dy: 21, anchor: 'start', box: [p[0] + 9, p[1] + 7, p[0] + 10 + w, p[1] + 26] },
      { dx: 10, dy: -9, anchor: 'start', box: [p[0] + 9, p[1] - 27, p[0] + 10 + w, p[1] - 8] },
      { dx: -10, dy: 21, anchor: 'end', box: [p[0] - 10 - w, p[1] + 7, p[0] - 9, p[1] + 26] },
      { dx: -10, dy: -9, anchor: 'end', box: [p[0] - 10 - w, p[1] - 27, p[0] - 9, p[1] - 8] },
    ];
    // Un rótulo nunca sale de la zona libre del mapa (arriba, abajo ni a los lados): un marcador sin rótulo no se dibuja (no se sabría qué es; la referencia sigue en la lista del cajón).
    const ok = tries.find((t) => t.box[0] >= view.left && t.box[2] <= view.right && t.box[1] >= view.top - 6 && t.box[3] <= view.bottom + 6 && !hits(boxes.filter((b) => b !== reserved.get(pt)), t.box));
    if (!ok) { boxes.splice(boxes.indexOf(reserved.get(pt)!), 1); continue; }
    if (ok) boxes.push(ok.box);
    markers.push({ glyph: g, p, label: ok ? { dx: ok.dx, dy: ok.dy, anchor: ok.anchor } : null });
  }

  const placedTags: PlacedTag[] = [];
  const half = Math.min(view.right - view.left, view.bottom - view.top) / 2;
  const cur = tags.find((t) => t.current);
  if (cur) {
    const c = at(cur.at);
    if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
      const parts = cur.sub.split(' · ');
      // Variantes de la ficha actual: completa y, si no cabe, solo el título (el HUD ya nombra y explica el lugar). En pantallas angostas, si ninguna cabe, se omite.
      const variants = [input.compact ? [`${cur.interval} · ${parts[0]}`, ...parts.slice(1)] : [`${cur.interval} · ${cur.sub}`], ...(input.compact ? [[]] : [])] as string[][];
      let chosen: { box: Box; x: number; lines: string[] } | null = null;
      for (const lines of variants) {
        const w = Math.min(Math.max(cur.title.length * (input.compact ? 8.4 : 9.6), ...lines.map((l) => l.length * (input.compact ? 6.2 : 7.4))) + 20, view.right - view.left - 8);
        const h = lines.length === 0 ? (input.compact ? 20 : 30) : input.compact ? 62 : 52;
        const x = Math.max(view.left + w / 2 + 4, Math.min(view.right - w / 2 - 4, c[0]));
        // Posiciones preferidas (arriba y abajo del centro de la región) y, solo si ninguna cabe, cualquier franja libre de la zona del mapa, de la más cercana a la preferida a la más lejana.
        const box = (y: number): Box => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
        const fits = (bx: Box) => bx[1] >= view.top && bx[3] <= view.bottom && !hits(boxes, bx);
        const pref = [-0.55, 0.55, -0.8, 0.8, -0.3, 0.3].map((f) => box(c[1] + f * half));
        let pick = pref.find(fits);
        if (!pick) {
          const scan: number[] = [];
          for (let y = view.top + h / 2; y <= view.bottom - h / 2; y += 3) scan.push(y);
          scan.sort((a, b2) => Math.abs(a - (c[1] - 0.55 * half)) - Math.abs(b2 - (c[1] - 0.55 * half)));
          pick = scan.map(box).find(fits);
        }
        if (pick) { chosen = { box: pick, x, lines }; break; }
        if (!input.compact && !chosen) chosen = { box: pref[0]!, x, lines }; // en escritorio la ficha actual siempre se muestra
      }
      if (chosen) {
        boxes.push(chosen.box);
        placedTags.push({ tag: cur, x: chosen.x, y: (chosen.box[1] + chosen.box[3]) / 2, box: chosen.box, lines: chosen.lines });
      }
    }
  }
  // El rótulo del cauce actual prueba cuatro posiciones junto a su vértice y se omite si todas pisan algo.
  let riverOut: { x: number; y: number; anchor: 'start' | 'end' } | null = null;
  if (input.river?.at && inView(input.river.at[0], input.river.at[1])) {
    const [x, y] = input.river.at;
    const w = input.river.label.length * 6.4 + 8;
    const tries: Array<{ x: number; y: number; anchor: 'start' | 'end'; box: Box }> = [];
    for (const dy of [-8, 18, -34, 44, -60, 70]) for (const side of [1, -1] as const) {
      const bx = side === 1 ? [x + 11, x + 12 + w] : [x - 12 - w, x - 11];
      tries.push({ x: x + side * 12, y: y + dy, anchor: side === 1 ? 'start' : 'end', box: [bx[0]!, y + dy - 14, bx[1]!, y + dy + 4] });
    }
    const ok = tries.find((t) => t.box[0] >= view.left && t.box[2] <= view.right && !hits(boxes, t.box));
    if (ok) { boxes.push(ok.box); riverOut = { x: ok.x, y: ok.y, anchor: ok.anchor }; }
  }

  for (const tag of tags.filter((t) => !t.current)) {
    const c = at(tag.at);
    if (!c || !inView(c[0], c[1], -12)) continue;
    const w = (tag.short.length + tag.interval.length + 3) * 6.6 + 12;
    const box: Box = [c[0] - w / 2, c[1] - 9, c[0] + w / 2, c[1] + 9];
    if (hits(boxes, box)) continue;
    boxes.push(box);
    placedTags.push({ tag, x: c[0], y: c[1], box, lines: [] });
  }
  return { markers, tags: placedTags, river: riverOut, boxes };
}

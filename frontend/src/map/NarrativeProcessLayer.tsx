import { PROCESS_LABEL, type NarrativeProcess } from '../story/mapa/narrativeProcesses';
import type { Box } from './historicalLayout';
import { useId } from 'react';
import { schematicArc } from './historicalLayout';

export interface ProcessMark { process: NarrativeProcess; events: string[]; x: number; y: number; direction: [number, number]; showDirection: boolean; glyphOffset: [number, number]; label: { x: number; y: number; box: Box } | null; transferLabel?: { x: number; y: number } }
const intersects = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/** Signos de tamaño gráfico anclados mediante la proyección/cámara vigente. No son geometrías históricas. */
export function layoutProcesses(plan: readonly NarrativeProcess[], at: (p: [number, number]) => [number, number] | null, obstacles: Box[], view: Box, compact: boolean, occupied: Box[] = []): { marks: ProcessMark[]; boxes: Box[] } {
  const boxes = [...obstacles, ...occupied];
  const initialBoxes = boxes.length;
  const marks: ProcessMark[] = [];
  const seen = new Map<string, ProcessMark>();
  const positions = new Map<string, number>();
  let labels = 0;
  // Los rótulos y la aclaración tampoco pueden pisar los extremos del traslado.
  for (const process of plan.filter(p => p.sequenceSeat)) {
    const p = at(process.anchor);
    if (p) boxes.push([p[0] - 29, p[1] - 29, p[0] + 29, p[1] + 29]);
  }
  for (const process of plan) {
    const key = `${process.anchor.map((v) => v.toFixed(6)).join(',')}:${process.family}`;
    const previous = seen.get(key);
    if (previous) { if (!previous.events.includes(process.eventId)) previous.events.push(process.eventId); continue; }
    const p = at(process.anchor);
    if (!p || !p.every(Number.isFinite) || p[0] < view[0] || p[0] > view[2] || p[1] < view[1] || p[1] > view[3] || obstacles.some((o) => p[0] > o[0] && p[0] < o[2] && p[1] > o[1] && p[1] < o[3])) continue;
    // La derivada local orienta el signo hacia el espacio marítimo oriental. No es un origen geográfico.
    const east = at([process.anchor[0] + 0.01, process.anchor[1]]);
    const length = east ? Math.hypot(east[0] - p[0], east[1] - p[1]) : 1;
    let direction: [number, number] = east && length ? [(east[0] - p[0]) / length, (east[1] - p[1]) / length] : [1, 0];
    if(process.landDirection) {
      const north=at([process.anchor[0],process.anchor[1]+0.01]);
      if(north) { const dx=north[0]-p[0]+(process.landDirection==='hacia_chile'?direction[0]*length:0),dy=north[1]-p[1]+(process.landDirection==='hacia_chile'?direction[1]*length:0);const n=Math.hypot(dx,dy);if(n)direction=[dx/n,dy/n]; }
    }
    const dirPoints = [[39, -25], [135, -25], [135, -11], [39, -11]].map(([d, n]) => [p[0] + direction[0] * d! - direction[1] * n!, p[1] + direction[1] * d! + direction[0] * n!]);
    const directionBox: Box = [Math.min(...dirPoints.map((q) => q[0]!)), Math.min(...dirPoints.map((q) => q[1]!)), Math.max(...dirPoints.map((q) => q[0]!)), Math.max(...dirPoints.map((q) => q[1]!))];
    const showDirection = !!(process.maritimeDirection || process.landDirection) && directionBox[0] >= view[0] && directionBox[1] >= view[1] && directionBox[2] <= view[2] && directionBox[3] <= view[3] && !obstacles.some((o) => intersects(directionBox, o));
    const title = process.maritimeDirection ? process.label : `${PROCESS_LABEL[process.family]} · ${process.label}`;
    const width = Math.max(title.length * 7.1, process.precision.length * 6.1);
    let label: ProcessMark['label'] = null;
    if (labels < (compact ? 1 : plan.length > 4 ? 2 : 3)) {
      const candidates = process.sequenceSeat
        ? [52, -72, 88, -108, 124, -144].flatMap(dy => [32, -width - 32, -width / 2, view[0] + 8 - p[0], view[2] - width - 8 - p[0]].map(dx => [dx, dy]))
        : [[28, 42], [28, -52], [-width - 28, 42], [-width - 28, -52], [-width / 2, 67]];
      if (process.sequenceSeat) {
        // Respaldo de composición: buscar una franja libre sin desplazar el ancla.
        for (let y = view[1] + 20; y <= view[3] - 25; y += 16) {
          for (const x of [view[0] + 8, view[2] - width - 8]) candidates.push([x - p[0], y - p[1]]);
        }
      }
      for (const [dx, dy] of candidates) {
        const x = p[0] + dx!, y = p[1] + dy!;
        const box: Box = [x - 5, y - 16, x + width + 5, y + 25];
        if (box[0] >= view[0] && box[2] <= view[2] && box[1] >= view[1] && box[3] <= view[3] && !boxes.some((o) => intersects(box, o))) { label = { x, y, box }; boxes.push(box); labels++; break; }
      }
    }
    const position = process.anchor.map((v) => v.toFixed(6)).join(',');
    const slot = positions.get(position) ?? 0; positions.set(position, slot + 1);
    const glyphOffset: [number, number] = process.regional ? [slot * 18, 0] : slot % 2 ? [-22, -21] : [22, -21];
    const mark = { process, events: [process.eventId], x: p[0], y: p[1], direction, showDirection, glyphOffset, label };
    marks.push(mark); seen.set(key, mark);
  }
  // El vínculo y su aclaración participan de la misma composición que los rótulos.
  for (const mark of marks) {
    const target = marks.find(t => t.process.anchorId === mark.process.sequenceSeat?.linkTo);
    const arc = target && schematicArc([mark.x, mark.y], [target.x, target.y], true);
    if (!arc) continue;
    for (const [dx, dy] of [[0, -18], [0, 26], [-130, 0], [130, 0], [0, -48], [0, 54], [0, -76], [0, 80], [0, 110], [0, 140]]) {
      const x = arc.mid[0] + dx!, y = arc.mid[1] + dy!;
      const box: Box = [x - 118, y - 14, x + 118, y + 6];
      if (box[0] >= view[0] && box[2] <= view[2] && box[1] >= view[1] && box[3] <= view[3] && !boxes.some(o => intersects(box, o))) {
        mark.transferLabel = { x, y }; boxes.push(box); break;
      }
    }
  }
  return { marks, boxes: boxes.slice(initialBoxes) };
}
const GLYPHS = {
  exploracion: 'M-9 3 Q-5 -1 -1 3 T7 3 M-9 8 Q-5 4 -1 8 T7 8 M0 -9 V-1 M-5 -6 L0 -9 L5 -6',
  fundacion: 'M-7 7 H7 M-5 7 V-3 L0 -8 L5 -3 V7 M-2 7 V1 H2 V7',
  traslado: 'M-9 5 H-3 V-1 H3 V-7 H9 M4 -7 H9 V-2',
  red: 'M-7 -5 L7 -5 L0 7 L-7 -5 M-9 -7 H-5 V-3 H-9 Z M5 -7 H9 V-3 H5 Z M-2 5 H2 V9 H-2 Z',
  administracion: 'M-7 -2 H7 L0 -8 Z M-6 7 H6 M-4 6 V0 M0 6 V0 M4 6 V0',
  batalla: 'M-7 -7 L7 7 M7 -7 L-7 7 M-7 -2 L-2 -7 M7 -2 L2 -7',
  campana: 'M-9 6 H-2 V0 H5 V-6 M1 -6 H5 V-2',
  institucional: 'M-6 -8 H4 L7 -5 V8 H-6 Z M-3 -2 H4 M-3 2 H4',
  contemporaneo: 'M0 -8 L8 0 L0 8 L-8 0 Z',
  acontecimiento: 'M0 -8 L8 0 L0 8 L-8 0 Z',
};
export function NarrativeProcessLayer({ marks, existingGlyphs = new Set<string>(), clip, obstacles = [] }: { marks: ProcessMark[]; existingGlyphs?: ReadonlySet<string>; clip?: Box; obstacles?: Box[] }) {
  const maskId = `process-clip-${useId().replace(/:/g, '')}`;
  if (!marks.length) return null;
  return <g className="sx-processes" data-testid="narrative-processes" pointerEvents="none" aria-hidden="true">
    {clip && <defs><mask id={maskId} maskUnits="userSpaceOnUse" x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]}><rect x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]} fill="white" />{obstacles.map((o, i) => <rect key={i} x={o[0]} y={o[1]} width={Math.max(0, o[2] - o[0])} height={Math.max(0, o[3] - o[1])} fill="black" />)}</mask></defs>}
    <g mask={clip ? `url(#${maskId})` : undefined}>
    {marks.filter(m => m.process.sequenceSeat?.linkTo).map(m => {
      const target = marks.find(t => t.process.anchorId === m.process.sequenceSeat!.linkTo);
      const arc = target && schematicArc([m.x, m.y], [target.x, target.y], true);
      if (!arc) return null;
      return <g key={m.process.sequenceSeat!.linkId} className="sx-process-transfer" data-testid="schematic-transfer" data-link={m.process.sequenceSeat!.linkId} data-from={m.process.sequenceSeat!.id} data-to={target!.process.sequenceSeat!.id} data-ruta="ninguna">
        <title>Vínculo de traslado entre referencias aproximadas; no ruta geográfica exacta. Continuidad con Santiago discutida.</title>
        <path className="sx-process-transfer__line" d={arc.d} />
        <path className="sx-process-transfer__head" d={arc.head!} />
        {m.transferLabel && <text className="sx-process-transfer__label" x={m.transferLabel.x} y={m.transferLabel.y} textAnchor="middle">Traslado esquemático · no ruta exacta</text>}
      </g>;
    })}
    {marks.map(({ process: p, events, x, y, direction: [ux, uy], showDirection, glyphOffset, label }) => {
      const regional = p.regional;
      const r = regional ? 24 : 12;
      const corner = `M${-r + 9} ${-r} H${-r} V${-r + 9} M${r - 9} ${-r} H${r} V${-r + 9} M${-r + 9} ${r} H${-r} V${r - 9} M${r - 9} ${r} H${r} V${r - 9}`;
      const arrow = showDirection ? (() => {
        const pt = (d: number, n = 0) => `${x + ux * d - uy * n},${y + uy * d + ux * n}`;
        return `M${pt(135, -18)} L${pt(91, -18)} M${pt(76, -18)} L${pt(39, -18)} M${pt(49, -25)} L${pt(39, -18)} L${pt(49, -11)}`;
      })() : null;
      return <g key={p.id} data-testid="narrative-process" data-evento={p.eventId} data-eventos={events.join(' ')} data-familia={p.family} data-ancla={p.anchorId} data-regional={regional} data-ruta="ninguna" data-asiento={p.sequenceSeat?.id} data-asiento-previo={p.sequenceSeat?.previous}>
        <title>{PROCESS_LABEL[p.family]}: {p.label}. {p.precision}{events.length > 1 ? `. ${events.length} acontecimientos comparten esta referencia.` : ''}</title>
        <g transform={`translate(${x} ${y})`} data-testid="process-anchor"><path className="sx-process__corners" d={corner} />{!existingGlyphs.has(p.anchorId) && <g transform={`translate(${glyphOffset[0]} ${glyphOffset[1]})`}><path className="sx-process__glyph" d={GLYPHS[p.landDirection ? 'campana' : p.family]} /></g>}</g>
        {arrow && <path className="sx-process__direction" d={arrow} data-testid="illustrative-direction" data-esquema="direccion-sin-origen-geografico" data-medio={p.landDirection ? "terrestre" : "maritimo"} />}
        {p.sequenceSeat && label && (() => {
          const lx = Math.max(label.box[0], Math.min(label.box[2], x)), ly = Math.max(label.box[1], Math.min(label.box[3], y));
          return Math.hypot(lx - x, ly - y) > 58 ? <path className="sx-process__label-leader" d={`M${x} ${y} L${lx} ${ly}`} data-testid="reference-label-leader" /> : null;
        })()}
        {label && <text className="sx-process__label" x={label.x} y={label.y}><tspan>{p.maritimeDirection ? p.label : `${PROCESS_LABEL[p.family]} · ${p.label}`}</tspan><tspan className="sx-process__precision" x={label.x} dy={20}>{p.precision}</tspan></text>}
      </g>;
    })}
    </g>
  </g>;
}

/**
 * E18 · Composición en pantalla de las capas históricas (organizaciones con sede, asentamientos persistentes y vínculos esquemáticos).
 * Pura y sin DOM: recibe la proyección ya aplicada (`at`) y las cajas que la interfaz y las capas de mayor prioridad ya ocuparon.
 * Densidad: los marcadores nunca se borran por falta de lugar para su rótulo; los rótulos se colocan por prioridad y se omiten si
 * pisarían a otro rótulo, a un marcador o a un control. En pantallas compactas se limita su número.
 */
import type { CapasHistoricas, CiudadEnMapa, ConexionEnMapa, OrganizacionEnMapa } from '../domain/territorios';

export type Box = [number, number, number, number];
type Pt = [number, number];
const hit = (b: Box, boxes: Box[]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);

export interface HistLabel { x: number; y: number; anchor: 'start' | 'end' | 'middle'; lines: string[] }
export interface CityMark { key: string; x: number; y: number; city: CiudadEnMapa; label: HistLabel | null }
export interface OrgSeat { sede: string; x: number; y: number; r: number; orgs: OrganizacionEnMapa[]; label: (HistLabel & { estados: Array<'vigente' | 'transicion'> }) | null }
export interface LinkMark { conn: ConexionEnMapa; d: string; head: string | null; mid: Pt; label: { x: number; y: number; text: string } | null }
export interface HistoricalLayout { links: LinkMark[]; seats: OrgSeat[]; cities: CityMark[]; boxes: Box[] }

export interface HistoricalLayoutInput {
  capas: CapasHistoricas;
  at: (lonlat: [number, number]) => Pt | null;
  /** Cajas ya ocupadas (controles, texto, marcadores y rótulos de la escena, localizaciones). */
  boxes: Box[];
  obstacles: Box[];
  view: { left: number; top: number; right: number; bottom: number };
  compact: boolean;
  /** Sin rótulos (p. ej. con un corte censal: las unidades y sus nombres ya ocupan el mapa). */
  quiet?: boolean;
}

const CITY_CHAR = 6.1;
const ORG_CHAR = 6.4;
const LINE_H = 12;
/** E19 · SE: la sede es un aro pequeño de tamaño FIJO en pantalla (6–9 px, E19-VR); un halo grande se leería como área de influencia. */
export const HALO_R = 7.5;
/** Presupuesto de rótulos de contexto (E19-VR §3): además del foco. */
export const RÓTULOS_ESCRITORIO = 12;
export const RÓTULOS_COMPACTO = 6;
export const HALO_R_COMPACT = 6;

/** Curva cuadrática suave entre dos puntos (siempre hacia el mismo lado) y punta de flecha en el destino. No es un itinerario. */
export function schematicArc(a: Pt, b: Pt, arrow: boolean): { d: string; head: string | null; mid: Pt } | null {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 14) return null;
  const nx = -dy / len, ny = dx / len;
  const bend = Math.min(60, len * 0.2);
  const c: Pt = [(a[0] + b[0]) / 2 + nx * bend, (a[1] + b[1]) / 2 + ny * bend];
  // Se acortan los extremos para no tapar los marcadores.
  const trim = (p: Pt, q: Pt, by: number): Pt => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + ((q[0] - p[0]) / l) * by, p[1] + ((q[1] - p[1]) / l) * by]; };
  const s = trim(a, c, 6);
  const e = trim(b, c, arrow ? 9 : 6);
  const f = (n: number) => n.toFixed(1);
  const d = `M${f(s[0])},${f(s[1])}Q${f(c[0])},${f(c[1])} ${f(e[0])},${f(e[1])}`;
  const mid: Pt = [0.25 * s[0] + 0.5 * c[0] + 0.25 * e[0], 0.25 * s[1] + 0.5 * c[1] + 0.25 * e[1]];
  if (!arrow) return { d, head: null, mid };
  const tx = e[0] - c[0], ty = e[1] - c[1];
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl, uy = ty / tl;
  const tip: Pt = [e[0] + ux * 6, e[1] + uy * 6];
  const l: Pt = [e[0] - uy * 3.6, e[1] + ux * 3.6];
  const r: Pt = [e[0] + uy * 3.6, e[1] - ux * 3.6];
  return { d, head: `M${f(l[0])},${f(l[1])}L${f(tip[0])},${f(tip[1])}L${f(r[0])},${f(r[1])}Z`, mid };
}

function labelBox(x: number, y: number, anchor: HistLabel['anchor'], w: number, h: number): Box {
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return [x0 - 2, y - 10, x0 + w + 2, y - 10 + h + 2];
}

export function layoutHistorical(input: HistoricalLayoutInput): HistoricalLayout {
  const { capas, at, obstacles, view, compact, quiet } = input;
  const boxes: Box[] = [...input.boxes];
  const inView = (p: Pt, m = 6) => p[0] >= view.left - m && p[0] <= view.right + m && p[1] >= view.top - m && p[1] <= view.bottom + m;
  const covered = (p: Pt) => obstacles.some((o) => p[0] >= o[0] && p[0] <= o[2] && p[1] >= o[1] && p[1] <= o[3]);
  // Los rótulos no salen de la zona libre del mapa (no pisan el texto de la escena ni la columna de controles).
  const fitsX = (b: Box) => b[0] >= Math.max(4, view.left - 8) && b[2] <= view.right + 8;

  /* 1 · Marcadores de asentamientos (se reservan antes que cualquier rótulo histórico; nunca se omiten por falta de rótulo). */
  const cities: CityMark[] = [];
  for (const c of [...capas.ciudades].sort((a, b) => a.prioridad - b.prioridad)) {
    const p = at([c.lon, c.lat]);
    if (!p || !Number.isFinite(p[0]) || !inView(p) || covered(p)) continue;
    cities.push({ key: c.key, x: p[0], y: p[1], city: c, label: null });
    if (c.clase !== 'region_documentada') boxes.push([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5]);
  }

  /* 2 · Sedes de organizaciones: un halo por sede y un bloque de rótulos (varias entidades con la misma sede se apilan). */
  const bySeat = new Map<string, OrganizacionEnMapa[]>();
  for (const o of capas.organizaciones) bySeat.set(o.sede, [...(bySeat.get(o.sede) ?? []), o]);
  const seats: OrgSeat[] = [];
  for (const [sede, orgs] of bySeat) {
    const o0 = orgs[0]!;
    const p = at([o0.lon, o0.lat]);
    if (!p || !Number.isFinite(p[0]) || !inView(p) || covered(p)) continue;
    seats.push({ sede, x: p[0], y: p[1], r: compact ? HALO_R_COMPACT : HALO_R, orgs: [...orgs].sort((a, b) => Number(a.estado === 'transicion') - Number(b.estado === 'transicion') || a.prioridad - b.prioridad), label: null });
  }
  const prio = (x: OrgSeat) => Math.min(...x.orgs.map((o) => o.prioridad));
  seats.sort((a, b) => prio(a) - prio(b));
  // Sedes cercanas en pantalla: el halo se achica para no superponerse (es una marca de sede, no un área).
  for (const s of seats) {
    const near = Math.min(Infinity, ...seats.filter((o) => o !== s).map((o) => Math.hypot(o.x - s.x, o.y - s.y)));
    if (near < s.r * 2 + 2) s.r = Math.max(4, near / 2 - 1);
  }

  /* 3 · Vínculos esquemáticos (debajo de todo lo demás; su rótulo de año, al final y solo si cabe). */
  const links: LinkMark[] = [];
  for (const c of capas.conexiones) {
    const a = at(c.desde), b = at(c.hasta);
    if (!a || !b || !Number.isFinite(a[0]) || !Number.isFinite(b[0])) continue;
    if (!inView(a, 200) && !inView(b, 200)) continue;
    const arc = schematicArc(a, b, c.tipo !== 'vinculo_red');
    if (!arc) continue;
    links.push({ conn: c, d: arc.d, head: arc.head, mid: arc.mid, label: null });
  }

  if (quiet) return { links, seats, cities, boxes };

  /* 4 · Rótulos con presupuesto y prioridades E19-VR (P0 imprescindible · P1 contexto sustentado · P2 secundario): hasta 12 rótulos de contexto en
     escritorio y 6 en pantallas angostas, además del foco. Una marca sin rótulo NO se borra (densidad ≠ ausencia). */
  const presupuesto = compact ? RÓTULOS_COMPACTO : RÓTULOS_ESCRITORIO;
  const maxOrg = compact ? 3 : 8;
  let nOrg = 0, nTotal = 0;
  const lleno = () => nTotal >= presupuesto;
  const placeOrg = (s: OrgSeat) => {
    if (nOrg >= maxOrg || lleno()) return;
    const shown = compact ? s.orgs.slice(0, 1) : s.orgs.slice(0, 3);
    const lines = shown.map((o) => o.rotulo + (o.plan && !/proyectad/i.test(o.rotulo) ? ' (proyectada)' : ''));
    const w = Math.max(...lines.map((l) => l.length)) * ORG_CHAR + 4;
    const h = lines.length * LINE_H;
    const tries: Array<{ x: number; y: number; anchor: HistLabel['anchor'] }> = [
      { x: s.x, y: s.y + s.r + 12, anchor: 'middle' },
      { x: s.x, y: s.y - s.r - 4 - (lines.length - 1) * LINE_H, anchor: 'middle' },
      { x: s.x - s.r - 6, y: s.y + 4, anchor: 'end' },
      { x: s.x + s.r + 6, y: s.y + 4, anchor: 'start' },
    ];
    for (const t of tries) {
      const b = labelBox(t.x, t.y, t.anchor, w, h);
      if (!fitsX(b) || b[1] < view.top - 4 || b[3] > view.bottom + 4 || hit(b, boxes)) continue;
      boxes.push(b);
      s.label = { ...t, lines, estados: shown.map((o) => o.estado) };
      nOrg++; nTotal++;
      return;
    }
  };
  const placeCity = (m: CityMark) => {
    if (lleno() || m.city.bajoAcontecimiento) return;
    const c = m.city;
    const text = c.estado === 'vigente' ? c.rotulo
      : c.estado === 'antecedente' ? `${c.rotulo} · ${c.desde}${c.hasta ? `–${c.hasta}` : ''}`
      : `${c.rotulo} · ${c.motivoFin === 'abandono' ? 'abandonada' : c.motivoFin === 'traslado' ? 'trasladada' : 'hasta'} ${c.hasta ?? ''}`.trim();
    const w = text.length * CITY_CHAR + 4;
    const region = c.clase === 'region_documentada';
    // Si la ciudad es sede de una organización, su nombre se coloca fuera del halo.
    const seat = seats.find((x) => Math.hypot(x.x - m.x, x.y - m.y) < 3);
    const o = seat ? seat.r + 4 : 8;
    const tries: Array<{ x: number; y: number; anchor: HistLabel['anchor'] }> = region
      ? [{ x: m.x, y: m.y + 4, anchor: 'middle' }, { x: m.x, y: m.y - 12, anchor: 'middle' }, { x: m.x, y: m.y + 18, anchor: 'middle' }]
      : [{ x: m.x + o, y: m.y + 4, anchor: 'start' }, { x: m.x - o, y: m.y + 4, anchor: 'end' }, { x: m.x, y: m.y - o - 1, anchor: 'middle' }, { x: m.x, y: m.y + o + 9, anchor: 'middle' }];
    for (const t of tries) {
      const b = labelBox(t.x, t.y, t.anchor, w, LINE_H + 2);
      if (!fitsX(b) || hit(b, boxes)) continue;
      boxes.push(b);
      m.label = { ...t, lines: [text] };
      nTotal++;
      return;
    }
  };
  // Los halos ocupan su lugar antes que los rótulos de ciudades (para que ningún nombre caiga dentro del halo).
  for (const s of seats) boxes.push([s.x - s.r + 2, s.y - s.r + 2, s.x + s.r - 2, s.y + s.r - 2]);
  // P0: extremos de un traslado o abandono en curso (transición) y regiones de una secuencia; P1: sedes documentadas de rango alto y ciudades
  // principales; luego provincias y el resto de ciudades; P2: sedes posibles y antecedentes.
  const p0 = cities.filter((x) => x.city.estado === 'transicion' || x.city.clase === 'region_documentada');
  for (const m of p0) placeCity(m);
  for (const s of seats.filter((x) => prio(x) <= 2 && !x.orgs.every((o) => o.sedeEstado === 'posible'))) placeOrg(s);
  for (const m of cities.filter((x) => x.city.prioridad <= 1 && x.city.estado === 'vigente' && !p0.includes(x))) placeCity(m);
  for (const s of seats.filter((x) => prio(x) > 2 && !x.orgs.every((o) => o.sedeEstado === 'posible'))) placeOrg(s);
  for (const m of cities.filter((x) => x.city.prioridad > 1 && x.city.estado === 'vigente' && !p0.includes(x))) placeCity(m);
  for (const s of seats.filter((x) => x.orgs.every((o) => o.sedeEstado === 'posible'))) placeOrg(s);
  for (const m of cities.filter((x) => x.city.estado === 'antecedente')) placeCity(m);

  /* 5 · Año de los vínculos de la escena, en el punto medio del arco, si no pisa nada. */
  if (!compact) {
    for (const l of links) {
      if (l.conn.enfasis !== 'escena') continue;
      const mid = l.mid;
      const w = l.conn.anio.length * 6 + 4;
      const b = labelBox(mid[0], mid[1] + 3, 'middle', w, LINE_H);
      if (!inView(mid) || hit(b, boxes)) continue;
      boxes.push(b);
      l.label = { x: mid[0], y: mid[1] + 3, text: l.conn.anio };
    }
  }
  return { links, seats, cities, boxes };
}

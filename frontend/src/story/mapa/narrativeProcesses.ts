import type { CapasHistoricas, TerritoriosDoc } from '../../domain/territorios';
import type { Scene, SceneEvent } from '../scenes';
import type { FrameSpec } from '../frames';
import type { GeoBase } from '../../domain/geoBase';
import type { FechaMapa } from '../../domain/territorios';
import { barcoTransfers } from './barcoTransfers';
import { earlyRegionalProcess } from './earlyRegionalProcesses';

/** Nomenclatura física contemporánea que ya utilizaba StoryMap. No es un punto histórico,
 * un desembarco ni el centro de un área acreditada. El tamaño del signo es gráfico. */
export const ESTUARIO_REFERENCE: [number, number] = [-57.2, -34.9];
export type ProcessFamily = 'exploracion' | 'fundacion' | 'traslado' | 'red' | 'administracion' | 'batalla' | 'campana' | 'institucional' | 'contemporaneo' | 'acontecimiento';
export interface NarrativeProcess {
  id: string;
  eventId: string;
  family: ProcessFamily;
  anchor: [number, number];
  anchorId: string;
  regional: boolean;
  label: string;
  precision: string;
  basis: string;
  /** Vector de tamaño gráfico, sin origen geográfico ni geometría de itinerario. */
  maritimeDirection: boolean;
  landDirection?: 'hacia_chile' | 'entrada_desde_el_norte';
  frameRadius?: number;
  sequenceSeat?: { id: string; previous: boolean; linkId?: string; linkTo?: string };
}
const FOUNDATION = new Set(['foundation', 'settlement', 'foundation-and-abandonment', 'foundation-and-relocation', 'refoundation-and-relocation']);
const ADMIN = new Set(['jurisdiction', 'administrative-reform', 'plan_legal', 'autonomia', 'division', 'separacion', 'formacion', 'creacion', 'confirmacion', 'reorganizacion', 'organizacion_condicionada', 'federalizacion', 'desfederalizacion', 'reforma', 'political-transition', 'separacion_institucional']);
const INSTITUTIONAL = new Set(['pacto', 'organizacion_constitucional', 'reincorporacion_pactada', 'declaracion_juridica', 'declaracion_constitucional', 'norma_interna', 'acto_internacional', 'acuerdo_diplomatico', 'acuerdo_humanitario', 'reivindicacion_normativa', 'símbolo nacional']);
export const PROCESS_LABEL: Record<ProcessFamily, string> = { exploracion: 'Exploración', fundacion: 'Establecimiento', traslado: 'Traslado', red: 'Red de ciudades', administracion: 'Cambio institucional', batalla: 'Batalla', campana: 'Campaña', institucional: 'Acto institucional', contemporaneo: 'Acontecimiento', acontecimiento: 'Acontecimiento' };

/** Clasificación por metadatos explícitos. Nunca interpreta títulos, fechas o posición en el riel. */
export function processFamily(event: SceneEvent, doc: TerritoriosDoc | null): ProcessFamily {
  const visual = doc?.acontecimientosVisuales?.find((x) => x.evento === event.key);
  if (visual?.codigo === 'BT') return 'batalla';
  if (visual?.tipo === 'campana' || visual?.tipo === 'retirada') return 'campana';
  const kind = event.record.history?.kind ?? event.record.kind ?? '';
  if (kind === 'relocation') return 'traslado';
  if (FOUNDATION.has(kind)) return 'fundacion';
  if (event.record.history?.connections?.length) return 'red';
  if (ADMIN.has(kind)) return 'administracion';
  if (event.record.history?.expeditions.length) return 'exploracion';
  if (visual?.codigo === 'IN' || INSTITUTIONAL.has(kind)) return 'institucional';
  return event.pkg === '6E' ? 'contemporaneo' : 'acontecimiento';
}

export interface ProcessInput {
  scene: Scene | null;
  focusKey: string | null;
  /** Veto temporal del motor común E19, incluido durante una selección explícita. */
  futuros: ReadonlySet<string>;
  doc: TerritoriosDoc | null;
  historical: CapasHistoricas | null;
  geoBase?: GeoBase | null;
  fecha?: FechaMapa | null;
}

/** Énfasis de selección, nunca un catálogo de vigencias paralelo. El contexto sigue perteneciendo a E19.
 * Solo consume el documento y las escenas de la compilación cargada; no importa datos de revisión. */
export function narrativeProcesses({ scene, focusKey, futuros, doc, historical, geoBase, fecha }: ProcessInput): NarrativeProcess[] {
  if (!scene || scene.excluded) return [];
  const sequence = barcoTransfers({ scene, focusKey, futuros, doc, historical, geoBase, fecha });
  if (sequence) return sequence;
  const out: NarrativeProcess[] = [];
  for (const event of scene.events) {
    if (futuros.has(event.key) || (focusKey && focusKey !== event.key) || event.retained || event.record.retained || event.state === 'retenido') continue;
    const family = processFamily(event, doc);
    const regional = earlyRegionalProcess(event, doc, geoBase);
    if (regional) { out.push(regional); continue; }
    const expedition = doc?.expediciones?.find((x) => x.eventos.includes(event.key));
    // Solo estas expediciones nombran el estuario y la procedencia marítima en los datos integrados.
    // La coordenada orienta hacia una referencia física actual; no acredita una escala o derrota.
    if (family === 'exploracion' && expedition && ['solis-1516', 'caboto-garcia-1526-1530'].includes(expedition.id)) {
      out.push({ id: `${event.key}:estuario`, eventId: event.key, family: 'exploracion', anchor: ESTUARIO_REFERENCE, anchorId: 'referencia-fisica-estuario', regional: true, label: 'Estuario del Plata', precision: 'Dirección general ilustrativa; no itinerario documentado', basis: expedition.segun, maritimeDirection: true });
      continue;
    }
    if (event.frame?.kind === 'point') {
      const f = event.frame;
      out.push({ id: `${event.key}:${f.pointId}`, eventId: event.key, family, anchor: f.center, anchorId: f.pointId, regional: f.clase === 'region_aproximada', label: f.placeLabel, precision: f.clase === 'region_aproximada' ? 'Referencia regional; sin posiciones ni límites' : f.clase === 'emplazamiento_comprobado' ? 'Sitio documentado; punto representativo' : 'Localidad actual de referencia; no sitio exacto', basis: f.basis, maritimeDirection: false });
      continue;
    }
    // Sin destino del acontecimiento, solo son válidas las ubicaciones resueltas por la consulta E19.
    // Nunca se toma la última ubicación del catálogo ni un extremo temporal desconocido.
    const settlements = new Set(doc?.asentamientos.filter((a) => a.origen.evento === event.key).map((a) => a.id));
    for (const city of historical?.ciudades ?? []) {
      if (!settlements.has(city.asentamiento) || city.estado === 'antecedente') continue;
      out.push({ id: `${event.key}:${city.key}`, eventId: event.key, family, anchor: [city.lon, city.lat], anchorId: city.puntoId, regional: city.clase === 'region_documentada', label: city.rotulo, precision: city.clase === 'region_documentada' ? 'Referencia regional; emplazamiento no localizado' : city.clase === 'emplazamiento_comprobado' ? 'Emplazamiento documentado' : 'Ciudad actual de referencia; no sitio fundacional', basis: `asentamiento:${city.asentamiento}`, maritimeDirection: false });
    }
    const organizations = new Set(doc?.organizaciones.filter((o) => o.eventos.includes(event.key)).map((o) => o.entidad));
    for (const seat of historical?.organizaciones ?? []) {
      if (!organizations.has(seat.entidad)) continue;
      out.push({ id: `${event.key}:${seat.entidad}:${seat.sede}`, eventId: event.key, family: 'administracion', anchor: [seat.lon, seat.lat], anchorId: seat.sede, regional: false, label: seat.nombre, precision: seat.plan ? 'Sede proyectada; no jurisdicción instalada' : seat.sedeEstado === 'posible' ? 'Sede posible; sin delimitación territorial' : 'Sede; sin delimitación territorial', basis: `organizacion:${seat.entidad}`, maritimeDirection: false });
    }
    const connections = new Set(doc?.conexiones.filter((c) => c.eventos.includes(event.key)).map((c) => c.id));
    for (const link of historical?.conexiones ?? []) {
      if (!connections.has(link.id)) continue;
      const family: ProcessFamily = link.tipo === 'traslado' ? 'traslado' : link.tipo === 'vinculo_red' ? 'red' : 'administracion';
      for (const [side, anchor, label] of [['origen', link.desde, link.rotuloOrigen], ['destino', link.hasta, link.rotuloDestino]] as const) {
        out.push({ id: `${event.key}:${link.id}:${side}`, eventId: event.key, family, anchor, anchorId: `${link.id}:${side}`, regional: false, label, precision: link.tipo === 'traslado' ? 'Conexión esquemática de traslado; no camino' : 'Relación institucional; no itinerario', basis: `conexion:${link.id}`, maritimeDirection: false });
      }
    }
    // El resolutor evita duplicar los asientos que ya representa PlacesLayer. Su encuadre
    // regional proviene del catálogo publicado de lugares; aquí sigue siendo región, nunca pin.
    if (!out.some((p) => p.eventId === event.key) && scene.placeId && scene.frame.kind === 'point' && scene.frame.clase === 'region_documentada' && doc?.asentamientos.some((a) => a.origen.evento === event.key && a.lugarCatalogo === scene.placeId)) {
      out.push({ id: `${event.key}:region:${scene.placeId}`, eventId: event.key, family, anchor: scene.frame.center, anchorId: scene.placeId, regional: true, label: scene.frame.placeLabel, precision: 'Referencia regional; emplazamiento no localizado', basis: scene.frame.basis, maritimeDirection: false });
    }
  }
  const priority = (p: NarrativeProcess) => p.maritimeDirection ? -1 : p.basis.startsWith('organizacion:') ? doc?.organizaciones.find((o) => `organizacion:${o.entidad}` === p.basis)?.prioridad ?? 10 : p.basis.startsWith('conexion:') ? 20 : 0;
  return out.sort((a, b) => priority(a) - priority(b));
}

/** La cámara sigue la referencia regional, sin convertirla en un sitio histórico. */
export function processFrame(plan: readonly NarrativeProcess[], historical?: CapasHistoricas | null, focused = false): Extract<FrameSpec, { kind: 'point' }> | null {
  const sequence = plan.filter(p => p.sequenceSeat);
  if (sequence.length) {
    const xs = sequence.map(p => p.anchor[0]), ys = sequence.map(p => p.anchor[1]);
    const dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
    return { kind: 'point', pointId: sequence.map(p => p.anchorId).join('|'), center: [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], radiusDeg: sequence.length === 1 ? 1.6 : Math.max(.4, dx * .85 + .2, dy * .85 + .2), ring: false, placeLabel: 'Asientos sucesivos', sub: 'referencias aproximadas; vínculo esquemático, no ruta exacta', clase: 'region_aproximada', basis: sequence.map(p => p.basis).join('; ') };
  }
  const maritime = plan.find((p) => p.maritimeDirection);
  if (maritime) return { kind: 'point', pointId: maritime.anchorId, center: maritime.anchor, radiusDeg: 7.5, ring: false, placeLabel: maritime.label, sub: 'referencia geográfica regional', clase: 'region_aproximada', basis: maritime.basis };
  const regional = plan.find(p=>p.basis.startsWith('referencia-regional:'));
  if(regional) return {kind:'point',pointId:regional.anchorId,center:regional.anchor,radiusDeg:regional.frameRadius ?? 8,ring:false,placeLabel:regional.label,sub:'referencia regional aproximada',clase:'region_aproximada',basis:regional.basis};
  const moves = plan.filter((p) => p.family === 'traslado' && p.basis.startsWith('conexion:'));
  const seats = plan.filter((p) => p.family === 'administracion' && p.basis.startsWith('organizacion:'));
  const fallback = plan.filter((p) => /^(asentamiento|organizacion|conexion):/.test(p.basis));
  const group = moves.length >= 2 ? moves : seats.length >= 4 ? seats : fallback;
  if (!group.length) return null;
  // La cámara anterior podía mirar a otra región cuando el acontecimiento no tenía destino 6I.
  // El encuadre usa ahora sus ubicaciones ya resueltas. La red vigente aporta contexto, no eventos ni rutas nuevos.
  const network = !focused && historical?.redes.length ? historical.conexiones.filter((c) => c.tipo === 'vinculo_red').flatMap((c) => [c.desde, c.hasta]) : [];
  // Una proyección pública parcial puede conservar solo una sede secundaria. La escena
  // sin foco mantiene también sus ciudades autorizadas: no encuadra exclusivamente esa sede.
  const context: Array<[number, number]> = !focused && !moves.length && group.some((p) => p.family === 'administracion') ? (historical?.ciudades ?? []).filter((c) => c.estado !== 'antecedente').map((c) => [c.lon, c.lat]) : [];
  const points = [...group.map((p) => p.anchor), ...network, ...context];
  const lons = points.map((p) => p[0]), lats = points.map((p) => p[1]);
  const dx = Math.max(...lons) - Math.min(...lons), dy = Math.max(...lats) - Math.min(...lats);
  const relocation = moves.length >= 2;
  return { kind: 'point', pointId: relocation ? moves[0]!.basis : `conjunto-proceso:${group.map((p) => p.anchorId).sort().join('|')}`, center: [(Math.max(...lons) + Math.min(...lons)) / 2, (Math.max(...lats) + Math.min(...lats)) / 2], radiusDeg: relocation ? Math.max(1.8, dx * 1.6, dy * 1.6) : Math.max(4, dx * 0.65 + 1, dy * 0.65 + 1), ring: false, placeLabel: relocation ? 'Traslado urbano' : 'Lugares del proceso', sub: relocation ? 'conexión esquemática; no camino' : 'vista de conjunto; sin límites', clase: relocation ? 'region_aproximada' : 'conjunto', basis: group.map((p) => p.basis).join('; ') };
}

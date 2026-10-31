import type { NarrativeProcess, ProcessInput } from './narrativeProcesses';

/** Relación explicativa entre referencias ya publicadas. No habilita las conexiones
 * no dibujables del catálogo como rutas ni cambia la vigencia de los asentamientos. */
export function barcoTransfers({ scene, focusKey, futuros, doc, fecha, historical }: ProcessInput): NarrativeProcess[] | null {
  const query = fecha ?? historical?.fecha;
  if (!scene || scene.excluded || !doc || !query) return null;
  const sequence = doc.secuencias.find(s => s.id === 'barco-santiago' && s.escenas.includes(scene.id));
  const year = Number(query.desde.slice(0, 4));
  if (!sequence || year !== Number(query.hasta.slice(0, 4))) return null;
  const seats = doc.asentamientos.filter(a => a.secuencia === sequence.id).sort((a, b) => a.vigencia.desde - b.vigencia.desde);
  const index = seats.findIndex(a => a.vigencia.desde === year);
  if (index < 0) return null;
  const current = seats[index]!;
  const event = scene.events.find(e => e.key === current.origen.evento && !futuros.has(e.key) && !e.retained && !e.record.retained && e.state !== 'retenido' && (!focusKey || focusKey === e.key));
  if (!event) return null;
  const pair = index ? [seats[index - 1]!, current] : [current];
  const link = index ? doc.conexiones.find(c => c.tipo === 'traslado' && c.origen?.asentamiento === pair[0]!.id && c.destino?.asentamiento === current.id && c.fecha.desde === year && c.eventos.includes(event.key)) : null;
  // También en público: sin relación o extremos autorizados no se reconstruye un vínculo.
  if (index && !link) return null;
  if (pair.some(a => !a.ubicaciones[0]?.punto)) return null;
  return pair.map((seat, i) => {
    const point = seat.ubicaciones[0]!.punto!;
    const previous = index > 0 && i === 0;
    return {
      id: `${event.key}:referencia:${seat.id}`, eventId: event.key,
      family: previous || current.naturaleza !== 'ciudad' && index > 0 ? 'traslado' : 'fundacion',
      anchor: [point.lon, point.lat], anchorId: `referencia:${seat.id}`,
      regional: point.clase === 'region_documentada', label: seat.nombre.replace('Ciudad del ', ''),
      precision: previous ? 'Asiento previo · región aproximada' : point.clase === 'region_documentada' ? 'Referencia regional aproximada' : 'Referencia actual; no sitio fundacional',
      basis: `secuencia:${sequence.id}:${seat.id}`, maritimeDirection: false,
      sequenceSeat: { id: seat.id, previous, ...(previous && link ? { linkId: link.id, linkTo: `referencia:${current.id}` } : {}) },
    };
  });
}

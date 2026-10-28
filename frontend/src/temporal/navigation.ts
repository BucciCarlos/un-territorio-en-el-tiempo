import type { AtlasData } from '../domain/types';
import type { Scene } from '../story/scenes';
import { resolveSceneId } from '../story/scenes';
import { adaptCensuses, adaptEpilogue, adaptEvent, adaptScene } from './adapters';
import { EPILOGUE_HASH } from '../story/epilogue';
import { parseDate, unknownInterval } from './time';
import type { TimelineEntry } from './model';

/** Gramática de las fechas declaradas en los paquetes. No busca un año dentro de prosa libre.
 * Los formatos no reconocidos permanecen desconocidos; no incluye fechas de escenas en el código público.
 */
const MONTHS: Record<string, number> = { enero:1, febrero:2, marzo:3, abril:4, mayo:5, junio:6, julio:7, agosto:8, septiembre:9, octubre:10, noviembre:11, diciembre:12 };
export function declaredSceneTime(label: string) {
  const span = unknownInterval('Intervalo narrativo declarado: ' + label);
  let documentDate;
  let m = /^Panorama geográfico; referencia normativa de (\d{4})$/.exec(label);
  if (m) { documentDate = parseDate(m[1]!); return { span, anchor: documentDate, documentDate }; }
  // Años o intervalos expresados al comienzo de una fecha declarada, con reservas tras punto y coma.
  m = /^(\d{4})(?:[–-](\d{4}))?( y después)?(?:;.*)?$/.exec(label);
  if (m) { span.start = parseDate(m[1]!); if (!m[3]) span.end = parseDate(m[2] ?? m[1]!); return { span, anchor: span.start }; }
  // «2–22 de enero de 1833» y «3 de abril–14 de junio de 1982»: extremos diarios explícitos.
  m = /^(\d{1,2})(?: de ([a-záéíóú]+))?[–-](\d{1,2}) de ([a-záéíóú]+) de (\d{4})(?:;.*)?$/.exec(label);
  const date = (y: string, month: string, day: string) => MONTHS[month] ? parseDate(`${y}-${String(MONTHS[month]).padStart(2,'0')}-${day.padStart(2,'0')}`) : null;
  if (m) {
    const start=date(m[5]!,m[2]??m[4]!,m[1]!); const end=date(m[5]!,m[4]!,m[3]!);
    if (start && end) { span.start=start; span.end=end; }
    return { span, anchor: span.start };
  }
  // Extremo inicial diario y final anual; no se inventa el día del último año.
  m = /^(\d{1,2}) de ([a-záéíóú]+) de (\d{4})[–-](\d{4})(?:;.*)?$/.exec(label);
  if (m) { const start=date(m[3]!,m[2]!,m[1]!); if(start) { span.start=start; span.end=parseDate(m[4]!); } }
  return { span, anchor: span.start };
}
export function buildUnifiedTimeline(scenes: Scene[], data: AtlasData): TimelineEntry[] {
  const history = scenes.map((scene) => {
    const { span, anchor, documentDate } = declaredSceneTime(scene.dateLine);
    const entry = adaptScene(scene, span);
    return documentDate ? { ...entry, anchor, time: { ...entry.time, documentDate } } : entry;
  });
  const ordered = [...history, ...adaptCensuses(data).entries].sort((a, b) => {
    if (a.kind === 'scene' && scenes.find((s) => s.id === a.sceneId)?.dateLine.startsWith('Antes de')) return -1;
    if (b.kind === 'scene' && scenes.find((s) => s.id === b.sceneId)?.dateLine.startsWith('Antes de')) return 1;
    const x = a.anchor.earliest, y = b.anchor.earliest;
    if (!x || !y) return x ? -1 : y ? 1 : 0;
    return x.year - y.year || x.month - y.month || x.day - y.day;
  });
  // El epílogo cierra el recorrido: va siempre al final, aunque comparta año (2026) con los últimos pasos de Malvinas, y solo si hay algo que cerrar.
  // El epílogo existe solo si el paquete lo trae: en la edición pública lo trae únicamente si el autor aprobó su texto exacto (unidad `epilogue:main`).
  return ordered.length && data.epilogue ? [...ordered, adaptEpilogue(data.epilogue)] : ordered;
}
export function focusEntry(scene: Scene, key: string): TimelineEntry | null {
  const event = scene.events.find((e) => !e.retained && (e.key === key || e.id === key || e.record.history?.aliases?.includes(key)));
  if (!event) return null;
  const entry = adaptEvent({ ...event.record, date: event.date }, scene.chapterId === 'cap-7' ? 'malvinas' : 'main');
  if (entry.publication.status === 'excluded') return null;
  return entry.kind === 'event' ? { ...entry, sceneId: scene.id } : null;
}
export function entryHash(entry: TimelineEntry | null): string {
  if (!entry) return '';
  if (entry.kind === 'epilogue') return EPILOGUE_HASH;
  if (entry.kind === 'census') return '#p=' + encodeURIComponent(entry.periodId);
  if (entry.kind === 'scene') return '#h=' + encodeURIComponent(entry.sceneId);
  if (entry.kind === 'event' && entry.sceneId) return '#h=' + encodeURIComponent(entry.sceneId) + '&e=' + encodeURIComponent(entry.eventId);
  return '';
}
export function resolveTemporalHash(hash: string, entries: TimelineEntry[], scenes: Scene[]): TimelineEntry | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (params.has(EPILOGUE_HASH.slice(1)) && !params.has('h') && !params.has('p')) return entries.find((e) => e.kind === 'epilogue') ?? null;
  const period = params.get('p');
  if (period && !params.has('h')) return entries.find((e) => e.kind === 'census' && e.periodId === period) ?? entries.find((e) => e.kind === 'census') ?? null;
  const id = params.get('h');
  const resolved = id ? resolveSceneId(scenes, id) : null;
  const scene = resolved ? scenes[resolved.index] : undefined;
  if (!scene) return null;
  const event = params.get('e') ?? resolved?.eventId;
  // Un acontecimiento reorganizado conserva el enlace antiguo y canonicaliza a su escena disponible.
  // Solo se busca en el paquete recibido; nunca se recuperan unidades excluidas o ausentes.
  const direct = event ? focusEntry(scene, event) : null;
  const relocated = event && !direct && !scene.excluded ? scenes.flatMap(s => {
    const entry = !s.excluded ? focusEntry(s, event) : null;
    return entry ? [entry] : [];
  })[0] : null;
  return direct ?? relocated ?? entries.find((e) => e.kind === 'scene' && e.sceneId === scene.id) ?? null;
}

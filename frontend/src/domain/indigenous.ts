/**
 * Capa de LUGARES INDÍGENAS DOCUMENTADOS (7B-2 / E19): consulta de evidencia, exploración y registros sin punto.
 * Todo sale del catálogo de localizaciones (`layer: 'indigena'`); aquí no hay ninguna coordenada ni ningún dato histórico: solo reglas de presentación.
 *
 * Reglas (probadas):
 *  · un lugar con punto se activa por evidencia SOLO si su período está verificado en años d. C. y se solapa con la consulta temporal;
 *  · uno sin período verificado se ve únicamente al explorar (el registro dice por qué);
 *  · los registros «sin punto» (coordenada retenida, sin coordenada verificada, comunidad de hoy) se listan, nunca se dibujan;
 *  · las escalas BP nunca se mezclan con años d. C.: un período BP solo ubica el registro en el tiempo anterior a la colonización;
 *  · el fin de un intervalo no es una desaparición: la cronología solo decide cuándo se muestra, no cuándo «termina» una presencia.
 */
import { declaredSceneTime } from '../temporal/navigation';
import type { FrameSpec } from '../story/frames';
import type { ConsultaTemporal } from '../temporal/consulta';
import type { HistoricalPlace, IndigenousCategory, PlaceReference, PlacesPackage } from './places';

export const CATEGORY_LABEL: Record<IndigenousCategory, string> = {
  sitio_arqueologico: 'Sitio arqueológico',
  asentamiento_historico: 'Lugar histórico (asentamiento)',
  mision_colonial: 'Misión colonial',
  comunidad_actual: 'Comunidad indígena actual',
  resumen_comunidades_actuales: 'Comunidades actuales: resumen provincial',
};

/** Primer año de la colonización en la cronología (qc-solis, 1516): todo lo anterior es la escena «Antes». */
export const PRECOLONIAL_END = 1515;

export const isIndigenousPlace = (pl: HistoricalPlace): boolean => pl.layer === 'indigena' && !!pl.indigenous;
export const indigenousPlaces = (pkg: PlacesPackage | undefined): HistoricalPlace[] => (pkg?.places ?? []).filter(isIndigenousPlace);

/** El punto de referencia del lugar (patrimonial), si lo tiene. Los registros sin punto devuelven `null`. */
export function sitePoint(pl: HistoricalPlace): PlaceReference | null {
  // Defensa adicional: el contrato sin punto nunca se vuelve localizable por una referencia accidental.
  if (pl.indigenous && (pl.indigenous.activation.mode === 'sin_punto' || pl.indigenous.protection.policy === 'retener_coordenada' || ['comunidad_actual', 'resumen_comunidades_actuales'].includes(pl.indigenous.category))) return null;
  return pl.references.find((r) => r.kind === 'referencia_patrimonial') ?? null;
}

/** Años [desde, hasta] que cubre una escena (con ±∞ en extremos abiertos); `null` si su fecha declarada no se puede leer. */
export function sceneYearSpan(scene: { id: string; dateLine: string }): [number, number] | null {
  if (/^antes\b/i.test(scene.dateLine.trim())) return [-Infinity, PRECOLONIAL_END];
  const { span } = declaredSceneTime(scene.dateLine);
  const a = span.start.earliest?.year;
  if (a === undefined) return null;
  const b = span.end.latest?.year ?? (span.end.precision === 'unknown' ? Infinity : a);
  return [a, b];
}

/** Años d. C. en que el registro puede activarse: solo los períodos verificados en la escala CE; las escalas BP lo ubican en el tiempo anterior a la colonización. */
export function activationYears(pl: HistoricalPlace): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const p of pl.indigenous?.periods ?? []) {
    if (!p.verified || p.start === null || p.end === null) continue;
    if (p.scale === 'CE') out.push([Math.min(p.start, p.end), Math.max(p.start, p.end)]);
    else out.push([-Infinity, PRECOLONIAL_END]);
  }
  return out;
}

/** ¿El período verificado del lugar se solapa con los años de la escena? Las escenas del hilo de Malvinas no activan lugares: su cámara está en el Atlántico Sur. */
export function activeInScene(pl: HistoricalPlace, scene: { id: string; dateLine: string; chapterId: string }): boolean {
  if (scene.chapterId === 'cap-7') return false;
  const span = sceneYearSpan(scene);
  if (!span) return false;
  return activationYears(pl).some(([a, b]) => a <= span[1] && b >= span[0]);
}

/** ¿El encuadre de la escena incluye el punto? (vista general: sí; encuadre regional: dentro de un margen del radio). */
export function frameCovers(frame: FrameSpec, at: [number, number]): boolean {
  if (frame.kind !== 'point') return true;
  const [lon, lat] = at;
  return Math.hypot((lon - frame.center[0]) * 0.9, lat - frame.center[1]) <= frame.radiusDeg * 1.7;
}

export interface SceneSites {
  /** Con punto y activados por el período verificado de esta escena. */
  active: HistoricalPlace[];
  /** Con punto pero sin período verificado para esta escena: solo se ven al explorar. */
  explorable: HistoricalPlace[];
  /** Sin punto en el mapa que corresponden a esta época (se listan con su motivo). */
  noPoint: HistoricalPlace[];
  /** Sin punto en el mapa de cualquier época (comunidades actuales y resumen). */
  contemporary: HistoricalPlace[];
  summary: HistoricalPlace | null;
}

/** Adaptador legado para contrastar la presentación 7B-2. La aplicación E19 usa `sitesForConsulta`. */
export function sitesForScene(pkg: PlacesPackage | undefined, scene: { id: string; dateLine: string; chapterId: string } | null): SceneSites {
  const all = indigenousPlaces(pkg);
  const withPoint = all.filter((p) => sitePoint(p));
  const active = scene ? withPoint.filter((p) => p.indigenous!.activation.mode === 'periodo_verificado' && activeInScene(p, scene)) : [];
  const ids = new Set(active.map((p) => p.id));
  const sinPunto = all.filter((p) => !sitePoint(p) && p.indigenous!.category !== 'comunidad_actual' && p.indigenous!.category !== 'resumen_comunidades_actuales');
  return {
    active,
    explorable: withPoint.filter((p) => !ids.has(p.id)),
    noPoint: scene ? sinPunto.filter((p) => activeInScene(p, scene)) : [],
    contemporary: all.filter((p) => p.indigenous!.category === 'comunidad_actual'),
    summary: all.find((p) => p.indigenous!.category === 'resumen_comunidades_actuales') ?? null,
  };
}

/**
 * E19 · evidencia indígena para la misma consulta estructurada que las otras capas.
 * Se consulta la cobertura de la EVIDENCIA, nunca una duración de pueblos ni del asentamiento.
 * Solo CE verificadas: no se convierten edades BP ni se interpreta el texto del período.
 * La escena y su cámara no intervienen. Sin fecha no se activa evidencia por inferencia.
 */
export function evidenciaEnConsulta(pl: HistoricalPlace, consulta: ConsultaTemporal): boolean {
  if (!consulta.fecha) return false;
  // El agregado sí declara una fecha de observación estructurada: no se extiende a todo2024.
  const observacion = pl.indigenous?.aggregate?.datasetDate;
  if (observacion && /^\d{4}-\d{2}-\d{2}$/.test(observacion)) return consulta.fecha.desde <= observacion && observacion <= consulta.fecha.hasta;
  const a = Number(consulta.fecha.desde.slice(0, 4)), b = Number(consulta.fecha.hasta.slice(0, 4));
  return (pl.indigenous?.periods ?? []).some((p) => p.verified && p.scale === 'CE' && p.start !== null && p.end !== null && Math.min(p.start, p.end) <= b && Math.max(p.start, p.end) >= a);
}

/**
 * «Antes» conserva un índice documental precolonial (incluidas escalas BP) y exploración de referencias de otras épocas.
 * Es un contexto de lectura explícito cuando NO hay fecha consultable, no una consulta CE de duración ilimitada.
 * Las comunidades/INAI se ofrecen allí como referencia fechada, sin acreditar presencia precolonial ni continuidad a 2026.
 */
export function sitesForConsulta(pkg: PlacesPackage | undefined, consulta: ConsultaTemporal, contextoPrecolonial = false): SceneSites {
  const all = indigenousPlaces(pkg);
  const withPoint = all.filter((p) => sitePoint(p));
  const contexto = contextoPrecolonial && !consulta.fecha;
  const admisible = (p: HistoricalPlace) => contexto
    ? (p.indigenous?.periods ?? []).some((v) => v.verified && v.start !== null && v.end !== null && (v.scale !== 'CE' || Math.min(v.start, v.end) <= PRECOLONIAL_END))
    : evidenciaEnConsulta(p, consulta);
  const active = withPoint.filter((p) => p.indigenous!.activation.mode === 'periodo_verificado' && admisible(p));
  const ids = new Set(active.map((p) => p.id));
  return {
    active,
    explorable: withPoint.filter((p) => !ids.has(p.id)),
    noPoint: all.filter((p) => !sitePoint(p) && !['comunidad_actual', 'resumen_comunidades_actuales'].includes(p.indigenous!.category) && admisible(p)),
    contemporary: all.filter((p) => p.indigenous!.category === 'comunidad_actual' && (contexto || admisible(p))),
    summary: all.find((p) => p.indigenous!.category === 'resumen_comunidades_actuales' && (contexto || admisible(p))) ?? null,
  };
}

/** Todos los registros sin punto (para la lista «sin punto en el mapa»). */
export const pointlessPlaces = (pkg: PlacesPackage | undefined): HistoricalPlace[] => indigenousPlaces(pkg).filter((p) => !sitePoint(p) && p.indigenous!.category !== 'resumen_comunidades_actuales');

/** Agrupa puntos de pantalla que se superponen (distancia menor que `threshold` px): un grupo de más de uno se muestra como un contador. Determinista y sin dependencias. */
export function clusterPoints<T extends { id: string; x: number; y: number }>(items: T[], threshold: number): Array<{ ids: string[]; items: T[]; x: number; y: number }> {
  const out: Array<{ ids: string[]; items: T[]; x: number; y: number }> = [];
  for (const it of items) {
    const c = out.find((g) => Math.hypot(g.x - it.x, g.y - it.y) < threshold);
    if (c) {
      c.items.push(it);
      c.ids.push(it.id);
      c.x = c.items.reduce((n, i) => n + i.x, 0) / c.items.length;
      c.y = c.items.reduce((n, i) => n + i.y, 0) / c.items.length;
    } else out.push({ ids: [it.id], items: [it], x: it.x, y: it.y });
  }
  return out;
}

/** Encuadre para localizar uno o varios lugares: la ventana contiene a todos (una ayuda de navegación; no dibuja ningún área). */
export function frameForSites(points: Array<{ id: string; name: string; at: [number, number] }>): Extract<FrameSpec, { kind: 'point' }> {
  const lons = points.map((p) => p.at[0]);
  const lats = points.map((p) => p.at[1]);
  const center: [number, number] = [(Math.min(...lons) + Math.max(...lons)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2];
  const half = Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats)) / 2;
  const single = points.length === 1;
  return {
    kind: 'point',
    pointId: single ? points[0]!.id : `grupo:${points.map((p) => p.id).join('+')}`,
    center,
    radiusDeg: Math.round(Math.max(single ? 0.45 : 0.3, half * 1.5 + 0.25) * 100) / 100,
    ring: false,
    placeLabel: single ? points[0]!.name : `${points.length} lugares`,
    sub: 'referencia del lugar',
    clase: 'referencia_patrimonial',
    basis: 'Encuadre de navegación hacia la referencia de un lugar documentado: no marca un territorio ni un área.',
  };
}

/** Texto de un período con su escala siempre explícita. */
export const periodLine = (pl: HistoricalPlace) => pl.indigenous?.periodSummary ?? pl.interval.label;

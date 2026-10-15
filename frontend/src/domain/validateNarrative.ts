import type { EditorialData } from './editorial';
import type { NarrativePackage } from './narrative';
import type { NarrativeGeoPackage } from './narrativeGeo';
import type { NarrativeEventsPackage } from './narrativeEvents';
import type { NarrativeAreasPackage } from './narrativeAreas';
import type { NarrativeCorrectionsPackage } from './narrativeCorrections';
import type { IntegrityIssue } from './validate';

/**
 * Verificación de la estructura narrativa 6G. Impide: aprobar o publicar algo, perder el conteo de capítulos/escenas,
 * escenas sin capítulo, acontecimientos «editorialId» que no existen en 5D, y coordenadas o geometrías en la propuesta.
 */
export function validateNarrative(n: NarrativePackage, ed?: EditorialData): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (n.publicationApproved !== false || n.publicationEligible !== false) err('nar-published', 'narrative', 'La estructura narrativa no puede declararse aprobada ni publicable.');
  if (n.status !== 'propuesta_en_revision_humana') err('nar-status', 'narrative', 'Estado inesperado.');
  const ids = new Set(n.scenes.map((s) => s.id));
  if (ids.size !== n.scenes.length) err('nar-ids', 'narrative', 'Ids de escena repetidos.');
  if (n.sequence.length !== n.scenes.length || n.sequence.some((id, i) => n.scenes[i]?.id !== id)) err('nar-sequence', 'narrative', 'La secuencia no coincide con las escenas.');
  const chapterIds = new Set(n.chapters.map((c) => c.id));
  for (const c of n.chapters) for (const id of c.sceneIds) if (!ids.has(id)) err('nar-chapter', `chapter:${c.id}`, `Escena inexistente: ${id}.`);
  const edIds = new Set(ed?.events.map((e) => e.id));
  for (const s of n.scenes) {
    const w = `scene:${s.id}`;
    if (!chapterIds.has(s.chapterId)) err('nar-chapter', w, 'Capítulo inexistente.');
    if (s.review.publication !== 'not_approved') err('nar-publication', w, 'La publicación debe seguir «not_approved».');
    for (const [k, v] of Object.entries(s.review)) if (k !== 'publication' && v === 'approved') err('nar-approved', w, `El gate ${k} no puede figurar aprobado sin registro humano.`);
    if (s.kind === 'nested' && !(s.parentSceneId && ids.has(s.parentSceneId))) err('nar-nested', w, 'Un paso de Malvinas necesita su escena maestra.');
    for (const h of s.hechos) {
      if (h.editorialId && ed && !edIds.has(h.editorialId)) err('nar-hecho', w, `Ficha 5D inexistente: ${h.editorialId}.`);
      if (h.retained && h.editorialId) err('nar-hecho', w, 'Un hecho retenido no puede tener ficha publicada.');
    }
  }
  if (/"coordinates"|"latitude"|"longitude"/.test(JSON.stringify(n))) err('nar-geometry', 'narrative', 'La estructura narrativa no admite coordenadas.');
  return issues;
}

/** Verificación de los destinos de cámara 6I: candidatos, sin marcadores exactos, sin rutas ni geometrías, sin decisiones resueltas. */
export function validateNarrativeGeo(g: NarrativeGeoPackage, n?: NarrativePackage): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (g.publicable !== false || g.publicationApproved !== false) err('geo-published', 'camara', 'Los destinos de cámara no pueden declararse publicables ni aprobados.');
  for (const p of Object.values(g.points)) {
    const w = `point:${p.id}`;
    if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat) || Math.abs(p.lon) > 180 || Math.abs(p.lat) > 90) err('geo-coord', w, 'Coordenada inválida.');
    if (!p.atribucion?.trim() || !p.licencia?.trim()) err('geo-attribution', w, 'Todo punto lleva licencia y atribución.');
    if (!['emplazamiento_comprobado', 'referencia_contextual', 'region_aproximada'].includes(p.clase)) err('geo-class', w, 'Clase desconocida.');
  }
  for (const [id, s] of Object.entries(g.scenes)) {
    const w = `scene:${id}`;
    if (n && !n.scenes.some((x) => x.id === id)) err('geo-scene', w, 'Escena inexistente en 6G.');
    for (const pid of [s.principal, ...s.candidatos, ...s.conjunto]) if (pid && !g.points[pid]) err('geo-ref', w, `Punto inexistente: ${pid}.`);
    if (s.clase === 'sin_respaldo' && (s.center || s.principal)) err('geo-nodest', w, 'Una escena sin destino no puede traer coordenadas.');
    if (s.clase !== 'sin_respaldo' && !s.principal) err('geo-nodest', w, 'Una escena con destino necesita su ancla.');
    if (s.clase === 'emplazamiento_comprobado' && s.principal && g.points[s.principal]?.clase !== 'emplazamiento_comprobado') err('geo-class', w, 'La clase de la escena no coincide con la de su ancla.');
  }
  for (const d of g.decisiones) if (d.estado !== 'pendiente') err('geo-decision', `decision:${d.id}`, 'Una decisión humana no puede figurar resuelta sin registro humano.');
  if (/"(routes?|rutas?|polygon|polygons|geometry|geometries|LineString)"\s*:/i.test(JSON.stringify(g))) err('geo-geometry', 'camara', 'No se admiten rutas ni geometrías.');
  return issues;
}

/** Verificación de los acontecimientos 6C–6F: candidatos, sin aprobación, sin coordenadas ni imágenes, capa cultural apagada. */
export function validateNarrativeEvents(
  ev: NarrativeEventsPackage,
  n?: NarrativePackage,
  g?: NarrativeGeoPackage,
  ed?: EditorialData,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (ev.publicable !== false || ev.publicationApproved !== false) err('evt-published', 'eventos', 'Los acontecimientos no pueden declararse publicables ni aprobados.');
  if (ev.cultural.defaultEnabled !== false) err('evt-cultural', 'cultural', 'La capa «Hitos culturales» debe estar desactivada por defecto.');
  for (const [k, e] of Object.entries(ev.events)) {
    const w = `event:${k}`;
    if (k !== e.key) err('evt-key', w, 'Clave inconsistente.');
    if (e.review.publication !== 'not_approved' || Object.entries(e.review).some(([rk, v]) => rk !== 'publication' && v === 'approved')) err('evt-approved', w, 'Un acontecimiento no puede figurar aprobado.');
    if (e.retained && (e.summary || e.editorialId)) err('evt-retained', w, 'Un hecho retenido no puede traer resumen ni ficha.');
    if (e.editorialId && ed && !ed.events.some((x) => x.id === e.editorialId)) err('evt-5d', w, `Ficha 5D inexistente: ${e.editorialId}.`);
    for (const lid of e.cobertura?.localizaciones ?? []) if (g && !g.points[lid]) err('evt-point', w, `Punto 6I inexistente: ${lid}.`);
    for (const s of e.sources ?? []) if (!ev.fuentes[s.ref]) err('evt-source', w, `Fuente sin entrada: ${s.ref}.`);
    if (e.history) {
      const h = e.history;
      if (h.representation.kind !== 'none' || h.entities.some(x => x.representation.kind !== 'none') || h.relations.some(r => r.spatialOperation !== 'none') || h.expeditions.some(x => x.route !== 'none')) err('research-geometry', w, '6R/6S no entregan geometrías aptas: solo documentación.');
      if (!h.fromResearch.length || !h.representation.reason || !e.sources?.length) err('research-evidence', w, 'Falta procedencia o evidencia documental.');
      const cited = new Set(e.sources?.map(s => s.ref));
      for (const ref of [...h.entities.flatMap(x => x.sourceIds), ...h.relations.flatMap(x => x.sourceIds), ...h.expeditions.flatMap(x => x.sourceIds), ...(h.presence ?? []).flatMap(x => x.sourceIds), ...(h.connections ?? []).flatMap(x => x.sourceIds)]) if (!ev.fuentes[ref] || !cited.has(ref)) err('research-source', w, 'Referencia documental ausente de la unidad: ' + ref);
      if (h.continuity && e.cobertura?.localizaciones.length) err('research-pin', w, 'Los asientos del Barco/Santiago no tienen pines verificados.');
      if (h.connections?.some(x => x.direct || x.expeditionOrigin !== null)) err('research-origin', w, 'Las conexiones integradas no acreditan origen expedicionario directo.');
    }
  }
  for (const [sid, keys] of Object.entries(ev.sceneEvents)) {
    if (n && !n.scenes.some((s) => s.id === sid)) err('evt-scene', `scene:${sid}`, 'Escena inexistente.');
    for (const k of keys) if (!ev.events[k]) err('evt-ref', `scene:${sid}`, `Acontecimiento inexistente: ${k}.`);
  }
  if (ev.simbolos.some((s) => s.representaciones.some((r) => r.imagenDisponible !== false))) err('evt-image', 'simbolos', 'No se admiten imágenes de símbolos sin derechos verificados.');
  if (/"coordinates"/.test(JSON.stringify(ev))) err('evt-geometry', 'eventos', 'Los acontecimientos no admiten coordenadas: la cámara usa 6I.');
  return issues;
}

/**
 * Verificación de la ilustración de presencia indígena (6M). Impide: declararla publicable o aprobada, presentarla como cartografía
 * (polígonos, líneas, geometrías GeoJSON), darle precisión artificial (lóbulos más pequeños que el mínimo) o aprobar una revisión.
 */
export function validateNarrativeAreas(a: NarrativeAreasPackage, n?: NarrativePackage): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (a.publicable !== false || a.publicationApproved !== false) err('area-published', 'areas', 'La ilustración de presencia indígena no puede declararse publicable ni aprobada.');
  if (a.kind !== 'illustrative_diffuse_areas' || a.status !== 'ilustracion_aproximada_en_revision') err('area-kind', 'areas', 'Debe declararse ilustración aproximada en revisión.');
  if (a.role !== 'prototipo_interno_de_diseno' || a.publicacion !== 'excluida_de_toda_compilacion_publica') err('area-prototype', 'areas', 'Sin respaldo documental solo puede ser un prototipo interno de diseño, excluido de toda compilación pública.');
  if (a.review.publication !== 'not_approved' || Object.entries(a.review).some(([k, v]) => k !== 'publication' && v === 'approved')) err('area-approved', 'areas', 'Ninguna revisión de la ilustración puede figurar aprobada sin registro humano.');
  if (!a.warning?.trim() || !a.basis?.trim()) err('area-doc', 'areas', 'La ilustración debe documentar su base y su advertencia.');
  if (/"(coordinates|polygons?|geometry|geometries|LineString|Polygon|MultiPolygon)"/i.test(JSON.stringify(a))) err('area-geometry', 'areas', 'No se admiten polígonos, líneas ni geometrías: solo manchas difusas.');
  const regions = new Set(Object.keys(a.regions));
  for (const g of a.groups) {
    const w = `group:${g.id}`;
    if (!regions.has(g.region)) err('area-region', w, 'Región inexistente.');
    if (g.lobes.length === 0) err('area-lobes', w, 'Un grupo necesita al menos un lóbulo.');
    for (const l of g.lobes) {
      if (!Number.isFinite(l.lon) || !Number.isFinite(l.lat) || Math.abs(l.lon) > 180 || Math.abs(l.lat) > 90) err('area-coord', w, 'Centro inválido.');
      if (!(l.rx >= a.minRadiusDeg && l.ry >= a.minRadiusDeg)) err('area-precision', w, `Un lóbulo no puede ser menor que ${a.minRadiusDeg}°: sería una precisión artificial.`);
      if (!(l.w > 0 && l.w <= 1)) err('area-weight', w, 'La intensidad debe estar entre 0 y 1.');
    }
  }
  for (const [sid, r] of Object.entries(a.regimes)) {
    const w = `regime:${sid}`;
    if (n && !n.scenes.some((s) => s.id === sid)) err('area-scene', w, 'Escena inexistente.');
    for (const [reg, st] of Object.entries(r.states)) {
      if (!regions.has(reg)) err('area-region', w, `Región inexistente: ${reg}.`);
      if (!['full', 'dim', 'hidden'].includes(st)) err('area-state', w, `Estado desconocido: ${st}.`);
      // La aparición de ciudades o jurisdicciones coloniales no es prueba de que un pueblo desapareciera: ninguna escena retira ni atenúa una zona.
      else if (st !== 'full') err('area-disappearance', w, `La zona «${reg}» no puede retirarse ni atenuarse por la presencia colonial: sería tratar una jurisdicción como prueba de desaparición.`);
    }
    if (!r.note?.trim()) err('area-doc', w, 'Cada régimen explica por qué muestra u oculta cada zona.');
  }
  return issues;
}

/**
 * Verificación de las correcciones 6L (6M): nada aprobado ni publicable, 25 propuestas completas, 4 pendientes (s01, s05, s15, s18),
 * s13 excluida y sin texto de sustitución, y toda corrección de chip refiere a un acontecimiento publicado.
 */
export function validateNarrativeCorrections(c: NarrativeCorrectionsPackage, n?: NarrativePackage, ev?: NarrativeEventsPackage): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (c.publicable !== false || c.publicationApproved !== false) err('cor-published', 'correcciones', 'Las correcciones no pueden declararse publicables ni aprobadas.');
  const count = (g: string) => Object.values(c.scenes).filter((s) => s.grupo === g).length;
  if (count('A') !== c.counts.completas || count('B') !== c.counts.pendientes || count('C') !== c.counts.excluidas) err('cor-counts', 'correcciones', 'Los conteos no coinciden con las escenas.');
  const pendientes = Object.entries(c.scenes).filter(([, s]) => s.grupo === 'B').map(([id]) => id).sort().join(',');
  if (pendientes !== 's01,s05,s15,s18') err('cor-pending', 'correcciones', 'Las escenas pendientes deben ser s01, s05, s15 y s18.');
  for (const [id, s] of Object.entries(c.scenes)) {
    const w = `scene:${id}`;
    if (n && !n.scenes.some((x) => x.id === id)) err('cor-scene', w, 'Escena inexistente.');
    if (s.grupo === 'C' && s.propuesto) err('cor-excluded', w, 'Una escena excluida no puede traer texto de sustitución.');
    if (s.grupo !== 'C' && !s.propuesto) err('cor-missing', w, 'Falta el texto propuesto.');
    if (s.completa && s.grupo !== 'A') err('cor-complete', w, 'Solo el grupo A es una propuesta completa.');
  }
  if (c.scenes.s13?.grupo !== 'C') err('cor-s13', 's13', 's13 debe permanecer excluida.');
  for (const [k, ch] of Object.entries(c.chips)) {
    if (ev && !ev.events[k]) err('cor-chip', `chip:${k}`, 'Acontecimiento inexistente.');
    if (ch.excluded !== (ch.grupo === 'C')) err('cor-chip-excluded', `chip:${k}`, 'Solo los chips del grupo C se excluyen.');
  }
  if (/"coordinates"/.test(JSON.stringify(c))) err('cor-geometry', 'correcciones', 'Las correcciones no admiten coordenadas.');
  return issues;
}

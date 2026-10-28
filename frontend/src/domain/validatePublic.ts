import { buildBibliography, validateBibliography } from '../bibliography/catalog.mjs';
import type { AtlasData } from './types';
import type { IntegrityIssue } from './validate';
import { validatePlaces } from './places';

const APPROVED_GATES = ['editorial', 'historical', 'rights', 'publication'];
const isSha = (s: unknown) => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);

/**
 * Verificación de la COMPILACIÓN PÚBLICA al cargarla (Fase 6P). Si algo de lo que llega no está aprobado con su registro, o si aparece
 * contenido de revisión (prototipos, correcciones, retenidos, decisiones pendientes), el atlas no se muestra: es mejor un error que
 * publicar sin querer lo provisional. No reemplaza al inspector del build (scripts/inspect-public.mjs): es la segunda barrera.
 */
export function validatePublicBundle(data: AtlasData): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  const m = data.manifest;
  if (m.build !== 'public' || !m.publication) err('pub-manifest', 'manifest', 'La compilación pública debe declararse y traer su registro de publicación.');
  if (!m.statement?.trim()) err('pub-statement', 'manifest', 'Falta la declaración pública del autor.');
  if (data.narrativeAreas) err('pub-areas', 'areas', 'El prototipo de manchas no puede estar en una compilación pública.');
  // Localizaciones (7B-1): solo lugares aprobados uno por uno, con su registro, sobre escenas aprobadas; nada de revisión ni de estado «en revisión».
  if (data.places) {
    for (const m of validatePlaces(data.places, 'public')) err('pub-places', 'localizaciones', m);
    const sceneIds = new Set(data.narrative?.scenes.map((s) => s.id));
    for (const pl of data.places.places) for (const sid of pl.sceneIds) if (!sceneIds.has(sid)) err('pub-places-scene', `place:${pl.id}`, `El lugar nombra una escena no aprobada: ${sid}.`);
  }
  // Fichas de símbolos (E8-I): solo las aprobadas una por una, colocadas en escenas aprobadas y con su imagen solo si el archivo trae derechos verificados.
  if (data.symbols) {
    const sceneIds = new Set(data.narrative?.scenes.map((s) => s.id));
    for (const s of data.symbols.symbols) for (const p of s.placements ?? []) if (!sceneIds.has(p.sceneId)) err('pub-symbol-scene', `symbol:${s.id}`, `La ficha se coloca en una escena no aprobada: ${p.sceneId}.`);
    if (data.symbols.symbols.some((s) => s.proposal || s.connectionNote)) err('pub-symbol-review', 'simbolos', 'La edición pública no lleva propuestas ni notas internas de la investigación.');
  }
  if (data.narrativeCorrections) err('pub-corrections', 'correcciones', 'El paquete de correcciones de revisión no puede estar en una compilación pública.');
  const n = data.narrative;
  if (!n || n.scenes.length === 0) err('pub-scenes', 'narrative', 'La compilación pública necesita al menos una escena aprobada.');
  if (n) {
    if (n.status !== 'compilacion_publica') err('pub-status', 'narrative', 'La estructura narrativa debe ser la de la compilación pública.');
    const ids = new Set(n.scenes.map((s) => s.id));
    if (ids.size !== n.scenes.length) err('pub-ids', 'narrative', 'Ids de escena repetidos.');
    for (const s of n.scenes) {
      const w = `scene:${s.id}`;
      const a = (s as unknown as { approval?: { sha256: string } }).approval;
      if (!isSha(a?.sha256)) err('pub-approval', w, 'La escena no trae su registro de aprobación.');
      if (APPROVED_GATES.some((g) => s.review[g] !== 'approved') || s.review.publication !== 'approved') err('pub-gates', w, 'La escena debe traer todos sus alcances aprobados.');
      if (s.kind === 'nested' && !(s.parentSceneId && ids.has(s.parentSceneId))) err('pub-nested', w, 'Un paso subordinado necesita su escena maestra aprobada.');
    }
    for (const c of n.chapters) for (const id of c.sceneIds) if (!ids.has(id)) err('pub-chapter', `chapter:${c.id}`, `Escena no aprobada en el capítulo: ${id}.`);
  }
  const ev = data.narrativeEvents;
  if (ev) {
    for (const [k, e] of Object.entries(ev.events)) {
      const w = `event:${k}`;
      if (!isSha((e as unknown as { approval?: { sha256: string } }).approval?.sha256)) err('pub-approval', w, 'El acontecimiento no trae su registro de aprobación.');
      if (e.retained || e.state === 'retenido') err('pub-retained', w, 'Un acontecimiento retenido no puede publicarse.');
      if (e.review.publication !== 'approved') err('pub-gates', w, 'El acontecimiento debe traer sus alcances aprobados.');
    }
    const sceneIds = new Set(n?.scenes.map((s) => s.id));
    for (const [sid, keys] of Object.entries(ev.sceneEvents)) {
      if (!sceneIds.has(sid)) err('pub-scene-ref', `scene:${sid}`, 'Acontecimientos de una escena no aprobada.');
      for (const k of keys) if (!ev.events[k]) err('pub-event-ref', `scene:${sid}`, `Acontecimiento no aprobado: ${k}.`);
    }
    if (ev.cultural.defaultEnabled !== false) err('pub-cultural', 'cultural', 'La capa «Campeones del mundo» debe estar apagada por defecto.');
    for (const e of ev.cultural.eventos) if (!isSha((e as unknown as { approval?: { sha256: string } }).approval?.sha256)) err('pub-approval', `cultural:${e.key}`, 'Falta el registro de aprobación.');
    for (const s of ev.simbolos) if (s.representaciones.some((r) => r.imagenDisponible !== false)) err('pub-image', `symbol:${s.id}`, 'No se publican imágenes sin derechos verificados.');
  }
  const g = data.narrativeGeo;
  if (g) {
    if (g.decisiones.length > 0) err('pub-decisions', 'camara', 'Las decisiones de revisión no viajan a la compilación pública.');
    for (const p of Object.values(g.points)) if (!p.atribucion?.trim() || !p.licencia?.trim()) err('pub-attribution', `point:${p.id}`, 'Todo punto lleva licencia y atribución.');
  }
  for (const r of data.resources?.recursos ?? []) {
    if (r.review.publication !== 'approved') err('pub-gates', `resource:${r.id}`, 'El recurso debe traer sus alcances aprobados.');
    if (!isSha((r as unknown as { approval?: { sha256: string } }).approval?.sha256)) err('pub-approval', `resource:${r.id}`, 'El recurso no trae su registro de aprobación.');
  }
  if (/"(routes?|rutas?|polygons?|LineString)"\s*:/i.test(JSON.stringify(g ?? {}))) err('pub-geometry', 'camara', 'No se admiten rutas ni geometrías en los destinos de cámara.');
  try {
    for (const problem of validateBibliography(buildBibliography(data), 'public')) err('pub-bibliography', problem.entry, problem.message);
  } catch (error) { err('pub-bibliography', 'bibliografia', String(error)); }
  return issues;
}

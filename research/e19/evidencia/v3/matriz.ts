/**
 * E19-V3 · matriz reproducible de decisiones y del plan REAL del visor.
 * Desde frontend/: npx vite-node --script ../research/e19/evidencia/v3/matriz.ts [-- --check]
 * No genera datos históricos ni aprobaciones. --check no escribe archivos.
 * Una consulta programática no acredita visibilidad en una cámara concreta.
 * visual.json puede anexar observaciones de navegador y capturas existentes;
 * la inspección manual se registra por separado y nunca se infiere de un plan.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AtlasData } from '../../../../frontend/src/domain/types';
import type { EventRecord } from '../../../../frontend/src/domain/narrativeEvents';
import { capasEnConsulta, type RepresentacionEntidad, type TerritoriosDoc } from '../../../../frontend/src/domain/territorios';
import { sitesForConsulta } from '../../../../frontend/src/domain/indigenous';
import { placeGlyphs, placeTags } from '../../../../frontend/src/domain/places';
import { buildScenes, type Scene, type SceneEvent } from '../../../../frontend/src/story/scenes';
import { settlementsFor } from '../../../../frontend/src/story/layers';
import { acontecimientosFuturos, contextoDeEscena, fechaDeConsulta } from '../../../../frontend/src/story/mapa/contexto';
import { esquemaDeDireccion } from '../../../../frontend/src/story/mapa/EsquemaDireccion';
import {continuityReferences} from '../../../../frontend/src/temporal/continuityReferences';
import { earlyDiagram } from '../../../../frontend/src/story/mapa/EarlyProcessDiagram';
import { narrativeProcesses, processFamily, type NarrativeProcess } from '../../../../frontend/src/story/mapa/narrativeProcesses';
import { consultaDeSeleccion } from '../../../../frontend/src/temporal/consulta';
import { consultarTemporal, prepararDocumentos } from '../../../../frontend/src/temporal/estadoAtlas';
import { buildUnifiedTimeline, focusEntry } from '../../../../frontend/src/temporal/navigation';
import type { TimelineEntry } from '../../../../frontend/src/temporal/model';
import type { TiemposDoc } from '../../../../frontend/src/temporal/estados/types';
import { buildInventory, loadReview, type Unit } from '../../../../frontend/scripts/lib/publication.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../..');
const FRONT = resolve(ROOT, 'frontend');
const DATA = resolve(FRONT, 'public/data');
const MATRIX_JSON = resolve(HERE, 'matriz.json');
const MATRIX_CSV = resolve(HERE, 'matriz.csv');
const read = <T = any>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;
const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const unique = (items: string[]) => [...new Set(items)].sort();
const fileOf = (rel: string) => resolve(ROOT, rel);

type Estado = 'representacion_cartografica_implementada' | 'representacion_esquematica_implementada'
  | 'contexto_persistente_correctamente_representado' | 'sin_representacion_espacial_justificada'
  | 'pendiente_por_informacion_insuficiente' | 'retenido_o_restringido';

interface PropuestaOriginal {
  id: string; propuesta: string; certeza: string; vigenciaVisual: string;
  estado: string; justificacion: string; pendiente: string[];
}
export interface ObservacionVisual {
  /** ID editorial, p. ej. scene:qc-solis o event:6D:h08-tucuman. */
  id: string;
  sceneId?: string;
  viewport: { width: number; height: number };
  captura: string;
  inspeccionada: boolean;
  revisadaManualmente?: boolean;
  objetosDibujados?: string[];
  observacion: string;
}
interface ObservacionComprobada extends ObservacionVisual {
  capturaSHA256: string | null;
  evidenciaValida: boolean;
  motivo: string | null;
}

/** Solo carga las mismas piezas declaradas que consume el visor. No escribe ni sincroniza. */
function cargarDatos(): AtlasData {
  const review = loadReview(DATA);
  const manifest = review.manifest;
  const json = (p: string | undefined) => p ? review.json(p) : undefined;
  return {
    manifest, periods: json(manifest.files.periods), layers: json(manifest.files.layers),
    events: json(manifest.files.events), regions: json(manifest.files.regions), sources: json(manifest.files.sources),
    census: json(manifest.files.census?.viewerMetadata), editorial: review.ed, narrative: review.story,
    narrativeGeo: review.camera, narrativeEvents: review.events, narrativeAreas: review.areas,
    narrativeCorrections: review.corrections, resources: review.resources, places: review.places,
    epilogue: review.epilogue, symbols: review.symbols,
  };
}

function comprobarObservacion(o: ObservacionVisual): ObservacionComprobada {
  const path = resolve(ROOT, o.captura || '.');
  const within = relative(HERE, path);
  const valid = !!o.inspeccionada && !!o.observacion?.trim() && o.viewport?.width > 0 && o.viewport?.height > 0
    && !within.startsWith('..') && !within.startsWith('/') && existsSync(path) && /\.(png|jpe?g|webp)$/i.test(path);
  return { ...o, captura: relative(ROOT, path), capturaSHA256: valid ? digest(path) : null,
    evidenciaValida: valid, motivo: valid ? null : 'No certifica inspección: falta declaración/observación/resolución o captura existente dentro de evidencia/v3.' };
}

function observacionesEnDisco(): ObservacionVisual[] {
  const file = resolve(HERE, 'visual.json');
  if (!existsSync(file)) return [];
  const value = read<ObservacionVisual[] | { observaciones?: ObservacionVisual[] }>(file);
  return Array.isArray(value) ? value : value.observaciones ?? [];
}

/** Clasifica metadatos incluso cuando un registro carece de entrada navegable.
 * El objeto auxiliar NO se pasa al plan, no agrega punto, fecha ni escena al producto. */
function paraClasificacion(record: EventRecord): SceneEvent {
  return { key: record.key, id: record.id, pkg: record.pkg, title: record.title, date: record.date,
    year: '·', state: record.state, synthesis: '', record, frame: null, hasFicha: false,
    place: { label: null, note: 'Sin selección disponible', noteShort: 'Sin selección disponible', clase: 'sin_destino' } };
}

export function buildV3Matrix(options: { observaciones?: ObservacionVisual[] } = {}) {
  const data = cargarDatos();
  const story = data.narrative!;
  const eventPackage = data.narrativeEvents!;
  const doc = read<TerritoriosDoc>(resolve(DATA, 'territorios/historicos.json'));
  const physical = data.manifest.files.geoBase ? read(resolve(DATA,data.manifest.files.geoBase)) : null;
  const tiempos = read<TiemposDoc>(resolve(DATA, 'estados/tiempos.json'));
  const docs = prepararDocumentos(read(resolve(DATA, 'estados/estados.json')), tiempos);
  const scenes = buildScenes(data.editorial!, story, data.narrativeGeo, eventPackage, data.narrativeCorrections, data.resources, data.places);
  const entries = buildUnifiedTimeline(scenes, data);
  const inventory = buildInventory(loadReview(DATA));
  const originales = read<{ unidades: PropuestaOriginal[] }>(fileOf('research/e19/evidencia/f6b/cobertura-303.json')).unidades;
  const proposed = new Map(originales.map((r) => [r.id, r]));
  if (originales.length !== 303 || new Set(originales.map((r) => r.id)).size !== 303) throw new Error('La matriz original no contiene 303 IDs únicos.');
  if (inventory.units.length !== 304 || inventory.units.some((u) => !proposed.has(u.id) && u.id !== 'component:territorios-historicos')) throw new Error('Las identidades actuales no coinciden con 303 originales más componente territorial.');
  const observations = (options.observaciones ?? observacionesEnDisco()).map(comprobarObservacion);
  const associations = (key: string) => story.scenes.filter((s) => (eventPackage.sceneEvents[s.id] ?? []).includes(key)).map((s) => s.id);

  function plan(scene: Scene, selection: TimelineEntry, focusKey: string | null) {
    const consulta = consultaDeSeleccion(selection, tiempos, entries);
    const fecha = fechaDeConsulta(consulta);
    const futuros = acontecimientosFuturos(scene, fecha, tiempos, focusKey);
    const administrative = consultarTemporal(consulta, selection, docs, 'revision', 'parcial-v1');
    const carrier = administrative?.portador;
    const attribution = carrier ? read<{ features: Array<{ properties: { id: string } }> }>(resolve(DATA, carrier.archivo)) : null;
    const groups = attribution && administrative?.parcial
      ? unique([...administrative.parcial.grupos, ...(carrier?.uso === 'observacion_exacta'
        ? attribution.features.map((f) => f.properties.id).filter((id) => !administrative.parcial!.gruposConocidos.includes(id)) : [])])
      : attribution?.features.map((f) => f.properties.id) ?? [];
    const representation = new Map<string, RepresentacionEntidad>((administrative?.parcial?.entidades ?? []).map((e) =>
      [e.entidad, e.representacion === 'atribucion' && e.grupo && groups.includes(e.grupo) ? 'atribucion' : 'sin_atribucion_dibujada']));
    const livingPoints = new Set(scene.events.filter((e) => !futuros.has(e.key) && e.frame?.kind === 'point').map((e) => e.frame!.kind === 'point' ? e.frame!.pointId : ''));
    const futurePoints = new Set(scene.events.filter((e) => futuros.has(e.key) && e.frame?.kind === 'point')
      .map((e) => e.frame!.kind === 'point' ? e.frame!.pointId : '').filter((id) => !livingPoints.has(id)));
    const points = settlementsFor(scenes, scene.index).filter((c) => c.kind === 'scene' && !futurePoints.has(c.pointId)).map((c) => c.pointId);
    const places = data.places?.places.filter((p) => p.sceneIds.includes(scene.id)).map((p) => p.id) ?? [];
    const historical = capasEnConsulta(doc, fecha, contextoDeEscena(scene, focusKey, {
      lugaresEnEscena: places, puntosDeAcontecimiento: points, atribucion: !!attribution, futuros, representacion: representation,
    }));
    const processes = narrativeProcesses({ scene, focusKey, futuros, doc, historical, geoBase: physical, fecha });
    const schema = processes.some((p) => p.maritimeDirection || p.landDirection) ? null : esquemaDeDireccion(scene, focusKey, futuros, doc.expediciones);
    const indigenous = sitesForConsulta(data.places, consulta, scene.chapterId === 'cap-1' && !consulta.fecha);
    return {
      id: focusKey ? `event:${focusKey}@${scene.id}` : `scene:${scene.id}`,
      escena: scene.id, acontecimiento: focusKey, consulta: { clave: consulta.clave, fecha: consulta.fecha, origen: consulta.origen, sinFecha: consulta.sinFecha },
      futuros: [...futuros].sort(), procesos: processes, diagrama: earlyDiagram(scene, focusKey, futuros, doc, fecha),
      esquema: schema ? { id: schema.id, evento: schema.evento, texto: schema.texto, advertencia: schema.advertencia } : null,
      contexto: {
        ciudades: historical.ciudades.map((c) => ({ id: c.asentamiento, identidad: c.identidad, punto: c.puntoId, estado: c.estado, precision: c.clase, vigencia: c.vigencia.estado })),
        sedes: historical.organizaciones.map((o) => ({ id: o.entidad, sede: o.sede, estado: o.estado, precision: o.sedeEstado, plan: o.plan })),
        conexiones: historical.conexiones.map((c) => ({ id: c.id, tipo: c.tipo, advertencia: c.advertencia })),
        referenciasComplementarias: continuityReferences(administrative), gruposRetrospectivos: groups, portador: carrier ? { corte: carrier.corte, uso: carrier.uso } : null,
        marcadoresDeEscena: points, ausencias: historical.ausencias,
        localizaciones: data.places ? { signos: placeGlyphs(data.places, scene.id).filter((g) => g.at).map((g) => g.hypothesisId), rotulos: placeTags(data.places, scene.id).filter((t) => t.current).map((t) => t.placeId) } : { signos: [], rotulos: [] },
        sitiosOpcionales: indigenous.active.map((p) => p.id),
      },
      alcance: 'Plan previo al recorte por cámara y a la densidad de rótulos. Sitios opcionales requieren activar la capa. No certifica píxeles ni inspección manual.',
    };
  }

  type Plan = ReturnType<typeof plan>;
  const plans: Plan[] = [];
  const byScene = new Map<string, Plan>();
  const byEvent = new Map<string, Plan[]>();
  for (const scene of scenes) {
    const entry = entries.find((e) => e.kind === 'scene' && e.sceneId === scene.id)!;
    const p = plan(scene, entry, null); plans.push(p); byScene.set(scene.id, p);
    if (scene.excluded) continue;
    for (const event of scene.events) {
      if (inventory.byId.get(`event:${event.key}`)?.denied) continue;
      const selected = focusEntry(scene, event.key);
      if (!selected) continue;
      const ep = plan(scene, selected, event.key); plans.push(ep);
      byEvent.set(event.key, [...(byEvent.get(event.key) ?? []), ep]);
    }
  }

  function linkedPlans(u: Unit): Plan[] {
    if (u.kind === 'scene') return byScene.has(u.sceneId) ? [byScene.get(u.sceneId)!] : [];
    if (u.kind === 'event') return byEvent.get(u.id.slice(6)) ?? [];
    if (u.kind === 'child') {
      // Chacabuco no hereda Mendoza; Cancha Rayada no hereda Maipú. Solo comparten
      // un símbolo los episodios que la matriz documental identifica con el padre.
      return proposed.get(u.id)?.propuesta.startsWith('BT') ? byEvent.get(u.parentKey) ?? [] : [];
    }
    if (u.kind === 'point') {
      const id = u.id.slice(6);
      return plans.filter((p) => p.procesos.some((x) => x.anchorId === id)
        || p.contexto.marcadoresDeEscena.includes(id) || p.contexto.ciudades.some((c) => c.punto === id));
    }
    if (u.kind === 'place') {
      const id = u.id.slice(6);
      return plans.filter((p) => p.contexto.sitiosOpcionales.includes(id) || (data.places?.places.find((pl) => pl.id === id)?.sceneIds ?? []).includes(p.escena));
    }
    return [];
  }

  const rows = inventory.units.map((u) => {
    const original = proposed.get(u.id);
    const key = u.kind === 'event' ? u.id.slice(6) : u.kind === 'child' ? String(u.parentKey) : null;
    const rec = key ? eventPackage.events[key] : undefined;
    const scene = u.kind === 'scene' ? scenes.find((s) => s.id === u.sceneId) : undefined;
    const place = u.kind === 'place' ? data.places?.places.find((p) => `place:${p.id}` === u.id) : undefined;
    const selected = linkedPlans(u);
    // Los planes de puntos/lugares documentan USOS; sus otros acontecimientos no
    // pertenecen a la unidad del recurso y no se contabilizan como proceso propio.
    const processes: NarrativeProcess[] = ['scene', 'event', 'child'].includes(u.kind)
      ? selected.flatMap((p) => p.procesos.filter((x) => !key || x.eventId === key)) : [];
    const ownSchemas = selected.flatMap((p) => p.esquema && (!key || p.esquema.evento === key) ? [p.esquema] : []);
    const family = unique(processes.map((x) => x.family));
    if (!family.length && rec) family.push(processFamily(paraClasificacion(rec), doc));
    if (!family.length && scene) family.push(...unique(scene.events.filter((e) => !selected.some((p) => p.futuros.includes(e.key))).map((e) => processFamily(e, doc))));
    const protectedPlace = !!place?.indigenous && ['retener_coordenada', 'evaluar_agregacion_y_consulta_comunitaria'].includes(place.indigenous.protection.policy);
    const restricted = !!u.denied || protectedPlace;
    const contextCount = selected.reduce((n, p) => n + p.contexto.ciudades.length + p.contexto.sedes.length + p.contexto.conexiones.length + p.contexto.gruposRetrospectivos.length + p.contexto.marcadoresDeEscena.length + p.contexto.localizaciones.signos.length + p.contexto.localizaciones.rotulos.length, 0);
    const spatialPending = original?.estado === 'pendiente_por_evidencia_historica_o_espacial' || original?.estado === 'pendiente_por_metadatos';
    let state: Estado;
    let reason: string;
    if (restricted) { state = 'retenido_o_restringido'; reason = u.denied ?? place!.indigenous!.activation.reason; }
    else if (processes.some((x) => !x.regional && !x.maritimeDirection)) { state = 'representacion_cartografica_implementada'; reason = 'El plan real devuelve signos en anclas documentadas o referencias contemporáneas; no acredita el emplazamiento exacto ni la visibilidad en todas las cámaras.'; }
    else if (processes.length || ownSchemas.length || selected.some(p=>p.diagrama)) { state = 'representacion_esquematica_implementada'; reason = processes.length ? 'El plan devuelve referencia regional o dirección ilustrativa sin itinerario geográfico.' : 'Existe esquema entre nombres; se conserva su carácter no geográfico y no se cuenta como cartografía integrada.'; }
    else if (u.kind === 'scene' && contextCount) { state = 'contexto_persistente_correctamente_representado'; reason = 'La consulta mantiene entidades pertinentes; no hay proceso independiente nuevo en el plan de esta selección.'; }
    else if ((u.kind === 'event' && !associations(key!).length) || spatialPending) { state = 'pendiente_por_informacion_insuficiente'; reason = u.kind === 'event' && !associations(key!).length ? 'Registro documental sin asociación en sceneEvents: no tiene selección narrativa propia ni se simula una escena para certificarlo.' : original!.justificacion; }
    else if (['point', 'place'].includes(u.kind) && selected.length) { state = 'contexto_persistente_correctamente_representado'; reason = u.kind === 'point' ? 'Recurso geográfico reutilizado por los planes indicados; no es un acontecimiento independiente.' : 'Recurso disponible en su contexto o capa opcional; no se presume visible con todos los interruptores apagados.'; }
    else if (u.kind === 'component' && u.id !== 'component:matriz-estatus') { state = 'contexto_persistente_correctamente_representado'; reason = 'Infraestructura de capa reutilizable. Su disponibilidad técnica no implica aprobación o presencia en cualquier fecha.'; }
    else { state = 'sin_representacion_espacial_justificada'; reason = original?.propuesta.startsWith('TX') ? 'La propuesta documental no acredita un objeto espacial propio; el texto acompaña el contexto vigente.' : 'No hay un signo propio devuelto para esta selección/unidad. Se conserva el contexto de referencia y la documentación, sin inventar ubicación.'; }
    const kinds = unique(processes.map((p) => p.maritimeDirection ? 'direccion_ilustrativa_sin_itinerario' : p.regional ? 'indicador_regional_abierto' : `signo_${p.family}_en_referencia`));
    if (ownSchemas.length) kinds.push('esquema_entre_nombres_sin_metrica');
    if(selected.some(p=>p.diagrama)) kinds.push('diagrama_documental_no_geografico');
    if (selected.some((p) => p.contexto.conexiones.length)) kinds.push('conexiones_esquematicas_de_contexto');
    if (selected.some((p) => p.contexto.gruposRetrospectivos.length)) kinds.push('atribucion_retrospectiva_aplicable');
    const limitations = unique([
      ...(rec?.reservas ?? []), ...(processes.map((p) => p.precision)),
      ...(rec?.history?.expeditions ?? []).map((e) => e.limitations),
      ...(place?.indigenous?.limitations ?? []),
      ...(scene ? [scene.map.evidence, scene.map.precision] : []),
      ...(original?.pendiente ?? []),
      ...(ownSchemas.map((s) => s.advertencia)),
      ...(u.kind === 'child' ? ['El episodio conserva su fecha documental, pero no es una entrada navegable separada; no se asigna la localización del padre a un combate distinto.'] : []),
      'Plan programático ≠ inspección visual de pantalla; no acredita derechos ni aprobación.',
    ].filter((s): s is string => typeof s === 'string' && !!s.trim()));
    const usedData = unique([
      ...(original ? [`research/e19/E19-VR-MANUAL-VISUAL.md#${u.id}`] : []),
      ...(scene ? [`narrative/story.json#${scene.id}`, `narrative/eventos.json#sceneEvents/${scene.id}`] : []),
      ...(key ? [`narrative/eventos.json#events/${key}`] : []),
      ...(place ? [`localizaciones/catalogo.json#${place.id}`] : []),
      ...(u.kind === 'point' ? [`narrative/camara.json#${u.id.slice(6)}`] : []),
      ...(['paragraph', 'symbol', 'cultural'].includes(u.kind) ? [`narrative/eventos.json#${u.id}`] : []),
      ...(u.kind === 'symbolcard' ? [`simbolos/catalogo.json#${u.id}`] : []),
      ...(u.kind === 'resource' ? [`recursos/catalogo.json#${u.id}`] : []),
      ...(u.kind === 'epilogue' ? ['epilogo/epilogo.json'] : []),
      ...(u.kind === 'component' ? (u.content.files ?? []).map((f: { path: string }) => f.path) : []),
      ...(u.id === 'component:territorios-historicos' ? ['territorios/historicos.json', 'frontend/scripts/lib/publication.mjs#component:territorios-historicos'] : []),
      ...processes.map((p) => p.basis),
      ...selected.map((p) => `estados/tiempos.json#${p.acontecimiento ? `event:${p.acontecimiento}` : `scene:${p.escena}`}`),
    ]);
    const relevantObservations = observations.filter((o) => o.id === u.id && (!o.sceneId || selected.some((p) => p.escena === o.sceneId)));
    const time = tiempos.entradas[u.id];
    return {
      id: u.id, clase: u.kind, titulo: u.title, original: proposed.has(u.id), hashEditorial: u.sha256,
      anioOIntervalo: u.kind === 'child' ? u.content.child.date : time?.fechaNarrativa ?? place?.interval ?? null,
      fechaDeEstado: time?.modo === 'estado' ? time.fechaDeEstado : null,
      familiaVisual: family.length ? family : [u.kind === 'component' ? 'infraestructura' : 'documental_o_referencia'],
      datosUtilizados: usedData,
      escenasAsociadas: u.kind === 'scene' ? [scene!.id] : key ? associations(key) : unique(selected.map((p) => p.escena)),
      acontecimientosAsociados: scene ? [...(eventPackage.sceneEvents[scene.id] ?? [])] : key ? [key] : [],
      tipoRepresentacion: unique(kinds.length ? kinds : [state === 'retenido_o_restringido' ? 'sin_promocion_visual' : 'contexto_o_texto_sin_geometria_propia']),
      componentes: unique([...(processes.length ? ['NarrativeProcessLayer'] : []), ...(ownSchemas.length ? ['EsquemaDireccion'] : []), ...(selected.some(p=>p.diagrama)?['EarlyProcessDiagram']:[]), ...(contextCount ? ['HistoricalLayers / StoryMap'] : []), ...(selected.some((p) => p.contexto.gruposRetrospectivos.length) ? ['AttributionLayer'] : []), ...(!processes.length && !ownSchemas.length ? ['Panel documental / referencia existente'] : [])]),
      estado: state, justificacion: reason, certezaEspacial: unique(processes.length ? processes.map((p) => p.precision) : [original?.certeza ?? 'sin_precision_espacial_propia']),
      limitaciones: limitations,
      propuestaOriginal: original ? { propuesta: original.propuesta, certeza: original.certeza, vigenciaVisual: original.vigenciaVisual } : null,
      seleccionesComprobadas: selected.map((p) => p.id), procesosDevueltos: unique(processes.map((p) => p.id)),
      evidencia: { comprobacionProgramatica: selected.length > 0, observaciones: relevantObservations,
        inspeccionVisualDeclarada: relevantObservations.some((o) => o.evidenciaValida),
        inspeccionManualDeclarada: relevantObservations.some((o) => o.evidenciaValida && o.revisadaManualmente === true) },
      publicacion: { retenido: !!u.denied, restriccionPatrimonial: protectedPlace, aprobadoAutomaticamente: false, advertencia: 'Los controles reales por unidad/hash, derechos y dependencias siguen siendo obligatorios.' },
    };
  });

  const sources = [
    'frontend/public/data/narrative/story.json', 'frontend/public/data/narrative/eventos.json', 'frontend/public/data/narrative/camara.json',
    'frontend/public/data/narrative/correcciones.json', 'frontend/public/data/localizaciones/catalogo.json',
    'frontend/public/data/territorios/historicos.json', 'frontend/public/data/estados/estados.json', 'frontend/public/data/estados/tiempos.json',
    'frontend/src/story/mapa/barcoTransfers.ts', 'frontend/src/story/mapa/earlyRegionalProcesses.ts', 'frontend/src/story/mapa/EarlyProcessDiagram.tsx', 'frontend/src/temporal/continuityReferences.ts', 'frontend/src/map/ContinuityReferenceLayer.tsx', 'frontend/src/story/mapa/narrativeProcesses.ts', 'frontend/src/map/NarrativeProcessLayer.tsx',
    'frontend/src/story/Story.tsx', 'frontend/src/story/StoryMap.tsx',
    'research/e19/E19-VR-MANUAL-VISUAL.md', 'research/e19/evidencia/f6b/cobertura-303.json',
    'research/e19/evidencia/v3/matriz.ts',
  ].filter((p) => existsSync(fileOf(p)));
  const counts = (key: 'estado' | 'clase') => Object.fromEntries(unique(rows.map((r) => r[key])).map((v) => [v, rows.filter((r) => r[key] === v).length]));
  const expeditions = new Map<string, { id: string; eventos: string[]; recorrido: string; limitaciones: string }>();
  for (const e of Object.values(eventPackage.events)) for (const x of e.history?.expeditions ?? []) {
    const previous = expeditions.get(x.id);
    expeditions.set(x.id, { id: x.id, eventos: unique([...(previous?.eventos ?? []), e.key]), recorrido: x.route, limitaciones: x.limitations });
  }
  return {
    schemaVersion: 1, role: 'e19_v3_cobertura_reproducible',
    criterio: 'Decisiones de representación por identidad editorial y planes reales de la consulta común. Las observaciones de navegador se anexan por separado. No son 304 capturas ni certifican que una cámara muestre todo el plan. Ninguna asignación usa palabras del título para crear fechas, familias o coordenadas.',
    insumos: sources.map((p) => ({ archivo: p, sha256: digest(fileOf(p)) })),
    resumen: { originales: rows.filter((r) => r.original).length, total: rows.length, clases: counts('clase'), estados: counts('estado'),
      seleccionesProgramaticas: plans.length, inspeccionesVisualesDeclaradas: rows.filter((r) => r.evidencia.inspeccionVisualDeclarada).length,
      inspeccionesManualesDeclaradas: rows.filter((r) => r.evidencia.inspeccionManualDeclarada).length,
      retenciones: rows.filter((r) => r.publicacion.retenido).map((r) => r.id),
      acontecimientosSinAsociacion: Object.keys(eventPackage.events).filter((id) => !associations(id).length),
    },
    expediciones: [...expeditions.values()].sort((a, b) => a.id.localeCompare(b.id)),
    filas: rows, planes: plans,
  };
}

export function serializeV3Matrix(matrix: ReturnType<typeof buildV3Matrix>) {
  const columns = ['id', 'clase', 'anioOIntervalo', 'fechaDeEstado', 'familiaVisual', 'datosUtilizados', 'tipoRepresentacion', 'componentes', 'estado', 'certezaEspacial', 'limitaciones', 'escenasAsociadas', 'acontecimientosAsociados', 'seleccionesComprobadas', 'procesosDevueltos', 'evidencia', 'hashEditorial'] as const;
  const csvCell = (value: unknown) => `"${(typeof value === 'string' ? value : JSON.stringify(value)).replace(/"/g, '""')}"`;
  return {
    json: JSON.stringify(matrix, null, 2) + '\n',
    csv: [columns.map(csvCell).join(','), ...matrix.filas.map((r) => columns.map((key) => csvCell(r[key])).join(','))].join('\n') + '\n',
  };
}

// Importar el generador desde Vitest nunca escribe evidencia.
if (process.argv.some((p) => resolve(p) === fileURLToPath(import.meta.url))) {
  const matrix = buildV3Matrix();
  const out = serializeV3Matrix(matrix);
  if (process.argv.includes('--check')) {
    if (!existsSync(MATRIX_JSON) || !existsSync(MATRIX_CSV) || readFileSync(MATRIX_JSON, 'utf8') !== out.json || readFileSync(MATRIX_CSV, 'utf8') !== out.csv) {
      console.error('✗ matriz V3 desactualizada: ejecutar el generador; --check no escribió archivos.');
      process.exitCode = 1;
    } else console.log(`✓ matriz V3 coincide: ${matrix.resumen.originales} IDs originales, ${matrix.resumen.total} unidades, ${matrix.resumen.seleccionesProgramaticas} selecciones programáticas; ${matrix.resumen.inspeccionesVisualesDeclaradas} unidades con observación visual declarada.`);
  } else {
    writeFileSync(MATRIX_JSON, out.json); writeFileSync(MATRIX_CSV, out.csv);
    console.log(`✓ matriz V3 generada (${matrix.resumen.total} unidades).`, JSON.stringify(matrix.resumen));
  }
}

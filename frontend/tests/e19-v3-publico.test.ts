/** V3: el énfasis consume únicamente los datos distribuidos y la consulta temporal E19.
 * Los positivos públicos se componen con autorizaciones SINTÉTICAS, solo en memoria.
 * Una referencia física del estuario no acredita una ruta, desembarco ni nuevo punto histórico. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { EditorialData } from '../src/domain/editorial';
import type { NarrativePackage } from '../src/domain/narrative';
import type { NarrativeEventsPackage } from '../src/domain/narrativeEvents';
import type { NarrativeGeoPackage } from '../src/domain/narrativeGeo';
import { CAPAS_VACIAS, capasEnConsulta, type CapasHistoricas, type TerritoriosDoc } from '../src/domain/territorios';
import { buildScenes, type Scene, type SceneEvent } from '../src/story/scenes';
import { contextoDeEscena, fechaDeConsulta } from '../src/story/mapa/contexto';
import { ESTUARIO_REFERENCE, narrativeProcesses, processFrame, type ProcessInput } from '../src/story/mapa/narrativeProcesses';
import { consultaDirecta } from '../src/temporal/consulta';
import { buildInventory, compose, defaultPaths, evaluate, REQUIRED_SCOPES, scanLeaks, type Review } from '../scripts/lib/publication.mjs';
import { loadRealData } from './helpers';
import { syntheticReview } from './publicationFixture';

const paths = defaultPaths(resolve(__dirname, '..'));
const FILE = 'territorios/historicos.json';
const COMPONENT = 'component:territorios-historicos';
const SOLIS = '6R:solis-estuario-1516';
const BASE = ['component:censos', 'scene:qc-solis'];
const realLedgerBefore = readFileSync(paths.ledger);
const realData = loadRealData();
const reviewScenes = buildScenes(realData.editorial!, realData.narrative!, realData.narrativeGeo, realData.narrativeEvents, realData.narrativeCorrections);
const realDoc = JSON.parse(readFileSync(resolve(paths.data, FILE), 'utf8')) as TerritoriosDoc;
const reviewScene = (id: string) => reviewScenes.find((scene) => scene.id === id)!;
const eventOf = (key: string) => reviewScenes.flatMap((scene) => scene.events).find((event) => event.key === key)!;
const sceneWith = (event: SceneEvent, excluded = false): Scene => ({ ...reviewScene('qc-solis'), excluded, events: [event] });
const plan = (scene: Scene | null, extra: Partial<ProcessInput> = {}) => narrativeProcesses({ scene, focusKey: null, futuros: new Set(), doc: null, historical: null, ...extra });

/** Solo el fixture acredita la procedencia de Solís mediante una unidad aprobable.
 * La propuesta real sigue excluida: esta adaptación no escribe ningún dato ni aprobación. */
function fixture(): Review {
  const review = syntheticReview(paths.data);
  const raw = JSON.parse(review.bytes.get(FILE)!.toString('utf8'));
  const expedition = structuredClone(raw.expediciones.find((entry: { id: string }) => entry.id === 'solis-1516'));
  expedition.segun = `${SOLIS} › start`;
  const doc = { ...raw, asentamientos: [], organizaciones: [], organizacionesSinUbicar: [], conexiones: [], redes: [], secuencias: [], acontecimientosVisuales: [], expediciones: [expedition] };
  review.bytes.set(FILE, Buffer.from(JSON.stringify(doc)));
  return review;
}

function publicPackage(ids: string[], review = fixture()) {
  const inventory = buildInventory(review);
  const ledger = {
    declaracionPublica: 'Ensayo sintético V3; no autoriza contenido real.',
    aprobaciones: ids.map((id) => {
      const unit = inventory.byId.get(id)!;
      const scopes = unit.requiredScopes ?? REQUIRED_SCOPES[unit.kind]!;
      return { unidad: id, sha256: unit.sha256, aprobadoPor: 'Persona de prueba sintética', fecha: '2026-10-31', alcance: Object.fromEntries(scopes.map((scope: string) => [scope, true])), reconoce: unit.acks };
    }),
  };
  const evaluation = evaluate(inventory, ledger);
  expect(evaluation.ok, evaluation.blockers.join(' | ')).toBe(true);
  const output = compose(review, inventory, evaluation, ledger, { generatedOn: '2026-10-31' });
  expect(scanLeaks(output.files, inventory, evaluation, review)).toEqual([]);
  const json = <T,>(name: string): T => JSON.parse(output.files.get(name)!.toString('utf8')) as T;
  const editorial: EditorialData = {
    events: json('editorial/events.json'), periods: json('editorial/periods.json'), sources: json('editorial/sources.json'),
    excluded: json('editorial/excluded.json'), threads: json('editorial/threads.json'),
  };
  const geo = output.files.has('narrative/camara.json') ? json<NarrativeGeoPackage>('narrative/camara.json') : undefined;
  const scenes = buildScenes(editorial, json<NarrativePackage>('narrative/story.json'), geo, json<NarrativeEventsPackage>('narrative/eventos.json'));
  const doc = output.files.has(FILE) ? json<TerritoriosDoc>(FILE) : null;
  return { output, scenes, doc, inventory };
}

describe('V3 · énfasis público sobre proyección real compuesta en memoria', () => {
  it('aprobar el episodio sin el componente no recupera la expedición privada ni dibuja el estuario', () => {
    const { output, scenes, doc } = publicPackage([...BASE, `event:${SOLIS}`]);
    expect(scenes[0]!.events.map((event) => event.key)).toContain(SOLIS);
    expect(output.files.has(FILE)).toBe(false);
    expect(doc).toBeNull();
    const result = plan(scenes[0]!, { doc });
    expect(result).toEqual([]);
    expect(processFrame(result)).toBeNull();
  });

  it('el componente y el episodio elegibles permiten solo la referencia física y el vector gráfico prudente', () => {
    const { scenes, doc, output, inventory } = publicPackage([...BASE, COMPONENT, `event:${SOLIS}`]);
    expect(doc?.expediciones?.map((entry) => entry.id)).toEqual(['solis-1516']);
    const result = plan(scenes[0]!, { doc });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ eventId: SOLIS, family: 'exploracion', anchor: [-57.2, -34.9], regional: true, maritimeDirection: true });
    expect(result[0]!.precision).toMatch(/ilustrativa; no itinerario documentado/);
    expect(ESTUARIO_REFERENCE).toEqual([-57.2, -34.9]);
    expect(processFrame(result)).toMatchObject({ center: [-57.2, -34.9], ring: false, clase: 'region_aproximada' });
    expect(inventory.byId.get(COMPONENT)!.content.dependencias['expedicion:solis-1516'].todas).toEqual([`event:${SOLIS}`]);
    expect(output.files.has('narrative/camara.json')).toBe(false);
    for (const process of result) {
      expect(process).not.toHaveProperty('route');
      expect(process).not.toHaveProperty('geometry');
      expect(process).not.toHaveProperty('origin');
      expect(process).not.toHaveProperty('landing');
    }
  });

  it('aprobar solo el componente no convierte un acontecimiento omitido en una señal visible', () => {
    const { scenes, doc } = publicPackage([...BASE, COMPONENT]);
    expect(scenes[0]!.events).toEqual([]);
    expect(doc).toBeNull();
    expect(plan(scenes[0]!, { doc })).toEqual([]);
    // Incluso ante un documento tardío, sin acontecimiento activo no existe énfasis.
    expect(plan(scenes[0]!, { doc: realDoc })).toEqual([]);
  });

  it('las procedencias reales no aprobables siguen excluidas aunque el fixture autorice escena, componente y episodio', () => {
    const { scenes, doc, inventory } = publicPackage([...BASE, COMPONENT, `event:${SOLIS}`], syntheticReview(paths.data));
    const omitted = inventory.byId.get(COMPONENT)!.content.sinVersionAprobable.registros;
    expect(omitted.find((entry: { registro: string }) => entry.registro === 'expedicion:solis-1516')).toBeTruthy();
    expect(doc).toBeNull();
    expect(plan(scenes[0]!, { doc })).toEqual([]);
  });

  it('el episodio futuro y el foco en otro acontecimiento vetan la señal aun con el esquema distribuido', () => {
    const { scenes, doc } = publicPackage([...BASE, COMPONENT, `event:${SOLIS}`]);
    expect(plan(scenes[0]!, { doc, focusKey: SOLIS, futuros: new Set([SOLIS]) })).toEqual([]);
    expect(plan(scenes[0]!, { doc, focusKey: 'otro-episodio' })).toEqual([]);
    expect(plan(null, { doc })).toEqual([]);
  });

  it('el ensayo no modifica el registro real de aprobaciones', () => {
    publicPackage([...BASE, COMPONENT, `event:${SOLIS}`]);
    expect(readFileSync(paths.ledger)).toEqual(realLedgerBefore);
    expect(JSON.parse(realLedgerBefore.toString('utf8')).aprobaciones).toEqual([]);
  });
});

describe('V3 · veto editorial y procedencia de las ubicaciones', () => {
  const tucuman = eventOf('6D:h08-tucuman');

  it.each(['sceneEvent', 'record', 'state'] as const)('un frame fabricado no supera la retención indicada en %s', (where) => {
    const retained: SceneEvent = {
      ...tucuman, key: 'ret:ley-947-1878',
      retained: where === 'sceneEvent', state: where === 'state' ? 'retenido' : 'condicionado',
      record: { ...tucuman.record, key: 'ret:ley-947-1878', retained: where === 'record' },
    };
    expect(retained.frame?.kind).toBe('point');
    expect(plan(sceneWith(retained), { doc: realDoc })).toEqual([]);
  });

  it('una escena excluida nunca genera señales aunque reciba acontecimientos y frames', () => {
    expect(plan(sceneWith(tucuman, true), { doc: realDoc })).toEqual([]);
  });

  it('el punto de un episodio procede del frame entregado, sin buscar otro punto de revisión por ID', () => {
    const shifted: SceneEvent = { ...tucuman, frame: { ...tucuman.frame as Extract<SceneEvent['frame'], { kind: 'point' }>, center: [-58.5, -30.5], pointId: 'punto-del-paquete-de-prueba' } };
    const result = plan(sceneWith(shifted));
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ anchor: [-58.5, -30.5], anchorId: 'punto-del-paquete-de-prueba', maritimeDirection: false });
    expect(result[0]!.precision).toMatch(/no sitio exacto/);
    expect(processFrame(result)).toBeNull();
  });

  it('sin frame ni ubicación resuelta no toma coordenadas de cobertura, texto o del catálogo bruto', () => {
    const unlocated: SceneEvent = { ...tucuman, frame: null };
    expect(unlocated.record.cobertura?.localizaciones).toContain('tucuman');
    expect(plan(sceneWith(unlocated), { doc: realDoc })).toEqual([]);
    expect(plan(sceneWith(unlocated), { doc: realDoc, historical: CAPAS_VACIAS })).toEqual([]);
  });

  it('la expedición asociada a Sancti Spíritu no sustituye la fundación por una llegada al estuario', () => {
    const event = eventOf('6C:sancti-spiritu-1527');
    expect(realDoc.expediciones?.some((expedition) => expedition.eventos.includes(event.key))).toBe(true);
    const result = plan(sceneWith(event), { doc: realDoc });
    const gaboto = realData.narrativeGeo!.points.gaboto!;
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ eventId: event.key, family: 'fundacion', anchorId: 'gaboto', anchor: [gaboto.lon, gaboto.lat], maritimeDirection: false });
  });

  it('el asentamiento sin frame se enfatiza solo con su ubicación ya resuelta en E19 y desaparece tras el abandono', () => {
    const event: SceneEvent = { ...eventOf('6C:sancti-spiritu-1527'), frame: null };
    const scene = sceneWith(event);
    // La expedición tiene un permiso propio. Aquí se prueba el paquete que conserva
    // el asentamiento y omite ese recurso: su ausencia no impide usar la ciudad aprobada.
    const cityDoc: TerritoriosDoc = { ...realDoc, expediciones: [] };
    const historicalAt = (year: string) => capasEnConsulta(cityDoc, fechaDeConsulta(consultaDirecta(year)), contextoDeEscena(scene, event.key, { atribucion: false }));
    const during = historicalAt('1528');
    const gaboto = realData.narrativeGeo!.points.gaboto!;
    const result = plan(scene, { doc: cityDoc, historical: during });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ eventId: event.key, anchor: [gaboto.lon, gaboto.lat], anchorId: 'gaboto', maritimeDirection: false });
    expect(plan(scene, { doc: cityDoc, historical: historicalAt('1530') })).toEqual([]);
    expect(plan(scene, { doc: null, historical: during })).toEqual([]);
  });

  it('un antecedente patrimonial no se convierte en aparición del asentamiento activo', () => {
    const event: SceneEvent = { ...eventOf('6C:sancti-spiritu-1527'), frame: null };
    const scene = sceneWith(event);
    const cityDoc: TerritoriosDoc = { ...realDoc, expediciones: [] };
    const resolved = capasEnConsulta(cityDoc, fechaDeConsulta(consultaDirecta('1528')), contextoDeEscena(scene, event.key, { atribucion: false }));
    const historical: CapasHistoricas = { ...resolved, ciudades: resolved.ciudades.map((city) => ({ ...city, estado: 'antecedente' })) };
    expect(plan(scene, { doc: cityDoc, historical })).toEqual([]);
  });

  it('una sede recibe énfasis únicamente cuando la consulta la resuelve y la organización existe en el documento disponible', () => {
    const event: SceneEvent = { ...eventOf('6C:virreinato-1776'), frame: null };
    const scene = sceneWith(event);
    const historical = capasEnConsulta(realDoc, fechaDeConsulta(consultaDirecta('1776')), contextoDeEscena(scene, event.key, { atribucion: false }));
    expect(historical.organizaciones.some((seat) => seat.entidad === '6S:E-VRP')).toBe(true);
    const result = plan(scene, { doc: realDoc, historical });
    expect(result.some((process) => process.family === 'administracion' && process.basis === 'organizacion:6S:E-VRP')).toBe(true);
    expect(plan(scene, { doc: realDoc, historical: CAPAS_VACIAS })).toEqual([]);
    expect(plan(scene, { doc: null, historical })).toEqual([]);
  });
});

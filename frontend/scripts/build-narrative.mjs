#!/usr/bin/env node
/**
 * Estructura narrativa 6G (PROVISIONAL) → public/data/narrative/story.json   (Fase 6H)
 *
 * Lee (solo lectura) de `research/ampliacion-concurso/6G-direccion-narrativa/`:
 *   · cronologia-maestra.json  → 7 capítulos, 20 escenas maestras, 10 subescenas de Malvinas, gates;
 *   · matriz-consolidacion.csv → título y fecha textual de cada acontecimiento referido por una escena.
 * y del propio frontend (public/data/editorial) para los acontecimientos 5H que aún no están en los paquetes 6C–6F.
 *
 * Reglas (se verifican y el script falla si no se cumplen):
 *   · NADA se aprueba: todo gate de revisión queda «pending» y la publicación «not_approved».
 *   · No se copia ninguna ficha de acontecimiento ni coordenada: solo la estructura, los textos de 6G y, por cada
 *     acontecimiento referido, su título, su fecha textual y los ids de fuentes. El detalle vive en los paquetes de origen.
 *   · Un acontecimiento que 5D retiene como «condicionado» se marca `retained`: se nombra, no se presenta como hecho.
 * Determinista. `--check` verifica que el archivo publicado coincide con lo que se generaría.
 */
import { integrateHistoryStory } from './lib/history.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, '..', 'research', 'ampliacion-concurso', '6G-direccion-narrativa');
const OUT = join(ROOT, 'public', 'data', 'narrative');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const sha = (f) => createHash('sha256').update(readFileSync(join(SRC, f))).digest('hex');

const master = JSON.parse(readFileSync(join(SRC, 'cronologia-maestra.json'), 'utf8'));
const editorialEvents = JSON.parse(readFileSync(join(ROOT, 'public/data/editorial/events.json'), 'utf8'));
const excluded = JSON.parse(readFileSync(join(ROOT, 'public/data/editorial/excluded.json'), 'utf8'));

/* CSV mínimo con comillas (sin dependencias). */
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h.replace(/^﻿/, ''), r[i]])));
}
const matrix = new Map(parseCsv(readFileSync(join(SRC, 'matriz-consolidacion.csv'), 'utf8')).map((r) => [`${r.paquete}:${r.id_origen}`, r]));
const edById = new Map(editorialEvents.map((e) => [e.id, e]));
/* Mismo proceso legal con ids distintos entre paquetes (6G, matriz de consolidación). */
const ALIAS = { 'ley-14408-provincializaciones-1955': 'ley-14408-1955' };
const retainedById = new Map(excluded.conditioned.map((c) => [c.id, c]));

/* ── Invariantes de 6G ── */
if (master.publicationApproved !== false || master.publicationEligible !== false) fail('6G declara publicación aprobada/elegible: no se acepta.');
if (master.chapters.length !== 7 || master.scenes.length !== 20 || master.malvinasNestedScenes.length !== 10) fail('Se esperaban 7 capítulos, 20 escenas y 10 subescenas de Malvinas.');
if (JSON.stringify(master).match(/"coordinates"|"latitude"|"longitude"/)) fail('El paquete 6G trae coordenadas: no se integran.');

const GATE_OK = (r) => Object.entries(r).every(([k, v]) => (k === 'publication' ? v === 'not_approved' : v === 'pending' || v === 'not_applicable'));
const hechoOf = (ref) => {
  const key = `${ref.package}:${ref.id}`;
  const base = { package: ref.package, id: ref.id, sourceIds: ref.sourceIds ?? [], tier: ref.tier ?? null };
  const row = matrix.get(key);
  const ed = edById.get(ALIAS[ref.id] ?? ref.id);
  const held = retainedById.get(ref.id);
  let title, date;
  if (row) { title = row.titulo_origen; date = row.fecha_textual; }
  else if (ed) { title = ed.title; date = ed.actDate.label; }
  else if (held) { title = held.title; date = held.date; }
  else fail(`Acontecimiento sin título resoluble: ${key}`);
  return {
    ...base, title, date,
    ...(ed ? { editorialId: ed.id } : {}),
    ...(held ? { retained: true } : {}),
  };
};

/* Un mismo acontecimiento citado por dos paquetes (6D y 5H) se muestra una vez, con las fuentes de ambos. */
const dedupe = (list) => {
  const out = new Map();
  for (const h of list) {
    const k = h.editorialId ?? `${h.package}:${h.id}`;
    const cur = out.get(k);
    if (cur) cur.sourceIds = [...new Set([...cur.sourceIds, ...h.sourceIds])];
    else out.set(k, { ...h });
  }
  return [...out.values()];
};

const normScene = (s, kind, extra) => {
  if (!GATE_OK(s.review)) fail(`${s.id}: un gate de revisión no está pendiente.`);
  return {
    id: s.id,
    kind,
    chapterId: s.chapterId ?? extra.chapterId,
    periodId: s.periodId ?? 'gp-7',
    tier: s.tier ?? 'nested',
    title: s.title,
    date: s.date,
    lead: s.copy.lead,
    comprehension: s.comprehension,
    expand: s.copy.expand,
    protagonists: s.protagonists ?? [],
    map: s.map,
    rights: s.rights,
    review: s.review,
    hechos: dedupe(s.eventRefs.map(hechoOf)),
    ...(kind === 'nested' ? { parentSceneId: extra.parent, stepNumber: Number(s.id.split('-')[1]), sourceScene: s.sourceScene } : {}),
  };
};

/* Subescenas de Malvinas → escena maestra que las contiene (por su fecha); la primera abre el capítulo. */
const PARENT = { 'malvinas-01': 's18', 'malvinas-02': 's18', 'malvinas-03': 's18', 'malvinas-04': 's19', 'malvinas-05': 's20', 'malvinas-06': 's20', 'malvinas-07': 's20', 'malvinas-08': 's20', 'malvinas-09': 's20', 'malvinas-10': 's20' };
const scenes = [
  ...master.scenes.map((s) => normScene(s, 'master', {})),
  ...master.malvinasNestedScenes.map((s) => normScene(s, 'nested', { chapterId: 'cap-7', parent: PARENT[s.id] })),
];
const byId = new Map(scenes.map((s) => [s.id, s]));
if (byId.size !== scenes.length) fail('Ids de escena repetidos.');

/* Secuencia de lectura: el orden de las maestras, con cada paso de Malvinas tras la escena que lo contiene
   (el primero, «Mirar hacia el Atlántico», abre el capítulo 7 antes de s18). */
const sequence = [];
for (const s of master.scenes) {
  if (s.id === 's18') sequence.push('malvinas-01');
  sequence.push(s.id);
  for (const n of master.malvinasNestedScenes) if (PARENT[n.id] === s.id && n.id !== 'malvinas-01') sequence.push(n.id);
}
if (new Set(sequence).size !== scenes.length || sequence.length !== 30) fail('La secuencia de lectura no cubre las 30 escenas.');

const chapters = master.chapters.map((c, i) => ({
  id: c.id, order: i + 1, title: c.title, period: c.period,
  sceneIds: sequence.filter((id) => byId.get(id).chapterId === c.id),
}));
for (const c of chapters) for (const id of c.sceneIds) if (byId.get(id).chapterId !== c.id) fail('Capítulo inconsistente.');

const story = {
  schemaVersion: 1,
  status: 'propuesta_en_revision_humana',
  publicationApproved: false,
  publicationEligible: false,
  asOf: master.asOf,
  note: 'Generado por scripts/build-narrative.mjs desde research/ampliacion-concurso/6G-direccion-narrativa (Fase 6G). No editar a mano. Toda escena es una propuesta en revisión: ningún gate de revisión está aprobado y nada está listo para publicar.',
  source: 'research/ampliacion-concurso/6G-direccion-narrativa',
  counts: { chapters: chapters.length, masterScenes: master.scenes.length, nestedScenes: master.malvinasNestedScenes.length, hechosReferidos: scenes.reduce((n, s) => n + s.hechos.length, 0) },
  inputsSha256: { 'cronologia-maestra.json': sha('cronologia-maestra.json'), 'matriz-consolidacion.csv': sha('matriz-consolidacion.csv') },
  design: { mapRule: master.design.mapRule, contemporaryReferenceRule: master.design.contemporaryReferenceRule },
  globalGates: master.globalGates,
  optionalLayers: master.optionalLayers.map((l) => ({ id: l.id, label: l.label, defaultEnabled: l.defaultEnabled, publicationEligible: l.publicationEligible, integrated: false })),
  chapters,
  sequence,
  scenes: sequence.map((id) => byId.get(id)),
};

/* ── Destinos de cámara 6I (georreferenciación): candidatos, sin aprobar. Solo se publica lo que la cámara necesita. ── */
const SRC6I = resolve(ROOT, '..', 'research', 'ampliacion-concurso', '6I-georreferenciacion');
const sha6i = (f) => createHash('sha256').update(readFileSync(join(SRC6I, f))).digest('hex');
const geoScenes = JSON.parse(readFileSync(join(SRC6I, 'escenas-geograficas.json'), 'utf8'));
const geoPoints = JSON.parse(readFileSync(join(SRC6I, 'localizaciones-verificadas.geojson'), 'utf8'));
const decisionRows = parseCsv(readFileSync(join(SRC6I, 'decisiones-humanas.csv'), 'utf8'));
if (geoScenes.publicable !== false || geoScenes.publicationApproved !== false || geoPoints.publicable !== false) fail('6I declara algo publicable/aprobado: no se acepta.');
if (geoScenes.escenas.length !== 30 || geoPoints.features.length !== 36 || decisionRows.length !== 36) fail('6I: se esperaban 30 escenas, 36 puntos y 36 decisiones.');
if (geoScenes.escenas.some((e) => !byId.has(e.id))) fail('6I trae una escena que no existe en 6G.');
const points = {};
for (const f of geoPoints.features) {
  const p = f.properties;
  if (f.geometry.type !== 'Point' || p.publicable !== false || p.marcadorDeAcontecimientoPermitido !== false) fail(`6I: el punto ${f.id} no cumple las reglas (Point, publicable=false, sin marcador exacto).`);
  points[f.id] = {
    id: f.id, name: p.nombre, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], clase: p.clase, metodo: p.metodo, precision: p.precision,
    confianza: p.confianza, fuenteCoordenadas: p.fuenteCoordenadas, licencia: p.licencia, atribucion: p.atribucion, justificacion: p.justificacion, errorMetros: p.errorMetros,
  };
}
const geoSceneOut = {};
for (const e of geoScenes.escenas) {
  const c = e.camara;
  for (const id of [e.localizacionPrincipal, ...e.localizacionesCandidatas, ...c.encuadreConjuntoIds].filter(Boolean)) if (!points[id]) fail(`6I: ${e.id} cita un punto inexistente (${id}).`);
  geoSceneOut[e.id] = {
    clase: e.clasePrincipal, modo: c.modo, center: c.centro, zoom: c.zoomOrientativoDiseno, principal: e.localizacionPrincipal,
    candidatos: e.localizacionesCandidatas, conjunto: c.encuadreConjuntoIds, motivoSinAncla: e.motivoSinAncla,
    eventosSinCoordenada: e.eventosSinCoordenada, instruccion: c.instruccion,
  };
}
const counts6i = { scenes: 30, points: Object.keys(points).length, decisionesPendientes: decisionRows.filter((r) => r.estado === 'pendiente').length };
const byClass = {};
for (const e of geoScenes.escenas) byClass[e.clasePrincipal] = (byClass[e.clasePrincipal] ?? 0) + 1;
const camara = {
  schemaVersion: 1,
  status: 'candidato_en_revision_humana',
  publicable: false,
  publicationApproved: false,
  note: 'Generado por scripts/build-narrative.mjs desde research/ampliacion-concurso/6I-georreferenciacion (Fase 6I). No editar a mano. Los puntos orientan la cámara: NO son marcadores de acontecimientos ni emplazamientos históricos salvo los dos «comprobados», y aun así son puntos representativos de un edificio o parque actual.',
  source: 'research/ampliacion-concurso/6I-georreferenciacion',
  counts: { ...counts6i, scenesByClass: byClass },
  inputsSha256: Object.fromEntries(['escenas-geograficas.json', 'localizaciones-verificadas.geojson', 'decisiones-humanas.csv', 'insumos.sha256.json'].map((f) => [f, sha6i(f)])),
  points,
  scenes: geoSceneOut,
  anomaliasCsv6C: geoScenes.anomaliasCsv6C,
  decisiones: decisionRows.map((r) => ({
    id: r.id, prioridad: r.prioridad, escena: r.escena, titulo: r.titulo, hallazgo: r.hallazgo, decisionPropuesta: r.decisionPropuesta,
    bloqueaPublicacion: r.bloqueaPublicacion === 'sí', estado: r.estado,
  })),
};
if (camara.decisiones.some((d) => d.estado !== 'pendiente')) fail('6I: una decisión humana figura resuelta; esta integración no resuelve nada por suposición.');

integrateHistoryStory(story);
camara.scenes.s03 = { ...camara.scenes.s03, clase: 'sin_respaldo', modo: 'pausa_documental', center: null, principal: null, candidatos: [], conjunto: [], motivoSinAncla: 'Barco I no tiene sitio puntual verificado; no se hereda el ancla de Santa Fe.', instruccion: 'Secuencia documental, sin pines ni trayectorias.' };
// E20 (2009): encuadre regional propio del acontecimiento 6E:p2009 dentro de malvinas-01. No cambia el encuadre general de la escena ni el de s17.
camara.scenes['malvinas-01'].encuadresEventos = { '6E:p2009': { modo: 'encuadre_regional', radioGrados: 12 } };
camara.counts.scenesByClass = Object.fromEntries([...new Set(Object.values(camara.scenes).map(s=>s.clase))].map(c=>[c,Object.values(camara.scenes).filter(s=>s.clase===c).length]));

if (CHECK) {
  const drift = [];
  for (const [f, v] of [['story.json', story], ['camara.json', camara]]) {
    const p = join(OUT, f);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== stable(v)) drift.push(f);
  }
  if (drift.length) fail('public/data/narrative no coincide con lo que generarían 6G/6I: ' + drift.join(', ') + '. Ejecutar: npm run narrative');
  console.log(`✓ public/data/narrative coincide con 6G y 6I (${story.counts.chapters} capítulos, ${story.counts.masterScenes} escenas, ${story.counts.nestedScenes} pasos de Malvinas; ${counts6i.points} puntos de cámara; ${counts6i.decisionesPendientes} decisiones humanas pendientes; nada aprobado)`);
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'story.json'), stable(story));
  writeFileSync(join(OUT, 'camara.json'), stable(camara));
  console.log(`✓ destinos de cámara 6I: ${counts6i.points} puntos, ${JSON.stringify(byClass)}, ${counts6i.decisionesPendientes} decisiones pendientes.`);
  console.log(`✓ ${story.counts.chapters} capítulos, ${story.counts.masterScenes} escenas y ${story.counts.nestedScenes} pasos de Malvinas publicados en el prototipo (propuesta en revisión; publicationApproved=false).`);
}

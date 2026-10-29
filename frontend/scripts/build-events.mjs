#!/usr/bin/env node
/**
 * Acontecimientos 6C–6F (PROVISIONALES) → public/data/narrative/eventos.json   (Fase 6J)
 *
 * Lee (solo lectura) los paquetes de investigación 6C (orígenes y colonias), 6D (conflictos y territorio), 6E (Malvinas) y 6F
 * (símbolos y cultura), más la cobertura geográfica de 6I, y arma los registros que la interfaz consulta bajo demanda.
 *
 * Reglas (se verifican; el script falla si no se cumplen):
 *   · Solo se integran los acontecimientos que 6G cita en sus escenas, sus ampliaciones de batalla (6D) y los eventos de Malvinas
 *     (6E) que 6G no asignó pero que caen dentro del rango de una subescena (regla por fecha, declarada en cada registro).
 *   · Nada se promueve: todo sigue publicable=false y con revisión pendiente; el estado de certeza original se conserva
 *     («corroborado», «condicionado», «documentado con reservas», «candidato»). «Corroborado» NO es aprobación.
 *   · No se copian coordenadas: la localización de cámara sale de 6I (ver camara.json). Aquí solo se vincula cada acontecimiento
 *     con los ids de punto de 6I.
 *   · Un acontecimiento con ficha 5D se resuelve con esa ficha; uno que 5D retiene como condicionado se nombra sin resumen.
 *   · Un mismo acontecimiento que aparece en dos investigaciones se muestra una sola vez (6G ya los consolidó por escena).
 *   · No hay imágenes ni material gráfico.
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría.
 */
import { integrateHistoryEvents } from './lib/history.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RES = resolve(ROOT, '..', 'research', 'ampliacion-concurso');
const OUT = join(ROOT, 'public', 'data', 'narrative');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const rd = (...p) => readFileSync(join(RES, ...p), 'utf8');
const rj = (...p) => JSON.parse(rd(...p));
const sha = (...p) => createHash('sha256').update(readFileSync(join(RES, ...p))).digest('hex');

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  head[0] = head[0].replace(/^﻿/, '');
  return { head, body: body.filter((r) => r.length > 1 || r[0]) };
}

const story = JSON.parse(readFileSync(join(ROOT, 'public/data/narrative/story.json'), 'utf8'));
const editorial = JSON.parse(readFileSync(join(ROOT, 'public/data/editorial/events.json'), 'utf8'));
const edById = new Map(editorial.map((e) => [e.id, e]));

/* ── Catálogos de fuentes por paquete (solo se publican las citadas) ── */
const SRC_CFG = {
  '6C': { file: '6C-origenes-colonias/fuentes.csv', map: (r) => ({ title: r.titulo, author: r.autor_editor, url: r.url, lectura: r.lectura_efectiva, licencia: r.licencia, cautela: r.observaciones,
    // Conservar la clasificación aunque la ruta relativa se retire de la salida.
    // Reparar columnas no convierte un informe del proyecto en bibliografía pública.
    ...(/^Informe (de investigación|cartográfico)$/.test(r.tipo) && r.url?.startsWith('../') ? { kind: 'internal_report' } : {}),
  }) },
  '6D': { file: '6D-conflictos-territorio/fuentes.csv', map: (r) => ({ title: r.title, author: r.author ?? '', url: r.url, lectura: r.reading_status, licencia: r.rights, cautela: '' }) },
  '6E': { file: '6E-malvinas/fuentes.csv', map: (r) => ({ title: r.titulo, author: r.autor, url: r.url, lectura: r.lectura, licencia: r.licencia, cautela: r.cautela }) },
  '6F': { file: '6F-simbolos-cultura/fuentes.csv', map: (r) => ({ title: r.titulo, author: r.autor_o_institucion, url: r.URL, lectura: r.lectura_y_limite, licencia: '', cautela: '' }) },
};
const catalog = {};
const malformed = {};
for (const [pkg, cfg] of Object.entries(SRC_CFG)) {
  const { head, body } = parseCsv(rd(cfg.file));
  catalog[pkg] = new Map();
  malformed[pkg] = [];
  for (const cells of body) {
    const r = Object.fromEntries(head.map((h, i) => [h, cells[i] ?? '']));
    // Una fila con más o menos columnas que el encabezado está desalineada (6I lo registra): NO se interpreta; solo se conserva el id.
    if (cells.length !== head.length) { malformed[pkg].push(cells[0]); catalog[pkg].set(cells[0], { title: null, malformed: true }); continue; }
    // Campos bibliográficos explícitos opcionales; no inferir autor/fecha del título.
    const metadata = Object.fromEntries(['date', 'version', 'urlFicha', 'urlDescarga'].filter(k => r[k]).map(k => [k, r[k]]));
    const m = { ...cfg.map(r), ...metadata };
    catalog[pkg].set(r.id, { ...m, url: /^https?:\/\//.test(m.url) ? m.url : '' });
  }
}
const usedSources = new Map();
const srcRef = (pkg, id) => { const k = `${pkg}:${id}`; usedSources.set(k, catalog[pkg]?.get(id) ?? { title: null, missing: true }); return k; };

const clean = (s) => (typeof s === 'string' ? s.trim() : s);
/* El validador de contenido publicable prohíbe el nombre de la base cartográfica restringida en los datos. Una reserva de 6C la nombra solo para
   advertir que NO se use su mapa: se conserva el sentido sin el nombre (sustitución declarada, solo en la copia publicada). */
const REDACT = [[/mapa esquemático de ANIDA/g, 'mapa esquemático de una fuente cartográfica de licencia restringida']];
const redact = (str) => REDACT.reduce((t, [re, to]) => t.replace(re, to), str);
const REVIEW = { editorial: 'pending', historical: 'pending', rights: 'pending', publication: 'not_approved' };

/* ── Normalizadores por paquete ── */
const c6 = rj('6C-origenes-colonias/eventos.candidatos.json').events;
const d6doc = rj('6D-conflictos-territorio/eventos.candidatos.json');
const e6 = rj('6E-malvinas/cronologia.candidata.json');
const f6 = rj('6F-simbolos-cultura/eventos.candidatos.json');
const simbolos6 = rj('6F-simbolos-cultura/simbolos-historicos.json');
const cobertura6i = rj('6I-georreferenciacion/escenas-geograficas.json').coberturaEventos;
const master = rj('6G-direccion-narrativa/cronologia-maestra.json');

const uniqSources = (list) => {
  const seen = new Map();
  for (const s of list) {
    const k = s.ref;
    if (!seen.has(k)) seen.set(k, { ref: k, locators: [], lectura: s.lectura ?? null });
    if (s.locator && !seen.get(k).locators.includes(s.locator)) seen.get(k).locators.push(s.locator);
  }
  return [...seen.values()];
};

function norm6C(e) {
  return {
    title: e.title, date: e.date.display, summary: e.summary, importance: e.narrative?.whyItMatters ?? null,
    place: e.place?.label ?? null, kind: e.kind, extra: [e.jurisdiction && `Jurisdicción: ${e.jurisdiction}`, e.founder && `Fundador según la tradición historiográfica citada: ${e.founder}`].filter(Boolean),
    state: 'candidato', reservas: (e.warnings ?? []).map(redact), actors: [],
    sources: uniqSources((e.sources ?? []).map((id) => ({ ref: srcRef('6C', id) }))), rights: e.license?.reuse ?? '',
  };
}
function norm6D(e) {
  const claims = e.claims ?? [];
  const states = claims.map((c) => c.estado);
  const state = e.status === 'condicionado' || states.includes('condicionado') ? 'condicionado' : states.length > 0 && states.every((s) => s === 'corroborado') ? 'corroborado' : 'candidato';
  const claimSources = claims.flatMap((c) => (c.fuentes ?? []).map((f) => ({ ref: srcRef('6D', f.sourceId), locator: f.locator, lectura: f.lectura })));
  const legacy = (e.sources ?? []).map((s) => ({ ref: srcRef('6D', s.sourceId ?? s.id ?? String(s)), locator: s.locator }));
  const date = e.date.label ?? [e.date.start, e.date.end].filter(Boolean).join(' – ') + (e.date.precision ? ` (${e.date.precision})` : '');
  const actors = (e.actors ?? []).map((a) => (typeof a === 'string' ? a : a.name)).filter(Boolean).slice(0, 8);
  return {
    title: e.title, date, summary: e.context, consequence: e.consequence ?? null,
    place: e.location?.named ?? (e.location?.status === 'unlocated' ? null : null),
    kind: 'hecho', extra: [], state, reservas: [], actors,
    sources: uniqSources(claimSources.length > 0 ? claimSources : legacy), rights: 'Redacción de la investigación; derechos de las obras citadas por verificar.',
  };
}
function norm6E(e) {
  return {
    title: e.titulo, date: [e.fecha.inicio, e.fecha.fin].filter(Boolean).join(' – '), summary: e.resumen, context: e.contexto ?? null, consequence: e.consecuencias ?? null,
    place: e.lugar?.nombre ?? null, kind: e.tipoAfirmacion, hilo: e.hilo, extra: [],
    state: e.estadoCerteza?.estado === 'condicionado' ? 'condicionado' : 'documentado_con_reservas',
    reservas: [e.estadoCerteza?.reserva].filter(Boolean), actors: [],
    sources: uniqSources((e.fuentes ?? []).map((f) => ({ ref: srcRef('6E', f.fuenteId), locator: f.localizador }))), rights: e.derechosUso?.texto ?? '',
  };
}
function norm6F(e) {
  return {
    title: e.titulo, date: e.fecha, summary: e.resumen, place: e.lugar?.nombre ?? null, kind: e.tipo, extra: [], state: 'candidato', reservas: [], actors: [],
    marcador: e.marcador ?? null, sources: uniqSources((e.fuentes ?? []).map((id) => ({ ref: srcRef('6F', id) }))), rights: 'Hechos y metadatos; sin imágenes ni audio. Derechos de las obras citadas por verificar.',
  };
}

const raw = new Map();
for (const e of c6) raw.set(`6C:${e.id}`, { pkg: '6C', e, n: norm6C });
for (const e of d6doc.events) raw.set(`6D:${e.id}`, { pkg: '6D', e, n: norm6D });
for (const e of e6.eventos) raw.set(`6E:${e.id}`, { pkg: '6E', e, n: norm6E });
for (const e of f6.eventos) raw.set(`6F:${e.id}`, { pkg: '6F', e, n: norm6F });

/* ── Cobertura geográfica 6I por acontecimiento ── */
const cobertura = {};
for (const c of cobertura6i) cobertura[c.evento] = { clase: c.clase, localizaciones: c.localizaciones, necesidad: c.necesidadGeografica };

/* ── Acontecimientos por escena ── */
// Regla por fecha para los eventos de 6E que 6G no asignó: dentro del rango de la subescena (declarada en cada registro).
const M_RANGE = [
  ['malvinas-02', '1764', '1774'], ['malvinas-03', '1775', '1829'], ['malvinas-04', '1830', '1959'], ['malvinas-05', '1960', '1976'],
  ['malvinas-06', '1982-04-02', '1982-04-03'], ['malvinas-07', '1982-04-04', '1982-06-13'], ['malvinas-08', '1982-06-14', '1988'], ['malvinas-09', '1989', '2025'], ['malvinas-10', '2026', '2099'],
];
const norm = (d, end) => (d.length === 4 ? d + (end ? '-12-31' : '-01-01') : d.length === 7 ? d + (end ? '-31' : '-01') : d);
const keyDate = (d) => norm(String(d), false);
const referencedKeys = new Set(story.scenes.flatMap((s) => s.hechos.map((h) => `${h.package}:${h.id}`)));
const extraByScene = {};
for (const e of e6.eventos) {
  const key = `6E:${e.id}`;
  if (referencedKeys.has(key)) continue;
  const start = e.fecha.inicio;
  const hit = M_RANGE.find(([, a, b]) => norm(start, false) >= norm(a, false) && norm(start, false) <= norm(b, true));
  if (!hit) fail(`6E: ${key} no cae en ningún rango de subescena (${start}).`);
  (extraByScene[hit[0]] ??= []).push(key);
}
for (const k of Object.keys(extraByScene)) extraByScene[k].sort((a, b) => keyDate(raw.get(a).e.fecha.inicio).localeCompare(keyDate(raw.get(b).e.fecha.inicio)));

const events = {};
const sceneEvents = {};
const battle = d6doc.battleExpansions;
const childrenOf = (parentId) =>
  battle.filter((b) => b.parentEventId === parentId).map((b) => ({
    id: b.id, title: b.title, date: b.date.value + (b.date.precision ? ` (${b.date.precision.replace(/_/g, ' ')})` : ''),
    summary: b.claims?.[0]?.text ?? '', state: b.date.estado === 'condicionado' || (b.claims ?? []).some((c) => c.estado === 'condicionado') ? 'condicionado' : 'corroborado',
    place: b.location?.reason && b.location?.status !== 'unlocated' ? b.location.reason : null,
    sources: uniqSources((b.claims ?? []).flatMap((c) => (c.fuentes ?? []).map((f) => ({ ref: srcRef('6D', f.sourceId), locator: f.locator, lectura: f.lectura })))),
  }));

/* E15-I: la ficha final de un acontecimiento retenido viaja como PROPUESTA (`fichaPropuesta`) con sus fuentes. No lo promueve: sigue `retained` y
   `state:'retenido'`; solo hace que el hash de la unidad cubra el texto que el autor debe revisar antes de autorizar el cambio de retención. */
const FICHAS_RETENIDAS = join(ROOT, '..', 'research', 'contenido-editorial', 'fichas-retenidas.review.json');
const fichasRetenidas = existsSync(FICHAS_RETENIDAS) ? JSON.parse(readFileSync(FICHAS_RETENIDAS, 'utf8')) : [];
const proposalOf = (key) => {
  const p = fichasRetenidas.find((f) => f.key === key);
  if (!p) return {};
  const sources = Object.entries(p.sources).map(([sid, src]) => {
    const ref = `5D:${sid}`;
    usedSources.set(ref, { title: src.title, author: '', url: src.url, lectura: 'Lectura declarada por la investigación documental del proyecto; sin cotejo en la integración editorial.', licencia: '', cautela: 'Fuente de una ficha propuesta bajo retención: no está aprobada.' });
    return { ref, locators: [], lectura: null };
  });
  return { sources, fichaPropuesta: { record: p.record, ficha: p.ficha } };
};
const retainedIds = new Set(JSON.parse(readFileSync(join(ROOT, 'public/data/editorial/excluded.json'), 'utf8')).conditioned.map((c) => c.id));
for (const sc of story.scenes) {
  const keys = [];
  for (const h of sc.hechos) {
    if (h.editorialId) {
      const ed = edById.get(h.editorialId);
      keys.push(`5D:${h.editorialId}`);
      events[`5D:${h.editorialId}`] ??= { key: `5D:${h.editorialId}`, id: h.editorialId, pkg: '5D', title: ed.title, date: ed.actDate.label, editorialId: h.editorialId, state: 'ficha_5d', cobertura: cobertura[`6D:${h.editorialId}`] ?? cobertura[`5H:${h.editorialId}`] ?? null, review: REVIEW };
      continue;
    }
    const key = `${h.package}:${h.id}`;
    if (h.retained || retainedIds.has(h.id)) {
      keys.push(`ret:${h.id}`);
      events[`ret:${h.id}`] ??= { key: `ret:${h.id}`, id: h.id, pkg: h.package, title: h.title, date: h.date, retained: true, state: 'retenido', ...proposalOf(`ret:${h.id}`), review: REVIEW };
      continue;
    }
    keys.push(key);
  }
  for (const k of extraByScene[sc.id] ?? []) keys.push(k);
  sceneEvents[sc.id] = [...new Set(keys)];
}
for (const keys of Object.values(sceneEvents)) {
  for (const key of keys) {
    if (events[key]) continue;
    const r = raw.get(key);
    if (!r) fail(`Acontecimiento sin registro de origen: ${key}`);
    const n = r.n(r.e);
    const agregado = Object.values(extraByScene).some((l) => l.includes(key));
    events[key] = {
      key, id: r.e.id, pkg: r.pkg, ...n,
      ...(r.pkg === '6D' ? { children: childrenOf(r.e.id) } : {}),
      ...(agregado ? { agregadoPorFecha: true } : {}),
      cobertura: cobertura[key] ?? null, review: REVIEW,
    };
    if (events[key].children?.length === 0) delete events[key].children;
  }
}
// El mismo acontecimiento no debe figurar dos veces en una escena con claves distintas (misma fecha y título)
for (const [sid, keys] of Object.entries(sceneEvents)) {
  const seen = new Set();
  for (const k of keys) { const sig = `${events[k].title}|${events[k].date}`; if (seen.has(sig)) fail(`${sid}: acontecimiento duplicado (${sig}).`); seen.add(sig); }
}

/* ── Símbolos (6F): línea de tiempo tipográfica por símbolo; ninguna imagen ── */
const symbolOf = (s) => ({
  id: s.id, nombre: s.nombre, creacion: s.creacion,
  hitos: (s.reconocimiento_y_normas ?? s.reconocimiento_y_versiones ?? []).map((h) => ({ fecha: h.fecha, hecho: h.hecho, nota: h.nota ?? null, fuentes: (h.fuentes ?? []).map((id) => srcRef('6F', id)) })),
  representaciones: (s.representaciones_historicas ?? []).map((r) => ({ id: r.id, fecha: r.fecha, estado: r.estado, descripcion: r.descripcion ?? null, fuente: r.fuente ? srcRef('6F', r.fuente) : null, imagenDisponible: false })),
  relatoIncierto: s.relato_incierto ?? null, cambiosGraficos: s.cambios_graficos ?? null, leyenda: s.leyendaIconografica ?? null,
  fuentes: (s.fuentes ?? []).map((id) => srcRef('6F', id)),
});
const simbolos = simbolos6.simbolos.map(symbolOf);
if (simbolos.some((s) => s.representaciones.some((r) => r.imagenDisponible))) fail('Los símbolos no pueden traer imágenes.');
const symbolScenes = master.symbolPolicy.map((p) => ({ eventId: p.eventId, placement: p.placement, rule: p.rule }));

/* ── Capa cultural (opcional, apagada por defecto) ── */
const layer = master.optionalLayers.find((l) => l.id === 'hitos-culturales');
const cultural = {
  id: 'hitos-culturales', label: 'Hitos culturales', defaultEnabled: false, contexto: layer.context, presentacion: layer.presentation,
  eventos: f6.eventos.filter((e) => e.capa === 'hitos-culturales' || e.tipo === 'deportivo-cultural').map((e) => ({ key: `6F:${e.id}`, ...norm6F(e), cobertura: cobertura[`6F:${e.id}`] ?? null, review: REVIEW })),
};
if (cultural.eventos.length !== 3) fail('Se esperaban 3 hitos culturales (1978, 1986, 2022).');

/* ── Lecturas ampliadas de 6D sobre la independencia: se asocian a las escenas por sus acontecimientos ── */
const sceneOfEvent = {};
for (const [sid, keys] of Object.entries(sceneEvents)) for (const k of keys) (sceneOfEvent[k.replace(/^[^:]+:/, '')] ??= new Set()).add(sid);
// Las secciones cuyos acontecimientos no están en ninguna escena (preámbulo, gobiernos ensayados, Asamblea) se asignan por orden temático
// a la escena que las introduce: decisión de integración, declarada aquí.
const SECTION_FALLBACK = { 'ind-01': ['s06'], 'ind-02': ['s06'], 'ind-04': ['s07'], 'ind-06': ['s07'] };
const lecturas = d6doc.independenceSections.map((s) => {
  const mapped = [...new Set(s.eventIds.flatMap((id) => [...(sceneOfEvent[id] ?? [])]))];
  const sceneIds = mapped.length > 0 ? mapped : (SECTION_FALLBACK[s.id] ?? []);
  return {
    id: s.id, title: s.title, sceneIds, eventIds: s.eventIds,
    paragraphs: s.paragraphs.map((p) => ({ id: p.id, text: p.text, state: p.estado, sources: uniqSources((p.fuentes ?? []).map((f) => ({ ref: srcRef('6D', f.sourceId), locator: f.locator, lectura: f.lectura }))) })),
  };
});

const fuentes = Object.fromEntries([...usedSources.entries()].sort(([a], [b]) => a.localeCompare(b)));
const out = {
  schemaVersion: 1,
  status: 'candidato_en_revision_humana',
  publicable: false,
  publicationApproved: false,
  note: 'Generado por scripts/build-events.mjs desde research/ampliacion-concurso (6C, 6D, 6E, 6F, 6G, 6I). No editar a mano. «Corroborado» o «documentado con reservas» NO es aprobación: todo registro sigue pendiente de revisión humana y publicable=false.',
  inputsSha256: Object.fromEntries([
    ['6C-origenes-colonias/eventos.candidatos.json'], ['6D-conflictos-territorio/eventos.candidatos.json'], ['6E-malvinas/cronologia.candidata.json'],
    ['6F-simbolos-cultura/eventos.candidatos.json'], ['6F-simbolos-cultura/simbolos-historicos.json'], ['6I-georreferenciacion/escenas-geograficas.json'],
  ].map((p) => [p[0], sha(...p)])),
  counts: {
    events: Object.keys(events).length, fromPackage: Object.fromEntries(['5D', '6C', '6D', '6E', '6F', 'ret'].map((p) => [p, Object.keys(events).filter((k) => (p === 'ret' ? k.startsWith('ret:') : events[k].pkg === p && !k.startsWith('ret:'))).length])),
    battleExpansions: Object.values(events).reduce((n, e) => n + (e.children?.length ?? 0), 0), malvinasAgregados: Object.values(extraByScene).flat().length,
    symbols: simbolos.length, cultural: cultural.eventos.length, lecturas: lecturas.length, sources: Object.keys(fuentes).length,
  },
  sourceCatalogsMalformed: malformed,
  events,
  sceneEvents,
  simbolos,
  symbolPlacement: symbolScenes,
  cultural,
  lecturas,
  fuentes,
};
if (JSON.stringify(out).includes('"coordinates"')) fail('Los acontecimientos no traen coordenadas (la cámara usa 6I).');

integrateHistoryEvents(out);

if (CHECK) {
  const p = join(OUT, 'eventos.json');
  if (!existsSync(p) || readFileSync(p, 'utf8') !== stable(out)) fail('public/data/narrative/eventos.json no coincide con lo que generarían 6C–6F. Ejecutar: npm run events');
  console.log(`✓ eventos.json coincide con 6C–6F (${out.counts.events} acontecimientos, ${out.counts.battleExpansions} ampliaciones de batalla, ${out.counts.symbols} símbolos, ${out.counts.cultural} hitos culturales; nada aprobado)`);
} else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'eventos.json'), stable(out));
  console.log(`✓ ${out.counts.events} acontecimientos (${JSON.stringify(out.counts.fromPackage)}), ${out.counts.battleExpansions} ampliaciones de batalla, ${out.counts.malvinasAgregados} eventos de Malvinas agregados por fecha, ${out.counts.symbols} símbolos, ${out.counts.cultural} hitos culturales, ${out.counts.lecturas} lecturas, ${out.counts.sources} fuentes.`);
}

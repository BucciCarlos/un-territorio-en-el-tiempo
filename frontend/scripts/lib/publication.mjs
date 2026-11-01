/**
 * Control de publicación (Fase 6P): separa la VISTA LOCAL DE REVISIÓN (todo el contenido provisional de `public/data`) de la
 * COMPILACIÓN PÚBLICA, que incluye exclusivamente las unidades que el AUTOR aprobó, una por una, sobre su versión exacta.
 *
 * Principios (verificados por tests):
 *  1. Nada se aprueba por inferencia: una unidad entra a la compilación pública solo si el registro de aprobaciones
 *     (`content/aprobaciones.json`, escrito por una persona) la nombra con el SHA-256 de su contenido ACTUAL y los alcances completos.
 *     Si el contenido cambia, el hash cambia y la aprobación deja de valer.
 *  2. Aprobar al padre no aprueba a los hijos: escenas, acontecimientos, episodios hijos, símbolos, lecturas (por párrafo), puntos de cámara,
 *     recursos y componentes cartográficos son unidades independientes.
 *  3. Hay exclusiones que ningún registro puede levantar (p. ej. la escena excluida por 6L, los acontecimientos del grupo C, los retenidos,
 *     el prototipo de manchas): no existe una versión aprobable de ellas.
 *  4. Lo no aprobado NO se incluye en el bundle (no se oculta con CSS ni con controles): se compone un paquete nuevo solo con lo aprobado y
 *     se comprueba, token por token, que nada de lo excluido aparece en ningún archivo.
 *  5. Si no hay contenido autorizado suficiente, la compilación se BLOQUEA y se explica qué aprobaciones faltan. Nunca aprueba por su cuenta.
 *
 * Este módulo es puro (sin efectos): lee archivos y devuelve resultados. Quien escribe a disco es scripts/publish.mjs.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { componentDependencies, dependenciasTerritoriales } from './publicationDependencies.mjs';
import { proyectarAntes } from './antes.mjs';
import { publicPlaceProjection } from './publicPlaceProjection.mjs';
import {
  TERRITORIOS_ARCHIVO, documentoPublicoTerritorios, proyectarBytes, retencionesDeBytes, universoTerritorios, verificarProyeccion, verificarTerritorios,
} from './estadosPublico.mjs';
import { buildBibliography, bibliographyForUnit, symbolSourceRefs, validateBibliography } from '../../src/bibliography/catalog.mjs';
import { ASSET_DIR, isRenderableAsset, placementIssues, validateSymbolCatalog } from '../../src/symbols/rules.mjs';

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** JSON canónico (claves ordenadas): el mismo contenido da siempre el mismo hash. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().filter((k) => value[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
export const hashOf = (value) => sha256(canonical(value));

/** Alcances que el autor debe dar por cada tipo de unidad (editorial, histórico, derechos, geográfico, publicación). */
export const REQUIRED_SCOPES = {
  scene: ['editorial', 'historico', 'derechos', 'publicacion'],
  event: ['editorial', 'historico', 'derechos', 'publicacion'],
  child: ['editorial', 'historico', 'derechos', 'publicacion'],
  symbol: ['editorial', 'historico', 'derechos', 'publicacion'],
  cultural: ['editorial', 'historico', 'derechos', 'publicacion'],
  paragraph: ['editorial', 'historico', 'derechos', 'publicacion'],
  point: ['geografico', 'derechos', 'publicacion'],
  resource: ['editorial', 'historico', 'derechos', 'publicacion'],
  component: ['geografico', 'derechos', 'publicacion'],
  place: ['geografico', 'historico', 'derechos', 'publicacion'],
  // E8-I: el texto del epílogo y cada ficha de símbolo (con su imagen) son unidades editoriales independientes, con los cuatro alcances de una escena.
  epilogue: ['editorial', 'historico', 'derechos', 'publicacion'],
  symbolcard: ['editorial', 'historico', 'derechos', 'publicacion'],
};

/**
 * E19-F5 · Capas territoriales históricas (E18/E19): componente aprobable con PROYECCIÓN pública filtrada por aprobación (ver estadosPublico.mjs).
 * Además de lo cartográfico, afirma vigencias, sedes y relaciones históricas y lleva textos propios (advertencias, notas): exige también los alcances
 * editorial e histórico. Su archivo de revisión no se copia nunca: lo que viaja se compone a partir de su contenido aprobado y de las unidades aprobadas.
 */
export const TERRITORIOS_COMPONENT = 'component:territorios-historicos';
export const TERRITORIOS_SCOPES = ['editorial', 'historico', 'geografico', 'derechos', 'publicacion'];
const TERRITORIOS_RIGHTS = 'Elaboración del proyecto: decisiones de representación (grados, reglas de vigencia, sedes, vínculos esquemáticos) sobre fechas y entidades citadas de acontecimientos del atlas. Sin coordenadas propias: cada punto es el de un punto de cámara o de un lugar del catálogo, con la licencia de ese registro (Georef CC BY 4.0, OpenStreetMap ODbL o Wikidata CC0 según el caso), que se aprueba en su propia unidad. Sin polígonos ni itinerarios: las sedes no indican límites ni control efectivo y los puntos son referencias actuales, no sitios históricos.';
/** Alcances que exige una unidad concreta (por defecto, los de su tipo). */
export const requiredScopesOf = (u) => u.requiredScopes ?? REQUIRED_SCOPES[u.kind];

/** Archivos de la vista de revisión que JAMÁS viajan a la compilación pública, aprobados o no. */
export const NEVER_PUBLIC_FILES = [
  'antes/editorial.json', // propuestas locales pendientes: nunca se aprueba ni se publica
  'narrative/areas-originarias.json', // prototipo interno de diseño, sin respaldo documental
  'narrative/correcciones.json', // las correcciones 6L se funden en el texto de cada escena aprobada; el paquete de revisión no viaja
  'editorial/README.json',
];

/** Componentes de datos que se aprueban enteros (con los archivos que los forman). */
const COMPONENTS = {
  'component:antes-regiones': {
    title: 'ANTES: fichas regionales y referencias orientativas',
    required: false,
    requiredScopes: ['editorial', 'historico', 'geografico', 'derechos', 'publicacion'],
    match: (rel) => rel === 'antes/regiones.json',
    rights: 'Síntesis propias con referencias bibliográficas; no incorpora artículos, fotografías ni mapas de terceros. Referencias geográficas de puntos de cámara Georef CC BY 4.0. No hay consulta comunitaria realizada ni se trazan límites de pueblos.',
  },
  'component:censos': {
    title: 'Paquete de cortes censales 1869–2010 (periodos, capas, fuentes, metadatos y 10 GeoJSON)',
    required: true,
    match: (rel) => ['periods.json', 'layers.json', 'events.json', 'regions.json', 'sources.json'].includes(rel) || rel.startsWith('census/') || rel.startsWith('geo/censos/') || rel === 'geo/README.md',
    rights: 'Gonzalo Martín Rodríguez (CONICET / CEUR; colaboración de Pablo Ernesto De Grande), conjunto 11336/149867, CC BY 2.5 AR del productor aceptada por el Autor del atlas con reserva sobre derechos de insumos previos. Diez cortes departamentales 1869–2010; procesamiento 3B + corrección focal E11-F, con cambios declarados. No es cartografía oficial ni acredita control efectivo.',
  },
  'component:limites-actuales': {
    title: 'Límites provinciales actuales de referencia (derivados de la base censal 2010)',
    required: false,
    match: (rel) => rel === 'geo/referencia/limites-provinciales-actuales.json',
    rights: 'Derivado de la base departamental 2010 de Rodríguez (CONICET / CEUR), conjunto 11336/149867, CC BY 2.5 AR del productor aceptada con reserva sobre insumos previos. Referencia provincial aproximada; no es IGN actualizado a 2026 ni frontera de época.',
  },
  // R2-B1: atribución administrativa por corte (grupos de unidades censales + arcos compartidos). Registro de dos componentes nuevos:
  // se aprueban enteros, por hash, con las mismas verificaciones de JSON, licencias y marcadores que el resto. No relaja ninguna.
  'component:jurisdicciones': {
    title: 'Atribución administrativa por corte censal 1869–1991 (unidades censales agrupadas por jurisdicción, con norma, certeza y limitaciones; sin fronteras de época)',
    required: false,
    match: (rel) => rel.startsWith('geo/jurisdicciones/'),
    rights: 'Derivado de las unidades departamentales de Rodríguez (CONICET / CEUR), conjunto 11336/149867, CC BY 2.5 AR del productor aceptada por el Autor del atlas con reserva sobre derechos de insumos previos. Procesamiento 3B + corrección focal E11-F; agrupación por unión, sin vértices nuevos (cambios declarados). Atribución administrativa sobre geometría censal retrospectiva, dentro del contorno actual: no es frontera política de la época ni control efectivo.',
  },
  'component:matriz-estatus': {
    title: 'Matriz de estatus administrativo por corte censal (sin geometría; norma, certeza y limitaciones por celda)',
    required: false,
    match: (rel) => rel.startsWith('jurisdicciones/'),
    rights: 'Elaboración del proyecto a partir de normas citadas con su URL oficial; no contiene geometría. El estatus es el atribuido al corte censal, no el del período entre censos ni el control efectivo.',
  },
  // R2-C/E1: catálogo de estados históricos (datos, sin geometría propia; referencia geometrías censales retrospectivas como observación o referencia
  // condicionada). Conserva la licencia declarada en `portadores` y requiere aprobaciones editoriales independientes. No relaja nada.
  'component:estados': {
    title: 'Catálogo de estados históricos 1862–1994 (entidades, cambios fechados con su norma, estados con certeza de existencia, condición y límites, conflictos de fechas y referencias condicionadas a geometrías censales retrospectivas)',
    required: false,
    match: (rel) => rel.startsWith('estados/'),
    rights: 'Elaboración del proyecto a partir de normas citadas con su URL oficial. Referencia geometrías departamentales retrospectivas de Rodríguez (CONICET / CEUR), conjunto 11336/149867, CC BY 2.5 AR del productor aceptada por el Autor del atlas con reserva sobre derechos de insumos previos. Las geometrías no son fronteras de la época ni indican control efectivo; la aprobación de publicación sigue siendo independiente.',
  },
  'component:base-geografica': {
    title: 'Base geográfica física de Sudamérica (costa, islas, lagos, ríos y rótulos de regiones físicas actuales; Natural Earth 1:10m)',
    required: false,
    match: (rel) => rel.startsWith('geo/base/'),
    rights: 'Natural Earth (v. 5.1.1 tierra, 4.1.0 islas menores, 5.0.0 ríos, lagos y regiones físicas), dominio público declarado por el proveedor; recortada, simplificada y reducida a 3 decimales (cambios declarados). Geografía de HOY: no es la de ninguna época y no contiene fronteras.',
  },
};

export function walk(dir, base = dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p, base) : [relative(base, p).replaceAll('\\', '/')];
  });
}

/** Carga el paquete de revisión (todo `public/data`). */
export function loadReview(dataDir) {
  const rels = walk(dataDir).sort();
  const bytes = new Map(rels.map((r) => [r, readFileSync(join(dataDir, r))]));
  // E7-P3: lo que viaja del catálogo de estados y de las fechas de estado es SU PROYECCIÓN PÚBLICA (sin marcas de revisión ni rastro de lo retenido), no el
  // documento de revisión. Se calcula aquí, de forma pura, para que inventario, hashes, aprobación, composición y verificación vean los mismos bytes.
  // Si no se puede garantizar, los bytes de revisión quedan como están (con sus marcas, que la compuerta rechaza) y se informa el motivo.
  const sourceBytes = new Map();
  let projectionError = null;
  if (bytes.has('estados/estados.json') && bytes.has('estados/tiempos.json')) {
    try {
      const yaProyectado = JSON.parse(bytes.get('estados/estados.json').toString('utf8')).proyeccionPublica;
      if (!yaProyectado) {
        const p = proyectarBytes(bytes.get('estados/estados.json'), bytes.get('estados/tiempos.json'));
        sourceBytes.set('estados/estados.json', bytes.get('estados/estados.json')); sourceBytes.set('estados/tiempos.json', bytes.get('estados/tiempos.json'));
        bytes.set('estados/estados.json', p.estados); bytes.set('estados/tiempos.json', p.tiempos);
      }
    } catch (error) { projectionError = String(error.message ?? error); }
  }
  const json = (rel) => (bytes.has(rel) ? JSON.parse(bytes.get(rel).toString('utf8')) : undefined);
  return {
    dataDir,
    files: rels,
    bytes,
    sourceBytes,
    projectionError,
    json,
    manifest: json('manifest.json'),
    story: json('narrative/story.json'),
    camera: json('narrative/camara.json'),
    events: json('narrative/eventos.json'),
    corrections: json('narrative/correcciones.json'),
    areas: json('narrative/areas-originarias.json'),
    resources: json('recursos/catalogo.json'),
    places: json('localizaciones/catalogo.json'),
    epilogue: json('epilogo/epilogo.json'),
    symbols: json('simbolos/catalogo.json'),
    ed: {
      events: json('editorial/events.json') ?? [],
      sources: json('editorial/sources.json') ?? [],
      periods: json('editorial/periods.json') ?? [],
      threads: json('editorial/threads.json') ?? [],
      excluded: json('editorial/excluded.json'),
    },
  };
}

/** ¿La unidad es un hecho con texto propio? Para `kind` y `id` estables. */
const unit = (id, kind, title, content, extra = {}) => ({
  id,
  kind,
  title,
  content,
  sha256: hashOf(content),
  deps: [],
  denied: null,
  /** Motivos por los que ESTA versión no se puede aprobar todavía (se corrigen en el contenido). */
  problems: [],
  /** Cosas que el autor debe reconocer expresamente en su aprobación (`reconoce`). */
  acks: [],
  /** Advertencias informativas para la revisión. */
  warnings: [],
  ...extra,
});

/** Rutas internas del repositorio: una fuente que solo se puede verificar con una «copia local» no es verificable públicamente. */
const INTERNAL_PATH = /research\/|ampliacion-concurso|6O-fuentes/;
const withPathCheck = (u) => {
  // La procedencia en la investigación (7B-2) es interna y no viaja a lo público: no cuenta como cita de una ruta interna.
  const visible = u.kind === 'place' && u.content?.place?.indigenous ? { ...u.content, place: { ...u.content.place, indigenous: { ...u.content.place.indigenous, provenance: undefined, reviewNotes: undefined, blockers: undefined, r2Findings: undefined } } } : u.content;
  if (INTERNAL_PATH.test(canonical(visible))) u.problems.push('su contenido cita una ruta interna del repositorio (p. ej. una «copia local» de una fuente): no es verificable públicamente; hay que citar la fuente pública');
  return u;
};

/**
 * Inventario de unidades aprobables de la vista de revisión, con el hash de su contenido EFECTIVO (el que se vería en la compilación:
 * texto de 6G con las correcciones de 6L ya aplicadas, fuentes resueltas, destino de cámara).
 */
export function buildInventory(review) {
  const { story, camera, events, corrections, resources } = review;
  const units = [];
  const add = (u) => units.push(withPathCheck(u));
  const srcOf = (ref) => events.fuentes[ref];
  const resolveSources = (refs) => (refs ?? []).map((r) => ({ ref: r.ref ?? r, locators: r.locators ?? [], lectura: r.lectura ?? null, ficha: srcOf(r.ref ?? r) ?? null }));
  const sourceProblems = (refs) => {
    const out = [];
    for (const r of refs ?? []) {
      const k = r.ref ?? r;
      const f = srcOf(k);
      if (!f) out.push(`fuente sin ficha en el catálogo: ${k}`);
      else if (f.malformed) out.push(`ficha de fuente con campos desalineados en el paquete de origen: ${k}`);
      else if (f.missing) out.push(`fuente ausente del catálogo: ${k}`);
    }
    return out;
  };

  /* ── Escenas ── */
  const chapterOf = new Map(story.chapters.map((c) => [c.id, c]));
  const decisionsByScene = {};
  for (const d of camera?.decisiones ?? []) if (d.bloqueaPublicacion && d.estado === 'pendiente') (decisionsByScene[d.escena] ??= []).push(d.id);
  // 6I: una decisión global gobierna cualquier escena que llegue a publicarse.
  // No crea otra unidad ni aprueba la decisión: exige reconocimiento en la aprobación existente.
  const globalIds = ['REV-csv6c', 'REV-licencias', 'REV-gates', 'REV-cartografia', 'REV-fuentes6d', 'REV-sinfuentecoordenada'];
  const globalDecisions = (camera?.decisiones ?? []).filter((d) => d.escena === 'global');
  const missingGlobals = globalIds.filter((id) => globalDecisions.filter((d) => d.id === id).length !== 1);
  for (const s of story.scenes) {
    const cor = corrections?.scenes?.[s.id];
    const grupo = cor?.grupo ?? null;
    const t = cor?.propuesto;
    const eventKeys = (events.sceneEvents[s.id] ?? []).filter((k) => !corrections?.chips?.[k]?.excluded);
    const ch = chapterOf.get(s.chapterId);
    const content = {
      id: s.id,
      globalDecisions6I: globalDecisions,
      kind: s.kind,
      chapter: { id: ch.id, order: ch.order, title: ch.title, period: ch.period },
      periodId: s.periodId,
      tier: s.tier,
      parentSceneId: s.parentSceneId ?? null,
      stepNumber: s.stepNumber ?? null,
      text: grupo === 'C' ? null : { title: t?.title ?? s.title, date: t?.date ?? s.date, lead: t?.lead ?? s.lead, comprehension: t?.comprehension ?? s.comprehension, expand: t?.expand ?? s.expand, protagonists: t?.protagonists ?? s.protagonists, map: t?.map ?? s.map },
      // E15-I: una escena excluida (6L, grupo C) sigue sin texto aprobable (`text: null`); el texto final integrado viaja aparte para que su hash lo cubra y el autor lo revise.
      textoRetenido: grupo === 'C' ? { title: t?.title ?? s.title, date: t?.date ?? s.date, lead: t?.lead ?? s.lead, comprehension: t?.comprehension ?? s.comprehension, expand: t?.expand ?? s.expand, protagonists: t?.protagonists ?? s.protagonists, map: t?.map ?? s.map } : undefined,
      rights: s.rights,
      eventKeys: grupo === 'C' ? [] : eventKeys,
      readings: (events.lecturas ?? []).filter((l) => l.sceneIds.includes(s.id)).map((l) => l.id),
      symbols: ['s07', 's08', 's09'].includes(s.id),
      resources: (resources?.recursos ?? []).filter((r) => r.escenas.includes(s.id)).map((r) => r.id),
      principalPoint: camera?.scenes?.[s.id]?.principal ?? null,
      cameraContext: s.cameraContext ?? null,
      correccion6L: grupo ? { grupo, status: cor.status } : null,
    };
    const u = unit(`scene:${s.id}`, 'scene', t?.title ?? s.title, content, { sceneId: s.id, chapterId: s.chapterId });
    if (grupo === 'C') u.denied = '6L la excluye de toda propuesta pública (grupo C): no existe una versión aprobable mientras persista su bloqueo.';
    if (grupo === 'B') u.acks.push('6L:pendiente');
    for (const d of [...globalDecisions.map((d) => d.id), ...(decisionsByScene[s.id] ?? [])]) u.acks.push(`6I:${d}`);
    if (grupo === 'B') u.warnings.push(`6L: borrador pendiente de revisión especializada — ${cor.problema ?? ''}`.trim());
    if (s.kind === 'nested' && s.parentSceneId) u.deps.push(`scene:${s.parentSceneId}`);
    if (missingGlobals.length) u.problems.push(`decisiones globales 6I ausentes o repetidas: ${missingGlobals.join(', ')}`);
    add(u);
  }

  /* ── Acontecimientos (chips) y episodios hijos ── */
  for (const [key, rec] of Object.entries(events.events)) {
    const chip = corrections?.chips?.[key] ?? null;
    const { review: _rv, children, ...bare } = rec;
    const ficha = rec.editorialId ? review.ed.events.find((e) => e.id === rec.editorialId) ?? null : null;
    const fichaSources = ficha ? review.ed.sources.filter((s) => [...(ficha.sourceIds ?? []), ficha.editorial?.fuentePrincipal?.sourceId, ...(ficha.editorial?.fuentes ?? []).map((f) => f.sourceId)].includes(s.id)) : [];
    const content = { record: bare, correccion6L: chip, sources: resolveSources(rec.sources), ficha, fichaSources };
    const u = unit(`event:${key}`, 'event', rec.title, content, { pkg: rec.pkg, state: rec.state });
    if (rec.retained) u.denied = 'Acontecimiento retenido: 5D lo mantiene como condicionado, sin resumen ni ficha. Se nombra en la revisión; no se promueve.';
    if (chip?.excluded) u.denied = `6L (grupo ${chip.grupo}) lo mantiene fuera de la propuesta pública.`;
    u.problems.push(...sourceProblems(rec.sources));
    // Un registro de relación que viaja dentro de este acontecimiento y comparte id con OTRO acontecimiento (p. ej. 6R:*-to-*) lo nombra: ese
    // acontecimiento debe estar aprobado, o su id y su relación viajarían sin aprobación.
    for (const rel of rec.history?.relations ?? []) if (rel.id !== key && events.events[rel.id]) u.deps.push(`event:${rel.id}`);
    u.deps = [...new Set(u.deps)];
    if (chip?.grupo === 'B') u.acks.push('6L:pendiente');
    if (rec.state === 'condicionado') u.acks.push('estado:condicionado');
    if (rec.agregadoPorFecha) u.warnings.push('Agregado a la escena por una regla de fecha (no lo eligió 6G): la fecha no demuestra adecuación editorial.');
    if (rec.state !== 'ficha_5d') u.warnings.push(`Estado de certeza de la investigación: «${rec.state}» (no es una aprobación).`);
    add(u);
    for (const c of children ?? []) {
      const cu = unit(`child:${key}:${c.id}`, 'child', c.title, { parent: key, child: c, sources: resolveSources(c.sources) }, { parentKey: key });
      cu.deps.push(`event:${key}`);
      cu.problems.push(...sourceProblems(c.sources));
      if (c.state === 'condicionado') cu.acks.push('estado:condicionado');
      add(cu);
    }
  }

  /* ── Símbolos, capa «Campeones del mundo» y lecturas ── */
  for (const s of events.simbolos ?? []) {
    // E17: incluye también `representaciones[].fuente` (p. ej. 6F:S02); una representación sin fuente no recibe respaldo.
    const refs = symbolSourceRefs(s);
    const u = unit(`symbol:${s.id}`, 'symbol', s.nombre, { symbol: s, sources: resolveSources(refs) });
    u.problems.push(...sourceProblems(refs));
    if ((s.representaciones ?? []).some((r) => r.imagenDisponible !== false)) u.problems.push('declara una imagen disponible: sin derechos verificados no se publica');
    add(u);
  }
  for (const e of events.cultural?.eventos ?? []) {
    const u = unit(`cultural:${e.key}`, 'cultural', e.title, { record: (({ review: _r, ...r }) => r)(e), sources: resolveSources(e.sources) });
    u.problems.push(...sourceProblems(e.sources));
    add(u);
  }
  for (const l of events.lecturas ?? []) {
    for (const p of l.paragraphs) {
      const refs = (p.sources ?? []).map((r) => r.ref ?? r);
      const u = unit(`paragraph:${l.id}:${p.id}`, 'paragraph', `${l.title} (${p.id})`, { reading: { id: l.id, title: l.title }, paragraph: p, sources: resolveSources(p.sources) }, { readingId: l.id });
      u.problems.push(...sourceProblems(p.sources));
      if (p.state === 'condicionado') u.acks.push('estado:condicionado');
      add(u);
    }
  }

  /* ── Puntos de cámara (6I) ── */
  for (const [id, p] of Object.entries(camera?.points ?? {})) {
    const u = unit(`point:${id}`, 'point', p.name, p, { clase: p.clase });
    u.warnings.push(`Clase ${p.clase}: ${p.clase === 'referencia_contextual' ? 'ciudad o topónimo ACTUAL, no el emplazamiento histórico' : p.clase === 'region_aproximada' ? 'región aproximada, sin límites' : 'sitio comprobado (punto representativo)'}; error ${p.errorMetros ?? 'no certificado'}.`);
    add(u);
  }

  /* ── Recursos históricos (6O) ── */
  for (const r of resources?.recursos ?? []) {
    const u = unit(`resource:${r.id}`, 'resource', r.titulo, (({ review: _r, ...x }) => x)(r));
    if (!['A', 'B'].includes(r.clase6O)) u.denied = 'Recurso de clase C/D de 6O: no es material publicable.';
    if (r.tipo === 'facsimil' && r.archivo) u.fileOf = { path: `recursos/${r.archivo.path}`, sha256: r.archivo.sha256 };
    u.warnings.push(`6O: clase ${r.clase6O} = vía de trabajo de investigación, no una aprobación. ${r.derechos.alcance}`);
    add(u);
  }

  /* ── Localizaciones históricas: unidad completa o selección regional explícita; su hash cubre las hipótesis, referencias y fuentes efectivamente propuestas. Depende de sus escenas. ── */
  for (const original of review.places?.places ?? []) {
    let pl = original, projectionError = null;
    try { pl = publicPlaceProjection(original); } catch (error) { projectionError = error.message; }
    const used = new Set([...pl.hypotheses, ...pl.references].flatMap((r) => r.sources.map((x) => x.ref)));
    const sources = Object.fromEntries([...used].sort().map((k) => [k, review.places.sources[k]]));
    const u = unit(`place:${pl.id}`, 'place', pl.title, { place: pl, sources }, { placeId: pl.id });
    if (projectionError) u.problems.push(`selección pública inválida: ${projectionError}`);
    for (const sid of pl.sceneIds) u.deps.push(`scene:${sid}`);
    for (const [k, src] of Object.entries(sources)) {
      if (!src) u.problems.push(`fuente sin ficha en el catálogo de localizaciones: ${k}`);
      else if (!src.url && /trabajo interno/i.test(src.licencia)) u.problems.push(`cita una fuente interna («${k}»: ${src.cita.slice(0, 60)}…): no es verificable públicamente; hay que citar la fuente pública o su ficha bibliográfica`);
      else if (!String(src.url ?? '').trim()) u.problems.push(`fuente de localización sin documento público o ficha bibliográfica enlazada: ${k}`);
    }
    if (pl.hypotheses.some((h) => h.status === 'en_disputa')) u.acks.push('estado:en_disputa');
    if ((pl.pending ?? []).length) u.acks.push('pendiente:revision');
    // Lugares indígenas (7B-2): cada bloqueo de la preparación 7B-2A y la sensibilidad deben reconocerse expresamente; nada se aprueba por haber corregido cifras.
    for (const b of pl.indigenous?.blockers ?? []) if (b !== 'aprobacion_humana_pendiente') u.acks.push(`bloqueo:${b}`);
    if (pl.indigenous?.protection?.sensitive) u.acks.push('proteccion:sensible');
    u.warnings.push(`Localización de ${pl.interval.label}: ${pl.hypotheses.length} hipótesis (${pl.hypotheses.map((h) => h.kind).join(', ')}) y ${pl.references.length} referencias de hoy; ningún emplazamiento colonial verificado.`);
    for (const t of pl.pending ?? []) u.warnings.push(`Pendiente: ${t}`);
    add(u);
  }

  /* ── Epílogo editorial (E8-I): el texto es una unidad aprobable; su hash cubre el texto exacto ── */
  if (review.epilogue) {
    const e = review.epilogue;
    const content = { id: e.id, kicker: e.kicker, year: e.year, title: e.title, paragraphs: e.paragraphs };
    const u = unit('epilogue:main', 'epilogue', e.title, content);
    if (e.id !== 'epilogo:malvinas-2026') u.problems.push('el epílogo debe usar el identificador «epilogo:malvinas-2026» (el de la entrada «sin estado» de E3)');
    if (e.year !== 2026) u.problems.push('el epílogo conserva la fecha 2026');
    if (!Array.isArray(e.paragraphs) || !e.paragraphs.length || e.paragraphs.length > 6 || e.paragraphs.some((p) => typeof p !== 'string' || !p.trim())) u.problems.push('el epílogo debe tener entre uno y seis párrafos con texto');
    if ([e.title, e.kicker].some((t) => typeof t !== 'string' || !t.trim())) u.problems.push('falta el título o el rótulo del epílogo');
    if (/"(coordinates|features|geometry|geometries)"\s*:/.test(canonical(e))) u.problems.push('el epílogo no puede traer geometría');
    u.acks.push('epilogo:texto-leido-por-el-autor');
    u.warnings.push('Texto de cierre propuesto para la revisión del autor. No introduce hechos históricos nuevos ni cita fuentes propias: la aprobación vale solo para este texto exacto.');
    add(u);
  }

  /* ── Fichas de símbolos (E8-I): una unidad por ficha CONECTADA; las fichas sin colocación quedan en el catálogo de investigación y no son aprobables ── */
  for (const sym of review.symbols?.symbols ?? []) {
    if (!(sym.placements ?? []).length) continue;
    const asset = sym.assetId ? review.symbols.assets.find((a) => a.id === sym.assetId) ?? null : null;
    const sources = review.symbols.sources.filter((x) => sym.sourceIds.includes(x.id));
    const { proposal: _p, connectionNote: _c, publication: _pub, approval: _a, ...publicSymbol } = sym;
    const content = { symbol: publicSymbol, asset, sources };
    const u = unit(`symbolcard:${sym.id}`, 'symbolcard', sym.name, content);
    if (asset) u.fileOf = { path: `${ASSET_DIR}${asset.file}`, sha256: asset.sha256 };
    // Derechos del archivo: la licencia de la enseña no es la del archivo; sin expediente completo la ficha puede mostrarse sin imagen, pero no con ella.
    if (sym.assetId && !asset) u.problems.push(`el símbolo nombra una imagen ausente del catálogo: ${sym.assetId}`);
    if (asset) {
      if (asset.restriction) u.problems.push(`la imagen ${asset.id} tiene una restricción vigente (${asset.restriction.kind}): ${asset.restriction.note}`);
      else if (!isRenderableAsset(asset)) u.problems.push(`la imagen ${asset.id} no tiene un expediente de derechos completo y verificado`);
      const bytes = review.bytes.get(`${ASSET_DIR}${asset.file}`);
      if (!bytes) u.problems.push(`archivo de imagen ausente: ${ASSET_DIR}${asset.file}`);
      else if (sha256(bytes) !== asset.sha256 || bytes.length !== asset.bytes) u.problems.push(`el archivo ${asset.file} no coincide con el hash o el tamaño declarados`);
    }
    for (const x of sources) if (!/^https:\/\//.test(x.url ?? '')) u.problems.push(`fuente sin enlace público verificable: ${x.id}`);
    if (sources.length !== new Set(sym.sourceIds).size) u.problems.push('el símbolo cita fuentes ausentes del catálogo');
    // Pertinencia: cada colocación nombra la escena, el acontecimiento o documento y un día de su ventana documentada. La escena existe y el acontecimiento pertenece a ella.
    for (const pl of sym.placements) {
      for (const issue of placementIssues(sym, pl)) u.problems.push(`colocación en ${pl.sceneId}: ${issue}`);
      if (!story.scenes.some((sc) => sc.id === pl.sceneId)) u.problems.push(`la escena ${pl.sceneId} no existe`);
      else u.deps.push(`scene:${pl.sceneId}`);
      if (pl.kind === 'event') {
        if (!events.events[pl.targetId]) u.problems.push(`el acontecimiento ${pl.targetId} no existe`);
        else if (!(events.sceneEvents[pl.sceneId] ?? []).includes(pl.targetId)) u.problems.push(`el acontecimiento ${pl.targetId} no pertenece a la escena ${pl.sceneId}`);
        else u.deps.push(`event:${pl.targetId}`);
      }
      if (pl.afterEvent && !(events.sceneEvents[pl.sceneId] ?? []).includes(pl.afterEvent)) u.problems.push(`el acontecimiento de referencia ${pl.afterEvent} no pertenece a la escena ${pl.sceneId}`);
      if (pl.afterEvent && pl.intent !== 'documentary-comparison') u.problems.push('solo una comparación documental se ordena tras un acontecimiento');
      if (pl.afterEvent) u.deps.push(`event:${pl.afterEvent}`);
    }
    u.deps = [...new Set(u.deps)];
    // Reconocimientos expresos del autor: reservas históricas, y condiciones de cada licencia y de la naturaleza del objeto.
    u.acks.push('simbolo:reservas-historicas');
    if (asset) u.acks.push(`licencia:${asset.license}`);
    if (asset?.representation === 'photograph-of-replica') u.acks.push('simbolo:replica-no-original');
    if (sym.placements.some((pl) => pl.intent === 'documentary-comparison')) u.acks.push('simbolo:comparacion-no-acredita-uso');
    if (asset && /-SA-/.test(asset.license)) u.warnings.push(`${asset.license} (CompartirIgual): las adaptaciones de la imagen deben conservar esa licencia; conservar autoría, enlace de licencia y la indicación de cambios. Revisar su compatibilidad con la modalidad del concurso. No se extiende al resto del atlas.`);
    if (asset) u.warnings.push(`Imagen: ${asset.author} · ${asset.license}. ${asset.changes}`);
    add(u);
  }

  /* ── Componentes cartográficos (todo o nada, por hash de sus archivos) ── */
  for (const [id, c] of Object.entries(COMPONENTS)) {
    const files = review.files.filter((r) => c.match(r)).map((r) => ({ path: r, sha256: sha256(review.bytes.get(r)) }));
    const u = unit(id, 'component', c.title, { files, rights: c.rights }, { required: c.required, ...(c.requiredScopes ? { requiredScopes: c.requiredScopes } : {}), componentFiles: files.map((f) => f.path) });
    if (id === 'component:antes-regiones') {
      try {
        const base = JSON.parse(readFileSync(join(review.dataDir, '../../content/antes.base.json'), 'utf8'));
        const proyectado = proyectarAntes(base, review.camera);
        if (files.length !== 1 || JSON.stringify(review.json('antes/regiones.json')) !== JSON.stringify(proyectado)) u.problems.push('ANTES: la proyección no coincide con las fichas admisibles y puntos de cámara');
        if (!proyectado.regiones.length) u.problems.push('ANTES: no hay fichas regionales admisibles');
        u.deps.push('scene:s01', ...new Set([...proyectado.regiones, ...proyectado.conjuntos].map((r) => `point:${r.ancla}`)));
        u.acks.push('antes:referencias-no-son-territorios', 'antes:sin-consulta-comunitaria');
      } catch (error) { u.problems.push(`ANTES: proyección no verificable: ${error.message}`); }
    }
    u.warnings.push(`Derechos: ${c.rights}`);
    add(u);
  }

  /* ── E19-F5 · Capas territoriales históricas: un componente cuyo contenido aprobable es el UNIVERSO proyectado (sin campos de revisión, sin rastro
     de lo retenido, sin registros atados a unidades sin versión aprobable) y cuyas dependencias se declaran POR REGISTRO. Lo que viaja se filtra
     en `compose` con las aprobaciones vigentes de esas dependencias. ── */
  const terrDoc = review.json(TERRITORIOS_ARCHIVO);
  if (terrDoc) {
    const byIdNow = new Map(units.map((x) => [x.id, x]));
    const aprobable = (id) => byIdNow.has(id) && !byIdNow.get(id).denied;
    const deps = (d) => dependenciasTerritoriales(d, review);
    const raw = deps(terrDoc);
    let universo = null, sinVersionAprobable = null, sinProyeccion = [], failure = null;
    try {
      ({ universo, sinVersionAprobable, sinProyeccion } = universoTerritorios(terrDoc, retencionesDeBytes(review.sourceBytes?.get('estados/estados.json') ?? review.bytes.get('estados/estados.json'), review.sourceBytes?.get('estados/tiempos.json') ?? review.bytes.get('estados/tiempos.json')), deps, aprobable));
    } catch (error) { failure = String(error.message ?? error); }
    const registros = universo ? deps(universo).registros : {};
    const content = { proyeccion: universo, dependencias: registros, sinVersionAprobable, sinProyeccion, archivoPublico: TERRITORIOS_ARCHIVO, rights: TERRITORIOS_RIGHTS };
    const u = unit(TERRITORIOS_COMPONENT, 'component', 'Capas territoriales históricas del mapa (asentamientos con vigencia, organizaciones de época en su sede y vínculos esquemáticos; proyección pública filtrada por las aprobaciones de sus dependencias)', content, { required: false, componentFiles: [], requiredScopes: TERRITORIOS_SCOPES, projection: 'territorios' });
    if (failure) u.problems.push(`proyección pública no disponible: ${failure}`);
    u.problems.push(...raw.problems);
    const missing = [...new Set(Object.values(raw.registros).flatMap((r) => [...r.todas, ...r.alguna, ...r.referencias]))].filter((id) => !byIdNow.has(id)).sort();
    if (missing.length) u.problems.push(`cita unidades inexistentes en el inventario: ${missing.join(', ')}`);
    if (universo) for (const re of REVIEW_MARKERS) if (re.test(JSON.stringify(universo, null, 2))) u.problems.push(`la proyección conserva un marcador de contenido de revisión ${re}`);
    u.acks.push('territorios:puntos-son-referencias-actuales', 'territorios:sedes-sin-limites', 'territorios:continuidad-sin-clasificar', 'territorios:proyeccion-filtrada-por-aprobacion');
    u.warnings.push(`Derechos: ${TERRITORIOS_RIGHTS}`);
    u.warnings.push('La compilación pública solo incluye los registros cuyas dependencias declaradas están aprobadas; un registro con una dependencia sin aprobar se omite entero (no se trunca su vigencia ni se deduce nada). Aprobar este componente no aprueba ninguna de sus dependencias.');
    if (sinVersionAprobable?.registros.length) u.warnings.push(`Registros sin versión aprobable, FUERA del contenido aprobable (no viajan aunque se apruebe el componente): ${sinVersionAprobable.registros.length} — ${sinVersionAprobable.registros.map((r) => `${r.registro} [${r.motivos[0]}]`).join('; ')}.`);
    if (sinProyeccion.length) u.warnings.push(`Campos del documento de revisión sin proyección pública declarada (no viajan): ${sinProyeccion.join(', ')}.`);
    add(u);
  }

  for (const u of units.filter((u) => u.kind === 'component')) {
    const check = componentDependencies(review, u, units, REVIEW_MARKERS);
    if (u.id === 'component:estados' && review.projectionError) u.problems.push(`proyección pública no disponible: ${review.projectionError}`);
    u.problems.push(...check.problems);
    u.deps.push(...check.deps);
  }
  // 7F-B: resolver compartido. Los códigos son presentación; la aprobación sigue en
  // las unidades originales. Toda edición de la ficha/código/localizador invalida sus usos.
  let bibliography = null, bibliographyFailure = null;
  try { bibliography = buildBibliography({
    manifest: review.manifest, sources: review.json('sources.json'), editorial: review.ed,
    narrativeEvents: review.events, narrativeGeo: review.camera, places: review.places, resources: review.resources,
    geoBase: review.json('geo/base/base-fisica-sudamerica.json'),
  }); } catch (error) { bibliographyFailure = String(error); }
  const bibliographyErrors = bibliography ? validateBibliography(bibliography, 'public') : [];
  for (const u of units) {
    u.bibliography = bibliography ? bibliographyForUnit(bibliography, u.id) : [];
    // Una URL relativa no elude la propiedad editorial de 7P-B: también para
    // citas narrativas debe existir y pertenecer a una unidad aprobable.
    for(const entry of u.bibliography) for(const variant of entry.variants) if(variant.localAsset) {
      const owner=units.find(other=>other.componentFiles?.includes(variant.localAsset)||other.fileOf?.path===variant.localAsset);
      if(!review.bytes.has(variant.localAsset)||!owner) u.problems.push(`Archivo bibliográfico ausente o sin unidad editorial: ${variant.alias}`);
      else if(owner.id!==u.id&&!u.deps.includes(owner.id)) u.deps.push(owner.id);
    }
    if (bibliographyFailure) u.problems.push(`Catálogo bibliográfico inválido: ${bibliographyFailure}`);
    for (const item of u.bibliography) for (const error of bibliographyErrors.filter(e => e.entry === item.id && item.uses.some(use => use.alias === e.alias))) u.problems.push(error.message);
    // No se altera u.content ni los catálogos: compose solo emite las proyecciones autorizadas.
    u.sha256 = hashOf({ content: u.content, bibliography: u.bibliography });
  }
  const byId = new Map(units.map((u) => [u.id, u]));
  return { units, byId };
}

/** Lee y valida la FORMA del registro de aprobaciones (no decide nada). */
export function parseLedger(text) {
  const issues = [];
  let ledger;
  try {
    ledger = JSON.parse(text);
  } catch {
    return { ledger: { aprobaciones: [], declaracionPublica: '' }, issues: ['El registro de aprobaciones no es JSON válido.'] };
  }
  if (!Array.isArray(ledger.aprobaciones)) issues.push('El registro de aprobaciones debe tener una lista «aprobaciones».');
  return { ledger: { declaracionPublica: '', ...ledger, aprobaciones: Array.isArray(ledger.aprobaciones) ? ledger.aprobaciones : [] }, issues };
}

export const MIN_REQUIREMENTS = [
  { id: 'component:censos', text: 'Aprobar el componente cartográfico base «component:censos» (contorno y cortes censales; sin él el mapa no puede dibujarse).' },
];

/**
 * Evalúa el registro de aprobaciones contra el inventario ACTUAL. Devuelve qué unidades se aprueban, cuáles se rechazan (con el motivo) y
 * qué falta para poder compilar. No modifica nada.
 */
export function evaluate(inventory, ledger) {
  const approved = new Map();
  const rejected = [];
  const unknown = [];
  const seen = new Set();
  for (const a of ledger.aprobaciones) {
    const id = a?.unidad;
    const u = inventory.byId.get(id);
    if (!u) { unknown.push({ id: String(id), reason: 'la unidad no existe en el contenido actual' }); continue; }
    if (seen.has(id)) { rejected.push({ id, reason: 'aprobación repetida' }); continue; }
    seen.add(id);
    const why = [];
    if (u.denied) why.push(`exclusión vigente: ${u.denied}`);
    if (a.sha256 !== u.sha256) why.push(`la versión aprobada (${String(a.sha256).slice(0, 12)}…) no es la actual (${u.sha256.slice(0, 12)}…): el contenido cambió y hay que revisarlo de nuevo`);
    const scopes = a.alcance ?? {};
    const missing = requiredScopesOf(u).filter((s) => scopes[s] !== true);
    if (missing.length) why.push(`alcance incompleto: falta ${missing.join(', ')}`);
    if (!String(a.aprobadoPor ?? '').trim() || !/^\d{4}-\d{2}-\d{2}/.test(String(a.fecha ?? ''))) why.push('falta quién aprueba (aprobadoPor) o la fecha (AAAA-MM-DD)');
    const ack = new Set(a.reconoce ?? []);
    const unacked = u.acks.filter((t) => !ack.has(t));
    if (unacked.length) why.push(`falta reconocer expresamente: ${unacked.join(', ')}`);
    for (const p of u.problems) why.push(`problema pendiente en el contenido: ${p}`);
    if (why.length) rejected.push({ id, reason: why.join('; ') });
    else approved.set(id, a);
  }
  // Dependencias: una unidad aprobada cuya dependencia no está aprobada NO entra (queda fuera, y se informa)
  const dropped = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of [...approved.keys()]) {
      const bad = inventory.byId.get(id).deps.filter((d) => !approved.has(d));
      if (bad.length) { approved.delete(id); dropped.push({ id, reason: `depende de ${bad.join(', ')}, que no está aprobada` }); changed = true; }
    }
  }
  const blockers = [];
  if (!ledger.aprobaciones.length) blockers.push('El registro de aprobaciones está vacío: el autor no aprobó ninguna unidad.');
  for (const r of rejected) blockers.push(`Aprobación rechazada — ${r.id}: ${r.reason}.`);
  for (const r of unknown) blockers.push(`Aprobación de una unidad inexistente — ${r.id}: ${r.reason}.`);
  for (const r of dropped) blockers.push(`Aprobación sin efecto — ${r.id}: ${r.reason}.`);
  for (const m of MIN_REQUIREMENTS) if (!approved.has(m.id)) blockers.push(`Falta: ${m.text}`);
  const scenes = [...approved.keys()].filter((i) => i.startsWith('scene:'));
  if (scenes.length === 0) blockers.push('Falta: aprobar al menos una escena (unidad «scene:<id>»), con sus alcances completos y los reconocimientos que pida.');
  if (!String(ledger.declaracionPublica ?? '').trim()) blockers.push('Falta: la «declaracionPublica» del autor (el texto de alcance que acompaña a la compilación pública).');
  return { approved, rejected, unknown, dropped, blockers, ok: blockers.length === 0 };
}

/* ───────────────────────── Composición del paquete público ───────────────────────── */

const clone = (x) => JSON.parse(JSON.stringify(x));
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const APPROVED_REVIEW = { editorial: 'approved', historical: 'approved', rights: 'approved', publication: 'approved' };

/**
 * Arma, EN MEMORIA, los archivos de la compilación pública a partir de las unidades aprobadas. Todo lo demás no existe en el resultado.
 * `files`: Map ruta → Buffer. Rutas relativas a la carpeta de datos (`data/`).
 */
export function compose(review, inventory, evaluation, ledger, opts = {}) {
  // No se confía en un inventario/evaluación anteriores ni en un `ok` provisto por el llamador.
  const current = buildInventory(review);
  const checked = evaluate(current, ledger);
  if (!evaluation.ok || !checked.ok || canonical([...evaluation.approved]) !== canonical([...checked.approved]) ||
      canonical(inventory.units) !== canonical(current.units)) throw new Error('Publicación bloqueada: evaluación o dependencias no vigentes');
  const A = checked.approved;
  const has = (id) => A.has(id);
  const files = new Map();
  const put = (rel, obj) => files.set(rel, Buffer.from(stable(obj)));
  const now = opts.generatedOn ?? new Date().toISOString().slice(0, 10);
  const approval = (id) => ({ sha256: inventory.byId.get(id).sha256, fecha: String(A.get(id).fecha).slice(0, 10) });

  // 1) Componentes (archivos verbatim, con su hash ya aprobado)
  const componentsIncluded = [];
  for (const id of Object.keys(COMPONENTS)) {
    if (!has(id)) continue;
    componentsIncluded.push(id);
    for (const rel of inventory.byId.get(id).componentFiles) files.set(rel, review.bytes.get(rel));
  }

  // 2) Puntos, escenas, acontecimientos
  const sceneIds = [...A.keys()].filter((i) => i.startsWith('scene:')).map((i) => i.slice(6));
  const sceneSet = new Set(sceneIds);
  const pointIds = new Set([...A.keys()].filter((i) => i.startsWith('point:')).map((i) => i.slice(6)));
  const eventKeys = new Set([...A.keys()].filter((i) => i.startsWith('event:')).map((i) => i.slice(6)));
  const source = review.story;

  const orderedScenes = source.scenes.filter((s) => sceneSet.has(s.id));
  const chapterIds = [...new Set(orderedScenes.map((s) => s.chapterId))];
  const chapters = source.chapters.filter((c) => chapterIds.includes(c.id)).map((c, i) => ({
    id: c.id,
    order: i + 1,
    toneOrder: c.order,
    title: c.title,
    period: c.period,
    sceneIds: c.sceneIds.filter((id) => sceneSet.has(id)),
  }));
  const publicScenes = orderedScenes.map((s) => {
    const u = inventory.byId.get(`scene:${s.id}`).content;
    return {
      id: s.id,
      kind: u.kind,
      chapterId: s.chapterId,
      periodId: s.periodId,
      tier: s.tier,
      title: u.text.title,
      date: u.text.date,
      lead: u.text.lead,
      comprehension: u.text.comprehension,
      expand: u.text.expand,
      protagonists: u.text.protagonists,
      map: u.text.map,
      ...(u.cameraContext && pointIds.has(u.cameraContext.pointId) ? { cameraContext: clone(u.cameraContext) } : {}),
      rights: '', // la nota de derechos de 6G es una observación interna de revisión: no se publica (los derechos viajan en fuentes, recursos y atribuciones)
      review: { ...APPROVED_REVIEW },
      hechos: [],
      ...(u.parentSceneId ? { parentSceneId: u.parentSceneId } : {}),
      ...(u.stepNumber ? { stepNumber: u.stepNumber } : {}),
      approval: approval(`scene:${s.id}`),
    };
  });
  const masters = publicScenes.filter((s) => s.kind === 'master').length;
  put('narrative/story.json', {
    schemaVersion: 1,
    status: 'compilacion_publica',
    publicationApproved: true,
    publicationEligible: true,
    asOf: now,
    note: 'Compilación pública: contiene solo las escenas aprobadas por el autor.',
    source: 'compilacion_publica',
    counts: { chapters: chapters.length, masterScenes: masters, nestedScenes: publicScenes.length - masters, hechosReferidos: 0 },
    design: { mapRule: source.design.mapRule, contemporaryReferenceRule: source.design.contemporaryReferenceRule },
    globalGates: { requiredHumanReviews: [] },
    optionalLayers: [],
    chapters,
    sequence: publicScenes.map((s) => s.id),
    scenes: publicScenes,
  });

  // Cámara: solo puntos aprobados; la escena conserva su destino únicamente si su punto principal está aprobado (si no, vista general)
  if (pointIds.size > 0) {
    const points = {};
    for (const id of pointIds) points[id] = clone(review.camera.points[id]);
    const scenes = {};
    for (const id of sceneIds) {
      const g = review.camera.scenes[id];
      if (!g || !g.principal || !pointIds.has(g.principal)) continue;
      const { instruccion: _i, eventosSinCoordenada: _e, ...rest } = g;
      scenes[id] = { ...rest, candidatos: g.candidatos.filter((p) => pointIds.has(p)), conjunto: (g.conjunto ?? []).filter((p) => pointIds.has(p)) };
    }
    put('narrative/camara.json', {
      schemaVersion: 1,
      status: 'compilacion_publica',
      publicable: true,
      publicationApproved: true,
      note: 'Destinos de cámara aprobados por el autor.',
      source: 'compilacion_publica',
      counts: { scenes: Object.keys(scenes).length, points: pointIds.size, decisionesPendientes: 0, scenesByClass: {} },
      inputsSha256: {},
      points,
      scenes,
      anomaliasCsv6C: [],
      decisiones: [],
    });
  }

  // Acontecimientos
  const usedSources = new Set();
  const keepSources = (refs) => (refs ?? []).filter((r) => { usedSources.add(r.ref ?? r); return true; });
  const pubEvents = {};
  const edSourceEntries = {};
  for (const key of eventKeys) {
    const u = inventory.byId.get(`event:${key}`);
    const rec = clone(u.content.record);
    // 7F-B: las evidencias históricas de 6Q-C tienen referencias propias además de
    // rec.sources. Conservar sus fichas SOLO para este acontecimiento aprobado.
    const keepHistoricalSources = value => {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value.sourceIds)) keepSources(value.sourceIds);
      for (const child of Object.values(value)) if (child && typeof child === 'object') keepHistoricalSources(child);
    };
    keepHistoricalSources(rec.history);
    const chip = u.content.correccion6L;
    if (chip?.date) rec.date = chip.date;
    if (chip?.summary) rec.summary = chip.summary;
    if (chip?.reserva) rec.reservas = [...(rec.reservas ?? []), chip.reserva];
    if (rec.editorialId) {
      // Acontecimiento con ficha 5D: se publica como un acontecimiento común (relato, contexto, reservas y fuentes), sin la maquinaria
      // de revisión de 5D (estados «en revisión», «qué falta», relato por período), que no es contenido aprobado.
      const f = u.content.ficha;
      rec.summary = chip?.summary ?? f.summary;
      rec.context = f.editorial.explicacionAmpliada;
      rec.reservas = [...(rec.reservas ?? []), f.uncertainty?.note, f.editorial.queNoPermiteConcluir, chip?.reserva].filter(Boolean);
      const links = [f.editorial.fuentePrincipal, ...f.editorial.fuentes.map((x) => ({ sourceId: x.sourceId, locator: x.locator }))];
      const seenSrc = new Set();
      rec.sources = [];
      for (const l of links) {
        if (seenSrc.has(l.sourceId)) continue;
        seenSrc.add(l.sourceId);
        const src = u.content.fichaSources.find((x) => x.id === l.sourceId);
        if (!src) continue;
        edSourceEntries[`5D:${src.id}`] = { title: src.title, author: src.author ?? '', url: src.url ?? '', lectura: null, licencia: src.license?.name ?? '', cautela: src.note ?? '' };
        rec.sources.push({ ref: `5D:${src.id}`, locators: l.locator ? [l.locator] : [], lectura: null });
      }
      delete rec.editorialId;
    } else rec.sources = keepSources(rec.sources);
    if (rec.reservas && rec.reservas.length === 0) delete rec.reservas;
    if (rec.cobertura) rec.cobertura = { ...rec.cobertura, localizaciones: (rec.cobertura.localizaciones ?? []).filter((p) => pointIds.has(p)) };
    const kids = [...A.keys()].filter((i) => i.startsWith(`child:${key}:`)).map((i) => inventory.byId.get(i).content.child);
    if (kids.length) rec.children = kids.map((c) => ({ ...clone(c), sources: keepSources(c.sources) }));
    rec.review = { ...APPROVED_REVIEW };
    rec.approval = approval(`event:${key}`);
    pubEvents[key] = rec;
  }
  const sceneEvents = {};
  for (const id of sceneIds) {
    const keys = (inventory.byId.get(`scene:${id}`).content.eventKeys ?? []).filter((k) => eventKeys.has(k));
    if (keys.length) sceneEvents[id] = keys;
  }
  const simbolos = [...A.keys()].filter((i) => i.startsWith('symbol:')).map((i) => {
    const s = clone(inventory.byId.get(i).content.symbol);
    // E17-B: el paquete público lleva también las fichas de `representaciones[].fuente` que la unidad ya cita (misma regla que buildInventory).
    for (const f of symbolSourceRefs(s)) usedSources.add(f);
    s.approval = approval(i);
    return s;
  });
  const culturalEvents = [...A.keys()].filter((i) => i.startsWith('cultural:')).map((i) => {
    const r = clone(inventory.byId.get(i).content.record);
    r.sources = keepSources(r.sources);
    r.review = { ...APPROVED_REVIEW };
    r.approval = approval(i);
    return r;
  });
  const lecturas = [];
  for (const l of review.events.lecturas ?? []) {
    const ps = l.paragraphs.filter((p) => has(`paragraph:${l.id}:${p.id}`)).map((p) => ({ ...clone(p), sources: keepSources(p.sources), approval: approval(`paragraph:${l.id}:${p.id}`) }));
    const scenesOfReading = l.sceneIds.filter((sc) => sceneSet.has(sc));
    if (ps.length && scenesOfReading.length) lecturas.push({ id: l.id, title: l.title, sceneIds: scenesOfReading, eventIds: [], paragraphs: ps });
  }
  const fuentes = {};
  for (const ref of [...usedSources].sort()) if (review.events.fuentes[ref]) fuentes[ref] = clone(review.events.fuentes[ref]);
  Object.assign(fuentes, edSourceEntries);
  put('narrative/eventos.json', {
    schemaVersion: 1,
    status: 'compilacion_publica',
    publicable: true,
    publicationApproved: true,
    note: 'Acontecimientos aprobados por el autor.',
    inputsSha256: {},
    counts: { events: Object.keys(pubEvents).length, fromPackage: {}, battleExpansions: 0, malvinasAgregados: 0, symbols: simbolos.length, cultural: culturalEvents.length, lecturas: lecturas.length, sources: Object.keys(fuentes).length },
    sourceCatalogsMalformed: {},
    events: pubEvents,
    sceneEvents,
    simbolos,
    symbolPlacement: [],
    cultural: { id: 'campeones-del-mundo', label: 'Campeones del mundo', defaultEnabled: false, contexto: review.events.cultural.contexto, presentacion: '', eventos: culturalEvents },
    lecturas,
    fuentes,
  });

  // Paquete editorial: la compilación pública no usa la maquinaria editorial de 5D (relato por período, hilos, retenidos): va vacío.
  put('editorial/events.json', []);
  put('editorial/sources.json', []);
  put('editorial/periods.json', []);
  put('editorial/threads.json', []);
  put('editorial/excluded.json', { note: '', conditioned: [], excludedCandidates: [] });

  // Recursos aprobados (catálogo filtrado + archivos)
  const resIds = [...A.keys()].filter((i) => i.startsWith('resource:')).map((i) => i.slice(9));
  if (resIds.length) {
    const recursos = resIds.map((id) => {
      const u = inventory.byId.get(`resource:${id}`);
      const { origen6O: _o, clase6O: _c, revisionPendiente: _rp, ...r } = clone(u.content);
      return { ...r, escenas: r.escenas.filter((e) => sceneSet.has(e)), review: { ...APPROVED_REVIEW }, approval: approval(`resource:${id}`) };
    });
    put('recursos/catalogo.json', { schemaVersion: 1, status: 'compilacion_publica', publicable: true, publicationApproved: true, recursos });
    for (const id of resIds) {
      const f = inventory.byId.get(`resource:${id}`).fileOf;
      if (f) files.set(f.path, review.bytes.get(f.path));
    }
  }

  // Localizaciones aprobadas: solo los lugares aprobados (con sus hipótesis, referencias y fuentes ya resueltas); sin notas internas de revisión
  const placeIds = [...A.keys()].filter((i) => i.startsWith('place:')).map((i) => i.slice(6));
  if (placeIds.length) {
    const sourcesOut = {};
    const places = placeIds.map((id) => {
      const u = inventory.byId.get(`place:${id}`);
      const { pending: _pending, ...pl } = clone(u.content.place);
      // Lo interno de la revisión (bloqueos, hallazgos de R2, notas y procedencia en la investigación) no viaja: las limitaciones públicas sí.
      if (pl.indigenous) { const { blockers: _b, r2Findings: _r, reviewNotes: _n, provenance: _p, ...pub } = pl.indigenous; pl.indigenous = pub; }
      Object.assign(sourcesOut, clone(u.content.sources));
      const approved = (r) => ({ ...r, editorialState: 'aprobada' });
      return {
        ...pl,
        editorialState: 'aprobada',
        sceneIds: pl.sceneIds.filter((sc) => sceneSet.has(sc)),
        hypotheses: pl.hypotheses.map((h) => ({ ...approved(h), review: 'revisada_por_el_autor' })),
        references: pl.references.map(approved),
        approval: approval(`place:${id}`),
      };
    });
    put('localizaciones/catalogo.json', { schemaVersion: 2, status: 'compilacion_publica', publicable: true, publicationApproved: true, sources: sourcesOut, places });
  }

  // Epílogo (E8-I): solo si el autor aprobó este texto exacto. Sin aprobación no existe ningún archivo ni referencia en el manifiesto.
  if (has('epilogue:main')) {
    const c = inventory.byId.get('epilogue:main').content;
    put('epilogo/epilogo.json', { schemaVersion: 1, status: 'compilacion_publica', publicationApproved: true, id: c.id, kicker: c.kicker, year: c.year, title: c.title, paragraphs: [...c.paragraphs], approval: approval('epilogue:main') });
  }

  // Fichas de símbolos (E8-I): solo las aprobadas, con SU imagen y solo las colocaciones en escenas aprobadas. Los archivos de las fichas no aprobadas no se copian.
  const cardIds = [...A.keys()].filter((i) => i.startsWith('symbolcard:'));
  if (cardIds.length) {
    const symbols = [], assets = new Map(), sourceIds = new Set();
    for (const id of cardIds) {
      const u = inventory.byId.get(id);
      const { symbol, asset, sources } = clone(u.content);
      symbol.placements = symbol.placements.filter((pl) => sceneSet.has(pl.sceneId));
      if (!symbol.placements.length) continue;
      symbol.publication = 'approved';
      symbol.approval = approval(id);
      symbols.push(symbol);
      for (const x of sources) sourceIds.add(x.id);
      if (asset) { assets.set(asset.id, asset); files.set(u.fileOf.path, review.bytes.get(u.fileOf.path)); }
    }
    if (symbols.length) {
      put('simbolos/catalogo.json', {
        schemaVersion: 1, phase: 'edicion-publica', checkedOn: review.symbols.checkedOn, publication: 'approved-subset',
        sources: review.symbols.sources.filter((x) => sourceIds.has(x.id)).map(clone), assets: [...assets.values()], symbols,
      });
    }
  }

  // E19-F5 · Capas territoriales históricas: SOLO la proyección filtrada por las aprobaciones vigentes (nunca el archivo de revisión). Si no queda
  // ningún registro con sus dependencias aprobadas, no viaja ningún archivo ni declaración (el visor conserva su comportamiento sin la capa).
  if (has(TERRITORIOS_COMPONENT)) {
    const tu = inventory.byId.get(TERRITORIOS_COMPONENT);
    const bytes = tu.content.proyeccion ? documentoPublicoTerritorios(tu.content.proyeccion, tu.content.dependencias, has) : null;
    if (bytes) { files.set(TERRITORIOS_ARCHIVO, bytes); componentsIncluded.push(TERRITORIOS_COMPONENT); }
  }

  // Registro de la compilación: qué se aprobó (sin nombres de personas) y qué no
  const record = {
    schemaVersion: 1,
    generatedOn: now,
    ledgerSha256: sha256(canonical(ledger)),
    units: [...A.keys()].sort().map((id) => ({ id, kind: inventory.byId.get(id).kind, sha256: inventory.byId.get(id).sha256, fecha: String(A.get(id).fecha).slice(0, 10) })),
    counts: { aprobadas: A.size, escenas: sceneIds.length, acontecimientos: eventKeys.size },
    ...(has('epilogue:main') || cardIds.length ? { extras: { epilogo: has('epilogue:main'), fichasDeSimbolos: cardIds.length } } : {}),
  };
  put('publicacion.json', record);

  // Manifiesto público
  const base = review.manifest;
  const fileMap = {
    periods: 'periods.json', layers: 'layers.json', events: 'events.json', regions: 'regions.json', sources: 'sources.json',
    census: { viewerMetadata: 'census/viewer-metadata.json', integrity: 'census/integrity.json', sync: 'census/SYNC.json' },
    editorial: { events: 'editorial/events.json', periods: 'editorial/periods.json', sources: 'editorial/sources.json', excluded: 'editorial/excluded.json', threads: 'editorial/threads.json' },
    narrative: 'narrative/story.json',
    ...(files.has('narrative/camara.json') ? { narrativeCamera: 'narrative/camara.json' } : {}),
    narrativeEvents: 'narrative/eventos.json',
    ...(files.has('recursos/catalogo.json') ? { resources: 'recursos/catalogo.json' } : {}),
    ...(files.has('geo/referencia/limites-provinciales-actuales.json') ? { provincialReference: 'geo/referencia/limites-provinciales-actuales.json' } : {}),
    ...(() => {
      // R2-B2: solo los cortes cuyo archivo viaja (componente aprobado) se declaran; el visor no pide ninguno más.
      const cuts = Object.fromEntries([...files.keys()].map((f) => /^geo\/jurisdicciones\/(\d{4})\.json$/.exec(f)).filter(Boolean).map((m) => [m[1], m[0]]));
      return Object.keys(cuts).length ? { jurisdicciones: cuts } : {};
    })(),
    // E7-P3: el visor solo resuelve estados si el componente aprobado trae AMBOS documentos proyectados.
    ...(files.has('estados/estados.json') && files.has('estados/tiempos.json') ? { estados: { catalogo: 'estados/estados.json', tiempos: 'estados/tiempos.json' } } : {}),
    ...(files.has('geo/base/base-fisica-sudamerica.json') ? { geoBase: 'geo/base/base-fisica-sudamerica.json' } : {}),
    ...(files.has('localizaciones/catalogo.json') ? { places: 'localizaciones/catalogo.json' } : {}),
    ...(files.has('antes/regiones.json') ? { antes: 'antes/regiones.json' } : {}),
    // E8-I: el visor solo recibe el epílogo y las fichas de símbolos si el autor los aprobó; sin archivo no hay declaración.
    ...(files.has('epilogo/epilogo.json') ? { epilogue: 'epilogo/epilogo.json' } : {}),
    ...(files.has('simbolos/catalogo.json') ? { symbols: 'simbolos/catalogo.json' } : {}),
    // E19-F5: el visor público solo pide la capa territorial si viaja su proyección aprobada.
    ...(files.has(TERRITORIOS_ARCHIVO) ? { territorios: TERRITORIOS_ARCHIVO } : {}),
  };
  put('manifest.json', {
    schemaVersion: 1,
    build: 'public',
    publication: { generatedOn: now, units: A.size, record: 'publicacion.json' },
    completeness: base.completeness,
    statement: String(ledger.declaracionPublica).trim(),
    generatedOn: now,
    files: fileMap,
  });
  // 7F-B: la biblioteca se deriva SOLO del paquete compuesto; no importa el catálogo
  // completo ni variantes de unidades excluidas. Un recurso interno o una cita rota falla.
  const publishedJSON = rel => files.has(rel) ? JSON.parse(files.get(rel).toString('utf8')) : undefined;
  const publicBibliography = buildBibliography({
    manifest: publishedJSON('manifest.json'), sources: publishedJSON('sources.json'),
    editorial: { sources: publishedJSON('editorial/sources.json'), events: publishedJSON('editorial/events.json') },
    narrativeEvents: publishedJSON('narrative/eventos.json'), narrativeGeo: publishedJSON('narrative/camara.json'),
    places: publishedJSON('localizaciones/catalogo.json'), resources: publishedJSON('recursos/catalogo.json'),
    geoBase: publishedJSON('geo/base/base-fisica-sudamerica.json'),
  });
  for(const entry of publicBibliography.entries) for(const variant of entry.variants) if(variant.localAsset&&!files.has(variant.localAsset)) throw new Error(`Publicación bloqueada: archivo bibliográfico excluido o ausente: ${variant.alias}`);
  const bibliographyIssues = validateBibliography(publicBibliography, 'public');
  if (bibliographyIssues.length) throw new Error('Publicación bloqueada: ' + bibliographyIssues.map(e => e.message).join('; '));
  return { files, record, componentsIncluded };
}

/* ───────────────────────── Verificación: nada no aprobado viaja ───────────────────────── */

/** Marcadores de «contenido de revisión» que no pueden aparecer en ningún archivo generado de la compilación pública. */
export const REVIEW_MARKERS = [
  /"publicable"\s*:\s*false/,
  /"publicationApproved"\s*:\s*false/,
  /"publicationEligible"\s*:\s*false/,
  /"not_approved"/,
  /"pending"/,
  /propuesta_en_revision_humana/,
  /candidato_en_revision/,
  /recursos_en_revision_local/,
  /correcciones_propuestas_en_revision/,
  /areas-originarias/,
  /localizaciones_en_revision_local/,
  /"(blockers|r2Findings|reviewNotes|provenance)"\s*:/,
  /\bR2-[A-Z0-9]+-[A-Z0-9-]+\b/,
  /"editorialState"\s*:\s*"en_revision_local"/,
  /prototipo_interno/,
  /correcciones\.json/,
  /research\/|ampliacion-concurso|6O-fuentes/,
  /"decisiones"\s*:\s*\[\s*\{/,
  /"instruccion"\s*:/,
  /hitos-culturales/,
  /"not-approved"/,
  /"connectionNote"\s*:/,
];

/** Texto «distintivo» de una unidad NO aprobada: ninguno de estos tokens puede aparecer en el bundle. */
function tokensOf(u) {
  const t = [];
  const q = (s) => JSON.stringify(String(s)).slice(1, -1);
  if (u.kind === 'scene') t.push(`"${u.sceneId}"`);
  if (u.kind === 'event') t.push(`"${u.id.slice(6)}"`);
  if (u.kind === 'child') t.push(`"${u.id.split(':').slice(2).join(':')}"`);
  if (u.kind === 'symbol') t.push(`"${u.id.slice(7)}"`);
  if (u.kind === 'cultural') t.push(`"${u.id.slice(9)}"`);
  if (u.kind === 'paragraph') t.push(`"${u.id.split(':')[2]}"`);
  if (u.kind === 'resource') t.push(`"${u.id.slice(9)}"`);
  if (u.kind === 'place') t.push(`"${u.id.slice(6)}"`);
  if (u.kind === 'symbolcard') {
    t.push(`"${u.id.slice(11)}"`);
    if (u.title && String(u.title).length >= 14) t.push(new RegExp(`"name"\\s*:\\s*"${String(q(u.title)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    if (u.content.asset) t.push(`"${u.content.asset.file}"`);
  }
  // El texto no aprobado del epílogo no puede aparecer en NINGÚN archivo, ni siquiera en componentes verbatim (ver scanLeaks): cada párrafo es un token.
  if (u.kind === 'epilogue') t.push(...u.content.paragraphs.map((p) => q(p)), q(u.content.title));
  // El título propio de la unidad, como propiedad de SU registro (`"title": "…"` o `"nombre": "…"`): un título citado dentro de otro texto, o el
  // nombre de una fuente homónima, no es una fuga
  if (u.title && String(u.title).length >= 14) {
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (['scene', 'event', 'child', 'resource', 'cultural', 'place'].includes(u.kind)) t.push(new RegExp(`"${u.kind === 'resource' ? 'titulo' : 'title'}"\\s*:\\s*"${esc(q(u.title))}"`));
    if (u.kind === 'symbol') t.push(new RegExp(`"nombre"\\s*:\\s*"${esc(q(u.title))}"`));
  }
  return t;
}

/**
 * Busca fugas en todos los archivos, incluidos los componentes verbatim: ids o títulos de unidades no aprobadas, marcadores de revisión,
 * archivos prohibidos y recursos sin aprobación. Devuelve la lista de problemas (vacía = limpio).
 */
export function scanLeaks(files, inventory, evaluation, review) {
  const out = [];
  for (const u of inventory.units.filter((u) => u.kind === 'component')) {
    for (const f of u.content.files ?? []) {
      if (!files.has(f.path)) {
        if (evaluation.approved.has(u.id)) out.push(`${f.path}: archivo aprobado ausente`);
        continue;
      }
      if (!evaluation.approved.has(u.id)) out.push(`${f.path}: componente sin aprobación ${u.id}`);
      if (sha256(files.get(f.path)) !== f.sha256) out.push(`${f.path}: hash distinto del aprobado`);
    }
    if (evaluation.approved.has(u.id)) {
      out.push(...componentDependencies(review, u, inventory.units, REVIEW_MARKERS).problems.map((p) => `${u.id}: ${p}`));
      for (const dep of u.deps) if (!evaluation.approved.has(dep)) out.push(`${u.id}: dependencia no aprobada ${dep}`);
    }
  }
  if (files.has('manifest.json')) {
    let declared;
    try { declared = JSON.parse(files.get('manifest.json').toString('utf8')).files?.antes; } catch { declared = undefined; }
    if (declared !== undefined && (declared !== 'antes/regiones.json' || !files.has('antes/regiones.json'))) out.push('manifest.json: declara ANTES sin el componente correspondiente');
    if (declared === undefined && files.has('antes/regiones.json')) out.push('manifest.json: el componente ANTES no está declarado');
  }
  if (files.has('estados/estados.json') || files.has('estados/tiempos.json')) {
    if (!files.has('estados/estados.json') || !files.has('estados/tiempos.json')) out.push('estados: el catálogo y las fechas de estado viajan juntos o no viajan');
    else out.push(...verificarProyeccion(files.get('estados/estados.json'), files.get('estados/tiempos.json')).map((p) => `estados: ${p}`));
  }
  // E19-F5 · capas territoriales: solo con el componente aprobado, exactamente la proyección de lo aprobado y con TODAS sus referencias aprobadas
  // (verificación independiente sobre los bytes que viajan); el manifiesto la declara si y solo si viaja.
  {
    const tu = inventory.units.find((u) => u.id === TERRITORIOS_COMPONENT);
    const ok = (id) => evaluation.approved.has(id);
    if (files.has(TERRITORIOS_ARCHIVO)) {
      if (!tu || !ok(TERRITORIOS_COMPONENT)) out.push(`${TERRITORIOS_ARCHIVO}: las capas territoriales viajan sin la aprobación de ${TERRITORIOS_COMPONENT}`);
      const ret = retencionesDeBytes(review?.sourceBytes?.get('estados/estados.json') ?? review?.bytes?.get('estados/estados.json'), review?.sourceBytes?.get('estados/tiempos.json') ?? review?.bytes?.get('estados/tiempos.json'));
      out.push(...verificarTerritorios(files.get(TERRITORIOS_ARCHIVO), { aprobada: ok, dependencias: (d) => dependenciasTerritoriales(d, review), ret }).map((p) => `${TERRITORIOS_ARCHIVO}: ${p}`));
      if (tu && ok(TERRITORIOS_COMPONENT)) {
        const expected = tu.content.proyeccion ? documentoPublicoTerritorios(tu.content.proyeccion, tu.content.dependencias, ok) : null;
        if (!expected || sha256(expected) !== sha256(files.get(TERRITORIOS_ARCHIVO))) out.push(`${TERRITORIOS_ARCHIVO}: no es la proyección de lo aprobado (hash distinto)`);
      }
    }
    if (files.has('manifest.json')) {
      let declared;
      try { declared = JSON.parse(files.get('manifest.json').toString('utf8')).files?.territorios; } catch { declared = undefined; }
      if (declared !== undefined && (declared !== TERRITORIOS_ARCHIVO || !files.has(TERRITORIOS_ARCHIVO))) out.push(`manifest.json: declara una capa territorial que no viaja (${declared})`);
      if (declared === undefined && files.has(TERRITORIOS_ARCHIVO)) out.push(`manifest.json: ${TERRITORIOS_ARCHIVO} viaja sin declararse`);
    }
  }
  const generated = [...files.entries()].filter(([rel]) => /\.(json|geojson|md|txt)$/i.test(rel));
  for (const rel of NEVER_PUBLIC_FILES) if (files.has(rel)) out.push(`archivo que nunca viaja a la compilación pública: ${rel}`);
  for (const rel of files.keys()) {
    if (/^(docs|research|content)\//.test(rel) || /\.(md|csv)$/i.test(rel) && rel !== 'geo/README.md') out.push(`archivo no permitido: ${rel}`);
    if (rel.startsWith('recursos/') && rel !== 'recursos/catalogo.json') {
      const owner = inventory.units.find((u) => u.fileOf?.path === rel);
      if (!owner || !evaluation.approved.has(owner.id)) out.push(`archivo de recurso sin aprobación: ${rel}`);
    }
  }
  // E8-I · epílogo y fichas de símbolos: lo no aprobado no existe en el paquete, ni como archivo, ni como texto, ni como imagen.
  const epilogueUnit = inventory.units.find((u) => u.kind === 'epilogue');
  if (files.has('epilogo/epilogo.json')) {
    if (!epilogueUnit || !evaluation.approved.has(epilogueUnit.id)) out.push('epilogo/epilogo.json: el texto del epílogo viaja sin una aprobación vigente');
    else {
      const pub = JSON.parse(files.get('epilogo/epilogo.json').toString('utf8'));
      if (hashOf({ id: pub.id, kicker: pub.kicker, year: pub.year, title: pub.title, paragraphs: pub.paragraphs }) !== hashOf(epilogueUnit.content)) out.push('epilogo/epilogo.json: el texto publicado no es el aprobado');
      if (pub.approval?.sha256 !== epilogueUnit.sha256) out.push('epilogo/epilogo.json: el registro de aprobación no corresponde a la versión vigente');
    }
  }
  if (epilogueUnit && !(files.has('epilogo/epilogo.json') && evaluation.approved.has(epilogueUnit.id))) {
    for (const [rel, buf] of files) {
      if (!/\.(json|geojson|md|txt|html|js|css)$/i.test(rel)) continue;
      const txt = buf.toString('utf8');
      for (const frag of [...epilogueUnit.content.paragraphs, epilogueUnit.content.title]) if (txt.includes(JSON.stringify(frag).slice(1, -1))) out.push(`${rel}: aparece texto del epílogo no aprobado «${frag.slice(0, 40)}…»`);
    }
  }
  if (files.has('simbolos/catalogo.json')) {
    let pub;
    try { pub = JSON.parse(files.get('simbolos/catalogo.json').toString('utf8')); } catch { out.push('simbolos/catalogo.json: JSON inválido'); }
    if (pub) {
      for (const m of validateSymbolCatalog(pub, 'public')) out.push(`simbolos/catalogo.json: ${m}`);
      for (const sym of pub.symbols ?? []) {
        const card = inventory.units.find((u) => u.id === `symbolcard:${sym.id}`);
        if (!card || !evaluation.approved.has(card.id)) out.push(`simbolos/catalogo.json: la ficha ${sym.id} viaja sin aprobación`);
        else if (sym.approval?.sha256 !== card.sha256) out.push(`simbolos/catalogo.json: la aprobación de ${sym.id} no corresponde a la versión vigente`);
      }
      for (const asset of pub.assets ?? []) {
        const bytes = files.get(`${ASSET_DIR}${asset.file}`);
        if (!bytes) out.push(`simbolos/catalogo.json: falta el archivo de la imagen ${asset.id}`);
        else if (sha256(bytes) !== asset.sha256) out.push(`simbolos/assets/${asset.file}: hash distinto del catálogo`);
        if (!(pub.symbols ?? []).some((s) => s.assetId === asset.id)) out.push(`simbolos/catalogo.json: la imagen ${asset.id} no pertenece a ninguna ficha aprobada`);
      }
    }
  }
  for (const rel of files.keys()) {
    if (rel.startsWith('simbolos/') && rel !== 'simbolos/catalogo.json') {
      const owner = inventory.units.find((u) => u.fileOf?.path === rel);
      if (!rel.startsWith(ASSET_DIR) || !owner || !evaluation.approved.has(owner.id)) out.push(`archivo de símbolo sin aprobación: ${rel}`);
    }
  }
  const textOf = new Map(generated.map(([rel, buf]) => [rel, buf.toString('utf8')]));
  for (const [rel, txt] of textOf) {
    for (const re of REVIEW_MARKERS) if (re.test(txt)) out.push(`${rel}: marcador de contenido de revisión ${re}`);
  }
  // Los componentes ya se verificaron por contenido, dependencias y hash exacto. La búsqueda
  // de tokens narrativos se limita al contenido generado, evitando barrer millones de vértices.
  const narrativeText = [...textOf].filter(([rel]) => !inventory.units.some((u) => u.componentFiles?.includes(rel)));
  for (const u of inventory.units) {
    if (u.kind === 'component' || evaluation.approved.has(u.id)) continue;
    for (const tok of tokensOf(u)) {
      // Un id corto («s11») también es sub-cadena de ids aprobados distintos; se busca como valor/clave JSON exacto
      for (const [rel, txt] of narrativeText) if (typeof tok === 'string' ? txt.includes(tok) : tok.test(txt)) out.push(`${rel}: aparece «${typeof tok === 'string' ? tok : u.title}» de la unidad no aprobada ${u.id}`);
    }
  }
  // Puntos de cámara: se comprueban por POSICIÓN (claves y listas de referencias), porque sus ids son palabras comunes («argentina», «malvinas»)
  const approvedPoints = new Set([...evaluation.approved.keys()].filter((i) => i.startsWith('point:')).map((i) => i.slice(6)));
  const used = [];
  const cam = textOf.get('narrative/camara.json');
  if (cam) {
    const g = JSON.parse(cam);
    used.push(...Object.keys(g.points ?? {}));
    for (const s of Object.values(g.scenes ?? {})) used.push(s.principal, ...(s.candidatos ?? []), ...(s.conjunto ?? []));
  }
  const evs = textOf.get('narrative/eventos.json');
  if (evs) for (const e of Object.values(JSON.parse(evs).events ?? {})) used.push(...(e.cobertura?.localizaciones ?? []));
  for (const p of used.filter(Boolean)) if (!approvedPoints.has(p)) out.push(`aparece el punto de cámara no aprobado point:${p}`);
  for (const [rel, txt] of textOf) {
    if (/\.(json|geojson)$/.test(rel)) {
      try { JSON.parse(txt); } catch { out.push(`${rel}: JSON inválido`); }
    }
  }
  return out;
}

/** Resumen legible (texto plano) del resultado de la evaluación: qué falta y qué se aprobó. */
export function describe(inventory, evaluation, ledger) {
  const byKind = {};
  for (const u of inventory.units) {
    const k = (byKind[u.kind] ??= { total: 0, approved: 0, denied: 0, problems: 0 });
    k.total++;
    if (evaluation.approved.has(u.id)) k.approved++;
    if (u.denied) k.denied++;
    if (u.problems.length) k.problems++;
  }
  const lines = [];
  lines.push('Unidades por tipo (aprobadas / total · excluidas sin remedio · con problemas pendientes):');
  for (const [k, v] of Object.entries(byKind)) lines.push(`  ${k.padEnd(10)} ${String(v.approved).padStart(3)} / ${String(v.total).padEnd(3)} · ${v.denied} excluidas · ${v.problems} con problemas`);
  lines.push('');
  lines.push(evaluation.ok ? 'La compilación pública PUEDE generarse con las aprobaciones registradas.' : 'La compilación pública está BLOQUEADA. Qué falta:');
  for (const b of evaluation.blockers) lines.push(`  - ${b}`);
  if (!ledger.aprobaciones.length) lines.push('  (Este mecanismo nunca aprueba por su cuenta: las aprobaciones las escribe el autor en content/aprobaciones.json, por unidad y sobre su versión exacta.)');
  return lines.join('\n');
}

export const defaultPaths = (root) => ({
  data: join(root, 'public', 'data'),
  ledger: join(root, 'content', 'aprobaciones.json'),
});

export const readLedgerFile = (path) => (existsSync(path) ? parseLedger(readFileSync(path, 'utf8')) : { ledger: { aprobaciones: [], declaracionPublica: '' }, issues: [`No existe el registro de aprobaciones: ${path}`] });

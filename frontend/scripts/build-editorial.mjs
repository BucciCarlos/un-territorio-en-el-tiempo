#!/usr/bin/env node
/**
 * Paquete editorial PROVISIONAL (Fase 5D) → public/data/editorial/*.json
 *
 * Lee (solo lectura) `research/contenido-editorial/{events,periods,sources}.review.json` (Fase 4C) y genera el
 * subconjunto que el prototipo muestra, siempre rotulado «en revisión»:
 *   · SOLO los acontecimientos con estado «sólido» (hecho central con respaldo documental registrado en 4C);
 *   · NUNCA los «condicionados» ni los excluidos (se listan en excluded.json para que se vean los motivos, no como hechos);
 *   · nada se promueve a «validado»; nada recibe ubicación ni geometría.
 * Los textos de período son extractos LITERALES de 4C (se registra de dónde) o quedan pendientes: no se redacta historia.
 * Determinista. `--check` verifica que los archivos publicados coinciden con lo que se generaría.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, '..', 'research', 'contenido-editorial');
const OUT = join(ROOT, 'public', 'data', 'editorial');
const CHECK = process.argv.includes('--check');
const read = (f) => JSON.parse(readFileSync(join(SRC, f), 'utf8'));
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };

const events = read('events.review.json');
const periods = read('periods.review.json');
const sources = read('sources.review.json');
const periodById = new Map(periods.map((p) => [p.id, p]));
const sourceById = new Map(sources.map((s) => [s.id, s]));

/* ── Acontecimientos: solo los sólidos ── */
const included = events.filter((e) => e.editorial?.estado === 'solida');
const withheld = events.filter((e) => e.editorial?.estado !== 'solida');
if (included.length !== 10 || withheld.length !== 5) fail(`Se esperaban 10 sólidos y 5 condicionados; hay ${included.length} y ${withheld.length}. Revisar el paquete 4C antes de integrar.`);
if (included.some((e) => e.validation?.status === 'validated')) fail('Un acontecimiento de 4C figura «validado»: no se acepta.');

/* Agrupación narrativa (7 grandes períodos). NO afirma cartografía para ninguna etapa. */
const GRAND = [
  { id: 'gp-1', order: 1, title: 'Sociedades indígenas anteriores a la colonización', shortLabel: 'Antes del s. XVI', spanLabel: 'Antes del siglo XVI', from: ['precolonial'], events: [] },
  { id: 'gp-2', order: 2, title: 'Colonización y organización política colonial', shortLabel: 's. XVI–1810', spanLabel: 'Siglo XVI – 1810', from: ['colonizacion-temprana', 'virreinato'], events: ['ordenanza-intendentes-1782'] },
  { id: 'gp-3', order: 3, title: 'Revolución, independencia y nuevas organizaciones', shortLabel: '1810–1825', spanLabel: 'Desde 1810 · hitos 1820–1825', from: ['independencia'], events: ['pacto-pilar-1820', 'tratado-cuadrilatero-1822', 'ley-fundamental-1825'] },
  { id: 'gp-4', order: 4, title: 'Autonomías provinciales y Confederación', shortLabel: '1852–1859', spanLabel: 'Hitos 1852–1859', from: ['independencia'], events: ['acuerdo-san-nicolas-1852', 'constitucion-1853', 'pacto-flores-1859'] },
  { id: 'gp-5', order: 5, title: 'Organización y consolidación del Estado nacional', shortLabel: '1862–1884', spanLabel: 'Hitos 1862–1884', from: ['corte-1869', 'corte-1895'], events: ['ley-28-1862', 'ley-1532-1884'] },
  { id: 'gp-6', order: 6, title: 'Transformaciones de los territorios nacionales y provincializaciones', shortLabel: 'Siglo XX', spanLabel: 'Siglo XX · hito 1955', from: ['corte-1960'], events: ['ley-14408-1955'] },
  { id: 'gp-7', order: 7, title: 'Organización territorial contemporánea y cuestiones territoriales vigentes', shortLabel: 'Hoy', spanLabel: 'Desde fines del siglo XX', from: ['actualidad'], events: [] },
];
for (const g of GRAND) for (const id of g.events) if (!included.some((e) => e.id === id)) fail(`${g.id}: el acontecimiento ${id} no es «sólido» en 4C.`);
if (GRAND.flatMap((g) => g.events).length !== included.length) fail('Hay acontecimientos sólidos sin gran período.');

/* Relato por gran período: extractos LITERALES de 4C sin mención a acontecimientos condicionados. */
const firstSentences = (text, n) => text.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚ])/).slice(0, n).join(' ');
const RELATO = {
  'gp-1': { texts: [periodById.get('precolonial').summary], from: 'periods.review.json › precolonial › summary (borrador; solo se leyeron resúmenes)' },
  'gp-2': {
    texts: [
      'Desde el siglo XVI el espacio quedó incluido en jurisdicciones coloniales de la monarquía hispánica, pero en amplias zonas esa inclusión fue nominal: el Chaco fue un territorio de frontera con marcada autonomía indígena.',
      periodById.get('virreinato').summary,
    ],
    from: 'periods.review.json › colonizacion-temprana › summary (primera oración, sin la mención a un acontecimiento condicionado) + virreinato › summary',
  },
  'gp-3': { texts: [firstSentences(periodById.get('independencia').narrative.contexto, 1)], from: 'periods.review.json › independencia › narrative.contexto (primera oración)' },
  'gp-4': {
    texts: [periodById.get('independencia').narrative.contexto.split(/(?<=\.)\s+/)[1]],
    from: 'periods.review.json › independencia › narrative.contexto (segunda oración)',
  },
  'gp-5': { texts: [firstSentences(periodById.get('corte-1869').summary, 1)], from: 'periods.review.json › corte-1869 › summary (primera oración)' },
  'gp-6': { texts: [], from: null },
  'gp-7': { texts: [], from: null },
};
for (const [id, r] of Object.entries(RELATO)) for (const t of r.texts) {
  if (!t || /Alzamiento Diaguita|Salinas Grandes|Calfucurá|Ley 947|14\.037|23\.775/.test(t)) fail(`${id}: el extracto menciona un acontecimiento condicionado o está vacío: «${t}»`);
}

const NEEDS = {
  'gp-1': ['Fuentes arqueológicas y etnohistóricas leídas por completo, preferentemente con participación de especialistas y organizaciones indígenas', 'Cartografía de ocupación con procedencia, fecha, licencia e incertidumbre (no existe hoy una capa abierta verificada)'],
  'gp-2': ['Capas de jurisdicciones coloniales con licencia que admita obras derivadas (las capas históricas del IGN no la admiten)', 'Texto completo de la Real Cédula de 1783 y cotejo de la transcripción con el facsímil', 'Fuentes sobre las áreas bajo autonomía indígena (Chaco, Pampa, Patagonia) que no las presenten solo desde la mirada estatal'],
  'gp-3': ['Ratificaciones e implementación de los pactos de 1820, 1822 y 1825', 'Bibliografía académica sobre la guerra con Brasil y la Banda Oriental', 'Capa de jurisdicciones provinciales de la época con fuente y licencia'],
  'gp-4': ['Texto completo de los pactos de 1852 y 1859 y de las ratificaciones', 'Bibliografía académica sobre 1852–1861', 'Capa de la Confederación y del Estado de Buenos Aires con fuente y licencia'],
  'gp-5': ['Cartografía de los territorios nacionales y de sus límites sucesivos (leyes de 1862, 1884 y otras)', 'Verificación del texto completo de la Ley 28 y de las leyes de organización de gobernaciones', 'Fuentes sobre la ocupación efectiva y las campañas militares, con lectura crítica'],
  'gp-6': ['Cartografía de provincializaciones y de la configuración efectiva de cada territorio (la capa censal no distingue provincias de territorios)', 'Texto sancionado de la Ley 14.037 y cronología de las convenciones constituyentes', 'Verificación de la separación de Tierra del Fuego hasta 1990'],
  'gp-7': ['Verificación de la Ley 23.775 y del proceso posterior', 'Representación oficial del territorio (leyes 22.963 y 24.943) y criterio sobre Malvinas, Antártida y reclamos, con revisión jurídica', 'Fuente provincial actual con licencia verificada (para el contorno provincial de referencia)'],
};

const usedSourceIds = new Set();
const grand = GRAND.map((g) => {
  const srcIds = new Set();
  // Fuentes del texto del período (sin las de acontecimientos condicionados).
  if (g.id === 'gp-1') periodById.get('precolonial').sourceIds.forEach((x) => srcIds.add(x));
  if (g.id === 'gp-2') [...periodById.get('virreinato').sourceIds, 'ceriani-lavazza-2013'].forEach((x) => srcIds.add(x));
  for (const id of g.events) included.find((e) => e.id === id).sourceIds.forEach((s) => srcIds.add(s));
  const relato = RELATO[g.id];
  const ids = [...srcIds].filter((s) => sourceById.has(s));
  ids.forEach((s) => usedSourceIds.add(s));
  return {
    id: g.id,
    order: g.order,
    title: g.title,
    shortLabel: g.shortLabel,
    spanLabel: g.spanLabel,
    kind: g.id === 'gp-7' ? 'present' : 'span',
    eventIds: g.events,
    relato: { texts: relato.texts, status: relato.texts.length ? 'borrador_en_revision' : 'pendiente', extractedFrom: relato.from },
    cartography: {
      status: 'sin_cartografia_verificada',
      note: 'Este período no tiene geometrías autorizadas y verificadas en el atlas. El contorno gris del mapa es solo una referencia de hoy, no una frontera de la época.',
    },
    sourceIds: ids,
    pending: NEEDS[g.id],
    validation: { status: 'pending' },
  };
});

const eventsOut = included.map((e) => {
  e.sourceIds.forEach((s) => usedSourceIds.add(s));
  e.editorial.fuentes?.forEach((f) => usedSourceIds.add(f.sourceId));
  const g = GRAND.find((x) => x.events.includes(e.id));
  return {
    ...e,
    grandPeriodId: g.id,
    provisional: true,
    reviewStatus: 'en_revision',
    // Contrato 5D: relación entre el acontecimiento y la representación cartográfica (hoy: ninguna documentada).
    cartographicRelation: { status: 'none', reason: e.editorial.asociacionConCapas },
  };
});
for (const e of eventsOut) {
  if (e.location.status !== 'unlocated') fail(`${e.id}: tiene ubicación; 4C no la documenta.`);
  if (e.validation.status !== 'pending') fail(`${e.id}: validación inesperada.`);
}
const sourcesOut = sources.filter((s) => usedSourceIds.has(s.id));
const missing = [...usedSourceIds].filter((s) => !sourceById.has(s));
if (missing.length) fail('Fuentes citadas que no están en sources.review.json: ' + missing.join(', '));

const excluded = {
  note: 'No se muestran como hechos. Condicionados: el hecho central aún no tiene respaldo suficiente según 4C. Excluidos: candidatos no incluidos como acontecimiento.',
  conditioned: withheld.map((e) => ({ id: e.id, title: e.title, date: e.actDate.label, motivo: e.editorial.motivoEstado })),
  excludedCandidates: [
    'Creación del Virreinato (1776)', 'Los Andes (1900–1943)', 'Zona Militar de Comodoro Rivadavia', 'Ley 14.294',
    'Caseros, Cepeda y Pavón', 'Congreso de Tucumán', 'Relato de las campañas de 1879–1884', 'Guerras Calchaquíes',
    'Incorporación inca del Noroeste', 'Fundaciones de ciudades',
  ].map((title) => ({ title, motivo: 'Ver research/contenido-editorial/pendientes-historiograficos.md §3' })),
};

/* Hilo «Islas Malvinas»: estructura preparada, SIN fechas ni afirmaciones: no hay fuentes verificadas en la investigación. */
const PENDING = 'pendiente_de_fuentes';
const threads = [
  {
    id: 'malvinas',
    title: 'Islas Malvinas',
    status: PENDING,
    scope:
      'Hilo en preparación sobre las Islas Malvinas dentro del relato territorial argentino. La investigación todavía no tiene fuentes verificadas para ningún hecho de este hilo, por eso no se muestra ninguna fecha ni afirmación histórica.',
    fromPackage: {
      catalogCode: 'INSULAR_Y_ANTARTICO',
      note:
        'Lo único que el paquete de datos dice: el autor de la base censal incluye las Islas Malvinas desde 1869 («reclamadas por la Argentina»). Es un criterio del autor de la base, no un reconocimiento internacional ni una conclusión de este atlas.',
    },
    planes: [
      { id: 'posicion-argentina', title: 'Posición argentina', needs: 'Documentos oficiales argentinos (cancillería, normas y declaraciones), citados textualmente.' },
      { id: 'administracion-efectiva', title: 'Administración efectiva', needs: 'Fuentes de la administración local y del Reino Unido sobre quién administra las islas y desde cuándo.' },
      { id: 'antecedentes-diplomaticos', title: 'Antecedentes diplomáticos', needs: 'Textos de organismos internacionales y tratados, con fecha y localizador.' },
    ],
    steps: [
      { id: 'antecedentes', title: 'Antecedentes históricos y administración de las islas', needs: 'Bibliografía académica y fuentes primarias sobre los antecedentes y la administración, con lectura completa.' },
      { id: 'disputa', title: 'Disputa de soberanía entre la Argentina y el Reino Unido', needs: 'Documentos de ambas partes y de organismos internacionales, presentados como posiciones y no como consensos.' },
      { id: 'diplomacia', title: 'Acontecimientos diplomáticos relevantes', needs: 'Textos y fechas verificados de los hechos diplomáticos que se decida incluir.' },
      { id: 'guerra-1982', title: 'Guerra de 1982', needs: 'Cronología militar y política de fuentes académicas e institucionales verificadas.' },
      { id: 'fin-operaciones', title: 'Finalización de las operaciones militares', needs: 'Documentos y fechas verificados.' },
      { id: 'situacion-contemporanea', title: 'Situación contemporánea', needs: 'Fuentes actuales sobre administración, reclamos y posiciones, con revisión jurídica.' },
    ],
    cartography: {
      status: 'sin_geometria_asociada_a_hitos',
      note:
        'Los hitos de este hilo no se asocian a ninguna geometría mientras la relación no esté documentada. En el mapa solo se destaca, como referencia, la unidad «Islas Malvinas» de la base censal de 1869, con su procedencia.',
    },
    pending: ['Fuentes verificadas para cada hito', 'Revisión jurídica y editorial de la formulación', 'Decisión sobre la representación cartográfica y su rótulo'],
    validation: { status: 'pending' },
  },
];

const pkg = {
  'events.json': eventsOut,
  'periods.json': grand,
  'sources.json': sourcesOut,
  'excluded.json': excluded,
  'threads.json': threads,
  'README.json': {
    schemaVersion: 1,
    status: 'en_revision',
    note: 'Generado por scripts/build-editorial.mjs desde research/contenido-editorial (Fase 4C). No editar a mano. Nada está validado históricamente.',
    counts: { events: eventsOut.length, withheldConditioned: withheld.length, grandPeriods: grand.length, sources: sourcesOut.length },
    inputsSha256: Object.fromEntries(['events.review.json', 'periods.review.json', 'sources.review.json'].map((f) => [f, createHash('sha256').update(readFileSync(join(SRC, f))).digest('hex')])),
  },
};

if (CHECK) {
  const drift = [];
  for (const [f, v] of Object.entries(pkg)) {
    const p = join(OUT, f);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== stable(v)) drift.push(f);
  }
  if (drift.length) fail('public/data/editorial no coincide con lo que generaría 4C: ' + drift.join(', ') + '. Ejecutar: npm run editorial');
  console.log(`✓ public/data/editorial coincide con 4C (${eventsOut.length} acontecimientos sólidos; ${withheld.length} condicionados retenidos)`);
} else {
  mkdirSync(OUT, { recursive: true });
  for (const [f, v] of Object.entries(pkg)) writeFileSync(join(OUT, f), stable(v));
  console.log(`✓ ${eventsOut.length} acontecimientos sólidos publicados en el prototipo (en revisión); ${withheld.length} condicionados retenidos; ${sourcesOut.length} fuentes; ${grand.length} grandes períodos.`);
}

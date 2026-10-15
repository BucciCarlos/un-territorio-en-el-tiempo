// Verificación del contrato editorial v2 contra los validadores REALES del frontend (sin modificarlo) y contra sus propias reglas.
//   A. validador 3A (frontend/src/domain/validate.ts)          sobre los datos actuales + ejemplos      → 0 incidencias
//   B. validador 5D (frontend/src/domain/validateEditorial.ts)  sobre el paquete editorial + ejemplos     → 0 incidencias (y bloquea lo que debe)
//   C. reglas v2 (contrato/validateEditorialV2.ts)              sobre los ejemplos                       → 0 incidencias
//   D. pruebas negativas de las reglas v2 (cada mutación debe producir el código esperado)
//   E. ranura editorial de 5A (frontend/src/narrative/build.ts) con las piezas generadas por toEditorialBeats
// Uso (desde la raíz del proyecto): node research/revision-editorial/scripts/verify_contract.cjs
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const root = process.cwd();
const R = (p) => path.join(root, p);
const out = R('research/revision-editorial/scripts/.build');
fs.mkdirSync(out, { recursive: true });
const esbuild = require(R('frontend/node_modules/esbuild'));
const bundle = (entry, name) => {
  esbuild.buildSync({ entryPoints: [R(entry)], bundle: true, platform: 'node', format: 'cjs', outfile: path.join(out, name) });
  return require(path.join(out, name));
};
const v3a = bundle('frontend/src/domain/validate.ts', 'v3a.cjs');
const v5d = bundle('frontend/src/domain/validateEditorial.ts', 'v5d.cjs');
const v2 = bundle('research/revision-editorial/contrato/validateEditorialV2.ts', 'v2.cjs');
const v2types = bundle('research/revision-editorial/contrato/editorial.v2.types.ts', 'v2types.cjs');
const nar = bundle('frontend/src/narrative/build.ts', 'narrative.cjs');

const rd = (p) => JSON.parse(fs.readFileSync(R(p), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const F = 'frontend/public/data/';
const E = 'research/revision-editorial/ejemplos/';
const base = {
  manifest: rd(F + 'manifest.json'), periods: rd(F + 'periods.json'), layers: rd(F + 'layers.json'), regions: rd(F + 'regions.json'),
  sources: rd(F + 'sources.json'), events: rd(F + 'events.json'), census: rd(F + 'census/viewer-metadata.json'),
};
const ed5d = { events: rd(F + 'editorial/events.json'), periods: rd(F + 'editorial/periods.json'), sources: rd(F + 'editorial/sources.json'), excluded: rd(F + 'editorial/excluded.json'), threads: rd(F + 'editorial/threads.json') };
const exEvents = rd(E + 'events.example.json');
const exPeriods = rd(E + 'periods.example.json');
const exSources = rd(E + 'sources.example.json');
const exExcluded = rd(E + 'excluded.example.json');
const restrictedDemo = rd(E + 'sources.restricted-demo.json');

let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'OK    ' : 'FALLA ') + msg); if (!ok) failures++; };
const fmt = (issues) => issues.map((i) => `${i.code}@${i.where}`).join('; ');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(R(p))).digest('hex').slice(0, 12);
console.log('Archivos del frontend leídos (solo lectura): ' + ['frontend/src/domain/types.ts', 'frontend/src/domain/editorial.ts', 'frontend/src/domain/validate.ts', 'frontend/src/domain/validateEditorial.ts', 'frontend/src/narrative/editorial.ts', 'frontend/src/narrative/build.ts'].map((p) => `${path.basename(p)}=${sha(p)}`).join(' '));

/* ── A. validador 3A ── */
const exIds = new Set(exPeriods.map((p) => p.id));
const mergedSources3a = [...base.sources.filter((s) => !exSources.some((x) => x.id === s.id)), ...exSources];
const data3a = { ...base, periods: base.periods.map((p) => exPeriods.find((x) => x.id === p.id) ?? p), events: exEvents, sources: mergedSources3a };
let issues = v3a.validateAtlasData(data3a);
check(issues.length === 0, `A. validador 3A: ${issues.length} incidencias sobre datos actuales + ${exEvents.length} acontecimientos + ${exPeriods.length} períodos + ${exSources.length} fuentes v2` + (issues.length ? ` → ${fmt(issues)}` : ''));
issues = v3a.validateAtlasData({ ...data3a, sources: [...mergedSources3a, ...restrictedDemo] });
check(issues.some((i) => i.code === 'restricted-source'), 'A. el validador 3A rechaza una fuente CC BY-NC-ND aunque solo se cite (hallazgo: Iglesias y Moralejo, 2022) → ' + fmt(issues));
const validatedEvent = clone(exEvents); validatedEvent[0].validation = { status: 'validated' };
issues = v3a.validateAtlasData({ ...data3a, events: validatedEvent });
check(issues.some((i) => i.code === 'validated-without-license' || i.code === 'validated-without-evidence'), 'A. el validador 3A no deja pasar un acontecimiento «validado» sin licencia verificada → ' + fmt(issues));

/* ── B. validador 5D ── */
const promoted = exEvents.filter((e) => e.editorial.estado === 'solida');
const promotedIds = new Set(promoted.map((e) => e.id));
const events5d = [...ed5d.events.filter((e) => !promotedIds.has(e.id)), ...promoted];
const periods5d = ed5d.periods.map((g) => {
  const nuevos = promoted.filter((e) => e.grandPeriodId === g.id).map((e) => e.id);
  return { ...g, eventIds: [...new Set([...g.eventIds, ...nuevos])] };
});
const sources5d = [...ed5d.sources.filter((s) => !exSources.some((x) => x.id === s.id)), ...exSources];
const merged5d = { events: events5d, periods: periods5d, sources: sources5d, excluded: exExcluded, threads: ed5d.threads };
issues = v5d.validateEditorial(merged5d, { layers: base.layers, census: base.census });
check(issues.length === 0, `B. validador 5D: ${issues.length} incidencias sobre el paquete editorial actual con ${promoted.length} acontecimientos revisados/promovidos (${events5d.length} en total)` + (issues.length ? ` → ${fmt(issues)}` : ''));
const baseline = v5d.validateEditorial({ events: ed5d.events, periods: ed5d.periods, sources: ed5d.sources, excluded: ed5d.excluded, threads: ed5d.threads }, { layers: base.layers, census: base.census });
check(baseline.length === 0, `B. línea de base: el paquete 5D actual (sin cambios) da ${baseline.length} incidencias`);
const withSalinas = { ...merged5d, events: [...events5d, exEvents.find((e) => e.id === 'salinas-grandes-1841')], periods: periods5d.map((g) => (g.id === 'gp-3' ? { ...g, eventIds: [...g.eventIds, 'salinas-grandes-1841'] } : g)) };
issues = v5d.validateEditorial(withSalinas, { layers: base.layers, census: base.census });
check(issues.some((i) => i.code === 'ed-estado'), 'B. el validador 5D retiene el acontecimiento condicionado (regla ed-estado) → ' + fmt(issues));
issues = v5d.validateEditorial({ ...merged5d, sources: [...sources5d, ...restrictedDemo] }, { layers: base.layers, census: base.census });
check(issues.some((i) => i.code === 'ed-license'), 'B. el validador 5D rechaza la fuente con licencia restringida → ' + fmt(issues));
issues = v5d.validateEditorial({ ...merged5d, excluded: ed5d.excluded }, { layers: base.layers, census: base.census });
check(issues.some((i) => i.code === 'ed-excluded'), 'B. si no se actualiza excluded.json, 5D detecta que un condicionado figura publicado (hay que mover los promovidos) → ' + fmt(issues));

/* ── C. reglas v2 ── */
const input = { events: exEvents, periods: exPeriods, sources: exSources, knownSourceIds: base.sources.map((s) => s.id) };
issues = v2.validateEditorialV2(input);
check(issues.length === 0, `C. reglas v2: ${issues.length} incidencias sobre ${exEvents.length} acontecimientos, ${exPeriods.length} períodos y ${exSources.length} fuentes` + (issues.length ? ` → ${fmt(issues)}` : ''));

/* ── D. pruebas negativas de las reglas v2 ── */
const ev = (id) => exEvents.find((e) => e.id === id);
const mutate = (id, fn) => { const events = clone(exEvents); fn(events.find((e) => e.id === id)); return { ...input, events }; };
const mutateSource = (sid, fn) => { const sources = clone(exSources); fn(sources.find((s) => s.id === sid)); return { ...input, sources }; };
const mutatePeriod = (pid, fn) => { const periods = clone(exPeriods); fn(periods.find((p) => p.id === pid)); return { ...input, periods }; };
const NEG = [
  ['fecha «no encontrada» que trae fecha', 'v2-fecha-estado', mutate('ley-14037-1951', (e) => { e.editorial.fechas.vigencia.fecha = '1951-08-10'; })],
  ['faceta con fecha pero sin fuente', 'v2-fecha-fuente', mutate('ley-23775-1990', (e) => { delete e.editorial.fechas.promulgacion.fuente; })],
  ['discrepancia con una sola alternativa', 'v2-fecha-alternativas', mutate('ley-947-1878', (e) => { e.editorial.fechas.acto.alternativas.pop(); })],
  ['faceta repetida sin hito distinto', 'v2-fecha-duplicada', mutate('ley-14037-1951', (e) => { e.editorial.hitos.push({ ...e.editorial.hitos[0] }); })],
  ['año de «acto» distinto de actDate', 'v2-acto', mutate('pacto-flores-1859', (e) => { e.editorial.fechas.acto.fecha = '1860-11-10'; })],
  ['intervalo invertido', 'v2-intervalo', mutate('alzamiento-diaguita-1630', (e) => { e.editorial.fechas.intervalo.fecha = '1643/1630'; })],
  ['intervalo divergente sin incidencia', 'v2-intervalo', mutate('alzamiento-diaguita-1630', (e) => { e.editorial.incidencias = e.editorial.incidencias.filter((i) => i.tipo !== 'discrepancia_de_fechas'); })],
  ['fuente en sourceIds sin enlace con localizador', 'v2-fuentes', mutate('ley-947-1878', (e) => { e.editorial.fuentes = e.editorial.fuentes.slice(0, 2); })],
  ['enlace con más lectura que la fuente', 'v2-lectura', mutate('salinas-grandes-1841', (e) => { e.editorial.fuentes.find((l) => l.sourceId === 'dejong-2022').lectura = 'texto_completo'; })],
  ['corroborado con un solo grupo y sin texto primario', 'v2-corroboracion', mutate('salinas-grandes-1841', (e) => { e.editorial.estado = 'solida'; e.editorial.corroboracion.grado = 'corroborado'; })],
  ['corroborado con incidencia que lo bloquea', 'v2-corroboracion', mutate('ley-947-1878', (e) => { e.editorial.incidencias[0].bloqueaCorroboracion = true; })],
  ['estado y grado que no coinciden', 'v2-corroboracion', mutate('ley-23775-1990', (e) => { e.editorial.corroboracion.grado = 'condicionado'; })],
  ['condicionado sin reservas ni bloqueo', 'v2-corroboracion', mutate('salinas-grandes-1841', (e) => { e.editorial.corroboracion.reservas = []; e.editorial.incidencias.forEach((i) => { i.bloqueaCorroboracion = false; }); })],
  ['consulta «realizada» sin registro', 'v2-consulta', mutate('salinas-grandes-1841', (e) => { e.editorial.sensibilidad.consulta.estado = 'realizada'; })],
  ['contenido indígena sin fuente de voz ni incidencia', 'v2-voz', mutate('ley-947-1878', (e) => { e.editorial.incidencias = e.editorial.incidencias.filter((i) => i.tipo !== 'falta_de_fuente'); })],
  ['lugar nombrado con coordenadas', 'v2-ubicacion', mutate('salinas-grandes-1841', (e) => { e.editorial.ubicacion.lugares[0].coordenadas = [-37, -63]; })],
  ['ubicación con coordenadas', 'v2-ubicacion', mutate('salinas-grandes-1841', (e) => { e.editorial.ubicacion.coordenadas = [-37, -63]; })],
  ['relación con una geometría', 'v2-relacion', mutate('ley-23775-1990', (e) => { e.cartographicRelation = { status: 'documented', layerId: 'x', featureIds: ['1'], sourceId: 'x', basis: 'x' }; })],
  ['«territorio vacío»', 'v2-vocabulario', mutate('ley-947-1878', (e) => { e.editorial.explicacionAmpliada += ' El territorio vacío fue ocupado.'; })],
  ['«desierto» fuera de una cita', 'v2-vocabulario', mutate('ley-947-1878', (e) => { e.summary = e.summary + ' Conquista del desierto.'; })],
  ['«indios bárbaros» sin comillas', 'v2-vocabulario', mutate('ley-947-1878', (e) => { e.editorial.queNoPermiteConcluir += ' Los indios bárbaros fueron sometidos.'; })],
  ['«mataco» sin comillas', 'v2-vocabulario', mutate('alzamiento-diaguita-1630', (e) => { e.editorial.explicacionAmpliada += ' Los mataco del Chaco.'; })],
  ['marcador restringido', 'v2-restringido', mutate('ley-947-1878', (e) => { e.editorial.explicacionAmpliada += ' Fuente: capa ANIDA.'; })],
  ['acontecimiento «validado»', 'v2-validated', mutate('ley-947-1878', (e) => { e.validation.status = 'validated'; })],
  ['discrepancia de fechas declarada sin incidencia', 'v2-incertidumbre', mutate('pacto-flores-1859', (e) => { e.editorial.incidencias = []; })],
  ['uso de texto reproducido sin licencia verificada', 'v2-licencia', mutateSource('montes-1998', (s) => { s.editorial.usoEnAtlas = 'texto_reproducido'; })],
  ['narrativa heredada que no coincide', 'v2-narrativa', mutatePeriod('virreinato', (p) => { p.narrative.queNoPermiteConcluir = 'Otro texto.'; })],
  ['fuente de la narrativa fuera de sourceIds', 'v2-narrativa', mutatePeriod('virreinato', (p) => { p.sourceIds = p.sourceIds.slice(1); })],
  ['corte censal que no aclara el control', 'v2-narrativa', mutatePeriod('corte-1895', (p) => { const t = 'Es una tabulación estadística.'; p.narrativa.queNoPermiteConcluir.parrafos = [t.padEnd(30, '.')]; p.narrative.queNoPermiteConcluir = p.narrativa.queNoPermiteConcluir.parrafos.join('\n\n'); })],
  ['período «validado»', 'v2-validated', mutatePeriod('virreinato', (p) => { p.validation = { status: 'validated' }; })],
];
for (const [name, code, inp] of NEG) {
  const found = v2.validateEditorialV2(inp);
  check(found.some((i) => i.code === code), `D. las reglas v2 detectan: ${name} [${code}]` + (found.some((i) => i.code === code) ? '' : ` → obtuvo: ${fmt(found) || 'nada'}`));
}

/* ── E. ranura editorial de 5A ── */
const beats = exPeriods.flatMap((p) => v2types.toEditorialBeats(p));
fs.writeFileSync(R(E + 'beats.example.json'), JSON.stringify(beats, null, 2) + '\n');
const expected = exPeriods.reduce((n, p) => n + [p.narrativa.contexto, p.narrativa.queMuestraLaFuente, p.narrativa.queNoPermiteConcluir].filter((s) => s && s.parrafos.length).length, 0);
check(beats.length === expected && beats.length === 12, `E. toEditorialBeats genera ${beats.length} piezas para ${exPeriods.length} períodos (se esperan ${expected})`);
check(beats.every((b) => b.validation.status !== 'validated') && new Set(beats.map((b) => b.id)).size === beats.length, 'E. ninguna pieza hereda «validado» y los ids son únicos');
const chapters = nar.buildNarrative({ ...data3a, events: exEvents }, beats);
const steps = chapters.flatMap((c) => c.steps);
const placed = steps.reduce((n, s) => n + s.editorial.length, 0);
check(placed === beats.length, `E. buildNarrative (5A) coloca ${placed} de ${beats.length} piezas en los pasos de sus períodos`);
const stepFor = (pid) => steps.find((s) => s.periodId === pid && s.editorial.length > 0);
check(['corte-1895', 'virreinato', 'colonizacion-temprana', 'actualidad'].every((pid) => !!stepFor(pid)), 'E. cada período de ejemplo recibe sus piezas en su paso (los cuatro)');

console.log(`\n${failures === 0 ? 'TODO OK' : failures + ' FALLAS'}`);
process.exit(failures ? 1 : 0);

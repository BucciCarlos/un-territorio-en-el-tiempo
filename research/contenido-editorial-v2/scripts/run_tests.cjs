// Pruebas del paquete 4C.1 contra los validadores REALES del frontend (sin modificarlo) y contra las reglas v2.
//   A. reglas v2 sobre el paquete                                     → 0 incidencias
//   B. validador 3A (frontend/src/domain/validate.ts)                 → 0 incidencias
//   C. validador 5D (frontend/src/domain/validateEditorial.ts)        → 0 incidencias, y bloquea lo que debe
//   D. pruebas NEGATIVAS de las correcciones críticas (cada error reintroducido debe detectarse con su código)
//   E. ranura editorial de 5A (frontend/src/narrative/build.ts)       → piezas de los 15 períodos
// Uso (desde la raíz del proyecto): node research/contenido-editorial-v2/scripts/run_tests.cjs
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const root = process.cwd();
const R = (p) => path.join(root, p);
const OUT = 'research/contenido-editorial-v2/';
const build = R(OUT + 'scripts/.build');
fs.mkdirSync(build, { recursive: true });
const esbuild = require(R('frontend/node_modules/esbuild'));
const bundle = (entry, name) => { esbuild.buildSync({ entryPoints: [R(entry)], bundle: true, platform: 'node', format: 'cjs', outfile: path.join(build, name) }); return require(path.join(build, name)); };
const v3a = bundle('frontend/src/domain/validate.ts', 'v3a.cjs');
const v5d = bundle('frontend/src/domain/validateEditorial.ts', 'v5d.cjs');
const v2 = bundle(OUT + 'contrato/validateEditorialV2.ts', 'v2.cjs');
const v2t = bundle(OUT + 'contrato/editorial.v2.types.ts', 'v2t.cjs');
const nar = bundle('frontend/src/narrative/build.ts', 'narrative.cjs');

const rd = (p) => JSON.parse(fs.readFileSync(R(p), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const F = 'frontend/public/data/';
const events = rd(OUT + 'events.review.json');
const periods = rd(OUT + 'periods.review.json');
const sources = rd(OUT + 'sources.review.json');
const excluded = rd(OUT + 'excluded.review.json');
const ref4c = { events: rd('research/contenido-editorial/events.review.json') };
const base = { manifest: rd(F + 'manifest.json'), periods: rd(F + 'periods.json'), layers: rd(F + 'layers.json'), regions: rd(F + 'regions.json'), sources: rd(F + 'sources.json'), events: rd(F + 'events.json'), census: rd(F + 'census/viewer-metadata.json') };
const ed5d = { events: rd(F + 'editorial/events.json'), periods: rd(F + 'editorial/periods.json'), sources: rd(F + 'editorial/sources.json'), excluded: rd(F + 'editorial/excluded.json'), threads: rd(F + 'editorial/threads.json') };

let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'OK    ' : 'FALLA ') + msg); if (!ok) failures++; };
const fmt = (is) => is.map((i) => `${i.code}@${i.where}`).join('; ');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(R(p))).digest('hex').slice(0, 12);
console.log('Frontend leído (solo lectura): ' + ['frontend/src/domain/types.ts', 'frontend/src/domain/editorial.ts', 'frontend/src/domain/validate.ts', 'frontend/src/domain/validateEditorial.ts', 'frontend/src/narrative/editorial.ts', 'frontend/src/narrative/build.ts'].map((p) => `${path.basename(p)}=${sha(p)}`).join(' '));

const input = { events, periods, sources, excluded, reference4c: ref4c, knownSourceIds: base.sources.map((s) => s.id), retainedEventIds: ['salinas-grandes-1841'] };

/* ── A. reglas v2 ── */
let issues = v2.validateEditorialV2(input);
check(issues.length === 0, `A. reglas v2: ${issues.length} incidencias sobre ${events.length} acontecimientos, ${periods.length} períodos y ${sources.length} fuentes` + (issues.length ? ` → ${fmt(issues).slice(0, 900)}` : ''));
issues = v2.validateEditorialV2({ events: [excluded.conditioned[0].registro], periods: [], sources, reference4c: ref4c, knownSourceIds: input.knownSourceIds });
check(issues.length === 0, `A. el registro retenido de Salinas Grandes cumple las reglas estructurales (${issues.length} incidencias)` + (issues.length ? ` → ${fmt(issues)}` : ''));
check(events.every((e) => e.validation.status === 'pending' && e.editorial.estadoEditorial.revisionEditorialHumana === 'pendiente' && e.editorial.estadoEditorial.revisionHistoricaEspecializada === 'pendiente' && e.editorial.estadoEditorial.publicacion === 'no_publicado'),
  'A. ninguno de los 14 acontecimientos está validado, revisado ni publicado: corroboración documental ≠ aprobación');

/* ── B. validador 3A ── */
const mergedSources = [...base.sources.filter((s) => !sources.some((x) => x.id === s.id)), ...sources];
const data3a = { ...base, periods: base.periods.map((p) => periods.find((x) => x.id === p.id) ?? p), events, sources: mergedSources };
issues = v3a.validateAtlasData(data3a);
check(issues.length === 0, `B. validador 3A: ${issues.length} incidencias (14 acontecimientos, 15 períodos, ${sources.length} fuentes, incluida la obra NC-ND citada como referencia)` + (issues.length ? ` → ${fmt(issues)}` : ''));
const nd = clone(sources); nd.find((s) => s.id === 'iglesias-moralejo-2022').license.name = 'CC BY-NC-ND 4.0';
issues = v3a.validateAtlasData({ ...data3a, sources: [...base.sources, ...nd] });
check(issues.some((i) => i.code === 'restricted-source'), 'B. contraste: si la licencia de la obra se pusiera como licencia de USO, el validador 3A bloquearía la referencia bibliográfica (por eso va en editorial.licenciaObra) → ' + fmt(issues));

/* ── C. validador 5D ── */
const ids = new Set(events.map((e) => e.id));
const periods5d = ed5d.periods.map((g) => ({ ...g, eventIds: events.filter((e) => e.grandPeriodId === g.id).map((e) => e.id) }));
const sources5d = [...ed5d.sources.filter((s) => !sources.some((x) => x.id === s.id)), ...sources];
const merged5d = { events, periods: periods5d, sources: sources5d, excluded, threads: ed5d.threads };
issues = v5d.validateEditorial(merged5d, { layers: base.layers, census: base.census });
check(issues.length === 0, `C. validador 5D: ${issues.length} incidencias con los 14 acontecimientos (5D publica hoy ${ed5d.events.length})` + (issues.length ? ` → ${fmt(issues)}` : ''));
issues = v5d.validateEditorial({ events: ed5d.events, periods: ed5d.periods, sources: ed5d.sources, excluded: ed5d.excluded, threads: ed5d.threads }, { layers: base.layers, census: base.census });
check(issues.length === 0, `C. línea de base: el paquete 5D actual (sin cambios) da ${issues.length} incidencias`);
const withSal = { ...merged5d, events: [...events, excluded.conditioned[0].registro], periods: periods5d.map((g) => (g.id === 'gp-3' ? { ...g, eventIds: [...g.eventIds, 'salinas-grandes-1841'] } : g)) };
issues = v5d.validateEditorial(withSal, { layers: base.layers, census: base.census });
check(issues.some((i) => i.code === 'ed-estado') && issues.some((i) => i.code === 'ed-excluded'), 'C. 5D retiene Salinas Grandes si se lo intenta publicar → ' + fmt(issues));
const compat = ['relato', 'pending', 'cartography'];
check(periods5d.every((g) => g.eventIds.every((id) => ids.has(id))) && events.every((e) => periods5d.find((g) => g.id === e.grandPeriodId).eventIds.includes(e.id)), 'C. los grandes períodos de 5D incluirían a los 14 acontecimientos con su gran período');

/* ── D. pruebas negativas ── */
const ev = (id) => events.find((e) => e.id === id);
const mut = (id, fn) => { const es = clone(events); fn(es.find((e) => e.id === id)); return { ...input, events: es }; };
const mutP = (id, fn) => { const ps = clone(periods); fn(ps.find((p) => p.id === id)); return { ...input, periods: ps }; };
const mutS = (id, fn) => { const ss = clone(sources); fn(ss.find((s) => s.id === id)); return { ...input, sources: ss }; };
const NEG = [
  ['Ley 947: mostrar un día (5 de octubre) como dato firme', 'v2-5c-ley947', mut('ley-947-1878', (e) => { e.actDate.day = 5; e.editorial.fechas.acto = { fecha: '1878-10-05', tipo: 'acto', estado: 'verificada_transcripcion', fuente: 'ley-947-1878' }; })],
  ['Ley 947: «remover» atribuido al texto legal', 'v2-descartada', mut('ley-947-1878', (e) => { e.summary += ' Condicionó el gasto a «remover» a los pueblos indígenas.'; })],
  ['Ley 947: «sancionada el 5 de octubre de 1878»', 'v2-descartada', mut('ley-947-1878', (e) => { e.editorial.explicacionAmpliada += ' La ley fue sancionada el 5 de octubre de 1878.'; })],
  ['Ley 947: se pierde la alternativa del 4 de octubre', 'v2-5c-ley947', mut('ley-947-1878', (e) => { e.editorial.fechas.acto.alternativas = e.editorial.fechas.acto.alternativas.filter((a) => a.fecha !== '1878-10-04'); })],
  ['Gran Alzamiento: cierre único (extremos documentados)', 'v2-5c-alzamiento', mut('alzamiento-diaguita-1630', (e) => { e.editorial.fechas.intervalo.extremos = 'documentados'; })],
  ['Gran Alzamiento: se descarta la cronología de 1640', 'v2-5c-alzamiento', mut('alzamiento-diaguita-1630', (e) => { e.editorial.fechas.intervalo.alternativas = e.editorial.fechas.intervalo.alternativas.filter((a) => a.fecha !== '1630/1640'); })],
  ['Gran Alzamiento: etiqueta con cierre fijo', 'v2-5c-alzamiento', mut('alzamiento-diaguita-1630', (e) => { e.actDate.label = '1630–1643'; })],
  ['Gran Alzamiento: se omite la ausencia de voz indígena', 'v2-5c-alzamiento', mut('alzamiento-diaguita-1630', (e) => { e.editorial.incidencias = e.editorial.incidencias.filter((i) => i.id !== 'diaguita-voz'); })],
  ['Gran Alzamiento: consulta dada por iniciada sin registro', 'v2-5c-alzamiento', mut('alzamiento-diaguita-1630', (e) => { e.editorial.sensibilidad.consulta.estado = 'en_curso'; })],
  ['Ley 14.037: se confunde sanción con promulgación', 'v2-5c-ley14037', mut('ley-14037-1951', (e) => { e.editorial.fechas.promulgacion.fecha = '1951-07-20'; })],
  ['Ley 14.037: se pierde la implementación (asunción 1953)', 'v2-5c-ley14037', mut('ley-14037-1951', (e) => { e.editorial.hitos = (e.editorial.hitos || []).filter((h) => h.fecha !== '1953-06-04'); })],
  ['Ley 14.037: «la ley les dio el nombre»', 'v2-descartada', mut('ley-14037-1951', (e) => { e.editorial.explicacionAmpliada += ' La ley les dio el nombre de Presidente Perón y Eva Perón.'; })],
  ['Ley 14.037: sanción «el 21 de julio de 1951»', 'v2-descartada', mut('ley-14037-1951', (e) => { e.summary += ' Fue sancionada el 21 de julio de 1951.'; })],
  ['Ley 14.037: se borra que el artículo se retiró', 'v2-5c-ley14037', mut('ley-14037-1951', (e) => { e.editorial.explicacionAmpliada = e.editorial.explicacionAmpliada.replace(/retir[\wó]+/g, 'quitó'); })],
  ['Ley 23.775: se borra la incidencia del párrafo observado', 'v2-5c-ley23775', mut('ley-23775-1990', (e) => { e.editorial.incidencias = e.editorial.incidencias.filter((i) => i.id !== 'ley23775-veto'); })],
  ['Ley 23.775: promulgación sin «parcial»', 'v2-5c-ley23775', mut('ley-23775-1990', (e) => { delete e.editorial.fechas.promulgacion.hito; e.editorial.fechas.promulgacion.nota = 'Decreto 905/90.'; })],
  ['Ley 23.775: los límites del texto observado como disposición', 'v2-descartada', mut('ley-23775-1990', (e) => { e.editorial.explicacionAmpliada += ' La nueva provincia tendrá los siguientes límites: al Norte, el paralelo 52º 30\' Sur.'; })],
  ['Ley 23.775: promulgada «por el decreto 905/90» sin más', 'v2-descartada', mut('ley-23775-1990', (e) => { e.summary += ' Promulgada el 10 de mayo de 1990 por el decreto 905/90.'; })],
  ['Ordenanza: se pierde la Real Orden de 1783', 'v2-5c-ordenanza', mut('ordenanza-intendentes-1782', (e) => { e.editorial.hitos = (e.editorial.hitos || []).filter((h) => h.fecha !== '1783-08-05'); })],
  ['Ordenanza: «Real Cédula del 5 de agosto de 1783» sin aclarar', 'v2-descartada', mut('ordenanza-intendentes-1782', (e) => { e.summary += ' Según la Real Cédula del 5 de agosto de 1783 se cambió la lista.'; })],
  ['Pacto de Flores: se resuelve en el día 10', 'v2-5c-flores', mut('pacto-flores-1859', (e) => { e.actDate.day = 10; e.editorial.fechas.acto = { fecha: '1859-11-10', tipo: 'acto', estado: 'verificada_transcripcion', fuente: 'pacto-flores-1859-educar' }; })],
  ['Pacto de Flores: se pierde la alternativa del 11', 'v2-5c-flores', mut('pacto-flores-1859', (e) => { e.editorial.fechas.acto.alternativas = e.editorial.fechas.acto.alternativas.filter((a) => a.fecha !== '1859-11-11'); })],
  ['Pacto de Flores: discrepancia marcada como resuelta', 'v2-5c-flores', mut('pacto-flores-1859', (e) => { e.editorial.incidencias.find((i) => i.id === 'flores-fecha').estado = 'aparente_resuelta'; })],
  ['Salinas Grandes entre los acontecimientos', 'v2-retenido', { ...input, events: [...events, excluded.conditioned[0].registro] }],
  ['Salinas Grandes ausente de excluded.conditioned', 'v2-retenido', { ...input, excluded: { conditioned: [] } }],
  ['Período que lista el hecho retenido', 'v2-retenido', mutP('independencia', (p) => { p.eventIds.push('salinas-grandes-1841'); })],
  ['Texto mostrable que nombra a Calfucurá', 'v2-retenido', mutP('independencia', (p) => { p.narrativa.contexto.parrafos[0] += ' Calfucurá se asentó en Salinas Grandes.'; p.narrative.contexto = p.narrativa.contexto.parrafos.join('\n\n'); })],
  ['Revisión histórica «completada» sin registro', 'v2-estado-editorial', mut('ley-947-1878', (e) => { e.editorial.estadoEditorial.revisionHistoricaEspecializada = 'completada'; })],
  ['Revisión editorial «en curso» sin registro', 'v2-estado-editorial', mut('ley-947-1878', (e) => { e.editorial.estadoEditorial.revisionEditorialHumana = 'en_curso'; })],
  ['Derechos «autorizados» sin revisión jurídica', 'v2-estado-editorial', mut('ley-947-1878', (e) => { e.editorial.estadoEditorial.autorizacionDerechos = 'autorizada'; })],
  ['Publicación «publicado»', 'v2-estado-editorial', mut('ley-947-1878', (e) => { e.editorial.estadoEditorial.publicacion = 'publicado'; })],
  ['Corroboración documental incoherente con el grado', 'v2-estado-editorial', mut('ley-947-1878', (e) => { e.editorial.estadoEditorial.corroboracionDocumental = 'condicionada'; })],
  ['candidatoProvisional mal asignado', 'v2-estado-editorial', mut('pacto-pilar-1820', (e) => { e.editorial.candidatoProvisional = true; })],
  ['Acontecimiento «validado» por superar pruebas', 'v2-validated', mut('ley-947-1878', (e) => { e.validation.status = 'validated'; })],
  ['Período «validado»', 'v2-validated', mutP('virreinato', (p) => { p.validation = { status: 'validated' }; })],
  ['Coordenadas inventadas', 'v2-geometria', mut('ley-947-1878', (e) => { e.editorial.ubicacion.coordenadas = [-37, -63]; })],
  ['Coordenadas en un lugar nombrado', 'v2-ubicacion', mut('salinas-grandes-1841' in {} ? 'x' : 'alzamiento-diaguita-1630', (e) => { e.editorial.ubicacion.lugares[0].coordenadas = [-37, -63]; })],
  ['Polígono fabricado (GeoJSON)', 'v2-geometria', mut('alzamiento-diaguita-1630', (e) => { e.editorial.ubicacion.poligono = { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }; })],
  ['Relación con una geometría sin acreditar', 'v2-relacion', mut('ley-23775-1990', (e) => { e.cartographicRelation = { status: 'documented', layerId: 'x', featureIds: ['1'], sourceId: 'x', basis: 'x' }; })],
  ['Obra NC-ND usada como respaldo de un hecho', 'v2-nd-respaldo', mut('alzamiento-diaguita-1630', (e) => { e.editorial.fuentes.find((l) => l.sourceId === 'iglesias-moralejo-2022').rol = 'apoyo_academico'; })],
  ['Obra NC-ND: reproducción del texto', 'v2-usos', mutS('iglesias-moralejo-2022', (s) => { s.editorial.usos.reproduccionTextoProtegido = 'si'; })],
  ['Obra NC-ND: transformación de imágenes o mapas', 'v2-usos', mutS('iglesias-moralejo-2022', (s) => { s.editorial.usos.transformacionRedistribucionCartografia = 'si'; })],
  ['Obra NC-ND: sin revisión jurídica documentada', 'v2-licencia-nd', mutS('iglesias-moralejo-2022', (s) => { s.editorial.revisionJuridica = { necesaria: false, motivo: null }; })],
  ['Obra NC-ND: bloquea la referencia bibliográfica (se pone la licencia de la obra como licencia de uso)', 'v2-compat-3a', mutS('iglesias-moralejo-2022', (s) => { s.license.name = 'CC BY-NC-ND 4.0'; })],
  ['Fuente sin referencia bibliográfica', 'v2-usos', mutS('giudicelli-2018', (s) => { s.editorial.usos.referenciaBibliografica = 'no'; })],
  ['Obra sin licencia verificada reproducida', 'v2-usos', mutS('giudicelli-2018', (s) => { s.editorial.usos.reproduccionTextoProtegido = 'si'; })],
  ['Se pierde un enlace de 4C', 'v2-trazabilidad', mut('constitucion-1853', (e) => { e.editorial.fuentes = e.editorial.fuentes.slice(1); e.editorial.trazabilidad.fuentes4CConservadas = e.editorial.trazabilidad.fuentes4CConservadas; })],
  ['Enlace de 4C retirado sin motivo', 'v2-trazabilidad', mut('ley-23775-1990', (e) => { e.editorial.trazabilidad.fuentes4CRetiradas[0].motivo = ' '; })],
  ['Consecuencia sin fuente', 'v2-consecuencia', mut('ley-14037-1951', (e) => { e.editorial.consecuencias[0].fuentes = []; })],
  ['Enlace con más lectura que su fuente', 'v2-lectura', mut('alzamiento-diaguita-1630', (e) => { e.editorial.fuentes.find((l) => l.sourceId === 'iglesias-moralejo-2022').lectura = 'texto_completo'; })],
  ['Id de acontecimiento repetido', 'v2-id', { ...input, events: [...events, clone(events[0])] }],
  ['Abreviatura «art.» que cortaría una oración', 'v2-legacy', mutP('independencia', (p) => { p.narrativa.contexto.parrafos[0] += ' (Cuadrilátero, art. 1).'; p.narrative.contexto = p.narrativa.contexto.parrafos.join('\n\n'); })],
  ['«territorio vacío»', 'v2-vocabulario', mut('ley-947-1878', (e) => { e.editorial.explicacionAmpliada += ' Se ocupó un territorio vacío.'; })],
  ['«indios bárbaros» sin comillas', 'v2-vocabulario', mut('ley-947-1878', (e) => { e.editorial.queNoPermiteConcluir += ' Los indios bárbaros fueron sometidos.'; })],
  ['Corte censal que no aclara el control', 'v2-narrativa', mutP('corte-1895', (p) => { p.narrativa.queNoPermiteConcluir.parrafos = ['Es una tabulación estadística de divisiones censales.']; p.narrative.queNoPermiteConcluir = p.narrativa.queNoPermiteConcluir.parrafos.join('\n\n'); })],
  ['Contexto sin redactar que no declara texto pendiente', 'v2-narrativa', mutP('corte-1970', (p) => { p.estadoEditorial.textoPendiente = false; })],
];
let nneg = 0;
for (const [name, code, inp] of NEG) {
  const found = v2.validateEditorialV2(inp);
  const ok = found.some((i) => i.code === code);
  nneg += ok ? 1 : 0;
  check(ok, `D. se detecta: ${name} [${code}]` + (ok ? '' : ` → obtuvo: ${fmt(found).slice(0, 300) || 'nada'}`));
}
/* Positivo explícito: una referencia bibliográfica a una obra NC-ND NO se bloquea. */
const nd2 = v2.validateEditorialV2(input).filter((i) => /iglesias/.test(i.where) || /nd/.test(i.code));
check(nd2.length === 0 && events.find((e) => e.id === 'alzamiento-diaguita-1630').sourceIds.includes('iglesias-moralejo-2022'), 'D. positivo: la obra NC-ND figura como referencia bibliográfica de contexto y no genera incidencias');

/* ── E. ranura editorial de 5A ── */
const beats = periods.flatMap((p) => v2t.toEditorialBeats(p));
const esperadas = periods.reduce((n, p) => n + [p.narrativa.contexto, p.narrativa.queMuestraLaFuente, p.narrativa.queNoPermiteConcluir].filter((s) => s && s.parrafos.length).length, 0);
fs.writeFileSync(R(OUT + 'trazabilidad/beats.derived.json'), JSON.stringify(beats, null, 2) + '\n');
check(beats.length === esperadas && beats.every((b) => b.validation.status !== 'validated') && new Set(beats.map((b) => b.id)).size === beats.length, `E. toEditorialBeats genera ${beats.length} piezas para ${periods.length} períodos, únicas y ninguna validada`);
check(!beats.some((b) => /Calfucur|Salinas Grandes/.test(b.paragraphs.join(' '))), 'E. ninguna pieza mostrable nombra el hecho retenido (los párrafos retenidos quedan aparte)');
const steps = nar.buildNarrative({ ...data3a, events }, beats).flatMap((c) => c.steps);
check(steps.reduce((n, s) => n + s.editorial.length, 0) === beats.length, `E. buildNarrative (5A) coloca las ${beats.length} piezas en los pasos de sus períodos`);

console.log(`\n${nneg} de ${NEG.length} pruebas negativas detectadas.\n${failures === 0 ? 'TODO OK' : failures + ' FALLAS'}`);
process.exit(failures ? 1 : 0);

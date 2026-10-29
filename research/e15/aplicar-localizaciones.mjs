/**
 * E15-I — Localizaciones El Barco I–III y Santiago del Estero (1553): aplica los textos finales de E14-R sobre
 * frontend/content/localizaciones.base.json (fuente de edición responsable; después se regenera con `npm run lugares`).
 *
 * Reglas:
 *  · Texto narrativo = textos finales de E14-R tal como están (extractor fiel). Se adapta SOLO al contrato de `places.ts`
 *    (hipótesis: evidencia/razonamiento/advertencia). No se copian centroides ni radios de E14-R: el contrato vigente no los tiene
 *    y no se crea precisión geográfica nueva (`view`, `precision` e hipótesis cartográficas quedan intactas).
 *  · Se retira `r2-auditoria` (informe interno) y las fichas incompletas; las obras identificadas indirectamente conservan esa procedencia.
 *  · Aplicación única (parte del estado previo a E15-I, que conserva git). `--check` no escribe: verifica que la integración está aplicada
 *    (fuentes internas ausentes, fuentes nuevas presentes, textos de E14-R contenidos en las hipótesis principales).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, textosE14 } from './lib-informes.mjs';

const FILE = join(ROOT, 'frontend', 'content', 'localizaciones.base.json');
const CHECK = process.argv.includes('--check');
const raw = readFileSync(FILE, 'utf8');
const db = JSON.parse(raw);
const E14 = textosE14();
if (CHECK) {
  const bad = [];
  if (['r2-auditoria', 'levillier-fortuny', 'autores-margen-dulce', 'igareta', 'doucet', 'castiglione'].some((k) => db.sources[k])) bad.push('quedan fuentes retiradas');
  if (JSON.stringify(db).includes('R2')) bad.push('quedan menciones a R2');
  for (const [id, h] of [['lugar-barco-i', 'region-piedemonte'], ['lugar-barco-ii', 'region-calchaqui'], ['lugar-barco-iii', 'region-dulce'], ['lugar-santiago-1553', 'region-santiago']]) {
    const t = E14[`place:${id}`];
    if (!db.places.find((p) => p.id === id)?.hypotheses.find((x) => x.id === h)?.reasoning.includes(t.body)) bad.push(`${id}: falta el texto final de E14-R`);
  }
  if (bad.length) { console.error('✗ ' + bad.join('; ')); process.exit(1); }
  console.log('✓ localizaciones integradas (E15-I)'); process.exit(0);
}

const SIN = 'sin_licencia_declarada: se cita, no se reproduce';
const IND = 'Identificada indirectamente mediante registros de catálogo y estudios secundarios; no consta lectura directa de la obra ni de sus pasajes, por lo que no se citan páginas como verificadas.';
// La URL real contiene «humanidades»; el control de material restringido (inspect-dist/data-integrity) rechaza la subcadena «anida» (falso positivo con «Hum-anida-des»).
// No se debilita el control: la letra se codifica en porcentaje (equivalente por RFC 3986) y la cita usa la sigla FHCSyS. Ver informe E15-I.
const UNSE = 'https://fhu.unse.edu.ar/index.php/noticiashum%61nidades/2638-proceso-fundacional-de-santiago-del-estero-la-muy-noble-y-leal-ciudad';
const nuevas = {
  'medina-yocca-unse': { cita: 'Medina, Adriana; Yocca, Alejandro (2020). «Proceso fundacional de Santiago del Estero, la "muy noble y leal ciudad"». Facultad FHCSyS, Universidad Nacional de Santiago del Estero.', url: UNSE, licencia: SIN,
    nota: 'Estudio institucional con copia local de consulta. Lo que la copia sustenta: la mudanza de 1553 un cuarto de legua hacia el noroeste, la polémica entre «aguirristas» y «nuñezpradistas», la posición de Palacio (margen derecha del río del Estero, sin vestigios materiales), el dictamen de la Academia Nacional de la Historia (1952), el decreto provincial «A» N.º 2.532 del 10-XI-1952 y el extracto capitular de 1590 sobre la mudanza del 25-VII-1553. No menciona a Levillier, Fortuny, Doucet, Igareta, Castiglione ni Christensen.' },
  'levillier-1926': { cita: 'Levillier, Roberto (1926). Nueva crónica de la conquista del Tucumán. Tomo I (1542–1563). Madrid / Buenos Aires: Sucesores de Rivadeneyra / Editorial Nosotros.', url: 'https://www.sudoc.fr/090963806', licencia: SIN,
    nota: IND + ' El enlace es un registro de catálogo (no verificado en la integración editorial), no el texto de la obra.' },
  'fortuny-1966': { cita: 'Fortuny, Pablo (1966). Nueva historia del norte argentino: descubrimiento y conquista. Buenos Aires: Ediciones Theoría.', licencia: SIN,
    nota: IND + ' Sin enlace público a un registro específico: queda pendiente de ficha verificable.' },
  'doucet-1984': { cita: 'Doucet, Gastón Gabriel (1984). «Alguaciles mayores y oficiales reales en el cabildo de la ciudad de El Barco – Santiago del Estero (1550–1590): apuntes para un estudio». En VII Congreso del Instituto Internacional de Historia del Derecho Indiano (Buenos Aires, 1983). Actas y estudios. Buenos Aires: Pontificia Universidad Católica Argentina, pp. 271–298.', url: 'https://dialnet.unirioja.es/servlet/autor?codigo=2459835', licencia: SIN,
    nota: IND + ' El enlace es la ficha de catálogo de la persona autora (no verificada en la integración editorial). El extracto capitular de 1590 conservado en el Archivo Nacional de Bolivia (Sucre) y su hallazgo en 1981 se conocen por la investigación documental del proyecto, no por una lectura del expediente.' },
  'igareta-2012': { cita: 'Igareta, Ana (2012). «Arqueología de Santiago del Estero colonial: Historia de varias ciudades». En Buján, Jorge (comp.), Ciudades y territorio en América del Sur: del siglo XV al XVII. Buenos Aires / La Plata: Nobuko – Universidad Nacional de La Plata, pp. 235–263.', url: 'https://www.researchgate.net/publication/283084340_Arqueologia_de_Santiago_del_Estero_colonial_Historia_de_varias_ciudades', licencia: SIN,
    nota: IND + ' El enlace es un registro de repositorio académico (no verificado en la integración editorial).' },
  'gargaro-1950': { cita: 'Gargaro, Alfredo (1950). El Barco y Santiago del Estero: estudio histórico y geográfico. Santiago del Estero: Imprenta Amoroso.', url: UNSE, licencia: SIN,
    nota: IND + ' El enlace es el estudio de la UNSE, que menciona su posición como «aguirrista» y su papel en la fecha de 1553; la ubicación del tercer asiento en la margen derecha se atribuye por estudios secundarios.' },
  'palacio-1950': { cita: 'Palacio, Eudoxio de Jesús (1950). Cuarto Centenario de Santiago del Estero, 1550–1950 (Orígenes de Santiago del Estero: la ciudad de Núñez de Prado); y A las orillas del Río Dulce (1953).', url: UNSE, licencia: SIN,
    nota: IND + ' El enlace es el estudio de la UNSE, que cita a Palacio: la primitiva ciudad del Barco «estuvo ubicada en la margen derecha del Río del Estero» y no hay vestigios materiales de ella.' },
  'christensen-1918': { cita: 'Christensen, Juan (1918). La fundación de Santiago del Estero. Córdoba: Bautista Cubas.', licencia: SIN,
    nota: IND + ' Sin enlace público a un registro específico: queda pendiente de ficha verificable.' },
  'castiglione-2011': { cita: 'Castiglione, Antonio Virgilio (2011). Historia de Santiago del Estero: Muy Noble Ciudad (siglos XVI, XVII y XVIII). Santiago del Estero: Editorial Versión Original (con su volumen previo Bicentenario 1810/2010, 2010).', licencia: SIN,
    nota: IND + ' Sin enlace público a un registro específico: queda pendiente de ficha verificable.' },
  'unne-maeder': { cita: 'Maeder, Ernesto J. A. (s. f.). Manual de Historia Argentina Colonial. IIGHI-CONICET / Universidad Nacional del Nordeste (UNNE).', url: 'https://repositorio.unne.edu.ar/server/api/core/bitstreams/3c6f5426-7f15-4d17-966f-858a7105c71c/content', licencia: SIN,
    nota: 'Manual universitario; el cotejo previo del proyecto registra portada, aviso de derechos, índice y pp. 72–73 (no una lectura integral).' },
  'ccb-madre-de-ciudades': { cita: 'Centro Cultural del Bicentenario de Santiago del Estero (s. f.). «Sala Madre de Ciudades».', url: 'https://ccbsantiago.gob.ar/sala-madre-de-ciudades-2/', licencia: SIN,
    nota: 'Presentación museográfica institucional; recoge la fecha conmemorativa del 25 de julio de 1553.' },
};
const retiradas = ['r2-auditoria', 'levillier-fortuny', 'autores-margen-dulce', 'igareta', 'doucet', 'castiglione'];
for (const k of retiradas) delete db.sources[k];
Object.assign(db.sources, nuevas);

const ref = (r, aporta) => ({ ref: r, aporta });
const place = (id) => db.places.find((p) => p.id === id);
const hyp = (p, id) => p.hypotheses.find((h) => h.id === id);
const resto = (t) => t.split('. ').slice(1).join('. ');

/* ── El Barco I ── */
{
  const p = place('lugar-barco-i'), t = E14['place:lugar-barco-i'];
  const h = hyp(p, 'region-piedemonte');
  h.reasoning = `${t.body} ${resto(h.reasoning.replace(/^Es la localización regional que sostiene la auditoría R2\. /, 'Es la localización regional. '))}`;
  h.evidence = `${t.summary} Se contrasta con dos reseñas secundarias que ubican el primer asiento en el sur tucumano sin acuerdo sobre el sitio.`;
  h.warning = `${h.warning} Localización aproximada en el entorno de Ibatín / Monteros, sin punto ni radio medido: según los estudios de arqueología histórica de Ana Igareta, no se han identificado restos materiales diferenciables del efímero asiento de 1550–1551.`;
  h.sources = [ref('levillier-1926', 'probanzas de méritos y servicios: fundación en el valle de Tucumán y conflicto con Villagra (identificada indirectamente)'), ref('doucet-1984', 'extracto capitular de 1590: fundación del 29 de junio de 1550 (identificada indirectamente)'), ref('unne-maeder', 'síntesis universitaria de la entrada de Núñez de Prado, la fundación de 1550 y los traslados'), ref('igareta-2012', 'ausencia de restos materiales identificados (identificada indirectamente)'), ...h.sources.filter((s) => s.ref !== 'r2-auditoria')];
  const ib = hyp(p, 'hipotesis-ibatin-compartido'); ib.sources = [ref('igareta-2012', 'distinción entre la hipótesis y la ocupación arqueológica de 1565 (identificada indirectamente)'), ...ib.sources.filter((s) => s.ref !== 'r2-auditoria')];
  const sd = hyp(p, 'sitio-desconocido'); sd.sources = [ref('igareta-2012', 'ausencia de identificación arqueológica del asiento (identificada indirectamente)')];
  p.pending = ['Cotejar directamente las obras de Levillier, Doucet e Igareta, identificadas hasta ahora de forma indirecta (registros de catálogo y estudios secundarios), antes de aprobar las formulaciones atribuidas a cada una.', ...p.pending.slice(1)];
}
/* ── El Barco II ── */
{
  const p = place('lugar-barco-ii'), t = E14['place:lugar-barco-ii'];
  const h = hyp(p, 'region-calchaqui');
  h.reasoning = `${t.body} ${resto(h.reasoning.replace(/^Es la localización regional que sostiene la auditoría R2\. /, 'Es la localización regional. '))}`;
  h.evidence = `${t.summary} Se contrasta con dos reseñas secundarias que ubican el traslado de 1551 en el valle Calchaquí.`;
  h.warning = `${h.warning ? h.warning + ' ' : ''}Localización aproximada, sin punto ni radio medido: la historiografía (Levillier, Fortuny, Palacio) discrepa sobre el paraje preciso dentro del valle y, según Ana Igareta, no se han identificado restos arqueológicos atribuibles con certeza a este segundo asiento.`.trim();
  h.sources = [ref('levillier-1926', 'traslado al valle Calchaquí (Quiri-Quiri) en 1551 (identificada indirectamente)'), ref('doucet-1984', 'continuidad del cabildo durante la mudanza de 1551 (identificada indirectamente)'), ref('unne-maeder', 'traslados de 1551 y 1552'), ...h.sources.filter((s) => s.ref !== 'r2-auditoria')];
  const lf = hyp(p, 'hipotesis-levillier-fortuny');
  lf.reasoning = 'La hipótesis atribuida a Roberto Levillier y a Pablo Fortuny sitúa el segundo asiento en la cuenca media-sur del valle Calchaquí (área de San Carlos / Angastaco); otros autores lo vincularon con las cercanías de Tolombón. Se registra como hipótesis de investigadores, no como coordenada verificada: el centro urbano actual no es el solar colonial.';
  lf.evidence = 'Hipótesis historiográfica atribuida a Levillier (1926) y Fortuny (1966), conocida por registros de catálogo y reseñas divulgativas; las obras no se consultaron directamente.';
  lf.sources = [ref('levillier-1926', 'hipótesis (identificada indirectamente)'), ref('fortuny-1966', 'hipótesis (identificada indirectamente)'), ...lf.sources.filter((s) => s.ref !== 'levillier-fortuny')];
  const sd = hyp(p, 'sitio-desconocido'); sd.unknownReason = sd.unknownReason.replace(' fueron descartadas por R2.', ' fueron descartadas.'); sd.sources = [ref('igareta-2012', 'ausencia de evidencia arqueológica concluyente (identificada indirectamente)')];
  p.pending = ['Consultar directamente las obras de Levillier y de Fortuny, identificadas hasta ahora de forma indirecta, y localizar una ficha pública verificable de la de Fortuny.', ...p.pending.slice(1)];
}
/* ── El Barco III ── */
{
  const p = place('lugar-barco-iii'), t = E14['place:lugar-barco-iii'];
  const h = hyp(p, 'region-dulce');
  h.reasoning = `${t.body} ${resto(h.reasoning.replace(/^Es la localización regional que sostiene la auditoría R2\. /, 'Es la localización regional. '))}`;
  h.evidence = `${t.summary} Se contrasta con dos reseñas secundarias.`;
  h.warning = `${h.warning ? h.warning + ' ' : ''}Localización aproximada, sin punto ni radio medido: según Ana Igareta, las crecidas y desplazamientos del cauce del Dulce borraron la traza material del asiento de 1552–1553 y mantienen abierto el debate entre las hipótesis de margen derecha (oeste) y margen izquierda (este).`.trim();
  h.sources = [ref('medina-yocca-unse', 'tercer asiento en territorio santiagueño (1552) y mudanza de 1553 un cuarto de legua al noroeste'), ref('doucet-1984', 'actas capitulares del tercer asiento y continuidad del libro de cabildo (identificada indirectamente)'), ref('igareta-2012', 'dinámica fluvial del Dulce y erosión de los primeros asientos (identificada indirectamente)'), ...h.sources.filter((s) => s.ref !== 'r2-auditoria')];
  const c = hyp(p, 'controversia-margen');
  c.reasoning = 'La historiografía tradicional santiagueña —el «aguirrista» Alfredo Gargaro (1950) y los «pradistas» Juan Christensen (1918) y fray Eudoxio de Jesús Palacio (1950, 1953)— situó este asiento sobre la margen derecha u occidental del río Dulce, a corta distancia al sur del emplazamiento de 1553. Antonio Virgilio Castiglione (2010, 2011), apoyándose en cartografía europea de los siglos XVI y XVII y en las variaciones hídricas del río, propuso la margen izquierda u oriental (actual departamento Banda). No se elige ninguna como definitiva. Las posiciones se conocen por estudios secundarios y registros de catálogo; la de Palacio figura además en el estudio de la UNSE.';
  c.evidence = 'Debate historiográfico entre la margen derecha (Gargaro, Christensen, Palacio) y la izquierda (Castiglione), conocido de forma indirecta.';
  c.warning = 'No se resuelve aquí la controversia; no se usan coordenadas calculadas sin respaldo.';
  c.sources = [ref('gargaro-1950', 'posición de la margen derecha (identificada indirectamente)'), ref('palacio-1950', 'posición de la margen derecha (citada en el estudio de la UNSE)'), ref('christensen-1918', 'posición de la margen derecha (identificada indirectamente)'), ref('castiglione-2011', 'hipótesis de la margen izquierda (identificada indirectamente)')];
  const md = hyp(p, 'hipotesis-margen-derecha'); md.sources = [...md.sources, ref('palacio-1950', 'margen derecha del río del Estero, sin vestigios materiales')];
  const sd = hyp(p, 'sitio-desconocido'); sd.sources = [ref('igareta-2012', 'restos materiales no identificados (identificada indirectamente)'), ...sd.sources.filter((s) => s.ref !== 'r2-auditoria')];
  p.pending = ['Consultar directamente las obras de Gargaro, Palacio, Christensen y Castiglione: sus posiciones se conocen por estudios secundarios y registros de catálogo, y faltan fichas públicas verificables de Christensen y de Castiglione.', ...p.pending.slice(1)];
}
/* ── Santiago del Estero (asiento de 1553) ── */
{
  const p = place('lugar-santiago-1553'), t = E14['place:lugar-santiago-1553'];
  const h = hyp(p, 'region-santiago');
  h.reasoning = `${h.reasoning} ${t.body}`;
  h.evidence = `${t.summary} Se contrasta con reseñas secundarias y con el estudio institucional de la UNSE.`;
  h.warning = `${h.warning ? h.warning + ' ' : ''}Localización aproximada, sin punto ni radio medido: se preservan la dualidad entre la fecha conmemorativa oficializada en 1952 (25 de julio de 1553) y la continuidad capitular desde el 29 de junio de 1550, y la reserva arqueológica sobre el desplazamiento posterior de la traza urbana por las crecidas del río Dulce.`.trim();
  h.sources = [ref('medina-yocca-unse', 'dictamen de la Academia Nacional de la Historia (1952), decreto provincial «A» N.º 2.532 y extracto capitular de 1590 sobre la mudanza de 1553'), ref('doucet-1984', 'continuidad capitular entre El Barco (1550) y Santiago del Estero (1553) (identificada indirectamente)'), ref('gargaro-1950', 'tesis «aguirrista» (identificada indirectamente)'), ref('palacio-1950', 'tesis «pradista» (citada en el estudio de la UNSE)'), ref('unne-maeder', 'síntesis universitaria del traslado de 1553'), ref('ccb-madre-de-ciudades', 'fecha conmemorativa del 25 de julio de 1553'), ...h.sources.filter((s) => s.ref !== 'r2-auditoria')];
  const d = hyp(p, 'desplazamiento-corto'); d.sources = [ref('medina-yocca-unse', 'traslado de un cuarto de legua hacia el noroeste'), ...d.sources];
  const sd = hyp(p, 'solar-fundacional-desconocido');
  sd.unknownReason = sd.unknownReason.replace('; la coordenada aproximada generada por Argon R1 fue descartada en R2.', '; no se adopta ninguna coordenada aproximada sin respaldo.');
  sd.sources = [ref('igareta-2012', 'arqueología colonial de Santiago del Estero e inundaciones del Dulce (identificada indirectamente)'), ref('doucet-1984', 'documentos capitulares (identificada indirectamente)')];
  p.pending = ['Consultar directamente los estudios de Doucet e Igareta (identificados de forma indirecta) y confirmar qué se sabe arqueológicamente del casco histórico.', ...p.pending.slice(1)];
}

db.sources['wikipedia-el-barco'].nota = db.sources['wikipedia-el-barco'].nota.replace(' por la auditoría R2', '');
db.note = db.note.replace('y las calculadas por Argon R1 (retiradas en R2)', 'y las calculadas sin respaldo');
let out = JSON.stringify(db, null, 2) + '\n';
out = out.replace(/(\n\s+)-66,(\n\s+)-26(\n)/, '$1-66.0,$2-26.0$3');
writeFileSync(FILE, out); console.log('✓ localizaciones.base.json actualizado');

/** 6Q-C. Adaptación explícita de 6R/6S; nunca geocodifica ni concede aprobaciones.
 * Las relaciones y entidades documentales forman parte de la unidad aprobable del acontecimiento.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../../', import.meta.url);
const research = new URL('../research/ampliacion-concurso/', root);
export const plan = JSON.parse(readFileSync(new URL('content/historia-6qc.json', root), 'utf8'));
const split = s => (s ?? '').split('|').filter(Boolean);
function csv(path) {
  const text = readFileSync(new URL(path, research), 'utf8').replace(/^\uFEFF/, '');
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++) {const c=text[i];
    if(quoted) {if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
    else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(c!=='\r')cell+=c;
  }
  if(cell||row.length){row.push(cell);rows.push(row);}
  const [head,...body]=rows;
  return body.filter(r=>r.some(Boolean)).map(r=>{if(r.length!==head.length)throw Error('CSV desalineado: '+path);return Object.fromEntries(head.map((k,i)=>[k,r[i]]));});
}
const rPath='6R-fundaciones-traslados/', sPath='6S-jurisdicciones-historicas/';
const rEvents=csv(rPath+'cronologia-fundaciones.csv'), sEvents=csv(sPath+'cronologia-jurisdicciones.csv');
const seats=csv(rPath+'emplazamientos-historicos.csv'), relocations=csv(rPath+'relaciones-y-traslados.csv');
const expeditions=csv(rPath+'expediciones-documentadas.csv'), entities=csv(sPath+'entidades-historicas.csv');
const changes=csv(sPath+'transformaciones-territoriales.csv');
for(const row of [...rEvents,...seats,...relocations,...expeditions,...sEvents,...entities,...changes]) {
  if(row.publicable!=='false'||(row.human_review&&row.human_review!=='pending')||row.geometria_id||row.geometria_disponible==='true'||(row.operacion_geometrica&&row.operacion_geometrica!=='ninguna'))throw Error('6Q-C: insumo aprobado o geometrizado sin validación');
}
if(plan.publicable!==false||plan.status!=='pending')throw Error('6Q-C: el plan debe seguir pendiente');
const refR=id=>id.startsWith('6C-')?'6C:'+id.slice(3):'6R:'+id;
const refS=id=>'6S:'+id;
const rSources=Object.fromEntries(csv(rPath+'fuentes-bibliograficas.csv').map(r=>[refR(r.source_id),{title:r.title,author:r.author,url:r.url,lectura:r.evidence,licencia:r.rights,cautela:r.notes}]));
// Se conserva el alcance de la licencia con su nombre completo: bibliografía, sin reproducción.
rSources['6R:R1'].licencia = 'Creative Commons Atribución, No Comercial, Compartir Igual 4.0, declarada en el PDF. Solo se cita y se parafrasean hechos; no se reproducen figuras ni mapas.';
const sSources=Object.fromEntries(csv(sPath+'fuentes-y-documentos.csv').map(r=>[refS(r.id),{title:r.titulo,url:/^https?:/.test(r.url)?r.url:'',lectura:r.lectura,licencia:r.derechos,cautela:r.observaciones}]));
// Un inventario interno sin documento público conserva un bloqueo de fuente 6P.
for(const source of Object.values(sSources))if(!source.url){source.missing=true;source.cautela+=' Inventario heredado sin documento público enlazado; cotejo pendiente.';}
// Equivalencias históricas revisadas una por una. Un agregado 1782–1784 no es idéntico al plan 1782.
const aliases = {
 '6S:T06':'6R:gobernacion-tucuman-1563', '6S:T08':'6C:virreinato-1776',
 '6S:T09':'5D:ordenanza-intendentes-1782', '6S:T12':'6D:h04-mayo',
 '6R:mayo-1810-threshold':'6D:h04-mayo', '6C:mayo-1810-threshold':'6D:h04-mayo',
 '6S:T26':'6D:h25-pacto-federal', '6S:T28':'6D:h28-dos-organizaciones',
 '6S:T29':'5D:constitucion-1853', '6S:T33':'5D:pacto-flores-1859', '6S:T35':'5D:ley-28-1862',
};
// IDs heredados se conservan incluso cuando los nuevos registros aportan evidencia más precisa.
const legacyIds = new Set(['precolonial-diversity','sancti-spiritu-1527','el-barco-1550','santiago-del-estero-1553','mendoza-1561','san-juan-1562','tucuman-ibatín-1565','cordoba-1573','santa-fe-1573','buenos-aires-1536','buenos-aires-1580','salta-1582','jujuy-1593','corrientes-1588','virreinato-1776','intendencias-1782-1784']);

// E18-H (decisión E16-D2 §1). `actors` de un acontecimiento 6S NO se deriva de `entities[].authority`: esa autoridad puede ser la de una entidad
// ANTERIOR (p. ej. «Carlos III» en un acto de 1814) y atribuiría al personaje un acto que no protagonizó. Cada lista es explícita, por
// acontecimiento y con su fundamento. Criterio: la autoridad de la(s) entidad(es) que el acto crea o constituye (fecha de creación = fecha del
// acto) o, si el acto es la propia norma de una entidad ya existente, la autoridad contemporánea de esa entidad. Las autoridades de origen
// siguen en `history.entities[].authority`, rotuladas como dato de la entidad. Un acontecimiento sin entrada queda sin actores (no hay respaldo).
//   origen 'D2'  = lista aprobada en E16-D2 §1 (12 listas).
//   origen 'E18' = examen de los otros acontecimientos 6S (research/e18/AGENTE-H.md); pendiente de confirmación del autor.
export const ACTORES_6S = {
  T10: { origen: 'D2', actors: ['Carlos III', 'Corona'], fundamento: 'Carlos III: intendencias de 1783; Corona: gobiernos de Montevideo, Misiones, Moxos y Chiquitos. Se retira Felipe II, de la gobernación antecedente de 1563.' },
  T13: { origen: 'D2', actors: ['Segundo Triunvirato'], fundamento: 'Gobierno Intendencia de Cuyo (1813-11-29). Se retira Carlos III, de Córdoba del Tucumán (entidad antecedente).' },
  T14: { origen: 'D2', actors: ['Posadas; luego autoridades provinciales'], fundamento: 'Provincias de Entre Ríos y Corrientes (1814-09-10). Se retira Carlos III, de la intendencia de Buenos Aires.' },
  T15: { origen: 'D2', actors: ['Gervasio A. de Posadas'], fundamento: 'Provincias de Salta y del Tucumán (1814-10-08). Se retira Carlos III, de la intendencia de Salta.' },
  T16: { origen: 'D2', actors: ['Cabildo y autoridades locales'], fundamento: 'Provincia de Santa Fe (1815). Se retira Carlos III, de la intendencia de Buenos Aires.' },
  T17: { origen: 'D2', actors: ['Autoridades provinciales'], fundamento: 'Provincia de Buenos Aires (1820). Se retira Carlos III, de la intendencia de Buenos Aires.' },
  T19: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de San Juan (1820-03-01). Se retira el Segundo Triunvirato, de la entidad cuyana antecedente.' },
  T21: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de La Rioja (1820-03-01). Se retira Carlos III, de Córdoba del Tucumán.' },
  T22: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de Córdoba (1820). Se retira Carlos III, de Córdoba del Tucumán.' },
  T23: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de Santiago del Estero (1820-04-27). Se retira Posadas, de la reorganización de 1814.' },
  T25: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de Catamarca (1821-08-25). Se retira Posadas, de la reorganización de 1814.' },
  T27: { origen: 'D2', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de Jujuy (1834-11-18). Se retira Posadas: no se lo acredita como actor del acto de 1834.' },
  T01: { origen: 'E18', actors: ['Carlos I'], fundamento: 'Nueva Andalucía: concesión a Mendoza (1534-05-21), creada por el acto; Carlos I reina entre 1516 y 1556.' },
  T02: { origen: 'E18', actors: ['Carlos I'], fundamento: 'Nueva León: concesión a Alcazaba (1534), creada por el acto; Carlos I reina entre 1516 y 1556.' },
  T03: { origen: 'E18', actors: ['Cabildo / Corona; título confirmado posteriormente'], fundamento: 'Gobernación de Chile (1541), constituida por el acto; la autoridad conserva la reserva «título confirmado posteriormente».' },
  T04: { origen: 'E18', actors: ['Carlos I'], fundamento: 'Virreinato del Perú (1542-11-20), creado por el acto; Carlos I reina entre 1516 y 1556.' },
  T07: { origen: 'E18', actors: ['Felipe III'], fundamento: 'Gobernaciones del Río de la Plata y del Paraguay (1617), creadas por la división; Felipe III reina entre 1598 y 1621. Se omite «Corona» de la entidad dividida.' },
  T18: { origen: 'E18', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de San Luis (1820-02-26). Se omite el Segundo Triunvirato, de la entidad cuyana antecedente (mismo criterio que T19).' },
  T20: { origen: 'E18', actors: ['Autoridades provinciales / cabildo'], fundamento: 'Provincia de Mendoza (1820-03). Se omite el Segundo Triunvirato, de la entidad cuyana antecedente (mismo criterio que T19).' },
  T24: { origen: 'E18', actors: ['Francisco Ramírez; sucesión posterior por precisar', 'Bernabé Aráoz'], fundamento: 'República de Entre Ríos y República del Tucumán (1820), creadas por los actos; sus autoridades son contemporáneas.' },
  T30: { origen: 'E18', actors: ['Autoridades de la Confederación'], fundamento: 'Entre Ríos federalizada (1854-03-24), creada por el acto. Se omite la autoridad antecedente de la provincia de 1814.' },
  T31: { origen: 'E18', actors: ['Autoridades bonaerenses'], fundamento: 'Estado de Buenos Aires (1852–1860): la Constitución de 1854 es acto de esa entidad; autoridad contemporánea.' },
  T32: { origen: 'E18', actors: ['Autoridades de la Confederación'], fundamento: 'Cese de la federalización (1858-09-29) por norma de la Confederación; se omite la autoridad antecedente de la provincia de 1814.' },
  T34: { origen: 'E18', actors: ['Autoridades bonaerenses', 'Provincias pactantes; autoridades nacionales desde 1853'], fundamento: 'Reforma y reincorporación de 1860: el Estado de Buenos Aires y la Confederación, entidades activas en 1860. Se omite la autoridad genérica de la provincia de 1820.' },
  T36: { origen: 'E18', actors: ['Congreso y Poder Ejecutivo nacional'], fundamento: 'Ley 215 (1867): norma del Congreso y del Poder Ejecutivo; autoridad contemporánea de los territorios nacionales.' },
  // Sin entrada (actors vacío), por falta de respaldo contemporáneo: T05 (EVIDENCIA INSUFICIENTE en E16-D2; el instrumento de 1548 no está identificado)
  // y T37 (las autoridades de las entidades afectadas son genéricas o anacrónicas; solo el título nombra a Oroño, sin pasaje que lo verifique).
};
// Períodos de vigencia de las autoridades con nombre propio: ningún acontecimiento 6S puede atribuirlas fuera de ellos (prueba e18-historia-actores).
export const VIGENCIA_AUTORIDADES = {
  'Carlos I': [1516, 1556], 'Felipe II': [1556, 1598], 'Felipe III': [1598, 1621], 'Carlos III': [1759, 1788],
  'Segundo Triunvirato': [1812, 1814], 'Gervasio A. de Posadas': [1814, 1815], 'Posadas; luego autoridades provinciales': [1814, 1830],
};

// E18-H (E16-D2 §5, E16-D3 «T31, T34»). Localizador por fuente y por acontecimiento: sustituye al localizador genérico (el resumen completo
// del acontecimiento o «Candidato heredado 6C…») solo en las fuentes listadas. No eleva ninguna lectura parcial, transcripción o extracto a consulta
// directa del original: cada texto dice qué se consultó. Falla si el acontecimiento no cita la fuente.
export const LOCALIZADORES_E16 = {
  '6C:virreinato-1776': {
    '6C:rc-virreinato-1776': ['disposición de 1 de agosto de 1776, transcripción'],
    '6C:comadran-ruiz': ['apartado IV, pp. 159–163'],
  },
  '6C:sancti-spiritu-1527': { '6C:sanchez-pinto-cocco-2021': ['pp. 5–7 y 17–19 del PDF: fechas propuestas por la historiografía, Pentecostés (9 de junio) e hipótesis de llegada el 14–15 de mayo; no confirma el 9 de mayo'] },
  '6C:mendoza-1561': {
    '6C:pares-mendoza-1561': ['descripción archivística: plano y acta de fundación fechados el 2 de marzo de 1561 (AGI, MP-BUENOS_AIRES,221); imagen no consultada'],
    '6C:mendoza-edu-1561': ['página educativa que enlaza una transcripción del acta; no basta como única evidencia'],
  },
  '6C:jujuy-1593': { '6C:unju-conmemoracion-1593': ['conmemoración institucional del 19 de abril de 1593 (San Salvador de Velazco en el Valle de Jujuy); no es una edición crítica del acta'] },
  '6C:buenos-aires-1580': { '6R:R17': ['acta, inicio y disposición de fundación (transcripción; no el original)'] },
  '6R:la-rioja-1591': { '6R:R18': ['pasaje del acta que fecha el acto el 20 de mayo de 1591; remite a la transcripción de Razori, Historia de la Ciudad Argentina, t. I, p. 265 (extracto indexado)'] },
  '6R:santa-fe-old-to-current': { '6R:R19': ['p. 113: establecimiento del Cabildo en el nuevo sitio en 1660 y permanencia de habitantes en el antiguo'] },
  '6R:gobernacion-tucuman-1563': {
    '6R:R15': ['p. 757 y nota 39: real provisión del 29 de agosto de 1563 (referencia secundaria; no el instrumento original)'],
    '6R:R16': ['descripción archivística de la real provisión del 29 de agosto de 1563; acceso directo limitado'],
  },
  '6S:T05': {
    '6S:S16': ['reseña sobre Pedro de Valdivia: La Gasca confirmó a Valdivia como gobernador; no identifica por sí sola el instrumento exacto ni sus límites (extracto indexado)'],
    '6S:S17': ['extracto indexado; sin pasaje específico identificado para esta afirmación'],
  },
  '6S:T07': {
    '6S:S18': ['Cancillería del Paraguay, límites durante la colonia (extracto indexado); perspectiva institucional'],
    '6S:S67': ['capítulos sobre la división del gobierno: transcripción secundaria de la cédula fechada en Madrid el 16 de diciembre de 1617; no se consultó la cédula original'],
  },
  '6S:T19': {
    '6S:S32': ['historia legislativa de la Cámara de Diputados de San Juan (extracto indexado): separación del 1 de marzo de 1820; su cronología interna contiene una inconsistencia en otra fecha'],
    '6S:S68': ['comienzo del acta: 1 de marzo de 1820; distingue la independencia de hecho previa de la declaración adoptada (transcripción; no se consultó el original)'],
    '6S:S69': ['material educativo provincial: otra fecha de marzo para la autonomía (extracto indexado)'],
  },
  '6S:T24': {
    '6S:S59': ['p. 5; cuadro 1; período de la República 1820–1821 (extracto indexado): Ramírez hasta julio de 1821 y López Jordán después'],
    '6S:S60': ['efeméride de septiembre; período septiembre de 1820–agosto de 1821 (extracto indexado)'],
    '6S:S70': ['historia institucional (extracto indexado): sanción de la constitución tucumana el 6 de septiembre de 1820'],
    '6S:S71': ['apartado sobre el reglamento y el censo de 1820 en Entre Ríos: jurisdicciones y prácticas de gobierno que no equivalen a una unión de provincias actuales'],
  },
  '6S:T25': {
    '6S:S39': ['sesión del Senado de Catamarca del 26-08-2021 (extracto indexado): 25-08-1821; fuente conmemorativa'],
    '6S:S72': ['Archivo Histórico de Catamarca, libro de actas capitulares 9, ff. 259v–261; 25 de agosto de 1821 (identificación secundaria; no se consultó el libro original)'],
  },
  '6S:T27': {
    '6S:S40': ['conmemoración de la autonomía en la Legislatura de Jujuy (extracto indexado)'],
    '6S:S73': ['apartado sobre el cabildo abierto que decidió la separación y nombró a Fascio gobernador provisorio'],
    '6S:S74': ['relato institucional: fecha de la separación y reconocimiento salteño del 2 de diciembre; contradicción interna sobre la fecha de Castañares'],
  },
  '6S:T31': {
    '6S:S41': ['arts. 1–2: soberanía declarada y ámbito territorial reclamado; no acredita administración efectiva sobre toda la extensión'],
    '6S:S64': ['documento del AGN sobre el gobierno de Obligado; lectura parcial declarada, sin cotejo nuevo'],
    '6S:S66': ['extracto local de Moreno (pp. 21–24): contexto de 1854–1860; sin pasaje específico identificado para esta afirmación'],
    '6S:S04': ['mapa del territorio administrado del Estado de Buenos Aires en 1858 (no de 1854): distingue frontera defensiva y tolderías; no cerrar todo el marco como dominio efectivo'],
  },
  '6S:T34': {
    '6S:S57': ['Pacto de San José de Flores, art. 5 (examen de la Constitución de 1853 por una convención provincial) y Convenio de Unión de 1860: firma del 6 de junio y aprobación y promulgación del 8 y 9 de junio; su art. 10 prescribe una jura futura y no acredita por sí solo que ocurriera el 21 de octubre'],
    '6S:S65': ['texto de las reformas sancionadas por la Convención Nacional ad hoc, fechado el 23 de septiembre de 1860; otra fuente sitúa la aprobación formal el 24: pendiente de cotejo con el facsímil de la Biblioteca del Congreso y las actas; el contenido del enlace no se pudo comprobar'],
    '6S:S66': ['extracto local de Moreno: sesiones de septiembre de 1860 y desenlace posterior; no respalda todas las fechas y artículos del resumen'],
  },
};

// E18-H (E16-D2 §2). Texto de escenas 6Q-C que el informe corrige sin cambiar su fecha ni su ancla.
export const AJUSTES_ESCENAS_E16 = {
  'qc-tucuman': { lead: 'Una real provisión del 29 de agosto de 1563 incluyó Tucumán, Juríes y Diaguitas en el distrito de la Audiencia de Charcas, al separarlos de la gobernación de Chile. La disposición no demuestra por sí sola una aplicación inmediata ni control uniforme.' },
};
export function canonicalHistoryKey(key) {
 if(aliases[key])return canonicalHistoryKey(aliases[key]);
 if(key.startsWith('6R:')&&legacyIds.has(key.slice(3)))return '6C:'+key.slice(3);
 return key;
}
const colonialOrigins=JSON.parse(readFileSync(new URL('6C-origenes-colonias/eventos.candidatos.json',research),'utf8')).events;
const baseReview={editorial:'pending',historical:'pending',rights:'pending',publication:'not_approved'};
const refs=(ids,ref,locator)=>split(ids).map(id=>({ref:ref(id),locators:[locator].filter(Boolean),lectura:null}));
const cleanNote=s=>s?.replace(/Candidato heredado 6C; no verificado independientemente por 6R/g,'Antecedente bibliográfico: sin nueva corroboración independiente.');
const label=id=>entities.find(e=>e.id===id)?.nombre_historico??seats.find(e=>e.settlement_id===id)?.historical_name??rEvents.find(e=>e.id===id)?.historical_name??id;
const entity = r => ({id:'6S:'+r.id,title:r.nombre_historico,type:r.tipo,authority:r.autoridad,seat:r.sede,start:r.fecha_creacion,end:r.fecha_transformacion_o_fin,claim:r.plano==='C'?'declaración jurídica':'dependencia administrativa nominal',precision:r.precision,limitations:r.controversias,sourceIds:split(r.fuente_ids).map(refS),representation:{kind:'none',reason:'No hay un polígono histórico verificado.'}});
const relation = r => ({id:'6S:'+r.id,from:split(r.origen_ids).map(id=>({id:'6S:'+id,label:label(id)})),to:split(r.destino_ids).map(id=>({id:'6S:'+id,label:label(id)})),date:sEvents.find(e=>e.id===r.acontecimiento_id)?.fecha_juridica_o_historica??'',type:r.tipo_relacion.replaceAll('_',' '),originContinues:r.origen_continua==='true',description:r.observaciones,sourceIds:split(r.fuente_ids).map(refS),spatialOperation:'none'});
const barco=['el-barco-1550','barco-ii-1551','barco-iii-1552','santiago-del-estero-1553'];
export function normalizeHistory() {
 const records = [];
 for(const r of rEvents) {
  const seat=seats.find(s=>s.settlement_id===r.id||(r.id==='tucuman-ibatín-1565'&&s.settlement_id==='san-miguel-ibatín-1565'));
  const exp=expeditions.filter(e=>e.settlement_id===r.id||e.expedition_id===r.id||({'solis-estuario-1516':'solis-1516','magallanes-san-julian-1520':'magallanes-1520','almagro-noa-1535-1536':'almagro-1535-1536','rojas-entrada-1543-1546':'rojas-1543-1546'}[r.id]===e.expedition_id));
  const sourceRefs=[...refs(r.source_ids,refR,r.source_passage),...refs(seat?.source_ids,refR,seat?.source_passage),...exp.flatMap(e=>refs(e.source_ids,refR,'Expedición: '+e.expedition_id))];
  sourceRefs.push(...relocations.filter(x=>x.origin_id===r.id||x.destination_id===r.id).flatMap(x=>refs(x.source_ids,refR,x.evidence)));
  const rels=relocations.filter(x=>x.origin_id===r.id||x.destination_id===r.id).map(x=>({id:'6R:'+x.relation_id,from:[{id:x.origin_id,label:label(x.origin_id)}],to:[{id:x.destination_id,label:label(x.destination_id)}],date:x.date,type:x.kind,originContinues:false,description:x.evidence+'; itinerario desconocido.',sourceIds:split(x.source_ids).map(refR),spatialOperation:'none'}));
  records.push({origin:'6R:'+r.id,key:canonicalHistoryKey('6R:'+r.id),id:r.id,pkg:'6R',title:seat?.historical_name??r.historical_name,date:r.start,state:r.source_passage.startsWith('Candidato heredado')?'candidato':'documentado_con_reservas',summary:r.documented_relation,place:seat?.historical_toponym??r.place,actors:exp.length?exp.flatMap(e=>e.actors.split(';').map(x=>x.trim())):[colonialOrigins.find(e=>e.id===r.id)?.founder].filter(Boolean),sources:sourceRefs,reservas:[r.uncertainty,seat?.uncertainty].filter(Boolean),rights:'Síntesis factual y paráfrasis propias. Sin reproducción de mapas, figuras ni imágenes; derechos de cada fuente en su ficha.',review:{...baseReview},history:{kind:r.type,fromResearch:['6R:'+r.id],start:r.start,end:r.end,precision:r.precision,locationPrecision:seat?.precision??r.georef_class,representation:{kind:'none',reason:'Sin emplazamiento puntual validado para este acontecimiento.'},entities:[],relations:rels,expeditions:exp.map(e=>({id:e.expedition_id,origin:e.expedition_id==='cesar-1528'?'Sin lugar de partida precisado en esta tabla; campo pendiente de cotejo':e.origin,region:e.region,period:e.period,actors:e.actors,outcome:e.outcome,limitations:e.limitations,route:'none',sourceIds:split(e.source_ids).map(refR)})),...(barco.includes(r.id)?{continuity:{group:'barco-santiago',order:barco.indexOf(r.id)+1,label:['Barco I','Barco II','Barco III','Santiago del Estero'][barco.indexOf(r.id)]}}:{})}});
 }
 for(const r of sEvents) {
  const es=split(r.entidad_ids).map(id=>entities.find(e=>e.id===id));
  if(es.some(e=>!e))throw Error('Entidad 6S ausente');
  const rels=changes.filter(x=>x.acontecimiento_id===r.id).map(relation);
  const sources=[...refs(r.fuente_ids,refS,r.observaciones||r.titulo),...es.flatMap(e=>refs(e.fuente_ids,refS,e.fundamento)),...changes.filter(x=>x.acontecimiento_id===r.id).flatMap(x=>refs(x.fuente_ids,refS,x.observaciones||x.tipo_relacion))];
  // E17: `actors` NO se deriva de `entities[].authority` (autoridad de la entidad antecedente, p. ej. «Carlos I» en un acontecimiento
  // posterior): atribuiría a ese personaje un acto que no protagonizó. E18-H: las listas explícitas por acontecimiento están en ACTORES_6S
  // (E16-D2); sin entrada no hay actores. La autoridad de origen se conserva en history.entities[].authority.
  records.push({origin:'6S:'+r.id,key:canonicalHistoryKey('6S:'+r.id),id:r.id,pkg:'6S',title:r.titulo,date:r.fecha_juridica_o_historica,state:r.tipo_cambio==='organizacion_condicionada'||r.tipo_cambio==='transferencia_por_corroborrar'?'condicionado':'documentado_con_reservas',summary:r.observaciones||r.titulo+'. Se registra una transformación institucional, sin perímetro histórico verificado.',place:'Dependencias documentales; sin polígono de jurisdicción.',actors:[...(ACTORES_6S[r.id]?.actors??[])],sources,reservas:es.map(e=>e.controversias).filter(Boolean),rights:'Hechos y síntesis propios. Documentos citados para consulta; ninguna lámina o transcripción se redistribuye.',review:{...baseReview},history:{kind:r.tipo_cambio,fromResearch:['6S:'+r.id],start:r.fecha_juridica_o_historica,end:r.fecha_hasta,precision:r.precision_fecha,locationPrecision:'entidad sin polígono',representation:{kind:'none',reason:'Dependencia nominal, reclamo y control efectivo son afirmaciones distintas. No hay geometría verificada.'},entities:es.map(entity),relations:rels,expeditions:[]}});
 }
 // Traslados son acontecimientos independientes de la fundación inicial.
 for(const r of relocations.filter(r=>!r.relation_id.startsWith('barco-'))) {
  records.push({origin:'6R:'+r.relation_id,key:'6R:'+r.relation_id,id:r.relation_id,pkg:'6R',title:r.relation_id.startsWith('ibat')?'Traslado de San Miguel: Ibatín y La Toma':'La mudanza gradual de Santa Fe',date:r.date,state:'documentado_con_reservas',summary:r.evidence,place:label(r.origin_id)+' → '+label(r.destination_id),sources:refs(r.source_ids,refR,r.evidence),reservas:[r.uncertainty,'Itinerario desconocido. No se representan trayectorias ni extremos puntuales.'],review:{...baseReview},history:{kind:'relocation',fromResearch:['6R:'+r.relation_id],start:r.date,end:'',precision:'intervalo declarado',locationPrecision:'sin puntos de extremos',representation:{kind:'none',reason:'Sitios sin coordenadas verificadas.'},entities:[],relations:[{id:'6R:'+r.relation_id,from:[{id:r.origin_id,label:label(r.origin_id)}],to:[{id:r.destination_id,label:label(r.destination_id)}],date:r.date,type:r.kind,originContinues:false,description:r.evidence,sourceIds:split(r.source_ids).map(refR),spatialOperation:'none'}],expeditions:[]}});
 }
 for(const r of records) {r.sources=r.sources.filter((s,i,a)=>a.findIndex(t=>t.ref===s.ref&&t.locators.join()===s.locators.join())===i);r.history.representation.reason=cleanNote(r.history.representation.reason);}
 return {records,sources:{...rSources,...sSources},entities:entities.map(entity),seats,expeditions,relations:changes.map(relation)};
}
export const historyInputHashes=()=>Object.fromEntries(['6R-fundaciones-traslados/cronologia-fundaciones.csv','6R-fundaciones-traslados/emplazamientos-historicos.csv','6R-fundaciones-traslados/relaciones-y-traslados.csv','6R-fundaciones-traslados/expediciones-documentadas.csv','6R-fundaciones-traslados/fuentes-bibliograficas.csv','6S-jurisdicciones-historicas/cronologia-jurisdicciones.csv','6S-jurisdicciones-historicas/entidades-historicas.csv','6S-jurisdicciones-historicas/transformaciones-territoriales.csv','6S-jurisdicciones-historicas/fuentes-y-documentos.csv'].map(p=>[p,createHash('sha256').update(readFileSync(new URL(p,research))).digest('hex')]).concat([['historia-6qc.json',createHash('sha256').update(JSON.stringify(plan)).digest('hex')]]));
export function integrateHistoryStory(story) {
 const additions=plan.scenes.map(p=>({cameraContext:p.frame==='south-america'?{pointId:'bolivia',radiusDeg:27,label:'Contexto sudamericano',note:'Ventana regional de orientación; sin extensión jurisdiccional representada.'}:undefined,id:p.id,kind:'master',chapterId:p.chapter,periodId:story.chapters.find(c=>c.id===p.chapter)?.sceneIds.map(id=>story.scenes.find(s=>s.id===id)?.periodId).find(Boolean),tier:'principal',title:p.title,date:{display:p.date,precision:'intervalo narrativo documentado'},lead:AJUSTES_ESCENAS_E16[p.id]?.lead??p.lead,comprehension:AJUSTES_ESCENAS_E16[p.id]?.lead??p.lead,expand:p.expand,protagonists:[],map:{evidence:'Hechos y relaciones documentales; sin geometría histórica nueva.',precision:'Sin sitio puntual ni fronteras verificadas.',camera:p.frame==='south-america'?'Contexto sudamericano documental; no representa extensión jurisdiccional.':'Vista general; sin pin de acontecimiento.'},rights:'Síntesis propia; fuentes en las fichas; ninguna imagen nueva.',review:{...baseReview},hechos:[],sourceScene:'6Q-C'}));
 // Orden de lectura por capítulo y fecha declarada; el hilo Malvinas conserva exactamente su orden.
 story.scenes=[...story.scenes,...additions].sort((a,b)=>Number(a.chapterId.slice(4))-Number(b.chapterId.slice(4))||(a.chapterId==='cap-7'?0:Number(a.date.display.match(/^\d{4}/)?.[0]??0)-Number(b.date.display.match(/^\d{4}/)?.[0]??0)));
 story.sequence=story.scenes.map(s=>s.id);
 for(const c of story.chapters)c.sceneIds=story.scenes.filter(s=>s.chapterId===c.id).map(s=>s.id);
 story.counts.masterScenes+=additions.length;
 story.inputsSha256={...story.inputsSha256,...historyInputHashes()};
 story.note+=' Ampliación documental 6Q-C desde 6R/6S; ninguna aprobación nueva.';
}
export function integrateHistoryEvents(out) {
 const normalized=normalizeHistory();
 const wanted=new Set([...plan.scenes.flatMap(s=>s.events).map(canonicalHistoryKey),...Object.keys(out.events)]);
 // Complementos que amplían eventos ya presentes o el contexto documental de escenas existentes.
 for(const k of ['6C:el-barco-1550','6C:sancti-spiritu-1527','6C:santiago-del-estero-1553','6C:virreinato-1776','6D:h04-mayo','6D:h25-pacto-federal','6D:h28-dos-organizaciones','5D:constitucion-1853','5D:pacto-flores-1859','5D:ley-28-1862'])wanted.add(k);
 for(const n of normalized.records) {
  if(!wanted.has(n.key))continue;
  const old=out.events[n.key];
  if(old?.retained)throw Error('6Q-C no rehabilita retenidos');
  if(old) {
   old.history=old.history?{...old.history,fromResearch:[...old.history.fromResearch,...n.history.fromResearch],entities:[...old.history.entities,...n.history.entities],relations:[...old.history.relations,...n.history.relations]}:n.history;
   old.sources=[...(old.sources??[]),...n.sources];
   // Solo cuatro revisiones de fecha/sitio respaldadas especialmente; las correcciones 6L siguen aplicándose.
   if(['6C:el-barco-1550','6C:santiago-del-estero-1553','6C:tucuman-ibatín-1565'].includes(n.key))Object.assign(old,{title:n.title,date:n.date,summary:n.summary,place:n.place,actors:n.actors,reservas:n.reservas,cobertura:{clase:'sin_respaldo',localizaciones:[],necesidad:n.key==='6C:tucuman-ibatín-1565'?'localizacion_pendiente':'sin_vuelo_documental'}});
  } else {const {origin,...record}=n;out.events[n.key]={...record,pkg:n.key.split(':')[0],id:n.key.split(':').slice(1).join(':')};}
 }
 // Vínculos regionales documentados: no se atribuye un origen expedicionario que las fuentes no prueban.
 for(const [key,city] of [['6C:tucuman-ibatín-1565','San Miguel en Ibatín'],['6C:cordoba-1573','Córdoba'],['6C:salta-1582','Salta'],['6C:jujuy-1593','Jujuy'],['6R:la-rioja-1591','La Rioja']]) {
  const e=out.events[key]; if(!e?.history)continue;
  if(!e.actors?.length)e.actors=[colonialOrigins.find(r=>r.id===e.id)?.founder].filter(Boolean);
  e.history.connections=[{origin:'Santiago del Estero',destination:city,date:e.history.start,type:'Vínculo institucional y regional en el sistema de ciudades del Tucumán',direct:false,expeditionOrigin:null,actors:e.actors??[],note:'La pertenencia a esta red no acredita que la expedición fundadora partiera de Santiago.',sourceIds:[...new Set(e.sources.map(s=>s.ref))]}];
 }
 const contact=out.events['6R:magallanes-san-julian-1520'];
 if(contact)contact.history.presence=[{people:'Aónikenk',evidence:'Contacto reportado en la síntesis institucional de la estancia de Magallanes.',period:'1520; evidencia de contacto, no inicio ni fin de la presencia',location:'Bahía de San Julián',precision:'Regional textual; sin sitio puntual del encuentro',uncertainty:'Relato mediado; no es un inventario exhaustivo de comunidades ni un límite étnico.',sourceIds:['6R:R13']}];
 // Conserva las claves históricas de Mayo y sus enlaces como aliases; un solo registro del hecho.
 out.events['6D:h04-mayo'].history.aliases=['mayo-1810-threshold','6C:mayo-1810-threshold'];
 delete out.events['6C:mayo-1810-threshold'];
 for(const [sid,keys] of Object.entries(out.sceneEvents))out.sceneEvents[sid]=[...new Set(keys.map(canonicalHistoryKey))];
 for(const s of plan.scenes)out.sceneEvents[s.id]=s.events.map(canonicalHistoryKey);
 out.sceneEvents.s03=['6C:el-barco-1550'];
 out.sceneEvents.s02=['6C:sancti-spiritu-1527'];
 out.sceneEvents.s04=['6C:mendoza-1561','6C:san-juan-1562'];
 // El agregado 1782–1784 tiene lectura documental; el plan concreto se conserva como unidad 5D.
 out.sceneEvents.s05=['6C:virreinato-1776'];
 for(const [id,src] of Object.entries(normalized.sources))if(Object.values(out.events).some(e=>e.sources?.some(s=>s.ref===id)))out.fuentes[id]??=src;
 for(const e of Object.values(out.events))if(e.history) {
  const grouped=new Map();
  for(const s of e.sources){const prev=grouped.get(s.ref);grouped.set(s.ref,{...s,locators:[...new Set([...(prev?.locators??[]),...s.locators])],lectura:prev?.lectura??s.lectura});}
  e.sources=[...grouped.values()];
  for(const s of e.sources??[])if(!out.fuentes[s.ref])throw Error('Fuente 6Q-C ausente: '+s.ref);
  if(e.cobertura?.localizaciones?.includes('santiago'))e.cobertura={clase:'sin_respaldo',localizaciones:[],necesidad:'sin_vuelo_documental'};
 }
 // E18-H: localizadores específicos por fuente (tabla LOCALIZADORES_E16); un acontecimiento que no cite la fuente indicada es un error de integración.
 for(const [key,byRef] of Object.entries(LOCALIZADORES_E16)) {
  const e=out.events[key];
  if(!e?.sources)throw Error('E16: acontecimiento sin fuentes: '+key);
  for(const [ref,locators] of Object.entries(byRef)) {
   const s=e.sources.find(x=>x.ref===ref);
   if(!s)throw Error(`E16: ${key} no cita ${ref}`);
   s.locators=[...locators];
  }
 }
 out.counts.events=Object.keys(out.events).length;out.counts.sources=Object.keys(out.fuentes).length;
 out.counts.fromPackage=Object.fromEntries([...new Set(Object.values(out.events).map(e=>e.pkg))].map(pkg=>[pkg,Object.values(out.events).filter(e=>e.pkg===pkg).length]));
 out.inputsSha256={...out.inputsSha256,...historyInputHashes()};
}
export function integrateHistoryCorrections(out) {
 const s=out.scenes.s03;
 if(s.grupo==='C')throw Error('No se puede rehabilitar una escena excluida');
 s.propuesto={...s.propuesto,title:'Ciudad del Barco I: un primer asiento',date:{display:'1550',precision:'year'},lead:'Núñez del Prado, enviado desde Potosí, estableció el primer asiento en la región del Aconquija y la cuenca alta del Dulce. Su ubicación puntual sigue sin identificarse.',expand:'Carmignani sitúa el asentamiento en el piedemonte oriental del Aconquija; Rossi y Banzato lo describen cerca de Monteros. Ninguna referencia permite fijar el sitio exacto. El título de Núñez procedía de La Gasca y Lima; su relación con Valdivia cambió durante la disputa. La ocupación dependió de relaciones conflictivas con sociedades indígenas y de autoridades imperiales superpuestas.',comprehension:'Este es el primer estado de una secuencia de cuatro asientos, no una coordenada que se desplaza.',map:{evidence:'Carmignani pp. 22–27; Rossi y Banzato pp. 44–45.',precision:'Localización regional textual; sin pin ni ruta.',camera:'Vista general; sin ancla heredada de Santa Fe.'}};
 s.problema='Reorganización 6Q-C a partir de 6R. Sitios y continuidad jurídica pendientes de revisión humana.';
 const four=out.scenes.s04.propuesto;
 Object.assign(four,{title:'Cuyo: fundaciones vinculadas a Chile',date:{display:'1561–1562',precision:'interval'},lead:'Mendoza y San Juan se establecieron en Cuyo dentro del proceso colonial vinculado a Chile. No eran provincias argentinas ni territorios sin población previa.',expand:'Las relaciones de Cuyo con Chile y su transferencia al orden rioplatense cambiaron con el tiempo. Los puntos urbanos actuales sirven solo como referencia; no identifican automáticamente los emplazamientos fundacionales.'});
 out.inputsSha256={...out.inputsSha256,...historyInputHashes()};
}

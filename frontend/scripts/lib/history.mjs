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
  records.push({origin:'6S:'+r.id,key:canonicalHistoryKey('6S:'+r.id),id:r.id,pkg:'6S',title:r.titulo,date:r.fecha_juridica_o_historica,state:r.tipo_cambio==='organizacion_condicionada'||r.tipo_cambio==='transferencia_por_corroborrar'?'condicionado':'documentado_con_reservas',summary:r.observaciones||r.titulo+'. Se registra una transformación institucional, sin perímetro histórico verificado.',place:'Dependencias documentales; sin polígono de jurisdicción.',actors:[...new Set(es.map(e=>e.autoridad))],sources,reservas:es.map(e=>e.controversias).filter(Boolean),rights:'Hechos y síntesis propios. Documentos citados para consulta; ninguna lámina o transcripción se redistribuye.',review:{...baseReview},history:{kind:r.tipo_cambio,fromResearch:['6S:'+r.id],start:r.fecha_juridica_o_historica,end:r.fecha_hasta,precision:r.precision_fecha,locationPrecision:'entidad sin polígono',representation:{kind:'none',reason:'Dependencia nominal, reclamo y control efectivo son afirmaciones distintas. No hay geometría verificada.'},entities:es.map(entity),relations:rels,expeditions:[]}});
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
 const additions=plan.scenes.map(p=>({cameraContext:p.frame==='south-america'?{pointId:'bolivia',radiusDeg:27,label:'Contexto sudamericano',note:'Ventana regional de orientación; sin extensión jurisdiccional representada.'}:undefined,id:p.id,kind:'master',chapterId:p.chapter,periodId:story.chapters.find(c=>c.id===p.chapter)?.sceneIds.map(id=>story.scenes.find(s=>s.id===id)?.periodId).find(Boolean),tier:'principal',title:p.title,date:{display:p.date,precision:'intervalo narrativo documentado'},lead:p.lead,comprehension:p.lead,expand:p.expand,protagonists:[],map:{evidence:'Hechos y relaciones documentales; sin geometría histórica nueva.',precision:'Sin sitio puntual ni fronteras verificadas.',camera:p.frame==='south-america'?'Contexto sudamericano documental; no representa extensión jurisdiccional.':'Vista general; sin pin de acontecimiento.'},rights:'Síntesis propia; fuentes en las fichas; ninguna imagen nueva.',review:{...baseReview},hechos:[],sourceScene:'6Q-C'}));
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

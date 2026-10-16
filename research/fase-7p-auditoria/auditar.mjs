#!/usr/bin/env node
/** Auditoría de solo lectura de 166c52f. Escribe únicamente sus anexos con --write.
 * No genera ledger, aprobaciones sintéticas, compilación ni cambios al contenido auditado.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {buildInventory,loadReview,readLedgerFile,evaluate,sha256,hashOf,REQUIRED_SCOPES,MIN_REQUIREMENTS,NEVER_PUBLIC_FILES,REVIEW_MARKERS,scanLeaks} from '../../frontend/scripts/lib/publication.mjs';
const AREA=dirname(fileURLToPath(import.meta.url));
const ROOT=resolve(AREA,'../..');const FRONT=join(ROOT,'frontend');
const read=(p)=>readFileSync(join(ROOT,p));const json=(p)=>JSON.parse(read(p));
const output=(n,obj)=>{
 const text=typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n';
 if(process.argv.includes('--write'))writeFileSync(join(AREA,n),text);
 else assert.equal(readFileSync(join(AREA,n),'utf8'),text,'Anexo desactualizado: '+n);
};
const checks=[];const test=(name,fn)=>{fn();checks.push({id:checks.length+1,nombre:name,resultado:'correcto'});};
const ledgerBytes=read('frontend/content/aprobaciones.json');
const review=loadReview(join(FRONT,'public/data'));const inv=buildInventory(review);
const {ledger,issues}=readLedgerFile(join(FRONT,'content/aprobaciones.json'));const ev=evaluate(inv,ledger);
const docs=json('frontend/docs/revision/unidades.json').unidades;
const reg=json('frontend/content/base-geografica.fuentes.json');
const coords=json('research/ampliacion-concurso/6I-georreferenciacion/recursos/manifest.json').recursos;
const sourceRows=[];const sources=new Map();
function add(id,raw,origin,extra={}){
 const url=raw.url??raw.derechos?.url??null;
 const license=raw.licencia??raw.license??raw.derechos?.estado??null;
 const r={id,catalogo:origin,titulo:raw.title??raw.cita??raw.titulo??raw.fuenteId??id,url,
  urlPublicaDeclarada:typeof url==='string'&&/^https?:\/\//.test(url),
  licenciaDeclarada:license,licenciaRevalidadaPorEstaExtraccion:false,
  defecto:raw.malformed?'campos_desalineados':raw.missing?'ficha_ausente':null,
  lecturaDeclarada:raw.lectura??raw.editorial?.lectura??null,
  advertencia:'La presencia de URL, texto de licencia o hash no acredita por sí sola acceso actual, alcance ni aprobación humana.',...extra};
 sources.set(id,r);sourceRows.push(r);return id;
}
for(const [id,s] of Object.entries(review.events.fuentes))add('narrative:'+id,s,'narrative/eventos.json');
for(const s of review.ed.sources)add('editorial:'+s.id,s,'editorial/sources.json');
for(const s of review.json('sources.json'))add('general:'+s.id,s,'sources.json');
for(const [id,s] of Object.entries(review.places.sources))add('places:'+id,s,'localizaciones/catalogo.json');
for(const s of reg.recursos)add('base:'+s.id,{title:s.id,url:s.urlFicha,licencia:reg.licencia},'content/base-geografica.fuentes.json',{sha256OriginalZipDeclarado:s.sha256Zip,version:s.versionNaturalEarth});
for(const s of coords)add('coordenadas:'+s.fuenteId+':'+s.archivo,s,'6I-georreferenciacion/recursos/manifest.json',{sha256OriginalDeclarado:s.sha256,nota:'Solo se leyó el manifiesto; no se reabrió ni descargó el archivo original.'});
for(const r of review.resources.recursos)add('recursos:'+r.id,r,'recursos/catalogo.json');
function direct(u){
 const ids=[];
 for(const x of Array.isArray(u.content.sources)?u.content.sources:[])ids.push('narrative:'+x.ref);
 for(const x of u.content.fichaSources??[])ids.push('editorial:'+x.id);
 if(u.kind==='place')for(const id of Object.keys(u.content.sources??{}))ids.push('places:'+id);
 if(u.kind==='resource')ids.push('recursos:'+u.id.slice(9));
 if(u.kind==='point')ids.push(...sourceRows.filter(s=>s.id.startsWith('coordenadas:'+u.content.fuenteCoordenadas+':')).map(s=>s.id));
 if(u.id==='component:censos')ids.push(...review.json('sources.json').map(s=>'general:'+s.id));
 if(u.id==='component:limites-actuales')ids.push('general:conicet-deptos-censales');
 if(u.id==='component:base-geografica')ids.push(...reg.recursos.map(s=>'base:'+s.id));
 return [...new Set(ids)].sort();
}
const sourcesByUnit=new Map(inv.units.map(u=>[u.id,direct(u)]));
const necessity=(u)=>u.required?'requerida_por_compuerta':u.kind==='scene'?'seleccionar_al_menos_una_escena_no_excluida':u.id==='component:base-geografica'?'recomendada_para_entrega_con_mapa_7A_no_obligatoria_por_compuerta':u.kind==='event'?'seleccion_editorial_sin_minimo_por_compuerta':'opcional';
const rightsAudit=(u)=>{
 if(u.id==='component:censos'||u.id==='component:limites-actuales')return 'Licencia CC BY 2.5 AR del productor comprobada en ficha HTTP actual; cadena previa parcialmente documentada según data/LICENCIAS.md; aceptación editorial y cesión pendientes.';
 if(u.id==='component:base-geografica')return 'Declaración de dominio público consultada en Natural Earth; registro de procedencia coincidente; alcance y cautelas pendientes de aceptación humana.';
 if(u.id==='resource:colton-1855')return 'Declaración individual de dominio público consultada en Commons; hash de archivo comprobado; alcance documental y cesión pendientes.';
 if(u.id==='resource:aguadita')return 'CC BY 4.0 declarada en catálogo e informe previo; acceso actual a Zenodo fallido; no se revisó de nuevo la licencia ni se autorizan figuras de terceros.';
 if(u.kind==='point')return 'Licencia declarada en punto y manifiesto 6I; se leyó el manifiesto sin reabrir originales. No implica precisión histórica ni revisión humana de la georreferencia.';
 return 'Revisión de derechos por afirmación y recurso pendiente. La cita de hechos/paráfrasis no autoriza copiar imágenes, tablas o figuras. Sin licencia integral aprobada por esta auditoría.';
};
const units=inv.units.map(u=>{
 const ids=sourcesByUnit.get(u.id);const associated=u.kind==='scene'?[...new Set(u.content.eventKeys.flatMap(k=>sourcesByUnit.get('event:'+k)??[]))].sort():[];
 const available=ids.map(k=>sources.get(k)).filter(Boolean);
 const action=u.denied?'Mantener fuera; no intentar aprobar una exclusión vigente.':u.problems.length?'Resolver cada defecto documental; recalcular hash y luego revisión humana individual.':'Revisar texto/geografía, fuentes y derechos por su alcance; decidir individualmente sobre este hash.';
 return {id:u.id,tipo:u.kind,titulo:u.title,sha256:u.sha256,estadoAprobacion:ev.approved.has(u.id)?'aprobada_en_ledger':'sin_aprobacion',
  necesidadTecnicaOEditorial:necessity(u),exclusion:u.denied,problemasDetectadosPor6P:u.problems,reconocimientosRequeridos:u.acks,
  alcancesRequeridos:REQUIRED_SCOPES[u.kind],dependenciasEstrictas:u.deps,
  fuentesDirectas:ids,fuentesAsociadasNoHeredadas:associated,
  fuentesPublicasDeclaradas:available.filter(s=>s.urlPublicaDeclarada).map(s=>({id:s.id,url:s.url})),
  fuentesSinUrlPublicaDeclarada:available.filter(s=>!s.urlPublicaDeclarada).map(s=>s.id),
  evaluacionDerechosAuditoria:rightsAudit(u),
  licenciasDeclaradas:available.map(s=>({id:s.id,licencia:s.licenciaDeclarada,defecto:s.defecto})),
  advertenciaTrazabilidad:u.kind==='scene'?'La escena hasheada no resuelve bibliografía propia ni incorpora el contenido de los eventos asociados; aprobarla no aprueba esos eventos.':'Fuentes inventariadas y licencia declarada no equivalen a licencia revisada por esta auditoría.',
  archivosDelComponente:u.content.files??null,archivoRecurso:u.fileOf??null,
  advertencias:u.warnings,accionHumana:action,decisionHumana:'pendiente',publicable:false};
});
const kindSummary={};for(const u of inv.units){const s=kindSummary[u.kind]??={total:0,aprobadas:0,excluidas:0,conProblemas:0,conReconocimientos:0};s.total++;s.excluidas+=!!u.denied;s.conProblemas+=!!u.problems.length;s.conReconocimientos+=!!u.acks.length;}
const byId=inv.byId;
test('Manifiesto de revisión y ledger real sin decisiones nuevas',()=>{assert.equal(review.manifest.build,'review');assert.equal(issues.length,0);assert.equal(ledger.aprobaciones.length,0);assert.equal(ev.approved.size,0);assert.equal(ledger.declaracionPublica,'');});
test('Compuerta real bloqueada y mínimos explícitos',()=>{assert.equal(ev.ok,false);assert.equal(ev.blockers.length,4);assert.deepEqual(MIN_REQUIREMENTS.map(x=>x.id),['component:censos']);});
test('Identificadores y hashes canónicos de las 282 unidades',()=>{assert.equal(inv.units.length,282);assert.equal(inv.byId.size,282);for(const u of inv.units){assert.equal(u.sha256,hashOf(u.content));assert.match(u.sha256,/^[a-f0-9]{64}$/);}});
test('Inventario guardado de revisión coincide por ID y hash efectivo',()=>{assert.equal(docs.length,inv.units.length);for(const d of docs)assert.equal(d.sha256,byId.get(d.id)?.sha256);});
test('Dependencias estrictas existentes y grafo sin ciclos',()=>{const done=new Set(),visiting=new Set();function visit(id){assert(!visiting.has(id));if(done.has(id))return;visiting.add(id);for(const dep of byId.get(id).deps){assert(byId.has(dep));visit(dep);}visiting.delete(id);done.add(id);}for(const u of inv.units)visit(u.id);});
test('Hijos y localizaciones conservan sus dependencias individuales',()=>{assert.equal(inv.units.filter(u=>u.kind==='child').length,7);assert.equal(inv.units.filter(u=>u.kind==='place').length,4);for(const u of inv.units.filter(u=>['child','place'].includes(u.kind)))assert(u.deps.length>0);});
test('Seis exclusiones vigentes permanecen fuera',()=>assert.equal(inv.units.filter(u=>u.denied).length,6));
test('31 unidades conservan defectos: 21 eventos, seis párrafos, cuatro lugares',()=>{assert.equal(inv.units.filter(u=>u.problems.length).length,31);assert.equal(kindSummary.event.conProblemas,21);assert.equal(kindSummary.paragraph.conProblemas,6);assert.equal(kindSummary.place.conProblemas,4);});
test('Referencias inventariadas existen sin rellenar fichas ausentes',()=>{assert.equal(sources.size,sourceRows.length);for(const u of units)for(const id of [...u.fuentesDirectas,...u.fuentesAsociadasNoHeredadas])assert(sources.has(id),'Fuente no inventariada: '+id);});
const sync=review.json('census/SYNC.json');
test('Doce copias declaradas en SYNC coinciden por bytes y SHA-256',()=>{assert.equal(sync.copiedVerbatim.length,12);for(const x of sync.copiedVerbatim){const b=review.bytes.get(x.published);assert(b);assert.equal(b.length,x.bytes);assert.equal(sha256(b),x.sha256);}});
const cuts=sync.copiedVerbatim.filter(x=>x.published.startsWith('geo/censos/')).map(x=>{
 const d=review.json(x.published);return {corte:Number(x.published.match(/(\d{4})/)[1]),archivo:x.published,sha256:x.sha256,bytes:x.bytes,entidades:d.features.length,
  fuentePublica:'https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full',licenciaDeclarada:'CC BY 2.5 AR',unidadLedger:'component:censos',aprobacion:'sin_aprobacion',revisionHumanaIndividual:'pendiente'};});
test('Diez cortes y 4770 entidades, sin variables de población',()=>{assert.equal(cuts.length,10);assert.equal(cuts.reduce((n,c)=>n+c.entidades,0),4770);for(const c of cuts)for(const f of review.json(c.archivo).features)assert(!Object.keys(f.properties).some(k=>/poblacion|population|habitantes/i.test(k)));});
test('Hash de cada archivo de los tres componentes coincide',()=>{for(const u of inv.units.filter(u=>u.kind==='component'))for(const f of u.content.files)assert.equal(f.sha256,sha256(review.bytes.get(f.path)));});
test('Facsímil Colton coincide con el archivo individual y sus bytes',()=>{const r=review.resources.recursos.find(x=>x.id==='colton-1855');const b=review.bytes.get('recursos/'+r.archivo.path);assert.equal(b.length,r.archivo.bytes);assert.equal(sha256(b),r.archivo.sha256);});
test('Base física y registro coinciden en fuente, derechos y proceso',()=>{const b=review.json('geo/base/base-fisica-sudamerica.json');assert.deepEqual(b.licencia,reg.licencia);assert.deepEqual(b.proceso,reg.proceso);assert.equal(b.fuentes.length,reg.recursos.length);for(const s of b.fuentes){const r=reg.recursos.find(x=>x.id===s.id);for(const k of ['sha256Zip','sha256Shp','urlFicha','urlDescarga','versionNaturalEarth'])assert.equal(s[k],r[k]);}});
test('Catálogo de lugares coincide con la serialización del generador existente',()=>assert.equal(JSON.stringify(json('frontend/content/localizaciones.base.json'),null,2)+'\n',review.bytes.get('localizaciones/catalogo.json').toString()));
test('Hipótesis de lugares sin coordenadas coloniales inventadas',()=>{for(const p of review.places.places)for(const h of p.hypotheses){assert.equal(h.at,undefined);assert.equal(h.coordinates,undefined);assert.equal(h.coordinate,undefined);}});
const verbatimLeak=scanLeaks(new Map([['sources.json',review.bytes.get('sources.json')]]),inv,ev,review);
test('Reproducción de excepción del detector en componente con fuentes internas',()=>{assert.equal(byId.get('component:censos').problems.length,0);assert(REVIEW_MARKERS.some(re=>re.test(review.bytes.get('sources.json').toString())));assert.deepEqual(verbatimLeak,[]);});
test('Lectura JSON de todos los archivos públicos del paquete',()=>{for(const path of review.files.filter(p=>p.endsWith('.json')||p.endsWith('.geojson')))assert(review.json(path)!==undefined);});
const allAcks=new Set(inv.units.flatMap(u=>u.acks));
const globalDecisions=review.camera.decisiones.filter(d=>d.bloqueaPublicacion&&d.estado==='pendiente'&&!allAcks.has('6I:'+d.id));
test('Conciliación de seis decisiones globales 6I sin unidad de aprobación',()=>{assert.equal(review.camera.decisiones.length,36);assert.equal(globalDecisions.length,6);assert(globalDecisions.every(d=>d.escena==='global'));});
test('Ledger idéntico después de todas las lecturas',()=>assert.equal(sha256(read('frontend/content/aprobaciones.json')),sha256(ledgerBytes)));
const summary={fase:'7P-A',baseCommit:'166c52f6ba8a563c3d25cbafa43c11e898f97418',fechaConsulta:'2026-10-16',soloDiagnostico:true,publicable:false,
 totalUnidades:units.length,porTipo:kindSummary,aprobadas:ev.approved.size,excluidas:6,conDefectosDeContenido:31,
 ledgerSha256:sha256(ledgerBytes),bloqueosReales:ev.blockers,minimos:MIN_REQUIREMENTS,alcancesPorTipo:REQUIRED_SCOPES,archivosNuncaPublicos:NEVER_PUBLIC_FILES,
 conteos:{archivosPaquete:review.files.length,fuentesInventariadasConNamespace:sourceRows.length,fuentesNarrativas:Object.keys(review.events.fuentes).length,fuentesEditoriales:review.ed.sources.length,fuentesGenerales:review.json('sources.json').length,fuentesLugares:Object.keys(review.places.sources).length,recursosFisicos:reg.recursos.length,manifiestoCoordenadas:coords.length},
 decisiones6I:{total:review.camera.decisiones.length,reconocimientosCapturados:30,globalesSinUnidad:globalDecisions.map(d=>({id:d.id,escena:d.escena,estado:d.estado,bloqueaPublicacion:d.bloqueaPublicacion}))},
 hallazgoComponentes:{fuentesInternas:review.json('sources.json').filter(s=>s.kind==='internal_report').map(s=>s.id),problemasDetectadosPor6P:[],resultadoDetectorAislado:verbatimLeak,interpretacion:'Excepción reproducida con ledger real vacío; no se generó ni publicó un paquete. Revisión técnica y documental necesaria antes de aprobar component:censos.'},comprobaciones:checks};
const csv=(rows,fields)=>fields.join(',')+'\n'+rows.map(r=>fields.map(k=>'"'+(typeof r[k]==='object'?JSON.stringify(r[k]):String(r[k]??'')).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
output('inventario-unidades.json',{nota:'Diagnóstico, sin decisiones de aprobación. URLs y licencias declaradas; no verificación bibliográfica integral.',publicable:false,unidades:units});
output('inventario-unidades.csv',csv(units,['id','tipo','titulo','sha256','estadoAprobacion','necesidadTecnicaOEditorial','exclusion','problemasDetectadosPor6P','reconocimientosRequeridos','alcancesRequeridos','dependenciasEstrictas','fuentesDirectas','fuentesAsociadasNoHeredadas','fuentesPublicasDeclaradas','fuentesSinUrlPublicaDeclarada','licenciasDeclaradas','evaluacionDerechosAuditoria','accionHumana','decisionHumana']));
output('fuentes-inventariadas.json',{nota:'Registros por catálogo/namespace, no documentos únicos ni licencias aprobadas; no contiene los documentos externos.',fuentes:sourceRows});
output('cortes-censales.csv',csv(cuts,Object.keys(cuts[0])));
output('evidencias/inventario-resumen.json',summary);
console.log(JSON.stringify({modo:process.argv.includes('--write')?'anexos_de_auditoria':'comprobacion_sin_escritura',unidades:units.length,fuentesConNamespace:sourceRows.length,pruebasLectura:checks.length,aprobadas:ev.approved.size,publicacion:ev.ok?'habilitada':'BLOQUEADA'},null,2));

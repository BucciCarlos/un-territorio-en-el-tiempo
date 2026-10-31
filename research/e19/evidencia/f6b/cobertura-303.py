import json,re,hashlib,datetime,collections
from pathlib import Path
O=Path(__file__).resolve().parent; R=O.parents[3]
load=lambda s:json.loads((R/s).read_text())
manual=R/'research/e19/E19-VR-MANUAL-VISUAL.md'
I={u['id']:u for u in json.loads((O/'inventario-actual.json').read_text())}
T=load('frontend/public/data/territorios/historicos.json'); E=load('frontend/public/data/narrative/eventos.json'); L=load('frontend/public/data/localizaciones/catalogo.json'); C=load('frontend/public/data/narrative/camara.json'); S=load('frontend/public/data/narrative/story.json')
places={p['id']:p for p in L['places']}; scenes={s['id']:s for s in S['scenes']}
ST='frontend/src/story/Story.tsx'; DO='frontend/src/domain/territorios.ts'; HP='frontend/public/data/territorios/historicos.json'; EP='frontend/public/data/narrative/eventos.json'; LP='frontend/public/data/localizaciones/catalogo.json'; CP='frontend/public/data/narrative/camara.json'
def record(row):
 id=row['id']; kind,key=id.split(':',1); prop=row['propuesta']; cond=row['condicion']; evidence=[{'ruta':'research/e19/E19-VR-MANUAL-VISUAL.md','linea':row['lineaManual'],'registro':id}]; status='implementada'; reason='Representación contextual existente; temporalidad compartida, sin geometría adicional.'; pending=[]
 if kind=='scene':
  a=scenes[key]; evidence += [{'ruta':'frontend/public/data/narrative/story.json','registro':key},{'ruta':ST,'registro':'historical, mapSettlements, esquema'},{'ruta':DO,'registro':'capasEnConsulta'}]; row['eventosAsociados']=a.get('eventKeys',[])
  if 'TX' in prop and row['certeza']=='0': status='no_necesaria_como_objeto_espacial'; reason='Ficha/lectura sobre contexto existente; no se requiere una geometría propia.'
  if key in ['s01']:status='implementada_parcialmente';reason='Sitios y RF existen; activación indígena aún depende del rango de escena en sitesForScene.';pending=['F1 consulta temporal de evidencia indígena']
  if key in ['qc-gobernaciones','qc-reforma-intendencias','s05']:status='implementada_parcialmente';reason='Sedes/fases y vínculos existentes consumidos por motor; no hay diagrama no geográfico específico adicional.';pending=['Diagrama opcional no geográfico; no sustituir sedes por superficie']
 elif kind=='event':
  a=E['events'][key]; evidence += [{'ruta':EP,'registro':key},{'ruta':ST,'registro':'selección por focusKey, mapSettlements, visualPoints'}]
  matches={k:[x.get('id',x.get('entidad')) for x in T[k] if x.get('origen',{}).get('evento')==key or x.get('evento')==key or key in x.get('eventos',[])] for k in ['asentamientos','organizaciones','organizacionesSinUbicar','conexiones','expediciones']}
  matches={k:v for k,v in matches.items() if v}; row['recursosIntegrados']=matches
  if matches:evidence.append({'ruta':HP,'registro':matches});evidence.append({'ruta':DO,'registro':'capasEnConsulta'})
  loc=(a.get('cobertura') or {}).get('localizaciones',[]); row['anclasDisponibles']=loc
  if row['capa'].startswith('F/') or prop.startswith('TX'):
   status='no_necesaria_como_objeto_espacial'; reason='Propuesta TX/ficha implementada sin punto independiente; no se inventa precisión o extensión.'
   if 'SE' in prop and matches.get('organizaciones'):reason+=' Las sedes existentes complementan el texto sin alterar la propuesta.'
  if key=='6C:precolonial-diversity':status='implementada_parcialmente';reason='Ficha/RF y sitios patrimoniales existentes; período de evidencia todavía adaptado desde escena.';pending=['F1 activación indígena por consulta']
  if key=='6C:salta-1582':status='implementada_parcialmente';reason='Ciudad contextual desde1582 y reservas en ficha; inicio alternativo posible1580 no modelado (DECISIONES §4).';pending=['Inicio alternativo reservado, sin fecha inventada']
  if key in ['6C:intendencias-1782-1784','6S:T07','6S:T10']:status='implementada_parcialmente';reason='Sedes por fases y fichas están integradas; diagrama institucional específico no verificado en código.';pending=['Diagrama opcional según evidencia existente']
  if key=='6R:la-rioja-1591':status='implementada';reason='La propuesta TX fue superada con punto Georef existente, ciudad desde1591 y red Santiago–La Rioja integradas; no nuevo solar fundacional.'
  if prop.startswith('IN') or ('/IN' in prop and row['capa'].startswith(('3,4','4/'))):
   visual=next((v for v in T['acontecimientosVisuales'] if v['evento']==key),None); row['clasificacionVisual']=visual
   if status!='no_necesaria_como_objeto_espacial':status='implementada_parcialmente';reason='Ficha/ancla contextual existentes; IN aún no consumido como glifo diferenciado (Story solo consume BT).';pending+=['F4 distinción visual institucional reutilizable']
 elif kind=='child':
  par,child=key.rsplit(':',1); a=next(x for x in E['events'][par]['children'] if x['id']==child); evidence += [{'ruta':EP,'registro':par+' › children '+child},{'ruta':ST,'registro':'selección del padre, visualPoints'}]
  status='no_necesaria_como_objeto_espacial' if prop.startswith('TX') else 'implementada';reason='Episodio en ficha del padre; reutiliza su ancla y glifo sin segundo marcador.'
 elif kind=='point':
  a=C['points'][key];evidence += [{'ruta':CP,'registro':key},{'ruta':'frontend/src/story/StoryMap.tsx','registro':'settlement glyphs, background, historical layers'}]
  uses=[]
  for k in ['asentamientos','organizaciones','conexiones']:
   for x in T[k]:
    if f'"id": "{key}"' in json.dumps(x,ensure_ascii=False):uses.append(f'{k}:{x.get("id",x.get("entidad"))}')
  row['usosTerritoriales']=uses;reason='Punto de referencia contemporáneo o regional; se usa solo en contexto/selección y con vigencia de entidad si la tiene.'
  if key=='pampas':status='restringida_editorialmente';reason='La propuesta requiere respetar acontecimientos retenidos; no se promueven áreas ni control desde el punto regional.'
 elif kind=='place':
  a=places[key];evidence += [{'ruta':LP,'registro':key}]
  if a.get('layer')=='indigena':
   evidence += [{'ruta':'frontend/src/domain/indigenous.ts','registro':'sitesForConsulta, evidenciaEnConsulta, sitePoint'},{'ruta':'frontend/src/story/IndigenousSites.tsx','registro':'exploración y lista sin punto'}]
   ind=a['indigenous']; mode=ind['activation']['mode'];row['activacionActual']=ind['activation'];row['periodosEvidencia']=ind.get('periods',[])
   if mode=='solo_exploracion':status='pendiente_por_metadatos';reason='Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.';pending=['Período verificado si se desea activación automática; conservar exploración']
   elif mode=='periodo_verificado':status='implementada_parcialmente';reason='Períodos CE verificados preservados como evidencia; activación aún toma rango/identidad de escena.';pending=['F1 consulta temporal independiente de escena']
   else:status='no_necesaria_como_objeto_espacial';reason='Registro/lista o tabla sin coordenada; evidencia conservada con escala original y sin territorialización.'
   if key in ['lugar-ind-cueva-manos','lugar-ind-arroyo-seco-2','lugar-ind-quilmes-comunidad']:
    status='restringida_editorialmente';reason=ind['activation']['reason'];pending=[]
   if key=='lugar-ind-quilmes-ciudad-antigua':status='pendiente_por_evidencia_historica_o_espacial';reason='Texto y período analítico disponibles; ninguna coordenada independiente verificada. Continúa deliberadamente sin punto.';pending=['Solo si se propone punto: evidencia espacial y revisión patrimonial']
  else:evidence += [{'ruta':'frontend/src/domain/places.ts','registro':'placeGlyphs, placeTags'},{'ruta':DO,'registro':'secuencia y ubicación de identidad'}];reason='Referencia regional de secuencia Barco/Santiago integrada; no línea de itinerario ni polígono fundacional.'
 elif kind in ['paragraph','symbol','symbolcard','cultural','resource']:
  evidence += [{'ruta': EP if kind!='resource' else 'frontend/src/story/Resources.tsx','registro':key}]; status='no_necesaria_como_objeto_espacial';reason='Unidad textual/documental existente; la matriz no exige objeto espacial independiente ni trayectorias.'
 elif kind=='epilogue':evidence += [{'ruta':'frontend/src/story/Story.tsx','registro':'epilogue, contemporary reference'}];status='no_necesaria_como_objeto_espacial';reason='RF y texto fechado2026 existentes; no nuevo estado administrativo ni frontera. Epílogo no editado.'
 elif kind=='component':
  paths={'censos':['frontend/src/map/CensusLayer.tsx'],'limites-actuales':['frontend/src/story/StoryMap.tsx'],'jurisdicciones':['frontend/src/map/AttributionLayer.tsx','frontend/src/map/attributionPaths.ts'],'matriz-estatus':['frontend/src/story/EstadoTerritorial.tsx'],'estados':['frontend/src/temporal/estados/resolver.ts','frontend/src/temporal/estadoAtlas.ts'],'base-geografica':['frontend/src/story/StoryMap.tsx']}[key]
  evidence += [{'ruta':p,'registro':key} for p in paths];reason='Recurso reutilizable consumido por visor, con alcance y advertencias de su tipo; compuertas públicas independientes.'
  if key=='matriz-estatus':status='no_necesaria_como_objeto_espacial';reason='Tabla/insignias fechadas existentes; no geometría propia requerida.'
 # Relectura final F6B: se certifica el consumidor y el dato, no la intención del informe.
 query_sites='export function sitesForConsulta' in (R/'frontend/src/domain/indigenous.ts').read_text() and 'sitesForConsulta(data.places, consulta' in (R/ST).read_text()
 if query_sites and ((kind=='scene' and key=='s01') or (kind=='event' and key=='6C:precolonial-diversity') or (kind=='place' and a.get('indigenous',{}).get('activation',{}).get('mode')=='periodo_verificado')):
  status='implementada';reason='Evidencia patrimonial se activa por ConsultaTemporal común con sitiosForConsulta; la escena aporta énfasis, no vigencia. Los períodos describen evidencia, no aparición/desaparición de pueblos.';pending=[]
  evidence.append({'ruta':'frontend/src/domain/indigenous.ts','registro':'sitesForConsulta'})
 if kind=='event' and 'IN aún no consumido' in reason:
  v=next((v for v in T['acontecimientosVisuales'] if v['evento']==key),None)
  legacy=(E['events'][key].get('history') or {}).get('kind') in {'pacto','political-transition','separacion_institucional','organizacion_constitucional','reincorporacion_pactada','jurisdiction','administrative-reform','plan_legal','declaracion_juridica'}
  if (v and v['codigo']=='IN' and 'const visualPoints' in (R/ST).read_text()) or legacy:
   status='implementada';reason='Hecho institucional tiene clasificación explícita y ancla documentada; visualPoints/eventIconFor produce banderín diferenciado sin área territorial.';pending=[]
   evidence.append({'ruta':'frontend/src/story/EventIcons.tsx','registro':'eventIconFor / EventGlyph politico'})
  else:
   status='pendiente_por_metadatos';reason='Ficha y ancla sustentadas existentes, pero falta clasificación IN consumida para diferenciar el marcador institucional; no falta geometría.';pending=['Normalizar clasificación visual por ID según E19-VR, sin deducción del título']
 if I.get(id,{}).get('denied'):status='restringida_editorialmente';reason=I[id]['denied'];pending=[]
 row.update(estado=status,justificacion=reason,pendiente=pending,evidencia=evidence,sha256Editorial=I.get(id,{}).get('sha256'),publicacion='sin_aprobacion_real; requisitos/derechos/retenciones se verifican por unidad y hash',inspeccionVisualIndividual=False)
 return row
rows=[]
for n,l in enumerate(manual.read_text().splitlines(),1):
 p=[x.strip() for x in l.split('|')[1:-1]]
 if len(p)==6 and re.match(r'^(scene|event|child|point|place|paragraph|symbol|symbolcard|cultural|resource|epilogue|component):',p[0]):rows.append(record(dict(zip(['id','propuesta','certeza','vigenciaVisual','capa','condicion'],p),lineaManual=n)))
assert len(rows)==303 and len({x['id']for x in rows})==303
original=set(I)-{'component:territorios-historicos'};assert original=={x['id']for x in rows},(original-{x['id']for x in rows},{x['id']for x in rows}-original)
summary=dict(collections.Counter(x['estado']for x in rows))
out={'titulo':'Cobertura técnica303 E19-VR contra árbol F6B actual','fechaUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'criterio':'Clasificación de código y datos, no aprobación ni inspección visual individual. Cada fila conserva propuesta original; implementada requiere recurso consumido, no que una intención esté escrita. TX no es un faltante geométrico. Parciales/datos insuficientes se separan de retenciones. Relectura F6B de consumidores sitesForConsulta, visualPoints y EventIcons; las filas parciales restantes son limitaciones explícitas, no aprobaciones.','manualSHA256':hashlib.sha256(manual.read_bytes()).hexdigest(),'resumen':summary,'total':len(rows),'unidades':rows}
(O/'cobertura-303.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
text=['# Cobertura303 E19-VR: inspección focal F6B','','Clasificación del código/datos existentes. No son303 validaciones visuales ni aprobaciones. Matriz releída tras integración F1 y clasificación IN/AC de F6B. No equivale a validación visual individual.','', '| Estado | Unidades |','|---|---:|']+[f'|{k}|{v}|'for k,v in summary.items()]+['','|ID|Estado|Evidencia concreta|Justificación / pendiente|','|---|---|---|---|']
for r in rows:
 ev='; '.join(f"`{v['ruta']}`: {v['registro']}"for v in r['evidencia'][1:]);tx=r['justificacion']+(' Pendiente: '+'; '.join(r['pendiente']) if r['pendiente']else'');text.append(f"|{r['id']}|{r['estado']}|{ev.replace('|','/')}|{tx.replace('|','/')}|")
(O/'cobertura-303.md').write_text('\n'.join(text)+'\n');print(summary)

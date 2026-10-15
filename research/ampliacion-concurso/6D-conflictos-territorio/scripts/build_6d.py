#!/usr/bin/env python3
"""Build the 6D research package from frozen 5F/5H/6B review records.
Writes only to this 6D directory. No network access is used.
"""
import csv, hashlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parents[1]
F5 = ROOT / 'research/relato-historico-ampliado'
F5H = ROOT / 'research/contenido-editorial-v2'
F6B = ROOT / 'research/integracion-historica-concurso'

def read(p): return json.loads(p.read_text(encoding='utf-8'))
def write_json(p, obj): p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

line = read(F5/'timeline-ampliada.review.json')
battles = read(F5/'batallas-conflictos.review.json')
independence = read(F5/'independencia.review.json')
authority_data = read(F5/'autoridades.review.json')
authorities = {a['id']: a for a in authority_data['authorities']}
events5h = read(F5H/'events.review.json')
sources5h = read(F5H/'sources.review.json')
if isinstance(sources5h, dict): sources5h = sources5h.get('sources', [])
source_by_id = {s['id']: s for s in line['sources']}
source_by_id.update({s['id']: s for s in sources5h})

# Keep relevant 5F IDs. The original 5F objects are carried intact apart from
# explicit publicability and 6D provenance fields in this new review package.
selected = [e for e in line['events'] if e['id'] not in {'h01-virreinato','h02-intendencias','h21-cepeda-pilar','h27-caseros-acuerdo','h29-cepeda-flores','h35-territorios'}]
# h35 is the same underlying legal act as ley-1532-1884; keep the 5H ID.
ids5h = {'pacto-pilar-1820','tratado-cuadrilatero-1822','ley-fundamental-1825','acuerdo-san-nicolas-1852','constitucion-1853','pacto-flores-1859','ley-28-1862','ley-947-1878','ley-1532-1884','ley-14037-1951','ley-14408-1955','ley-23775-1990'}
selected5h = [e for e in events5h if e['id'] in ids5h]

# Two new records, each anchored in the specific cited institutional source.
new_events = [
  {
    'id':'6d-invasiones-britanicas-1806', 'title':'Primera invasión británica y reconquista de Buenos Aires',
    'date':{'start':'1806-06-25','end':'1806-08-12','precision':'intervalo; rendición el 12 de agosto'},
    'context':'La ocupación británica de Buenos Aires se produjo en el marco de la guerra anglo-española y de una expedición dirigida desde el Atlántico Sur. El virrey Rafael de Sobremonte se retiró hacia Córdoba; fuerzas locales y milicias, con Santiago de Liniers, Martín de Álzaga y Juan Martín de Pueyrredón en papeles distintos, recuperaron la ciudad.',
    'actors':['Rafael de Sobremonte','William Carr Beresford','Home Popham','Santiago de Liniers','Martín de Álzaga','Juan Martín de Pueyrredón','Cabildo de Buenos Aires'],
    'authorities':'Virreinato del Río de la Plata; Cabildo de Buenos Aires; autoridad militar británica de ocupación.',
    'location':{'named':'Buenos Aires; desembarco de 1806 referido por la fuente oficial a Quilmes; acciones posteriores en la ciudad','coordinates':None,'status':'topónimo corroborado, punto de combate no geolocalizado'},
    'consequence':'La fuente institucional documenta rendición británica y recuperación de Buenos Aires el 12 de agosto. La destitución de Sobremonte y la elección de Liniers como virrey pertenecen al proceso político de 1807, no se atribuyen como consecuencia inmediata única de este combate. La capacidad de movilización local es relevante; no equivale todavía a independencia.',
    'sources':[{'id':'web-invasiones-1806','locator':'párrafos: desembarco y ocupación; organización de milicias; rendición del 12 de agosto; autoridad del Cabildo.'},{'id':'web-agn-invasiones','locator':'descripción del fondo: informes de Pueyrredón, Beresford, Sobremonte y croquis; pista de documentación primaria, no consulta de los originales.'}],
    'status':'corroborado con alcance acotado; contraste historiográfico y de fuentes primarias pendiente', 'sourcePhase':'6D','publicable':False
  },
  {
    'id':'6d-defensa-buenos-aires-1807','title':'Segunda invasión británica y defensa de Buenos Aires',
    'date':{'start':'1807-07-05','end':'1807-07-07','precision':'intervalo de combate según fuente institucional'},
    'context':'Tras la toma británica de Montevideo, la expedición de John Whitelocke avanzó hacia Buenos Aires. La defensa urbana fue encabezada por milicias, entre ellas el Regimiento de Patricios; la fuente registra el combate del 5 al 7 de julio y la rendición británica posterior.',
    'actors':['John Whitelocke','Santiago de Liniers','Cornelio Saavedra','Regimiento de Patricios','Cabildo de Buenos Aires'],
    'authorities':'Virreinato del Río de la Plata; Cabildo de Buenos Aires; mando expedicionario británico.',
    'location':{'named':'Buenos Aires; llegada británica a Ensenada de Barragán en junio de 1807','coordinates':None,'status':'topónimos corroborados, trayectoria y puntos de combate no geolocalizados'},
    'consequence':'La fuente documenta el rechazo del intento de ocupación y la rendición del mando británico. El desplazamiento del poder político local y la crisis de autoridad virreinal deben narrarse con fuentes adicionales; no se deriva aquí una causalidad lineal hacia Mayo.',
    'sources':[{'id':'web-defensa-1807','locator':'entradilla: 5–7 de julio; llegada a Miserere; defensa urbana y resultado.'},{'id':'web-invasiones-1806','locator':'sección segunda expedición; desembarco en Montevideo, llegada a Ensenada de Barragán y cambio de autoridad virreinal en 1807.'}],
    'status':'corroborado con alcance acotado; rendición y secuencia política requieren cotejo documental adicional', 'sourcePhase':'6D','publicable':False
  }
]

# The battle catalogue remains a subordinate expansion keyed by its original 5F
# IDs; it never re-emits an h-event as a second event.
main_titles = {e['id']: e['title'] for e in selected}
battle_expansions=[]
for b in battles['battles']:
    link = None
    for eid,title in main_titles.items():
        terms = [b['title'].lower().split()[0]]
        if any(t in title.lower() for t in terms) or b['id'] in {'b-suipacha','b-huaqui','b-vilcapugio','b-ayohuma','b-sipe-sipe'} and eid=='h05-primer-norte' or b['id']=='b-chacabuco' and eid=='h19-andes' or b['id'] in {'b-cancha-rayada','b-maipu'} and eid=='h20-maipu' or b['id']=='b-cepeda-1820' and eid=='h21-cepeda-pilar' or b['id']=='b-caseros' and eid=='h27-caseros-acuerdo' or b['id']=='b-cepeda-1859' and eid=='h29-cepeda-flores' or b['id']=='b-pavon' and eid=='h30-pavon-mitre':
            link=eid; break
    battle_expansions.append({'id':b['id'],'title':b['title'],'parentEventId':link,'relatedEventIds':b.get('eventIds',[]),'date':b.get('date'),'context':b.get('pendientes',[]),'claims':b.get('claims',[]),'actors':b.get('actores',[]),'location':b.get('location'),'sources':b.get('fuentes',[]),'status':b.get('estado') or b.get('reviewStatus') or 'en_revision','territorialNote':{'namedPlace':b.get('namedPlace'),'currentTerritory':b.get('currentTerritory'),'insideCurrentArgentina':b.get('insideCurrentArgentina'),'coordinates':b.get('coordenadas')},'sourcePhase':'5F/batallas-conflictos.review.json','publicable':False})

# Merge the five reusable legal candidates; preserve their source IDs and the
# source records' reservations. Do not include duplicate h35.
all_events=[]
for e in selected:
    all_events.append({'id':e['id'],'title':e['title'],'date':e.get('actDate'),'context':e.get('summary'),'actors':[{'id':aid,'name':authorities.get(aid,{}).get('nombre',aid),'role':authorities.get(aid,{}).get('cargo'),'institution':authorities.get(aid,{}).get('institucion'),'territorialScope':authorities.get(aid,{}).get('ambitoTerritorial')} for aid in e.get('authorityIds',[])],'location':e.get('location'),'consequence':next((c['text'] for c in e.get('claims',[]) if 'consecuencia' in c.get('id','')),None),'claims':e.get('claims',[]),'sourceIds':e.get('sourceIds',[]),'reviewStatus':e.get('reviewStatus'),'validation':e.get('validation'),'provisional':e.get('provisional',True),'sourcePhase':'5F/timeline-ampliada.review.json','publicable':False,'canonicalSourceRecord':e})
for e in selected5h:
    all_events.append({'id':e['id'],'title':e['title'],'date':e.get('actDate'),'context':e.get('summary'),'actors':e.get('editorial',{}).get('actores',[]),'location':e.get('location'),'consequence':e.get('editorial',{}).get('explicacionAmpliada'),'claims':e.get('editorial',{}).get('fuentes',[]),'sourceIds':e.get('sourceIds',[]),'reviewStatus':e.get('reviewStatus'),'validation':e.get('validation'),'provisional':e.get('provisional',True),'sourcePhase':'5H/events.review.json; snapshot 6B','publicable':False,'canonicalSourceRecord':e})
all_events.extend(new_events)
def chronology_key(e):
    d=e.get('date') or {}
    if d.get('year') is not None:
      return (int(d['year']),int(d.get('month') or 0),int(d.get('day') or 0),e['id'])
    start=d.get('start','9999')
    try:
      y,m,day=start.split('-')[:3]
      return (int(y),int(m),int(day),e['id'])
    except (ValueError,AttributeError): return (9999,0,0,e['id'])
all_events.sort(key=chronology_key)

# Source catalogue is the precise union referenced by the reused records plus
# the additional primary/institutional pointers documented during 6D.
needed=set()
for e in all_events:
    needed.update(e.get('sourceIds',[]))
    for c in e.get('claims',[]) or []:
        for ref in c.get('fuentes',[]) if isinstance(c,dict) else []: needed.add(ref.get('sourceId'))
        if isinstance(c,dict):
            for ref in c.get('sources',[]): needed.add(ref.get('id') or ref.get('sourceId'))
for b in battle_expansions:
    for ref in b.get('sources',[]): needed.add(ref.get('sourceId'))
extra = {
 'web-invasiones-1806':{'title':'Las invasiones británicas (1806 y 1807)','url':'https://www.argentina.gob.ar/node/469211','reading':'web search result content read','locator':'desembarco/ocupación de 1806; actores; reconquista; Cabildo y autoridad virreinal en 1807; segunda expedición.' ,'rights':'Referencia y paráfrasis; derechos de la página e imágenes no evaluados.'},
 'web-agn-invasiones':{'title':'Archivo General de la Nación: fondos privados, tomo II (documentos sobre las Invasiones Inglesas)','url':'https://www.argentina.gob.ar/sites/default/files/archivosprivadostomoii_0.pdf','reading':'extracto institucional localizado; el PDF y los originales enumerados no se consultaron en 6D','locator':'descripción del fondo: informes de Pedro Arce, Pueyrredón (Perdriel, 1/8/1806), Beresford, Sobremonte y Whitelocke; referencias a croquis de movimientos.','rights':'Documento de archivo: derechos de reproducción de cada pieza deben verificarse; aquí solo se referencia el catálogo.'},
 'web-defensa-1807':{'title':'5 de julio: La Defensa de Buenos Aires','url':'https://www.argentina.gob.ar/noticias/5-de-julio-la-defensa-de-buenos-aires','reading':'extracto institucional leído','locator':'combates entre 5 y 7 de julio de 1807; Miserere; milicias; resultado de la defensa.','rights':'Referencia y paráfrasis; derechos de la página e imágenes no evaluados.'}
}
for k in extra: needed.add(k)
source_rows=[]
for sid in sorted(x for x in needed if x):
    s=source_by_id.get(sid)
    if s:
      reading=s.get('reading',{}); source_rows.append({'id':sid,'title':s.get('title') or s.get('name') or sid,'url':s.get('url',''),'locator':reading.get('locator','') if isinstance(reading,dict) else '', 'reading_status':reading.get('degree','') if isinstance(reading,dict) else '', 'reading_method':reading.get('method','') if isinstance(reading,dict) else '', 'rights':(s.get('rights',{}).get('note') if isinstance(s.get('rights'),dict) else s.get('license',{}).get('note')) or 'Derechos de la obra y sus componentes por verificar; consultar la ficha 5F/5H original.', 'source_phase':'5F' if sid in source_by_id and sid not in {x['id'] for x in sources5h} else '5H/6B'})
    elif sid in extra:
      source_rows.append({'id':sid,'title':extra[sid]['title'],'url':extra[sid]['url'],'locator':extra[sid]['locator'],'reading_status':extra[sid]['reading'],'reading_method':'web research','rights':extra[sid]['rights'],'source_phase':'6D'})
# add rows from sources referenced exclusively by 5H records
for e in selected5h:
    for sid in e.get('sourceIds',[]):
      if sid not in {r['id'] for r in source_rows} and sid in source_by_id:
        s=source_by_id[sid]; rd=s.get('reading',{}); source_rows.append({'id':sid,'title':s.get('title') or sid,'url':s.get('url',''),'locator':rd.get('locator','') if isinstance(rd,dict) else '', 'reading_status':rd.get('degree','') if isinstance(rd,dict) else '', 'reading_method':rd.get('method','') if isinstance(rd,dict) else '', 'rights':'Derechos y condiciones de uso según fuente original; ver registro 5H.','source_phase':'5H'})

# Include provenance cited by authority cards, which are embedded with reused events.
for e in selected:
  for aid in e.get('authorityIds',[]):
    for ref in authorities.get(aid,{}).get('fuentes',[]):
      sid=ref.get('sourceId')
      if sid and sid not in {r['id'] for r in source_rows} and sid in source_by_id:
        q=source_by_id[sid]; rd=q.get('reading',{}); source_rows.append({'id':sid,'title':q.get('title') or sid,'url':q.get('url',''),'locator':ref.get('locator') or (rd.get('locator','') if isinstance(rd,dict) else ''),'reading_status':rd.get('degree','') if isinstance(rd,dict) else '', 'reading_method':rd.get('method','') if isinstance(rd,dict) else '', 'rights':'Derechos de la obra y sus componentes por verificar; ver el registro original 5F.','source_phase':'5F/autoridades'})
# Preserve every sourceId embedded in the canonical snapshots, including
# retired/traceability references that are not part of the event's live claims.
def visit(node):
    if isinstance(node,dict):
      yield node
      for v in node.values(): yield from visit(v)
    elif isinstance(node,list):
      for v in node: yield from visit(v)
for obj in all_events + battle_expansions:
  for node in visit(obj):
    sid=node.get('sourceId')
    if sid and sid not in {r['id'] for r in source_rows} and sid in source_by_id:
      q=source_by_id[sid]; rd=q.get('reading',{}); source_rows.append({'id':sid,'title':q.get('title') or sid,'url':q.get('url',''),'locator':node.get('locator') or (rd.get('locator','') if isinstance(rd,dict) else ''),'reading_status':rd.get('degree','') if isinstance(rd,dict) else '', 'reading_method':rd.get('method','') if isinstance(rd,dict) else '', 'rights':'Derechos de la obra y sus componentes por verificar; ver el registro original 5F/5H.','source_phase':'5F/5H'})
source_rows.sort(key=lambda x:x['id'])

pkg={'schemaVersion':'6D-review-1','generatedOn':'2026-10-15','provisional':True,'reviewStatus':'en_revision','publicationEligible':False,'scope':{'start':'1806','end':'comienzos del siglo XX; incluye hitos posteriores necesarios para explicar el régimen territorial vigente','note':'La secuencia reutiliza candidatos 5F/5H sin promoverlos. Las extensiones nuevas de 6D son únicamente las dos invasiones/reconquista.'},'eventCount':len(all_events),'events':all_events,'battleExpansions':battle_expansions,'independenceSections':independence.get('sections',[]),'reusedIds':{'5F':[e['id'] for e in selected],'5H':[e['id'] for e in selected5h],'6B_snapshotEvents':[e['id'] for e in read(F6B/'paquete/events-review.json')],'notRepeated':['h21-cepeda-pilar — hechos específicos conservados como b-cepeda-1820 y pacto-pilar-1820','h27-caseros-acuerdo — hechos específicos conservados como b-caseros y acuerdo-san-nicolas-1852','h29-cepeda-flores — hechos específicos conservados como b-cepeda-1859 y pacto-flores-1859','h35-territorios — misma Ley 1532; conserva la ficha específica 5H ley-1532-1884'],'excluded5F':['h01-virreinato','h02-intendencias — contexto anterior a la ventana; no se duplica; antecedentes explicados en informe'],'excluded5H':['alzamiento-diaguita-1630','ordenanza-intendentes-1782']},'excludedStatus':{'salinas-grandes-1841':'Sigue excluido/condicionado según 5C, 5H y 6B; no promovido.','ley-954-patagonia':'Candidato excluido en 5C; no se reconstruye como frontera.','OHM_pre_1884':'Rechazado en 5G; no usado ni incluido.','historic_polygons':'Ningún polígono histórico nuevo.'},'events':all_events}
write_json(OUT/'eventos.candidatos.json',pkg)
# Empty GeoJSON is intentional: source phases report no verified event coordinates.
write_json(OUT/'localizaciones.geojson',{'type':'FeatureCollection','name':'6D localizaciones verificadas','features':[]})
with (OUT/'fuentes.csv').open('w',encoding='utf-8',newline='') as f:
    w=csv.DictWriter(f,fieldnames=['id','title','url','locator','reading_status','reading_method','rights','source_phase']); w.writeheader(); w.writerows(source_rows)
# Reproducibility manifest for source snapshots and locally downloaded evidence.
manifest={'note':'No historical map, image, or geographic boundary file was downloaded or reused in 6D. The source texts are cited by URL; existing local evidence remains in its source phase. Hashes are of frozen input snapshots, not claims of copyright clearance.','downloads':[],'inputSha256':{}}
for p in [F5/'timeline-ampliada.review.json',F5/'batallas-conflictos.review.json',F5/'independencia.review.json',F5H/'events.review.json',F5H/'sources.review.json',F6B/'paquete/manifest.json']:
    manifest['inputSha256'][str(p.relative_to(ROOT))]=hashlib.sha256(p.read_bytes()).hexdigest()
write_json(OUT/'recursos/manifest.json',manifest)
(OUT/'recursos/README.md').write_text('# Recursos y descargas\n\nNo se descargan ni redistribuyen mapas, ilustraciones o geometrías en esta fase. Los documentos históricos y normas se enlazan desde `fuentes.csv`; sus URL, localizadores, grados reales de lectura y reservas de derechos quedan registrados allí.\n\n`manifest.json` fija SHA-256 de los snapshots locales 5F, 5H y 6B empleados para reproducibilidad. No significa que esos archivos tengan licencia de redistribución. No se utilizaron las geometrías OHM rechazadas en 5G ni ilustraciones para derivar fronteras.\n',encoding='utf-8')
print(f'Built {len(all_events)} events, {len(battle_expansions)} battle expansions, {len(source_rows)} sources')

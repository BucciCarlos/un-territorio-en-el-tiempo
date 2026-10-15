#!/usr/bin/env python3
"""6I: solo selección 6G; sin red, sin escrituras en otras fases."""
import csv,hashlib,json,zipfile,xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1];REPO=ROOT.parents[2];B=ROOT.parent
FECHA='2026-10-15'
def load(p):return json.loads(p.read_text())
def save(n,x): (ROOT/n).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
for f in load(ROOT/'insumos.sha256.json')['archivos']:
    if hashlib.sha256((REPO/f['ruta']).read_bytes()).hexdigest()!=f['sha256']:raise SystemExit('Insumo cambió; revisar sin sobrescribirlo: '+f['ruta'])
g=load(B/'6G-direccion-narrativa/cronologia-maestra.json'); scenes=g['scenes']+g['malvinasNestedScenes']
files={'6C':('6C-origenes-colonias','eventos.candidatos.json','events'),'6D':('6D-conflictos-territorio','eventos.candidatos.json','events'),'6E':('6E-malvinas','cronologia.candidata.json','eventos'),'6F':('6F-simbolos-cultura','eventos.candidatos.json','eventos')}
events={}; origins={}
for pkg,(folder,file,key) in files.items():
    path=B/folder/file
    for i,e in enumerate(load(path)[key]):events[pkg+':'+e['id']]=e;origins[pkg+':'+e['id']]={'ruta':str(path.relative_to(REPO)),'jsonPointer':f'/{key}/{i}'}
for i,e in enumerate(load(REPO/'research/contenido-editorial-v2/events.review.json')):
    events['5H:'+e['id']]=e;origins['5H:'+e['id']]={'ruta':'research/contenido-editorial-v2/events.review.json','jsonPointer':f'/{i}'}
sources={}
def src(id,title,author,url,reading,locator,license,limit,kind='referencia'):
    sources[id]={'id':id,'titulo':title,'autor':author,'url':url,'lectura':reading,'localizador':locator,'licencia':license,'limite':limit,'tipo':kind,'consulta6I':FECHA}
src('GEOREF','Localidades: centroides actuales','Servicio Georef','https://apis.datos.gob.ar/georef/api/localidades?max=5000','datos_descargados','recursos/georef-localidades.json: id','CC BY 4.0','Centroides actuales, no sitios históricos. Atribuir Servicio Georef – argentina.gob.ar/georef. Selección y rótulos modificados.','cartografia_oficial')
src('GEOREF-PROV','Provincias: centroides actuales','Servicio Georef','https://apis.datos.gob.ar/georef/api/provincias?max=30','datos_descargados','recursos/georef-provincias.json: id','CC BY 4.0','Solo respaldo administrativo contemporáneo; ninguna geometría provincial se utiliza.','cartografia_oficial')
src('GEOREF-LIC','Condiciones de uso y licencia','Servicio Georef','https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia','texto_principal','Atribución, modificaciones y CC BY 4.0','CC BY 4.0','Licencia no acredita exactitud histórica ni autoriza tergiversar el dato.','licencia')
for code in ['AR','CL','FK','GS','BO','PY']:
    src('GN-'+code,'Extracto '+code,'GeoNames y colaboradores','https://download.geonames.org/export/dump/'+code+'.zip','datos_descargados','recursos/geonames-'+code+'.zip: geonameid','CC BY 4.0','Topónimos actuales o regiones aproximadas, sin garantía métrica. FK/GS no expresan reconocimiento soberano.','gazetteer')
src('GN-LIC','Readme export GeoNames','GeoNames','https://download.geonames.org/export/dump/readme.txt','texto_completo','Licencia y columnas latitude/longitude WGS84','CC BY 4.0','Mantener atribución; decimales no son exactitud.','licencia')
src('OSM-LIC','Copyright and License','OpenStreetMap Foundation','https://www.openstreetmap.org/copyright','parcial','Licensing; attribution','ODbL 1.0','Dato derivado OSM separado por componente; atribución y obligaciones de base derivada antes de distribuir.','licencia')
src('OSM-CASA','Casa Histórica, way 87896967','OpenStreetMap y colaboradores','https://api.openstreetmap.org/api/0.6/way/87896967/full','datos_descargados','way id/version/tags y nodos; recursos/osm-casa-tucuman.xml','ODbL 1.0','Centro del bbox del edificio actual calculado, no coordenada del salón de 1816. No se heredan fotos ni horarios.','cartografia_colaborativa')
src('OSM-SFV','Parque Santa Fe la Vieja, relation 8319271','OpenStreetMap y colaboradores','https://nominatim.openstreetmap.org/search?q=Parque+Arqueol%C3%B3gico+Santa+Fe+la+Vieja%2C+Cayast%C3%A1%2C+Argentina&format=jsonv2&limit=3','datos_descargados','relation 8319271 en osm-santa-fe-vieja.json; tags en osm-santa-fe-vieja.xml','ODbL 1.0','Punto representativo del parque; no plaza fundacional ni perímetro colonial. No se exporta el contorno.','cartografia_colaborativa')
src('OSM-IBATIN','Búsqueda Ibatín, homónimos','OpenStreetMap y colaboradores','https://nominatim.openstreetmap.org/search?q=Ibat%C3%ADn%2C+Tucum%C3%A1n%2C+Argentina&format=jsonv2&limit=3','datos_descargados','recursos/osm-ibatin.json','ODbL 1.0','Resultados dwelling/residential no prueban el sitio arqueológico: no usados como coordenadas del evento.','consulta_descartada')
src('SF-PARQUE','Parque Arqueológico Santa Fe la Vieja','Ministerio de Cultura de Santa Fe','https://www.santafecultura.gob.ar/espacio/parque-arqueologico-y-museo-de-sitio-santa-fe-la-vieja/','parcial','Descripción del asiento fundacional y dirección RP1 km78','Reproducción no revisada; solo hechos y paráfrasis','Fundación del parque/museo 1973 no es fecha de fundación de la ciudad 1573.','oficial_patrimonial')
src('SF-RUINAS','Ruinas de Cayastá','Comisión Nacional de Monumentos, Argentina','https://www.argentina.gob.ar/node/417924','texto_principal','Fundación, traslado gradual 1651–1660 y museo de sitio','Reproducción no revisada; solo hechos y paráfrasis','No adoptar lenguaje colonial sobre pueblos como descripción neutral.','oficial_patrimonial')
src('CASA-HIST','Casa Histórica de Tucumán: edificio y Congreso','Secretaría de Cultura de la Nación','https://www.argentina.gob.ar/node/506983','texto_principal','9/7/2026: Salón de la Jura, demolición parcial y reconstrucción','Reproducción no revisada; solo hechos y paráfrasis','Documenta sede; edificio actual parcialmente reconstruido. No ubica exactamente todos los muebles, sesiones o firmas.','oficial_patrimonial')
src('SF-13434','Ley 13.434: protección del sitio Sancti Spíritu','Provincia de Santa Fe','https://www.santafe.gob.ar/boletinoficial/ver.php?seccion=13-11-2014ley13434-2014.html','texto_completo','Arts.1–2, coordenadas y Red Geodésica Provincial POSGAR94','Referencia y paráfrasis de norma; sin copiar plano','Vértices del área de protección, no del fuerte. Mantener POSGAR94; no asumir conversión a WGS84. El art.2 repite rótulo Suroeste.','norma_primaria')
src('SF-FECHA','Conmemoración de Sancti Spíritu','Gobierno de Santa Fe','https://www.santafe.gov.ar/noticias/noticia/283277/','parcial','Nota del 9/6/2025: 9 de junio de 1527','Referencia y paráfrasis','Contradice 9 de mayo de 6C. No resuelve por sí sola fecha primaria de fundación.','oficial')
src('TUC-IBATIN','Parque provincial y museo Ibatín','Ente Tucumán Turismo','https://www.tucumanturismo.gob.ar/articulos/articulo/990/parque-provincial-y-museo-arqueologico-a-cielo-abierto-ibatin','texto_principal','Asiento 1565–1685 en Monteros; restos de plaza/cabildo','Reproducción no revisada; solo hechos y paráfrasis','No confundir sitio con ciudad actual de San Miguel. No publica aquí coordenada geodésica del sitio.','oficial_patrimonial')
src('IBATIN-ACA','Prospección geoeléctrica en la antigua ciudad de Ibatín','Revista de Arqueología Histórica Argentina y Latinoamericana, autores del artículo','https://rdahayl.org/index.php/rdahayl/article/download/293/480/2568?inline=1','parcial','Introducción y metodología de prospección de estructuras','Obra sin licencia revisada; solo referencia','Plano de estructuras no se digitaliza; no adoptar coordenadas de otra fuente como si procedieran del artículo.','academica')
src('CH-MAIPU','Batallas durante Reconquista y Patria Nueva','Biblioteca Nacional de Chile / Memoria Chilena','https://www.memoriachilena.gob.cl/602/w3-article-100852.html','extracto_indexado','Maipú, 5/4/1818, cerrillos','Referencia y paráfrasis; mapas no reutilizados','Solo respaldo regional; el punto actual de Maipú no es campo de batalla.','oficial_biblioteca')
src('PILAR-TEXTO','Pacto del Pilar','UNNE, transcripción del instrumento','https://hum.unne.edu.ar/academica/departamentos/historia/catedras/hist_argen_indep/pactos_trat_acuer/pacto_pilar.pdf','extracto_indexado','Fórmula final: Capilla del Pilar, 23/2/1820','Referencia y paráfrasis','Lugar nombrado no determina coordenada del edificio de firma.','documento_transcrito')
src('ACUERDO-CASA','Casa del Acuerdo de San Nicolás','Comisión Nacional de Monumentos','https://www.argentina.gob.ar/node/433691','extracto_indexado','Casa de Alurralde, museo actual','Referencia y paráfrasis','Se conserva centro de ciudad contextual; no se añade coordenada del edificio sin fuente cartográfica.','oficial_patrimonial')
src('PAVON-ACA','Cohetes Congreve en el campo de Pavón (2023)','Juan B. Leoni y Diana S. Tamburini, CONICET/UNR','https://ri.conicet.gov.ar/bitstream/handle/11336/234481/CONICET_Digital_Nro.c7b96cac-9697-439f-9474-cc1344333ec8_B.pdf?isAllowed=y&sequence=2','parcial','p.131 resumen y p.132 introducción: campo cercano a Rueda','Referencia y paráfrasis; no reproducir mapas ni figuras','Rueda es localidad vecina; centroide actual no es campo de batalla ni hallazgo.','academica')
# Catálogo heredado: no convertir una lectura de otra fase en consulta nueva.
raw={}; malformed=[]
for pkg,(folder,_,_) in files.items():
    with (B/folder/'fuentes.csv').open(newline='') as f:
        for row in csv.DictReader(f):
            raw[pkg+':'+row['id']]=row
            if None in row:malformed.append(pkg+':'+row['id'])
for row in load(REPO/'research/contenido-editorial-v2/sources.review.json'):raw['5H:'+row['id']]=row
wanted_sources={(r['package']+':'+sid) for s in scenes for r in s['eventRefs'] for sid in r.get('sourceIds',[])}
for sid in sorted(wanted_sources):
    row=raw.get(sid,{})
    src(sid,row.get('titulo',row.get('title',sid)),row.get('autor',row.get('autor_editor',row.get('author',row.get('autor_o_institucion','Ver ficha original')))),row.get('url',row.get('URL','')), 'heredada_no_reconsultada',str(row.get('localizador',row.get('locator',row.get('localizador_usado','Ver original por id')))), 'No heredar autorización de reproducción', 'Fila CSV original desalineada; cotejar fuente original.' if sid in malformed else 'Lectura/certeza/derechos de la fase original no promovidos.','referencia_heredada')
geo={a['id']:a for a in load(ROOT/'recursos/georef-localidades.json')['localidades']}
gn={}
for code in ['AR','CL','FK','GS','BO','PY']:
    with zipfile.ZipFile(ROOT/'recursos'/('geonames-'+code+'.zip')) as z:gn[code]={a[0]:a for l in z.read(code+'.txt').decode().splitlines() if (a:=l.split('\t'))}
features=[]
def point(id,name,xy,clase,source,locator,method,justification,license,attribution,confidence='media',detail=None):
    p={'id':id,'nombre':name,'clase':clase,'fuenteCoordenadas':source,'localizador':locator,'metodo':method,'justificacion':justification,'confianza':confidence,'precision':'escala_de_sitio_no_punto_del_acto' if clase=='emplazamiento_comprobado' else 'regional_no_delimita_extension' if clase=='region_aproximada' else 'ciudad_o_toponimo_actual','errorMetros':None,'crs':'OGC:CRS84; longitud, latitud WGS84','licencia':license,'atribucion':attribution,'publicable':False,'revisionHumana':'pendiente','marcadorDeAcontecimientoPermitido':False,'destinoCamaraCandidato':True,'escenas':[],'detalle':detail or {}}
    features.append({'type':'Feature','id':id,'geometry':{'type':'Point','coordinates':xy},'properties':p})
def city(id,gid):
    a=geo[gid];point(id,a['nombre']+' — referencia actual',[a['centroide']['lon'],a['centroide']['lat']],'referencia_contextual','GEOREF','id='+gid,'centroide_oficial_actual_sin_transformar','Ciudad actual para orientación; no ubicación exacta de fundación, combate, sesión o firma.','CC BY 4.0','Servicio Georef – argentina.gob.ar/georef; selección de registros y campos editoriales añadidos.',detail={'idGeoref':gid,'provincia':a['provincia'],'categoria':a.get('categoria')})
for id,gid in [('gaboto','82105120'),('cayasta','82035010'),('santiago','86049110'),('cordoba','14014010'),('mendoza','50007010'),('san-juan','70028010'),('salta','66028050'),('corrientes','18021020'),('jujuy','38021060'),('tucuman','90084010'),('rosario','82084270'),('san-lorenzo','82119130'),('pilar','06638040'),('santa-fe','82063170'),('san-nicolas','06763050'),('buenos-aires','02014010'),('flores','0204901002'),('ushuaia','94015020')]:
    if id=='flores':
        a=next(a for a in geo.values() if a['nombre']=='Flores' and a['provincia']['id']=='02');gid=a['id']
    city(id,gid)
city('rueda','82028180')
def gp(id,code,gid,name,clase):
    a=gn[code][gid];point(id,name,[float(a[5]),float(a[4])],clase,'GN-'+code,code+'.txt geonameid='+gid,'punto_de_gazetteer_no_reconstruccion','Referencia geográfica del proveedor, sin reconstrucción de actos ni contornos históricos.','CC BY 4.0','GeoNames y colaboradores — geonames.org, CC BY 4.0; selección y rótulos del proyecto.',detail={'geonameid':gid,'nombreProveedor':a[1],'codigoRasgo':a[7]})
gp('argentina','AR','3865483','Referencia geográfica amplia del territorio argentino actual','region_aproximada')
gp('patagonia','AR','3841798','Patagonia — referencia regional parcial, sin control histórico','region_aproximada')
gp('pampas','AR','3842181','Pampas — referencia regional, sin límites históricos','region_aproximada')
gp('bolivia','BO','3923057','Bolivia actual — contexto del Alto Perú, sin límites históricos','region_aproximada')
gp('paraguay','PY','3437598','Paraguay actual — referencia parcial del teatro regional','region_aproximada')
gp('maipu-chile','CL','3880980','Maipú (Chile) — ciudad actual, no campo de batalla','referencia_contextual')
for id,code,gid,name,cl in [('malvinas','FK','3427040','Malvinas — punto físico del archipiélago','region_aproximada'),('puerto-soledad','FK','3426791','Puerto Soledad / Port Louis — topónimo actual','referencia_contextual'),('egmont','FK','3831829','Egmont — ruinas del gazetteer, precisión histórica pendiente','referencia_contextual'),('stanley','FK','3426691','Puerto Argentino / Stanley — localidad, no desembarco','referencia_contextual'),('san-carlos','FK','3426739','San Carlos Water — referencia de bahía','referencia_contextual'),('darwin','FK','3427086','Darwin — pueblo, NO cementerio','referencia_contextual'),('goose-green','FK','3426996','Pradera del Ganso / Goose Green — pueblo','referencia_contextual'),('grytviken','GS','3426466','Grytviken — localidad','referencia_contextual'),('georgia','GS','3426223','Georgia del Sur — punto insular','region_aproximada'),('sandwich','GS','3426222','Sandwich del Sur — punto del grupo','region_aproximada')]:gp(id,code,gid,name,cl)
# El sitio se comprueba con fuente patrimonial; la coordenada solo representa el inmueble actual.
x=ET.parse(ROOT/'recursos/osm-casa-tucuman.xml').getroot();w=x.find('way');tags={a.get('k'):a.get('v') for a in w.findall('tag')}
assert w.get('id')=='87896967' and tags['name']=='Casa Histórica de la Independencia'
nodes={n.get('id'):[float(n.get('lon')),float(n.get('lat'))] for n in x.findall('node')};xy=[nodes[n.get('ref')] for n in w.findall('nd')];center=[(min(a[i] for a in xy)+max(a[i] for a in xy))/2 for i in [0,1]]
point('casa-tucuman','Casa Histórica: sede documentada del Congreso',center,'emplazamiento_comprobado','OSM-CASA','way/87896967 version '+w.get('version'),'centro_del_bbox_de_edificio_actual','CASA-HIST documenta que el salón del Congreso se conserva dentro de un edificio parcialmente reconstruido. Centro cartográfico del edificio, no lugar de una firma.','ODbL 1.0','© OpenStreetMap contributors; openstreetmap.org/copyright; punto derivado ODbL 1.0.','alta_en_identidad_del_sitio_media_en_coordenada',{'fuenteHistorica':'CASA-HIST','versionOSM':w.get('version'),'timestampOSM':w.get('timestamp')})
a=load(ROOT/'recursos/osm-santa-fe-vieja.json')[0];assert a['osm_id']==8319271
point('santa-fe-vieja','Santa Fe la Vieja: parque sobre el asiento histórico',[float(a['lon']),float(a['lat'])],'emplazamiento_comprobado','OSM-SFV','relation/8319271, resultado Nominatim fijado','punto_representativo_del_parque_arqueologico','SF-PARQUE y SF-RUINAS identifican el asiento histórico; OSM identifica el mismo parque. No es un punto de plaza, acta ni edificio colonial particular.','ODbL 1.0','© OpenStreetMap contributors; openstreetmap.org/copyright; punto representativo ODbL 1.0.','alta_en_identidad_del_sitio_media_en_coordenada',{'fuenteHistorica':'SF-PARQUE','fuenteContraste':'SF-RUINAS'})
by={f['id']:f for f in features}
# Asignaciones SOLO a eventos seleccionados por 6G. Los vacíos se registran sin inferir un punto.
assign={}
def link(pkg,ids,places,note='Referencia contextual; no punto exacto del acontecimiento.'):
    for id in ids.split('|'):assign[pkg+':'+id]=(places,note)
for id,p in [('precolonial-diversity',['argentina']),('sancti-spiritu-1527',['gaboto']),('santiago-del-estero-1553',['santiago']),('santa-fe-1573',['santa-fe-vieja','santa-fe']),('mendoza-1561',['mendoza']),('san-juan-1562',['san-juan']),('cordoba-1573',['cordoba']),('salta-1582',['salta']),('corrientes-1588',['corrientes']),('jujuy-1593',['jujuy']),('mayo-1810-threshold',['buenos-aires'])]:link('6C',id,p)
link('6D','6d-invasiones-britanicas-1806|6d-defensa-buenos-aires-1807|h04-mayo|h28-dos-organizaciones|h33-capital',['buenos-aires'])
for id,p in [('h07-exodo',['jujuy']),('h08-tucuman',['tucuman']),('h10-san-lorenzo',['san-lorenzo']),('h11-salta',['salta']),('h16-congreso',['casa-tucuman']),('h17-independencia',['casa-tucuman']),('h19-andes',['mendoza']),('h20-maipu',['maipu-chile']),('h22-autonomias',['santiago']),('pacto-pilar-1820',['pilar']),('h25-pacto-federal',['santa-fe']),('acuerdo-san-nicolas-1852',['san-nicolas']),('constitucion-1853',['santa-fe']),('pacto-flores-1859',['flores'])]:link('6D',id,p)
link('6D','h32-conquista',['pampas','patagonia'],'Encuadres regionales parciales, no frentes, extensión total de campañas ni control efectivo. No cubrir el Chaco con estos puntos.')
link('6D','h12-reveses',['bolivia'],'Región de la actual Bolivia; no coordenadas de Vilcapugio o Ayohuma ni representación del Alto Perú completo.')
link('6D','h31-paraguay',['paraguay'],'País actual como orientación parcial; no extensión del teatro de guerra ni sus fronteras decimonónicas.')
link('6D','h30-pavon-mitre',['rueda'],'PAVON-ACA sitúa el campo en terrenos cercanos a Rueda. Centroide de Rueda contextual, no campo de batalla; no usar homónimo Pavón de Buenos Aires.')
link('6F','bandera-belgrano-rosario-1812',['rosario'],'Rosario actual; no sustituye coordenadas de las baterías ni del primer izamiento.')
link('6F','bandera-1816-consagracion',['casa-tucuman'],'Sede del Congreso documentada, sin punto del acto de adopción dentro del edificio.')
old=load(B/'6E-malvinas/cronologia.candidata.json')['eventos'];remap={'puerto-soledad':'puerto-soledad','puerto-egmont':'egmont','puerto-argentino':'stanley','san-carlos':'san-carlos','pradera-del-ganso':'goose-green','darwin':'darwin','grytviken':'grytviken'}
for e in old:
    p=e['lugar']['lugarId']
    if p in remap:link('6E',e['id'],[remap[p]],e['lugar']['nota'])
link('6E','h1765',['malvinas'],'Referencia física del archipiélago; no localización exacta del acto reivindicativo de 1765.')
link('6E','h1833-16|h1833-protesta',['buenos-aires'],'Buenos Aires actual como referencia del documento o protesta, no lugar de salida ni población isleña.')
link('6E','g0528',['goose-green','darwin'],'Localidades de referencia; no perímetro del combate.')
needed={r['package']+':'+r['id'] for s in scenes for r in s['eventRefs']}
coverage=[]
for key in sorted(needed):
    assert key in events,key
    ee=events[key];ps,note=assign.get(key,([], 'Sin coordenada adecuada para este acontecimiento. Conservar ficha documental; no heredar punto de otro evento.'))
    if key=='6C:el-barco-1550':note='No individualizados El Barco I, II y III; Santiago actual no prueba ninguno de sus emplazamientos.'
    if key=='6C:tucuman-ibatín-1565':note='Ibatín es un sitio documentado en Monteros, pero el resultado OSM es dwelling/residential y GeoNames es PPL; no equivalen al sitio. No usar San Miguel actual.'
    refs=[key.split(':')[0]+':'+sid for s in scenes for rr in s['eventRefs'] if rr['package']+':'+rr['id']==key for sid in rr.get('sourceIds',[])]
    record={'evento':key,'origen':origins[key],'tituloOriginal':ee.get('title',ee.get('titulo','')),'fechaOriginal':ee.get('date',ee.get('fecha',ee.get('actDate'))),'localizaciones':ps,'clase':by[ps[0]]['properties']['clase'] if ps else 'sin_respaldo','justificacion':note,'fuentesHistoricas':sorted(set(refs)),'publicable':False,'revisionHumana':'pendiente','noPromueveCertezaOriginal':True}
    if key=='6C:sancti-spiritu-1527':record['evidenciaAdicional']={'fuente':'SF-13434','crsOrigen':'POSGAR 94','puntoLimiteNO':{'latitudDMS':'-32°26′31.471″','longitudDMS':'-60°48′29.377″','latitudDecimal':-(32+26/60+31.471/3600),'longitudDecimal':-(60+48/60+29.377/3600)},'uso':'Coordenada de límite del área de protección, no fuerte. Retenida fuera del GeoJSON WGS84 hasta transformación geodésica revisada.','fechaControvertida':['6C: 9 mayo 1527','SF-FECHA: 9 junio 1527']}
    documentary=key.startswith('5H:') or key.split(':')[1].startswith('ley-') or key in ['6F:himno-asamblea-1813','6F:sello-asamblea-1813','6F:tierra-del-fuego-territorio-1957','6C:virreinato-1776','6C:intendencias-1782-1784','6D:h34-chile','6E:g0403-onu'] or (key.startswith('6E:') and key.split(':')[1].startswith(('d','p')))
    record['necesidadGeografica']='ancla_disponible' if ps else 'sin_vuelo_documental' if documentary else 'localizacion_pendiente'
    if not ps and documentary:record['justificacion']='Acto normativo, diplomático o ficha de consecuencias: conservar pausa documental sin imponer un punto de mapa. El lugar de emisión, el ámbito de aplicación y el lugar de sus efectos son distintos.'
    complementary={'6D:h30-pavon-mitre':['PAVON-ACA'],'6D:h20-maipu':['CH-MAIPU'],'6D:pacto-pilar-1820':['PILAR-TEXTO'],'6D:acuerdo-san-nicolas-1852':['ACUERDO-CASA'],'6C:santa-fe-1573':['SF-PARQUE','SF-RUINAS'],'6D:h16-congreso':['CASA-HIST'],'6D:h17-independencia':['CASA-HIST'],'6F:bandera-1816-consagracion':['CASA-HIST'],'6C:tucuman-ibatín-1565':['TUC-IBATIN','IBATIN-ACA'],'6C:sancti-spiritu-1527':['SF-13434','SF-FECHA']}
    record['fuentesComplementarias6I']=complementary.get(key,[])
    coverage.append(record)
# Escena: un ancla principal EXPLÍCITA. Cobertura de secundarios se consulta por evento.
plan={
's01':('argentina',['argentina'],'mantener',2.6),'s02':('gaboto',['gaboto'],'volar',10),'s03':('santa-fe-vieja',['santa-fe-vieja','santa-fe','santiago'],'volar',12),'s04':('cordoba',['cordoba','mendoza','san-juan','salta','corrientes','jujuy'],'volar',10),'s05':('argentina',['argentina'],'mantener',2.4),'s06':('buenos-aires',['buenos-aires'],'volar',10),'s07':('jujuy',['jujuy','tucuman','san-lorenzo','salta','rosario','bolivia'],'volar',9),'s08':('casa-tucuman',['casa-tucuman','mendoza','maipu-chile'],'volar',14),'s09':(None,[],'pausa_documental',None),'s10':('pilar',['pilar','santiago'],'volar',10),'s11':('santa-fe',['santa-fe','san-nicolas','buenos-aires'],'volar',10),'s12':('flores',['flores','rueda','paraguay'],'volar',10),'s13':('pampas',['pampas','patagonia'],'volar',3.5),'s14':('argentina',['argentina','buenos-aires'],'mantener',2.6),'s15':('patagonia',['patagonia'],'mantener',3.2),'s16':('argentina',['argentina'],'mantener',2.6),'s17':('ushuaia',['ushuaia'],'volar',8),'s18':('puerto-soledad',['puerto-soledad','egmont'],'volar',10),'s19':('puerto-soledad',['puerto-soledad'],'volar',10),'s20':('stanley',['stanley'],'volar',9),
'malvinas-01':('malvinas',['malvinas'],'volar',5),'malvinas-02':('puerto-soledad',['puerto-soledad','egmont'],'volar',10),'malvinas-03':('puerto-soledad',['puerto-soledad'],'mantener',10),'malvinas-04':('puerto-soledad',['puerto-soledad'],'volar',10),'malvinas-05':(None,[],'pausa_documental',None),'malvinas-06':('stanley',['stanley'],'pausa_con_contexto',8),'malvinas-07':('san-carlos',['grytviken','san-carlos','goose-green','darwin'],'volar',9),'malvinas-08':('stanley',['stanley'],'pausa_tras_rendicion',9),'malvinas-09':(None,[],'pausa_documental',None),'malvinas-10':('malvinas',['malvinas','georgia','sandwich'],'encuadre_conjunto',3.5)}
entries=[]
for s in scenes:
    id=s['id'];anchor,targets,mode,zoom=plan[id]
    for p in targets:by[p]['properties']['escenas'].append(id)
    keys=[r['package']+':'+r['id'] for r in s['eventRefs']]
    items=[x for x in coverage if x['evento'] in keys];un=[x['evento'] for x in items if not x['localizaciones']]
    ent={'id':id,'tipo':'maestra' if id.startswith('s') else 'subescena_malvinas','titulo':s['title'],'fechaOriginal':s['date'],'textoOriginal':s['copy'],'actoresOriginales':s.get('protagonists',[]),'eventosSeleccionados':keys,'localizacionPrincipal':anchor,'clasePrincipal':by[anchor]['properties']['clase'] if anchor else 'sin_respaldo','claseNoEquivaleACoberturaTotal':True,'localizacionesCandidatas':targets,'eventosSinCoordenada':un,'motivoSinAncla':'Escena documental: conservar cámara o panel sin inventar punto; no es un fallo del relato.' if not anchor else None,'camara':{'modo':mode,'centro':by[anchor]['geometry']['coordinates'] if anchor else None,'ordenEjes':'longitud_latitud','zoomOrientativoDiseno':zoom,'zoomNoEsPrecisionGeodesica':True,'trayectoriaGeografica':None,'duracionMsCandidata':1200 if mode=='volar' else 0,'reducedMotion':'salto_sin_animacion','encuadreConjuntoIds':targets if mode=='encuadre_conjunto' else [],'instruccion':'Resolver destinos uno por vez; no conectar con líneas. fitBounds a puntos solo para encuadre, nunca polígono territorial. Mantener rótulo de precisión.'},'publicable':False,'publicationEligible':False,'publicationApproved':False,'revisionHumana':{'editorial':'pendiente','historica':'pendiente','geografica':'pendiente','derechos':'pendiente','juridica':'pendiente'}}
    if id=='s17':ent['aviso']='Ushuaia orienta sobre la parte de administración argentina; no representa toda la provincia nominal, las islas disputadas ni el lugar de sanción de la ley.'
    if id.startswith('malvinas') or id in ['s18','s19','s20']:ent['avisoSoberania']='Soberanía disputada entre Argentina y Reino Unido. Administración efectiva británica actual. Reclamo argentino explícito; no color soberano ni rutas militares.'
    entries.append(ent)
# Ningún evento puede heredar automáticamente un destino general de escena.
summary={group:dict(Counter(e['clasePrincipal'] for e in entries if e['tipo']==group)) for group in ['maestra','subescena_malvinas']}
save('escenas-geograficas.json',{'schemaVersion':'6I-review-1','fecha':FECHA,'publicable':False,'publicationEligible':False,'publicationApproved':False,'alcance':'20 escenas maestras y 10 subescenas exactas de 6G; sin integración 6H','reglaConteo':'Clasificación del destino principal de cámara; no certifica todos los eventos de la escena. Sin_respaldo incluye pausas documentales sin vuelo necesario.','resumen':summary,'escenas':entries,'coberturaEventos':coverage,'anomaliasCsv6C':[x for x in malformed if x.startswith('6C:')]})
# Solo registros usados en escenas o eventos seleccionados; evita ampliar catálogo.
used={p for e in entries for p in e['localizacionesCandidatas']}|{p for e in coverage for p in e['localizaciones']}
features=[f for f in features if f['id'] in used]
for f in features:
    f['properties']['eventos']=[x['evento'] for x in coverage if f['id'] in x['localizaciones']]
save('localizaciones-verificadas.geojson',{'type':'FeatureCollection','name':'6I-localizaciones-candidatas','publicable':False,'nota':'Verificado significa procedencia e identidad al grado declarado; solo dos sitios se clasifican históricos. No hay lugares aprobados.','features':features})
with (ROOT/'fuentes.csv').open('w',newline='',encoding='utf-8') as f:
    w=csv.DictWriter(f,fieldnames=list(next(iter(sources.values()))));w.writeheader();w.writerows(sources.values())
# Inventario de los archivos fijados. No descargar al regenerar.
meta={
'georef-localidades.json':('GEOREF','CC BY 4.0'),'georef-provincias.json':('GEOREF-PROV','CC BY 4.0'),'geonames-readme.txt':('GN-LIC','CC BY 4.0'),'osm-casa-tucuman.xml':('OSM-CASA','ODbL 1.0'),'osm-santa-fe-vieja.json':('OSM-SFV','ODbL 1.0'),'osm-santa-fe-vieja.xml':('OSM-SFV','ODbL 1.0'),'osm-ibatin.json':('OSM-IBATIN','ODbL 1.0')}
for code in ['AR','CL','FK','GS','BO','PY']:meta['geonames-'+code+'.zip']=('GN-'+code,'CC BY 4.0')
save('recursos/manifest.json',{'fecha':FECHA,'recursos':[{'archivo':n,'fuenteId':sid,'url':('https://api.openstreetmap.org/api/0.6/relation/8319271' if n=='osm-santa-fe-vieja.xml' else sources[sid]['url']),'licencia':lic,'sha256':hashlib.sha256((ROOT/'recursos'/n).read_bytes()).hexdigest(),'bytes':(ROOT/'recursos'/n).stat().st_size,'origenLocal':'6E, copia exacta' if n in ['geonames-FK.zip','geonames-GS.zip'] else 'descarga directa 6I'} for n,(sid,lic) in meta.items()]})
print(json.dumps({'escenas':len(entries),'eventosUnicos':len(coverage),'puntos':len(features),'fuentes':len(sources),'resumen':summary},ensure_ascii=False))

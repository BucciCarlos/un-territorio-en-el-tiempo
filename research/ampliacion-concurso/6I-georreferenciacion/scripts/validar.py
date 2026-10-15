#!/usr/bin/env python3
"""Valida datos fijados, selección 6G, semántica geográfica y ausencia de aprobaciones."""
from pathlib import Path
from collections import Counter
from copy import deepcopy
import argparse,csv,hashlib,json,sys,xml.etree.ElementTree as ET,zipfile,math
R=Path(__file__).resolve().parents[1];REPO=R.parents[2]
def load(p):return json.loads(p.read_text())
def validate(j,g,ss,decisions,manifest):
    errors=[]
    def ck(ok,msg):
        if not ok:errors.append(msg)
    classes={'emplazamiento_comprobado','referencia_contextual','region_aproximada','sin_respaldo'}
    original=load(REPO/'research/ampliacion-concurso/6G-direccion-narrativa/cronologia-maestra.json');scenes=original['scenes']+original['malvinasNestedScenes'];orig={s['id']:s for s in scenes}
    es=j['escenas'];cov=j['coberturaEventos'];features=g['features'];by={f['id']:f for f in features};sources={s['id']:s for s in ss};cover={x['evento']:x for x in cov}
    ck(j.get('schemaVersion')=='6I-review-1','versión')
    ck(j.get('publicable') is False and j.get('publicationEligible') is False and j.get('publicationApproved') is False,'gates paquete')
    ck(len(es)==30 and {e['id'] for e in es}==set(orig),'30 escenas exactas de 6G')
    ck(len(cov)==97,'97 eventos únicos seleccionados')
    ck(len(features)==36,'36 puntos seleccionados')
    ck(len(ss)==138 and len(sources)==len(ss),'catálogo 138 fuentes sin duplicados')
    expected={r['package']+':'+r['id'] for s in scenes for r in s['eventRefs']}
    ck(set(cover)==expected and len(cover)==len(cov),'sin ampliar ni omitir catálogo 6G')
    ck(len(by)==len(features),'ids geográficos únicos')
    ck(g.get('type')=='FeatureCollection' and g.get('publicable') is False,'gate GeoJSON')
    used=set()
    for e in es:
        id=e['id'];s=orig.get(id)
        ck(e.get('publicable') is False and e.get('publicationEligible') is False and e.get('publicationApproved') is False,id+': no publicación')
        ck(e.get('revisionHumana')==dict.fromkeys(['editorial','historica','geografica','derechos','juridica'],'pendiente'),id+': revisión pendiente')
        if s:
            refs=[r['package']+':'+r['id'] for r in s['eventRefs']]
            ck(e['eventosSeleccionados']==refs,id+': mismos eventos y orden')
            ck(e['textoOriginal']==s['copy'] and e['fechaOriginal']==s['date'],id+': texto y fecha conservados para revisión')
            ck(set(e['eventosSinCoordenada'])=={k for k in refs if not cover[k]['localizaciones']},id+': faltantes declarados')
        ck(e.get('clasePrincipal') in classes,id+': clase')
        p=e.get('localizacionPrincipal');cam=e['camara'];targets=e['localizacionesCandidatas'];used.update(targets)
        ck(set(targets)<=set(by),id+': destinos existentes')
        if p in by:
            ck(p in targets and e['clasePrincipal']==by[p]['properties']['clase'],id+': ancla/clase')
            ck(cam['centro']==by[p]['geometry']['coordinates'],id+': centro respaldado')
        else:ck(p is None and cam['centro'] is None and e['clasePrincipal']=='sin_respaldo' and cam['modo']=='pausa_documental',id+': pausa sin coordenada inventada')
        ck(cam.get('trayectoriaGeografica') is None,id+': sin ruta')
        ck(cam.get('ordenEjes')=='longitud_latitud',id+': orden de ejes')
        ck(cam.get('reducedMotion')=='salto_sin_animacion',id+': accesibilidad de movimiento')
        if id.startswith('malvinas') or id in ['s18','s19','s20']:ck(bool(e.get('avisoSoberania')),id+': leyenda de controversia')
    for x in cov:
        key=x['evento'];ps=x['localizaciones'];used.update(ps)
        ck(x.get('publicable') is False and x.get('revisionHumana')=='pendiente',key+': gate evento')
        ck(set(ps)<=set(by),key+': puntos existentes')
        ck(x['clase']==(by[ps[0]]['properties']['clase'] if ps and ps[0] in by else 'sin_respaldo'),key+': clase evento')
        ck(bool(x.get('justificacion')) and x.get('noPromueveCertezaOriginal') is True,key+': justificación y certeza')
        ck(set(x['fuentesHistoricas']+x.get('fuentesComplementarias6I',[]))<=set(sources),key+': referencias existentes')
        if key=='6C:tucuman-ibatín-1565':ck(not ps,key+': no sustituir por Tucumán actual')
        if key in ['6E:g0502','6E:g0504','6E:g0608','6E:g0611','6E:p2016','6E:p2021']:ck(not ps,key+': no inventar punto naval, alturas o cementerio')
    ck(used==set(by),'ningún punto fuera de la selección o sin uso')
    geo={a['id']:a for a in load(R/'recursos/georef-localidades.json')['localidades']};gn={}
    for code in ['AR','CL','FK','GS','BO','PY']:
        with zipfile.ZipFile(R/'recursos'/('geonames-'+code+'.zip')) as z:gn[code]={a[0]:a for l in z.read(code+'.txt').decode().splitlines() if (a:=l.split('\t'))}
    expected_names={'flores':'Flores','san-lorenzo':'San Lorenzo','pilar':'Pilar','cordoba':'Córdoba','santa-fe':'Santa Fe','buenos-aires':'Ciudad de Buenos Aires','rueda':'Rueda'}
    expected_provinces={'flores':'02','san-lorenzo':'82','pilar':'06','cordoba':'14','santa-fe':'82','buenos-aires':'02','rueda':'82'}
    for f in features:
        id=f['id'];p=f['properties'];geom=f['geometry'];xy=geom.get('coordinates',[])
        ck(geom.get('type')=='Point',id+': solo puntos')
        ck(len(xy)==2 and all(isinstance(a,(float,int)) and math.isfinite(a) for a in xy) and -180<=xy[0]<=180 and -90<=xy[1]<=90,id+': coordenadas válidas')
        ck(p['publicable'] is False and p['revisionHumana']=='pendiente' and p['marcadorDeAcontecimientoPermitido'] is False,id+': gates geográficos')
        ck(p['clase'] in classes-{'sin_respaldo'} and p['errorMetros'] is None,id+': precisión explícita no inventada')
        ck(bool(p['atribucion']) and bool(p['licencia']) and p['fuenteCoordenadas'] in sources,id+': atribución y fuente')
        d=p['detalle'];sid=p['fuenteCoordenadas']
        if sid=='GEOREF':
            a=geo[d['idGeoref']];ck(xy==[a['centroide']['lon'],a['centroide']['lat']],id+': centroide exacto de origen')
            ck(p['clase']=='referencia_contextual',id+': centroide no es hecho histórico')
            if id in expected_names:ck(a['nombre']==expected_names[id] and a['provincia']['id']==expected_provinces[id],id+': identidad y homónimo correctos')
        elif sid.startswith('GN-'):
            code=sid[3:];a=gn[code][d['geonameid']];ck(xy==[float(a[5]),float(a[4])] and d['nombreProveedor']==a[1] and d['codigoRasgo']==a[7],id+': fila original del gazetteer')
            ck(p['clase']!='emplazamiento_comprobado',id+': no promover gazetteer a evidencia histórica')
        elif sid=='OSM-CASA':
            x=ET.parse(R/'recursos/osm-casa-tucuman.xml').getroot();w=x.find('way');nodes={n.get('id'):[float(n.get('lon')),float(n.get('lat'))] for n in x.findall('node')};pairs=[nodes[n.get('ref')] for n in w.findall('nd')];center=[(min(a[i] for a in pairs)+max(a[i] for a in pairs))/2 for i in [0,1]]
            ck(xy==center and p['licencia']=='ODbL 1.0' and d['fuenteHistorica']=='CASA-HIST',id+': método edificio y fuente histórica')
        elif sid=='OSM-SFV':
            a=load(R/'recursos/osm-santa-fe-vieja.json')[0];ck(a['osm_id']==8319271 and xy==[float(a['lon']),float(a['lat'])] and p['licencia']=='ODbL 1.0' and d['fuenteHistorica']=='SF-PARQUE',id+': punto parque y evidencia histórica')
        else:ck(False,id+': fuente cartográfica desconocida')
        for e in p['escenas']:ck(e in orig and id in next(x for x in es if x['id']==e)['localizacionesCandidatas'],id+': vínculo escena')
    for typ in ['maestra','subescena_malvinas']:ck(j['resumen'][typ]==dict(Counter(e['clasePrincipal'] for e in es if e['tipo']==typ)),'conteos '+typ)
    ck(len(decisions)==36 and len({x['id'] for x in decisions})==36,'36 decisiones únicas')
    ck({x['escena'] for x in decisions if x['escena']!='global'}==set(orig),'revisión de las 30 escenas')
    for x in decisions:
        ck(x['publicable']=='false' and x['estado']=='pendiente' and all(x[k]=='' for k in ['decisionHumana','responsable','fechaDecision','evidenciaDeDecision']),x['id']+': decisión humana sin inventar')
        ck(bool(x['hallazgo']) and bool(x['decisionPropuesta']) and bool(x['referencias']),x['id']+': propuesta revisable')
    for s in ss:ck(bool(s['titulo']) and bool(s['url']) and bool(s['lectura']) and bool(s['limite']),s['id']+': catálogo completo al grado declarado')
    ck(len(manifest['recursos'])==13,'13 recursos fijados')
    for x in manifest['recursos']:
        p=R/'recursos'/x['archivo'];ck(Path(x['archivo']).name==x['archivo'],'ruta de recurso')
        ck(p.is_file() and p.stat().st_size==x['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==x['sha256'],'hash recurso '+x['archivo'])
    for x in load(R/'insumos.sha256.json')['archivos']:
        p=REPO/x['ruta'];ck(p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==x['sha256'],'insumo cambiado '+x['ruta'])
    return errors

def main():
    a=argparse.ArgumentParser();a.add_argument('--self-test',action='store_true');a.add_argument('--informe',action='store_true');args=a.parse_args()
    j=load(R/'escenas-geograficas.json');g=load(R/'localizaciones-verificadas.geojson');m=load(R/'recursos/manifest.json')
    with (R/'fuentes.csv').open(newline='') as f:ss=list(csv.DictReader(f))
    with (R/'decisiones-humanas.csv').open(newline='') as f:ds=list(csv.DictReader(f))
    errors=validate(j,g,ss,ds,m);neg=[]
    if args.self_test:
        mutations=[('publicación de escena',lambda j,g,s,d,m:j['escenas'][0].update(publicable=True)),('aprobación inventada',lambda j,g,s,d,m:j['escenas'][0]['revisionHumana'].update(geografica='aprobada')),('geometría de ruta',lambda j,g,s,d,m:g['features'][0]['geometry'].update(type='LineString')),('centroide histórico falso',lambda j,g,s,d,m:g['features'][0]['properties'].update(clase='emplazamiento_comprobado')),('coordenada alterada',lambda j,g,s,d,m:g['features'][0]['geometry'].update(coordinates=[0,0])),('evento añadido',lambda j,g,s,d,m:j['coberturaEventos'].append(deepcopy(j['coberturaEventos'][0]))),('texto 6G alterado',lambda j,g,s,d,m:j['escenas'][0]['textoOriginal'].update(lead='aprobado')),('atribución ausente',lambda j,g,s,d,m:g['features'][0]['properties'].update(atribucion='')),('hash falso',lambda j,g,s,d,m:m['recursos'][0].update(sha256='0'*64)),('decisión humana inventada',lambda j,g,s,d,m:d[0].update(decisionHumana='aprobar')),('vuelo sin respaldo',lambda j,g,s,d,m:j['escenas'][8]['camara'].update(centro=[0,0])),('pérdida de ODbL',lambda j,g,s,d,m:next(f for f in g['features'] if f['id']=='casa-tucuman')['properties'].update(licencia='CC BY 4.0')),('punto de pecio inventado',lambda j,g,s,d,m:next(e for e in j['coberturaEventos'] if e['evento']=='6E:g0502').update(localizaciones=['stanley'])),('marcador exacto habilitado',lambda j,g,s,d,m:g['features'][0]['properties'].update(marcadorDeAcontecimientoPermitido=True))]
        for name,change in mutations:
            jj,gg,sss,dd,mm=deepcopy((j,g,ss,ds,m));change(jj,gg,sss,dd,mm)
            caught=bool(validate(jj,gg,sss,dd,mm));neg.append({'caso':name,'rechazado':caught})
            if not caught:errors.append('mutación no detectada '+name)
    result={'estado':'PASS' if not errors else 'FAIL','escenas':len(j['escenas']),'resumen':j['resumen'],'eventosUnicos':len(j['coberturaEventos']),'clasesEventos':dict(Counter(e['clase'] for e in j['coberturaEventos'])),'necesidadGeograficaEventos':dict(Counter(e['necesidadGeografica'] for e in j['coberturaEventos'])),'puntos':len(g['features']),'fuentes':len(ss),'decisiones':len(ds),'recursos':len(m['recursos']),'insumosConHuella':len(load(R/'insumos.sha256.json')['archivos']),'publicables':sum(e['publicable'] for e in j['escenas']),'negativas':neg,'errores':errors,'limite':'Validación técnica y de procedencia; no revisión histórica, geodésica, jurídica o humana.'}
    if args.informe:(R/'validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False,indent=2));return bool(errors)
if __name__=='__main__':sys.exit(main())

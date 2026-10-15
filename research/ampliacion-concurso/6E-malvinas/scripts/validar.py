#!/usr/bin/env python3
"""Valida contrato, trazabilidad y hashes sin red ni dependencias externas."""
from pathlib import Path
from datetime import date
from copy import deepcopy
from collections import Counter
import argparse,csv,hashlib,json,re,sys,zipfile
ROOT=Path(__file__).resolve().parents[1]
def fecha(s):
    if not isinstance(s,str) or not re.fullmatch(r'\d{4}(?:-\d{2}(?:-\d{2})?)?',s): return False
    try: date.fromisoformat(s + ('-01-01' if len(s)==4 else '-01' if len(s)==7 else '')); return True
    except ValueError: return False

def comprobar(c,g,ss,m):
    err=[]
    def ck(ok,msg):
        if not ok:err.append(msg)
    ck(c.get('schemaVersion')=='6E-investigacion-1','versión de contrato')
    ck(c.get('publicable') is False and c.get('revisionHumana')=='pendiente','gate del paquete')
    ck(fecha(c.get('fechaCorte')),'fecha de corte')
    es=c.get('eventos',[]); fs=g.get('features',[])
    ck(len(es)==51 and len(fs)==9 and len(ss)==41,'inventario esperado 51/9/41')
    ids=[e.get('id') for e in es]; pids=[f.get('id') for f in fs]; sids=[s.get('id') for s in ss]
    for values,name in [(ids,'eventos'),(pids,'lugares'),(sids,'fuentes')]:
        ck(None not in values and len(set(values))==len(values),'ids únicos '+name)
    sources={s['id']:s for s in ss}; places={f['id']:f for f in fs}; events={e['id']:e for e in es}
    ck(g.get('type')=='FeatureCollection' and g.get('publicable') is False,'gate GeoJSON')
    for s in ss:
        for k in ['titulo','autor','url','tipo','lectura','localizador','cautela','licencia','consulta']:
            ck(bool(s.get(k)),f'fuente {s.get("id")}: falta {k}')
        ck(s.get('url','').startswith('https://'),'URL fuente '+s['id'])
        ck(fecha(s.get('consulta')),'consulta fuente '+s['id'])
        ck(s.get('reproduccion_grafica')=='False','sin reproducción gráfica '+s['id'])
    for e in es:
        id=e['id']; d=e.get('fecha',{});loc=e.get('lugar',{});r=e.get('revisionHumana',{})
        for k in ['titulo','resumen','contexto','consecuencias','fuentes','estadoCerteza','derechosUso','lugar','tipoAfirmacion']:
            ck(bool(e.get(k)),f'{id}: falta {k}')
        ck(e.get('publicable') is False,f'{id}: publicación bloqueada')
        ck(set(r)=={'editorial','historica','juridica','cartografica','derechos'} and all(x=='pendiente' for x in r.values()),f'{id}: revisiones pendientes')
        ck(e.get('hilo') in ['historia','guerra1982','posguerra'],f'{id}: hilo')
        ck(fecha(d.get('inicio')),f'{id}: fecha válida')
        if d.get('fin'):
            ck(fecha(d['fin']) and len(d['fin'])==10 and len(d['inicio'])==10 and d['fin']>=d['inicio'],f'{id}: intervalo válido')
        precision='intervalo' if d.get('fin') else {4:'anio',7:'mes',10:'dia'}.get(len(d.get('inicio','')))
        ck(d.get('precision')==precision,f'{id}: precisión temporal')
        if e.get('hilo')=='guerra1982': ck(d.get('inicio','').startswith('1982-'),f'{id}: guerra fechada en 1982')
        ck(e.get('estadoCerteza',{}).get('estado') in ['documentado_con_reservas','condicionado'],f'{id}: certeza')
        ck(bool(e.get('estadoCerteza',{}).get('reserva')),f'{id}: reserva explícita')
        ck(e.get('derechosUso',{}).get('revision')=='pendiente',f'{id}: derechos pendientes')
        for ref in e.get('fuentes',[]):
            sid=ref.get('fuenteId');ck(sid in sources,f'{id}: referencia existente')
            ck(bool(ref.get('localizador')) and bool(ref.get('alcance')),f'{id}: localizador y alcance')
            if sid in sources: ck(sources[sid]['lectura']!='localizado_no_leido',f'{id}: fuente efectivamente leída')
        pid=loc.get('lugarId')
        if pid:
            ck(pid in places,f'{id}: lugar existente')
            if pid in places:
                ck(loc.get('coordenadas')==places[pid]['geometry']['coordinates'],f'{id}: coordenadas coinciden')
                ck(id in places[pid]['properties']['eventos'],f'{id}: vínculo inverso')
            ck(loc.get('precision')=='referencia_toponimica' and e.get('relacionCartografica')=='punto_de_referencia_sin_control',f'{id}: semántica de punto')
        else:
            ck(loc.get('coordenadas') is None and loc.get('precision')=='sin_georreferenciar' and e.get('relacionCartografica')=='ninguna',f'{id}: no inventar punto')
    registros={}
    for code in ['FK','GS']:
        with zipfile.ZipFile(ROOT/'recursos'/f'geonames-{code}.zip') as z:
            registros[code]={a[0]:a for l in z.read(code+'.txt').decode().splitlines() if (a:=l.split('\t'))}
    for f in fs:
        p=f.get('properties',{});id=f.get('id');geo=f.get('geometry',{});xy=geo.get('coordinates',[])
        ck(geo.get('type')=='Point',f'{id}: solo Point, sin itinerarios ni límites')
        ck(len(xy)==2 and all(isinstance(x,(int,float)) for x in xy) and -180<=xy[0]<=180 and -90<=xy[1]<=90,f'{id}: rango lon/lat')
        ck(p.get('publicable') is False and p.get('revisionHumana')=='pendiente',f'{id}: gate lugar')
        ck(p.get('licencia')=='CC BY 4.0' and bool(p.get('atribucion')),f'{id}: derechos coordenadas')
        ck(p.get('precision')=='toponimica_aproximada' and p.get('errorMetros') is None and bool(p.get('reserva')),f'{id}: precisión honesta')
        ck(p.get('soberania')=='disputada_Argentina_Reino_Unido' and p.get('administracionActual')=='britanica',f'{id}: estatus separado')
        for key in ['fuenteCoordenadas','fuenteLicencia','fuenteVinculoHistorico']: ck(p.get(key) in sources,f'{id}: fuente de lugar {key}')
        code=p.get('fuenteCoordenadas','').removeprefix('GN-');row=registros.get(code,{}).get(p.get('geonameid'))
        ck(row is not None,f'{id}: registro GeoNames existente')
        if row:
            ck(xy==[float(row[5]),float(row[4])] and p.get('codigoRasgo')==row[7] and p.get('nombreProveedor')==row[1],f'{id}: coincidencia exacta gazetteer')
        for eid in p.get('eventos',[]):
            ck(eid in events,f'{id}: evento existente')
            if eid in events: ck(events[eid]['lugar']['lugarId']==id or (id=='darwin' and eid=='g0528'),f'{id}: vínculo justificado')
    rs=m.get('recursos',[]);ck(len(rs)==3,'tres recursos descargados')
    for r in rs:
        name=r.get('archivo','');path=ROOT/'recursos'/name
        ck(Path(name).name==name and name in ['geonames-FK.zip','geonames-GS.zip','geonames-readme.txt'],'recurso permitido')
        ck(r.get('fuenteId') in sources and r.get('licencia')=='CC BY 4.0' and bool(r.get('atribucion')) and bool(r.get('pruebaLicencia')),'metadatos recurso')
        if path.is_file():
            b=path.read_bytes();ck(len(b)==r.get('bytes') and hashlib.sha256(b).hexdigest()==r.get('sha256'),'SHA-256 '+name)
        else: ck(False,'recurso ausente '+name)
    allowed={r['archivo'] for r in rs}|{'manifest.json','LEEME.md'}
    ck({p.name for p in (ROOT/'recursos').iterdir() if p.is_file()}<=allowed,'sin descargas no inventariadas')
    return err

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--self-test',action='store_true');ap.add_argument('--informe',action='store_true');ap.add_argument('--antecedentes',action='store_true');args=ap.parse_args()
    c=json.loads((ROOT/'cronologia.candidata.json').read_text());g=json.loads((ROOT/'lugares.geojson').read_text());m=json.loads((ROOT/'recursos/manifest.json').read_text())
    with (ROOT/'fuentes.csv').open(newline='') as f:ss=list(csv.DictReader(f))
    errors=comprobar(c,g,ss,m); negatives=[]
    if args.self_test:
        mutations=[
            ('evento publicado',lambda c,g,s,m:c['eventos'][0].update(publicable=True)),
            ('revisión aprobada',lambda c,g,s,m:c['eventos'][0]['revisionHumana'].update(historica='aprobada')),
            ('fecha imposible',lambda c,g,s,m:c['eventos'][0]['fecha'].update(inicio='1982-02-30')),
            ('intervalo inverso',lambda c,g,s,m:c['eventos'][0]['fecha'].update(inicio='1982-06-14',fin='1982-06-01',precision='intervalo')),
            ('fuente inexistente',lambda c,g,s,m:c['eventos'][0]['fuentes'][0].update(fuenteId='NO')),
            ('fuente no leída',lambda c,g,s,m:c['eventos'][0]['fuentes'][0].update(fuenteId='UN-2026')),
            ('localizador ausente',lambda c,g,s,m:c['eventos'][0]['fuentes'][0].update(localizador='')),
            ('publicación GeoJSON',lambda c,g,s,m:g.update(publicable=True)),
            ('geometría de ruta',lambda c,g,s,m:g['features'][0]['geometry'].update(type='LineString')),
            ('coordenada alterada',lambda c,g,s,m:g['features'][0]['geometry'].update(coordinates=[-10,-10])),
            ('precisión inventada',lambda c,g,s,m:g['features'][0]['properties'].update(errorMetros=1)),
            ('atribución ausente',lambda c,g,s,m:g['features'][0]['properties'].update(atribucion='')),
            ('id repetido',lambda c,g,s,m:c['eventos'][1].update(id=c['eventos'][0]['id'])),
            ('hash falso',lambda c,g,s,m:m['recursos'][0].update(sha256='0'*64)),
            ('lugar inexistente',lambda c,g,s,m:c['eventos'][0]['lugar'].update(lugarId='NO')),
            ('estatus no disputado',lambda c,g,s,m:g['features'][0]['properties'].update(soberania='resuelta')),
        ]
        for name,mutate in mutations:
            cc,gg,sss,mm=deepcopy((c,g,ss,m));mutate(cc,gg,sss,mm)
            caught=bool(comprobar(cc,gg,sss,mm));negatives.append({'caso':name,'rechazado':caught})
            if not caught:errors.append('mutación no detectada: '+name)
    antecedentes=[]
    if args.antecedentes:
        # Asciende desde la carpeta de fase, sin escribir en los antecedentes.
        repo=ROOT.parents[2]
        for x in json.loads((ROOT/'antecedentes.sha256.json').read_text())['archivos']:
            p=repo/x['ruta'];ok=p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==x['sha256']
            antecedentes.append({'ruta':x['ruta'],'coincide':ok})
            if not ok:errors.append('antecedente cambió: '+x['ruta'])
    result={'fechaCorte':c['fechaCorte'],'estado':'PASS' if not errors else 'FAIL','eventos':len(c['eventos']),'hilos':dict(Counter(e['hilo'] for e in c['eventos'])),'puntos':len(g['features']),'fuentes':len(ss),'recursos':len(m['recursos']),'publicables':sum(e['publicable'] for e in c['eventos']),'pruebasNegativas':negatives,'antecedentes':antecedentes,'errores':errors,'limite':'Comprueba el contrato y las huellas; no demuestra verdad histórica, exactitud geodésica ni autorización humana.'}
    if args.informe:(ROOT/'validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False,indent=2));return bool(errors)
if __name__=='__main__':sys.exit(main())

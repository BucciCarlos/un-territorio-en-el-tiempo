#!/usr/bin/env python3
"""Valida descarga IGN actual, Natural Earth y selección argentina de Cliopatria.

Cliopatria queda fuera del paquete de frontend por falta de revisión histórica.
"""
from pathlib import Path
from io import BytesIO
from collections import Counter
import hashlib
import json
import math
import zipfile
from shapely.geometry import shape, mapping
from shapely import orient_polygons, get_coordinates
from shapely.validation import explain_validity
from inspeccionar import read_shp
from preparar import save_geojson

ROOT=Path(__file__).resolve().parents[1]
NAMES={'Río de la Plata','Argentine Confederation','State of Buenos Aires','Argentine Republic'}

def audit(features, id_getter):
    invalid=[];types=Counter();ids=[];bounds=[];vertices=0;out_of_range=[];range_count=0
    for i,f in enumerate(features):
        geo=shape(f['geometry']);ident=id_getter(f,i);ids.append(str(ident));types[geo.geom_type]+=1
        if not geo.is_valid:invalid.append({'row':i,'id':ident,'reason':explain_validity(geo)})
        if geo.is_empty:raise ValueError('Geometría vacía')
        coords=get_coordinates(geo);vertices+=len(coords)
        for x,y in coords:
            if not(math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90):
                range_count+=1
                if len(out_of_range)<20:out_of_range.append({'row':i,'id':ident,'coordinate':[float(x),float(y)]})
        bounds.append(geo.bounds)
    return {'features':len(features),'invalid_count':len(invalid),'invalid':invalid,
            'geometry_types':dict(types),'vertices':vertices,'out_of_range_count':range_count,'out_of_range_examples':out_of_range,
            'duplicate_ids':{k:v for k,v in Counter(ids).items() if v>1},
            'bbox':[min(b[0] for b in bounds),min(b[1] for b in bounds),max(b[2] for b in bounds),max(b[3] for b in bounds)]}

if __name__=='__main__':
    reports={}
    expected={
        'ne_50m_admin_0_countries.zip':'5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139',
        'cliopatria-v0.0.1.zip':'8ecffea9a5fe4b52e497886f56eabe6188d91c7cd1cdf7dd01054762112337ef',
        'ign-provincia-2026-10-14.geojson':'12fbcb54ff4f06a025d557683bac3415b8f5cfad8aba9939c3a820d3928acf7f'}
    for filename,sha in expected.items():
        if hashlib.sha256((ROOT/'originales'/filename).read_bytes()).hexdigest()!=sha:
            raise ValueError(f'Cambió la versión original: {filename}')
    p=ROOT/'originales/ign-provincia-2026-10-14.geojson'
    d=json.loads(p.read_bytes());r=audit(d['features'],lambda f,i:f.get('id',i));r.update({'crs':d.get('crs'),
                 'properties_sample':[f['properties'] for f in d['features'][:3]],
                 'source_feature_ids':[f.get('id') for f in d['features']],
                 'fields':list(d['features'][0]['properties']),
                 'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
    reports['ign_provincias_actuales']=r
    print('IGN',r['features'],'invalid',r['invalid_count'],flush=True)
    with zipfile.ZipFile(ROOT/'originales/ne_50m_admin_0_countries.zip') as z:
        n=next(n for n in z.namelist() if n.endswith('.shp'));reader,crs=read_shp(z,n)
        raw=[{'type':'Feature','id':sr.record.as_dict()['ADM0_A3'],'geometry':sr.shape.__geo_interface__,
              'properties':sr.record.as_dict()} for sr in reader.iterShapeRecords()]
        selected=[f for f in raw if f['id'] in {'ARG','CHL','BRA','URY','PRY','BOL','FLK'}]
        for f in selected:
            f['geometry']=mapping(orient_polygons(shape(f['geometry']),exterior_cw=False))
            f['properties']={k:f['properties'][k] for k in ['ADM0_A3','SOV_A3','NAME','NAME_ES','TYPE']}
            f['properties'].update({'temporal_mode':'current_reference','license_id':'public-domain',
                                   'territorial_meaning':'current_reference_de_facto',
                                   'historical_use':False})
        r=audit(selected,lambda f,i:f['id']);r.update({'crs':crs.to_string(),'epsg':crs.to_epsg(),
                   'archive_files':z.namelist(),
                   'version_files':{n:z.read(n).decode() for n in z.namelist() if n.endswith('VERSION.txt')},
                   'output':save_geojson('datos/frontend/natural-earth-referencia-regional.geojson.gz',selected)})
        reports['natural_earth_referencia']=r
        assert r['invalid_count']==0 and r['out_of_range_count']==0 and not r['duplicate_ids']
        manifest_path=ROOT/'datos/frontend/manifest.json'
        manifest=json.loads(manifest_path.read_text())
        manifest['reference_layers']=[dict(r['output'],id='natural-earth-referencia-regional',
            crs='OGC:CRS84',temporal_mode='current_reference',version='5.1.1',
            license_id='public-domain',license_url='https://www.naturalearthdata.com/about/terms-of-use/',
            attribution_id='natural-earth',status='current_reference_only',
            required_notice='Referencia actual de escala 1:50 millones y criterio de facto. No es una frontera histórica ni cartografía oficial argentina.')]
        manifest_path.write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
        print('NE',r['features'],'invalid',r['invalid_count'],flush=True)
    p=ROOT/'originales/cliopatria-v0.0.1.zip'
    if hashlib.md5(p.read_bytes()).hexdigest()!='f032678cf767fb4a8e5ae977ba3e665d':
        raise ValueError('Checksum Zenodo no coincide')
    with zipfile.ZipFile(p) as z:
        n=next(n for n in z.namelist() if n.endswith('.geojson.zip'))
        with zipfile.ZipFile(BytesIO(z.read(n))) as inner:
            d=json.loads(inner.read(next(n for n in inner.namelist() if n.endswith('.geojson'))))
        selected=[]
        for i,f in enumerate(d['features']):
            if f['properties']['Name'] in NAMES:
                f['id']=f'cliopatria-v0.0.1:r{i:05d}'
                f['properties']['source_row']=i;selected.append(f)
        r=audit(selected,lambda f,i:f['id']);r.update({'crs':d.get('crs'),'source_records':len(d['features']),
          'fields':list(selected[0]['properties']),
          'intervals':[{'id':f['id'],'name':f['properties']['Name'],'from':f['properties']['FromYear'],
                        'to':f['properties']['ToYear']} for f in selected],
          'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),
          'output':save_geojson('datos/investigacion/cliopatria-argentina-v0.0.1.geojson.gz',selected),
          'publication_status':'blocked_pending_argentina_historical_review'})
        reports['cliopatria_argentina']=r
        print('Clio',r['features'],'invalid',r['invalid_count'],flush=True)
    (ROOT/'evidencia/validacion-alternativas.json').write_text(json.dumps(reports,indent=2,ensure_ascii=False)+'\n')

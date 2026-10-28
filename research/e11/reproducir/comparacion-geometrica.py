from pathlib import Path
import json,gzip,hashlib,csv,sys,collections
import shapely
from shapely.geometry import shape,LineString
from shapely.ops import transform
from pyproj import Transformer
ROOT=Path('/home/bucci/Proyectos/atlas-ensayo-e11-20261028')
PROJECT=Path('/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05')
YEARS=[1869,1895,1914,1947,1960,1970,1980,1991,2001,2010]
rows=[]
for y in YEARS:
    versions={}
    files={v:(PROJECT/f'data/derived/fase5b/baseline-3b/layers/{y}.geojson' if v=='3B' else PROJECT/f'data/layers/{y}.geojson') for v in ['3B','5B.1']}
    docs={v:json.load(p.open()) for v,p in files.items()}
    for v,p in files.items():
        raw=p.read_bytes();geoms=[shape(f['geometry']) for f in docs[v]['features']]
        versions[v]={'entities':len(geoms),'bytes':len(raw),'gzip9':len(gzip.compress(raw,compresslevel=9,mtime=0)),'sha256':hashlib.sha256(raw).hexdigest(),'components':sum(1 if g.geom_type=='Polygon' else len(g.geoms) for g in geoms),'vertices':sum(int(shapely.get_num_coordinates(g)) for g in geoms),'invalid':sum(not g.is_valid for g in geoms)}
    old,new=docs['3B']['features'],docs['5B.1']['features']
    assert [f['id'] for f in old]==[f['id'] for f in new]
    assert all({k:v for k,v in a['properties'].items() if k!='flags'}=={k:v for k,v in b['properties'].items() if k!='flags'} for a,b in zip(old,new))
    report=json.load(open(ROOT/f'auditoria-data/derived/fase5b/regresiones-{y}.json'))
    versions['5B.1']['overlaps']=report['overlaps'];versions['5B.1']['newClosedHolesOver1m2']=report['new_holes_over_1m2'];versions['5B.1']['sourceHoleDrift']=report['transformed_source_holes']
    row={'year':y,'versions':versions,'sameIdsAndHistoricalAttributes':True,'flagChanges':[{'id':b['id'],'before':a['properties']['flags'],'after':b['properties']['flags']} for a,b in zip(old,new) if a['properties']['flags']!=b['properties']['flags']]};rows.append(row);print(y,versions['3B']['vertices'],versions['5B.1']['vertices'],'invalid',versions['5B.1']['invalid'],flush=True)
(ROOT/'evidencia/comparacion-geometrica.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (ROOT/'evidencia/comparacion-geometrica.csv').open('w') as f:
    w=csv.writer(f);w.writerow(['year','entities','components_3b','components_5b1','vertices_3b','vertices_5b1','bytes_3b','bytes_5b1','gzip9_3b','gzip9_5b1','invalid_3b','invalid_5b1','flagChanges'])
    for r in rows:
        a,b=r['versions']['3B'],r['versions']['5B.1'];w.writerow([r['year'],a['entities'],a['components'],b['components'],a['vertices'],b['vertices'],a['bytes'],b['bytes'],a['gzip9'],b['gzip9'],a['invalid'],b['invalid'],len(r['flagChanges'])])
arcs=[];tr=Transformer.from_crs(4326,6933,always_xy=True)
for y in [1869,1895,1947,1960,1991]:
    d=json.load(open(ROOT/f'candidato/frontend/public/data/geo/jurisdicciones/{y}.json'))
    units=json.load(open(PROJECT/f'data/layers/{y}.geojson'))['features']
    def coords(g):
        for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
            for ring in p:yield from map(tuple,ring)
    source={p for f in units for p in coords(f['geometry'])}
    added=[p for f in d['features'] for p in coords(f['geometry']) if p not in source]
    gs={f['properties']['id']:shape(f['geometry']) for f in d['features']}
    mismatch=[]
    for i,a in enumerate(d['arcos']):
        line=LineString(a['p']);shared=gs[a['a']].boundary.intersection(gs[a['b']].boundary)
        # Comprobación exacta de pertenencia de cada arco a ambos contornos.
        diff=line.difference(shared);length=transform(tr.transform,diff).length
        if length>0.001:mismatch.append({'arc':i,'length_m':length})
    assert not added and not mismatch,(y,len(added),mismatch[:3])
    arcs.append({'year':y,'arcs':len(d['arcos']),'newVertices':len(added),'unmatchedArcsOver1mm':mismatch})
(ROOT/'evidencia/bordes-compartidos.json').write_text(json.dumps(arcs,indent=2)+'\n')
print('SHARED_BOUNDARIES_OK',flush=True)

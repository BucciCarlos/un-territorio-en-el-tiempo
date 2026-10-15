#!/usr/bin/env python3
"""Auditoría independiente: ZIP original -> comparación directa con GeoJSON 3B.

No importa módulos de data/ ni ejecuta sus validadores. Escribe solo en 4B.
Geometría: GEOS 3.13, intersecciones en lon/lat; área igual densificada para
overlays, contraste geodésico por unidad. No usa el umbral 3B de 10.000 m².
"""
from pathlib import Path
from io import BytesIO
from collections import Counter
import csv
import gzip
import hashlib
import json
import math
import logging
import zipfile
import numpy as np
import shapefile
import shapely
from shapely import make_valid, orient_polygons, get_coordinates
from shapely.geometry import shape, mapping, Polygon
from shapely.ops import unary_union, transform
from shapely.strtree import STRtree
from shapely.validation import explain_validity
from pyproj import Geod, CRS, Transformer

OUT=Path(__file__).resolve().parents[1]
ROOT=OUT.parents[1]
C2=ROOT/'research/cartografia-abierta'
ZIP=C2/'originales/Base_deptos_1869-2022.zip'
CUTS={1869:'1869',1895:'1895',1914:'1914',1947:'1947_2026v2',1960:'1960_2026v2',
      1970:'1970',1980:'1980',1991:'1991',2001:'2001',2010:'2010'}
GEOD=Geod(ellps='WGS84')
CEA=Transformer.from_crs(4326,6933,always_xy=True)
logging.getLogger('shapefile').setLevel(logging.ERROR)

def dump(name,data):
    p=OUT/'evidencia'/name;p.parent.mkdir(exist_ok=True,parents=True)
    p.write_text(json.dumps(data,indent=2,ensure_ascii=False,allow_nan=False)+'\n')

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def parts(g):
    if g.geom_type=='Polygon':return [g]
    if hasattr(g,'geoms'):return [p for c in g.geoms for p in parts(c)]
    return []

def area(g):
    # Orientar cada componente evita cancelación entre partes de signos distintos.
    return sum(abs(GEOD.geometry_area_perimeter(orient_polygons(p))[0]) for p in parts(g))/1e6

def overlay_area(g,step=0.001):
    # Las operaciones GEOS aquí usan segmentos rectos en lon/lat. Densificarlos
    # antes de proyectar conserva esa interpretación; medir directamente con
    # Geod puede interpretar sus lados largos como arcos geodésicos y cancelar
    # superficie en cintas/huecos muy estrechos. Nunca medir LineStrings como área.
    total=0.0
    for p in parts(g):
        dense=shapely.segmentize(p,step)
        projected=shapely.transform(dense,lambda c:np.column_stack(CEA.transform(c[:,0],c[:,1])))
        total+=projected.area
    return total/1e6

def valid(g):return g if g.is_valid else make_valid(g,method='linework')

def read_zip(z,suffix):
    stem='Base deptos 1869-2022/Departamentos_'+suffix
    reader=shapefile.Reader(**{e:BytesIO(z.read(stem+'.'+e)) for e in ['shp','shx','dbf']},
                            encoding=z.read(stem+'.CPG').decode().strip())
    return [{'row':i,'props':sr.record.as_dict(),'geom':shape(sr.shape.__geo_interface__)}
            for i,sr in enumerate(reader.iterShapeRecords())]

def key(props,derived=False):
    keys=('prov_cod','nombre','link_original') if derived else ('PROV_COD','DEPTO','LINK_')
    return tuple(str(props.get(k) or '').strip() for k in keys)

def overlaps(geoms,labels):
    tree=STRtree(geoms);found=[]
    for i,g in enumerate(geoms):
        for jj in tree.query(g,predicate='intersects'):
            j=int(jj)
            if j<=i:continue
            inter=g.intersection(geoms[j])
            if inter.area<=1e-15:continue
            a=overlay_area(inter)
            found.append({'a':labels[i],'b':labels[j],'area_km2':a,'bbox':list(inter.bounds),
                          'area_method':'EPSG:6933; lon/lat segments densified to 0.001 degrees; polygonal components only',
                          'geodesic_diagnostic_km2':area(inter),'native_square_degrees':inter.area,
                          'point':list(inter.representative_point().coords)[0]})
    return sorted(found,key=lambda r:-r['area_km2'])

def compression(raw):
    return {'bytes':len(raw),'gzip6':len(gzip.compress(raw,compresslevel=6,mtime=0)),
            'gzip9':len(gzip.compress(raw,compresslevel=9,mtime=0))}

def geometry_payload(records):
    return json.dumps({'type':'FeatureCollection','features':[
        {'type':'Feature','properties':{'source_row':row},'geometry':mapping(orient_polygons(g))}
        for row,g in records]},separators=(',',':'),ensure_ascii=False).encode()

def audit_year(z,year,suffix):
    records=read_zip(z,suffix);source={key(r['props']):r for r in records}
    assert len(source)==len(records),'Clave atributiva ambigua: resolver antes de comparar'
    path=ROOT/f'data/layers/{year}.geojson';raw=path.read_bytes();fc=json.loads(raw)
    matched=[];used=set()
    for f in fc['features']:
        k=key(f['properties'],True)
        assert k in source,('Feature sin procedencia',year,f['id'],k)
        assert k not in used,('Feature duplicada',year,k)
        used.add(k);matched.append((source[k],f,shape(f['geometry'])))
    omitted=[r for k,r in source.items() if k not in used]
    original_invalid=[{'row':r['row'],'name':r['props']['DEPTO'],'reason':explain_validity(r['geom'])}
                      for r in records if not r['geom'].is_valid]
    sg=[valid(r['geom']) for r in records];tg=[g for _,_,g in matched]
    labels0=[{'row':r['row'],'name':r['props']['DEPTO'],'code':r['props']['LINK_']} for r in records]
    labels1=[{'id':f['id'],'name':f['properties']['nombre']} for _,f,_ in matched]
    ov0=overlaps(sg,labels0);ov1=overlaps(tg,labels1)
    unit_metrics=[];components=[];exceptions=[];ring_cw=ring_ccw=0
    for r,f,g in matched:
        ref=valid(r['geom']);a0=area(ref);a1=area(g)
        inter=area(ref.intersection(g));lost=area(ref.difference(g));added=area(g.difference(ref))
        item={'year':year,'row':r['row'],'id':f['id'],'name':f['properties']['nombre'],
              'prov':f['properties']['prov_cod'],'code':f['properties']['link_original'],
              'source_area_km2':a0,'derived_area_km2':a1,'net_area_pct':100*(a1-a0)/a0 if a0 else None,
              'source_coverage_pct':100*inter/a0 if a0 else None,
              'iou':inter/(a0+a1-inter) if a0+a1-inter>0 else None,
              'lost_km2':lost,'added_km2':added,'symmetric_difference_pct':100*(lost+added)/a0 if a0 else None,
              'source_components':len(parts(ref)),'derived_components':len(parts(g)),
              'source_vertices':len(get_coordinates(r['geom'])),'derived_vertices':len(get_coordinates(g))}
        # Distancia exacta de Hausdorff solo en unidades pequeñas, con LAEA local
        # (no presentar EPSG:6933 como distancia sobre terreno ni recorrer islas perdidas).
        if a0<25:
            c=ref.centroid
            tr=Transformer.from_crs(4326,CRS.from_proj4(f'+proj=laea +lat_0={c.y} +lon_0={c.x} +datum=WGS84 +units=m'),always_xy=True)
            item['boundary_hausdorff_local_m']=transform(tr.transform,ref.boundary).hausdorff_distance(transform(tr.transform,g.boundary))
        unit_metrics.append(item)
        for pi,p in enumerate(parts(ref)):
            a=area(p)
            if a<=0:continue
            cov=area(p.intersection(g))/a
            if cov<0.5:
                components.append({'id':f['id'],'name':item['name'],'source_row':r['row'],'component':pi,
                    'source_area_km2':a,'retained_fraction':cov,'bbox':list(p.bounds),
                    'representative_point':list(p.representative_point().coords)[0]})
        for poly in parts(g):
            if poly.exterior.is_ccw:ring_ccw+=1
            else:ring_cw+=1
        coords=get_coordinates(g)
        bad=coords[np.any(np.abs(coords-np.round(coords,4))>1e-10,axis=1)]
        if len(bad):exceptions.append({'id':f['id'],'name':item['name'],'coordinates_count':len(bad),'examples':bad[:4].tolist()})
    # Huecos geométricos nuevos: interiores cerrados de la unión de salida que
    # estaban cubiertos por la unión de referencia. No se rellenan aguas/huecos originales.
    print(year,'calculando uniones y huecos',flush=True)
    u0=unary_union(sg);u1=unary_union(tg)
    holes=[];tree=STRtree(tg)
    for poly in parts(u1):
        for ring in poly.interiors:
            h=Polygon(ring);missing=h.intersection(u0);a=overlay_area(missing)
            if a>1e-8: # 0.01 m²: umbral explícito para ruido numérico
                neighbors=[labels1[int(j)] for j in tree.query(h,predicate='intersects')]
                holes.append({'missing_source_coverage_km2':a,'hole_area_km2':overlay_area(h),
                    'bbox':list(h.bounds),'representative_point':list(h.representative_point().coords)[0],
                    'neighbors':neighbors})
    holes.sort(key=lambda r:-r['missing_source_coverage_km2'])
    # Comparación equivalente: mismos 4.770 registros, mismo esquema sin metadatos,
    # misma orientación/serialización y mismo nivel gzip. La geometría fuente se
    # repara solo si GEOS no permite intersecciones (tres Piedra Blanca).
    print(year,'midiendo compresión comparable',flush=True)
    c0=compression(geometry_payload([(r['row'],valid(r['geom'])) for r,_,_ in matched]))
    c1=compression(geometry_payload([(r['row'],g) for r,_,g in matched]))
    report={'year':year,'input':str(path.relative_to(ROOT)),'sha256':sha(path),
      'counts':{'original':len(records),'derived':len(matched),'omitted':len(omitted)},
      'omitted':[{'row':r['row'],'props':r['props'],'area_km2':area(valid(r['geom'])),
                  'valid':r['geom'].is_valid,'wkt':r['geom'].wkt} for r in omitted],
      'original_invalid':original_invalid,'derived_invalid':[labels1[i] for i,g in enumerate(tg) if not g.is_valid],
      'original_overlaps':ov0,'derived_overlaps':ov1,
      'original_overlap_km2':sum(r['area_km2'] for r in ov0),
      'derived_overlap_km2':sum(r['area_km2'] for r in ov1),
      'new_closed_holes':holes,'new_closed_holes_area_km2':sum(r['missing_source_coverage_km2'] for r in holes),
      'source_union_interior_rings':sum(len(p.interiors) for p in parts(u0)),
      'derived_union_interior_rings':sum(len(p.interiors) for p in parts(u1)),
      'coverage_loss_km2':overlay_area(u0.difference(u1)),'coverage_added_km2':overlay_area(u1.difference(u0)),
      'units':unit_metrics,'components_under_half_coverage':components,
      'precision_exceptions':exceptions,'exterior_rings_clockwise':ring_cw,'exterior_rings_counterclockwise':ring_ccw,
      'geometry_only_common_schema':{'source':c0,'derived':c1},'actual_3b_file':compression(raw)}
    dump(f'corte-{year}.json',report)
    print(year,'PASS lectura/medición',len(matched),'ov fuente',len(ov0),'ov 3B',len(ov1),'huecos',len(holes),flush=True)
    return report

def provenance(z):
    manifest=json.loads((ROOT/'data/original/MANIFEST.json').read_text());checks=[]
    for r in manifest['extracted']:
        name='Base deptos 1869-2022/'+r['file'];p=ROOT/'data/original/conicet'/r['file']
        checks.append({'file':r['file'],'in_zip':name in z.namelist(),
            'zip_sha256':hashlib.sha256(z.read(name)).hexdigest() if name in z.namelist() else None,
            'actual_sha256':sha(p),'manifest_sha256':r['sha256']})
    physical=[p.name for p in (ROOT/'data/original/conicet').iterdir() if p.is_file()]
    cpg={n:z.read(n).decode().strip() for n in z.namelist() if n.lower().endswith('.cpg')}
    report={'zip_path':str(ZIP.relative_to(ROOT)),'zip_sha256':sha(ZIP),'members':len(z.namelist()),
      'checks':checks,'physical_files':physical,'cpg':cpg,
      'all_components_equal_zip_and_manifest':all(r['in_zip'] and r['zip_sha256']==r['actual_sha256']==r['manifest_sha256'] for r in checks),
      'unexpected_physical_files':sorted(set(physical)-{r['file'] for r in checks})}
    dump('procedencia.json',report)

if __name__=='__main__':
    import sys,platform
    dump('entorno.json',{'python':platform.python_version(),'shapely':shapely.__version__,
      'geos':shapely.geos_version_string,'pyshp':shapefile.__version__,
      'methods':'zip-direct; no imports of data/scripts; geodesic area per oriented polygon for unit comparison; GEOS lon/lat intersections; densified equal-area EPSG:6933 overlays; closed union holes vs source coverage',
      'overlay_step_degrees':0.001,'overlay_projection':'EPSG:6933'})
    with zipfile.ZipFile(ZIP) as z:
        provenance(z)
        years=[int(v) for v in sys.argv[1:]] or list(CUTS)
        for year in years:audit_year(z,year,CUTS[year])

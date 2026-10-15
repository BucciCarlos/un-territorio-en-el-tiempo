#!/usr/bin/env python3
"""Prepara once capas censales; conserva vértices y documenta tres make_valid.

No simplifica, disuelve, recorta ni reconstruye fronteras. Los otros tres SHP
del ZIP (IPUMS e INDEC) se excluyen mediante lista explícita.
"""
from pathlib import Path
from collections import Counter
import gzip
import hashlib
import json
import logging
import zipfile
import shapely
from shapely import make_valid, orient_polygons
from shapely.geometry import shape, mapping
from shapely.validation import explain_validity
from inspeccionar import read_shp

ROOT = Path(__file__).resolve().parents[1]
CONICET_SHA256 = '5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594'
NORMAL = {1869:'1869',1895:'1895',1914:'1914',1947:'1947_2026v2',1960:'1960_2026v2',
          1970:'1970',1980:'1980',1991:'1991',2001:'2001',2010:'2010'}
REPAIRS = {'1869':104,'1895':141,'1914':143}
NOTICE = ('Reconstrucción censal aproximada y no oficial. No representa control territorial efectivo, '
          'fronteras internacionales históricas ni territorios indígenas. Los códigos provinciales '
          'refieren a provincias actuales; los códigos no establecen continuidad entre censos.')

def save_geojson(relative, features):
    p=ROOT/relative;p.parent.mkdir(parents=True,exist_ok=True)
    payload=json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False,
                       separators=(',',':'),allow_nan=False).encode('utf-8')
    # Gzip determinista: sin fecha ni nombre de archivo en la cabecera.
    p.write_bytes(gzip.compress(payload,compresslevel=6,mtime=0))
    return {'path':relative,'bytes':p.stat().st_size,'uncompressed_bytes':len(payload),
            'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'features':len(features)}

def build_layer(z, year, suffix, auxiliary=False):
    member=f'Base deptos 1869-2022/Departamentos_{suffix}.shp'
    reader,crs=read_shp(z,member)
    if reader.encoding.lower() not in ('utf-8','utf8'):
        raise ValueError(f'La serie seleccionada debe pasar UTF-8 estricto: {member}')
    if crs.to_epsg()!=4326:
        raise ValueError(f'CRS inesperado {member}: {crs}')
    ids=Counter(str(r.as_dict().get('LINK_','')) for r in reader.records())
    features, repairs=[],[]
    layer_id=f'ceur-censo-{year}'+('-secciones-cf' if auxiliary else '')
    for i,sr in enumerate(reader.iterShapeRecords()):
        original=sr.record.as_dict(); geo=shape(sr.shape.__geo_interface__)
        repair=False
        if not geo.is_valid:
            if suffix not in REPAIRS or REPAIRS[suffix]!=i or original.get('LINK_')!='10901':
                raise ValueError(f'Geometría inválida no autorizada en lista de reparación: {member}:{i}')
            fixed=make_valid(geo,method='linework')
            delta=abs(fixed.area-geo.area)/max(abs(geo.area),1e-20)
            distance=geo.boundary.hausdorff_distance(fixed.boundary)
            if fixed.geom_type not in ('Polygon','MultiPolygon') or not fixed.is_valid or delta>1e-10 or distance>1e-9:
                raise ValueError(f'Reparación requiere revisión manual: {member}:{i}')
            repairs.append({'source_row':i,'source_id':original['LINK_'],'name':original['DEPTO'],
                            'reason':explain_validity(geo),'method':'GEOS make_valid linework',
                            'before_type':geo.geom_type,'after_type':fixed.geom_type,
                            'area_relative_delta':delta,'boundary_hausdorff_degrees':distance})
            geo=fixed;repair=True
        if geo.is_empty or not geo.is_valid:
            raise ValueError(f'Geometría inutilizable {member}:{i}')
        geo=orient_polygons(geo,exterior_cw=False)
        source_id=original.get('LINK_') or None
        warnings=[]
        if source_id is None:warnings.append('source_id_missing')
        elif ids[source_id]>1:warnings.append('source_id_duplicate_in_layer')
        if repair:warnings.append('topology_repaired')
        props={'layer_id':layer_id,'source_dataset':'conicet-11336-149867','source_version':'2026v2',
               'source_row':i,'source_id':source_id,'name':original.get('DEPTO'),
               'province_code_current_reference':original.get('PROV_COD'),
               'snapshot_year':year,'temporal_mode':'census_snapshot',
               'territorial_meaning':'reconstructed_census_unit','effective_control':None,
               'historical_status':'approximate_non_official','license_id':'CC-BY-2.5-AR',
               'topology_repaired':repair,'warnings':warnings,'source_properties':original}
        features.append({'type':'Feature','id':f'{layer_id}:r{i:04d}',
                         'geometry':mapping(geo),'properties':props})
    path=f'datos/frontend/{layer_id}.geojson.gz'
    entry=save_geojson(path,features)
    entry.update({'id':layer_id,'source_member':member,'snapshot_year':year,'auxiliary':auxiliary,
                  'crs':'OGC:CRS84','license_id':'CC-BY-2.5-AR','license_url':'https://creativecommons.org/licenses/by/2.5/ar/',
                  'attribution_id':'ceur','required_notice':NOTICE,'status':'usable_for_census_display_with_notices',
                  'historical_frontier_use':False,'statistical_join_by_source_id':not (None in [f['properties']['source_id'] for f in features] or any(v>1 for v in ids.values())),
                  'repairs':repairs})
    print(layer_id,len(features),'repairs',len(repairs),'gzip_bytes',entry['bytes'],flush=True)
    return entry

if __name__=='__main__':
    source=ROOT/'originales/Base_deptos_1869-2022.zip'
    if hashlib.sha256(source.read_bytes()).hexdigest()!=CONICET_SHA256:
        raise ValueError('Cambió el original: actualizar revisión de versión antes de preparar')
    with zipfile.ZipFile(source) as z:
        entries=[build_layer(z,y,s) for y,s in NORMAL.items()]
        entries.append(build_layer(z,1960,'1960_secc CF_2026v2',True))
    manifest={'schema_version':'0.1','package_id':'cartografia-abierta-censal-2026v2',
              'source_sha256':CONICET_SHA256,'coordinate_order':['longitude','latitude'],
              'transforms':['Shapefile to GeoJSON','strict UTF-8 DBF decoding','counterclockwise exterior rings',
                            'three audited make_valid linework repairs','stable per-layer row identifiers','gzip'],
              'simplification':False,'clipping':False,'source_properties_retained':True,
              'notice':NOTICE,'layers':entries,'excluded_members':['Departamentos_1970_IPUMS',
               'Departamentos_1980_IPUMS','Departamentos_2022_INDEC'],
              'software':{'shapely':shapely.__version__,'geos':shapely.geos_version_string}}
    (ROOT/'datos/frontend/manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')

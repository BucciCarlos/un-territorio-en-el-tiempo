#!/usr/bin/env python3
"""Paquete preliminar a precisión original; repara 3 anillos con bitácora explícita.

No lee ANIDA, no simplifica, no recorta, no une códigos ni interpola fechas.
La licencia del productor no implica validación historiográfica del proyecto.
"""
import gzip,hashlib,json,logging
from collections import Counter
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import shapefile
from shapely.geometry import shape,mapping
from shapely import make_valid
from shapely.geometry.polygon import orient
from shapely.ops import transform
from pyproj import Transformer
ROOT=Path(__file__).resolve().parents[1]
EXPECTED='5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594'
FILES={1869:'Departamentos_1869',1895:'Departamentos_1895',1914:'Departamentos_1914',1947:'Departamentos_1947_2026v2',1960:'Departamentos_1960_2026v2',1970:'Departamentos_1970',1980:'Departamentos_1980',1991:'Departamentos_1991',2001:'Departamentos_2001',2010:'Departamentos_2010'}
NOTICE='Divisiones censales aproximadas reconstruidas retrospectivamente sobre cartografía moderna. No son cartografía oficial, fronteras políticas ni prueba de control efectivo. Los códigos de provincia remiten a provincias actuales.'
ATTRIBUTION='Rodríguez, G. M. (2022; versión 2026 v2). Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010. CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 Argentina. Adaptación: conversión a GeoJSON UTF-8, identificadores por corte/fila, orientación de anillos y reparación técnica explícita de tres anillos; sin simplificación ni recorte.'
logging.getLogger('shapefile').setLevel(logging.ERROR)
def main():
 src=ROOT/'datos/originales/Base_deptos_1869-2022.zip';assert hashlib.sha256(src.read_bytes()).hexdigest()==EXPECTED
 out=ROOT/'datos/frontend';out.mkdir(exist_ok=True)
 catalog={'schema_version':'0.1','status':'preliminary_research_package','source_id':'conicet-11336-149867-2026v2','source_sha256':EXPECTED,'source_url':'https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full','license_id':'CC-BY-2.5-AR','license_url':'https://creativecommons.org/licenses/by/2.5/ar/','attribution':ATTRIBUTION,'notice':NOTICE,'layers':[],'excluded_files':['*IPUMS*','*2022_INDEC*','Departamentos_1960_secc CF_2026v2'],'historical_validation':'methodology_reviewed; feature_by_feature_review_pending','topology_status':'individual_geometries_valid; original_small_overlaps_retained; completeness_not_certified'}
 ledger=[];project=Transformer.from_crs(4326,6933,always_xy=True).transform
 with ZipFile(src) as z:
  for year,name in FILES.items():
   stem='Base deptos 1869-2022/'+name
   reader=shapefile.Reader(shp=BytesIO(z.read(stem+'.shp')),shx=BytesIO(z.read(stem+'.shx')),dbf=BytesIO(z.read(stem+'.dbf')),encoding='utf-8')
   features=[]
   codes=Counter(str(r['LINK_']) for r in reader.iterRecords())
   for row,sr in enumerate(reader.iterShapeRecords()):
    attrs=sr.record.as_dict();g=shape(sr.shape.__geo_interface__);original=g;repaired=not g.is_valid
    if repaired:
     from shapely.validation import explain_validity
     reason=explain_validity(g);g=make_valid(g)
     assert g.geom_type in ('Polygon','MultiPolygon')
     ledger.append({'year':year,'source_row':row,'source_name':attrs['DEPTO'],'reason':reason,'operation':'GEOS make_valid','input_type':original.geom_type,'output_type':g.geom_type,'original_planar_area_degree2':original.area,'repaired_planar_area_degree2':g.area,'projected_area_delta_m2_epsg6933':transform(project,g).area-transform(project,original).area,'review_status':'technical_only; historical_review_pending'})
    g=orient(g,sign=1.0)
    assert g.is_valid and not g.is_empty and g.geom_type in ('Polygon','MultiPolygon')
    fid=f'conicet-2026v2-{year}-{row:04d}'
    code=str(attrs['LINK_'])
    props={'id':fid,'name':attrs['DEPTO'],'snapshot_year':year,'temporal_mode':'snapshot','territorial_category':'census_reconstruction','source_id':catalog['source_id'],'source_row':row,'source_layer':name,'source_code':code or None,'province_reference_code':attrs['PROV_COD'],'source_attributes':attrs,'code_status':'missing' if not code else 'duplicate_within_snapshot' if codes[code]>1 else 'unique_within_snapshot','historical_accuracy':'approximate; not_quantified','is_official':False,'geometry_repaired':repaired,'historical_review_status':'pending','notice_id':'census-reconstruction-notice'}
    features.append({'type':'Feature','id':fid,'properties':props,'geometry':mapping(g)})
   fc={'type':'FeatureCollection','features':features}
   payload=(json.dumps(fc,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode()
   rel=f'conicet-{year}.geojson.gz';packed=gzip.compress(payload,compresslevel=6,mtime=0);(out/rel).write_bytes(packed)
   layer={'id':f'conicet-{year}','path':rel,'format':'GeoJSON RFC 7946 compressed with gzip','bytes':len(packed),'uncompressed_bytes':len(payload),'sha256':hashlib.sha256(packed).hexdigest(),'uncompressed_sha256':hashlib.sha256(payload).hexdigest(),'snapshot_year':year,'temporal_mode':'snapshot','category':'census_reconstruction','features':len(features),'individual_valid_geometries':len(features),'repairs':sum(f['properties']['geometry_repaired'] for f in features),'status':'preliminary_research_package','license_id':catalog['license_id'],'notice_id':'census-reconstruction-notice'}
   catalog['layers'].append(layer)
   print(year,len(features),len(packed),'repairs',layer['repairs'],flush=True)
 (out/'catalogo-2c.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
 (out/'ATRIBUCION-2c.txt').write_text(ATTRIBUTION+'\n\n'+NOTICE+'\n')
 (ROOT/'validacion/reparaciones-frontend-2c.json').write_text(json.dumps(ledger,ensure_ascii=False,indent=2)+'\n')
 print('total',sum(l['features'] for l in catalog['layers']),'compressed bytes',sum(l['bytes'] for l in catalog['layers']))
if __name__=='__main__':main()

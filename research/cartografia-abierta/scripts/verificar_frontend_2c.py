#!/usr/bin/env python3
"""Verifica el contrato y cada geometría contra su SHP de origen."""
import gzip,hashlib,json
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import shapefile
from shapely.geometry import shape
from shapely.geometry.polygon import orient
from shapely import make_valid
ROOT=Path(__file__).resolve().parents[1]
def main():
 cat=json.loads((ROOT/'datos/frontend/catalogo-2c.json').read_text());report={'checks':[],'layers':[]}
 seen=set();total=0;repairs=0
 with ZipFile(ROOT/'datos/originales/Base_deptos_1869-2022.zip') as z:
  assert hashlib.sha256((ROOT/'datos/originales/Base_deptos_1869-2022.zip').read_bytes()).hexdigest()==cat['source_sha256']
  for layer in cat['layers']:
   p=ROOT/'datos/frontend'/layer['path'];b=p.read_bytes();assert hashlib.sha256(b).hexdigest()==layer['sha256']
   raw=gzip.decompress(b);assert hashlib.sha256(raw).hexdigest()==layer['uncompressed_sha256'];fc=json.loads(raw)
   assert fc['type']=='FeatureCollection' and 'crs' not in fc and len(fc['features'])==layer['features']
   name=fc['features'][0]['properties']['source_layer'];stem='Base deptos 1869-2022/'+name
   assert 'IPUMS' not in name and 'INDEC' not in name and 'secc CF' not in name
   r=shapefile.Reader(shp=BytesIO(z.read(stem+'.shp')),dbf=BytesIO(z.read(stem+'.dbf')),encoding='utf-8')
   assert len(r)==len(fc['features'])
   for row,(f,sr) in enumerate(zip(fc['features'],r.iterShapeRecords())):
    props=f['properties'];assert f['id']==props['id'] and f['id'] not in seen;seen.add(f['id'])
    assert props['source_row']==row and props['snapshot_year']==layer['snapshot_year']
    assert props['temporal_mode']=='snapshot' and props['territorial_category']=='census_reconstruction'
    assert props['source_attributes']==sr.record.as_dict()
    original=shape(sr.shape.__geo_interface__);repaired=not original.is_valid
    expected=orient(make_valid(original) if repaired else original,sign=1.0);actual=shape(f['geometry'])
    assert actual.is_valid and not actual.is_empty and actual.geom_type in ('Polygon','MultiPolygon')
    assert expected.equals_exact(actual,0.0)
    assert props['geometry_repaired']==repaired;repairs+=repaired;total+=1
   report['layers'].append({'id':layer['id'],'count':len(fc['features']),'sha256':layer['sha256'],'result':'PASS'})
 assert total==4771 and repairs==3 and len(cat['layers'])==10
 report.update(result='PASS',total_features=total,unique_ids=len(seen),geometry_repairs=repairs)
 report['checks']=['SHA-256 archive and outputs','4771 features: none dropped','10 discrete snapshots','all source attributes preserved','all unique synthetic IDs','exact geometry match after documented repair/winding only','all geometries individually valid and nonempty','IPUMS, INDEC 2022 and alternate CABA layer excluded']
 (ROOT/'validacion/paquete-frontend-2c.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({k:report[k] for k in ['result','total_features','unique_ids','geometry_repairs']}))
if __name__=='__main__':main()

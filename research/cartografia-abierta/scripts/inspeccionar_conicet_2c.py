#!/usr/bin/env python3
"""Valida directamente los 14 SHP del ZIP, sin reparación ni simplificación."""
import csv, hashlib, json, logging, math
from collections import Counter
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import shapefile
from pyproj import CRS
from shapely.geometry import shape
from shapely.validation import explain_validity
from shapely import make_valid, STRtree
ROOT=Path(__file__).resolve().parents[1]
ZIP=ROOT/'datos/originales/Base_deptos_1869-2022.zip'
EXPECTED='5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594'
logging.getLogger('shapefile').setLevel(logging.ERROR)
def reader(z,stem,encoding):
 return shapefile.Reader(shp=BytesIO(z.read(stem+'.shp')), shx=BytesIO(z.read(stem+'.shx')), dbf=BytesIO(z.read(stem+'.dbf')), encoding=encoding)
def main():
 assert hashlib.sha256(ZIP.read_bytes()).hexdigest()==EXPECTED
 output={'source_sha256':EXPECTED,'method':'GEOS individual validity; pairwise positive-area overlaps, coordinate degrees squared (diagnostic, not land km2); no repairs','versions':{},'layers':[]}
 import shapely, pyproj
 output['versions']={'shapely':shapely.__version__,'GEOS':shapely.geos_version_string,'pyproj':pyproj.__version__,'pyshp':shapefile.__version__}
 with ZipFile(ZIP) as z:
  output['zip_entries']=[{'path':i.filename,'bytes':i.file_size,'crc32':f'{i.CRC:08x}'} for i in z.infolist()]
  output['zip_crc_error']=z.testzip()
  for filename in z.namelist():
   if not filename.endswith('.shp'): continue
   stem=filename[:-4]; name=Path(stem).name
   encoding='utf-8'
   try: list(reader(z,stem,encoding).iterRecords())
   except UnicodeDecodeError: encoding='cp1252'
   r=reader(z,stem,encoding); records=[x.as_dict() for x in r.iterRecords()]
   crs=CRS.from_wkt(z.read(stem+'.prj').decode())
   layer={'name':name,'shp_sha256':hashlib.sha256(z.read(filename)).hexdigest(),'count':len(r),'shape_type':r.shapeType,'encoding':encoding,'encoding_declared':False,'crs_wkt':crs.to_wkt(),'crs_authority':crs.to_authority(),'crs_equivalent_4326_ignore_axis_order':crs.equals(CRS.from_epsg(4326),ignore_axis_order=True),'bbox':list(r.bbox),'fields':r.fields[1:],'invalid':[],'empty':[],'geometry_types':{},'nonfinite_or_out_of_range':[],'identifier_checks':{},'overlaps':[],'overlap_area_threshold_degree2':1e-12}
   geoms=[]
   for index,s in enumerate(r.iterShapes()):
    g=shape(s.__geo_interface__); geoms.append(g)
    if g.is_empty: layer['empty'].append(index)
    if not g.is_valid: layer['invalid'].append({'source_row':index,'attributes':records[index],'reason':explain_validity(g),'make_valid_type':make_valid(g).geom_type})
    if any(not math.isfinite(x) or not(-180<=x<=180 and -90<=y<=90) or not math.isfinite(y) for x,y in s.points): layer['nonfinite_or_out_of_range'].append(index)
   layer['geometry_types']=dict(Counter(g.geom_type for g in geoms))
   for key in ['LINK_','LINK','id','cde']:
    if key in records[0]:
     values=[str(a.get(key,'')) for a in records]; c=Counter(values)
     layer['identifier_checks'][key]={'missing_rows':[i for i,v in enumerate(values) if not v or v=='None'],'duplicates':{k:n for k,n in c.items() if n>1}}
   # Reparaciones únicamente en memoria para poder diagnosticar intersecciones.
   # No se escriben geometrías reparadas ni se declara cobertura histórica.
   fixed=[make_valid(g) if not g.is_valid else g for g in geoms]
   tree=STRtree(fixed)
   for i,g in enumerate(fixed):
    for j in tree.query(g,predicate='intersects'):
     j=int(j)
     if j<=i: continue
     area=g.intersection(fixed[j]).area
     if area>1e-12: layer['overlaps'].append({'rows':[i,j],'degree2':area})
   layer['null_attributes']={key:sum(v.get(key) in (None,'') for v in records) for key in records[0]}
   csv_path=ROOT/'validacion'/f'2c-atributos-{name}.csv'
   with csv_path.open('w',encoding='utf-8',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=['source_row']+list(records[0]));writer.writeheader()
    for i,attributes in enumerate(records): writer.writerow({'source_row':i,**attributes})
   output['layers'].append(layer)
   (ROOT/'validacion/conicet-2c.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
   print(name,len(r),encoding,'invalid',len(layer['invalid']),'overlaps',len(layer['overlaps']),'IDs',layer['identifier_checks'],flush=True)
if __name__=='__main__':main()

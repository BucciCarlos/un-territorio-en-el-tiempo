#!/usr/bin/env python3
"""Cotejo geométrico acotado, no editor de datos. Requiere shapely/pyproj en entorno externo."""
import argparse,csv,json,hashlib
from pathlib import Path
from collections import defaultdict
from shapely.geometry import shape,Polygon,LineString,box
from shapely import union_all,make_valid
from shapely.ops import transform
from shapely.validation import explain_validity
from pyproj import Transformer
REPO=Path(__file__).resolve().parents[2]
CODES=['38','66','34','22','54','18','86','10','90']
REGION=box(-74,-33,-52,-20)
PROJECT=Transformer.from_crs('EPSG:4326','EPSG:6933',always_xy=True).transform

def read(p):return json.loads(p.read_bytes())
def fixed(g,errors,ident):
 if not g.is_valid:errors.append({'id':ident,'reason':explain_validity(g)});g=make_valid(g)
 return g

def main():
 p=argparse.ArgumentParser();p.add_argument('--out',required=True);args=p.parse_args();out=Path(args.out).resolve()
 if out==REPO or REPO in out.parents:raise ValueError('Resultados de cotejo fuera del repositorio')
 out.mkdir(parents=True,exist_ok=True);errors=[];d=read(out/'derivados.json')
 current=read(REPO/'frontend/public/data/geo/censos/2010.geojson');groups=defaultdict(list);names={}
 for f in current['features']:
  k=f['properties']['prov_cod'];g=shape(f['geometry']);names[k]=f['properties']['prov_nombre_actual']
  if k in CODES:groups[k].append(fixed(g,errors,'2010:'+f['properties']['id']))
 local={k:union_all(groups[k]) for k in CODES}
 official=read(out/'ign/provincia.geojson');officialBy={f['properties']['in1']:fixed(shape(f['geometry']),errors,'IGN:'+f['id']) for f in official['features'] if f['properties']['in1'] in CODES};del official
 def silhouette(key):
  g=Polygon()
  for r in d[key]:
   if r['marco']!='insular_o_antartico':g=g.symmetric_difference(fixed(Polygon(r['coords']),errors,key))
  return g
 old=silhouette('outline1869');new=silhouette('outline2010')
 oldlines=union_all([LineString(l) for l in read(out/'limites-antes.json')['lines']]);fulllines=union_all([LineString([[round(x,4),round(y,4)]for x,y in l]) for l in d['fullLines2010']])
 missing=fulllines.difference(oldlines).intersection(REGION)
 rows=[]
 for k in CODES:
  g,h=local[k],officialBy[k];a,b=transform(PROJECT,g),transform(PROJECT,h)
  row={'code':k,'province':names[k],'local_area_km2':a.area/1e6,'ign_area_km2':b.area/1e6,'iou':a.intersection(b).area/a.union(b).area,
    'local_missing_from_1869_km2':transform(PROJECT,g.difference(old)).area/1e6,
    'local_missing_from_2010_outline_km2':transform(PROJECT,g.difference(new)).area/1e6,
    'difference_local_vs_ign_km2':a.symmetric_difference(b).area/1e6,
    'clipped_lines_near_province_km':transform(PROJECT,missing).intersection(a.boundary.buffer(1000)).length/1000,
    'local_parts':len(g.geoms) if hasattr(g,'geoms') else 1,'local_valid':g.is_valid,'ign_valid':h.is_valid}
  rows.append(row)
 localUnion=union_all(list(local.values()));officialUnion=union_all(list(officialBy.values()))
 localOverlap=sum(transform(PROJECT,g).area for g in local.values())-transform(PROJECT,localUnion).area
 officialOverlap=sum(transform(PROJECT,g).area for g in officialBy.values())-transform(PROJECT,officialUnion).area
 country=read(out/'ign/pais.geojson');countryNorth=union_all([fixed(shape(f['geometry']),errors,'IGN:pais').intersection(REGION) for f in country['features']]);del country
 metrics={'region':[-74,-33,-52,-20],'metricCRS':'EPSG:6933 (áreas y longitudes de cotejo aproximadas, no demarcación)',
  'projectionRoundTripMaxDegrees':d['projectionRoundTripMaxDegrees'],
  'missingClippedLinesNorthKm':transform(PROJECT,missing).length/1000,
  'oldClippedLineCount':len(read(out/'limites-antes.json')['lines']),'fullLineCount':len(d['fullLines2010']),
  'localProvinceOverlapKm2':localOverlap/1e6,'ignProvinceOverlapKm2':officialOverlap/1e6,
  'officialProvincesOutsideCountryNorthKm2':transform(PROJECT,officialUnion.difference(countryNorth)).area/1e6,
  'localProvincesOutsideCountryNorthKm2':transform(PROJECT,localUnion.difference(countryNorth)).area/1e6,
  'comparisonRepairsOnly':errors,'provinces':rows}
 for layer in ['linea_de_limite_FA004','linea_de_limite_070111']:
  lines=read(out/'ign'/f'{layer}.geojson');g=union_all([shape(f['geometry']).intersection(REGION) for f in lines['features']]);p=transform(PROJECT,g)
  target=transform(PROJECT,new.boundary if 'FA004' in layer else fulllines)
  metrics[layer]={'features':len(lines['features']),'northLengthKm':p.length/1000,'fractionWithin1kmOfLocalReference':p.intersection(target.buffer(1000)).length/p.length,
                  'northNames':[f['properties'].get('fna') for f in lines['features'] if shape(f['geometry']).intersects(REGION)]}
 with (out/'comparacion.csv').open('w',newline='')as f:w=csv.DictWriter(f,fieldnames=rows[0].keys(),lineterminator="\n");w.writeheader();w.writerows(rows)
 (out/'comparacion.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({k:v for k,v in metrics.items() if k not in ['provinces','linea_de_limite_FA004','linea_de_limite_070111','comparisonRepairsOnly']},indent=2))
 for row in rows:print(row['province'],'IoU',round(row['iou'],5),'fuera contorno1869 km²',round(row['local_missing_from_1869_km2'],1),'fuera2010',round(row['local_missing_from_2010_outline_km2'],4))
 print('Reparaciones solo cotejo',len(errors))
if __name__=='__main__':main()

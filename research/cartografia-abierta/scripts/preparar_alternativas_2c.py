#!/usr/bin/env python3
"""Extrae Cliopatria argentina sin modificar sus coordenadas; uso de investigación."""
import hashlib,json,math
from collections import Counter,defaultdict
from pathlib import Path
from zipfile import ZipFile
from shapely.geometry import shape
from shapely.validation import explain_validity
ROOT=Path(__file__).resolve().parents[1]
COMMIT='5f433377139a6eeaeacbdc894b70f8805b72c8b5'
NAMES={'Río de la Plata','Argentine Confederation','State of Buenos Aires','Argentine Republic'}
def main():
 zpath=ROOT/f'datos/originales/cliopatria-{COMMIT}.geojson.zip'
 with ZipFile(zpath) as z:
  member=next(n for n in z.namelist() if n.endswith('.geojson'))
  raw=z.read(member);data=json.loads(raw)
 selected=[];report={'archive_sha256':hashlib.sha256(zpath.read_bytes()).hexdigest(),'commit':COMMIT,'member':member,'member_sha256':hashlib.sha256(raw).hexdigest(),'global_count':len(data['features']),'selection':sorted(NAMES),'crs':'EPSG:4326 (documentación del productor; coordenadas lon/lat comprobadas)','layers':{},'historical_status':'pending_expert_review','repairs':0}
 for index,f in enumerate(data['features']):
  if f['properties']['Name'] not in NAMES:continue
  g=shape(f['geometry']);attrs=f['properties'];fid=f'cliopatria:{COMMIT[:12]}:{index}'
  selected.append({'type':'Feature','id':fid,'properties':{**attrs,'source_row':index,'historical_status':'pending_expert_review'},'geometry':f['geometry']})
  item=report['layers'].setdefault(attrs['Name'],{'rows':[],'from_year':attrs['FromYear'],'to_year':attrs['ToYear'],'invalid':[],'empty':[],'types':Counter(),'coordinates_out_of_range':[]})
  item['from_year']=min(item['from_year'],attrs['FromYear']);item['to_year']=max(item['to_year'],attrs['ToYear']);item['types'][g.geom_type]+=1
  item['rows'].append({'id':fid,'from_year':attrs['FromYear'],'to_year':attrs['ToYear'],'bbox':list(g.bounds),'reported_area_km2':attrs['Area']})
  if not g.is_valid:item['invalid'].append({'id':fid,'reason':explain_validity(g)})
  if g.is_empty:item['empty'].append(fid)
  def coords(x):
   if isinstance(x[0],(int,float)):yield x
   else:
    for y in x:yield from coords(y)
  if any(not(math.isfinite(p[0]) and math.isfinite(p[1]) and -180<=p[0]<=180 and -90<=p[1]<=90) for p in coords(f['geometry']['coordinates'])):item['coordinates_out_of_range'].append(fid)
 report['selected_count']=len(selected)
 for item in report['layers'].values():
  intervals=sorted((r['from_year'],r['to_year']) for r in item['rows']);item['temporal_gaps']=[];end=intervals[0][1]
  for start,stop in intervals[1:]:
   if start>end+1:item['temporal_gaps'].append([end+1,start-1])
   end=max(end,stop)
 out=ROOT/'datos/candidatos';out.mkdir(exist_ok=True)
 (out/'cliopatria-argentina.geojson').write_text(json.dumps({'type':'FeatureCollection','features':selected},ensure_ascii=False,separators=(',',':'))+'\n')
 (ROOT/'validacion/cliopatria-2c.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print('selected',len(selected))
 for name,item in report['layers'].items():print(name,len(item['rows']),item['from_year'],item['to_year'],'invalid',len(item['invalid']),'gaps',item['temporal_gaps'])
if __name__=='__main__':main()

#!/usr/bin/env python3
"""Genera entradas aisladas y analiza la traza snap, sin simplificar ni redondear."""
import json
import subprocess
import sys
import zipfile
import numpy as np
from shapely.geometry import mapping,shape
from auditar import OUT,ROOT,ZIP,CUTS,read_zip,valid,area,overlaps,dump,GEOD

YEARS=[1869,1947,1960,2010]
if __name__=='__main__':
    folder=OUT/'experimentos';folder.mkdir(exist_ok=True)
    with zipfile.ZipFile(ZIP) as z:
        for y in YEARS:
            records=read_zip(z,CUTS[y])
            records=[r for r in records if not(y==1947 and r['props']['DEPTO']=='Montecarlo')]
            fc={'type':'FeatureCollection','features':[{'type':'Feature',
                'properties':{'source_row':r['row'],'name':r['props']['DEPTO']},
                'geometry':mapping(r['geom'])} for r in records]}
            (folder/f'entrada-{y}.geojson').write_text(json.dumps(fc,separators=(',',':'),ensure_ascii=False))
    run=subprocess.run(['node',str(OUT/'scripts/snap.js')],capture_output=True,text=True)
    (OUT/'evidencia/snap-ejecucion.txt').write_text(run.stdout+run.stderr)
    print(run.stdout,flush=True)
    if run.returncode:raise RuntimeError(run.stderr)
    reports=[]
    for y in YEARS:
        t=json.loads((OUT/f'evidencia/snap-traza-{y}.json').read_text());c=t['changes']
        distances=[abs(GEOD.inv(*r['before'],*r['after'])[2]) for r in c]
        raw=json.loads((folder/f'entrada-{y}.geojson').read_text())['features']
        snapped=json.loads((folder/f'snap-{y}.geojson').read_text())['features']
        byrow={f['properties']['source_row']:f for f in snapped}
        changes=[]
        for f in raw:
            row=f['properties']['source_row'];g0=valid(shape(f['geometry']))
            g1=valid(shape(byrow[row]['geometry']))
            dif=area(g0.symmetric_difference(g1))
            changes.append({'row':row,'name':f['properties']['name'],
              'source_area_km2':area(g0),'snap_area_km2':area(g1),'symmetric_difference_km2':dif})
        labels=[f['properties'] for f in snapped]
        ov=overlaps([valid(shape(f['geometry'])) for f in snapped],labels)
        report={'year':y,'snap_tolerance_degrees':t['tolerance_degrees'],
          'snapped_vertices':t['moved_count'],'geodesic_vertex_displacement_max_m':max(distances,default=0),
          'displacement_percentiles_m':{str(p):float(np.percentile(distances,p)) for p in [50,95,99]} if distances else {},
          'worst_vertex':dict(c[int(np.argmax(distances))],geodesic_distance_m=max(distances)) if distances else None,
          'unit_changes':changes,'overlaps_after_snap_before_simplification':ov,
          'max_unit_symmetric_difference_km2':max(r['symmetric_difference_km2'] for r in changes)}
        reports.append(report);print(y,'max_snap_m',report['geodesic_vertex_displacement_max_m'],'ov',len(ov),flush=True)
    dump('snap-aislado.json',reports)

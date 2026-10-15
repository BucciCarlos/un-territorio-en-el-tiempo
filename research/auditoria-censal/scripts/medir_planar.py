#!/usr/bin/env python3
"""Completa las superficies de overlays sin repetir compresión ni métricas por unidad."""
import json,zipfile
from shapely.geometry import shape
from shapely.ops import unary_union
from auditar import OUT,ROOT,ZIP,CUTS,read_zip,valid,overlaps,overlay_area,dump

if __name__=='__main__':
    with zipfile.ZipFile(ZIP) as z:
        for year,suffix in CUTS.items():
            r=json.loads((OUT/f'evidencia/corte-{year}.json').read_text())
            records=read_zip(z,suffix);sg=[valid(x['geom']) for x in records]
            labels0=[{'row':x['row'],'name':x['props']['DEPTO'],'code':x['props']['LINK_']} for x in records]
            fs=json.loads((ROOT/f'data/layers/{year}.geojson').read_text())['features']
            tg=[shape(f['geometry']) for f in fs];labels1=[{'id':f['id'],'name':f['properties']['nombre']} for f in fs]
            r['original_overlaps']=overlaps(sg,labels0);r['derived_overlaps']=overlaps(tg,labels1)
            r['original_overlap_km2']=sum(x['area_km2'] for x in r['original_overlaps'])
            r['derived_overlap_km2']=sum(x['area_km2'] for x in r['derived_overlaps'])
            u0=unary_union(sg);u1=unary_union(tg)
            r['coverage_loss_km2']=overlay_area(u0.difference(u1));r['coverage_added_km2']=overlay_area(u1.difference(u0))
            r['overlay_area_method']='EPSG:6933; segmentize 0.001 degrees before projection; polygonal components only'
            dump(f'corte-{year}.json',r)
            print(year,'overlap_km2',r['derived_overlap_km2'],'lost',r['coverage_loss_km2'],'added',r['coverage_added_km2'],flush=True)

#!/usr/bin/env python3
"""Huecos de la unión original y su cobertura por 3B; no inventa una máscara histórica."""
import json,zipfile
from shapely.geometry import Polygon,shape
from shapely.ops import unary_union
from auditar import OUT,ROOT,ZIP,CUTS,read_zip,valid,parts,area,overlay_area,dump

if __name__=='__main__':
    rows=[]
    with zipfile.ZipFile(ZIP) as z:
        for year,suffix in CUTS.items():
            original=unary_union([valid(r['geom']) for r in read_zip(z,suffix)])
            target=unary_union([shape(f['geometry']) for f in json.loads((ROOT/f'data/layers/{year}.geojson').read_text())['features']])
            holes=[]
            for polygon in parts(original):
                for ring in polygon.interiors:
                    h=Polygon(ring);a=overlay_area(h)
                    if a<1e-8:continue
                    holes.append({'area_km2':a,'filled_by_3b_km2':overlay_area(h.intersection(target)),
                                  'geodesic_diagnostic_km2':area(h),
                                  'native_square_degrees':h.area,'bbox':list(h.bounds)})
            holes.sort(key=lambda x:-x['area_km2'])
            rows.append({'year':year,'source_holes_over_0_01m2':len(holes),
                         'source_holes_over_1m2':sum(h['area_km2']>1e-6 for h in holes),
                         'source_holes_over_0_01km2':sum(h['area_km2']>0.01 for h in holes),
                         'area_km2':sum(h['area_km2'] for h in holes),'holes':holes})
            print(year,'source hole area',rows[-1]['area_km2'],'max',holes[0]['area_km2'] if holes else 0,flush=True)
    dump('huecos-fuente.json',rows)

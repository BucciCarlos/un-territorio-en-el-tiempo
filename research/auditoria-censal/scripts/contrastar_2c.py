#!/usr/bin/env python3
"""Comprueba cada registro de la entrega 2C contra el ZIP, no contra sus informes."""
import json,zipfile,gzip
from shapely.geometry import shape
from auditar import OUT,C2,ZIP,CUTS,read_zip,valid,dump

if __name__=='__main__':
    manifest=json.loads((C2/'datos/frontend/manifest.json').read_text());rows=[]
    with zipfile.ZipFile(ZIP) as z:
        for entry in manifest['layers']:
            suffix='1960_secc CF_2026v2' if entry['auxiliary'] else CUTS[entry['snapshot_year']]
            records=read_zip(z,suffix);features=json.loads(gzip.decompress((C2/entry['path']).read_bytes()))['features']
            assert len(records)==len(features)
            differences=[]
            for r,f in zip(records,features):
                if f['properties']['source_row']!=r['row'] or f['properties']['source_properties']!=r['props']:
                    differences.append({'row':r['row'],'type':'attributes'})
                if not valid(r['geom']).equals(shape(f['geometry'])):
                    differences.append({'row':r['row'],'type':'geometry'})
            rows.append({'layer':entry['id'],'features':len(features),'source_member':entry['source_member'],
                         'differences_after_three_documented_source_make_valid_repairs':differences})
            print(entry['id'],len(features),'differences',len(differences),flush=True)
    dump('contraste-2c-zip.json',rows)

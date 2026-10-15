#!/usr/bin/env python3
"""Comprueba datos realmente entregados y solapamientos interiores entre unidades.

No certifica exactitud histórica, ausencia de huecos, coincidencia con tratados,
ni equivalencia de códigos entre censos.
"""
from pathlib import Path
import gzip
import hashlib
import json
import math
import shapely
import zipfile
from shapely.geometry import shape
from shapely.strtree import STRtree
from inspeccionar import read_shp

ROOT=Path(__file__).resolve().parents[1]

if __name__=='__main__':
    manifest=json.loads((ROOT/'datos/frontend/manifest.json').read_text());report=[]
    attributions=json.loads((ROOT/'datos/frontend/attributions.json').read_text())
    assert len(manifest['layers'])==11
    assert sum(e['features'] for e in manifest['layers'])==4791
    for entry in manifest['layers']:
        assert entry['attribution_id'] in attributions
        assert not any(v in entry['source_member'] for v in ('IPUMS','2022_INDEC'))
        path=ROOT/entry['path'];data=path.read_bytes()
        assert hashlib.sha256(data).hexdigest()==entry['sha256'],entry['id']
        fc=json.loads(gzip.decompress(data));features=fc['features']
        assert len(features)==entry['features']
        ids=[f['id'] for f in features];assert len(set(ids))==len(ids)
        assert all(f['properties']['snapshot_year']==entry['snapshot_year'] for f in features)
        assert all(f['properties']['effective_control'] is None for f in features)
        if entry['snapshot_year']==1869:
            # Regresión significativa: una lectura Latin-1 convertía estos nombres
            # verificables en CaÃ±uelas / BelÃ©n, aun si la geometría seguía válida.
            names={f['properties']['name'] for f in features}
            assert 'Cañuelas' in names and 'Belén' in names
            assert 'CaÃ±uelas' not in names and 'BelÃ©n' not in names
        with zipfile.ZipFile(ROOT/'originales/Base_deptos_1869-2022.zip') as z:
            reader,crs=read_shp(z,entry['source_member'])
            assert len(reader)==len(features)
            for i,record in enumerate(reader.records()):
                assert features[i]['properties']['source_row']==i
                assert features[i]['properties']['source_properties']==record.as_dict()
        geoms=[shape(f['geometry']) for f in features]
        assert all(g.is_valid and not g.is_empty and g.geom_type in ('Polygon','MultiPolygon') for g in geoms)
        for g in geoms:
            for x,y in shapely.get_coordinates(g):
                assert math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90
        tree=STRtree(geoms);overlaps=[]
        # Umbral numérico en grados cuadrados: informe diagnóstico, no tolerancia histórica.
        for i,g in enumerate(geoms):
            for j in tree.query(g,predicate='intersects'):
                if int(j)<=i:continue
                intersection=g.intersection(geoms[int(j)])
                if intersection.area>1e-10:
                    overlaps.append({'a':ids[i],'b':ids[int(j)],'area_square_degrees':intersection.area})
        r={'layer_id':entry['id'],'records':len(features),'invalid_count':0,'unique_feature_ids':True,
           'sha256_matches':True,'overlap_threshold_square_degrees':1e-10,
           'interior_overlaps':overlaps,'overlap_count':len(overlaps),
           'gap_validation':'not_evaluated_without_authoritative_historical_coverage_mask'}
        report.append(r)
        print(entry['id'],'valid',len(features),'overlap_pairs',len(overlaps),flush=True)
    reference_report=[]
    for entry in manifest['reference_layers']:
        assert entry['attribution_id'] in attributions
        raw=(ROOT/entry['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==entry['sha256']
        fc=json.loads(gzip.decompress(raw));features=fc['features']
        assert len(features)==entry['features']==7
        assert len({f['id'] for f in features})==7
        for f in features:
            assert f['properties']['temporal_mode']=='current_reference'
            g=shape(f['geometry']);assert g.is_valid and not g.is_empty
            for x,y in shapely.get_coordinates(g):
                assert math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90
        reference_report.append({'id':entry['id'],'features':7,'valid':True,'sha256_matches':True})
    assert len(reference_report)==1
    (ROOT/'evidencia/validacion-referencias-paquete.json').write_text(json.dumps(reference_report,indent=2)+'\n')
    (ROOT/'evidencia/validacion-paquete.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')

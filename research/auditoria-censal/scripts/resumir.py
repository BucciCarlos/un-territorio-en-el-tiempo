#!/usr/bin/env python3
from pathlib import Path
from collections import Counter
import csv,gzip,hashlib,json
from auditar import OUT,ROOT,C2,CUTS,dump

if __name__=='__main__':
    reports=[json.loads((OUT/f'evidencia/corte-{y}.json').read_text()) for y in CUTS]
    m2=json.loads((C2/'datos/frontend/manifest.json').read_text())
    layers2=[]
    for e in m2['layers']:
        raw=(C2/e['path']).read_bytes();payload=gzip.decompress(raw);fc=json.loads(payload)
        assert len(fc['features'])==e['features']
        layers2.append({'path':e['path'],'year':e['snapshot_year'],'auxiliary':e['auxiliary'],
                        'entities':len(fc['features']),'compressed':len(raw),'uncompressed':len(payload),
                        'sha256':hashlib.sha256(raw).hexdigest()})
    def add_size(rows):return {'entities':sum(x['entities'] for x in rows),'raw':sum(x['uncompressed'] for x in rows),
                              'gzip_actual_level6':sum(x['compressed'] for x in rows)}
    c3={'entities':sum(r['counts']['derived'] for r in reports)}
    for k in ['bytes','gzip6','gzip9']:c3[k]=sum(r['actual_3b_file'][k] for r in reports)
    common={side:{k:sum(r['geometry_only_common_schema'][side][k] for r in reports) for k in ['bytes','gzip6','gzip9']}
            for side in ['source','derived']}
    summary={'source_original_total':sum(r['counts']['original'] for r in reports),
             'derived_total':c3['entities'],'auxiliary_cf_1960_count':20,
             'count_reconciliation':'4791 = 4771 main + 20 auxiliary; 4770 = 4771 main - Montecarlo 1947',
             'sizes':{'2c_eleven':add_size(layers2),'2c_main_ten':add_size([e for e in layers2 if not e['auxiliary']]),
                      '3b_actual_ten':c3,'same_4770_geometry_only_schema':common},'2c_file_measurements':layers2,
             'source_vertices':sum(u['source_vertices'] for r in reports for u in r['units']),
             'derived_vertices':sum(u['derived_vertices'] for r in reports for u in r['units']),
             'source_components_retained_units':sum(u['source_components'] for r in reports for u in r['units']),
             'derived_components':sum(u['derived_components'] for r in reports for u in r['units']),
             'unit_snapshots_area_delta_over5':sum(abs(u['net_area_pct'])>5 for r in reports for u in r['units']),
             'units_area_delta_over20':[u for r in reports for u in r['units'] if abs(u['net_area_pct'])>20],
             'derived_invalid_total':sum(len(r['derived_invalid']) for r in reports),
             'new_closed_holes_total':sum(len(r['new_closed_holes']) for r in reports),
             'all_frontend_copies_equal_data':all((ROOT/f'frontend/public/data/geo/censos/{y}.geojson').read_bytes()==(ROOT/f'data/layers/{y}.geojson').read_bytes() for y in CUTS),
             'precision_exception_features':sum(len(r['precision_exceptions']) for r in reports)}
    dump('resumen.json',summary)
    fields=['year','original','derived','source_vertices','derived_vertices','source_components','derived_components',
            'source_overlap_pairs_over_1m2','derived_overlap_pairs_over_1m2','source_overlap_km2','derived_overlap_km2',
            'new_closed_holes','area_delta_over5','components_under_half_coverage','component_loss_source_area_km2',
            'coverage_loss_km2','coverage_added_km2','raw_bytes','gzip6','gzip9']
    with (OUT/'evidencia/resumen-cortes.csv').open('w') as f:
        w=csv.DictWriter(f,fields);w.writeheader()
        for r in reports:
            w.writerow({'year':r['year'],'original':r['counts']['original'],'derived':r['counts']['derived'],
                'source_vertices':sum(u['source_vertices'] for u in r['units']),
                'derived_vertices':sum(u['derived_vertices'] for u in r['units']),
                'source_components':sum(u['source_components'] for u in r['units']),
                'derived_components':sum(u['derived_components'] for u in r['units']),
                'source_overlap_pairs_over_1m2':sum(x['area_km2']>1e-6 for x in r['original_overlaps']),
                'derived_overlap_pairs_over_1m2':sum(x['area_km2']>1e-6 for x in r['derived_overlaps']),
                'source_overlap_km2':r['original_overlap_km2'],'derived_overlap_km2':r['derived_overlap_km2'],
                'new_closed_holes':len(r['new_closed_holes']),
                'area_delta_over5':sum(abs(u['net_area_pct'])>5 for u in r['units']),
                'components_under_half_coverage':len(r['components_under_half_coverage']),
                'component_loss_source_area_km2':sum(c['source_area_km2'] for c in r['components_under_half_coverage']),
                'coverage_loss_km2':r['coverage_loss_km2'],'coverage_added_km2':r['coverage_added_km2'],
                'raw_bytes':r['actual_3b_file']['bytes'],'gzip6':r['actual_3b_file']['gzip6'],'gzip9':r['actual_3b_file']['gzip9']})
    with (OUT/'evidencia/unidades.csv').open('w') as f:
        fields=sorted({k for r in reports for u in r['units'] for k in u})
        w=csv.DictWriter(f,fields);w.writeheader()
        for r in reports:w.writerows(r['units'])
    print(json.dumps({k:v for k,v in summary.items() if k not in ['units_area_delta_over20','2c_file_measurements']},indent=2),flush=True)

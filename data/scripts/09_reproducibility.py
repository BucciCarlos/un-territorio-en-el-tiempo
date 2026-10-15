#!/usr/bin/env python3
"""Segunda regeneración aislada de diez cortes; capas y métricas por hash/contenido.
Los tres procesos escriben años distintos bajo data/derived/fase5b/reproduction.
"""
import importlib.util,time
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from common import CUTS,DERIVED,LAYERS,sha256_file,write_json,read_json

def reproduce_year(y):
    spec=importlib.util.spec_from_file_location('build5b',Path(__file__).with_name('03_build_layers.py'))
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    root=Path(DERIVED)/'fase5b/reproduction';root.mkdir(parents=True,exist_ok=True)
    module.LAYERS=str(root/'layers');module.DERIVED=str(root/'derived');module.WORK=str(root/'work')
    module.build(y,module.DEFAULT_INTERVAL_M)
    before=Path(LAYERS)/f'{y}.geojson';after=Path(module.LAYERS)/f'{y}.geojson'
    r0=read_json(Path(DERIVED)/f'validation/layer_{y}.json');r1=read_json(Path(module.DERIVED)/f'validation/layer_{y}.json')
    return {'year':y,'sha256':sha256_file(before),'reproduced_sha256':sha256_file(after),
        'identical':sha256_file(before)==sha256_file(after),'metrics_identical':r0['unidades']==r1['unidades'],
        'overlaps_identical':r0['overlap_pairs_final']==r1['overlap_pairs_final']}
def main():
    t=time.monotonic()
    with ProcessPoolExecutor(max_workers=3) as pool:rows=list(pool.map(reproduce_year,CUTS))
    result={'ok':all(r['identical'] and r['metrics_identical'] and r['overlaps_identical'] for r in rows),'cuts':rows,'seconds':time.monotonic()-t}
    write_json(Path(DERIVED)/'fase5b/reproducibility.json',result)
    if not result['ok']:raise SystemExit(1)
if __name__=='__main__':main()

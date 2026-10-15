#!/usr/bin/env python3
"""Reejecuta dos cortes 3B en carpeta aislada para comprobar su reproducibilidad.

Esto es reproducción del productor, separada de auditar.py (medición independiente).
Todos los destinos del módulo productor se reasignan EN MEMORIA a esta carpeta.
No se ejecuta run_all ni 07_verify, no se edita código o datos del productor.
Usar el intérprete original con -B para impedir escrituras de __pycache__.
"""
from pathlib import Path
import hashlib
import importlib.util
import json
import sys
import inspect

OUT=Path(__file__).resolve().parents[1]
ROOT=OUT.parents[1]
sys.path.insert(0,str(ROOT/'data/scripts'))
spec=importlib.util.spec_from_file_location('productor_3b',ROOT/'data/scripts/03_build_layers.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
base=OUT/'reproduccion-3b';base.mkdir(exist_ok=True)
m.ROOT=str(base)
m.LAYERS=str(base/'layers')
m.DERIVED=str(base/'derived')
m.WORK=str(base/'work')
# MAPSHAPER ya apunta a la instalación del productor, de solo lectura.
results=[]
repair_calls=[]
original_make_valid=m.make_valid
producer_lines=(ROOT/'data/scripts/03_build_layers.py').read_text().splitlines()
def trace_make_valid(g):
    caller=inspect.currentframe().f_back
    fixed=original_make_valid(g)
    # Python 3.12 integra algunas comprensiones en el frame build: clasificar
    # por instrucción real, no por el nombre del frame ni props residual.
    if caller.f_code.co_name=='build':
        instruction=producer_lines[caller.f_lineno-1].strip()
        phase='measurement_only' if ('simp_geoms_valid =' in instruction or 'check_parts =' in instruction) else 'applied_output_candidate'
        dropped=[x for x in fixed.geoms if x.geom_type not in ('Polygon','MultiPolygon')] if fixed.geom_type=='GeometryCollection' else []
        repair_calls.append({'year':caller.f_locals.get('year'),'id':caller.f_locals.get('props',{}).get('id') if phase=='applied_output_candidate' else None,
          'phase':phase,
          'callsite_line':caller.f_lineno,'reason':m.explain_validity(g),'before_type':g.geom_type,
          'after_type':fixed.geom_type,'area_before_km2':m.km2(g),'area_after_km2':m.km2(fixed),
          'nonpolygon_components':[{'type':x.geom_type,'angular_length':x.length,'length_m':abs(m.GEOD.geometry_length(x))} for x in dropped]})
    return fixed
m.make_valid=trace_make_valid
for year in [1869,1960]:
    m.build(year,500)
    actual=base/f'layers/{year}.geojson';original=ROOT/f'data/layers/{year}.geojson'
    h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
    produced=json.loads((base/f'derived/validation/layer_{year}.json').read_text())
    recorded=json.loads((ROOT/f'data/derived/validation/layer_{year}.json').read_text())
    results.append({'year':year,'same_layer_hash':h(actual)==h(original),'actual_hash':h(original),
      'reproduced_hash':h(actual),'recorded_overlaps':recorded['solape_entre_unidades_capa'],
      'reproduced_overlaps':produced['solape_entre_unidades_capa']})
(OUT/'evidencia/reproduccion-3b.json').write_text(json.dumps(results,indent=2)+'\n')
(OUT/'evidencia/make-valid-productor.json').write_text(json.dumps(repair_calls,indent=2)+'\n')
print(json.dumps(results,indent=2),flush=True)

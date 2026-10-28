from pathlib import Path
import json, sys
from shapely.geometry import shape
from shapely.ops import unary_union
from shapely.validation import explain_validity, make_valid
sys.path.insert(0, '/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/data/scripts')
from geometry_quality import overlay_area
ROOT=Path('/home/bucci/Proyectos/atlas-ensayo-e11-20261028')
result=[]
for y in [1869,1895,1947,1960,1991]:
    source=json.load(open(ROOT/f'candidato/frontend/public/data/geo/censos/{y}.geojson'))
    units={f['id']:shape(f['geometry']) for f in source['features']}
    doc=json.load(open(ROOT/f'candidato/frontend/public/data/geo/jurisdicciones/{y}.json'))
    groups=[]
    for f in doc['features']:
        expected=unary_union([units[k] for k in f['properties']['unidadIds']])
        g=shape(f['geometry'])
        valid=g.is_valid
        measured=g if valid else make_valid(g)
        groups.append({'id':f['properties']['id'],'valid':valid,'reason':explain_validity(g),'expectedValid':expected.is_valid,'symDifference_m2':overlay_area(expected.symmetric_difference(measured))*1e6,'missing_m2':overlay_area(expected.difference(measured))*1e6,'added_m2':overlay_area(measured.difference(expected))*1e6})
    row={'year':y,'groups':groups};result.append(row)
    print(y,'invalid',sum(not g['valid'] for g in groups),'maxDifference_m2',max(g['symDifference_m2'] for g in groups),flush=True)
(ROOT/'evidencia/topologia-atribuciones-final-geos.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

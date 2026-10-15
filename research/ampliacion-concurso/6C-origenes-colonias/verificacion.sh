#!/usr/bin/env bash
set -euo pipefail
base="$(cd "$(dirname "$0")" && pwd)"
python3 -I - "$base" <<'PY'
import csv, json, pathlib, sys
p=pathlib.Path(sys.argv[1])
events=json.loads((p/'eventos.candidatos.json').read_text())
geo=json.loads((p/'localidades.geojson').read_text())
assert events['schema']=='6C-review-1'
assert isinstance(events['events'],list) and len(events['events']) >= 15
ids=set()
with (p/'fuentes.csv').open(newline='') as f:
    sources=list(csv.DictReader(f))
source_ids={s['id'] for s in sources}
assert len(source_ids)==len(sources)
for e in events['events']:
    assert e['id'] not in ids, e['id']
    ids.add(e['id'])
    assert e['publicable'] is False, e['id']
    assert e['review']['history']=='pending', e['id']
    assert e['sources'] and set(e['sources']) <= source_ids, e['id']
    assert 'precision' in e['date']
    assert e['place']['coordinates'] is None
assert geo['type']=='FeatureCollection' and geo['features']==[]
assert geo['metadata']['publicable'] is False
assert (p/'recursos'/'LEEME.md').exists()
print(f'OK: {len(ids)} eventos, {len(sources)} fuentes, 0 puntos no respaldados, 0 eventos publicables.')
PY

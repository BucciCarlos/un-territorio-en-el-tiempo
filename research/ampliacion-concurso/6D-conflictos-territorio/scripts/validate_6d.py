#!/usr/bin/env python3
"""Read-only structural and provenance checks for the 6D package."""
import csv, json, hashlib
from pathlib import Path

OUT=Path(__file__).resolve().parents[1]
ROOT=Path(__file__).resolve().parents[4]
def read(p): return json.loads(p.read_text(encoding='utf-8'))
def walk(x):
    if isinstance(x,dict):
        yield x
        for v in x.values(): yield from walk(v)
    elif isinstance(x,list):
        for v in x: yield from walk(v)

pkg=read(OUT/'eventos.candidatos.json')
assert pkg['provisional'] is True and pkg['publicationEligible'] is False
assert all(e.get('publicable') is False for e in pkg['events'])
assert all(b.get('publicable') is False for b in pkg['battleExpansions'])
ids=[e['id'] for e in pkg['events']]
assert len(ids)==len(set(ids)), 'duplicate canonical event IDs'
bids=[b['id'] for b in pkg['battleExpansions']]
assert len(bids)==len(set(bids)), 'duplicate battle IDs'
assert not (set(ids)&set(bids)), 'battle and event IDs collide'
assert pkg['eventCount']==len(pkg['events'])
assert pkg['excludedStatus']['salinas-grandes-1841'].startswith('Sigue excluido')
assert pkg['excludedStatus']['OHM_pre_1884'].startswith('Rechazado')

with (OUT/'fuentes.csv').open(encoding='utf-8',newline='') as f: rows=list(csv.DictReader(f))
sources={r['id']:r for r in rows}
assert len(sources)==len(rows), 'duplicate source ID in CSV'
referenced=set()
for node in walk(pkg['events']):
    if isinstance(node.get('sourceIds'),list): referenced.update(node['sourceIds'])
    sid=node.get('sourceId')
    if sid: referenced.add(sid)
for b in pkg['battleExpansions']:
    for node in walk(b):
        if node.get('sourceId'): referenced.add(node['sourceId'])
missing=sorted(x for x in referenced if x not in sources)
assert not missing, f'source IDs missing from CSV: {missing}'
assert all(r['url'] for r in rows), 'source URL missing'
assert all(r['rights'] for r in rows), 'source rights note missing'

geo=read(OUT/'localizaciones.geojson')
assert geo.get('type')=='FeatureCollection'
assert isinstance(geo.get('features'),list)
# No coordinate is published unless a future edit supplies both evidence and metadata.
for feat in geo['features']:
    p=feat.get('properties',{})
    assert p.get('status')=='verificada' and p.get('sourceId') in sources
    assert p.get('precision') and p.get('datum')

m=read(OUT/'recursos/manifest.json')
for rel,digest in m['inputSha256'].items():
    p=ROOT/rel
    assert hashlib.sha256(p.read_bytes()).hexdigest()==digest, f'input changed: {rel}'
assert m['downloads']==[], 'unexpected downloadable resource; document rights/hash first'

required=['INFORME-6D.md','eventos.candidatos.json','localizaciones.geojson','fuentes.csv','cambios-territoriales.md','derechos-y-riesgos.md','recursos/README.md','recursos/manifest.json']
for f in required: assert (OUT/f).is_file(), f'missing deliverable {f}'
print(f'OK: {len(ids)} events, {len(bids)} battle expansions, {len(rows)} sources, {len(geo["features"])} verified locations; publicationEligible=false')

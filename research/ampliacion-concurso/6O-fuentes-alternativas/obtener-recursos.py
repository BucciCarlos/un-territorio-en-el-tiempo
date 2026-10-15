#!/usr/bin/env python3
"""Descarga una copia fijada para investigación. No aprueba usos públicos."""
import argparse
import hashlib
import json
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('id', choices=['O04', 'O08', 'O19'])
args = parser.parse_args()
item = json.loads((ROOT / 'descargas-reproducibles.json').read_text(encoding='utf-8'))[args.id]
target_dir = ROOT / 'adquiridos'
target_dir.mkdir(exist_ok=True)
target = target_dir / item['archivo']
if target.exists():
    if hashlib.sha256(target.read_bytes()).hexdigest() != item['sha256']:
        raise SystemExit('Existe un archivo distinto: no se reemplaza. Revisar copia y versión.')
    print(f'{args.id}: copia existente idéntica; publicable=false')
else:
    request = urllib.request.Request(item['url'], headers={'User-Agent': 'HistoricalCartographyResearch/1.0'})
    with urllib.request.urlopen(request, timeout=45) as response:
        data = response.read(item['bytes'] + 1)
    if len(data) != item['bytes'] or hashlib.sha256(data).hexdigest() != item['sha256']:
        raise SystemExit('Identidad/tamaño distintos: no se guarda. Revisar origen antes de actualizar hashes.')
    with target.open('xb') as stream:
        stream.write(data)
    print(f'{args.id}: {target.name}; SHA-256 coincidente; publicable=false')

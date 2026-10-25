#!/usr/bin/env python3
"""Adquisición externa acotada: geometrías 1852, atributos/extent de evaluación 1884."""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
import urllib.parse
import urllib.request

BASE = 'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer'
REPO = Path(__file__).resolve().parents[2]

def acquire(out):
    out = Path(out).expanduser().resolve()
    if out == REPO or REPO in out.parents:
        raise ValueError('Guardar los originales fuera del repositorio, incluso si están ignorados.')
    out.mkdir(parents=True, exist_ok=True)
    manifest = []
    def get(name, suffix):
        url = BASE + suffix
        path = out / name
        if not path.exists():
            with urllib.request.urlopen(url, timeout=45) as r:
                body = r.read()
            json.loads(body)
            path.write_bytes(body)
        body = path.read_bytes()
        manifest.append({'file': name, 'url': url, 'sha256': hashlib.sha256(body).hexdigest(), 'bytes': len(body),
                         'acquiredAtUTC': datetime.datetime.fromtimestamp(path.stat().st_mtime, datetime.timezone.utc).isoformat()})
        return json.loads(body)
    for layer in [11, 9, 5, 7, 8, 4]:
        get(f'layer-{layer}-metadata.json', f'/{layer}?f=pjson')
        get(f'layer-{layer}-count.json', f'/{layer}/query?where=1%3D1&returnCountOnly=true&f=json')
        query = urllib.parse.urlencode({'where': '1=1', 'outFields': '*', 'returnGeometry': layer in [11, 9],
            'outSR': 4326, 'f': 'geojson' if layer in [11, 9] else 'json',
            'orderByFields': 'OBJECTID_1' if layer in [7, 8] else 'OBJECTID', 'resultRecordCount': 1000})
        data = get(f'layer-{layer}-' + ('original.geojson' if layer in [11, 9] else 'attributes.json'), f'/{layer}/query?{query}')
        expected = {11: 4, 9: 12, 5: 25, 7: 10, 8: 15, 4: 208}[layer]
        count = json.loads((out / f'layer-{layer}-count.json').read_text())['count']
        if data.get('exceededTransferLimit') or count != expected or len(data.get('features', [])) != expected:
            raise ValueError('Inventario modificado o respuesta truncada: requiere revisar la selección')
        if layer not in [11, 9] and any('geometry' in f for f in data['features']):
            raise ValueError('La evaluación de 1884 no debe adquirir geometrías completas')
    for oid in [1, 9]:
        q = urllib.parse.urlencode({'where': f'OBJECTID_1={oid}', 'returnExtentOnly': 'true', 'outSR': 4326, 'f': 'json'})
        get(f'layer-7-id-{oid}-extent.json', f'/7/query?{q}')
    summary = {'verifiedAtUTC': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'acquisitions': manifest,
               'publicable': False, 'license': 'Reutilización de vectores específicos no acreditada; solo investigación local'}
    (out / 'acquisition.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2))
    return out, summary

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__); p.add_argument('--out', required=True)
    args = p.parse_args(); out, summary = acquire(args.out)
    print(json.dumps(summary, ensure_ascii=False, indent=2))

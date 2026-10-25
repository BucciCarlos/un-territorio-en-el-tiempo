#!/usr/bin/env python3
"""Adquisición local opt-in. No produce geometrías dentro del repositorio ni aprueba datos."""
import argparse
import csv
import datetime
import hashlib
import json
from pathlib import Path
import urllib.parse
import urllib.request

BASE = 'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer'
REPO = Path(__file__).resolve().parents[2]
# Subconjuntos nominales; sus formas se reproducen como documentos, NO vigencias verificadas.
SELECT = {18: {1: 'Intendencia de Buenos Aires', 7: 'Intendencia del Potosí', 8: 'Intendencia de Charcas', 9: 'Intendencia del Paraguay', 12: 'Intendencia de La Paz'},
          15: {3: 'Mendoza', 4: 'San Luis', 7: 'Córdoba', 8: 'San Juan', 9: 'La Rioja', 10: 'Santiago del Estero'}}

def date(year, end=False):
    return {'year': year, 'month': 12 if end else 1, 'day': 31 if end else 1}

def period(a, b, label):
    return {'label': label, 'precision': 'year' if a == b else 'range', 'earliest': date(a), 'latest': date(b, True)}

def excluded(layer, oid):
    if layer == 18:
        return {2: 'Chile: unidad externa al subconjunto virreinal elegido; no completar un contorno argentino',
                3: 'Montevideo: dependencia y solapamiento jurisdiccional pendientes',
                4: 'Córdoba del Tucumán: reorganización de 1783, no corte de 1782',
                5: 'Salta del Tucumán: reorganización de 1783, no corte de 1782',
                6: 'Misiones: dependencia y alcance territorial pendientes',
                10: 'Cochabamba: reorganización de 1783, no corte de 1782',
                11: 'Chiquitos: alcance geométrico y dependencia no cotejados',
                13: 'Moxos: alcance geométrico y dependencia no cotejados'}[oid]
    return {1: 'Buenos Aires: anotación explícita de 1823; no corte homogéneo de 1820',
            2: 'Buenos Aires: anotación explícita de 1823; no corte homogéneo de 1820',
            5: 'Santa Fe: autonomía y límites no cotejados en este subconjunto',
            6: 'Cisplatina: denominación y cronología posteriores/en disputa; no representar como 1820',
            11: 'Ocupación por Brasil: sin fecha geométrica específica',
            12: 'Tucumán: cambios de 1820-1821 y separación de Catamarca sin deslinde fechado',
            13: 'Catamarca: autonomía de 1821, posterior al título 1820',
            14: 'Gran Chaco: dominio indígena sin fecha ni metodología específica; no polígono étnico',
            15: 'Salta: deslinde y separación de Jujuy no cotejados',
            16: 'República de Entre Ríos: vigencia 1820-1821 y distritos pendientes',
            17: 'Potosí: fuera del subconjunto provincial documentado elegido',
            18: 'Paraguay: fuera del subconjunto provincial documentado elegido',
            19: 'Charcas: fuera del subconjunto provincial documentado elegido',
            20: 'Chiquitos: fuera del subconjunto provincial documentado elegido',
            21: 'Cochabamba: fuera del subconjunto provincial documentado elegido',
            22: 'Chiquitos: fuera del subconjunto provincial documentado elegido',
            23: 'La Paz: fuera del subconjunto provincial documentado elegido',
            24: 'Moxos: fuera del subconjunto provincial documentado elegido'}[oid]

def simplify_ring(points, tolerance=0.005):
    if len(points) <= 5:
        return points
    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = points[a][:2]
        bx, by = points[b][:2]
        dx, dy = bx - ax, by - ay
        denominator = dx * dx + dy * dy
        maximum, at = tolerance * tolerance, None
        for i in range(a + 1, b):
            x, y = points[i][:2]
            t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / denominator)) if denominator else 0
            error = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2
            if error > maximum:
                maximum, at = error, i
        if at is not None:
            keep.add(at)
            stack.extend([(a, at), (at, b)])
    result = [points[i] for i in sorted(keep)]
    return result if len(result) >= 4 else points


def simplify_feature(feature):
    result = dict(feature)
    geometry = dict(feature['geometry'])
    coordinates = geometry['coordinates']
    if geometry['type'] == 'Polygon':
        geometry['coordinates'] = [simplify_ring(r) for r in coordinates]
    else:
        geometry['coordinates'] = [[simplify_ring(r) for r in p] for p in coordinates]
    result['geometry'] = geometry
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    out = args.out.expanduser().resolve()
    if out == REPO or REPO in out.parents:
        parser.error('La salida debe estar FUERA del repositorio, incluso si está ignorada por Git.')
    out.mkdir(parents=True, exist_ok=True)
    acquisitions = []
    def acquire(name, suffix):
        url = BASE + suffix
        path = out / name
        # Caché explícita para no repetir adquisiciones durante la misma revisión.
        if not path.exists():
            with urllib.request.urlopen(url, timeout=45) as response:
                body = response.read()
            json.loads(body)
            path.write_bytes(body)
        body = path.read_bytes()
        acquisitions.append({'file': name, 'url': url, 'sha256': hashlib.sha256(body).hexdigest(), 'bytes': len(body), 'fileAcquiredAtUTC': datetime.datetime.fromtimestamp(path.stat().st_mtime, datetime.timezone.utc).isoformat()})
        return json.loads(body)
    originals = {}
    for layer in [18, 17, 15, 14]:
        acquire(f'layer-{layer}-metadata.json', f'/{layer}?f=pjson')
        acquire(f'layer-{layer}-count.json', f'/{layer}/query?where=1%3D1&returnCountOnly=true&f=json')
        # 17: muestra de inspección, sin semántica ni fecha por segmento; nunca se incorpora.
        query = urllib.parse.urlencode({'where': '1=1', 'outFields': '*', 'returnGeometry': 'true',
                                       'outSR': 4326, 'f': 'geojson', 'orderByFields': 'OBJECTID',
                                       'resultRecordCount': 1 if layer == 17 else 1000})
        originals[layer] = acquire(f'layer-{layer}-original.geojson', f'/{layer}/query?{query}')
        if layer != 17 and originals[layer].get('exceededTransferLimit'):
            raise ValueError('Respuesta incompleta; no preparar el piloto')
    acquire('service-metadata.json', '?f=pjson')
    rows, selected = [], {}
    for layer in [18, 15]:
        features = originals[layer]['features']
        if {int(f['properties']['OBJECTID']) for f in features} != (set(range(1, 14)) if layer == 18 else set(range(1, 25))):
            raise ValueError('Cambió el inventario remoto; revisar antes de seleccionar')
        selected[layer] = []
        for f in features:
            oid = int(f['properties']['OBJECTID'])
            name = f['properties'].get('Nombre') or f['properties'].get('Detalle')
            use = oid in SELECT[layer]
            if use and name != SELECT[layer][oid]:
                raise ValueError('Cambió la identidad nominal seleccionada; revisar antes de preparar')
            rows.append({'layer': layer, 'objectid': oid, 'name': name, 'selected': use,
                         'reason': 'Referencia nominal; reproducción contextual sin vigencia geométrica certificada' if use else excluded(layer, oid)})
            if use:
                if f['geometry']['type'] not in ['Polygon', 'MultiPolygon']:
                    raise ValueError('Tipo geométrico inesperado')
                selected[layer].append(f)
    license_info = {'name': 'IGN/ANIDA: reutilización vectorial no acreditada; SOLO investigación local', 'status': 'pending'}
    publication = {'status': 'pending', 'publicable': False, 'legacyUnitIds': [], 'reason': 'Investigación externa; no aprobación 6P'}
    precision = {'kind': 'source-declared', 'datum': 'EPSG:4326', 'errorMeters': None,
                 'note': 'Derivado visual IGN: Douglas–Peucker 0,005 grados, conserva anillos y vértices de origen. Sin precisión histórica ni vigencia certificadas.'}
    catalog = {'sources': [], 'entities': [], 'events': [], 'relations': [], 'geometries': [], 'layers': []}
    snapshots, geometries = [], {}
    for layer, a, b, label in [(18, 1782, 1782, '1782 · referencia IGN parcial'), (15, 1820, 1825, '1820–1825 · referencia IGN parcial')]:
        source = f'ign:{layer}'
        title = f'IGN ANIDA, capa {layer}; referencia documental, derechos pendientes'
        catalog['sources'].append({'id': source, 'title': title, 'url': f'{BASE}/{layer}', 'license': license_info,
                                   'documentDate': {'label': 'Revisión de la geometría no identificada', 'precision': 'unknown', 'earliest': None, 'latest': None}})
        evidence = [{'sourceId': source, 'locator': 'OBJECTID: ' + ', '.join(str(f['properties']['OBJECTID']) for f in selected[layer]),
                     'supports': 'Existencia y contorno reproducido del documento IGN; no demuestra vigencia jurídica ni control efectivo'}]
        provenance = {'license': license_info, 'publication': publication, 'evidence': evidence}
        gid, lid = f'ign-local-{layer}', f'ign-jurisdicciones-{layer}'
        catalog['geometries'].append({**provenance, 'id': gid, 'resource': {'href': f'external/layer-{layer}.geojson', 'format': 'geojson'},
            'shape': 'polygon', 'role': 'contextual-region', 'quality': 'contextual', 'validity': None, 'precision': precision,
            'interpretation': 'Reproducción parcial de jurisdicciones nominales en cartografía moderna IGN; fecha exacta de los bordes no acreditada'})
        names = [f['properties'].get('Nombre') or f['properties'].get('Detalle') for f in selected[layer]]
        catalog['layers'].append({**provenance, 'id': lid, 'kind': 'nominal-jurisdiction', 'title': 'Jurisdicciones coloniales' if layer == 18 else 'Primeras provincias: subconjunto',
            'time': {}, 'precision': precision, 'interpretation': {'represents': 'Jurisdicciones administrativas nominales, como referencia documental',
            'doesNotRepresent': 'No representa frontera nacional argentina, control efectivo, reclamaciones verificadas ni territorios indígenas exhaustivos.'},
            'geometryIds': [gid], 'recordIds': [], 'defaultEnabled': False})
        snapshots.append({'id': f'ign-referencia-{layer}', 'seriesId': 'jurisdicciones-nominales-parcial', 'cartographicDate': period(a, b, label),
            'layerIds': [lid], 'allowEarlierReference': True, 'referenceOnly': True,
            'limitations': ['Subconjunto: ' + '; '.join(names) + '.', 'Sin cartografía homogénea para la fecha del relato; se conserva un documento anterior, no su vigencia.',
                'No se dibujan divisiones menores ni se completan huecos.',
                '1782: excluidas reorganizaciones de 1783; solo referencia anual.' if layer == 18 else 'La ventana 1820–1825 es conservadora: la capa lineal declara ese intervalo; no es un corte exacto de 1820.']})
        geometries[gid] = {'type': 'FeatureCollection', 'features': [simplify_feature(f) for f in selected[layer]]}
    preview = {'catalog': catalog, 'snapshots': snapshots, 'geometries': geometries}
    path = out / 'preview.json'
    path.write_text(json.dumps(preview, ensure_ascii=False, separators=(',', ':')))
    for layer in [17, 14]:
        rows.append({'layer': layer, 'objectid': '*', 'name': 'Límites de la fuente', 'selected': False,
                     'reason': 'Sin identificación semántica por segmento; no se certifica qué bordes pertenecen al subconjunto' if layer == 17 else 'Mezcla frontera indígena y límites 1820–1825; no fechas por segmento. Se usan solo contornos originales de polígonos seleccionados.'})
    with (out / 'selection.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['layer', 'objectid', 'name', 'selected', 'reason'], lineterminator='\n'); writer.writeheader(); writer.writerows(rows)
    summary = {'verifiedAtUTC': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'source': BASE, 'acquisitions': acquisitions,
               'previewSHA256': hashlib.sha256(path.read_bytes()).hexdigest(), 'previewBytes': path.stat().st_size,
               'selected': [{'layer': l, 'ids': sorted(SELECT[l]), 'count': len(selected[l])} for l in [18, 15]], 'selection': rows,
               'line17SampleOnly': True, 'visualTransformation': 'Douglas–Peucker 0.005 degrees, vertices selected from original, rings preserved; topology not certified', 'publicable': False}
    (out / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2))
    print(json.dumps({k: v for k, v in summary.items() if k != 'selection'}, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()

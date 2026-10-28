#!/usr/bin/env python3
"""E11-F · corrección localizada de Isla Martín García (1869, 1895, 1960) y registro de D.E. 21 (1960, 1970).

Entrada : data/layers/{año}.geojson (5B.1, solo lectura) y data/derived/fase5b/baseline-3b (3B operativa).
Salida  : con --apply, reescribe en baseline-3b únicamente
          · la geometría de las tres apariciones de Martín García (resto de bytes de cada capa idéntico),
          · layers/{año}.geojson → entradas de integrity.json y bytes de viewer-metadata.json de esos tres cortes,
          · viewer-metadata.json: contador de unidades con diferencia de superficie >5 % (−1 en esos tres cortes) y el campo
            «geometriaOmitida» de 1960 y 1970 (D.E. 21),
          · integrity.json (sha256/bytes/vértices de las capas y del viewer-metadata; totales).
          Sin --apply solo verifica y muestra el plan. No toca ninguna otra unidad.

Uso (entorno GIS con shapely ≥2 y pyproj): python aplicar-correccion-e11f.py [--apply]
"""
import copy, gzip, hashlib, json, sys
from pathlib import Path
import shapely
from pyproj import Transformer
from shapely.geometry import Polygon, shape
from shapely.ops import transform

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / 'data/derived/fase5b/baseline-3b'
SRC5 = ROOT / 'data/layers'
MG = {1869: '1869-06902', 1895: '1895-02031', 1960: '1960-06153'}
DE21 = {1960: '1960-02021', 1970: '1970-02021'}
TOL_M = 10          # tolerancia de simplificación (m) sobre la geometría 5B.1, antes de redondear a 4 decimales (precisión de 3B)
DECIMALS = 4
APPLY = '--apply' in sys.argv
LAEA = '+proj=laea +lat_0=-34.18 +lon_0=-58.25 +datum=WGS84'
to_m = Transformer.from_crs(4326, LAEA, always_xy=True).transform
to_deg = Transformer.from_crs(LAEA, 4326, always_xy=True).transform
sha = lambda b: hashlib.sha256(b).hexdigest()
gz = lambda b: len(gzip.compress(b, compresslevel=9, mtime=0))
dump = lambda d: json.dumps(d, separators=(',', ':'), ensure_ascii=False)


def candidate(year):
    """Geometría 5B.1 simplificada a la precisión de 3B, con la orientación de la capa 3B."""
    f5 = next(f for f in json.loads((SRC5 / f'{year}.geojson').read_text('utf8'))['features'] if f['properties']['id'] == MG[year])
    g5 = shape(f5['geometry'])
    assert g5.geom_type == 'Polygon' and not g5.interiors
    simple = transform(to_deg, transform(to_m, g5).simplify(TOL_M, preserve_topology=True))
    ring = []
    for x, y in simple.exterior.coords:
        p = (round(x, DECIMALS), round(y, DECIMALS))
        if not ring or p != ring[-1]:
            ring.append(p)
    if ring[0] != ring[-1]:
        ring.append(ring[0])
    return g5, Polygon(ring)


def main():
    meta = json.loads((BASE / 'viewer-metadata.json').read_text('utf8'))
    meta_before = copy.deepcopy(meta)
    integ = json.loads((BASE / 'integrity.json').read_text('utf8'))
    entries = {f['path']: f for f in integ['files']}
    report = {}
    new_bytes = {}
    for year, uid in MG.items():
        raw = (BASE / f'layers/{year}.geojson').read_bytes()
        doc = json.loads(raw)
        assert dump(doc).encode('utf8') == raw, f'{year}: la capa 3B no se reserializa idéntica'
        g5, cand = candidate(year)
        assert cand.is_valid and cand.geom_type == 'Polygon', f'{year}: geometría candidata inválida'
        feats = {f['properties']['id']: f for f in doc['features']}
        old = shape(feats[uid]['geometry'])
        if shapely.is_ccw(old.exterior) != shapely.is_ccw(cand.exterior):
            cand = Polygon(list(cand.exterior.coords)[::-1])
        others = [(i, shape(f['geometry'])) for i, f in feats.items() if i != uid]
        near = [i for i, g in others if g.distance(cand) < 0.02]
        overlap = [(i, g.intersection(cand).area) for i, g in others if g.intersects(cand)]
        assert not overlap, f'{year}: solapa con {overlap}'
        m5, mc = transform(to_m, g5), transform(to_m, cand)
        report[year] = {
            'id': uid, 'vecinos_a_menos_de_0.02_grados': near, 'solapes': overlap, 'valida': cand.is_valid,
            'posiciones_3B': len(old.exterior.coords), 'posiciones_nuevas': len(cand.exterior.coords),
            'area_km2_5B1': round(m5.area / 1e6, 6), 'area_km2_nueva': round(mc.area / 1e6, 6),
            'error_area_pct': round((mc.area - m5.area) / m5.area * 100, 4),
            'hausdorff_m': round(mc.hausdorff_distance(m5), 1),
            'dif_simetrica_pct': round(mc.symmetric_difference(m5).area / m5.area * 100, 3),
            'area_km2_3B_anterior': round(transform(to_m, old).area / 1e6, 6),
        }
        feats[uid]['geometry'] = {'type': 'Polygon', 'coordinates': [[list(p) for p in cand.exterior.coords]]}
        out = dump(doc).encode('utf8')
        assert json.loads(out)['features'] and len(doc['features']) == len(json.loads(raw)['features'])
        new_bytes[year] = out
        vertices = sum(int(shapely.get_num_coordinates(shape(f['geometry']))) for f in doc['features'])
        e = entries[f'layers/{year}.geojson']
        report[year].update({'bytes_antes': e['bytes'], 'bytes_despues': len(out), 'gzip9_antes': e['gzip_bytes'], 'gzip9_despues': gz(out),
                             'sha256_antes': e['sha256'], 'sha256_despues': sha(out), 'vertices_antes': e['vertices'], 'vertices_despues': vertices})
        e.update(bytes=len(out), gzip_bytes=gz(out), sha256=sha(out), vertices=vertices)
        cut = next(c for c in meta['cortes'] if c['year'] == year)
        cut['bytes'] = len(out)
        assert cut['limitacionesTecnicas']['unidadesConDifAreaMayor5pct'] > 0
        cut['limitacionesTecnicas']['unidadesConDifAreaMayor5pct'] -= 1
    for year, uid in DE21.items():
        cut = next(c for c in meta['cortes'] if c['year'] == year)
        cut['limitacionesTecnicas']['geometriaOmitida'] = [{
            'id': uid, 'nombre': 'D.E. 21',
            'detalle': ('La unidad figura en la fuente, pero la simplificación web redujo su superficie en alrededor de un 91 % y la dejó como un triángulo, '
                        'y la geometría que sí se conserva de los distritos vecinos cubre casi toda su extensión real. El mapa no dibuja ni resalta esta unidad: '
                        'conserva su registro nominal, su código y su lugar en la atribución administrativa, pero no su forma. '
                        'No indica que el distrito o su población no existieran.'),
        }]
    meta_bytes = (json.dumps(meta, indent=2, ensure_ascii=False) + '\n').encode('utf8')
    assert (json.dumps(meta_before, indent=2, ensure_ascii=False) + '\n').encode('utf8') == (BASE / 'viewer-metadata.json').read_bytes()
    me = entries['viewer-metadata.json']
    me.update(bytes=len(meta_bytes), gzip_bytes=gz(meta_bytes), sha256=sha(meta_bytes))
    lay = [entries[f'layers/{y}.geojson'] for y in (1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010)]
    integ['totales']['bytes_capas'] = sum(e['bytes'] for e in lay)
    integ['totales']['gzip_bytes_capas'] = sum(e['gzip_bytes'] for e in lay)
    print(json.dumps({'tolerancia_m': TOL_M, 'decimales': DECIMALS, 'martin_garcia': report, 'totales': integ['totales']}, ensure_ascii=False, indent=2))
    if not APPLY:
        print('\n(verificación sin escribir; use --apply)')
        return
    for year, out in new_bytes.items():
        (BASE / f'layers/{year}.geojson').write_bytes(out)
    (BASE / 'viewer-metadata.json').write_bytes(meta_bytes)
    (BASE / 'integrity.json').write_bytes((json.dumps(integ, indent=2, ensure_ascii=False) + '\n').encode('utf8'))
    print('\naplicado')


main()

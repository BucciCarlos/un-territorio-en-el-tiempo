#!/usr/bin/env python3
"""
Base geográfica física de Sudamérica (Fase 7A) → public/data/geo/base/base-fisica-sudamerica.json

Fuente única: Natural Earth (dominio público; https://www.naturalearthdata.com/about/terms-of-use/), escala 1:10 millones.
Se descargan SOLO los seis recursos que declara content/base-geografica.fuentes.json, cada uno con su SHA-256 fijado: si el archivo
descargado no coincide, el proceso se detiene (no se acepta una versión distinta sin revisión humana).

Qué hace (determinista; ver `proceso` del registro):
  · tierra     — polígonos de `ne_10m_land` (+ islas menores del extremo sur) recortados a la ventana de Sudamérica y simplificados.
  · lagos      — lagos NATURALES de `ne_10m_lakes`; se descartan los embalses (no existían en ninguna época que cuente el atlas).
  · rios       — ejes de `ne_10m_rivers_lake_centerlines`: los grandes ríos de todo el continente y la red principal alrededor de la Argentina.
  · referencias — solo un punto de rótulo por región física (`ne_10m_geography_regions_polys`); no se copian sus polígonos: el proveedor
                  advierte que sus límites son aproximados («a grain of salt»).
No se toma NINGUNA frontera política (ni países ni provincias): esta capa es solo geografía física actual.

Uso:
  python build_base_fisica.py --download <carpeta_vacia>     # descarga, verifica hashes y genera
  python build_base_fisica.py --raw <carpeta_con_zips>       # usa zips ya descargados (verifica hashes)
  python build_base_fisica.py --raw <carpeta> --check        # solo compara con lo versionado
"""
import argparse, hashlib, json, sys, urllib.request, zipfile
from pathlib import Path

import shapefile
from shapely.geometry import box, shape, mapping, MultiPolygon, Polygon, LineString, MultiLineString, Point
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
REGISTRO = ROOT / 'content' / 'base-geografica.fuentes.json'
OUT = ROOT / 'public' / 'data' / 'geo' / 'base' / 'base-fisica-sudamerica.json'

# Ventana de Sudamérica (lon_min, lat_min, lon_max, lat_max). Fuera de ella no se dibuja nada: el corte oriental/occidental queda lejos del encuadre.
VENTANA = (-82.0, -58.0, -33.0, 13.0)
# Zona de detalle alrededor de la Argentina (red fluvial completa hasta rango 9) y zona de las islas menores del extremo sur.
DETALLE = (-76.0, -57.0, -50.0, -20.0)
ISLAS_MENORES = (-76.0, -57.0, -50.0, -30.0)
TOL_TIERRA = 0.008   # grados (~900 m)
TOL_RIOS = 0.004
DEC = 3              # 3 decimales ≈ 110 m
AREA_MIN_ISLA = 0.004  # grados² (~40 km² a 40°S): los archipiélagos de fiordos quedan sobrios

# Regiones físicas rotuladas: (nombre NE, rótulo mostrado, tipo, ventana donde se ubica el rótulo). El punto se toma DENTRO del polígono de Natural Earth
# y de la ventana indicada (así cae sobre el territorio al que remite el rótulo y no sobre una costa o una cordillera lejana); el polígono no se copia.
REGIONES = [
    ('ANDES', 'Los Andes', 'cordillera', (-71.5, -46.0, -67.0, -24.0)),
    ('PATAGONIA', 'Patagonia', 'region_fisica', (-69.5, -50.0, -63.5, -40.0)),
    ('PAMPAS', 'Pampa', 'region_fisica', (-65.5, -38.5, -58.5, -32.0)),
    ('GRAN CHACO', 'Gran Chaco', 'region_fisica', (-63.5, -28.0, -58.5, -22.0)),
    ('ALTIPLANO', 'Altiplano', 'meseta', None),
]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def preparar(registro, args):
    raw = Path(args.download or args.raw)
    raw.mkdir(parents=True, exist_ok=True)
    carpetas = {}
    for r in registro['recursos']:
        zpath = raw / f"{r['id']}.zip"
        if args.download and not zpath.exists():
            print(f"↓ {r['urlDescarga']}")
            urllib.request.urlretrieve(r['urlDescarga'], zpath)
        if not zpath.exists():
            sys.exit(f"✗ falta {zpath}")
        h = sha256(zpath)
        if h != r['sha256Zip']:
            sys.exit(f"✗ SHA-256 distinto para {r['id']}: {h} (esperado {r['sha256Zip']}). No se acepta otra versión sin revisión humana.")
        dest = raw / r['id']
        dest.mkdir(exist_ok=True)
        with zipfile.ZipFile(zpath) as z:
            z.extractall(dest)
        ver = (dest / f"{r['id']}.VERSION.txt").read_text().strip()
        if ver != r['versionNaturalEarth']:
            sys.exit(f"✗ versión {ver} ≠ {r['versionNaturalEarth']} en {r['id']}")
        if sha256(dest / f"{r['id']}.shp") != r['sha256Shp']:
            sys.exit(f"✗ SHA-256 del .shp distinto en {r['id']}")
        carpetas[r['id']] = dest / r['id']
    return carpetas


def leer(ruta):
    rd = shapefile.Reader(str(ruta))
    campos = [f[0] for f in rd.fields][1:]
    for sr in rd.shapeRecords():
        yield shape(sr.shape.__geo_interface__), dict(zip(campos, sr.record))


def poligonos(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, MultiPolygon):
        return list(g.geoms)
    return [p for x in getattr(g, 'geoms', []) for p in poligonos(x)]


def lineas(g):
    if g.is_empty:
        return []
    if isinstance(g, LineString):
        return [g]
    if isinstance(g, MultiLineString):
        return list(g.geoms)
    return [p for x in getattr(g, 'geoms', []) for p in lineas(x)]


def r(v):
    return round(v, DEC)


def anillo(coords):
    pts = [[r(x), r(y)] for x, y in coords]
    out = [pts[0]]
    for p in pts[1:]:
        if p != out[-1]:
            out.append(p)
    return out


def anillos(poly):
    res = []
    for ring in [poly.exterior, *poly.interiors]:
        a = anillo(ring.coords)
        if len(a) >= 4:
            res.append(a)
    return res


def construir(carpetas):
    V = box(*VENTANA)
    # ── tierra ──
    partes = []
    for g, _ in leer(carpetas['ne_10m_land']):
        if g.bounds[2] - g.bounds[0] < 0.02 and g.bounds[3] - g.bounds[1] < 0.02:
            continue  # polígono de control (caja de 0°) del archivo
        for p in poligonos(g.intersection(V)):
            c = p.centroid
            if c.x > -45 and p.area < 20:
                continue  # islas oceánicas del Atlántico central y Georgias: fuera de la base (ver FRONTEND-FASE7A.md)
            partes.append(p)
    tierra = []
    for p in partes:
        for q in poligonos(p.simplify(TOL_TIERRA, preserve_topology=True)):
            if q.area >= AREA_MIN_ISLA:
                tierra.extend(anillos(q))
    menores = box(*ISLAS_MENORES)
    n_menores = 0
    for g, _ in leer(carpetas['ne_10m_minor_islands']):
        if not g.intersects(menores):
            continue
        for q in poligonos(g.intersection(menores)):
            a = anillos(q)
            if a:
                tierra.extend(a)
                n_menores += 1
    # ── lagos ──
    lagos = []
    for g, d in leer(carpetas['ne_10m_lakes']):
        if d['featurecla'] not in ('Lake', 'Alkaline Lake') or not g.intersects(V):
            continue
        for q in poligonos(g.intersection(V).simplify(TOL_RIOS, preserve_topology=True)):
            if q.area < 0.002:
                continue
            lagos.append({'nombre': (d['name_es'] or d['name'] or '').strip() or None, 'rings': anillos(q)})
    lagos.sort(key=lambda l: (l['nombre'] or '~', l['rings'][0][0]))
    # ── ríos ──
    D = box(*DETALLE)
    rios = []
    for g, d in leer(carpetas['ne_10m_rivers_lake_centerlines']):
        rango = int(d['scalerank'])
        if rango > 9 or not g.intersects(V):
            continue
        for ln in lineas(g.intersection(V)):
            # fuera de la zona de detalle solo los grandes ejes continentales (rango ≤ 4)
            if rango > 4:
                ln = ln.intersection(D)
                if ln.is_empty:
                    continue
            for seg in lineas(ln):
                s = seg.simplify(TOL_RIOS, preserve_topology=False)
                pts = anillo(s.coords)
                if len(pts) >= 2:
                    rios.append({'nombre': (d['name_es'] or d['name'] or '').strip() or None, 'rango': rango, 'linea': pts})
    rios.sort(key=lambda x: (x['rango'], x['nombre'] or '~', x['linea'][0]))
    # ── referencias (un punto de rótulo por región física) ──
    refs = []
    regs = {d['NAME']: (g, d) for g, d in leer(carpetas['ne_10m_geography_regions_polys']) if d['NAME'] in {x[0] for x in REGIONES}}
    for nombre, rotulo, tipo, recorte in REGIONES:
        g, d = regs[nombre]
        base = g.intersection(box(*recorte)) if recorte else g
        pt = (base if not base.is_empty else g).representative_point()
        refs.append({'id': nombre.lower().replace(' ', '-'), 'rotulo': rotulo, 'nombreNaturalEarth': d['NAME_ES'] or d['NAME'], 'tipo': tipo, 'at': [r(pt.x), r(pt.y)]})
    return tierra, n_menores, lagos, rios, refs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--download')
    ap.add_argument('--raw')
    ap.add_argument('--check', action='store_true')
    args = ap.parse_args()
    if not (args.download or args.raw):
        ap.error('indicar --download <carpeta> o --raw <carpeta>')
    registro = json.loads(REGISTRO.read_text(encoding='utf8'))
    carpetas = preparar(registro, args)
    tierra, n_menores, lagos, rios, refs = construir(carpetas)
    doc = {
        'schemaVersion': 1,
        'role': 'physical_base',
        'label': registro['etiqueta'],
        'warning': registro['advertencia'],
        'atribucion': registro['atribucion'],
        'licencia': registro['licencia'],
        'alcance': {'ventana': list(VENTANA), 'detalle': list(DETALLE), 'escala': '1:10 000 000 (Natural Earth 10m), simplificada para la web', 'fronterasPoliticas': False, 'embalses': False},
        'proceso': registro['proceso'],
        'fuentes': [{k: x[k] for k in ('id', 'capa', 'urlDescarga', 'urlFicha', 'versionNaturalEarth', 'sha256Zip', 'sha256Shp', 'uso', 'cautela')} for x in registro['recursos']],
        'tierra': tierra,
        'lagos': lagos,
        'rios': rios,
        'referencias': refs,
        'conteos': {
            'anillosTierra': len(tierra), 'islasMenores': n_menores, 'lagos': len(lagos), 'rios': len(rios),
            'verticesTierra': sum(len(a) for a in tierra), 'verticesRios': sum(len(x['linea']) for x in rios), 'referencias': len(refs),
        },
    }
    texto = json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.check:
        if not OUT.exists() or OUT.read_text(encoding='utf8') != texto:
            sys.exit('✗ public/data/geo/base no coincide con lo que se generaría desde Natural Earth. (Puede deberse a otra versión de GEOS/Shapely.)')
        print('✓ la base física coincide con la regeneración desde Natural Earth')
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(texto, encoding='utf8')
    print(f"✓ {OUT.relative_to(ROOT)} · {len(texto) / 1024:.0f} KiB · {doc['conteos']}")


if __name__ == '__main__':
    main()

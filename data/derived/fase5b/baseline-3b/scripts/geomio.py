"""Lectura de los shapefiles originales (solo lectura) con pyshp + shapely."""
import os
import sys

import shapefile  # pyshp
from shapely.geometry import shape
from shapely.validation import explain_validity

sys.path.insert(0, os.path.dirname(__file__))
from common import shp_base


def read_encoding(base):
    cpg = base + ".CPG"
    if os.path.exists(cpg):
        return open(cpg).read().strip() or "utf-8"
    return "utf-8"


def read_cut(year):
    """Devuelve (fields, registros). Cada registro: dict(idx, props, geom, raw_parts, raw_points, null_shape).
    No corrige nada: la geometría se devuelve tal como la entrega el shapefile (orientación normalizada por pyshp)."""
    base = shp_base(year)
    enc = read_encoding(base)
    out = []
    with shapefile.Reader(base, encoding=enc) as r:
        fields = [(f[0], f[1], f[2], f[3]) for f in r.fields[1:]]
        names = [f[0] for f in fields]
        for i, sr in enumerate(r.iterShapeRecords()):
            props = dict(zip(names, sr.record))
            s = sr.shape
            if s.shapeType == shapefile.NULL or not s.points:
                out.append(dict(idx=i, props=props, geom=None, raw_parts=0, raw_points=0, null_shape=True))
                continue
            g = shape(s.__geo_interface__)
            out.append(dict(idx=i, props=props, geom=g, raw_parts=len(s.parts), raw_points=len(s.points), null_shape=False))
        shape_type = r.shapeType
        bbox = list(r.bbox)
    return dict(encoding=enc, fields=fields, shape_type=shape_type, shape_type_name=shapefile.SHAPETYPE_LOOKUP.get(shape_type), bbox=bbox, records=out)


def validity(g):
    if g is None:
        return False, "geometría nula"
    if g.is_valid:
        return True, "Valid Geometry"
    return False, explain_validity(g)

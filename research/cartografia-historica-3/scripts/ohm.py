"""Utilidades compartidas (Fase 5G): descarga de OpenHistoricalMap por Overpass, geometría con shapely.

Requiere: shapely>=2, pyproj. Instalación sugerida en un venv FUERA del repositorio:
    python3 -m venv /ruta/venv && /ruta/venv/bin/pip install shapely pyproj pyshp
Ejecutar con:  /ruta/venv/bin/python -I script.py ...
"""
import hashlib
import json
import os
import tempfile
import time
import urllib.parse
import urllib.request

from pyproj import Transformer
from shapely.geometry import LineString, shape
from shapely.ops import linemerge, polygonize, transform, unary_union

OVERPASS = "https://overpass-api.openhistoricalmap.org/api/interpreter"
UA = "contarcondatos2-research/1.0 (fase 5G; lectura de datos)"
CACHE_DIR = os.environ.get("OHM_CACHE", os.path.join(tempfile.gettempdir(), "ohm_cache_5g"))

# Proyección equivalente (Albers Sudamérica) para áreas y longitudes en km
_T_ALBERS = Transformer.from_crs(4326, "ESRI:102033", always_xy=True)


def to_albers(geom):
    return transform(_T_ALBERS.transform, geom)


def km2(geom):
    return to_albers(geom).area / 1e6


def km(geom):
    return to_albers(geom).length / 1e3


def overpass(query, tag):
    """Consulta con caché en disco. Devuelve (json, sha256 de la respuesta)."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    path = os.path.join(CACHE_DIR, f"{tag}.json")
    if not os.path.exists(path):
        req = urllib.request.Request(OVERPASS, data=urllib.parse.urlencode({"data": query}).encode(), headers={"User-Agent": UA})
        for intento in range(3):
            try:
                raw = urllib.request.urlopen(req, timeout=600).read()
                break
            except Exception:  # noqa: BLE001
                time.sleep(5 * (intento + 1))
        else:
            raise RuntimeError(f"Overpass no respondió para {tag}")
        with open(path, "wb") as fh:
            fh.write(raw)
    raw = open(path, "rb").read()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()


def fetch_relations(ids, tag):
    """Relaciones con geometría y metadatos (versión, usuario, fecha)."""
    q = f"[out:json][timeout:600];rel(id:{','.join(map(str, ids))});out geom meta;"
    data, sha = overpass(q, tag + "_rel")
    return {e["id"]: e for e in data["elements"]}, sha


def fetch_member_ways(ids, tag):
    q = f"[out:json][timeout:600];rel(id:{','.join(map(str, ids))});way(r);out geom meta;"
    data, sha = overpass(q, tag + "_ways")
    return {e["id"]: e for e in data["elements"]}, sha


def way_line(way_or_member):
    pts = [(p["lon"], p["lat"]) for p in (way_or_member.get("geometry") or []) if p]
    return LineString(pts) if len(pts) >= 2 else None


def relation_polygons(rel, simplify_deg=0.0, line_cache=None):
    """Une las vías miembro de una relación y devuelve (MultiPolygon|Polygon|None, diagnóstico).

    Si simplify_deg>0 simplifica **cada vía por separado** (los extremos se conservan), de modo que
    una vía compartida entre dos relaciones se simplifica igual en ambas y no aparecen rendijas.
    """
    lines, dupes, seen = [], 0, set()
    for m in rel.get("members", []):
        if m["type"] != "way":
            continue
        ln = way_line(m)
        if ln is None:
            continue
        key = tuple(ln.coords) if ln.coords[0] <= ln.coords[-1] else tuple(ln.coords)[::-1]
        if key in seen:
            dupes += 1
            continue
        seen.add(key)
        if simplify_deg > 0:
            if line_cache is not None and m["ref"] in line_cache:
                ln = line_cache[m["ref"]]
            else:
                ln = ln.simplify(simplify_deg, preserve_topology=False)
                if line_cache is not None:
                    line_cache[m["ref"]] = ln
        lines.append(ln)
    merged = linemerge(unary_union(lines))
    polys = list(polygonize(merged))
    diag = {"vias": len(lines), "vias_duplicadas_descartadas": dupes, "poligonos": len(polys)}
    if not polys:
        return None, diag
    return unary_union(polys), diag

#!/usr/bin/env python3
"""Fase 5G §3 — Comparación Georef (IGN, CC BY 4.0) vs Natural Earth 1:10m admin-1 y capa de referencia candidata.

La capa candidata es CONTEMPORÁNEA y está separada de la cartografía histórica. No se integra.

Uso:
  python3 -I provincias_actuales.py --georef provincias.geojson --ne ne_10m_admin_1_states_provinces.shp --out ../muestras/provincias-actuales
"""
import argparse
import hashlib
import json
import os
import sys

import shapefile  # pyshp
from shapely.geometry import MultiPolygon, Polygon, mapping, shape
from shapely.ops import unary_union
from shapely.validation import make_valid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ohm  # noqa: E402

ATRIBUCION = "Servicio Georef – argentina.gob.ar/georef (datos del Instituto Geográfico Nacional); licencia CC BY 4.0"


def n_vertices(g):
    polys = g.geoms if g.geom_type == "MultiPolygon" else [g]
    return sum(len(p.exterior.coords) + sum(len(i.coords) for i in p.interiors) for p in polys)


def partes(g):
    return list(g.geoms) if g.geom_type == "MultiPolygon" else [g]


def region_tdf(p):
    """Clasifica una parte de la provincia 94 por su ubicación. Los límites geográficos son los de cada grupo de islas."""
    x0, y0, x1, y1 = p.bounds
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if cy < -60:
        return "antartida_e_islas_antarticas"   # sector 60°S–polo, 25°O–74°O (incluye Orcadas del Sur, 60°35'S)
    if -63 < cx < -57 and -53 < cy < -50.5:
        return "islas_malvinas"
    if -43 < cx < -35 and -56 < cy < -53:
        return "islas_georgias_del_sur"
    if -29 < cx < -25 and -60 < cy < -56:
        return "islas_sandwich_del_sur"
    if -70 < cx < -63 and -56 < cy < -52:
        return "isla_grande_isla_de_los_estados_y_otras"
    return "sin_clasificar"


ESTATUS = {
    "isla_grande_isla_de_los_estados_y_otras": ("administrado_por_argentina", "Territorio administrado por Argentina."),
    "islas_malvinas": ("reclamado_disputado", "Soberanía en disputa con el Reino Unido (que las administra); Argentina las incluye en esta provincia (Ley 23.775 y sus modificaciones; número de la norma vigente a verificar)."),
    "islas_georgias_del_sur": ("reclamado_disputado", "Soberanía en disputa con el Reino Unido (que las administra)."),
    "islas_sandwich_del_sur": ("reclamado_disputado", "Soberanía en disputa con el Reino Unido (que las administra)."),
    "antartida_e_islas_antarticas": ("reclamado_suspendido_por_tratado", "Reclamo argentino sobre el sector 25°O–74°O al sur de 60°S; el Tratado Antártico (1959) suspende las reclamaciones; superpuesto con reclamos de Chile y del Reino Unido."),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--georef", required=True)
    ap.add_argument("--ne", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--min-km2", type=float, default=1.0, help="se descartan partes de islas menores que esto")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    raw = open(a.georef, "rb").read()
    gf = json.loads(raw)["features"]
    ne = {}
    r = shapefile.Reader(a.ne)
    campos = [f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        d = dict(zip(campos, sr.record))
        if d["adm0_a3"] == "ARG":
            ne[d["name"]] = (shape(sr.shape.__geo_interface__), d)

    # --- comparación Georef vs Natural Earth (provincias continentales) ---
    equiv = {"Ciudad Autónoma de Buenos Aires": "Ciudad de Buenos Aires", "Tierra del Fuego, Antártida e Islas del Atlántico Sur": "Tierra del Fuego"}
    comp = []
    for f in gf:
        nombre = f["properties"]["nombre"]
        g = shape(f["geometry"])
        nm = equiv.get(nombre, nombre)
        if nm not in ne:
            comp.append(dict(provincia=nombre, error="sin equivalente en Natural Earth"))
            continue
        n_g = ne[nm][0]
        if "Tierra del Fuego" in nombre:  # comparar solo la Isla Grande
            g = unary_union([p for p in make_valid(g).geoms if region_tdf(p) == "isla_grande_isla_de_los_estados_y_otras"])
        g, n_g = g.buffer(0), n_g.buffer(0)
        inter, uni = g.intersection(n_g), g.union(n_g)
        hd = ohm.to_albers(g.boundary).hausdorff_distance(ohm.to_albers(n_g.boundary)) / 1000
        comp.append(dict(provincia=nombre, area_georef_km2=round(ohm.km2(g)), area_ne_km2=round(ohm.km2(n_g)),
                         diferencia_pct=round(100 * (ohm.km2(n_g) - ohm.km2(g)) / ohm.km2(g), 2), iou=round(ohm.km2(inter) / ohm.km2(uni), 4),
                         hausdorff_bordes_km=round(hd, 1), vertices_georef=n_vertices(g), vertices_ne=n_vertices(n_g),
                         valida_georef=shape(f["geometry"]).is_valid))

    # --- capa candidata: Georef con la provincia 94 separada por tipo de territorio ---
    feats, descartes, partes_tdf = [], 0, {}
    for f in gf:
        p = f["properties"]
        base = dict(provincia_id=p["id"], provincia=p["nombre"], iso_3166_2=p.get("iso_id"), categoria="referencia_contemporanea", metodo="dato_contemporaneo", calidad_geometrica="generalizada_oficial", escala_maxima_recomendada="1:3000000",
                    estado_incorporacion="APTO_PARA_INTEGRACION_PROVISIONAL", fecha_captura=os.environ.get("FECHA_CAPTURA", ""), precision_temporal="vigente a la fecha de captura",
                    fuente="Georef (datos del IGN)", licencia="CC BY 4.0", atribucion=ATRIBUCION,
                    aviso="Límites actuales. No representa límites históricos ni la organización territorial de ninguna fecha anterior.")
        g = make_valid(shape(f["geometry"]))
        if p["id"] != "94":
            feats.append({"type": "Feature", "properties": base | dict(estatus_territorial="administrado_por_argentina", parte="provincia"), "geometry": mapping(g)})
            continue
        grupos = {}
        for part in partes(g):
            if part.geom_type != "Polygon":
                continue
            if ohm.km2(part) < a.min_km2:
                descartes += 1
                continue
            grupos.setdefault(region_tdf(part), []).append(part)
        for reg, ps in grupos.items():
            u = MultiPolygon(ps) if len(ps) > 1 else ps[0]
            est, nota = ESTATUS.get(reg, ("sin_clasificar", "No se pudo clasificar automáticamente."))
            partes_tdf[reg] = dict(partes=len(ps), area_km2=round(ohm.km2(u)))
            feats.append({"type": "Feature", "properties": base | dict(estatus_territorial=est, parte=reg, nota_estatus=nota), "geometry": mapping(u)})

    for ft in feats:
        ft["properties"]["id_capa"] = f"referencia-contemporanea-provincia-{ft['properties']['provincia_id']}-{ft['properties']['parte']}"
    out = {"type": "FeatureCollection", "name": "provincias_actuales_referencia_candidata", "features": feats}
    ruta = os.path.join(a.out, "provincias-actuales-candidata.geojson")
    json.dump(out, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    informe = dict(sha256_georef=hashlib.sha256(raw).hexdigest(), n_features_georef=len(gf), tamano_georef_bytes=len(raw),
                   tamano_candidata_bytes=os.path.getsize(ruta), partes_menores_descartadas=descartes, partes_provincia_94=partes_tdf,
                   georef_invalidas=[f["properties"]["nombre"] for f in gf if not shape(f["geometry"]).is_valid], comparacion_georef_vs_natural_earth=comp)
    json.dump(informe, open(os.path.join(a.out, "comparacion-provincias.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("tamaño candidata", informe["tamano_candidata_bytes"], "partes TdF", partes_tdf, "descartes", descartes, "inválidas Georef", informe["georef_invalidas"])
    for c in comp:
        print(c)


if __name__ == "__main__":
    main()

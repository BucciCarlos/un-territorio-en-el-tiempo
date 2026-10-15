#!/usr/bin/env python3
"""Inspección de los shapefiles originales autorizados. No modifica nada.
Salida: data/derived/inspection/original_{año}.json y data/derived/inspection/original_resumen.json
"""
import collections
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import CUTS, DERIVED, shp_base, write_json
from geomio import read_cut, validity
from shapely.geometry import Polygon

MOJIBAKE = re.compile(r"Ã.|Â.|â€|�")


def poly_parts(g):
    return list(g.geoms) if g.geom_type == "MultiPolygon" else [g]


def main():
    summary = {}
    for year in CUTS:
        d = read_cut(year)
        recs = d["records"]
        names = [str(r["props"].get("DEPTO", "")) for r in recs]
        links = [str(r["props"].get("LINK_", "")) for r in recs]
        invalid, nulls, empties, types = [], [], [], collections.Counter()
        n_parts = n_rings_holes = n_vertices = 0
        small_parts = 0
        for r in recs:
            if r["null_shape"]:
                nulls.append(r["idx"])
                continue
            g = r["geom"]
            types[g.geom_type] += 1
            if g.is_empty:
                empties.append(r["idx"])
            ok, why = validity(g)
            if not ok:
                invalid.append({"idx": r["idx"], "LINK_": r["props"].get("LINK_"), "DEPTO": r["props"].get("DEPTO"), "motivo": why})
            for p in poly_parts(g):
                n_parts += 1
                n_rings_holes += len(p.interiors)
                if p.area < 1e-6:  # < ~0,01 km² aprox. (grados²)
                    small_parts += 1
            n_vertices += r["raw_points"]
        dup_links = [k for k, c in collections.Counter(links).items() if c > 1]
        dup_names = [k for k, c in collections.Counter(zip([r["props"].get("PROV_COD") for r in recs], names)).items() if c > 1]
        info = {
            "year": year,
            "archivo": os.path.basename(shp_base(year)) + ".shp",
            "encoding_cpg": d["encoding"],
            "shape_type": d["shape_type_name"],
            "bbox_lon_lat": [round(x, 4) for x in d["bbox"]],
            "campos": [{"nombre": f[0], "tipo": f[1], "largo": f[2]} for f in d["fields"]],
            "registros": len(recs),
            "geometrias_nulas": nulls,
            "geometrias_vacias": empties,
            "tipos_geometria": dict(types),
            "poligonos_componentes": n_parts,
            "agujeros": n_rings_holes,
            "componentes_muy_pequenos_lt_1e-6_grados2": small_parts,
            "vertices_originales": n_vertices,
            "invalidas": invalid,
            "n_invalidas": len(invalid),
            "prov_cod_unicos": sorted({str(r["props"].get("PROV_COD")) for r in recs}),
            "prov_cod_vacios": sum(1 for r in recs if not str(r["props"].get("PROV_COD") or "").strip()),
            "nombres_vacios": sum(1 for n in names if not n.strip()),
            "nombres_con_espacios_extremos": sum(1 for n in names if n != n.strip()),
            "nombres_con_mojibake": [n for n in names if MOJIBAKE.search(n)],
            "nombres_con_signo_pregunta": [n for n in names if "?" in n],
            "link_vacios": sum(1 for k in links if not k.strip()),
            "link_duplicados": dup_links,
            "provincia_mas_nombre_duplicados": [list(map(str, k)) for k in dup_names],
            "coordenadas_fuera_de_rango": sum(
                1 for r in recs if r["geom"] is not None and (r["geom"].bounds[0] < -180 or r["geom"].bounds[2] > 180 or r["geom"].bounds[1] < -90 or r["geom"].bounds[3] > 90)
            ),
        }
        write_json(os.path.join(DERIVED, "inspection", f"original_{year}.json"), info)
        summary[year] = {k: info[k] for k in ("registros", "n_invalidas", "poligonos_componentes", "agujeros", "vertices_originales", "link_vacios", "nombres_con_mojibake", "link_duplicados")}
        summary[year]["nombres_con_mojibake"] = len(info["nombres_con_mojibake"])
        summary[year]["link_duplicados"] = len(info["link_duplicados"])
        print(year, summary[year])
    write_json(os.path.join(DERIVED, "inspection", "original_resumen.json"), summary)


if __name__ == "__main__":
    main()

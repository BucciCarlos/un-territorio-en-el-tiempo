#!/usr/bin/env python3
"""Correspondencias GEOMÉTRICAS entre cortes censales consecutivos (documentación de subdivisiones y fusiones).

IMPORTANTE (ver CONTRATO-DATOS.md): esto describe cómo se superponen las divisiones reconstruidas, NO cambios
jurídicos ni continuidad institucional. El autor construyó la serie «de adelante hacia atrás» y mantuvo
constantes los bordes que no se modificaron entre censos; por eso la coincidencia geométrica es en gran parte
un efecto del método. No se asumen correspondencias por nombre: el nombre solo se informa.

Se calcula sobre las geometrías ORIGINALES (no las simplificadas), proyectadas a un Albers de área igual
(+proj=aea +lat_1=-35 +lat_2=-50 +lat_0=-40 +lon_0=-63 +datum=WGS84).

Criterios (documentados en cada archivo):
  - Se vinculan dos unidades si su intersección es >= 0,5 km² y >= 2 % de la menor de las dos.
  - Componente conexo del grafo de vínculos -> tipo geométrico:
      coincidente        1 anterior ↔ 1 posterior y cada una cubre >= 98 % de la otra
      modificada         1 ↔ 1, sin llegar al 98 % mutuo
      subdividida        1 anterior ↔ n posteriores
      fusionada          n anteriores ↔ 1 posterior
      reorganizada       n ↔ m
      solo_anterior / solo_posterior   sin contraparte geométrica
Salida: data/derived/correspondences/{a}_{b}.json y summary.json
"""
import collections
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from pyproj import Transformer
from shapely.ops import transform
from shapely.strtree import STRtree

from common import CUTS, DERIVED, LAYERS, read_json, write_json
from geomio import read_cut

TR = Transformer.from_crs("EPSG:4326", "+proj=aea +lat_1=-35 +lat_2=-50 +lat_0=-40 +lon_0=-63 +datum=WGS84 +units=m", always_xy=True)
MIN_INTER_KM2 = 0.5
MIN_FRAC_SMALLER = 0.02
MUTUAL = 0.98


def load(year):
    rep = read_json(os.path.join(DERIVED, "validation", f"layer_{year}.json"))
    idx_to_id = {u["idx_original"]: u["id"] for u in rep["unidades"]}
    layer = read_json(os.path.join(LAYERS, f"{year}.geojson"))
    names = {f["properties"]["id"]: f["properties"]["nombre"] for f in layer["features"]}
    prov = {f["properties"]["id"]: f["properties"]["prov_cod"] for f in layer["features"]}
    units = {}
    for r in read_cut(year)["records"]:
        uid = idx_to_id.get(r["idx"])
        if uid is None:
            continue  # excluida (degenerada), ya registrada en validación
        g = r["geom"]
        g = g if g.is_valid else g.buffer(0)  # solo para medir superposición; no se publica
        gp = transform(TR.transform, g)
        units[uid] = gp
    return units, names, prov


def main():
    years = list(CUTS)
    summary = {}
    data = {y: load(y) for y in years}
    for a, b in zip(years, years[1:]):
        ua, na, pa = data[a]
        ub, nb, pb = data[b]
        ids_a, ids_b = list(ua), list(ub)
        area_a = {i: ua[i].area / 1e6 for i in ids_a}
        area_b = {i: ub[i].area / 1e6 for i in ids_b}
        tree = STRtree([ua[i] for i in ids_a])
        links, inter = collections.defaultdict(set), {}
        for j, jb in enumerate(ids_b):
            for ia_idx in tree.query(ub[jb]):
                ia = ids_a[ia_idx]
                x = ua[ia].intersection(ub[jb]).area / 1e6
                if x >= MIN_INTER_KM2 and x >= MIN_FRAC_SMALLER * min(area_a[ia], area_b[jb]):
                    links[("a", ia)].add(("b", jb))
                    links[("b", jb)].add(("a", ia))
                    inter[(ia, jb)] = x
        seen, comps = set(), []
        for node in list(links):
            if node in seen:
                continue
            stack, comp = [node], set()
            while stack:
                n = stack.pop()
                if n in comp:
                    continue
                comp.add(n)
                stack += list(links[n] - comp)
            seen |= comp
            comps.append(comp)
        out = []
        for comp in comps:
            olds = sorted(i for t, i in comp if t == "a")
            news = sorted(i for t, i in comp if t == "b")
            if len(olds) == 1 and len(news) == 1:
                x = inter[(olds[0], news[0])]
                tipo = "coincidente" if (x / area_a[olds[0]] >= MUTUAL and x / area_b[news[0]] >= MUTUAL) else "modificada"
            elif len(olds) == 1:
                tipo = "subdividida"
            elif len(news) == 1:
                tipo = "fusionada"
            else:
                tipo = "reorganizada"
            same_name = sorted({na[i] for i in olds} & {nb[j] for j in news})
            out.append({
                "tipo_geometrico": tipo,
                "anteriores": [{"id": i, "nombre": na[i], "prov_cod": pa[i], "area_km2": round(area_a[i], 2)} for i in olds],
                "posteriores": [{"id": j, "nombre": nb[j], "prov_cod": pb[j], "area_km2": round(area_b[j], 2)} for j in news],
                "nombres_comunes": same_name,
                "interseccion_km2": round(sum(v for (i, j), v in inter.items() if i in olds and j in news), 2),
            })
        linked_a = {i for t, i in seen if t == "a"}
        linked_b = {i for t, i in seen if t == "b"}
        for i in ids_a:
            if i not in linked_a:
                out.append({"tipo_geometrico": "solo_anterior", "anteriores": [{"id": i, "nombre": na[i], "prov_cod": pa[i], "area_km2": round(area_a[i], 2)}], "posteriores": [], "nombres_comunes": [], "interseccion_km2": 0})
        for j in ids_b:
            if j not in linked_b:
                out.append({"tipo_geometrico": "solo_posterior", "anteriores": [], "posteriores": [{"id": j, "nombre": nb[j], "prov_cod": pb[j], "area_km2": round(area_b[j], 2)}], "nombres_comunes": [], "interseccion_km2": 0})
        cnt = collections.Counter(c["tipo_geometrico"] for c in out)
        out.sort(key=lambda c: (c["tipo_geometrico"] == "coincidente", c["tipo_geometrico"]))
        doc = {
            "corte_anterior": a, "corte_posterior": b,
            "aviso": "Correspondencia GEOMÉTRICA entre divisiones reconstruidas retrospectivamente. No implica cambios jurídicos ni continuidad institucional; el método del autor mantiene constantes los bordes no modificados. No usar para calcular expansión o control del Estado.",
            "criterios": {"interseccion_min_km2": MIN_INTER_KM2, "fraccion_min_de_la_menor": MIN_FRAC_SMALLER, "coincidente_mutuo": MUTUAL, "proyeccion": "Albers área igual (+proj=aea +lat_1=-35 +lat_2=-50 +lat_0=-40 +lon_0=-63 +datum=WGS84)", "geometrias": "originales (no simplificadas)"},
            "conteo_por_tipo": dict(cnt),
            "unidades_anterior": len(ids_a), "unidades_posterior": len(ids_b),
            "relaciones": out,
        }
        write_json(os.path.join(DERIVED, "correspondences", f"{a}_{b}.json"), doc)
        summary[f"{a}_{b}"] = {**dict(cnt), "unidades_anterior": len(ids_a), "unidades_posterior": len(ids_b)}
        print(a, "->", b, dict(cnt))
    write_json(os.path.join(DERIVED, "correspondences", "summary.json"), summary)


if __name__ == "__main__":
    main()

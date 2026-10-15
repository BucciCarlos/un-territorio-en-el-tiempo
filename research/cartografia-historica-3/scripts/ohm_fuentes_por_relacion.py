#!/usr/bin/env python3
"""Fase 5G §5 — Procedencia declarada de las vías de cada relación de OHM auditada (etiquetas `source*`, `license*`).

Salida: CSV con una fila por relación y columnas por fuente declarada (km de vías y número de vías).
Usa la misma caché de Overpass que ohm_auditoria.py (mismo tag), así que no repite la descarga.
"""
import argparse
import csv
import os
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ohm  # noqa: E402
from ohm_auditoria import CONTEXTO, PERIODOS  # noqa: E402


def categoria(tags):
    s = (tags.get("source") or "").lower()
    out = []
    for k, v in tags.items():
        if k.startswith("license"):
            out.append("LICENCIA:" + v)
    if "ibge" in s:
        out.append("IBGE (Brasil)")
    if "minam" in s:
        out.append("minam.gob.pe (Perú)")
    if "pgs" in s:
        out.append("PGS (NGA/Landsat)")
    if "landsat" in s:
        out.append("Landsat")
    if "yahoo" in s:
        out.append("imágenes Yahoo")
    if "bing" in s:
        out.append("imágenes Bing")
    if "srtm" in s:
        out.append("SRTM")
    if tags.get("source:name") == "user-generated lines":
        out.append("líneas del editor")
    if any(k.startswith("source:geometry") or k == "source:url" for k in tags):
        out.append("imagen/artículo web (source:geometry|url)")
    return out or ["sin etiqueta de fuente"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    todos = {rid: (per, d) for per, dd in PERIODOS.items() for rid, d in dd.items()}
    ids = sorted(list(todos) + list(CONTEXTO))
    rels, _ = ohm.fetch_relations(ids, "ohm_periodos_v2")
    ways, _ = ohm.fetch_member_ways(ids, "ohm_periodos_v2")
    filas, columnas = [], set()
    for rid in ids:
        r = rels.get(rid)
        if not r:
            continue
        km = defaultdict(float)
        n = defaultdict(int)
        total = 0.0
        vistos = set()
        for m in r["members"]:
            if m["type"] != "way" or m["ref"] in vistos or m["ref"] not in ways:
                continue
            vistos.add(m["ref"])
            w = ways[m["ref"]]
            ln = ohm.way_line(w)
            l = ohm.km(ln) if ln is not None else 0
            total += l
            for c in categoria(w.get("tags", {})):
                km[c] += l
                n[c] += 1
        columnas |= set(km)
        filas.append(dict(relacion=rid, periodo=todos.get(rid, ("contexto", ""))[0], descripcion=todos.get(rid, ("", CONTEXTO.get(rid)))[1], km_total=round(total), **{c: f"{round(km[c])} km / {n[c]} vías" for c in km}))
    cols = ["relacion", "periodo", "descripcion", "km_total"] + sorted(columnas)
    with open(os.path.join(a.out, "fuentes-por-relacion.csv"), "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=cols)
        w.writeheader()
        w.writerows(filas)
    for f in filas:
        print(f["relacion"], f["periodo"], f["km_total"], {k: v for k, v in f.items() if k not in ("relacion", "periodo", "descripcion", "km_total")})


if __name__ == "__main__":
    main()

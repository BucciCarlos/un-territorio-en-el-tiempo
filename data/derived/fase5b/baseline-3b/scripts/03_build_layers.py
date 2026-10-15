#!/usr/bin/env python3
"""Genera data/layers/{año}.geojson a partir de los shapefiles originales autorizados.

Pasos por corte (todo queda registrado en data/derived/validation/layer_{año}.json):
 1. Lee el original (WGS84, UTF-8) y excluye EXPLÍCITAMENTE las geometrías degeneradas (< 0,1 km²).
 2. Asigna identificadores y propiedades (ver CONTRATO-DATOS.md). No se normalizan ni corrigen nombres.
 3. Simplifica con mapshaper (snap por defecto + Visvalingam, intervalo en metros, keep-shapes): conserva los
    bordes compartidos entre unidades vecinas (topología), a diferencia de simplificar cada polígono por separado.
    El «snap» por defecto une vértices prácticamente coincidentes; sin él, algunos bordes compartidos del
    original no se detectan como tales y la simplificación genera solapes de hasta ~0,6 km² entre vecinos.
 4. Restaura los componentes (islas) de >= MIN_RESTORE_KM2 que la simplificación haya eliminado y registra
    los que se pierden.
 5. Valida con GEOS. Las geometrías inválidas NO se alteran en silencio: si la salida es inválida se
    repara con make_valid y se registra (área antes/después, motivo).
 6. Orienta los anillos exteriores en sentido horario (convención de d3-geo y de los shapefiles).
 7. Escribe el GeoJSON con 4 decimales (~11 m).

Uso: data/.venv/bin/python data/scripts/03_build_layers.py [--interval 500] [--years 1869 1895 ...]
"""
import argparse
import json
import os
import re
import subprocess
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import shapely
from pyproj import Geod
from shapely.geometry import MultiPolygon, Polygon, mapping, shape
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.validation import explain_validity, make_valid

from common import CUTS, DERIVED, LAYERS, ROOT, WORK, write_json
from geomio import read_cut
from provincias import PROV_NOMBRE_ACTUAL

GEOD = Geod(ellps="WGS84")
MAPSHAPER = os.path.join(ROOT, "node_modules", ".bin", "mapshaper")
DEGENERATE_KM2 = 0.1
MIN_RESTORE_KM2 = 1.0
DEFAULT_INTERVAL_M = 500

# Unidades que el autor señala expresamente como aproximadas o artificiales (notas v1 y v2026v2)
APROX_AUTOR = {
    (1869, "86", "Fronteras"): "Polígono delimitado artificialmente por el autor «al sólo fin de no dejar datos sin cartografía» (notas v1).",
    (1960, "06", "Zona Nacional Puerto La Plata"): "Polígono aproximado: el autor no pudo hallar documentación sobre sus límites precisos (notas 2026v2).",
}
MARCO_INSULAR = re.compile(r"(?i)malvinas(?! argentinas)|atlantico sur|antartico")


def km2(g):
    return abs(GEOD.geometry_area_perimeter(g)[0]) / 1e6


def parts(g):
    if g is None or g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    if g.geom_type == "MultiPolygon":
        return list(g.geoms)
    if g.geom_type == "GeometryCollection":
        out = []
        for x in g.geoms:
            out += parts(x)
        return out
    return []


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def tipo_unidad(prov, nombre):
    """Solo para Capital Federal, donde el patrón del nombre es inequívoco. Resto: None (no se infiere)."""
    if prov != "02":
        return None
    n = nombre.lower()
    if re.match(r"(secci|circ)", n):
        return "seccion_o_circunscripcion_capital"
    if n.startswith("d.e"):
        return "distrito_escolar_capital"
    if n.startswith("comuna"):
        return "comuna_capital"
    return None


def build_id(year, props, used):
    link = str(props.get("LINK_") or "").strip()
    if link and f"{year}-{link}" not in used:
        return f"{year}-{link}", False
    base = f"{year}-{props.get('PROV_COD')}-{slug(str(props.get('DEPTO')))}"
    cand, n = base, 2
    while cand in used:
        cand = f"{base}-{n}"
        n += 1
    return cand, True


def overlap_area_km2(geoms):
    """Suma de áreas de intersección entre pares de unidades (indicador de solapes en la propia fuente)."""
    tree = STRtree(geoms)
    total = 0.0
    n = 0
    for i, g in enumerate(geoms):
        for j in tree.query(g):
            if j <= i:
                continue
            inter = g.intersection(geoms[j])
            if not inter.is_empty and inter.area > 0:
                a = km2(inter)
                if a > 0.01:
                    total += a
                    n += 1
    return round(total, 3), n


def run_mapshaper(src, dst, interval):
    cmd = [MAPSHAPER, "-i", src, "snap", "-simplify", "visvalingam", f"interval={interval}", "keep-shapes", "-o", dst, "format=geojson", "precision=0.0001"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr)
    rel = lambda t: t.replace(ROOT + os.sep, "data/")  # no registrar rutas locales
    return rel(" ".join(cmd[1:])), rel(r.stderr.strip())


def build(year, interval):
    d = read_cut(year)
    recs = d["records"]
    incidencias = []
    used = set()
    feats_meta = {}
    idx_by_k = {}
    inter_features = []
    originals = {}
    for r in recs:
        p = r["props"]
        g = r["geom"]
        a = km2(g)
        if a < DEGENERATE_KM2:
            incidencias.append({
                "tipo": "unidad_excluida_geometria_degenerada",
                "idx_original": r["idx"], "LINK_": p.get("LINK_"), "DEPTO": p.get("DEPTO"), "PROV_COD": p.get("PROV_COD"),
                "detalle": f"El polígono original tiene {r['raw_points']} vértices y {a:.6f} km² (casi colineales); no es representable. No se inventó ninguna geometría.",
            })
            continue
        fid, derived_id = build_id(year, p, used)
        used.add(fid)
        prov = str(p.get("PROV_COD") or "").strip()
        nombre = str(p.get("DEPTO") or "").strip()
        flags = []
        if derived_id:
            flags.append("id_derivado")
        if "?" in nombre:
            flags.append("nombre_incierto_segun_autor")
        note = APROX_AUTOR.get((year, prov, nombre))
        if note:
            flags.append("poligono_aproximado_segun_autor")
            incidencias.append({"tipo": "poligono_aproximado_segun_autor", "id": fid, "DEPTO": nombre, "detalle": note})
        if derived_id:
            incidencias.append({"tipo": "id_derivado", "id": fid, "idx_original": r["idx"], "LINK_": p.get("LINK_"), "DEPTO": nombre,
                                "detalle": "LINK_ vacío o repetido en el original: el identificador se derivó de provincia + nombre. LINK_ original conservado en link_original."})
        props = {
            "id": fid,
            "anio": year,
            "nombre": nombre,
            "prov_cod": prov,
            "prov_nombre_actual": PROV_NOMBRE_ACTUAL.get(prov),
            "link_original": str(p.get("LINK_") or ""),
            "tipo_unidad": tipo_unidad(prov, nombre),
            "marco": "insular_o_antartico" if MARCO_INSULAR.search(nombre) else "continental_o_proximo",
            "flags": flags,
        }
        if year == 1947:
            props["terr1947"] = str(p.get("TERR1947") or "")
        k = len(inter_features)
        feats_meta[k] = props
        idx_by_k[k] = r["idx"]
        originals[k] = g
        inter_features.append({"type": "Feature", "properties": {"k": k}, "geometry": mapping(g)})

    os.makedirs(os.path.join(WORK, "inter"), exist_ok=True)
    src = os.path.join(WORK, "inter", f"orig_{year}.geojson")
    dst = os.path.join(WORK, "inter", f"simp_{year}.geojson")
    with open(src, "w") as f:
        json.dump({"type": "FeatureCollection", "features": inter_features}, f)
    cmd, msgs = run_mapshaper(src, dst, interval)
    simp = {x["properties"]["k"]: shape(x["geometry"]) for x in json.load(open(dst))["features"] if x["geometry"]}

    out_feats, metrics_units, restored, lost_small, repaired = [], [], [], [], []
    simp_keys = list(simp.keys())
    simp_geoms_valid = [simp[k] if simp[k].is_valid else make_valid(simp[k]) for k in simp_keys]  # solo para medir; no se publica
    simp_tree = STRtree(simp_geoms_valid)
    for k, props in feats_meta.items():
        go = originals[k]
        gs = simp.get(k)
        if gs is None or gs.is_empty:
            incidencias.append({"tipo": "unidad_vacia_tras_simplificar", "id": props["id"], "detalle": "La simplificación eliminó toda la geometría; se restituye la original simplificada individualmente."})
            gs = go.simplify(0.0045, preserve_topology=True)
        gs_parts = parts(gs)
        # restaurar componentes relevantes perdidos
        check_parts = [sp if sp.is_valid else make_valid(sp) for sp in gs_parts]  # solo para medir cobertura; no se publica
        for op in parts(go):
            a_op = km2(op)
            covered = sum(op.intersection(sp).area for sp in check_parts if sp.intersects(op))
            if op.area > 0 and covered / op.area < 0.5:
                if a_op >= MIN_RESTORE_KM2:
                    rp = op.simplify(0.0045, preserve_topology=True)
                    if rp.is_empty or not rp.is_valid:
                        rp = op
                    # evitar solapes con unidades vecinas ya simplificadas
                    near = [simp_geoms_valid[i] for i in simp_tree.query(rp) if simp_keys[i] != k]
                    clipped = False
                    if near:
                        cut = rp.difference(unary_union(near))
                        if cut.area < rp.area * 0.999:
                            clipped = True
                        rp = cut
                    rpp = [x for x in parts(rp) if x.area > 0]
                    if not rpp:
                        lost_small.append({"id": props["id"], "area_km2": round(a_op, 4)})
                        continue
                    gs_parts.extend(rpp)
                    restored.append({"id": props["id"], "area_km2": round(a_op, 2), "recortado_contra_vecinos": clipped})
                else:
                    lost_small.append({"id": props["id"], "area_km2": round(a_op, 4)})
        gs = unary_union(gs_parts) if len(gs_parts) > 1 else gs_parts[0]
        # validez
        if not gs.is_valid:
            why = explain_validity(gs)
            a0 = km2(gs)
            fixed = make_valid(gs)
            fp = parts(fixed)
            gfix = MultiPolygon(fp) if len(fp) > 1 else fp[0]
            repaired.append({"id": props["id"], "motivo": why, "area_antes_km2": round(a0, 3), "area_despues_km2": round(km2(gfix), 3), "tipo_resultado": fixed.geom_type})
            props["flags"].append("geometria_reparada_make_valid")
            gs = gfix
        gs = orient(gs, sign=-1.0) if gs.geom_type == "Polygon" else MultiPolygon([orient(p, sign=-1.0) for p in gs.geoms])
        # precisión de salida: 4 decimales (las partes restauradas o reparadas pueden traer más)
        gs = shapely.transform(gs, lambda c: np.round(c, 4))
        if not gs.is_valid:  # el redondeo no debe dejar geometrías inválidas sin registro
            why = explain_validity(gs)
            a0 = km2(gs)
            fixed = make_valid(gs)
            fp = parts(fixed)
            gfix = MultiPolygon(fp) if len(fp) > 1 else fp[0]
            repaired.append({"id": props["id"], "motivo": "tras redondear a 4 decimales: " + why, "area_antes_km2": round(a0, 3), "area_despues_km2": round(km2(gfix), 3), "tipo_resultado": fixed.geom_type})
            if "geometria_reparada_make_valid" not in props["flags"]:
                props["flags"].append("geometria_reparada_make_valid")
            gs = orient(gfix, sign=-1.0) if gfix.geom_type == "Polygon" else MultiPolygon([orient(p, sign=-1.0) for p in gfix.geoms])
        a0, a1 = km2(go), km2(gs)
        metrics_units.append({"id": props["id"], "idx_original": idx_by_k[k], "area_original_km2": round(a0, 3), "area_capa_km2": round(a1, 3),
                              "dif_pct": round((a1 - a0) / a0 * 100, 3) if a0 else None,
                              "componentes_original": len(parts(go)), "componentes_capa": len(parts(gs))})
        out_feats.append({"type": "Feature", "id": props["id"], "properties": props, "geometry": mapping(gs)})
        simp[k] = gs

    # incidencias de reparación
    for rp in repaired:
        incidencias.append({"tipo": "geometria_reparada_con_make_valid", **rp,
                            "detalle": "La geometría de salida era inválida; se reparó explícitamente. El original no se modifica."})
    # inválidas en el ORIGINAL (informativo)
    for r in recs:
        if r["geom"] is not None and not r["geom"].is_valid:
            incidencias.append({"tipo": "invalida_en_original", "idx_original": r["idx"], "LINK_": r["props"].get("LINK_"), "DEPTO": r["props"].get("DEPTO"),
                                "motivo": explain_validity(r["geom"]),
                                "detalle": "La fuente trae esta geometría con error topológico. Se documenta; la capa publicada es válida (ver geometria_reparada_con_make_valid o simplificación)."})

    # escribir capa
    os.makedirs(LAYERS, exist_ok=True)
    layer_path = os.path.join(LAYERS, f"{year}.geojson")
    fc = {"type": "FeatureCollection", "name": f"censo_{year}", "features": out_feats}
    with open(layer_path, "w", encoding="utf-8") as f:
        json.dump(fc, f, ensure_ascii=False, separators=(",", ":"))

    # métricas globales
    orig_geoms = [originals[k] for k in feats_meta]
    out_geoms = [shape(x["geometry"]) for x in out_feats]
    tot0, tot1 = sum(km2(g) for g in orig_geoms), sum(km2(g) for g in out_geoms)
    ov0 = overlap_area_km2(orig_geoms)
    ov1 = overlap_area_km2(out_geoms)
    big = sorted(metrics_units, key=lambda m: -abs(m["dif_pct"] or 0))[:10]
    over5 = [m for m in metrics_units if m["dif_pct"] is not None and abs(m["dif_pct"]) > 5]
    inval_out = [x["properties"]["id"] for x, g in zip(out_feats, out_geoms) if not g.is_valid]
    report = {
        "year": year,
        "parametros": {"mapshaper": cmd, "intervalo_m": interval, "min_restaurar_km2": MIN_RESTORE_KM2, "degenerada_km2": DEGENERATE_KM2, "precision_decimales": 4,
                       "orientacion_exterior": "horaria (d3-geo / shapefile)", "mapshaper_stderr": msgs},
        "entidades_original": len(recs),
        "entidades_capa": len(out_feats),
        "entidades_excluidas": len(recs) - len(out_feats),
        "componentes_original": sum(len(parts(g)) for g in orig_geoms),
        "componentes_capa": sum(len(parts(g)) for g in out_geoms),
        "componentes_restaurados": restored,
        "componentes_perdidos_menores": {"n": len(lost_small), "area_total_km2": round(sum(x["area_km2"] for x in lost_small), 3), "mayor_km2": max([x["area_km2"] for x in lost_small], default=0)},
        "vertices_capa": int(sum(int(shapely.get_num_coordinates(g)) for g in out_geoms)),
        "area_total_original_km2": round(tot0, 1),
        "area_total_capa_km2": round(tot1, 1),
        "dif_area_total_pct": round((tot1 - tot0) / tot0 * 100, 5),
        "unidades_con_dif_area_mayor_5pct": over5,
        "diez_mayores_dif_area_pct": big,
        "solape_entre_unidades_original": {"area_km2": ov0[0], "pares": ov0[1]},
        "solape_entre_unidades_capa": {"area_km2": ov1[0], "pares": ov1[1]},
        "geometrias_invalidas_en_capa": inval_out,
        "bytes_capa": os.path.getsize(layer_path),
        "incidencias": incidencias,
        "unidades": metrics_units,
    }
    write_json(os.path.join(DERIVED, "validation", f"layer_{year}.json"), report)
    print(f"{year}: {len(recs)}->{len(out_feats)} ent., {report['componentes_original']}->{report['componentes_capa']} comp., {os.path.getsize(layer_path)/1024:.0f} KB, "
          f"Δárea {report['dif_area_total_pct']}%, inválidas {len(inval_out)}, reparadas {len(repaired)}, restauradas {len(restored)}, incid {len(incidencias)}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--interval", type=int, default=DEFAULT_INTERVAL_M)
    ap.add_argument("--years", type=int, nargs="*", default=list(CUTS))
    a = ap.parse_args()
    for y in a.years:
        build(y, a.interval)


if __name__ == "__main__":
    main()

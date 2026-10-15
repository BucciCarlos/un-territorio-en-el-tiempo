#!/usr/bin/env python3
"""Fase 5B: Visvalingam variable por componente sobre arcos compartidos.
<=25 km²: intervalo 0; resto máximo 200 m; reevaluación adaptativa por entidad.
No restaura ni recorta contra vecinos. Originales intactos; Montecarlo nominal excluido.
Informes finales tras exportación a seis decimales y reparaciones explícitas.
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
DEFAULT_INTERVAL_M = 200
from geometry_quality import POLICY, AREA_METHOD, metrics, violations, overlaps, overlay_area, valid, polygonal
from geometry_quality import km2, parts

# Unidades que el autor señala expresamente como aproximadas o artificiales (notas v1 y v2026v2)
APROX_AUTOR = {
    (1869, "86", "Fronteras"): "Polígono delimitado artificialmente por el autor «al sólo fin de no dejar datos sin cartografía» (notas v1).",
    (1960, "06", "Zona Nacional Puerto La Plata"): "Polígono aproximado: el autor no pudo hallar documentación sobre sus límites precisos (notas 2026v2).",
}
MARCO_INSULAR = re.compile(r"(?i)malvinas(?! argentinas)|atlantico sur|antartico")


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


def run_mapshaper(src, dst, interval):
    # Cada componente tiene umbral propio; el arco compartido toma el mínimo.
    cmd = [MAPSHAPER, "-i", src, "snap", "-simplify", "visvalingam", "variable", "interval=_interval", "keep-shapes", "-o", dst, "format=geojson", "precision=0.000001"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr)
    rel = lambda t: t.replace(ROOT + os.sep, "data/")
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
        if year == 1947 and r["idx"] == 478 and p.get("DEPTO") == "Montecarlo" and a < DEGENERATE_KM2:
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
        originals[k] = valid(g)
        if not g.is_valid:
            flags.append("geometria_reparada_make_valid")
            incidencias.append({"tipo":"geometria_reparada_con_make_valid", "id":fid, "fase":"original_entrada", "motivo":explain_validity(g), "tipo_resultado":make_valid(g).geom_type, "area_antes_km2":km2(g), "area_despues_km2":km2(originals[k])})
        inter_features.append({"type": "Feature", "properties": {"k": k}, "geometry": mapping(g)})

    os.makedirs(os.path.join(WORK, "inter"), exist_ok=True)
    src = os.path.join(WORK, "inter", f"orig_{year}.geojson")
    dst = os.path.join(WORK, "inter", f"simp_{year}.geojson")
    components=[]
    for k,go in originals.items():
        for ci,p in enumerate(parts(go)):
            components.append({"type":"Feature","properties":{"k":k,"component":ci,
                "_interval":0 if km2(p)<=POLICY["small_component_km2"] else interval},"geometry":mapping(p)})
    attempts=[]
    for iteration in range(5):
        print(f"{year}: ensayo adaptativo {iteration}",flush=True)
        with open(src,"w") as f:json.dump({"type":"FeatureCollection","features":components},f)
        cmd,msgs=run_mapshaper(src,dst,interval)
        grouped={k:[] for k in originals}
        for f in json.load(open(dst))["features"]:
            if f["geometry"]:grouped[f["properties"]["k"]].append(shape(f["geometry"]))
        out_feats,metrics_units,repaired=[],[],[]
        failed=[]
        for k,props in feats_meta.items():
            go=originals[k]
            pp=grouped[k]
            if not pp:raise RuntimeError(f"Unidad desaparecida: {props['id']}")
            events=[]
            fixed=[]
            for g in pp:
                if not g.is_valid:
                    events.append({"fase":"exportacion_mapshaper","motivo":explain_validity(g),
                        "tipo_resultado":make_valid(g).geom_type,"area_antes_km2":km2(g),"area_despues_km2":km2(valid(g)),
                        "componentes_antes":len(parts(g)),"componentes_despues":len(parts(valid(g)))})
                fixed.extend(parts(valid(g)))
            gs=unary_union(fixed) if len(fixed)>1 else fixed[0]
            # No recortes contra vecinos ni restauración independiente: misma red de arcos.
            if not gs.is_valid:
                events.append({"fase":"reagrupacion","motivo":explain_validity(gs),"tipo_resultado":make_valid(gs).geom_type})
                gs=valid(gs)
            gs=orient(gs,sign=-1) if gs.geom_type=="Polygon" else MultiPolygon([orient(p,sign=-1) for p in parts(gs)])
            current=dict(props);current["flags"]=list(props["flags"])
            for e in events:
                repaired.append({"id":props["id"],**e})
                if "geometria_reparada_make_valid" not in current["flags"]:current["flags"].append("geometria_reparada_make_valid")
            m={"id":props["id"],"idx_original":idx_by_k[k],**metrics(go,gs)}
            m["violations"]=violations(m)
            m["overlap_pairs"]=[]
            metrics_units.append(m)
            if m["violations"]:failed.append(k)
            out_feats.append({"type":"Feature","id":props["id"],"properties":current,"geometry":mapping(gs)})
        attempts.append({"iteration":iteration,"failed_ids":[feats_meta[k]["id"] for k in failed],"mapshaper_stderr":msgs})
        if not failed:break
        if iteration==4:raise RuntimeError(f"Presupuesto geométrico excedido: {attempts[-1]}")
        for f in components:
            if f["properties"]["k"] in failed:
                f["properties"]["_interval"]=0 if iteration>=2 else f["properties"]["_interval"]/4
    restored=[]
    lost_small=[{"id":m["id"],**c} for m in metrics_units for c in m["componentes"] if c["coverage"]<0.98]
    for rp in repaired:
        incidencias.append({"tipo":"geometria_reparada_con_make_valid",**rp,"detalle":"Reparación aplicada, no solo medición; original intacto."})
    for r in recs:
        if not r["geom"].is_valid:
            incidencias.append({"tipo":"invalida_en_original","idx_original":r["idx"],"DEPTO":r["props"]["DEPTO"],"motivo":explain_validity(r["geom"])})
    labels=[f["id"] for f in out_feats]
    out_geoms=[shape(f["geometry"]) for f in out_feats]
    ov_source=overlaps(list(originals.values()),labels)
    ov_final=overlaps(out_geoms,labels)
    for m in metrics_units:m["overlap_pairs"]=[x for x in ov_final if m["id"] in (x["a"],x["b"])]
    write_json(os.path.join(DERIVED,"validation",f"components_{year}.json"),{
        "components":[{"id":m["id"],**c} for m in metrics_units for c in m["componentes"]],
        "intervals":[{"id":feats_meta[f["properties"]["k"]]["id"],"component":f["properties"]["component"],"interval_m":f["properties"]["_interval"]} for f in components]})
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
    ov0 = (sum(x["area_km2"] for x in ov_source),len(ov_source))
    ov1 = (sum(x["area_km2"] for x in ov_final),len(ov_final))
    big = sorted(metrics_units, key=lambda m: -abs(m["dif_pct"] or 0))[:10]
    over5 = [m for m in metrics_units if m["dif_pct"] is not None and abs(m["dif_pct"]) > 5]
    inval_out = [x["properties"]["id"] for x, g in zip(out_feats, out_geoms) if not g.is_valid]
    report = {
        "year": year,
        "parametros": {"mapshaper": cmd, "intervalo_m": interval, "restauracion_independiente": False, "degenerada_km2": DEGENERATE_KM2, "precision_decimales": 6, "policy":POLICY, "area_method":AREA_METHOD, "adaptive_attempts":attempts,
                       "orientacion_exterior": "horaria (d3-geo / shapefile)", "mapshaper_stderr": msgs},
        "entidades_original": len(recs),
        "entidades_capa": len(out_feats),
        "entidades_excluidas": len(recs) - len(out_feats),
        "componentes_original": sum(len(parts(g)) for g in orig_geoms),
        "componentes_capa": sum(len(parts(g)) for g in out_geoms),
        "componentes_restaurados": restored,
        "overlap_pairs_source":ov_source, "overlap_pairs_final":ov_final,
        "sha256_capa":__import__("common").sha256_file(layer_path),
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

#!/usr/bin/env python3
"""Verificaciones reproducibles del paquete data/. Sale con código 1 si algo falla.
No altera ningún dato. Informe: data/derived/validation/verification_report.json

Uso: data/.venv/bin/python data/scripts/07_verify.py
"""
import glob
import json
import os
import re
import sys
import gzip
import numpy as np
import shapely
from geometry_quality import overlaps, km2, valid, POLICY
from geomio import read_cut

sys.path.insert(0, os.path.dirname(__file__))
import shapefile
from shapely.geometry import shape
from shapely.validation import explain_validity

from common import CUTS, DERIVED, LAYERS, ORIGINAL, ROOT, SOURCE, read_json, sha256_file, write_json
from provincias import PROV_NOMBRE_ACTUAL

WGS84_PRJ = 'GEOGCS["WGS 84",DATUM["World Geodetic System 1984",SPHEROID["WGS 84",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["degree",0.0174532925199433]]'
ALLOWED_FLAGS = {"id_derivado", "nombre_incierto_segun_autor", "poligono_aproximado_segun_autor", "geometria_reparada_make_valid"}
REQUIRED_PROPS = ["id", "anio", "nombre", "prov_cod", "prov_nombre_actual", "link_original", "tipo_unidad", "marco", "flags"]
MOJIBAKE = re.compile(r"Ã.|Â.|â€|�")
RESTRICTED = [re.compile(p, re.I) for p in (r"anida", r"\bby-nc-nd\b", r"\bnc-nd\b", r"sin\s+obras?\s+derivadas?", r"no\s*derivatives?")]
FORBIDDEN_FILE = re.compile(r"(?i)ipums|indec|anida|secc\s*cf")
CATEGORIES = {"census_division_reconstruction","administrative_jurisdiction", "territorial_control", "cultural_presence", "claimed_or_disputed", "point_event"}

results = []


def check(group, name, ok, detail=""):
    results.append({"grupo": group, "prueba": name, "ok": bool(ok), "detalle": detail if not ok else (detail or "")})
    if not ok:
        print(f"FALLA [{group}] {name}: {detail}")


def clockwise(ring):
    a = sum(ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1] for i in range(len(ring) - 1))
    return a < 0


def main():
    manifest = read_json(os.path.join(ROOT, "original", "MANIFEST.json"))
    integrity = read_json(os.path.join(ROOT, "integrity.json"))
    int_by_path = {f["path"]: f for f in integrity["files"]}
    periods = read_json(os.path.join(ROOT, "periods.json"))
    layers_meta = read_json(os.path.join(ROOT, "layers.json"))
    sources = read_json(os.path.join(ROOT, "sources.json"))
    vmeta = read_json(os.path.join(ROOT, "viewer-metadata.json"))
    prov = read_json(os.path.join(ROOT, "provenance.json"))

    # 1 originales intactos y sin material restringido
    g = "originales"
    check(g, "zip de origen con SHA-256 esperado", manifest["zip"]["sha256"] == SOURCE["zip_sha256"])
    bad = [e["file"] for e in manifest["extracted"] if FORBIDDEN_FILE.search(e["file"])]
    check(g, "ningún archivo IPUMS/INDEC/CF/ANIDA extraído", not bad, str(bad))
    ondisk = sorted(os.listdir(ORIGINAL))
    check(g, "original/conicet no contiene archivos restringidos", not [f for f in ondisk if FORBIDDEN_FILE.search(f)], str([f for f in ondisk if FORBIDDEN_FILE.search(f)]))
    drift = [e["file"] for e in manifest["extracted"] if sha256_file(os.path.join(ORIGINAL, e["file"])) != e["sha256"]]
    check(g, "archivos originales sin modificar (hash = MANIFEST)", not drift, str(drift))
    for y in CUTS:
        prj = open(os.path.join(ORIGINAL, CUTS[y] + ".prj")).read().strip()
        check(g, f"{y}: .prj es WGS84 geográfico", prj == WGS84_PRJ, prj[:80])

    # 2 capas
    all_ids = set()
    for year in CUTS:
        gname = f"capa {year}"
        path = os.path.join(LAYERS, f"{year}.geojson")
        fc = read_json(path)
        feats = fc["features"]
        rep = read_json(os.path.join(DERIVED, "validation", f"layer_{year}.json"))
        # fuente ↔ capa
        with shapefile.Reader(os.path.join(ORIGINAL, CUTS[year])) as r:
            n_orig = len(r)
            obbox = r.bbox
        check(gname, "FeatureCollection", fc.get("type") == "FeatureCollection")
        check(gname, "entidades original = informe", n_orig == rep["entidades_original"], f"{n_orig} vs {rep['entidades_original']}")
        check(gname, "entidades capa = original − excluidas", len(feats) == n_orig - rep["entidades_excluidas"], f"{len(feats)} vs {n_orig}-{rep['entidades_excluidas']}")
        check(gname, "todas las exclusiones están registradas como incidencias", rep["entidades_excluidas"] == sum(1 for i in rep["incidencias"] if i["tipo"] == "unidad_excluida_geometria_degenerada"))
        check(gname, "entidades = integrity.json", int_by_path[f"layers/{year}.geojson"]["features"] == len(feats))
        check(gname, "hash y tamaño = integrity.json", int_by_path[f"layers/{year}.geojson"]["sha256"] == sha256_file(path) and int_by_path[f"layers/{year}.geojson"]["bytes"] == os.path.getsize(path))
        ids = [f["properties"]["id"] for f in feats]
        check(gname, "properties.id único", len(ids) == len(set(ids)), str([i for i in set(ids) if ids.count(i) > 1][:5]))
        check(gname, "id de feature = properties.id", all(f.get("id") == f["properties"]["id"] for f in feats))
        check(gname, "ids únicos entre cortes", not (set(ids) & all_ids))
        all_ids |= set(ids)
        check(gname, "propiedades obligatorias presentes", all(all(k in f["properties"] for k in REQUIRED_PROPS) for f in feats))
        check(gname, "anio = corte", all(f["properties"]["anio"] == year for f in feats))
        check(gname, "nombre no vacío", all(str(f["properties"]["nombre"]).strip() for f in feats))
        check(gname, "sin mojibake en nombres", not [f["properties"]["nombre"] for f in feats if MOJIBAKE.search(f["properties"]["nombre"])])
        check(gname, "prov_cod conocido (INDEC) o 99", all(f["properties"]["prov_cod"] in PROV_NOMBRE_ACTUAL or f["properties"]["prov_cod"] == "99" for f in feats), str({f["properties"]["prov_cod"] for f in feats} - set(PROV_NOMBRE_ACTUAL) - {"99"}))
        check(gname, "prov_nombre_actual coherente con prov_cod", all((PROV_NOMBRE_ACTUAL.get(f["properties"]["prov_cod"]) == f["properties"]["prov_nombre_actual"]) for f in feats))
        check(gname, "flags dentro del vocabulario", all(set(f["properties"]["flags"]) <= ALLOWED_FLAGS for f in feats))
        check(gname, "sin geometrías nulas ni vacías", all(f["geometry"] and f["geometry"]["coordinates"] for f in feats))
        types = {f["geometry"]["type"] for f in feats}
        check(gname, "solo Polygon/MultiPolygon", types <= {"Polygon", "MultiPolygon"}, str(types))
        geoms = [shape(f["geometry"]) for f in feats]
        invalid = [(f["properties"]["id"], explain_validity(gg)) for f, gg in zip(feats, geoms) if not gg.is_valid]
        check(gname, "todas las geometrías válidas (GEOS)", not invalid, str(invalid[:3]))
        check(gname, "sin crs declarado (GeoJSON = WGS84)", "crs" not in fc)
        xs = [c for gg in geoms for c in [gg.bounds]]
        lon_min, lat_min = min(b[0] for b in xs), min(b[1] for b in xs)
        lon_max, lat_max = max(b[2] for b in xs), max(b[3] for b in xs)
        check(gname, "coordenadas en rango WGS84", -180 <= lon_min and lon_max <= 180 and -90 <= lat_min and lat_max <= 90)
        check(gname, "bbox de la capa dentro del bbox original (±0,01°)", lon_min >= obbox[0] - 0.01 and lat_min >= obbox[1] - 0.01 and lon_max <= obbox[2] + 0.01 and lat_max <= obbox[3] + 0.01, f"{[lon_min, lat_min, lon_max, lat_max]} vs {obbox}")
        cw = all(clockwise(p[0]) and all(not clockwise(h) for h in p[1:]) for f in feats for p in (f["geometry"]["coordinates"] if f["geometry"]["type"] == "MultiPolygon" else [f["geometry"]["coordinates"]]))
        check(gname, "anillos exteriores horarios y huecos antihorarios", cw)
        dec_ok = all(np.all(np.abs(shapely.get_coordinates(gg)-np.round(shapely.get_coordinates(gg),6))<=1e-10) for gg in geoms)
        check(gname,"precisión <=6 decimales (todas las posiciones)",dec_ok)
        check(gname,"informe corresponde al archivo final",rep["sha256_capa"]==sha256_file(path))
        fresh_overlaps=overlaps(geoms,ids)
        expected=rep["overlap_pairs_final"]
        check(gname,"solapamientos recalculados: pares y áreas coinciden con ledger",
            [(x["a"],x["b"]) for x in fresh_overlaps]==[(x["a"],x["b"]) for x in expected]
            and all(abs(a["area_m2"]-b["area_m2"])<0.001 for a,b in zip(fresh_overlaps,expected)),str(fresh_overlaps))
        records=read_cut(year)["records"]
        fresh_deltas=[]
        for u,gg in zip(rep["unidades"],geoms):
            ref=valid(records[u["idx_original"]]["geom"])
            delta=100*(km2(gg)-km2(ref))/km2(ref)
            fresh_deltas.append(delta)
        check(gname,"áreas recalculadas por entidad dentro de 1%",all(abs(d)<=POLICY["max_area_change_pct"] for d in fresh_deltas),str(max(abs(d) for d in fresh_deltas)))
        check(gname,"ninguna excepción geométrica sin resolver",not [u["id"] for u in rep["unidades"] if u["violations"]])
        check(gname, "diferencia de área total < 0,01 %", abs(rep["dif_area_total_pct"]) < 0.01, str(rep["dif_area_total_pct"]))
        check(gname,"solapamientos residuales inventariados (no cero supuesto)",rep["solape_entre_unidades_capa"]["pares"]==len(fresh_overlaps))
        check(gname, "geometrías inválidas en capa = 0 en informe", not rep["geometrias_invalidas_en_capa"])
        rep_ids = {i["id"] for i in rep["incidencias"] if "id" in i and i["tipo"] == "geometria_reparada_con_make_valid"}
        flagged = {f["properties"]["id"] for f in feats if "geometria_reparada_make_valid" in f["properties"]["flags"]}
        check(gname, "toda reparación está registrada y marcada en flags", rep_ids == flagged, f"{rep_ids} vs {flagged}")
        derived_flagged = {f["properties"]["id"] for f in feats if "id_derivado" in f["properties"]["flags"]}
        derived_rep = {i["id"] for i in rep["incidencias"] if i["tipo"] == "id_derivado"}
        check(gname, "todo id derivado está registrado", derived_flagged == derived_rep)
        pr = [c for c in prov["cortes"] if c["year"] == year][0]
        check(gname, "provenance: sha256 de la capa y del shapefile", pr["sha256_capa"] == sha256_file(path) and pr["sha256_shp"] == next(e["sha256"] for e in manifest["extracted"] if e["file"] == CUTS[year] + ".shp"))

    for item in integrity["files"]:
        p=os.path.join(ROOT,item["path"])
        raw=open(p,"rb").read()
        check("integridad completa",item["path"],sha256_file(p)==item["sha256"] and len(raw)==item["bytes"] and len(gzip.compress(raw,9,mtime=0))==item["gzip_bytes"])
    check("integridad completa","4770 entidades",len(all_ids)==4770)
    check("procedencia","derechos previos y decisión editorial pendientes",prov["derechos"]["decision_editorial"]=="pendiente" and prov["derechos"]["revision_historica_humana"]=="pendiente")

    # 3 metadatos y contrato 3A
    g = "metadatos"
    src_ids = {s["id"] for s in sources}
    layer_ids = {l["id"] for l in layers_meta}
    period_ids = {p["id"] for p in periods}
    check(g, "ids únicos en periods/layers/sources", len(period_ids) == len(periods) and len(layer_ids) == len(layers_meta) and len(src_ids) == len(sources))
    check(g, "diez períodos y diez capas", len(periods) == 10 and len(layers_meta) == 10)
    for s in sources:
        check(g, f"fuente {s['id']}: licencia verificada con URL", s["license"]["status"] == "verified" and s["license"].get("url"))
        check(g, f"fuente {s['id']}: sin marcadores de licencia restringida", not any(p.search(json.dumps(s, ensure_ascii=False)) for p in RESTRICTED))
        check(g, f"fuente {s['id']}: no es sintética", not s.get("synthetic"))
    for l in layers_meta:
        w = f"layers/{l['id']}"
        check(g, f"{w}: fuentes existen", set(l["sourceIds"]) <= src_ids and l["sourceIds"])
        check(g, f"{w}: períodos existen", set(l["periodIds"]) <= period_ids)
        check(g, f"{w}: categoría válida", l["category"] in CATEGORIES)
        check(g, f"{w}: no marcada como validada", l["validation"]["status"] != "validated" and l["dataStatus"] != "validated")
        check(g, f"{w}: incertidumbre con nota", l["uncertainty"]["level"] == "low" or l["uncertainty"].get("note"))
        year = int(l["id"].split("-")[-1])
        check(g, f"{w}: href corresponde a un archivo existente", l["geometry"]["href"] == f"geo/censos/{year}.geojson" and os.path.exists(os.path.join(LAYERS, f"{year}.geojson")))
        check(g, f"{w}: declara qué NO representa", all(k in l["doesNotRepresent"] for k in ("control efectivo", "indígenas", "fronteras de época", "provincias históricas")))
        check(g, f"{w}: derivation = retrospective_reconstruction", l["derivation"] == "retrospective_reconstruction")
        check(g, f"{w}: sin marcadores restringidos", not any(p.search(json.dumps(l, ensure_ascii=False)) for p in RESTRICTED))
    for p in periods:
        w = f"periods/{p['id']}"
        check(g, f"{w}: capas existen y se declaran mutuamente", all(lid in layer_ids and p["id"] in next(l for l in layers_meta if l["id"] == lid)["periodIds"] for lid in p["layerIds"]))
        check(g, f"{w}: resumen vacío con estado pending", p["summary"] is None and p["summaryStatus"] == "pending")
        check(g, f"{w}: no validado", p["validation"]["status"] != "validated")
    check(g, "períodos en orden cronológico", [p["start"]["year"] for p in periods] == sorted(p["start"]["year"] for p in periods))
    for c in vmeta["cortes"]:
        check(g, f"viewer-metadata {c['year']}: advertencias existen en el catálogo", set(c["advertencias"]) <= set(vmeta["advertencias"]))
        check(g, f"viewer-metadata {c['year']}: incluye advertencias esenciales", {"RECONSTRUCCION_RETROSPECTIVA", "NO_CONTROL_EFECTIVO", "NO_TERRITORIO_INDIGENA", "NO_FRONTERA_DE_EPOCA", "NO_PROVINCIAS_HISTORICAS", "NO_EVIDENCIA_INCORPORACION"} <= set(c["advertencias"]))
        check(g, f"viewer-metadata {c['year']}: licencia y fuente", c["licencia"]["nombre"] == "CC BY 2.5 AR" and c["fuente"]["id"] in src_ids)
    # 4 correspondencias
    g = "correspondencias"
    layer_feat_ids = {y: {f["properties"]["id"] for f in read_json(os.path.join(LAYERS, f"{y}.geojson"))["features"]} for y in CUTS}
    for p in sorted(glob.glob(os.path.join(DERIVED, "correspondences", "[0-9]*_[0-9]*.json"))):
        d = read_json(p)
        a, b = d["corte_anterior"], d["corte_posterior"]
        idsa = {u["id"] for r in d["relaciones"] for u in r["anteriores"]}
        idsb = {u["id"] for r in d["relaciones"] for u in r["posteriores"]}
        check(g, f"{a}_{b}: ids existen en las capas", idsa <= layer_feat_ids[a] and idsb <= layer_feat_ids[b])
        check(g, f"{a}_{b}: cubre todas las unidades de ambos cortes", idsa == layer_feat_ids[a] and idsb == layer_feat_ids[b], f"faltan {len(layer_feat_ids[a]-idsa)} y {len(layer_feat_ids[b]-idsb)}")
        check(g, f"{a}_{b}: incluye el aviso", "GEOMÉTRICA" in d["aviso"] and "No usar para calcular expansión" in d["aviso"])

    # 5 ausencia de materiales restringidos en el árbol publicable
    g = "restringidos"
    pub = [f for f in glob.glob(os.path.join(ROOT, "**", "*"), recursive=True) if os.path.isfile(f) and "/node_modules/" not in f and "/.venv/" not in f and "/original/" not in f and "/_work/" not in f]
    check(g, "ningún archivo del árbol publicable tiene nombre IPUMS/INDEC/ANIDA", not [f for f in pub if FORBIDDEN_FILE.search(os.path.basename(f))], str([f for f in pub if FORBIDDEN_FILE.search(os.path.basename(f))]))
    machine = [os.path.join(ROOT, n) for n in ("periods.json", "layers.json", "sources.json", "viewer-metadata.json")] + sorted(glob.glob(os.path.join(LAYERS, "*.geojson")))
    hit = [os.path.basename(f) for f in machine if any(p.search(open(f, encoding="utf-8").read()) for p in RESTRICTED)]
    check(g, "datos publicables sin marcadores ANIDA / CC BY-NC-ND", not hit, str(hit))
    check(g, "no hay geometrías sintéticas (marca 'synthetic')", not [f for f in machine if '"synthetic"' in open(f, encoding="utf-8").read()])

    ok = all(r["ok"] for r in results)
    write_json(os.path.join(DERIVED, "validation", "verification_report.json"), {"ok": ok, "pruebas": len(results), "fallas": [r for r in results if not r["ok"]], "resultados": results})
    print(f"{len(results)} pruebas, {sum(1 for r in results if not r['ok'])} fallas →", "OK" if ok else "FALLA")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()

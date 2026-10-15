#!/usr/bin/env python3
"""Fase 5G §2 — Auditoría de las relaciones de OpenHistoricalMap para 1776–1880.

Para cada relación: etiquetas (licencia, fuente, fechas, tipo), metadatos de edición, geometría ensamblada con
shapely (validez, área, vértices, aristas rectas largas), etiquetas de licencia/fuente en vías y nodos, y
pruebas contra fuentes externas (Atlas CONICET/UNCPBA para pertenencia de ciudades; Cliopatria para áreas).

Uso:
  python3 -I ohm_auditoria.py --out ../muestras/ohm --clio /ruta/cliopatria_polities_only_v021.geojson
"""
import argparse
import json
import math
import os
import sys

from shapely.geometry import Point, shape
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ohm  # noqa: E402

PERIODOS = {
    "1776-1810": {
        2848673: "Virreinato del Río de la Plata (1776-08-01→1777-10-01)",
        2860720: "Virreinato del Río de la Plata (1777-10-01→1796-02-01)",
        2875952: "Virreinato del Río de la Plata (1796-02-01→1810-05-25)",
        2877053: "Real Audiencia de Buenos Aires (judicial, 1778→1810)",
        2940004: "Patagonia colonial inheritance (reclamo AR/CL, 1810→1842)",
    },
    "1810-1825": {
        2848637: "Provincias Unidas 1810-05-25→1811-05-14",
        2848683: "Provincias Unidas 1811-05-14→1815-06-29",
        2848682: "Provincias Unidas 1815-06-29→1820-02-23",
        2860700: "Liga Federal 1815-06-29→1817-01-20",
        2860699: "Liga Federal 1817-01-20→1820-02-23",
        2848681: "Provincias Unidas 1820-02-23→1820-09-18",
        2848639: "República de Entre Ríos 1820-02-23→1821-07-10",
        2907172: "Provincias Unidas 1820-09-18→1821-07-10",
        2907174: "Tucumán 1820-09-18→1821-08-29",
        2848680: "Provincias Unidas 1821-07-10→1821-08-29",
        2907171: "Provincias Unidas 1821-08-29→1824-02-19",
        2907170: "Provincias Unidas 1824-02-19→1825-08-06",
        2907173: "Tucumán 1824-02-19→1825-11-25",
        2848679: "Provincias Unidas 1825-08-06→1825-11-25",
        2863119: "Chaco territorial dispute 1810→1876",
        2863123: "Formosa territorial dispute 1810→1876",
    },
    "1852-1861": {
        2848677: "Confederación Argentina 1852-09-11→1861-12-12",
        2848674: "Estado de Buenos Aires 1852-09-11→1861-12-12",
        2848697: "Chile-Argentine Patagonia Disputed Territory 1847→1881",
        2949578: "Territorio de Magallanes 1853→1877",
    },
    "1861-1880": {
        2848675: "Argentina 1861-12-12→1876-02-03",
        2863121: "Argentina 1876-02-03→1881-07-23",
        2863118: "Chaco territorial dispute 1876→1938",
        2854261: "Buenos Aires (provincia) 1861-12-17→1880-09-20",
        2949579: "Territorio de Magallanes 1877→1881",
    },
}

CONTEXTO = {2848685: "Bolivia 1825-08-06→1836-10-28 (contexto para la prueba 5)"}

# Pruebas de pertenencia. (nombre, lat, lon, esperado_dentro, fuente_del_dato)
ATLAS_P24 = "Atlas CONICET/UNCPBA, Rebagliati, pp. 24-25"
CIUDADES_VIRREINATO = [
    ("Buenos Aires", -34.61, -58.38, True, ATLAS_P24), ("Córdoba", -31.42, -64.18, True, ATLAS_P24),
    ("Mendoza (Cuyo, intendencia de Córdoba)", -32.89, -68.84, True, ATLAS_P24), ("San Juan (Cuyo)", -31.54, -68.52, True, ATLAS_P24),
    ("San Luis (Cuyo)", -33.30, -66.34, True, ATLAS_P24), ("La Rioja", -29.41, -66.86, True, ATLAS_P24),
    ("Salta", -24.79, -65.41, True, ATLAS_P24), ("Tucumán", -26.82, -65.22, True, ATLAS_P24), ("Santiago del Estero", -27.78, -64.27, True, ATLAS_P24),
    ("Catamarca", -28.47, -65.78, True, ATLAS_P24), ("Jujuy", -24.19, -65.30, True, ATLAS_P24), ("Santa Fe", -31.63, -60.70, True, ATLAS_P24),
    ("Corrientes", -27.47, -58.83, True, ATLAS_P24), ("Asunción", -25.28, -57.63, True, ATLAS_P24), ("Montevideo", -34.90, -56.19, True, ATLAS_P24),
    ("Potosí", -19.58, -65.75, True, ATLAS_P24), ("La Plata/Chuquisaca (Sucre)", -19.04, -65.26, True, ATLAS_P24), ("Cochabamba", -17.39, -66.16, True, ATLAS_P24),
    ("La Paz", -16.50, -68.15, True, ATLAS_P24),
    ("Carmen de Patagones (enclave costero)", -40.80, -62.98, True, ATLAS_P24), ("Puerto San José, Pen. Valdés (enclave)", -42.38, -64.10, True, ATLAS_P24),
    ("Puerto Deseado (enclave)", -47.75, -65.90, True, ATLAS_P24), ("San Julián / Floridablanca (enclave)", -49.31, -67.72, True, ATLAS_P24),
    ("Puerto Soledad, Malvinas (gobernación)", -51.55, -58.13, True, ATLAS_P24),
    ("Santiago de Chile", -33.45, -70.67, False, "Atlas: Cuyo salió de Chile; Chile siguió siendo capitanía general"),
    ("Lima", -12.05, -77.04, False, "Virreinato del Perú"), ("Cusco", -13.53, -71.97, False, "Virreinato del Perú"),
]
CIUDADES_1852 = [
    ("Paraná (capital de la Confederación)", -31.73, -60.53, "conf", "Atlas, Kloster y Rayes / Quintián: «Confederación Argentina, con capital en Paraná»"),
    ("Rosario (Santa Fe)", -32.95, -60.64, "conf", "Atlas, Nanni: Santa Fe entre las 13 provincias de 1853"),
    ("Córdoba", -31.42, -64.18, "conf", "ídem"), ("Mendoza", -32.89, -68.84, "conf", "ídem"), ("Salta", -24.79, -65.41, "conf", "ídem"),
    ("Corrientes", -27.47, -58.83, "conf", "ídem"), ("Concepción del Uruguay (Entre Ríos)", -32.48, -58.23, "conf", "ídem"), ("Jujuy", -24.19, -65.30, "conf", "ídem"),
    ("Buenos Aires (ciudad)", -34.61, -58.38, "eba", "Atlas: «Buenos Aires se separó del resto de las provincias» en 1852"),
    ("Montevideo", -34.90, -56.19, "ninguno", "Estado Oriental, fuera de ambos"), ("Asunción", -25.28, -57.63, "ninguno", "Paraguay, fuera de ambos"),
]


def kv_utiles(tags):
    return {k: v for k, v in tags.items() if not k.startswith("name:") and k not in ("wikipedia",)}


def aristas_largas(rel, min_km=80):
    """Aristas rectas (entre vértices consecutivos de una vía) de más de min_km: posibles artefactos."""
    out = []
    for m in rel.get("members", []):
        if m["type"] != "way":
            continue
        pts = [(p["lon"], p["lat"]) for p in (m.get("geometry") or []) if p]
        for a, b in zip(pts, pts[1:]):
            from shapely.geometry import LineString
            l = ohm.km(LineString([a, b]))
            if l >= min_km:
                out.append(dict(via=m["ref"], km=round(l), desde=[round(a[0], 3), round(a[1], 3)], hasta=[round(b[0], 3), round(b[1], 3)],
                                horizontal=abs(a[1] - b[1]) < 0.01))
    return sorted(out, key=lambda x: -x["km"])[:6]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--clio", required=True, help="cliopatria_polities_only_v021.geojson (CC BY 4.0)")
    ap.add_argument("--georef", required=True, help="provincias.geojson de Georef (CC BY 4.0), solo para comparar con el contorno actual")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    todos = {rid: (per, desc) for per, d in PERIODOS.items() for rid, desc in d.items()}
    ids = sorted(list(todos) + list(CONTEXTO))
    rels, sha_rel = ohm.fetch_relations(ids, "ohm_periodos_v2")
    ways, sha_w = ohm.fetch_member_ways(ids, "ohm_periodos_v2")

    # etiquetas de licencia/fuente en vías
    claves_lic = {}
    for w in ways.values():
        for k, v in w.get("tags", {}).items():
            if k.startswith("license") or k.startswith("source") or k in ("attribution", "copyright", "note"):
                claves_lic[(k, v[:80])] = claves_lic.get((k, v[:80]), 0) + 1
    users = {}
    for w in ways.values():
        u = w.get("user") or "(carga base 1970)"
        users[u] = users.get(u, 0) + 1

    informe = dict(sha256_relaciones=sha_rel, sha256_vias=sha_w, n_relaciones=len(rels), n_vias=len(ways),
                   etiquetas_fuente_licencia_en_vias=[dict(clave=k, valor=v, vias=n) for (k, v), n in sorted(claves_lic.items(), key=lambda x: -x[1])][:25],
                   editores_de_vias=dict(sorted(users.items(), key=lambda x: -x[1])[:10]), relaciones=[], pruebas={})
    geoms = {}
    for rid in ids:
        r = rels.get(rid)
        per, desc = todos.get(rid, ("contexto", CONTEXTO.get(rid)))
        if r is None:
            informe["relaciones"].append(dict(id=rid, periodo=per, descripcion=desc, error="no devuelta por Overpass"))
            continue
        g, d = ohm.relation_polygons(r)
        t = r["tags"]
        lic = {k: v for k, v in t.items() if k.startswith("license") or k.startswith("source") or k in ("attribution", "note", "description")}
        row = dict(id=rid, periodo=per, descripcion=desc, nombre=t.get("name"), start_date=t.get("start_date"), end_date=t.get("end_date"),
                   start_event=t.get("start_event"), end_event=t.get("end_event"), admin_level=t.get("admin_level"), boundary=t.get("boundary"),
                   claimed_by=t.get("claimed_by"), place=t.get("place"), wikidata=t.get("wikidata"), etiquetas_licencia_fuente=lic,
                   version=r["version"], timestamp=r["timestamp"], editor=r.get("user"), n_miembros=len(r["members"]),
                   roles=sorted({m.get("role", "") for m in r["members"]}), diagnostico=d)
        if g is not None:
            geoms[rid] = g
            row.update(valida=g.is_valid, area_km2=round(ohm.km2(g)), vertices=sum(len(m.get("geometry", [])) for m in r["members"] if m["type"] == "way"),
                       bbox=[round(x, 2) for x in g.bounds], aristas_rectas_largas=aristas_largas(r))
        else:
            row.update(valida=False, error="no se pudo ensamblar ningún polígono")
        informe["relaciones"].append(row)

    # --- Prueba 1: pertenencia de ciudades al virreinato (Atlas) ---
    pr = []
    for rid in (2848673, 2860720, 2875952):
        if rid not in geoms:
            continue
        res = []
        for nombre, lat, lon, esperado, fuente in CIUDADES_VIRREINATO:
            dentro = geoms[rid].contains(Point(lon, lat))
            res.append(dict(punto=nombre, esperado_dentro=esperado, obtenido_dentro=dentro, coincide=(dentro == esperado), fuente=fuente))
        pr.append(dict(relacion=rid, descripcion=todos[rid][1], aciertos=sum(1 for x in res if x["coincide"]), total=len(res), fallos=[x for x in res if not x["coincide"]]))
    informe["pruebas"]["virreinato_vs_atlas"] = pr

    # --- Prueba 2: 1852-61, Confederación vs Estado de Buenos Aires ---
    res = []
    if 2848677 in geoms and 2848674 in geoms:
        for nombre, lat, lon, esp, fuente in CIUDADES_1852:
            p = Point(lon, lat)
            en_c, en_e = geoms[2848677].contains(p), geoms[2848674].contains(p)
            obt = "conf" if en_c and not en_e else "eba" if en_e and not en_c else "ambos" if en_c and en_e else "ninguno"
            res.append(dict(punto=nombre, esperado=esp, obtenido=obt, coincide=(obt == esp), fuente=fuente))
        inter = geoms[2848677].intersection(geoms[2848674])
        informe["pruebas"]["1852_conf_vs_eba"] = dict(aciertos=sum(1 for x in res if x["coincide"]), total=len(res), detalle=res,
                                                       solape_km2=round(ohm.km2(inter)) if not inter.is_empty else 0)

    # --- Prueba 3: solapes entre relaciones simultáneas (Provincias Unidas vs Liga, etc.) ---
    solapes = []
    for per, d in PERIODOS.items():
        ks = [k for k in d if k in geoms]
        for i in range(len(ks)):
            for j in range(i + 1, len(ks)):
                ri, rj = rels[ks[i]], rels[ks[j]]
                si, ei = ri["tags"].get("start_date", ""), ri["tags"].get("end_date", "9999")
                sj, ej = rj["tags"].get("start_date", ""), rj["tags"].get("end_date", "9999")
                if si < ej and sj < ei:  # intervalos que se superponen
                    inter = geoms[ks[i]].intersection(geoms[ks[j]])
                    ar = ohm.km2(inter) if not inter.is_empty else 0
                    if ar > 100:
                        solapes.append(dict(a=ks[i], b=ks[j], descripcion_a=d[ks[i]], descripcion_b=d[ks[j]], solape_km2=round(ar)))
    informe["pruebas"]["solapes_entre_relaciones_simultaneas"] = solapes

    # --- Prueba 4: contraste con Cliopatria (CC BY 4.0) ---
    clio = json.load(open(a.clio, encoding="utf-8"))["features"]
    pares = [("Río de la Plata", 1815, 1819, 2848682, "PUP 1815-1820"), ("Río de la Plata", 1811, 1811, 2848637, "PUP 1810-1811"),
             ("Río de la Plata", 1820, 1821, 2848681, "PUP 1820"), ("Río de la Plata", 1822, 1827, 2907171, "PUP 1821-24"),
             ("State of Buenos Aires", 1857, 1859, 2848674, "Estado de Buenos Aires"), ("Argentine Confederation", 1857, 1860, 2848677, "Confederación"),
             ("Federal League", 1815, 1819, 2860700, "Liga Federal"), ("Argentine Confederation", 1870, 1879, 2848675, "Argentina 1861-76"),
             ("Argentine Confederation", 1880, 1884, 2863121, "Argentina 1876-81")]
    cmp = []
    for nombre, y0, y1, rid, etiqueta in pares:
        feats = [f for f in clio if f["properties"].get("Name") == nombre and f["properties"].get("FromYear") == y0 and f["properties"].get("ToYear") == y1]
        if not feats or rid not in geoms:
            cmp.append(dict(comparacion=etiqueta, error="sin entidad Cliopatria o relación OHM", clio=(nombre, y0, y1)))
            continue
        cg = shape(feats[0]["geometry"]).buffer(0)
        og = geoms[rid]
        inter, uni = og.intersection(cg), og.union(cg)
        dif_o, dif_c = og.difference(cg), cg.difference(og)
        cmp.append(dict(comparacion=etiqueta, ohm_relacion=rid, clio=f"{nombre} {y0}-{y1}", area_ohm_km2=round(ohm.km2(og)), area_clio_km2=round(ohm.km2(cg)),
                        area_clio_declarada_km2=round(feats[0]["properties"].get("Area") or 0), iou=round(ohm.km2(inter) / ohm.km2(uni), 3),
                        solo_ohm_km2=round(ohm.km2(dif_o)), solo_clio_km2=round(ohm.km2(dif_c)),
                        bbox_solo_ohm=[round(x, 2) for x in dif_o.bounds] if not dif_o.is_empty else None,
                        bbox_solo_clio=[round(x, 2) for x in dif_c.bounds] if not dif_c.is_empty else None))
    informe["pruebas"]["ohm_vs_cliopatria"] = cmp

    # --- Prueba 5: ¿las Provincias Unidas de 1810 = virreinato ∪ Bolivia-1825? ---
    if all(k in geoms for k in (2848637, 2875952, 2848685)):
        up, vi, bo = geoms[2848637], geoms[2875952], geoms[2848685]
        exceso, bol_fuera = up.difference(vi), bo.difference(vi)
        informe["pruebas"]["pup1810_exceso_vs_bolivia1825"] = dict(
            exceso_pup_sobre_virreinato_km2=round(ohm.km2(exceso)), bolivia1825_fuera_del_virreinato_km2=round(ohm.km2(bol_fuera)),
            interseccion_km2=round(ohm.km2(exceso.intersection(bol_fuera))), bbox_exceso=[round(x, 2) for x in exceso.bounds],
            virreinato_fuera_de_pup_km2=round(ohm.km2(vi.difference(up))))

    # --- Prueba 6: comparación con el contorno ACTUAL (Georef/IGN) ---
    gj = json.load(open(a.georef, encoding="utf-8"))["features"]
    from shapely.validation import make_valid
    modern = []
    for f in gj:
        g = shape(f["geometry"])
        if "Tierra del Fuego" in f["properties"]["nombre"]:
            g = unary_union([p for p in make_valid(g).geoms if -56 < p.bounds[1] < -52 and -70 < p.bounds[0] < -63])
        modern.append(g.buffer(0))
    contorno = unary_union(modern)
    ba = [shape(f["geometry"]).buffer(0) for f in gj if f["properties"]["nombre"] == "Buenos Aires"][0]
    vs = []
    for rid, ref, etiqueta in [(2848674, ba, "Estado de Buenos Aires vs provincia de Buenos Aires actual"),
                               (2848675, contorno, "Argentina 1861-76 vs contorno actual (sin Antártida ni islas)"),
                               (2863121, contorno, "Argentina 1876-81 vs contorno actual (sin Antártida ni islas)"),
                               (2848677, contorno, "Confederación 1852-61 vs contorno actual (sin Antártida ni islas)")]:
        if rid not in geoms:
            continue
        g = geoms[rid]
        solo_o, solo_a = g.difference(ref), ref.difference(g)
        piezas = lambda x, n=3: [(round(ohm.km2(p)), [round(c, 2) for c in p.bounds]) for p in sorted((x.geoms if x.geom_type == "MultiPolygon" else [x]), key=lambda p: -p.area)[:n]] if not x.is_empty else []
        vs.append(dict(comparacion=etiqueta, area_ohm_km2=round(ohm.km2(g)), area_actual_km2=round(ohm.km2(ref)), solo_ohm_km2=round(ohm.km2(solo_o)),
                       solo_actual_km2=round(ohm.km2(solo_a)), iou=round(ohm.km2(g.intersection(ref)) / ohm.km2(g.union(ref)), 3),
                       mayores_partes_solo_ohm=piezas(solo_o), mayores_partes_solo_actual=piezas(solo_a)))
    informe["pruebas"]["ohm_vs_contorno_actual"] = vs
    # Cliopatria EBA 1857-59 vs provincia actual
    cf = [f for f in clio if f["properties"].get("Name") == "State of Buenos Aires" and f["properties"].get("FromYear") == 1857]
    if cf:
        cg = shape(cf[0]["geometry"]).buffer(0)
        informe["pruebas"]["cliopatria_eba_vs_provincia_actual"] = dict(
            area_clio_km2=round(ohm.km2(cg)), solo_clio_km2=round(ohm.km2(cg.difference(ba))), solo_provincia_actual_km2=round(ohm.km2(ba.difference(cg))),
            mayor_parte_solo_provincia_actual=(lambda d: (round(ohm.km2(max(d.geoms, key=lambda p: p.area))), [round(c, 2) for c in max(d.geoms, key=lambda p: p.area).bounds]) if d.geom_type == "MultiPolygon" else None)(ba.difference(cg)))

    json.dump(informe, open(os.path.join(a.out, "auditoria-ohm.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # resumen en consola
    print("sha relaciones", sha_rel[:12], "vias", len(ways))
    print("etiquetas fuente/licencia en vías:", informe["etiquetas_fuente_licencia_en_vias"][:8])
    print("editores:", informe["editores_de_vias"])
    for r in informe["relaciones"]:
        print(r["id"], r["periodo"], r.get("nombre"), "v", r.get("version"), "valida", r.get("valida"), "area", r.get("area_km2"), "bbox", r.get("bbox"), "rectas", [(x["km"], x["horizontal"]) for x in r.get("aristas_rectas_largas", [])][:3], "lic/fuente", r.get("etiquetas_licencia_fuente"))
    for p in informe["pruebas"]["virreinato_vs_atlas"]:
        print("virreinato", p["relacion"], f"{p['aciertos']}/{p['total']}", [f["punto"] for f in p["fallos"]])
    if "1852_conf_vs_eba" in informe["pruebas"]:
        x = informe["pruebas"]["1852_conf_vs_eba"]
        print("1852", f"{x['aciertos']}/{x['total']}", "solape", x["solape_km2"], [d["punto"] for d in x["detalle"] if not d["coincide"]])
    print("solapes:", solapes)
    for c in cmp:
        print(c)
    print("PRUEBA 5:", informe["pruebas"].get("pup1810_exceso_vs_bolivia1825"))
    for v in informe["pruebas"]["ohm_vs_contorno_actual"]:
        print("PRUEBA 6:", {k: v[k] for k in ("comparacion", "area_ohm_km2", "area_actual_km2", "solo_ohm_km2", "solo_actual_km2", "iou")}, v["mayores_partes_solo_ohm"][:2], v["mayores_partes_solo_actual"][:2])
    print("clio EBA vs actual:", informe["pruebas"].get("cliopatria_eba_vs_provincia_actual"))


if __name__ == "__main__":
    main()

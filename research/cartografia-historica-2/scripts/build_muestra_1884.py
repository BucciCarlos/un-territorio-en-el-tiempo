#!/usr/bin/env python3
"""Fase 5E: arma una MUESTRA (no integrada) de las gobernaciones/territorios nacionales de 1884.

Fuente de geometría: OpenHistoricalMap (CC0 salvo etiqueta license=* por elemento), vía Overpass.
Fuente jurídica para validar: Ley 1532 (16-oct-1884), Registro Nacional 1882/84, p. 857.

Uso:  python3 -I build_muestra_1884.py <directorio_salida>
Solo biblioteca estándar. No toca data/ ni frontend/.
"""
import json
import math
import sys
import urllib.parse
import urllib.request

OVERPASS = "https://overpass-api.openhistoricalmap.org/api/interpreter"
UA = "contarcondatos2-research/1.0 (fase 5E)"
SIMPLIFY_DEG = 0.01  # ~1 km: no se pretende precisión mayor a la de la fuente
MAX_GAP_DEG = 0.05  # huecos de hasta ~5 km entre extremos de vías se cierran y se registran

# relación OHM -> (nombre, artículo de la Ley 1532, texto resumido del límite legal)
TERRITORIOS = {
    2959416: ("La Pampa", "art. 1 inc. 1", "N: paralelos 36° y 35°; E: meridiano 5° de Buenos Aires; O: meridiano 10° hasta el Colorado; S: río Colorado"),
    2959417: ("Neuquén", "art. 1 inc. 2", "N: río Barrancas y Colorado; E: meridiano 10° y río Neuquén; S: Limay y lago Nahuel Huapi; O: cordillera"),
    2959384: ("Río Negro", "art. 1 inc. 3", "N: río Colorado; E: meridiano 5° hasta el río Negro y costa; S: paralelo 42°; O: cordillera, Limay, Neuquén y meridiano 10°"),
    2959522: ("Chubut", "art. 1 inc. 4", "N: paralelo 42°; S: paralelo 46° (el texto de la ley repite '42°' por error evidente); E: Atlántico; O: Chile"),
    2959523: ("Santa Cruz", "art. 1 inc. 5", "N: paralelo 46°; S: paralelo 52° siguiendo la línea divisoria hasta punta Dungeness; E: Atlántico; O: Chile"),
    2960816: ("Tierra del Fuego", "art. 1 inc. 6", "'sus límites naturales, según tratado del 23 de julio de 1881, y además la Isla de los Estados'"),
    2960403: ("Formosa", "art. 1 inc. 8", "E: río Paraguay; N: Pilcomayo; O: línea N-S por Fuerte Belgrano hasta el Bermejo; S: Bermejo/Teuco"),
    2959820: ("Chaco", "art. 1 inc. 9", "E: ríos Paraguay y Paraná; S y O: arroyo del Rey, paralelo 28°15' y línea por San Miguel/Otumpa; N: línea Barrancas-Fuerte Belgrano"),
}

# comprobaciones numéricas contra la ley: (campo bbox, valor esperado, tolerancia, descripción)
# bbox = (lon_min, lat_min, lon_max, lat_max). Meridiano 5° de Buenos Aires ≈ 63°22'O; 10° ≈ 68°22'O.
CHECKS = {
    "La Pampa": [(0, -68.37, 0.1, "O ≈ meridiano 10° de B. Aires"), (2, -63.37, 0.1, "E ≈ meridiano 5° de B. Aires"), (3, -35.0, 0.05, "N = paralelo 35°")],
    "Río Negro": [(1, -42.0, 0.05, "S = paralelo 42°")],
    "Chubut": [(1, -46.0, 0.05, "S = paralelo 46° (art. dice 42°, error)"), (3, -42.0, 0.05, "N = paralelo 42°")],
    "Santa Cruz": [(3, -46.0, 0.05, "N = paralelo 46°"), (1, -52.4, 0.15, "S ≈ punta Dungeness (52°24')")],
    "Formosa": [(3, -22.5, 0.3, "N ≈ Pilcomayo/Bolivia")],
}


def overpass(query):
    req = urllib.request.Request(OVERPASS, data=urllib.parse.urlencode({"data": query}).encode(), headers={"User-Agent": UA})
    return json.load(urllib.request.urlopen(req, timeout=300))


def assemble_rings(ways):
    """Une vías por extremos y devuelve anillos cerrados como listas de (lon, lat)."""
    # una misma vía puede figurar dos veces en la relación (p. ej. el Bermejo en Chaco): se descartan duplicados
    seen, uniq = set(), []
    for w in ways:
        key = tuple(w) if w[0] <= w[-1] else tuple(w[::-1])
        if len(w) >= 2 and key not in seen:
            seen.add(key)
            uniq.append(list(w))
    ways = uniq
    rings = []
    while ways:
        ring = ways.pop()
        progress = True
        while ring[0] != ring[-1] and progress:
            progress = False
            for i, w in enumerate(ways):
                if w[0] == ring[-1]:
                    ring += w[1:]
                elif w[-1] == ring[-1]:
                    ring += w[::-1][1:]
                elif w[-1] == ring[0]:
                    ring = w[:-1] + ring
                elif w[0] == ring[0]:
                    ring = w[::-1][:-1] + ring
                else:
                    continue
                ways.pop(i)
                progress = True
                break
        rings.append(ring)
    return rings


def dp(points, eps):
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy)
    best, idx = 0.0, 0
    for i in range(1, len(points) - 1):
        x, y = points[i]
        d = math.hypot(x - x1, y - y1) if norm == 0 else abs(dy * x - dx * y + x2 * y1 - y2 * x1) / norm
        if d > best:
            best, idx = d, i
    if best <= eps:
        return [points[0], points[-1]]
    return dp(points[: idx + 1], eps)[:-1] + dp(points[idx:], eps)


def area_deg(ring):
    return abs(sum(ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1] for i in range(len(ring) - 1))) / 2


def main(outdir):
    ids = ",".join(str(i) for i in TERRITORIOS)
    data = overpass(f"[out:json][timeout:180];rel(id:{ids});out geom meta;")
    features, report = [], []
    for rel in data["elements"]:
        nombre, art, limite = TERRITORIOS[rel["id"]]
        ways = []
        for m in rel["members"]:
            if m["type"] == "way" and m.get("geometry"):
                ways.append([(p["lon"], p["lat"]) for p in m["geometry"] if p])
        rings = assemble_rings(ways)
        auto_closed = []
        for r in rings:
            gap = math.hypot(r[0][0] - r[-1][0], r[0][1] - r[-1][1])
            if r[0] != r[-1] and gap <= MAX_GAP_DEG:  # defecto topológico menor en OHM: se cierra y se informa
                auto_closed.append(round(gap, 4))
                r.append(r[0])
        open_rings = [r for r in rings if r[0] != r[-1]]
        closed = [r for r in rings if r[0] == r[-1] and len(r) >= 4]
        raw_vertices = sum(len(r) for r in closed)
        simp = [r2 for r2 in (dp(r, SIMPLIFY_DEG) for r in closed) if len(r2) >= 4]
        lons = [p[0] for r in closed for p in r]
        lats = [p[1] for r in closed for p in r]
        bbox = (min(lons), min(lats), max(lons), max(lats))
        geom = {"type": "MultiPolygon", "coordinates": [[[list(map(lambda v: round(v, 4), p)) for p in r]] for r in simp]}
        t = rel["tags"]
        features.append({
            "type": "Feature",
            "properties": {
                "nombre": f"Gobernación/Territorio Nacional de {nombre}",
                "fecha_inicio": t.get("start_date"),
                "fecha_fin": t.get("end_date"),
                "categoria": "jurisdiccion_nominal",
                "control_efectivo": "no representado: partes del territorio estaban bajo control indígena o sin ocupación estatal en 1884",
                "base_legal": f"Ley 1532, 16-oct-1884, {art}",
                "limite_legal": limite,
                "geometria": "OpenHistoricalMap; tramos naturales y frontera con Chile trazados con cartografía moderna (anacronismo posible)",
                "ohm_relation": rel["id"],
                "ohm_version": rel.get("version"),
                "ohm_timestamp": rel.get("timestamp"),
                "licencia": "CC0 (OpenHistoricalMap)",
                "simplificacion_grados": SIMPLIFY_DEG,
            },
            "geometry": geom,
        })
        report.append({"nombre": nombre, "relation": rel["id"], "version": rel.get("version"), "timestamp": rel.get("timestamp"),
                       "anillos_cerrados": len(closed), "anillos_abiertos": len(open_rings), "cierres_automaticos_grados": auto_closed, "vertices_originales": raw_vertices,
                       "vertices_simplificados": sum(len(r) for r in simp), "bbox": [round(v, 3) for v in bbox]})
        for idx, esperado, tol, desc in CHECKS.get(nombre, []):
            ok = abs(bbox[idx] - esperado) <= tol
            report[-1].setdefault("checks", []).append({"regla": desc, "bbox": round(bbox[idx], 3), "esperado": esperado, "tol": tol, "ok": ok})
    features.sort(key=lambda f: f["properties"]["ohm_relation"])
    collection = {"type": "FeatureCollection", "name": "muestra_territorios_1884_NO_INTEGRAR",
                  "features": features}
    with open(f"{outdir}/territorios-1884.geojson", "w", encoding="utf-8") as fh:
        json.dump(collection, fh, ensure_ascii=False, separators=(",", ":"))
    with open(f"{outdir}/territorios-1884.validacion.json", "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)
    for r in report:
        print(r["nombre"], r["relation"], "v", r["version"], "anillos", r["anillos_cerrados"], "abiertos", r["anillos_abiertos"], "cierres", r["cierres_automaticos_grados"],
              "vert", r["vertices_originales"], "->", r["vertices_simplificados"], "bbox", r["bbox"])
        for c in r.get("checks", []):
            print("   ", "OK " if c["ok"] else "FALLA", c["regla"], c["bbox"], "vs", c["esperado"])


if __name__ == "__main__":
    main(sys.argv[1])

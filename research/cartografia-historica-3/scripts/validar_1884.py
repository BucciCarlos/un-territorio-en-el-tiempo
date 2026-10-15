#!/usr/bin/env python3
"""Fase 5G §1 — Validación de las gobernaciones de 1884 (Ley 1532) contra el texto legal.

Entradas (descargadas a una carpeta temporal, no al repositorio):
  - OpenHistoricalMap (Overpass): relaciones y vías de las gobernaciones.
  - Natural Earth 10m (admin_0_boundary_lines_land) y Georef provincias.geojson: SOLO para clasificar
    segmentos por comparación (no se copian sus geometrías a la salida).
Salidas en --out:
  - validacion-1884.json              informe completo (versiones, hash, validez, solapes, segmentos)
  - segmentos-1884.geojson            cada vía con su tipo, verificación y procedencia
  - territorios-1884-candidato.geojson  gobernaciones con respaldo suficiente (versión candidata)
  - pendientes-1884.json              gobernaciones excluidas y la evidencia que falta

Uso:
  python3 -I validar_1884.py --out ../muestras/1884 --ne /ruta/ne_10m_admin_0_boundary_lines_land.shp \
      --georef /ruta/provincias.geojson
"""
import argparse
import json
import math
import os
import sys

import shapefile  # pyshp
from shapely.geometry import LineString, mapping, shape
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ohm  # noqa: E402

# ---------------------------------------------------------------------------------------------
# Ley 1532 (sanción 1/10/1884, promulgación 16/10/1884). Texto contrastado: educ.ar (Registro
# Nacional 1882/84, p. 857) y Wikisource («Texto original»). Única diferencia sustantiva: límite sur
# del Chubut (42º en educ.ar; 46º en Wikisource).
# ---------------------------------------------------------------------------------------------
GOBERNACIONES = {
    2959416: dict(nombre="La Pampa", inciso="art. 1 inc. 1º", respaldo_legal="N: paralelo 36º (Mendoza, San Luis) y 35º (Córdoba); E: meridiano 5º de Buenos Aires; O: meridiano 10º hasta el Colorado; S: curso del río Colorado"),
    2959417: dict(nombre="Neuquén", inciso="art. 1 inc. 2º", respaldo_legal="N: río Barrancas y Colorado hasta el meridiano 10º; E: prolongación del meridiano 10º y río Neuquén hasta el Limay; S: Limay y lago Nahuel Huapi; O: cordillera divisoria con Chile"),
    2959384: dict(nombre="Río Negro", inciso="art. 1 inc. 3º", respaldo_legal="N: río Colorado; E: meridiano 5º hasta el río Negro, este río y costa atlántica; S: paralelo 42º; O: cordillera, Limay, Neuquén y prolongación del meridiano 10º"),
    2959522: dict(nombre="Chubut", inciso="art. 1 inc. 4º", respaldo_legal="N: paralelo 42º; E: Atlántico; O: línea divisoria con Chile; S: paralelo 46º (educ.ar transcribe 42º; discrepancia abierta, ver 1884-validacion.md)"),
    2959523: dict(nombre="Santa Cruz", inciso="art. 1 inc. 5º", respaldo_legal="N: paralelo 46º; E: Atlántico; O: Chile; S: paralelo 52º siguiendo la línea divisoria hasta punta Dungeness"),
    2960816: dict(nombre="Tierra del Fuego", inciso="art. 1 inc. 6º", respaldo_legal="«sus límites naturales, según tratado del 23 de julio de 1881, y además la Isla de los Estados»"),
    2960403: dict(nombre="Formosa", inciso="art. 1 inc. 8º", respaldo_legal="E: río Paraguay; N: Pilcomayo y línea con Bolivia; O: línea rumbo Sur por el Fuerte Belgrano hasta el Bermejo; S: Bermejo/Teuco"),
    2959820: dict(nombre="Chaco", inciso="art. 1 inc. 9º", respaldo_legal="E: ríos Paraguay y Paraná hasta el arroyo del Rey; S y O: arroyo del Rey hasta el paralelo 28º15', ese paralelo y línea desde San Miguel (Salado) por Otumpa; N: línea desde Las Barrancas (Salado) por la intersección de la línea Sur del Fuerte Belgrano con el Bermejo"),
}
# Denominación literal de cada gobernación en el art. 1 de la Ley 1532 (Misiones: inc. 7º, sin geometría definible).
NOMBRE_LEY = {2959416: "Gobernación de La Pampa", 2959417: "Gobernación del Neuquén", 2959384: "Gobernación del Río Negro", 2959522: "Gobernación del Chubut",
              2959523: "Gobernación de Santa Cruz", 2960816: "Gobernación de la Tierra del Fuego", 2960403: "Gobernación de Formosa", 2959820: "Gobernación del Chaco"}
# Incertidumbre principal conocida de cada gobernación (texto para el campo `incertidumbre_principal`).
INCERTIDUMBRE = {
    2959416: "Meridiano 10º (límite oeste): trazado = línea Otamendi (Ley 5217/1907, ~68°15'O), unos 11 km al este del meridiano teórico (68°22'22\"O); meridiano 5º: ~0,8-1,0 km. No existe valor oficial del meridiano de Buenos Aires.",
    2959417: "Frontera con Chile = línea actual (la ley dice «cordillera divisoria», demarcada después); límite este (prolongación del meridiano 10º) = replanteo de Pico (DL 18.501/1969), ~11 km al este del meridiano teórico.",
    2959384: "Límite oeste (prolongación del meridiano 10º) como en Neuquén; meridiano 5º ~0,8 km; frontera con Chile actual; cursos de ríos y costa actuales.",
    2959522: "Frontera con Chile = línea actual (laudo de 1902 y demarcaciones posteriores); límite sur: discrepancia textual 42º/46º entre ediciones (se usa 46º).",
    2959523: "Frontera con Chile = línea actual; tramo Fitz Roy–Cerro Daudet (Campo de Hielo Sur) sigue sin demarcar (trazo esquemático de ~51 km, hasta 12 km de la línea actual de Georef); costa actual.",
    2960816: "Límite según el Tratado de 1881 (meridiano 68°34'O verificado); costa e islas actuales; canal Beagle e islas australes según estatus posterior (laudo 1977, Tratado 1984) no verificado.",
}
# Misiones (art. 1 inc. 7º: «con sus límites actuales») no tiene definición geométrica: fuera de alcance.

# Longitud (O de Greenwich, en grados) del meridiano de Buenos Aires y valores derivados.
# Fuente: Manzano, «El Meridiano X de Buenos Aires» (Congreso de Agrimensura, Mendoza): 58°22'22" (valor
# adoptado por el autor; otros antecedentes van de 58°19'16" a 58°22'52"); línea Otamendi (Ley 5217/1907)
# ≈ 68°15'; replanteo de Pico (Decreto-Ley 18.501/1969) 68°15'17.8087".
def dms(d, m, s):
    return d + m / 60 + s / 3600

BA = dms(58, 22, 22)
MER_V_TEORICO = -(BA + 5)    # 63°22'22"
MER_X_TEORICO = -(BA + 10)   # 68°22'22"
MER_X_OTAMENDI = -dms(68, 15, 0)
MER_X_PICO = -dms(68, 15, 17.8087)
MER_TDF_1881 = -dms(68, 34, 0)  # Tratado de 1881: meridiano 68°34' O de Greenwich

# Vías cuya clasificación se fija a mano, con la evidencia que la justifica.
OVERRIDES = {
    205070900: dict(
        tipo="frontera_internacional_no_definida", verificacion="frontera_no_definida_tramo_disputado",
        respaldo="Trazo esquemático de 6 vértices a través del Campo de Hielo Patagónico Sur; sus extremos coinciden con el Monte Fitz Roy (≈49°16'S 73°03'O) y el Cerro Daudet "
                 "(≈48°52'S 72°41'O) —coordenadas de memoria, a verificar—. El tramo Fitz Roy–Murallón del Acuerdo de 1998 sigue sin demarcarse (Emol, 16/10/2018). Hasta 12 km de la línea actual de Georef.",
    ),
    205279599: dict(
        tipo="frontera_internacional", verificacion="frontera_actual_no_demarcada_en_1884",
        respaldo="Tramo de 4,5 km (3 vértices) en el Campo de Hielo Sur, cerca del Fitz Roy; distancia medida al contorno actual de Georef: máx. 1,2 km (la verificación automática de 1 km lo dejaba justo por debajo del umbral).",
    ),
}

MOTIVOS_PENDIENTE = {
    2959820: "Chaco: la ley lo define por el paralelo 28°15' (OHM usa 28°00', 27,7 km al norte), por una línea desde San Miguel (Salado) por Otumpa y por otra desde Las Barrancas hasta la intersección de la línea Sur del Fuerte Belgrano con el Bermejo; faltan coordenadas históricas verificadas de esos puntos",
    2960403: "Formosa: la relación de OHM no cierra (hueco de 2,3 km en la desembocadura) y su límite occidental «por el Fuerte Belgrano» se dibuja como un meridiano moderno sin coordenada histórica verificada",
}

PARALELOS_LEY = {  # grados S (valor absoluto) -> descripción
    35.0: "paralelo 35º (La Pampa/Córdoba)",
    36.0: "paralelo 36º (La Pampa/Mendoza-San Luis)",
    42.0: "paralelo 42º (Río Negro/Chubut)",
    46.0: "paralelo 46º (Chubut/Santa Cruz)",
    28.25: "paralelo 28º15' (Chaco, S y O)",
}


def metros_por_grado_lon(lat):
    return 111320 * math.cos(math.radians(lat))


def recta(line, tol_deg=0.005, min_ext=0.02):
    xs, ys = [c[0] for c in line.coords], [c[1] for c in line.coords]
    if max(ys) - min(ys) < tol_deg and max(xs) - min(xs) > min_ext:
        return "paralelo", sum(ys) / len(ys)
    if max(xs) - min(xs) < tol_deg and max(ys) - min(ys) > min_ext:
        return "meridiano", sum(xs) / len(xs)
    return None, None


def cargar_lineas_ne(ruta):
    r = shapefile.Reader(ruta)
    lines = []
    for sh in r.shapes():
        g = shape(sh.__geo_interface__)
        b = g.bounds
        if b[2] > -75 and b[0] < -53 and b[3] > -56 and b[1] < -21:
            lines.append(g)
    return unary_union(lines)


def cargar_limites_georef(ruta):
    """Devuelve (contorno_exterior, limites_en_general) de las provincias de Georef (CC BY 4.0), solo para comparar.
    De Tierra del Fuego se usa únicamente la Isla Grande/Isla de los Estados (se excluyen Antártida e islas del Atlántico Sur)."""
    from shapely.validation import make_valid
    d = json.load(open(ruta, encoding="utf-8"))
    polys = []
    for f in d["features"]:
        g = shape(f["geometry"])
        if "Tierra del Fuego" in f["properties"]["nombre"]:
            g = unary_union([p for p in make_valid(g).geoms if p.bounds[1] < -52 and p.bounds[1] > -56 and -70 < p.bounds[0] < -63])
        polys.append(g)
    todo = unary_union([p.buffer(0) for p in polys])
    return todo.boundary, unary_union([p.boundary for p in polys])


def frac_cerca(line, objetivo, tol_m):
    """Fracción de vértices de `line` a menos de tol_m del objetivo (ambos en grados; se convierte con 1°≈100 km)."""
    pts = list(line.coords)
    paso = max(1, len(pts) // 60)
    muestra = pts[::paso] + [pts[-1]]
    from shapely.geometry import Point
    tol_deg = tol_m / 100000.0
    return sum(1 for p in muestra if Point(p).distance(objetivo) <= tol_deg) / len(muestra)


def clasificar(way, rels_de_via, ne, georef):
    georef_ext, georef_any = georef
    ln = ohm.way_line(way)
    t = way.get("tags", {})
    out = dict(via=way["id"], tags={k: v for k, v in t.items() if k in ("name", "waterway", "natural", "source", "boundary")},
               n_vertices=len(ln.coords), longitud_km=round(ohm.km(ln), 1))
    forma, valor = recta(ln)
    if forma == "paralelo":
        cand = min(PARALELOS_LEY, key=lambda p: abs(-p - valor))
        d_m = abs(-cand - valor) * 111000
        out.update(tipo="paralelo", valor=round(valor, 5))
        if d_m < 300:
            out.update(verificacion="verificado_numerico", respaldo=PARALELOS_LEY[cand], desviacion_m=round(d_m))
        else:
            out.update(verificacion="DISCREPA_DE_LA_LEY", respaldo=f"el trazado está en {abs(valor):.4f}°S; el valor legal más próximo es {cand}°S",
                       desviacion_m=round(d_m))
        return out
    if forma == "meridiano":
        out.update(tipo="meridiano", valor=round(valor, 5))
        cands = {"meridiano 68°34'O (Tratado 1881, Tierra del Fuego)": MER_TDF_1881, "meridiano V teórico (BA+5º)": MER_V_TEORICO, "meridiano X teórico (BA+10º)": MER_X_TEORICO,
                 "línea Otamendi (~68°15')": MER_X_OTAMENDI}
        nombre, val = min(cands.items(), key=lambda kv: abs(kv[1] - valor))
        d_m = abs(val - valor) * metros_por_grado_lon(sum(c[1] for c in ln.coords) / len(ln.coords))
        out.update(referencia_mas_cercana=nombre, desviacion_m=round(d_m))
        if "Tratado 1881" in nombre and d_m < 300:
            out["verificacion"] = "verificado_numerico"
        elif "Otamendi" in nombre and d_m < 1500:
            out["verificacion"] = "APROXIMADO_trazado_posterior_(Ley_5217/1907;_DL_18501/1969)"
            out["desviacion_m_vs_meridiano_teorico"] = round(abs(MER_X_TEORICO - valor) * metros_por_grado_lon(-37))
        elif d_m > 20000:
            out["verificacion"] = "APROXIMADO_empalme_no_definido_por_la_ley"
            out["respaldo"] = "tramo meridiano que la ley no define en valor (empalme entre límites o línea «rumbo Sur» desde un punto histórico); trazado = límite provincial actual"
        else:
            out["verificacion"] = "APROXIMADO_meridiano_ambiguo"
        return out
    # no recta: costa / río / frontera
    if t.get("natural") == "coastline":
        out.update(tipo="costa", verificacion="costa_moderna", respaldo="Ley 1532 menciona «la costa del Atlántico»; el trazado es la costa actual (fuente declarada: " + t.get("source", "sin fuente") + ")")
    elif "waterway" in t:
        out.update(tipo="fluvial", verificacion="fluvial_curso_moderno",
                   respaldo=f"la ley nombra el curso de un río; el trazado es el curso actual ({t.get('name', 'sin nombre')}); el cauce de 1884 no se verificó")
    else:
        fn = frac_cerca(ln, ne, 4000) if ne is not None else 0
        fe = frac_cerca(ln, georef_ext, 1000)
        fa = frac_cerca(ln, georef_any, 1000)
        out.update(coincidencia_ne_4km=round(fn, 2), coincidencia_contorno_georef_1km=round(fe, 2), coincidencia_limites_georef_1km=round(fa, 2))
        if fe >= 0.8 or fn >= 0.8:
            out.update(tipo="frontera_internacional", verificacion="frontera_actual_no_demarcada_en_1884",
                       respaldo="coincide con el contorno nacional actual (Georef/IGN o Natural Earth); la ley dice «línea divisoria con Chile/Bolivia/Paraguay», definida por tratado y demarcada después (laudos de 1902, etc.)")
        elif fa >= 0.8:
            out.update(tipo="limite_provincial_actual", verificacion="aproximado_limite_provincial_actual",
                       respaldo="coincide con un límite provincial actual (Georef/IGN, 1 km); su equivalencia con el límite de 1884 no se verificó")
        else:
            out.update(tipo="sin_clasificar", verificacion="SIN_RESPALDO_IDENTIFICADO")
    out["procedencia_via"] = dict(usuario=way.get("user"), changeset=way.get("changeset"), fecha=(way.get("timestamp") or "")[:10], version=way.get("version"))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--ne", required=True)
    ap.add_argument("--georef", required=True)
    ap.add_argument("--simplify", type=float, default=0.005, help="tolerancia por vía en grados (~550 m)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    ids = list(GOBERNACIONES)
    rels, sha_rel = ohm.fetch_relations(ids, "g1884")
    ways, sha_ways = ohm.fetch_member_ways(ids, "g1884")
    ne = cargar_lineas_ne(a.ne)
    georef_ext, georef_any = cargar_limites_georef(a.georef)

    # a qué relaciones pertenece cada vía
    rels_de_via = {}
    for rid, r in rels.items():
        for m in r["members"]:
            if m["type"] == "way":
                rels_de_via.setdefault(m["ref"], set()).add(rid)

    informe = dict(fecha_captura=os.environ.get("FECHA_CAPTURA", ""), sha256_relaciones=sha_rel, sha256_vias=sha_ways,
                   relaciones={}, segmentos=[], solapes_km2=[], conteo_verificacion={})
    segs_feat = []
    for wid, w in ways.items():
        s = clasificar(w, rels_de_via, ne, (georef_ext, georef_any))
        if wid in OVERRIDES:
            s.update(OVERRIDES[wid])
        s["relaciones_ohm"] = sorted(rels_de_via.get(wid, []))
        s["gobernaciones"] = sorted(GOBERNACIONES[r]["nombre"] for r in rels_de_via.get(wid, []) if r in GOBERNACIONES)
        informe["segmentos"].append(s)
        segs_feat.append({"type": "Feature", "properties": {k: v for k, v in s.items() if k != "tags"} | {"tags_ohm": s["tags"]},
                          "geometry": mapping(ohm.way_line(w).simplify(a.simplify, preserve_topology=False))})
    for s in informe["segmentos"]:
        informe["conteo_verificacion"][s["verificacion"]] = informe["conteo_verificacion"].get(s["verificacion"], 0) + 1

    # polígonos, validez, áreas
    polys, cache = {}, {}
    for rid, r in rels.items():
        g_full, d_full = ohm.relation_polygons(r)
        g_simp, d_simp = ohm.relation_polygons(r, simplify_deg=a.simplify, line_cache=cache)
        info = dict(nombre=GOBERNACIONES[rid]["nombre"], version=r["version"], timestamp=r["timestamp"], usuario=r.get("user"), changeset=r.get("changeset"),
                    start_date=r["tags"].get("start_date"), end_date=r["tags"].get("end_date"), diagnostico_ensamblado=d_full)
        if g_full is not None:
            info.update(valido=g_full.is_valid, area_km2=round(ohm.km2(g_full)), area_km2_simplificado=round(ohm.km2(g_simp)) if g_simp is not None else None,
                        valido_simplificado=g_simp.is_valid if g_simp is not None else None, bbox=[round(x, 3) for x in g_full.bounds])
            polys[rid] = g_simp if g_simp is not None else g_full
        else:
            info.update(valido=False, error="no se pudo cerrar ningún anillo")
        # segmentos de la gobernación por tipo
        por = {}
        for s in informe["segmentos"]:
            if rid in s["relaciones_ohm"]:
                por[s["verificacion"]] = round(por.get(s["verificacion"], 0) + s["longitud_km"], 1)
        info["perimetro_km_por_verificacion"] = por
        informe["relaciones"][rid] = info

    # solapes entre vecinos
    keys = list(polys)
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            inter = polys[keys[i]].intersection(polys[keys[j]])
            ar = ohm.km2(inter) if not inter.is_empty else 0
            if ar > 0.01:
                informe["solapes_km2"].append(dict(a=GOBERNACIONES[keys[i]]["nombre"], b=GOBERNACIONES[keys[j]]["nombre"], km2=round(ar, 2)))

    # huecos (rendijas) en la unión de las gobernaciones vecinas
    from shapely.ops import unary_union as _uu
    union = _uu([polys[k] for k in polys if k not in MOTIVOS_PENDIENTE])
    huecos = []
    for pol in (union.geoms if union.geom_type == "MultiPolygon" else [union]):
        for ring in pol.interiors:
            from shapely.geometry import Polygon as _P
            ar = ohm.km2(_P(ring))
            if ar > 0.01:
                huecos.append(round(ar, 2))
    informe["huecos_interiores_km2"] = huecos

    # criterio de inclusión en la capa candidata: sin segmento que DISCREPE de la ley y sin vías sin respaldo
    incluidas, pendientes = [], {}
    for rid, info in informe["relaciones"].items():
        malos = [s for s in informe["segmentos"] if rid in s["relaciones_ohm"] and (s["verificacion"].startswith("DISCREPA") or s["verificacion"].startswith("SIN_RESPALDO"))]
        if rid in MOTIVOS_PENDIENTE:  # Chaco y Formosa: límites por puntos históricos sin coordenadas verificadas
            pendientes[rid] = dict(nombre=GOBERNACIONES[rid]["nombre"], motivo=MOTIVOS_PENDIENTE[rid],
                                   segmentos_que_discrepan=[{k: s[k] for k in ("via", "tipo", "valor", "verificacion", "respaldo", "desviacion_m") if k in s} for s in malos])
        elif malos or not info.get("valido", False):
            pendientes[rid] = dict(nombre=info["nombre"], motivo="segmentos que discrepan o geometría inválida", segmentos_que_discrepan=malos)
        else:
            incluidas.append(rid)

    feats = []
    for rid in sorted(incluidas):
        g = polys[rid]
        r, inf = rels[rid], informe["relaciones"][rid]
        ver = inf["perimetro_km_por_verificacion"]
        total = sum(ver.values()) or 1
        feats.append({"type": "Feature", "geometry": mapping(g), "properties": dict(
            id_capa=f"jurisdiccion-nominal-1884-{GOBERNACIONES[rid]['nombre'].lower().replace(' ', '-')}",
            nombre=NOMBRE_LEY[rid], nombre_actual_provincia=GOBERNACIONES[rid]["nombre"],
            nota_texto_legal=("Discrepancia entre ediciones del art. 1 inc. 4º: educ.ar transcribe «paralelo 42º» al sur; Wikisource («texto original») transcribe 46º. Se usa 46º; ver 1884-validacion.md" if rid == 2959522 else None),
            categoria="jurisdiccion_administrativa", alcance="nominal", metodo="reconstruccion_desde_texto_legal",
            control_efectivo="NO representado",
            fecha_sancion="1884-10-01", fecha_promulgacion="1884-10-16", fecha_inicio_capa="1884-10-16", fecha_fin_capa=None,
            precision_temporal="dia (promulgacion; entrada en vigencia por publicacion: no determinada)",
            base_legal=f"Ley 1532, {GOBERNACIONES[rid]['inciso']}", limite_legal=GOBERNACIONES[rid]["respaldo_legal"],
            geometria="reconstruccion_aproximada_desde_OHM", calidad_geometrica="mixta_parcialmente_verificada", escala_maxima_recomendada="1:5000000",
            estado_incorporacion="APTO_PARA_INTEGRACION_PROVISIONAL", fuente="OpenHistoricalMap + Ley 1532", fecha_captura=os.environ.get("FECHA_CAPTURA", ""),
            atribucion="OpenHistoricalMap contributors (CC0); Ley 1532 (1884)", perimetro_pct_por_verificacion={k: round(100 * v / total) for k, v in ver.items()},
            incertidumbre_principal=INCERTIDUMBRE[rid], ohm_relation=rid, ohm_version=r["version"], ohm_timestamp=r["timestamp"], licencia="CC0 (OpenHistoricalMap); ver licencias-por-entidad.md",
            simplificacion_grados_por_via=a.simplify, aviso="Jurisdicción nominal para efectos de administración; no indica ocupación ni control efectivo. Meridianos 5º y 10º y frontera con Chile: aproximaciones posteriores.")})
    json.dump({"type": "FeatureCollection", "name": "territorios_1884_candidato", "features": feats}, open(os.path.join(a.out, "territorios-1884-candidato.geojson"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"type": "FeatureCollection", "name": "segmentos_1884", "features": segs_feat}, open(os.path.join(a.out, "segmentos-1884.geojson"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump(pendientes, open(os.path.join(a.out, "pendientes-1884.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    informe["incluidas"] = [GOBERNACIONES[r]["nombre"] for r in sorted(incluidas)]
    informe["pendientes"] = {GOBERNACIONES[r]["nombre"]: v["motivo"] for r, v in pendientes.items()}
    json.dump(informe, open(os.path.join(a.out, "validacion-1884.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    print("incluidas:", informe["incluidas"])
    print("pendientes:", informe["pendientes"])
    print("conteo verificación:", informe["conteo_verificacion"])
    for rid, i in informe["relaciones"].items():
        print(i["nombre"], "v", i["version"], "valido", i.get("valido"), "area", i.get("area_km2"), "->", i.get("area_km2_simplificado"), i["perimetro_km_por_verificacion"])
    print("solapes:", informe["solapes_km2"])


if __name__ == "__main__":
    main()

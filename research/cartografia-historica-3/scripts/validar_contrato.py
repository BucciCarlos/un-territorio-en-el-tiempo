#!/usr/bin/env python3
"""Fase 5G §4 — Valida que un GeoJSON cumpla el contrato de capas (contrato-capas.md).

Uso: python3 -I validar_contrato.py capa1.geojson [capa2.geojson ...]   (solo biblioteca estándar)
Sale con código 1 si alguna capa incumple una regla dura.
"""
import json
import sys

CATEGORIAS = {"jurisdiccion_administrativa", "control_efectivo", "territorio_reclamado_o_disputado", "presencia_o_influencia_aproximada",
              "reconstruccion_historica", "referencia_contemporanea"}
METODOS = {"reconstruccion_desde_texto_legal", "digitalizacion_de_mapa_de_epoca", "dato_de_terceros_validado", "dato_contemporaneo", "sintesis_bibliografica"}
CALIDAD = {"verificada_contra_texto", "mixta_parcialmente_verificada", "aproximada_cartografia_actual", "esquematica", "generalizada_oficial", "no_verificada"}
ESTADOS = {"APTO_PARA_INTEGRACION_PROVISIONAL", "CANDIDATO_PENDIENTE_DE_VALIDACION", "BLOQUEADO_POR_DERECHOS", "RECHAZADO_POR_DEFECTOS"}
COMUNES = ["id_capa" , "categoria", "metodo", "fuente", "licencia", "atribucion", "calidad_geometrica", "escala_maxima_recomendada", "estado_incorporacion", "aviso", "fecha_captura"]
HISTORICAS = ["fecha_inicio_capa", "precision_temporal", "incertidumbre_principal"]


def revisar(ruta):
    errores, avisos = [], []
    d = json.load(open(ruta, encoding="utf-8"))
    if d.get("type") != "FeatureCollection":
        return ["no es FeatureCollection"], []
    for i, f in enumerate(d["features"]):
        p, g = f["properties"], f["geometry"]
        n = f"{ruta.split('/')[-1]}#{i} ({p.get('nombre') or p.get('provincia')})"
        for k in COMUNES:
            if not p.get(k):
                errores.append(f"{n}: falta `{k}`")
        if p.get("categoria") not in CATEGORIAS:
            errores.append(f"{n}: categoria inválida {p.get('categoria')!r}")
        if p.get("metodo") not in METODOS:
            errores.append(f"{n}: metodo inválido {p.get('metodo')!r}")
        if p.get("calidad_geometrica") not in CALIDAD:
            errores.append(f"{n}: calidad_geometrica inválida")
        if p.get("estado_incorporacion") not in ESTADOS:
            errores.append(f"{n}: estado_incorporacion inválido")
        cat = p.get("categoria")
        if cat != "referencia_contemporanea":
            for k in HISTORICAS:
                if not p.get(k):
                    errores.append(f"{n}: capa histórica sin `{k}`")
            if "fecha_fin_capa" not in p:
                errores.append(f"{n}: falta `fecha_fin_capa` (puede ser null, pero debe declararse)")
        else:
            if p.get("fecha_inicio_capa"):
                errores.append(f"{n}: una referencia contemporánea no puede llevar fecha histórica")
        if cat == "jurisdiccion_administrativa":
            if not p.get("base_legal"):
                errores.append(f"{n}: jurisdicción sin `base_legal`")
            if p.get("alcance") != "nominal" and not p.get("evidencia_efectiva"):
                errores.append(f"{n}: alcance distinto de 'nominal' sin `evidencia_efectiva`")
            if not p.get("control_efectivo"):
                errores.append(f"{n}: falta aclarar `control_efectivo` (NO representado)")
        if cat == "control_efectivo" and not p.get("evidencia"):
            errores.append(f"{n}: control efectivo sin `evidencia`")
        if cat == "territorio_reclamado_o_disputado" and not (p.get("reclamante") or p.get("reclamantes")):
            errores.append(f"{n}: reclamo sin `reclamantes`")
        if cat == "presencia_o_influencia_aproximada" and g["type"] in ("Polygon", "MultiPolygon"):
            errores.append(f"{n}: la presencia indígena no puede ser un polígono cerrado")
        if cat == "referencia_contemporanea" and p.get("fecha_fin_capa"):
            errores.append(f"{n}: referencia contemporánea con fecha de fin")
        if g["type"] in ("Polygon", "MultiPolygon") and not p.get("aviso"):
            avisos.append(f"{n}: sin aviso")
    return errores, avisos


def main():
    mal = 0
    for ruta in sys.argv[1:]:
        e, a = revisar(ruta)
        print(f"{ruta}: {'OK' if not e else str(len(e)) + ' errores'}; {len(a)} avisos")
        for x in e[:20]:
            print("  ERROR", x)
        mal += bool(e)
    sys.exit(1 if mal else 0)


if __name__ == "__main__":
    main()

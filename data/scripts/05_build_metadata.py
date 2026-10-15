#!/usr/bin/env python3
"""Genera los metadatos del paquete a partir de las capas y de los informes de validación.

Salidas (todas en data/):
  periods.json          cortes censales con la forma de HistoricalPeriod (contrato de Fase 3A), listos para fusionar por id
  layers.json           una capa por corte con la forma de HistoricalLayer (contrato de Fase 3A)
  sources.json          SourceReference[] (contrato de Fase 3A)
  viewer-metadata.json  lo que el visor necesita mostrar: tipo de división, fuente, licencia, limitaciones, advertencias
  provenance.json       procedencia técnica: archivo original, hashes, parámetros y herramientas
No contiene texto histórico narrativo: solo describe los datos.
"""
import datetime
import json
import os
import platform
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
import pyproj
import shapefile
import shapely

from geometry_quality import POLICY, AREA_METHOD
from common import CUTS, DERIVED, LAYERS, ROOT, SOURCE, read_json, sha256_file, write_json

TODAY = "2026-10-14"
SOURCE_ID = "conicet-deptos-censales"
LICENSE = {
    "name": "CC BY 2.5 AR",
    "status": "verified",
    "url": "https://creativecommons.org/licenses/by/2.5/ar/",
    "attribution": "Rodríguez, G. M. (2022; v. 2026v2). Base cartográfica de departamentos para los censos nacionales de la República Argentina. CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 AR. Indicar los cambios realizados.",
    "conditions": ["Atribución obligatoria", "Indicar los cambios realizados (simplificación adaptativa, snap, redondeo, reparaciones y reasignación de identificadores)", "Trasladar el aviso de no oficialidad del autor", "Declaración del productor verificada; cadena de derechos de insumos previos parcialmente documentada. No constituye autorización de publicación del proyecto"],
}

WARNINGS = {
    "RECONSTRUCCION_RETROSPECTIVA": ("Reconstrucción retrospectiva", "Estas divisiones fueron reconstruidas por el autor «de adelante hacia atrás» a partir de la cartografía actual, con apoyo de mapas históricos y otras fuentes. No son mapas de la época."),
    "ESTADISTICA_NO_JURISDICCION": ("División estadística, no jurisdicción", "Son divisiones usadas para tabular censos. No equivalen a las jurisdicciones políticas formales de cada fecha."),
    "NO_CONTROL_EFECTIVO": ("No indica control efectivo", "La existencia de una unidad no indica que el Estado controlara efectivamente ese espacio."),
    "NO_TERRITORIO_INDIGENA": ("No representa territorios indígenas", "No muestra territorios ni presencia de pueblos indígenas. Que un espacio figure dentro de una unidad censal no implica ausencia de ocupación indígena."),
    "NO_FRONTERA_DE_EPOCA": ("El contorno es el actual", "El contorno exterior es el de hoy: no es una frontera internacional ni interna de la época."),
    "NO_PROVINCIAS_HISTORICAS": ("Provincias actuales", "El código y el nombre de provincia (prov_cod, prov_nombre_actual) corresponden a las provincias ACTUALES. No indican la organización provincial o territorial vigente en ese año (por ejemplo, territorios nacionales)."),
    "NO_EVIDENCIA_INCORPORACION": ("No prueba incorporación territorial", "La presencia de una unidad en un corte no prueba por sí sola la incorporación del territorio al Estado."),
    "COMPARACION_SUPERFICIE_NO_VALIDADA": ("No comparar superficies entre cortes", "El contorno es constante por construcción y el método conserva bordes entre censos; además cambian los criterios de las unidades. No se validó ninguna comparación de superficie entre cortes."),
    "SIMPLIFICACION_WEB": ("Geometría simplificada", "Generalización adaptativa para la web: componentes de hasta 25 km² sin simplificación; otros con intervalo máximo de 200 m, reducido según controles por entidad. Grid de seis decimales; no expresa exactitud histórica. Persisten solapamientos y diferencias de costa: no usar para medir ni como partición topológica exacta."),
    "ID_NO_ESTABLE_ENTRE_CORTES": ("Identificadores", "El código LINK_ no es un identificador estable entre cortes: dos departamentos pueden tener el mismo código en dos censos sin ser la misma entidad. Las correspondencias entre cortes son geométricas y documentadas aparte."),
    "UNIDADES_NOMINALES_1869": ("Unidades de tabulación muy extensas", "En 1869 varias unidades son grandes polígonos únicos («Patagonia resto», «Chaco Austral», «Chaco Boreal», «La Pampa», «Misiones», «Colonia Chubut»). Son unidades de tabulación del censo, no territorios controlados."),
    "INSULAR_Y_ANTARTICO": ("Islas y sector antártico", "El autor incluye las Islas Malvinas desde 1869 («reclamadas por la Argentina») y, desde 1947, las demás islas del Atlántico Sur y el Sector Antártico. No indica administración efectiva en esas fechas. El autor advierte que los datos censales sobre esos espacios son «muy difusos» y simplificó sus polígonos."),
    "POLIGONO_APROXIMADO_AUTOR": ("Polígonos aproximados por el autor", "Algunas unidades fueron delimitadas de forma aproximada o artificial por el autor, sin que exista una cartografía de referencia."),
    "NOMBRE_INCIERTO_AUTOR": ("Nombre incierto", "El nombre de una unidad conserva el signo de interrogación del original («San Bernardo?»)."),
    "UNIDAD_EXCLUIDA": ("Unidad sin geometría utilizable", "Una unidad del original tiene geometría degenerada (casi colineal) y fue excluida de la capa; no se inventó ninguna geometría."),
    "CORRECCIONES_V2026": ("Versión 2026v2", "Esta versión del autor corrige y completa el corte (ver notas de la versión). No es idéntica a la distribuida por espejos anteriores."),
    "CAPITAL_FEDERAL_SUBDIVISION": ("Subdivisiones de la Capital", "La Capital Federal aparece dividida en secciones, circunscripciones, distritos escolares o comunas según el censo; estos criterios no son equivalentes entre sí."),
}
WARNINGS["PROCEDENCIA_PREVIA_PARCIAL"] = ("Procedencia previa parcialmente documentada", "El depósito declara CC BY 2.5 AR. No se ha acreditado la cadena completa de derechos de todos los insumos previos del autor. La publicación del proyecto queda condicionada a una decisión editorial documentada y a revisión humana.")
COMMON = ["PROCEDENCIA_PREVIA_PARCIAL","RECONSTRUCCION_RETROSPECTIVA", "ESTADISTICA_NO_JURISDICCION", "NO_CONTROL_EFECTIVO", "NO_TERRITORIO_INDIGENA", "NO_FRONTERA_DE_EPOCA",
          "NO_PROVINCIAS_HISTORICAS", "NO_EVIDENCIA_INCORPORACION", "COMPARACION_SUPERFICIE_NO_VALIDADA", "SIMPLIFICACION_WEB", "ID_NO_ESTABLE_ENTRE_CORTES", "CAPITAL_FEDERAL_SUBDIVISION"]

CAPITAL_TIPO = {1869: "secciones", 1895: "secciones", 1914: "circunscripciones", 1947: "secciones", 1960: "distritos escolares", 1970: "distritos escolares", 1980: "distritos escolares", 1991: "distritos escolares", 2001: "distritos escolares", 2010: "comunas"}


def version(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()
    except Exception:
        return None


def cut_warnings(year, rep, feats):
    w = list(COMMON)
    if year == 1869:
        w.append("UNIDADES_NOMINALES_1869")
    if any(f["properties"]["marco"] == "insular_o_antartico" for f in feats):
        w.append("INSULAR_Y_ANTARTICO")
    if any("poligono_aproximado_segun_autor" in f["properties"]["flags"] for f in feats):
        w.append("POLIGONO_APROXIMADO_AUTOR")
    if any("nombre_incierto_segun_autor" in f["properties"]["flags"] for f in feats):
        w.append("NOMBRE_INCIERTO_AUTOR")
    if rep["entidades_excluidas"]:
        w.append("UNIDAD_EXCLUIDA")
    if year in (1947, 1960):
        w.append("CORRECCIONES_V2026")
    return w


def main():
    manifest = read_json(os.path.join(ROOT, "original", "MANIFEST.json"))
    sha_by_file = {e["file"]: e["sha256"] for e in manifest["extracted"]}
    periods, layers, vmeta, prov_cuts = [], [], [], []
    for year in CUTS:
        rep = read_json(os.path.join(DERIVED, "validation", f"layer_{year}.json"))
        lp = os.path.join(LAYERS, f"{year}.geojson")
        feats = read_json(lp)["features"]
        warns = cut_warnings(year, rep, feats)
        layer_id = f"division-censal-{year}"
        period_id = f"corte-{year}"
        shp_name = CUTS[year] + ".shp"
        tipos_cf = CAPITAL_TIPO[year]
        n_inc = len(rep["incidencias"])
        uncertainty = {
            "level": "high",
            "kinds": ["retrospective_reconstruction", "nominal_not_effective", "approximate_boundary"],
            "note": "División censal reconstruida retrospectivamente sobre el mapa actual (método «de adelante hacia atrás»). No es jurisdicción formal de la época ni control efectivo; algunas unidades son aproximadas según el autor.",
        }
        validation = {"status": "in_review", "reviewedBy": "Fase 5B: corrección técnica automatizada (data/scripts); falta revisión histórica humana y autorización editorial de publicación"}
        periods.append({
            "id": period_id,
            "title": f"Corte censal {year}",
            "kind": "snapshot",
            "shortLabel": str(year),
            "start": {"year": year, "precision": "year", "label": str(year)},
            "end": {"year": year, "precision": "year", "label": str(year)},
            "summary": None,
            "summaryStatus": "pending",
            "coverageNote": f"Hay una capa de {rep['entidades_capa']} divisiones censales reconstruidas retrospectivamente (CEUR-CONICET, CC BY 2.5 AR) para este corte. Se muestra rotulada como división estadística, no como jurisdicción ni control efectivo. Falta la revisión histórica humana.",
            "layerIds": [layer_id],
            "categories": ["census_division_reconstruction"],
            "sourceIds": [SOURCE_ID],
            "license": LICENSE,
            "uncertainty": uncertainty,
            "validation": validation,
        })
        layers.append({
            "id": layer_id,
            "title": f"Divisiones censales {year} (reconstrucción retrospectiva)",
            "role": "historical",
            "description": f"Divisiones de segundo orden (departamentos y equivalentes) usadas para tabular el censo de {year}, reconstruidas retrospectivamente por el autor sobre la cartografía actual.",
            "represents": "Cómo el sistema estadístico dividía y contaba el territorio en el censo de esa fecha, según una reconstrucción posterior.",
            "doesNotRepresent": "No es control efectivo del Estado, ni territorios indígenas, ni fronteras de época, ni provincias históricas exactas, ni evidencia de incorporación territorial por sí sola. Los códigos de provincia son los actuales.",
            "derivation": "retrospective_reconstruction",
            "dataStatus": "pending_validation",
            "geometry": {"href": f"geo/censos/{year}.geojson", "kind": "polygon", "dataDate": "versión 2026v2 (mayo de 2026) de la base; corte censal " + str(year)},
            "defaultVisible": True,
            "periodIds": [period_id],
            "category": "census_division_reconstruction",
            "sourceIds": [SOURCE_ID],
            "license": LICENSE,
            "uncertainty": uncertainty,
            "validation": validation,
        })
        vmeta.append({
            "year": year,
            "periodId": period_id,
            "layerId": layer_id,
            "file": f"layers/{year}.geojson",
            "entities": rep["entidades_capa"],
            "bytes": rep["bytes_capa"],
            "tipoDivision": f"Departamentos y equivalentes censales (partidos, secciones, circunscripciones, distritos escolares o comunas según el corte). En Capital Federal: {tipos_cf}.",
            "tituloVisible": f"Divisiones censales de {year}, reconstruidas retrospectivamente",
            "etiquetaCorta": "División estadística reconstruida · no es control ni jurisdicción",
            "unidad": {"campoNombre": "nombre", "campoId": "id", "campoProvinciaActual": "prov_nombre_actual", "campoTipoCapital": "tipo_unidad"},
            "fuente": {"id": SOURCE_ID, "titulo": "Base cartográfica de departamentos para los censos nacionales de la República Argentina (v. 2026v2)", "autor": "Gonzalo M. Rodríguez (CEUR-CONICET)", "url": SOURCE["record_url"], "archivoOriginal": shp_name},
            "licencia": {"nombre": LICENSE["name"], "url": LICENSE["url"], "atribucion": LICENSE["attribution"]},
            "advertencias": warns,
            "limitacionesTecnicas": {
                "excluidas": [i for i in rep["incidencias"] if i["tipo"] == "unidad_excluida_geometria_degenerada"],
                "reparadas": [i["id"] for i in rep["incidencias"] if i["tipo"] == "geometria_reparada_con_make_valid"],
                "unidadesConDifAreaMayor5pct": len(rep["unidades_con_dif_area_mayor_5pct"]),
                "componentesMenoresPerdidos": rep["componentes_perdidos_menores"],
            },
        })
        prov_cuts.append({
            "year": year,
            "archivo_original": shp_name,
            "sha256_shp": sha_by_file.get(shp_name),
            "sha256_dbf": sha_by_file.get(CUTS[year] + ".dbf"),
            "entidades_original": rep["entidades_original"],
            "entidades_capa": rep["entidades_capa"],
            "parametros": rep["parametros"],
            "sha256_capa": sha256_file(lp),
        })
    write_json(os.path.join(ROOT, "periods.json"), periods)
    write_json(os.path.join(ROOT, "layers.json"), layers)
    write_json(os.path.join(ROOT, "sources.json"), [{
        "id": SOURCE_ID,
        "kind": "cartographic",
        "title": "Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010 (versión 2026 v2)",
        "author": "Rodríguez, Gonzalo Martín (CEUR-CONICET); colaboración de Pablo Ernesto De Grande",
        "url": SOURCE["record_url"],
        "accessedOn": TODAY,
        "evidence": "academic",
        "license": LICENSE,
        "note": "Reconstrucción retrospectiva «de adelante hacia atrás» sobre la cartografía de 2010: no es cartografía oficial ni de época (advertencia del autor). Las divisiones son estadísticas; no representan jurisdicción formal ni control efectivo. Se usan solo los archivos propios del autor de los diez cortes; no se usan los archivos separados IPUMS ni la capa INDEC 2022 del paquete. Esto no prueba ausencia de insumos previos de esos organismos en la reconstrucción del autor. No se encontró licencia autónoma por SHP ni cadena completa de derechos; decisión editorial de publicación pendiente.",
    }])
    write_json(os.path.join(ROOT, "viewer-metadata.json"), {
        "schemaVersion": 1,
        "generatedOn": TODAY,
        "aviso": "Metadatos para mostrar. Ningún texto de este archivo es un relato histórico.",
        "advertencias": {k: {"titulo": v[0], "texto": v[1]} for k, v in WARNINGS.items()},
        "cortes": vmeta,
    })
    write_json(os.path.join(ROOT, "provenance.json"), {
        "schemaVersion": 1,
        "generatedOn": TODAY,
        "fuente": {"registro": SOURCE["record_url"], "handle": SOURCE["handle"], "zip": manifest["zip"], "licencia": LICENSE},
        "archivos_no_usados_a_proposito": manifest["not_extracted_on_purpose"],
        "cortes": prov_cuts,
        "packageVersion":"5B.1",
        "estado_publicacion":"condicionada; no autorizada en esta fase",
        "derechos":{
            "declaracion_productor":"CC BY 2.5 AR verificada en la ficha CONICET; no licencia autónoma por archivo",
            "cadena_previa":"parcialmente documentada; permisos por borde/insumo no acreditados en su totalidad",
            "decision_editorial":"pendiente", "revision_historica_humana":"pendiente",
            "evidencia":"research/auditoria-censal/licencias.md y evidencia/licencias-por-componente.json (lectura, sin modificación)"
        },
        "qualityPolicy":POLICY,
        "areaMethod":AREA_METHOD,
        "transformaciones": [
            "Lectura de diez shapefiles WGS84 UTF-8 autorizados por allowlist; originales intactos.",
            "Exclusión nominal explícita de Montecarlo 1947, fila 478, casi colineal; no umbral genérico para otras unidades pequeñas.",
            "Reparación make_valid de originales inválidos en memoria, registrada; desagregación por componente conservando su identificador original.",
            "Snap automático mapshaper; Visvalingam variable: intervalo 0 para componentes <=25 km², máximo 200 m para otros; el arco compartido toma el mínimo de sus componentes.",
            "Reducción adaptativa del intervalo por entidad cuando excede el presupuesto de área, diferencia simétrica o cobertura por componente; sin recortes contra vecinos ni reconstrucciones manuales.",
            "Exportación mapshaper a seis decimales; reparaciones explícitas y reagrupación de componentes; orientación horaria exterior.",
            "Identificadores y atributos del contrato conservados; flags de reparaciones recalculados para esta versión.",
        ],
        "herramientas": {
            "python": platform.python_version(),
            "shapely": shapely.__version__, "geos": shapely.geos_version_string,
            "pyshp": shapefile.__version__, "pyproj": pyproj.__version__,
            "mapshaper": version([os.path.join(ROOT, "node_modules", ".bin", "mapshaper"), "--version"]),
            "node": version(["node", "--version"]),
        },
    })
    print("Escritos: periods.json, layers.json, sources.json, viewer-metadata.json, provenance.json")


if __name__ == "__main__":
    main()

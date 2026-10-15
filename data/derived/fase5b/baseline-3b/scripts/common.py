"""Constantes y utilidades compartidas por los scripts de data/.

Los scripts no usan red salvo 01_fetch_source.py. Se ejecutan con el intérprete del venv local:
    data/.venv/bin/python data/scripts/<script>.py
"""
import hashlib
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ORIGINAL = os.path.join(ROOT, "original", "conicet")
LAYERS = os.path.join(ROOT, "layers")
DERIVED = os.path.join(ROOT, "derived")
WORK = os.path.join(ROOT, "derived", "_work")  # intermedios regenerables

SOURCE = {
    "handle": "http://hdl.handle.net/11336/149867",
    "record_url": "https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867",
    "zip_url": "https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y",
    "zip_name": "Base_deptos_1869-2022.zip",
    "zip_sha256": "5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594",
    "zip_bytes": 155302403,
    "inner_dir": "Base deptos 1869-2022/",
}

# Cortes AUTORIZADOS: solo archivos propios del autor, nunca IPUMS ni INDEC 2022.
# año -> nombre base del shapefile dentro del zip
CUTS = {
    1869: "Departamentos_1869",
    1895: "Departamentos_1895",
    1914: "Departamentos_1914",
    1947: "Departamentos_1947_2026v2",
    1960: "Departamentos_1960_2026v2",
    1970: "Departamentos_1970",
    1980: "Departamentos_1980",
    1991: "Departamentos_1991",
    2001: "Departamentos_2001",
    2010: "Departamentos_2010",
}
SHP_EXTS = [".shp", ".shx", ".dbf", ".prj", ".CPG", ".shp.xml"]
NOTES = ["Notas a la versión 2022v1.docx", "Notas a la versión 2026v2.docx"]

# Archivos del paquete que NO se extraen, procesan ni distribuyen.
EXCLUDED_PREFIXES = [
    "Departamentos_1970_IPUMS",
    "Departamentos_1980_IPUMS",
    "Departamentos_2022_INDEC",
    "Departamentos_1960_secc CF",
    "Departamentos_1947_v2026_2.zip",
]


def sha256_file(path, block=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(block)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def shp_base(year):
    return os.path.join(ORIGINAL, CUTS[year])


def write_json(path, obj, indent=2):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=indent, sort_keys=False)
        f.write("\n")


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

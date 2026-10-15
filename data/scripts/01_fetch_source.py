#!/usr/bin/env python3
"""Descarga el paquete oficial de CONICET, verifica su SHA-256 y extrae SOLO los archivos de los
10 cortes autorizados (y las dos notas de versión). No extrae IPUMS, INDEC 2022 ni secciones de CF.

Uso: data/.venv/bin/python data/scripts/01_fetch_source.py [--keep-zip]
"""
import os
import sys
import urllib.request
import zipfile

sys.path.insert(0, os.path.dirname(__file__))
from common import (CUTS, EXCLUDED_PREFIXES, NOTES, ORIGINAL, ROOT, SHP_EXTS, SOURCE, sha256_file, write_json)

CACHE = os.path.join(ROOT, "original", "_cache")


def main():
    keep = "--keep-zip" in sys.argv
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(ORIGINAL, exist_ok=True)
    zpath = os.path.join(CACHE, SOURCE["zip_name"])
    if not os.path.exists(zpath):
        print("Descargando", SOURCE["zip_url"])
        req = urllib.request.Request(SOURCE["zip_url"], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=300) as r, open(zpath, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                f.write(b)
    digest = sha256_file(zpath)
    if digest != SOURCE["zip_sha256"]:
        sys.exit(f"SHA-256 NO COINCIDE: {digest} != {SOURCE['zip_sha256']} (el paquete cambió o está corrupto)")
    print("SHA-256 del zip verificado:", digest)

    wanted = {}
    for year, base in CUTS.items():
        for ext in SHP_EXTS:
            name = SOURCE["inner_dir"] + base + ext
            wanted[name] = year
    for n in NOTES:
        wanted[SOURCE["inner_dir"] + n] = None

    manifest = {"zip": {"name": SOURCE["zip_name"], "sha256": digest, "bytes": os.path.getsize(zpath), "url": SOURCE["zip_url"]},
                "extracted": [], "not_extracted_on_purpose": []}
    with zipfile.ZipFile(zpath) as z:
        names = {i.filename for i in z.infolist()}
        for name in sorted(names):
            short = name[len(SOURCE["inner_dir"]):]
            if not short:
                continue
            if name not in wanted:
                reason = "restringido/otro paquete" if any(short.startswith(p) for p in EXCLUDED_PREFIXES) else "fuera de los cortes autorizados o auxiliar (.sbn/.sbx)"
                manifest["not_extracted_on_purpose"].append({"file": short, "reason": reason})
        missing = [n for n in wanted if n not in names]
        for name in sorted(wanted):
            if name not in names:
                # .CPG/.shp.xml pueden no existir en todos los cortes
                continue
            short = name[len(SOURCE["inner_dir"]):]
            out = os.path.join(ORIGINAL, short)
            with z.open(name) as src, open(out, "wb") as dst:  # nombres fijos y conocidos: sin rutas arbitrarias
                dst.write(src.read())
            manifest["extracted"].append({"file": short, "year": wanted[name], "bytes": os.path.getsize(out), "sha256": sha256_file(out)})
    manifest["missing_expected"] = [n[len(SOURCE["inner_dir"]):] for n in missing]
    write_json(os.path.join(ROOT, "original", "MANIFEST.json"), manifest)
    print(f"Extraídos {len(manifest['extracted'])} archivos; no extraídos a propósito: {len(manifest['not_extracted_on_purpose'])}")
    if manifest["missing_expected"]:
        print("Archivos esperados que no existen en el zip:", manifest["missing_expected"])
    if not keep:
        os.remove(zpath)
        try:
            os.rmdir(CACHE)
        except OSError:
            pass
        print("Zip eliminado (use --keep-zip para conservarlo).")


if __name__ == "__main__":
    main()

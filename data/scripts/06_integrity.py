#!/usr/bin/env python3
"""Genera data/integrity.json: conteos, tamaños y hashes de todos los archivos publicables."""
import glob
import gzip
import json
import os
import sys
import shapely

sys.path.insert(0, os.path.dirname(__file__))
from shapely.geometry import shape

from common import CUTS, DERIVED, LAYERS, ROOT, read_json, sha256_file, write_json

PUBLISHABLE_JSON = ["periods.json", "layers.json", "sources.json", "viewer-metadata.json", "provenance.json"]


def gz_size(path):
    with open(path, "rb") as f:
        return len(gzip.compress(f.read(), 9, mtime=0))


def main():
    files = []
    for year in CUTS:
        p = os.path.join(LAYERS, f"{year}.geojson")
        fc = read_json(p)
        geoms = [shape(f["geometry"]) for f in fc["features"]]
        comps = sum(len(g.geoms) if g.geom_type == "MultiPolygon" else 1 for g in geoms)
        xs = [g.bounds for g in geoms]
        bbox = [round(min(b[0] for b in xs), 4), round(min(b[1] for b in xs), 4), round(max(b[2] for b in xs), 4), round(max(b[3] for b in xs), 4)]
        rep = read_json(os.path.join(DERIVED, "validation", f"layer_{year}.json"))
        files.append({
            "path": f"layers/{year}.geojson", "kind": "layer", "year": year,
            "bytes": os.path.getsize(p), "gzip_bytes": gz_size(p), "sha256": sha256_file(p),
            "features": len(fc["features"]), "polygon_components": comps,
            "vertices": sum(int(shapely.get_num_coordinates(g)) for g in geoms), "bbox": bbox,
            "original_features": rep["entidades_original"], "excluded_features": rep["entidades_excluidas"],
        })
    for name in PUBLISHABLE_JSON:
        p = os.path.join(ROOT, name)
        files.append({"path": name, "kind": "metadata", "bytes": os.path.getsize(p), "gzip_bytes": gz_size(p), "sha256": sha256_file(p)})
    for p in sorted(glob.glob(os.path.join(DERIVED, "correspondences", "*.json"))):
        files.append({"path": os.path.relpath(p, ROOT), "kind": "derived_correspondence", "bytes": os.path.getsize(p), "gzip_bytes": gz_size(p), "sha256": sha256_file(p)})
    manifest = read_json(os.path.join(ROOT, "original", "MANIFEST.json"))
    total_layers = sum(f["bytes"] for f in files if f["kind"] == "layer")
    write_json(os.path.join(ROOT, "integrity.json"), {
        "schemaVersion": 1,
        "packageVersion": "5B.1",
        "compression": "gzip nivel 9, mtime=0; tamaño calculado, no archivo .gz almacenado",
        "generatedOn": "2026-10-14",
        "algoritmo_hash": "sha256",
        "original": {"zip_sha256": manifest["zip"]["sha256"], "archivos_extraidos": len(manifest["extracted"]), "manifest": "original/MANIFEST.json", "manifest_sha256":sha256_file(os.path.join(ROOT,"original","MANIFEST.json"))},
        "totales": {"capas": len(CUTS), "bytes_capas": total_layers, "gzip_bytes_capas": sum(f["gzip_bytes"] for f in files if f["kind"] == "layer"),
                    "entidades_total": sum(f["features"] for f in files if f["kind"] == "layer")},
        "files": files,
    })
    print("integrity.json:", len(files), "archivos")


if __name__ == "__main__":
    main()

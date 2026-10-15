#!/usr/bin/env python3
"""Validaciones estructurales locales para el paquete 6F (sin red)."""
from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]


def fail(message: str) -> None:
    raise SystemExit(f"FAIL: {message}")


def main() -> None:
    events = json.loads((ROOT / "eventos.candidatos.json").read_text(encoding="utf-8"))
    symbols = json.loads((ROOT / "simbolos-historicos.json").read_text(encoding="utf-8"))
    with (ROOT / "fuentes.csv").open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        sources = list(reader)
        if reader.fieldnames is None or len(reader.fieldnames) != 9:
            fail("cabecera fuentes.csv debe tener nueve columnas")
        if any(None in row or any(value is None for value in row.values()) for row in sources):
            fail("fila CSV con columnas desalineadas o valores ausentes")
        if any(not row["URL"].startswith("https://") for row in sources):
            fail("URL de fuente no HTTPS")

    ids = [row["id"] for row in sources]
    if len(ids) != len(set(ids)):
        fail("IDs de fuente duplicados")
    source_ids = set(ids)
    event_ids = [event["id"] for event in events["eventos"]]
    if len(event_ids) != len(set(event_ids)):
        fail("IDs de evento duplicados")
    if events.get("publicablePorDefecto") is not False:
        fail("el paquete no está cerrado por defecto")
    if events["capaCultural"].get("activaPorDefecto") is not False or events["capaCultural"].get("secundaria") is not True:
        fail("capa cultural debe ser secundaria e inactiva por defecto")

    refs = 0
    for event in events["eventos"]:
        if event.get("publicable") is not False:
            fail(f"evento publicable sin aprobación: {event['id']}")
        if event.get("aprobacionHumana") is not None:
            fail(f"aprobación humana inesperada: {event['id']}")
        if event.get("coordenadas") is not None or event.get("lugar", {}).get("coordenadas") is not None:
            fail(f"coordenadas no autorizadas: {event['id']}")
        for source in event.get("fuentes", []):
            refs += 1
            if source not in source_ids:
                fail(f"fuente inexistente {source} en {event['id']}")
    for symbol in symbols["simbolos"]:
        for source in symbol.get("fuentes", []):
            if source not in source_ids:
                fail(f"fuente inexistente {source} en {symbol['id']}")
        for item in symbol.get("reconocimiento_y_normas", []) + symbol.get("representaciones_historicas", []):
            for source in item.get("fuentes", []) if isinstance(item, dict) else []:
                if source not in source_ids:
                    fail(f"fuente inexistente {source} en {symbol['id']}")

    visual_files = [p for p in (ROOT / "recursos").rglob("*") if p.is_file() and p.name != "README.md"]
    if visual_files:
        print("Archivos en recursos (para inventario/hash):")
        for path in sorted(visual_files):
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            print(f"  {path.relative_to(ROOT)} sha256={digest}")
    print("PASS: JSON válido (2); fuentes únicas: %d; eventos únicos: %d; referencias evento: %d; símbolos: %d; publicable=false en todos; capa cultural inactiva; coordenadas ausentes." % (len(ids), len(event_ids), refs, len(symbols["simbolos"])))


if __name__ == "__main__":
    try:
        main()
    except (json.JSONDecodeError, OSError, KeyError, TypeError) as exc:
        fail(str(exc))

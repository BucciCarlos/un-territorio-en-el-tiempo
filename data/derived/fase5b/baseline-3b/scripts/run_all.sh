#!/usr/bin/env bash
# Regenera todo el paquete desde el registro oficial de CONICET. Requiere red solo en el paso 1.
# Uso: bash data/scripts/run_all.sh
set -euo pipefail
cd "$(dirname "$0")/.."
PY=.venv/bin/python
[ -x "$PY" ] || { python3 -m venv .venv && .venv/bin/pip install -r requirements.txt; }
[ -x node_modules/.bin/mapshaper ] || npm install --no-audit --no-fund mapshaper@0.6.104
$PY scripts/01_fetch_source.py          # descarga + SHA-256 + extracción de los 10 cortes autorizados
$PY scripts/02_inspect_original.py      # inspección de los originales
$PY scripts/03_build_layers.py          # capas web + informes de validación
$PY scripts/04_correspondences.py       # correspondencias geométricas entre cortes
$PY scripts/05_build_metadata.py        # periods/layers/sources/viewer-metadata/provenance
$PY scripts/06_integrity.py             # integrity.json
$PY scripts/render_contact.py           # hoja de contacto (inspección visual)
$PY scripts/07_verify.py                # verificaciones (sale con 1 si algo falla)

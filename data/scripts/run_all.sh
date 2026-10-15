#!/usr/bin/env bash
# Reproducción offline por defecto; originales inmutables.
# --fetch: solo para adquirir originales faltantes, con hash fijado; --reproduce: doble ejecución aislada.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
PY=.venv/bin/python
[ -x "$PY" ] && [ -x node_modules/.bin/mapshaper ] || { echo 'Preparar data/.venv y npm ci según README.md'; exit 1; }
if [[ " ${*} " == *" --fetch "* ]]; then
  [ ! -f original/MANIFEST.json ] || { echo 'Los originales ya existen; no se sobrescriben'; exit 1; }
  "$PY" -B scripts/01_fetch_source.py
fi
for script in 02_inspect_original.py 03_build_layers.py 04_correspondences.py 05_build_metadata.py 06_integrity.py render_contact.py 07_verify.py 08_check_all.py; do
  "$PY" -B "scripts/$script"
done
if [[ " ${*} " == *" --reproduce "* ]]; then "$PY" -B scripts/09_reproducibility.py; fi

#!/usr/bin/env bash
# Reproduce TODAS las verificaciones de la Fase 5C. Uso (desde la raíz del proyecto): bash research/revision-editorial/scripts/run_all.sh
# No modifica el frontend, data/ ni research/contenido-editorial/. Solo escribe en research/revision-editorial/.
set -euo pipefail
cd "$(dirname "$0")/../../.."
echo "== 1. Localizadores: cada pasaje citado existe en su copia local y en la página impresa que se cita"
python3 research/revision-editorial/scripts/check_locators.py | tail -1
echo "== 2. Generación de los ejemplos (contrato v2) y del inventario de fuentes"
python3 research/revision-editorial/scripts/build_ejemplos.py
python3 research/revision-editorial/scripts/build_fuentes_md.py
echo "== 3. Esquema: enumeraciones TS↔JSON Schema, ejemplos y pruebas negativas"
python3 research/revision-editorial/scripts/verify_contract.py | tail -1
echo "== 4. Tipos: el contrato v2 compila con el tsc del frontend y es asignable a los tipos de 3A y 5D"
frontend/node_modules/.bin/tsc -p research/revision-editorial/contrato/tsconfig.json && echo "tsc OK"
echo "== 5. Validadores reales de 3A y 5D, reglas v2, pruebas negativas y ranura editorial de 5A"
node research/revision-editorial/scripts/verify_contract.cjs | tail -3

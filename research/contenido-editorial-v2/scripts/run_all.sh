#!/usr/bin/env bash
# Reproduce TODA la verificación de la Fase 5H. Uso (desde la raíz del proyecto): bash research/contenido-editorial-v2/scripts/run_all.sh
# Solo escribe en research/contenido-editorial-v2/. Lee (sin modificar) research/contenido-editorial, research/revision-editorial, frontend y data.
set -euo pipefail
cd "$(dirname "$0")/../../.."
V=research/contenido-editorial-v2
echo "== 1. Construcción del paquete desde 4C + 5C"; python3 $V/scripts/build_v2.py
echo "== 2. Informes derivados"; python3 $V/scripts/build_docs.py
echo "== 3. Integridad: ids, referencias, trazabilidad con 4C, esquema, enumeraciones, huellas, localizadores"; python3 $V/scripts/check_integrity.py | tail -3
echo "== 4. Tipos: el contrato v2 compila con el tsc del frontend y es asignable a los tipos de 3A y 5D"; frontend/node_modules/.bin/tsc -p $V/contrato/tsconfig.json && echo "tsc OK"
echo "== 5. Validadores reales (3A, 5D), reglas v2, pruebas negativas y ranura 5A"; node $V/scripts/run_tests.cjs | tail -4
echo "== 6. Simulación del constructor de 5D (sin tocar el frontend)"; python3 $V/scripts/simular_constructor_5d.py

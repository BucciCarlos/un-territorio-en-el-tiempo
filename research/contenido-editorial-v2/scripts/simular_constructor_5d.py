#!/usr/bin/env python3
"""Simula, SIN tocar el frontend, qué haría falta cambiar en `frontend/scripts/build-editorial.mjs` (5D) para consumir este paquete.
Copia el constructor a scripts/.build, le aplica los cambios MÍNIMOS que 5H propone (rutas, conteos 14/1, retenidos desde excluded.review.json y la
asignación de los cuatro acontecimientos a sus grandes períodos), lo ejecuta contra este paquete escribiendo en trazabilidad/simulacion-5d/ y valida el
resultado con el validador REAL de 5D. Si el frontend cambia y un reemplazo ya no aplica, falla: hay que revisar.
Uso (desde la raíz del proyecto): python3 research/contenido-editorial-v2/scripts/simular_constructor_5d.py"""
import json, subprocess, sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parents[1]
src = (ROOT / 'frontend/scripts/build-editorial.mjs').read_text(encoding='utf-8')
dest = OUT / 'trazabilidad/simulacion-5d'
dest.mkdir(parents=True, exist_ok=True)
REEMPLAZOS = [
    ("const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');", f"const ROOT = '{ROOT}/frontend';"),
    ("resolve(ROOT, '..', 'research', 'contenido-editorial')", f"'{OUT}'"),
    ("join(ROOT, 'public', 'data', 'editorial')", f"'{dest}'"),
    ("const withheld = events.filter((e) => e.editorial?.estado !== 'solida');", "const excludedV2 = read('excluded.review.json');\nconst withheld = excludedV2.conditioned.map((c) => c.registro);"),
    ("if (included.length !== 10 || withheld.length !== 5)", "if (included.length !== 14 || withheld.length !== 1)"),
    ("events: ['ordenanza-intendentes-1782'] },", "events: ['alzamiento-diaguita-1630', 'ordenanza-intendentes-1782'] },"),
    ("events: ['ley-28-1862', 'ley-1532-1884'] },", "events: ['ley-28-1862', 'ley-947-1878', 'ley-1532-1884'] },"),
    ("events: ['ley-14408-1955'] },", "events: ['ley-14037-1951', 'ley-14408-1955'] },"),
    ("from: ['actualidad'], events: [] },", "from: ['actualidad'], events: ['ley-23775-1990'] },"),
]
for a, b in REEMPLAZOS:
    assert a in src, f'el constructor de 5D cambió: ya no contiene «{a[:70]}…»'
    src = src.replace(a, b)
build = OUT / 'scripts/.build'
build.mkdir(exist_ok=True)
(build / 'build5d-simulado.mjs').write_text(src, encoding='utf-8')
r = subprocess.run(['node', str(build / 'build5d-simulado.mjs')], capture_output=True, text=True)
print(r.stdout.strip() or r.stderr.strip())
if r.returncode:
    sys.exit(1)
js = f"""
const fs=require('fs');const v=require('{build}/v5d.cjs');
const rd=f=>JSON.parse(fs.readFileSync('{dest}/'+f,'utf8'));
const base='{ROOT}/frontend/public/data/';
const is=v.validateEditorial({{events:rd('events.json'),periods:rd('periods.json'),sources:rd('sources.json'),excluded:rd('excluded.json'),threads:rd('threads.json')}},{{layers:JSON.parse(fs.readFileSync(base+'layers.json','utf8')),census:JSON.parse(fs.readFileSync(base+'census/viewer-metadata.json','utf8'))}});
console.log('validador real de 5D sobre la salida simulada:',is.length,'incidencias',is.map(i=>i.code+'@'+i.where).join('; '));
process.exit(is.length?1:0);"""
r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
print(r.stdout.strip() or r.stderr.strip())
P = json.loads((dest / 'periods.json').read_text(encoding='utf-8'))
gp4 = next(g for g in P if g['id'] == 'gp-4')['relato']['texts'][0]
print('gp-4 empieza bien:', gp4.startswith('En 1852'))
sys.exit(r.returncode or (0 if gp4.startswith('En 1852') else 1))

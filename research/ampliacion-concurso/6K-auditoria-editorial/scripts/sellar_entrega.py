#!/usr/bin/env python3
"""Fija integridad de artefactos propios solo si los insumos auditados siguen iguales."""
import hashlib,json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; ROOT=P.parents[2]
ins=json.loads((P/'insumos.sha256.json').read_text())
for e in ins['archivos']:
 if hashlib.sha256((ROOT/e['ruta']).read_bytes()).hexdigest()!=e['sha256']:
  raise SystemExit('Deriva de insumos; revisar antes de sellar: '+e['ruta'])
files=sorted(f for f in P.rglob('*') if f.is_file() and f.name not in {'entrega.sha256.json','validacion.json'} and '__pycache__' not in f.parts)
(P/'entrega.sha256.json').write_text(json.dumps({'alcance':'Artefactos 6K, excluidos este manifiesto y la salida del validador. Integridad no implica aprobación.','publicable':False,'archivos':[{'ruta':str(f.relative_to(P)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files]},ensure_ascii=False,indent=2)+'\n')
print('Sellados',len(files),'artefactos de 6K; estados sin cambios.')

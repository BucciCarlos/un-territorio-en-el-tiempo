#!/usr/bin/env python3
import hashlib,json
from pathlib import Path
P=Path(__file__).resolve().parents[1];ROOT=P.parents[2]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for r in json.loads((P/'insumos.sha256.json').read_text())['archivos']:
 if sha(ROOT/r['ruta'])!=r['sha256']:raise SystemExit('Deriva de antecedente; revisar antes de sellar: '+r['ruta'])
files=sorted(f for f in P.rglob('*') if f.is_file() and f.name not in {'entrega.sha256.json','validacion.json'} and '__pycache__' not in f.parts)
(P/'entrega.sha256.json').write_text(json.dumps(dict(publicable=False,nota='Integridad de artefactos 6N, no autorización.',archivos=[dict(ruta=str(f.relative_to(P)),sha256=sha(f)) for f in files]),ensure_ascii=False,indent=2)+'\n');print('Artefactos sellados:',len(files))

#!/usr/bin/env python3
"""Cierra evidencia de alcance y checksums; no escribe fuera de data/."""
from pathlib import Path
import hashlib,json,platform
import shapely,pyproj,shapefile
from common import ROOT,sha256_file,read_json,write_json
root=Path(ROOT).parent;out=Path(ROOT)/'derived/fase5b'
base=read_json(out/'estado-inicial.json');modified=[];missing=[]
for name,digest in base.items():
 p=root/name
 if not p.exists():missing.append(name)
 elif sha256_file(p)!=digest:modified.append({'path':name,'before':digest,'after':sha256_file(p)})
current={str(p.relative_to(root)) for d in ['frontend','research','data/original'] for p in (root/d).rglob('*') if p.is_file() and not any(x in p.parts for x in ['node_modules','.venv','.deps','.git','__pycache__'])}
original_changes=[x['path'] for x in modified if x['path'].startswith('data/original/')]+[x for x in missing if x.startswith('data/original/')]
checks={n:read_json(out/name)['ok'] for n,name in [('regressions','regresiones.json'),('reproducibility','reproducibility.json')]}
checks['verification']=read_json(Path(ROOT)/'derived/validation/verification_report.json')['ok']
checks['originals_unchanged']=not original_changes
integrity=read_json(Path(ROOT)/'integrity.json')
checks['integrity_still_current']=all(sha256_file(Path(ROOT)/e['path'])==e['sha256'] for e in integrity['files'])
write_json(out/'estado-final.json',{'modified_outside_data_or_original':modified,'missing':missing,'new_files':sorted(current-set(base)),
 'original_changes':original_changes,'outside_snapshot_unchanged':not modified and not missing and current==set(base),
 'technical_checks':checks,'technical_checks_passed':all(checks.values()),
 'scope_note':'Los comandos de esta fase escriben solo en data/. Diferencias fuera de data son actividad concurrente observada; los hashes no atribuyen autoría. No se revierten ni se sincroniza frontend.',
 'publication_approved':False,'historical_human_review_approved':False})
paths=[Path(ROOT)/name for name in ['requirements.txt','package.json','package-lock.json','original/MANIFEST.json','integrity.json']]+sorted((Path(ROOT)/'scripts').glob('*'))
write_json(out/'build-manifest.json',{'packageVersion':'5B.1','files':[{ 'path':str(p.relative_to(Path(ROOT))),'sha256':sha256_file(p),'bytes':p.stat().st_size} for p in paths if p.is_file()],
 'environment':{'python':platform.python_version(),'shapely':shapely.__version__,'geos':shapely.geos_version_string,'pyproj':pyproj.__version__,'pyshp':shapefile.__version__},
 'original_manifest_unchanged':not original_changes,'publication_approved':False})
print('TECHNICAL_CHECKS',checks,'OUTSIDE_MODIFIED',len(modified),'OUTSIDE_MISSING',len(missing),'NEW_FILES',len(current-set(base)))
if not all(checks.values()):raise SystemExit(1)

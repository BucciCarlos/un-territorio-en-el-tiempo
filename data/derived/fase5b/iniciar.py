from pathlib import Path
import hashlib,json,shutil
root=Path.cwd(); out=root/'data/derived/fase5b'; base=out/'baseline-3b'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
if not (out/'estado-inicial.json').exists():
    paths=[p for d in ['frontend','research','data/original'] for p in (root/d).rglob('*') if p.is_file() and not any(x in p.parts for x in ['node_modules','.venv','.deps','.git','__pycache__'])]
    (out/'estado-inicial.json').write_text(json.dumps({str(p.relative_to(root)):sha(p) for p in sorted(paths)},indent=2)+'\n')
if not base.exists():
    base.mkdir()
    for name in ['layers','scripts','README.md','VALIDACION.md','CONTRATO-DATOS.md','FASE3B.md','LICENCIAS.md','integrity.json','provenance.json','viewer-metadata.json','periods.json','layers.json','sources.json']:
        p=root/'data'/name;q=base/name
        if p.is_dir():shutil.copytree(p,q,ignore=shutil.ignore_patterns('__pycache__'))
        else:shutil.copy2(p,q)
    shutil.copytree(root/'data/derived/validation',base/'validation')
    (out/'baseline-hashes.json').write_text(json.dumps({str(p.relative_to(base)):sha(p) for p in sorted(base.rglob('*')) if p.is_file()},indent=2)+'\n')
print('Línea base preservada; originales y directorios excluidos registrados.')

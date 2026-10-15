#!/usr/bin/env python3
"""Regresiones completas en tres procesos con salidas por corte; consolida evidencia."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import subprocess,sys
import shapely
from common import CUTS,DERIVED,read_json,write_json

def run_year(y):
    name=f'checks-{y}.json'
    r=subprocess.run([sys.executable,'-B',str(Path(__file__).with_name('08_regressions.py')),'--years',str(y),'--report-name',name])
    return name,r.returncode

def main():
    with ProcessPoolExecutor(max_workers=3) as p:results=list(p.map(run_year,CUTS))
    checks=[];summary=[]
    for name,code in results:
        report=read_json(Path(DERIVED)/'fase5b'/name)
        checks+=report['checks'];summary+=report['summary']
        if code:checks.append({'name':name+' exit status','ok':False,'detail':code})
    merged={'environment':{'python':sys.version.split()[0],'shapely':shapely.__version__,'geos':shapely.geos_version_string},'checks':checks,'summary':summary,'ok':all(c['ok'] for c in checks)}
    write_json(Path(DERIVED)/'fase5b/regresiones.json',merged)
    print('Regresiones:',len(checks),'comprobaciones;',sum(not c['ok'] for c in checks),'fallas')
    if not merged['ok']:raise SystemExit(1)
if __name__=='__main__':main()

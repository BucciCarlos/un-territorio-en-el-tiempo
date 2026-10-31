"""Ejecutar SOLO tras finalizar builds, pruebas y capturas: mediciones secuenciales, sin cargas intensivas concurrentes."""
import subprocess,time,os,json
from pathlib import Path
root=Path(__file__).resolve().parents[4];base=Path('/tmp/e19-f6c');records=[]
plan=[('desktop',['node','research/e19/evidencia/f6c/comparar.mjs','10',str(base/'comparacion-final-desktop.json')],{}),('mob360',['node','research/e19/evidencia/f6c/comparar.mjs','6',str(base/'comparacion-final-mob360.json')],{'PERF_WIDTH':'360','PERF_HEIGHT':'640','PERF_SCENARIOS':'atribucion,traslados'}),('mob390',['node','research/e19/evidencia/f6c/comparar.mjs','6',str(base/'comparacion-final-mob390.json')],{'PERF_WIDTH':'390','PERF_HEIGHT':'844','PERF_SCENARIOS':'atribucion,traslados'}),('ciclos',['node','research/e19/evidencia/f6c/ciclos.mjs',str(base/'ciclos-final.json')],{}),('carga',['node','research/e19/evidencia/f6c/memoria-carga.mjs',str(base/'memoria-carga-final.json')],{}),('diagnosticos',['node','research/e19/evidencia/f6c/diagnosticos.mjs',str(base/'diagnosticos-final.json')],{})]
for name,cmd,extra in plan:
 print('INICIO',name,flush=True);t=time.monotonic();env=os.environ.copy();env.update(extra);r=subprocess.run(cmd,cwd=root,env=env);records.append({'name':name,'command':cmd,'cwd':str(root),'env':extra,'exit':r.returncode,'seconds':round(time.monotonic()-t,2)});(base/'mediciones-runs.json').write_text(json.dumps(records,indent=2));print('FIN',name,records[-1],flush=True)
 if r.returncode:raise SystemExit(r.returncode)

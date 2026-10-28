from pathlib import Path
import json
p=Path('/home/bucci/Proyectos/atlas-ensayo-e11-20261028/evidencia')
a=json.loads((p/'evaluacion-rendimiento.json').read_text())
a['frameMetricInMainRuns']='NO USAR para polígonos censales: la secuencia terminó en s14, sin geometría. Ver fluidez-censal-1960.json, con SVG visible y cambios de transformación verificados.'
for r in a['checks']:
 r['framePassHistoricalSceneOnly']=r.pop('framePass')
f=json.loads((p/'fluidez-censal-1960.json').read_text());checks=[]
assert len(f['samples'])==20 and not f['errors']
assert all(s['hit']['onMap'] and s['beforeTransform']!=s['afterDrag']!=s['duringZoom'] for s in f['samples'])
for w in [1440,390]:
 x=next(x for x in f['summary'] if x['width']==w and x['version']=='3B')
 y=next(x for x in f['summary'] if x['width']==w and x['version']=='5B.1')
 m=x['meanMs']['median'];r=x['fractionOver50']['median'];fp=x['frameP95Ms']['median']
 checks.append({'width':w,'mean3B':m,'mean5B':y['meanMs']['median'],'meanLimit':m+max(4,m*.2),'meanPass':y['meanMs']['median']<=m+max(4,m*.2),'frameP953B':fp,'frameP955B':y['frameP95Ms']['median'],'frameP95Limit':fp+max(16.7,fp*.25),'frameP95Pass':y['frameP95Ms']['median']<=fp+max(16.7,fp*.25)+1e-9,'fractionOver50_3B':r,'fractionOver50_5B':y['fractionOver50']['median'],'fractionLimit':r+.05,'fractionPass':y['fractionOver50']['median']<=r+.05})
a['censusFrameChecks']=checks
a['decision']='NO RECOMENDADA: las cuatro condiciones fallan inicio/heap/cambios de corte; además empeora el arrastre/zoom de 1960 en escritorio.'
(p/'evaluacion-final.json').write_text(json.dumps(a,indent=2)+'\n')
print(json.dumps(checks,indent=2))

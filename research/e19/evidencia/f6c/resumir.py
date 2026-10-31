"""Resumen descriptivo + bootstrap por contexto independiente (no trata 120 cambios como 120 réplicas)."""
import json,math,statistics,random,sys
from pathlib import Path
pct=lambda a,p: sorted(a)[min(len(a)-1,math.ceil(len(a)*p)-1)]
res=[]
for filename in sys.argv[1:]:
 d=json.loads(Path(filename).read_text());rows=d['escenarios'];out={'archivo':filename,'viewport':d.get('viewport'),'escenarios':{}}
 for sc in sorted({r['scenario'] for r in rows}):
  variants={v:[r for r in rows if r['scenario']==sc and r['ver']==v] for v in dict.fromkeys(r['ver'] for r in rows)}
  summary={}
  for v,rs in variants.items():
   tids=[z for r in rs for z in r['tId']];tqs=[z for r in rs for z in r['tQuiet']];hp=[r['heapEnd']/1024**2 for r in rs];per=[pct(r['tQuiet'],.95) for r in rs]
   summary[v]={'n':len(rs),'p95IdMs':pct(tids,.95),'p95DomMs':pct(tqs,.95),'p95HeapMiB':pct(hp,.95),'medianRepP95':statistics.median(per),'iqrRepP95':[pct(per,.25),pct(per,.75)],'p95PorRep':per,'heapMiB':hp,'taskMsPorCambio':statistics.mean(r['taskMs']/r['transitions'] for r in rs),'scriptMsPorCambio':statistics.mean(r['scriptMs']/r['transitions'] for r in rs),'layoutMsPorCambio':statistics.mean(r['layoutMs']/r['transitions'] for r in rs),'redPosterior':sum(r['reqAfterLoad'] for r in rs),'errores':sum(len(r['errors']) for r in rs)}
  if 'e18' in variants:
   a=variants['e18'];rng=random.Random(19303)
   for v,rs in variants.items():
    if v=='e18':continue
    for k in ['p95IdMs','p95DomMs','p95HeapMiB']:summary[v][k+'DeltaPct']=100*(summary[v][k]/summary['e18'][k]-1)
    # Preserve paired repetition ordering across baseline/treatment.
    deltas=[]
    for _ in range(2000):
     ids=[rng.randrange(min(len(a),len(rs))) for _ in a];aa=[x for i in ids for x in a[i]['tQuiet']];bb=[x for i in ids for x in rs[i]['tQuiet']];deltas.append(100*(pct(bb,.95)/pct(aa,.95)-1))
    summary[v]['domDeltaBootstrap95Pct']=[pct(deltas,.025),pct(deltas,.975)]
  out['escenarios'][sc]=summary
 res.append(out)
print(json.dumps(res,indent=2))

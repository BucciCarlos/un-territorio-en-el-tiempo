#!/usr/bin/env python3
"""Reproduce la etapa responsable de D.E.21/Martín García sin tocar capas finales."""
import json,subprocess
from pathlib import Path
from shapely.geometry import mapping,shape
from common import ROOT,DERIVED,read_json,write_json
from geomio import read_cut
from geometry_quality import metrics
out=Path(DERIVED)/'fase5b/cause-1960';out.mkdir(parents=True,exist_ok=True)
recs=read_cut(1960)['records']
src=out/'input.geojson';dst=out/'simplified-500.geojson'
write_json(src,{'type':'FeatureCollection','features':[{'type':'Feature','properties':{'row':r['idx']},'geometry':mapping(r['geom'])} for r in recs]},indent=None)
js=r'''
const fs=require('node:fs');const path=require('node:path');
const root=process.argv[1],input=process.argv[2],output=process.argv[3];
const M=require(path.join(root,'node_modules/mapshaper')).internal;
const ds=M.importContent({json:{content:fs.readFileSync(input,'utf8'),filename:input}},{no_topology:true});
const v=ds.arcs.getVertexData(),x=v.xx.slice(),y=v.yy.slice();
const tol=M.getAvgSegment(ds.arcs)*0.0025;const moved=M.snapCoordsByInterval(ds.arcs,tol);
const owners=new Map();ds.layers[0].shapes.forEach((rings,i)=>{if(rings)rings.forEach(arcs=>arcs.forEach(a=>owners.set(a<0?~a:a,i)));});
let start=0;const counts={};let maxDegrees=0;
for(let a=0;a<v.nn.length;a++){for(let i=start;i<start+v.nn[a];i++)if(x[i]!==v.xx[i]||y[i]!==v.yy[i]){const row=owners.get(a);counts[row]=(counts[row]||0)+1;maxDegrees=Math.max(maxDegrees,Math.hypot(v.xx[i]-x[i],v.yy[i]-y[i]));}start+=v.nn[a];}
fs.writeFileSync(output,JSON.stringify({moved,tolerance_degrees:tol,max_displacement_degrees:maxDegrees,changes_by_source_row:counts},null,2));
'''
subprocess.run(['node','-e',js,ROOT,str(src),str(out/'snap.json')],check=True)
cmd=[f'{ROOT}/node_modules/.bin/mapshaper','-i',str(src),'snap','-simplify','visvalingam','interval=500','keep-shapes','-o',str(dst),'format=geojson','precision=0.0001']
execution=subprocess.run(cmd,capture_output=True,text=True,check=True)
byrow={f['properties']['row']:shape(f['geometry']) for f in read_json(dst)['features'] if f['geometry']}
snap=read_json(out/'snap.json');cases=[]
for r in recs:
    if r['props']['LINK_'] not in ('02021','06153'):continue
    m=metrics(r['geom'],byrow[r['idx']]);old=next(f for f in read_json(Path(DERIVED)/'fase5b/baseline-3b/layers/1960.geojson')['features'] if f['properties']['link_original']==r['props']['LINK_'])
    cases.append({'row':r['idx'],'name':r['props']['DEPTO'],'code':r['props']['LINK_'],
        'snap_moved_vertices':snap['changes_by_source_row'].get(str(r['idx']),0),
        'after_simplify_500':m,'equals_3b_geometry':byrow[r['idx']].equals(shape(old['geometry'])),
        'cause':'Visvalingam 500 m + redondeo 4 decimales; keep-shapes no protege forma. Snap aislado no desplaza sus vértices.'})
write_json(Path(DERIVED)/'fase5b/causes.json',{'command':[x.replace(ROOT,'data') for x in cmd],
    'stderr':execution.stderr.replace(ROOT,'data'), 'cases':cases})
print(json.dumps(cases,ensure_ascii=False)[:1500])

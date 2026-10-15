#!/usr/bin/env python3
"""Regresiones 4B sobre los archivos finales: prioridad local, métricas, huecos y 3B.
Solo escribe en data/derived; lee originales sin modificarlos.
"""
import argparse, importlib.util, json, os, time
from pathlib import Path
import shapely
from shapely.geometry import shape,Polygon,box
from shapely.ops import unary_union
from common import CUTS,ROOT,DERIVED,read_json,write_json,sha256_file
from geomio import read_cut
from hole_changes import classify_holes,HOLE_POLICY
from geometry_quality import metrics,violations,overlaps,overlay_area,valid,parts,km2
BASE=Path(DERIVED)/'fase5b/baseline-3b'

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--years',nargs='*',type=int,default=list(CUTS));ap.add_argument('--report-name',default='regresiones.json');a=ap.parse_args()
    checks=[];summary=[]
    def check(name,ok,detail=None):checks.append({'name':name,'ok':bool(ok),'detail':detail})
    for y in a.years:
        t=time.monotonic();print(y,'regresiones',flush=True)
        fc=read_json(f'{ROOT}/layers/{y}.geojson');rep=read_json(f'{DERIVED}/validation/layer_{y}.json')
        oldfc=read_json(BASE/f'layers/{y}.geojson');oldg=[shape(f['geometry']) for f in oldfc['features']]
        byold={f['id']:g for f,g in zip(oldfc['features'],oldg)}
        ids=[f['id'] for f in fc['features']];gs=[shape(f['geometry']) for f in fc['features']]
        original=read_cut(y)['records'];refs=[valid(original[u['idx_original']]['geom']) for u in rep['unidades']]
        check(f'{y}: mismos IDs y atributos históricos 3B',ids==[f['id'] for f in oldfc['features']] and all({k:v for k,v in x['properties'].items() if k!='flags'}=={k:v for k,v in z['properties'].items() if k!='flags'} for x,z in zip(fc['features'],oldfc['features'])))
        check(f'{y}: 3B solapamientos reproducidos 4B',len(overlaps(oldg,ids))==({1869:1,1895:1,1914:1,1947:1,1960:3,1970:3,1980:3,1991:3,2001:3,2010:4}[y]))
        rows=[]
        for f,ref,g,declared in zip(fc['features'],refs,gs,rep['unidades']):
            # Recalcula sobre lo leído del archivo, no confía solo en el informe.
            m=metrics(ref,g);vv=violations(m)
            check(f"{f['id']}: presupuesto de fidelidad",not vv,vv)
            check(f"{f['id']}: métricas reproducidas",abs(m['dif_pct']-declared['dif_pct'])<1e-8 and abs(m['symmetric_difference_pct']-declared['symmetric_difference_pct'])<1e-8)
            rows.append({'id':f['id'],'nombre':f['properties']['nombre'],**m})
            if f['id'] in {'1869-06902','1895-02031','1960-06153','1960-02021','1970-02021'}:
                oldm=metrics(ref,byold[f['id']])
                check(f"{f['id']}: detecta deformación anterior",bool(violations(oldm)))
                write_json(f'{DERIVED}/fase5b/caso-{f["id"]}.json',{'id':f['id'],'nombre':f['properties']['nombre'],'before':oldm,'after':m})
        # Huecos cerrados nuevos cubiertos por la fuente; no confundir costa con huecos.
        u0=unary_union(refs);u1=unary_union(gs)
        newholes,sourceholes,transformed_holes=classify_holes(u0,u1)
        check(f'{y}: deriva de huecos heredados dentro de presupuesto',all(h['accepted'] for h in transformed_holes),transformed_holes)
        ov=overlaps(gs,ids);srcmap=dict(zip(ids,refs));gm=dict(zip(ids,gs))
        for o in ov:
            before=srcmap[o['a']].intersection(srcmap[o['b']]);after=gm[o['a']].intersection(gm[o['b']])
            o['source_pair_km2']=overlay_area(before)
            o['introduced_footprint_km2']=overlay_area(after.difference(before))
            o['classification']='heredado transformado por snap/generalización/redondeo; sin recorte arbitrario' if before.area>1e-15 else 'introducido técnicamente; requiere revisión'
        check(f'{y}: no nuevos huecos cerrados >1m2',not newholes,newholes)
        out={'year':y,'sha256':sha256_file(f'{ROOT}/layers/{y}.geojson'),'units':rows,'overlaps':ov,
            'new_holes_over_1m2':newholes,'transformed_source_holes':transformed_holes,'hole_policy':HOLE_POLICY,'source_holes_over_0_01km2':sourceholes,
            'coverage_loss_km2':overlay_area(u0.difference(u1)),'coverage_gain_km2':overlay_area(u1.difference(u0)),
            'elapsed_seconds':time.monotonic()-t}
        write_json(f'{DERIVED}/fase5b/regresiones-{y}.json',out)
        summary.append({k:v for k,v in out.items() if k!='units'})
        print(y,'OK' if all(c['ok'] for c in checks) else 'FALLA',len(ov),'solapamientos',round(out['elapsed_seconds'],1),'s',flush=True)
    write_json(f'{DERIVED}/fase5b/{a.report_name}',{'checks':checks,'summary':summary,'ok':all(c['ok'] for c in checks)})
    if not all(c['ok'] for c in checks):raise SystemExit(1)
if __name__=='__main__':main()

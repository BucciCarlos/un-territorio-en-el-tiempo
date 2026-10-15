#!/usr/bin/env python3
"""Valida GeoJSON descargados: nº de entidades, tipos, vértices, bbox, geometrías vacías, tamaño."""
import json,sys,os,glob
def walk(c,acc):
    if isinstance(c[0],(int,float)): acc.append(c)
    else:
        for k in c: walk(k,acc)
for fn in sorted(glob.glob(sys.argv[1]+"/capa_*.geojson")):
    d=json.load(open(fn)); fs=d["features"]
    pts=[]; types=set(); empty=0
    for f in fs:
        g=f.get("geometry")
        if not g or not g.get("coordinates"): empty+=1; continue
        types.add(g["type"]); walk(g["coordinates"],pts)
    bb=[round(min(p[0] for p in pts),2),round(min(p[1] for p in pts),2),round(max(p[0] for p in pts),2),round(max(p[1] for p in pts),2)] if pts else None
    print(os.path.basename(fn),len(fs),"feat",sorted(types),"vertices",len(pts),"bbox",bb,"empty",empty,round(os.path.getsize(fn)/1e6,2),"MB")

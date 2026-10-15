#!/usr/bin/env python3
"""Valores de atributos (sin geometría) de las capas poligonales/puntuales históricas."""
import json,sys,urllib.request,urllib.parse
BASE="https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer"
for i in [int(x) for x in sys.argv[1:]]:
    p=urllib.parse.urlencode({"where":"1=1","outFields":"*","returnGeometry":"false","f":"json","resultRecordCount":200})
    r=json.load(urllib.request.urlopen(f"{BASE}/{i}/query?{p}",timeout=60))
    print("== capa",i,"n=",len(r.get("features",[])), "exceeded:",r.get("exceededTransferLimit"))
    for f in r.get("features",[])[:60]:
        a=f["attributes"]; print("  ",{k:v for k,v in a.items() if k not in("Shape","OBJECTID_1","GlobalID")})

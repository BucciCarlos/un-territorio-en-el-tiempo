#!/usr/bin/env python3
"""Descarga capas ANIDA/argymundo_formterrit como GeoJSON (f=geojson, outSR=4326), paginando.
Uso: descargar.py <outdir> <id> [<id> ...]   (solo lectura; sin credenciales)"""
import json,sys,os,urllib.request,urllib.parse
BASE="https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer"
OB="OBJECTID"
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
for i in map(int,sys.argv[2:]):
    OB="OBJECTID_1" if i in (7,8) else "OBJECTID"
    feats=[]; off=0; crs=None
    while True:
        p=urllib.parse.urlencode({"where":"1=1","outFields":"*","returnGeometry":"true","outSR":4326,"f":"geojson",
            "resultOffset":off,"resultRecordCount":1000,"orderByFields":OB})
        r=json.load(urllib.request.urlopen(f"{BASE}/{i}/query?{p}",timeout=120))
        fs=r.get("features",[]); feats+=fs; off+=len(fs)
        if not fs or not (r.get("exceededTransferLimit") or r.get("properties",{}).get("exceededTransferLimit")): break
    fc={"type":"FeatureCollection","features":feats}
    fn=f"{out}/capa_{i:02d}.geojson"; json.dump(fc,open(fn,"w"),ensure_ascii=False)
    print(i,len(feats),os.path.getsize(fn),"bytes")

#!/usr/bin/env python3
"""Inventario de capas del MapServer ANIDA/argymundo_formterrit (solo lectura)."""
import json, sys, urllib.request, urllib.parse
BASE="https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer"
def get(url):
    with urllib.request.urlopen(url, timeout=60) as r: return json.load(r)
def q(i, **kw):
    p={"f":"json"}; p.update(kw)
    return get(f"{BASE}/{i}/query?"+urllib.parse.urlencode(p))
meta=get(BASE+"?f=json")
out=[]
for l in meta["layers"]:
    i=l["id"]; d=get(f"{BASE}/{i}?f=json")
    cnt=q(i,where="1=1",returnCountOnly="true").get("count")
    out.append(dict(id=i,name=l["name"],geom=l["geometryType"],count=cnt,
        fields=[f["name"] for f in d.get("fields",[])],
        sr=(d.get("extent") or {}).get("spatialReference"),
        maxRecordCount=d.get("maxRecordCount"),
        formats=d.get("supportedQueryFormats"),
        desc=(d.get("description") or "")[:300],
        copyright=d.get("copyrightText"),
        parent=l["parentLayerId"]))
json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else "inventario.json","w"),ensure_ascii=False,indent=1)
for o in out: print(o["id"],o["name"],o["geom"].replace("esriGeometry",""),o["count"],o["fields"])

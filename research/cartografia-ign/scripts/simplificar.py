#!/usr/bin/env python3
"""Simplificación Douglas-Peucker (grados, sin dependencias). Uso: simplificar.py <in_dir> <out_dir> <tol_grados>
Mantiene todas las entidades y atributos; elimina anillos con <4 vértices tras simplificar. Redondea a 4 decimales."""
import json,sys,os,glob,math
def dp(pts,tol):
    n=len(pts)
    if n<3: return pts
    keep=[False]*n; keep[0]=keep[-1]=True; st=[(0,n-1)]
    while st:
        a,b=st.pop(); ax,ay=pts[a]; bx,by=pts[b]; dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy; md=-1; mi=-1
        for i in range(a+1,b):
            px,py=pts[i]
            if L==0: d=(px-ax)**2+(py-ay)**2
            else:
                t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/L)); d=(px-ax-t*dx)**2+(py-ay-t*dy)**2
            if d>md: md,mi=d,i
        if md>tol*tol: keep[mi]=True; st+= [(a,mi),(mi,b)]
    return [p for p,k in zip(pts,keep) if k]
def ring(r,tol,closed):
    s=dp([(x,y) for x,y,*_ in r],tol)
    s=[[round(x,4),round(y,4)] for x,y in s]
    return s if len(s)>=(4 if closed else 2) else None
def geom(g,tol):
    t=g["type"]; c=g["coordinates"]
    if t=="Point": return g
    if t=="LineString":
        r=ring(c,tol,False); return {"type":t,"coordinates":r} if r else None
    if t=="Polygon":
        rs=[ring(r,tol,True) for r in c]; rs=[r for r in rs if r]
        return {"type":t,"coordinates":rs} if rs and rs[0] else None
    if t=="MultiPolygon":
        ps=[]
        for p in c:
            rs=[ring(r,tol,True) for r in p]; rs=[r for r in rs if r]
            if rs and rs[0]: ps.append(rs)
        return {"type":t,"coordinates":ps} if ps else None
inp,out,tol=sys.argv[1],sys.argv[2],float(sys.argv[3]); os.makedirs(out,exist_ok=True)
for fn in sorted(glob.glob(inp+"/capa_*.geojson")):
    d=json.load(open(fn)); fs=[]
    for f in d["features"]:
        g=geom(f["geometry"],tol)
        if g: fs.append({"type":"Feature","properties":{k:v for k,v in f["properties"].items()},"geometry":g})
    o=out+"/"+os.path.basename(fn); json.dump({"type":"FeatureCollection","features":fs},open(o,"w"),ensure_ascii=False,separators=(",",":"))
    print(os.path.basename(fn),len(d["features"]),"->",len(fs),"feat;",round(os.path.getsize(fn)/1e6,2),"->",round(os.path.getsize(o)/1e6,3),"MB")

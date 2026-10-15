#!/usr/bin/env python3
"""Shapefile polígono (tipo 5) + dbf -> GeoJSON simplificado (Douglas-Peucker, sin dependencias).
Uso: shp2geojson.py <base_sin_ext> <salida.geojson> <tol_grados>   (campos del dbf como propiedades)"""
import struct,sys,json,os
sys.path.insert(0,os.path.dirname(__file__))
from leer_dbf import dbf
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
        if md>tol*tol: keep[mi]=True; st+=[(a,mi),(mi,b)]
    return [p for p,k in zip(pts,keep) if k]
def area(r): return sum(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1] for i in range(len(r)-1))/2
def read(base):
    b=open(base+'.shp','rb').read(); p=100; out=[]
    while p<len(b):
        _,cl=struct.unpack('>ii',b[p:p+8]); c=b[p+8:p+8+cl*2]; p+=8+cl*2
        t=struct.unpack('<i',c[:4])[0]
        if t==0: out.append(None); continue
        np_,npt=struct.unpack('<ii',c[36:44]); parts=list(struct.unpack('<%di'%np_,c[44:44+4*np_]))+[npt]
        o=44+4*np_; pts=[struct.unpack('<2d',c[o+16*i:o+16*i+16]) for i in range(npt)]
        out.append([pts[parts[i]:parts[i+1]] for i in range(np_)])
    return out
if __name__=='__main__':
    base,outf,tol=sys.argv[1],sys.argv[2],float(sys.argv[3])
    f,rows=dbf(base+'.dbf'); geoms=read(base); feats=[]; vin=vout=0
    for props,rings in zip(rows,geoms):
        if not rings: continue
        polys=[]
        for r in rings:
            vin+=len(r); s=[[round(x,4),round(y,4)] for x,y in dp(r,tol)]; vout+=len(s)
            if len(s)<4: continue
            if area(s)<=0: polys.append([s])       # horario = exterior (shapefile)
            elif polys: polys[-1].append(s)         # antihorario = agujero
        if polys: feats.append({"type":"Feature","properties":props,"geometry":{"type":"MultiPolygon","coordinates":polys}})
    json.dump({"type":"FeatureCollection","features":feats},open(outf,'w'),ensure_ascii=False,separators=(',',':'))
    print(os.path.basename(base),len(rows),'filas ->',len(feats),'feat; vértices',vin,'->',vout,'; ',round(os.path.getsize(outf)/1e6,2),'MB')

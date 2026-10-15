#!/usr/bin/env python3
"""Hoja de contacto de capas simplificadas (PIL). Uso: contacto.py <dir_simplificado> <salida.png>"""
import json,sys,colorsys,zlib
from PIL import Image,ImageDraw
d=sys.argv[1]
LON0,LON1,LAT0,LAT1=-76.5,-50.5,-56,-11
W,H=360,640
def P(x,y): return ((x-LON0)/(LON1-LON0)*W,(LAT1-y)/(LAT1-LAT0)*H)
panels=[("1955 (capa 1)",[1]),("1943 (capa 3)",[3]),("1884 (capa 5)",[5]),("1852-61 (capa 11)+dominio ind. (10)",[11,10]),("1825 (capa 13)",[13]),("1820 (capa 15)",[15]),("1782 (capa 18)",[18]),("capa 10 sola",[10])]
sheet=Image.new("RGB",(W*4,(H+20)*2),"white")
for n,(title,ls) in enumerate(panels):
    im=Image.new("RGB",(W,H+20),"white"); dr=ImageDraw.Draw(im); dr.text((4,3),title,fill="black")
    for l in ls:
        for f in json.load(open(f"{d}/capa_{l:02d}.geojson"))["features"]:
            nm=str(f["properties"].get("Detalle") or f["properties"].get("Nombre") or f["properties"].get("FNA") or "")
            h=(zlib.crc32(nm.encode())%360)/360
            col=tuple(int(c*255) for c in colorsys.hsv_to_rgb(h,0.35,0.95))
            g=f["geometry"]; polys=g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
            for p in polys:
                pts=[(a,b+20) for a,b in (P(*c) for c in p[0])]
                if l==10: dr.line(pts+[pts[0]],fill=(200,0,0),width=2)
                else: dr.polygon(pts,fill=col,outline=(70,70,70))
    sheet.paste(im,((n%4)*W,(n//4)*(H+20)))
sheet.save(sys.argv[2]); print("ok")

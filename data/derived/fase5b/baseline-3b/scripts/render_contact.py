#!/usr/bin/env python3
"""Hoja de contacto de las 10 capas (PIL) para inspección visual. Salida: data/derived/validation/contact_sheet.png"""
import json,os,sys,colorsys
sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image,ImageDraw
from common import LAYERS,DERIVED,CUTS
W,H=300,560
LON0,LON1,LAT0,LAT1=-74.5,-52.5,-56,-21
def P(x,y): return ((x-LON0)/(LON1-LON0)*W,(LAT1-y)/(LAT1-LAT0)*(H-20)+18)
sheet=Image.new('RGB',(W*5,H*2),'white')
for n,y in enumerate(CUTS):
    im=Image.new('RGB',(W,H),'white'); dr=ImageDraw.Draw(im); dr.text((4,2),str(y),fill='black')
    for f in json.load(open(os.path.join(LAYERS,f'{y}.geojson')))['features']:
        h=(int(f['properties']['prov_cod'] or 0)*0.137)%1
        col=tuple(int(c*255) for c in colorsys.hsv_to_rgb(h,0.45,0.92))
        g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for p in polys:
            pts=[P(*c[:2]) for c in p[0]]
            if all(-20<x<W+20 and -20<yy<H+20 for x,yy in pts[:1]): dr.polygon(pts,fill=col,outline=(80,80,80))
    sheet.paste(im,((n%5)*W,(n//5)*H))
out=os.path.join(DERIVED,'validation','contact_sheet.png'); sheet.save(out); print(out)

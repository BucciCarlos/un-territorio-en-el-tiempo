#!/usr/bin/env python3
"""Comparación visual de incidencias: fuente, 3B y 5B a igual encuadre (PIL)."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from shapely.geometry import shape
from common import ROOT,DERIVED,read_json
from geomio import read_cut
from geometry_quality import parts
out=Path(DERIVED)/'fase5b';base=out/'baseline-3b'
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font=ImageFont.truetype(fontpath,16);small=ImageFont.truetype(fontpath,12)
cases=[(1960,'1960-02021'),(1960,'1960-06153'),(1895,'1895-02015')]
w,h=360,310;image=Image.new('RGB',(w*3,h*3+60),'white');dr=ImageDraw.Draw(image)
for row,(year,fid) in enumerate(cases):
 fc=read_json(f'{ROOT}/layers/{year}.geojson')['features'];f=next(x for x in fc if x['id']==fid);g=shape(f['geometry'])
 old=shape(next(x for x in read_json(base/f'layers/{year}.geojson')['features'] if x['id']==fid)['geometry'])
 rep=read_json(f'{DERIVED}/validation/layer_{year}.json');idx=next(u['idx_original'] for u in rep['unidades'] if u['id']==fid)
 ref=read_cut(year)['records'][idx]['geom'];x0,y0,x1,y1=ref.bounds;scale=min((w-45)/(x1-x0),(h-80)/(y1-y0))
 def project(c,col):return (col*w+w/2+(c[0]-(x0+x1)/2)*scale,row*h+55+(h-75)/2-(c[1]-(y0+y1)/2)*scale)
 for col,(geom,label,color) in enumerate([(ref,'Fuente',(210,220,225)),(old,'Fase 3B',(245,190,190)),(g,'Fase 5B',(170,215,240))]):
  dr.text((col*w+12,row*h+4),f"{f['properties']['nombre']} · {year}",fill='black',font=font)
  dr.text((col*w+12,row*h+27),label,fill='black',font=small)
  for poly in parts(geom):
   dr.polygon([project(c,col) for c in poly.exterior.coords],fill=color,outline=(30,80,140))
   for ring in poly.interiors:dr.polygon([project(c,col) for c in ring.coords],fill='white')
  for poly in parts(ref):dr.line([project(c,col) for c in poly.exterior.coords],fill=(30,30,30),width=1)
  dr.rectangle((col*w,row*h,(col+1)*w-1,(row+1)*h-1),outline=(200,200,200))
dr.text((12,h*3+5),'Contorno negro: fuente. Igual encuadre en cada fila; dibujo en lon/lat, sin medir distancias.',fill='black',font=small)
dr.text((12,h*3+23),'Rodríguez, G. M. / CEUR-CONICET · v2026v2 · hdl.handle.net/11336/149867 · CC BY 2.5 AR',fill='black',font=small)
dr.text((12,h*3+41),'Cambios: generalización/redondeo, ver FASE5B.md. No aprueba revisión histórica ni publicación.',fill='black',font=small)
image.save(out/'comparacion-prioritaria.png');print(out/'comparacion-prioritaria.png')

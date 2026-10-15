#!/usr/bin/env python3
import json,sys,colorsys
from PIL import Image,ImageDraw
W,H=330,640
files=sys.argv[2:]; out=Image.new('RGB',(W*len(files),H),'white')
def P(x,y): return ((x+74)/(21)*(W-10)+5,(-21.5-y)/(34)*(H-30)+25)
for i,fn in enumerate(files):
    im=Image.new('RGB',(W,H),'white'); dr=ImageDraw.Draw(im); dr.text((6,5),fn.split('deptos_')[-1][:-8],fill='black')
    for f in json.load(open(fn))['features']:
        h=(int(f['properties']['PROV_COD'] or 0)*0.137)%1
        col=tuple(int(c*255) for c in colorsys.hsv_to_rgb(h,0.45,0.92))
        for p in f['geometry']['coordinates']:
            pts=[P(*c) for c in p[0]]
            if all(-50<x<W+50 and -50<y<H+50 for x,y in pts[:1]): dr.polygon(pts,fill=col,outline=(70,70,70))
    out.paste(im,(i*W,0))
out.save(sys.argv[1])

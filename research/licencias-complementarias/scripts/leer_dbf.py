#!/usr/bin/env python3
"""Lector mínimo de .dbf (dBase III) y de cabecera .shp, sin dependencias. Uso: leer_dbf.py <carpeta> [muestra_filas]"""
import struct,sys,glob,os,collections
def dbf(fn):
    b=open(fn,'rb').read(); n,hl,rl=struct.unpack('<xxxxIHH',b[:12]); fields=[]; p=32
    while b[p]!=0x0D:
        name=b[p:p+11].split(b'\0')[0].decode('latin1'); typ=chr(b[p+11]); ln=b[p+16]; fields.append((name,typ,ln)); p+=32
    rows=[]; 
    for i in range(n):
        r=b[hl+i*rl:hl+(i+1)*rl]; off=1; d={}
        for name,typ,ln in fields:
            v=r[off:off+ln]; off+=ln
            try: d[name]=v.decode('cp1252').strip()
            except: d[name]=v.decode('latin1').strip()
        rows.append(d)
    return fields,rows
def shphead(fn):
    b=open(fn,'rb').read(100); st=struct.unpack('<i',b[32:36])[0]; bb=struct.unpack('<4d',b[36:68]); return st,bb
if __name__=='__main__':
    d=sys.argv[1]; k=int(sys.argv[2]) if len(sys.argv)>2 else 3
    for fn in sorted(glob.glob(d+'/*.dbf')):
        f,r=dbf(fn); base=os.path.basename(fn)[:-4]
        try: st,bb=shphead(fn[:-4]+'.shp')
        except Exception as e: st,bb=None,None
        print('==',base,len(r),'filas | shapeType',st,'| bbox',[round(x,2) for x in bb] if bb else None)
        print('   campos:',[(a,t,l) for a,t,l in f])
        for x in r[:k]: print('   ',x)

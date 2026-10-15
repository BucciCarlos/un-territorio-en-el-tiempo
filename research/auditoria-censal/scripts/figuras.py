#!/usr/bin/env python3
"""Mapas comparativos medidos en LAEA local; artefactos PNG/SVG, sin tocar 3B."""
import os
from pathlib import Path
import json
import zipfile
import sys
OUT=Path(__file__).resolve().parents[1]
os.environ['MPLCONFIGDIR']=str(OUT/'.matplotlib')
sys.path.insert(0,str(OUT/'.deps'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as Patch, Patch as LegendPatch
from shapely.geometry import shape
from shapely.ops import transform
from pyproj import Transformer,CRS
from auditar import ROOT,ZIP,CUTS,read_zip,parts,valid

def paint(ax,g,**kw):
    for p in parts(g):
        ax.add_patch(Patch(list(p.exterior.coords),closed=True,**kw))

def main():
    cases=[(1960,'1960-02021'),(1960,'1960-06153'),(1895,'1895-02015')]
    fig,axes=plt.subplots(1,3,figsize=(13.2,5.1))
    with zipfile.ZipFile(ZIP) as z:
        for ax,(year,ident) in zip(axes,cases):
            report=json.loads((OUT/f'evidencia/corte-{year}.json').read_text())
            metric=next(r for r in report['units'] if r['id']==ident)
            record=read_zip(z,CUTS[year])[metric['row']];source=valid(record['geom'])
            feature=next(f for f in json.loads((ROOT/f'data/layers/{year}.geojson').read_text())['features'] if f['id']==ident)
            target=shape(feature['geometry']);c=source.centroid
            tr=Transformer.from_crs(4326,CRS.from_proj4(f'+proj=laea +lat_0={c.y} +lon_0={c.x} +datum=WGS84 +units=m'),always_xy=True)
            a=transform(tr.transform,source);b=transform(tr.transform,target)
            paint(ax,a,facecolor='#dcebf8',edgecolor='#205c91',linewidth=1.4)
            paint(ax,b,facecolor='#e5923755',edgecolor='#ab4a08',linewidth=1.6,hatch='///')
            xmin,ymin,xmax,ymax=a.union(b).bounds
            pad=max(xmax-xmin,ymax-ymin)*0.1
            ax.set_xlim(xmin-pad,xmax+pad);ax.set_ylim(ymin-pad,ymax+pad);ax.set_aspect('equal')
            ax.set_title(f"{metric['name']} · {year}\n{ident}",fontsize=11)
            ax.set_xlabel('Metros desde el centro local',fontsize=9)
            ax.grid(alpha=.18);ax.tick_params(labelsize=8)
            ax.text(.02,-.22,f"Fuente: {metric['source_area_km2']:.3f} km²\n3B: {metric['derived_area_km2']:.3f} km²  ({metric['net_area_pct']:+.1f} %)\nCobertura de la forma fuente: {metric['source_coverage_pct']:.1f} %",
                    transform=ax.transAxes,fontsize=10,va='top')
    fig.suptitle('Generalización local: la validez geométrica no garantiza conservación de la forma',fontsize=13,y=.98)
    fig.legend(handles=[LegendPatch(facecolor='#dcebf8',edgecolor='#205c91',label='Reconstrucción original CONICET'),
                        LegendPatch(facecolor='#e5923755',edgecolor='#ab4a08',hatch='///',label='Derivado 3B, intervalo 500 m')],
               loc='upper center',bbox_to_anchor=(.5,.92),ncol=2,frameon=False,fontsize=10)
    fig.subplots_adjust(top=.78,bottom=.29,wspace=.3,left=.06,right=.98)
    fig.text(.06,.035,'Auditoría 4B · Fuente: Rodríguez (2022; v2026v2), CEUR-CONICET · Comparación técnica, sin validación histórica humana.',fontsize=8)
    fig.text(.06,.008,'Fuente: hdl.handle.net/11336/149867 · CC BY 2.5 AR: creativecommons.org/licenses/by/2.5/ar/ · Cambio: proyección LAEA y comparación de derivados.',fontsize=7.5)
    folder=OUT/'figuras';folder.mkdir(exist_ok=True)
    fig.savefig(folder/'comparacion-unidades-pequenas.png',dpi=160)
    fig.savefig(folder/'comparacion-unidades-pequenas.svg')
    plt.close(fig)

if __name__=='__main__':main()

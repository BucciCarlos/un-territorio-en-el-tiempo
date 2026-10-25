#!/usr/bin/env python3
"""Cotejo externo de Capas SIG IGN; no incorpora vectores a la aplicación ni concede aprobación."""
import argparse, datetime, hashlib, json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
REPO=Path(__file__).resolve().parents[2]
LAYERS=['provincia','pais','linea_de_limite_FA004','linea_de_limite_070111']
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',required=True);args=p.parse_args()
 out=Path(args.out).expanduser().resolve()
 if out==REPO or REPO in out.parents:raise ValueError('La adquisición de investigación debe permanecer fuera del repositorio')
 out.mkdir(parents=True,exist_ok=True);manifest=[]
 def get(name,url,geo=False):
  path=out/name;headers={}
  if not path.exists():
   with urlopen(url,timeout=75) as r:body=r.read();headers={k:r.headers.get(k) for k in ['Content-Type','Last-Modified','ETag']}
   if geo:
    d=json.loads(body)
    if d.get('type')!='FeatureCollection' or len(d['features'])!=d.get('totalFeatures',d.get('numberMatched')):raise ValueError('Respuesta incompleta o inesperada: '+name)
   path.write_bytes(body)
  body=path.read_bytes();entry={'file':name,'url':url,'sha256':hashlib.sha256(body).hexdigest(),'bytes':len(body),'acquiredAtUTC':datetime.datetime.fromtimestamp(path.stat().st_mtime,datetime.timezone.utc).isoformat()}
  if headers:entry['responseHeaders']=headers
  manifest.append(entry);print(name,len(body),flush=True)
 for layer in LAYERS:
  q=urlencode({'service':'WFS','version':'1.0.0','request':'GetFeature','typeName':'ign:'+layer,'outputFormat':'application/json','srsName':'EPSG:4326','maxFeatures':50000})
  get(layer+'.geojson','https://wms.ign.gob.ar/geoserver/ign/ows?'+q,True)
  q=urlencode({'service':'WFS','version':'1.0.0','request':'DescribeFeatureType','typeName':'ign:'+layer})
  get(layer+'-schema.xml','https://wms.ign.gob.ar/geoserver/ign/ows?'+q)
  if layer!='linea_de_limite_070111':get(layer+'-metadata.pdf','https://www.ign.gob.ar/capas-sig/metadata/'+layer+'.pdf')
 get('condiciones.html','https://www.ign.gob.ar/descargas/tyc1.html')
 get('catalogo.html','https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG')
 # Caché: no borrar un manifiesto anterior con las cabeceras que no cambian al releer los archivos.
 old=out/'adquisicion.json'
 if old.exists():
  previous={a['file']:a for a in json.loads(old.read_text())['files']}
  for a in manifest:
   prev=previous.get(a['file'],{})
   if prev.get('sha256')==a['sha256'] and 'responseHeaders' in prev:a.setdefault('responseHeaders',prev['responseHeaders'])
 old.write_text(json.dumps({'files':manifest,'verifiedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'IGN Capas SIG / WFS ign','publicable':False,'note':'Snapshot de cotejo; fecha de adquisición no acredita edición o vigencia histórica'},ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()

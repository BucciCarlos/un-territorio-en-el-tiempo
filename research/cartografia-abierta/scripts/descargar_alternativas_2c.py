#!/usr/bin/env python3
"""Fuentes primarias adicionales congeladas; escritura solo bajo ROOT."""
import concurrent.futures, hashlib, json, urllib.request
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[1]
COMMIT='5f433377139a6eeaeacbdc894b70f8805b72c8b5'
SOURCES={
 'evidencia/2c-loc-page-1856.json':'https://www.loc.gov/item/2018588033/?fo=json',
 'evidencia/2c-loc-parish-1839.json':'https://www.loc.gov/item/62057360/?fo=json',
 'evidencia/2c-cnig-ba-1867.html':'https://www.ign.es/web/catalogo-cartoteca/resources/html/001508.html',
 'evidencia/2c-cnig-ba-descarga.html':'https://centrodedescargas.cnig.es/CentroDescargas/busquedaIdProductor.do?idProductor=T0001508&Serie=CAANT',
 'evidencia/2c-cnig-licencia.pdf':'https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf',
 'evidencia/2c-cshapes.html':'https://icr.ethz.ch/data/cshapes/',
 'evidencia/2c-ohm-copyright.html':'https://www.openhistoricalmap.org/copyright',
 'evidencia/2c-cliopatria-LICENSE.md':f'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/{COMMIT}/LICENSE.md',
 'evidencia/2c-cliopatria-README.md':f'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/{COMMIT}/README.md',
 'datos/originales/cliopatria-'+COMMIT+'.geojson.zip':f'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/{COMMIT}/cliopatria.geojson.zip',
 'evidencia/2c-cliopatria-articulo.pdf':'https://escholarship.org/content/qt21t5k2gq/qt21t5k2gq.pdf',
 'evidencia/2c-indec-departamentos.html':'https://geonode.indec.gob.ar/layers/geonode%3Adepartamentos/metadata_detail',
 'evidencia/2c-santafe-idesf.html':'https://www.santafe.gov.ar/idesf/geoportal/paginas/la-idesf',
 'evidencia/2c-sedici-politicas.html':'https://sedici.unlp.edu.ar/pages/politicas',
 'evidencia/2c-bn-servicios.html':'https://www.bn.gov.ar/biblioteca/servicios/online',
}
def fetch(item):
 rel,url=item;p=ROOT/rel;p.parent.mkdir(parents=True,exist_ok=True)
 result={'file':rel,'url':url,'retrieved_at':datetime.now(timezone.utc).isoformat()}
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'contarcondatos2-research/2C'}),timeout=45) as response:
   data=response.read();result.update(status=response.status,final_url=response.url,headers={k:v for k,v in response.headers.items() if k.lower() in {'content-type','last-modified','content-length','etag'}})
  digest=hashlib.sha256(data).hexdigest()
  if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()!=digest:
   raise ValueError('La copia local cambió; preservar y revisar')
  p.write_bytes(data);result.update(bytes=len(data),sha256=digest)
 except Exception as e:result['error']=str(e)
 print(rel,result.get('status'),result.get('bytes'),result.get('error'),flush=True)
 return result
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex: results=list(ex.map(fetch,SOURCES.items()))
 (ROOT/'evidencia/2c-descargas-alternativas.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')

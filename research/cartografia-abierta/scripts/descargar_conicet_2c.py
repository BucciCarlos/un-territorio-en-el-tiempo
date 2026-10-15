#!/usr/bin/env python3
"""Adquiere solo el ZIP CONICET validado, rechaza cambios de versión."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib,json,urllib.request
ROOT=Path(__file__).resolve().parents[1]
URL='https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y'
SHA='5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594'
def main():
 dst=ROOT/'datos/originales/Base_deptos_1869-2022.zip';dst.parent.mkdir(parents=True,exist_ok=True)
 if dst.exists():
  assert hashlib.sha256(dst.read_bytes()).hexdigest()==SHA, 'Original existente diferente: no sobrescribir'
  print('Original verificado',dst.stat().st_size,SHA);return
 part=dst.with_suffix('.zip.2c-partial')
 with urllib.request.urlopen(urllib.request.Request(URL,headers={'User-Agent':'contarcondatos2-research/2C'}),timeout=60) as r, part.open('wb') as f:
  status=r.status;final_url=r.url;headers={k:v for k,v in r.headers.items() if k.lower() in {'content-type','content-length','last-modified','etag'}}
  while block:=r.read(1024*1024):f.write(block)
 digest=hashlib.sha256(part.read_bytes()).hexdigest()
 if digest!=SHA:raise ValueError('ZIP remoto cambió; revisar versión y permisos; no preparar. SHA-256: '+digest)
 part.replace(dst)
 record={'url':URL,'final_url':final_url,'status':status,'sha256':digest,'bytes':dst.stat().st_size,'retrieved_at':datetime.now(timezone.utc).isoformat(),'headers':headers,'file':str(dst.relative_to(ROOT))}
 (ROOT/'evidencia/2c-descarga-conicet.json').write_text(json.dumps(record,indent=2)+'\n')
 print('Descargado',dst.stat().st_size,digest)
if __name__=='__main__':main()

#!/usr/bin/env python3
"""GET de metadatos públicos; no consulta features ni descarga geometrías."""
import hashlib,json,urllib.request,sys
from pathlib import Path
P=Path(__file__).resolve().parents[1]
URLS={
 'serie-colonial.json':'https://ide.ign.gob.ar/portal/sharing/rest/content/items/5393bd3b9ed24669942f16754406b453/data?f=pjson',
 'serie-independencia.json':'https://ide.ign.gob.ar/portal/sharing/rest/content/items/109b905477bd48c59494e8a05a5a7734/data?f=pjson',
 'anida-webmap.json':'https://ide.ign.gob.ar/portal/sharing/rest/content/items/d4f99d2cf482492da17d5746bf966eaa/data?f=pjson',
 'anida-servicio.json':'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer?f=pjson',
 'anida-capa18-metadatos.json':'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/18?f=pjson',
 'anida-metadata.xml':'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/info/metadata',
 'mapjournal-item.json':'https://ide.ign.gob.ar/portal/sharing/rest/content/items/317955464b3b4b228fec815faeba7908?f=pjson',
 'mapjournal-data.json':'https://ide.ign.gob.ar/portal/sharing/rest/content/items/317955464b3b4b228fec815faeba7908/data?f=pjson',
 'anida-footer.html':'https://anida.ign.gob.ar/components/footer.html',
 'hgis-provinces.json':'https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId=doi:10.7910/DVN/RV4LTY',
 'hgis-basemaps.json':'https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId=doi:10.7910/DVN/HZJGKA',
 'hgis-treatylines.json':'https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId=doi:10.7910/DVN/CN5MBG',
}
selected=set(sys.argv[1:]) or set(URLS)
old=json.loads((P/'recursos/manifest.json').read_text())['archivos'] if (P/'recursos/manifest.json').exists() else []
records=[r for r in old if r['archivo'].split('/')[-1] not in selected]
for name,url in URLS.items():
 if name not in selected:continue
 r=dict(archivo='recursos/'+name,url=url,fechaConsulta='2026-10-15',publicable=False,alcance='Metadatos para auditoría; no licencia de redistribución asumida.')
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'CartographicResearch/6N (metadata only)'}),timeout=20) as res:
   raw=res.read(4_000_001);r.update(status=res.status,urlFinal=res.url)
  if len(raw)>4_000_000:raise ValueError('Metadatos superan límite de captura')
  (P/r['archivo']).write_bytes(raw);r.update(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),resultado='capturado')
 except Exception as e:r.update(resultado='no_capturado',error=type(e).__name__+': '+str(e))
 records.append(r);print(name,r['resultado'])
(P/'recursos/manifest.json').write_text(json.dumps(dict(publicable=False,nota='Solo metadatos/avisos. No se capturan límites ni imágenes ANIDA. Los binarios no se relicencian.',archivos=records),ensure_ascii=False,indent=2)+'\n')

#!/usr/bin/env python3
"""Control offline de integridad y límites de dictamen; no certifica historia ni derechos."""
import csv,hashlib,io,json,sys
from pathlib import Path
P=Path(__file__).resolve().parents[1];ROOT=P.parents[2]
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def rows(p):return list(csv.DictReader(io.StringIO(p.read_text())))
def ensure(ok,msg):
 if not ok:raise ValueError(msg)
def validar_matriz(rs,sources):
 ensure(len(rs)==20 and len({r['id'] for r in rs})==20,'Cobertura de matriz')
 for r in rs:
  ensure(r['publicable']=='false' and r['aprobacion_humana']=='pendiente','Estado promovido')
  ensure(all(r[k] for k in ['periodo','capa_necesaria','fuente_candidata','categoria','estado_verificacion','licencia_permiso','precision','integracion_inmediata','pendientes']),'Fila incompleta')
  ensure(set(r['fuente_candidata'].split(' | '))<=sources,'Fuente no identificada')
  ensure(r['integracion_inmediata'] in {'no','no_por_bloqueo','tras_preparacion_tecnica','tecnica_existente_revision_pendiente'},'Integración indebidamente habilitada')
 ensure(next(r for r in rs if r['id']=='TN1884')['integracion_inmediata']=='no_por_bloqueo','1884 no debe habilitarse')
 ensure(all(r['integracion_inmediata']=='no' for r in rs if r['id'].startswith('IND-')),'Área indígena promovida sin validación')
def validar_mejoras(d):
 ms=d['observaciones'];ensure(d['publicable'] is False,'Observaciones publicables')
 ensure(len(ms)==10 and {m['id'] for m in ms}=={f'N{i:02d}' for i in range(1,11)},'Diez observaciones exactas')
 for m in ms:
  ensure(m['publicable'] is False and m['prioridad'] in {'P0','P1','P2'},'Estado o prioridad')
  ensure(all(m.get(k) for k in ['titulo','problema','evidencia','recomendacion','riesgo','coste_estimado','viabilidad_cierre']),'Observación incompleta')
def validar_hgis(ds):
 for d in ds:
  ensure(d.get('status')=='OK','Metadato HGIS no disponible')
  ensure(d['data']['latestVersion']['termsOfUse'].strip().rstrip('/')=='https://creativecommons.org/licenses/by-nc-sa/4.0','No promover licencia de dataset HGIS')
def sin_features(x):
 if isinstance(x,dict):
  if x.get('type') in {'Feature','FeatureCollection'} or x.get('features'):return False
  return all(sin_features(v) for v in x.values())
 if isinstance(x,list):return all(sin_features(v) for v in x)
 return True

def ejecutar():
 checks=[]
 def check(name,fn):fn();checks.append(name)
 inputs=load(P/'insumos.sha256.json')
 check('102 insumos/capturas conservados',lambda:ensure(len(inputs['archivos'])==102 and all(sha(ROOT/r['ruta'])==r['sha256'] for r in inputs['archivos']),'Deriva de antecedentes'))
 sources=rows(P/'fuentes.csv');matrix=rows(P/'matriz-capas-historicas.csv')
 check('Fuentes identificadas y lecturas no uniformizadas',lambda:ensure(len({r['id'] for r in sources})==len(sources) and all(r['publicable']=='false' and r['lectura'] and r['localizador'] for r in sources),'Registro de fuentes incompleto'))
 check('20 filas y ausencia de autorizaciones cartográficas',lambda:validar_matriz(matrix,{r['id'] for r in sources}))
 check('Diez recomendaciones con problema/evidencia/riesgo/coste',lambda:validar_mejoras(load(P/'observaciones.json')))
 summary=load(P/'resumen.json')
 check('Conteos de límites y áreas nuevas no promovidos',lambda:ensure(summary['capasPoliticasHistoricasNuevasListas']==summary['areasIndigenasValidadas']==summary['capas1884Habilitadas']==0 and summary['publicable'] is False and summary['publicationApproved'] is False,'Resumen promueve disponibilidad'))
 visual=load(P/'evidencia-visual.json')['capturas']
 check('Cinco capturas 6J vistas y conservadas',lambda:ensure(len(visual)==5 and {v['id'] for v in visual}=={'V1','V2','V3','V4','V5'} and all(sha(ROOT/v['ruta'])==v['sha256'] and v['publicable'] is False for v in visual),'Captura alterada o ausente'))
 snap=load(P/'instantanea-codigo.json')
 check('Instantánea de seis archivos de código íntegra',lambda:ensure(len(snap['archivos'])==6 and all(hashlib.sha256(r['texto'].encode()).hexdigest()==r['sha256'] and r['publicable'] is False for r in snap['archivos']),'Instantánea alterada'))
 manifest=load(P/'recursos/manifest.json')
 check('Manifiesto de doce consultas, once capturadas',lambda:ensure(len(manifest['archivos'])==12 and sum(r['resultado']=='capturado' for r in manifest['archivos'])==11,'Manifest incompleto'))
 check('Hashes de metadatos y errores de acceso preservados',lambda:ensure(all(r['publicable'] is False and ((sha(P/r['archivo'])==r['sha256']) if r['resultado']=='capturado' else bool(r.get('error'))) for r in manifest['archivos']),'Metadatos cambiaron'))
 metadata=[]
 for r in manifest['archivos']:
  if r['resultado']=='capturado' and r['archivo'].endswith('.json'):metadata.append(load(P/r['archivo']))
 check('Sin features en metadatos guardados',lambda:ensure(all(sin_features(d) for d in metadata),'Se capturaron features'))
 check('Sin consultas de extracción de geometría',lambda:ensure(all('/query' not in r['url'] and 'returnGeometry' not in r['url'] and '/export' not in r['url'] for r in manifest['archivos']),'Consulta de geometría inesperada'))
 check('HGIS: tres conjuntos específicos conservan NC-SA',lambda:validar_hgis([load(P/'recursos'/n) for n in ['hgis-provinces.json','hgis-basemaps.json','hgis-treatylines.json']]))
 app=load(P/'recursos/mapjournal-item.json');webmap=load(P/'recursos/anida-webmap.json');layer=load(P/'recursos/anida-capa18-metadatos.json')
 check('Cadena ANIDA y capa 18 identificadas',lambda:ensure(app['id']=='317955464b3b4b228fec815faeba7908' and app['owner']=='anida_ign' and any('ANIDA/argymundo_formterrit/MapServer' in l.get('url','') for l in webmap['operationalLayers']) and layer['id']==18 and layer['geometryType']=='esriGeometryPolygon','Cadena de procedencia incompleta'))
 check('Aviso NC-ND y ausencia de licencia alternativa de app',lambda:ensure('https://creativecommons.org/licenses/by-nc-nd/4.0/' in (P/'recursos/anida-footer.html').read_text() and not app.get('licenseInfo'),'Aviso o metadato cambió'))
 check('Sin capas/imágenes nuevas en entrega',lambda:ensure(not any(f.suffix.lower() in {'.geojson','.shp','.gpkg','.png','.jpg','.jpeg','.webp','.svg'} for f in P.rglob('*') if f.is_file()),'Geometría/imagen nueva inesperada'))
 check('Seis entregables textuales presentes',lambda:ensure(all((P/n).exists() and len((P/n).read_text())>2000 for n in ['INFORME-6N.md','auditoria-ign-anida.md','presencia-indigena.md','diez-mejoras-prioritarias.md','riesgos-derechos.md']) and (P/'validaciones.md').exists(),'Entrega incompleta'))
 delivery=load(P/'entrega.sha256.json')
 check('Integridad de artefactos de 6N',lambda:ensure(all(sha(P/r['ruta'])==r['sha256'] for r in delivery['archivos']),'Deriva de entrega'))
 drift=[r['ruta'] for r in snap['archivos'] if not (ROOT/r['ruta']).exists() or sha(ROOT/r['ruta'])!=r['sha256']]
 result=dict(estado='PASS',publicable=False,publicationApproved=False,naturaleza='Integridad y trazabilidad; no verdad histórica, autorización ni certificación jurídica.',cantidadComprobaciones=len(checks),comprobaciones=checks,codigoConcurrenteDiferente=drift,notaCodigo='Cambios concurrentes se informan; la instantánea y capturas no certifican la versión final de 6M.')
 (P/'validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':
 try:ejecutar()
 except (ValueError,KeyError,OSError,StopIteration) as e:print('FAIL: '+str(e),file=sys.stderr);sys.exit(1)

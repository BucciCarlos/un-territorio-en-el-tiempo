#!/usr/bin/env python3
"""Valida integridad y trazabilidad; NO verifica verdad histórica ni concede permisos."""
import csv,hashlib,json,sys,io
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4]; P=Path(__file__).resolve().parents[1]
CLASSES={'preparada_revision','correccion_concreta','fuente_adicional','excluir_bloqueo'}
def ensure(ok,message):
 if not ok: raise ValueError(message)
def load(path): return json.loads(path.read_text())
def getpointer(value,pointer):
 for part in pointer.lstrip('/').split('/'):
  value=value[int(part)] if isinstance(value,list) else value[part.replace('~1','/').replace('~0','~')]
 return value

def validar_filas(rows,scenes,geo):
 ids=[r['id'] for r in rows]; expected=[s['id'] for s in scenes]
 ensure(len(ids)==30 and len(set(ids))==30 and set(ids)==set(expected),'Cobertura exacta de 30 escenas')
 si={s['id']:s for s in scenes}; gi={s['id']:s for s in geo['escenas']}
 for r in rows:
  sid=r['id'];s=si[sid]; g=gi[sid]
  ensure(r['publicable']=='false' and r['aprobacion_humana']=='pendiente','Estados pendientes: '+sid)
  ensure(r['clasificacion'] in CLASSES,'Clase desconocida: '+sid)
  ensure(r['prioridad'] in {'P0','P1','P2'},'Prioridad desconocida: '+sid)
  ensure(r['titulo']==s['title'] and r['fecha_6g']==s['date']['display'],'Identidad/fecha original: '+sid)
  ensure(r['clase_geografica_principal_6i']==g['clasePrincipal'],'Clase geográfica no preservada: '+sid)
  ensure(r['destinos_6i']==' | '.join(g['localizacionesCandidatas']),'Destinos alterados: '+sid)
  ensure(r['eventos_sin_coordenada_6i']==' | '.join(g['eventosSinCoordenada']),'Pendientes geográficos alterados: '+sid)
  ensure(r['referencias_eventos']==' | '.join(e['package']+':'+e['id'] for e in s['eventRefs']),'Referencias alteradas: '+sid)
  ensure(all(r.get(k,'').strip() for k in ['hallazgo','decision_humana_propuesta','texto_minimo_propuesto_no_aprobado','derechos_y_restricciones','limite_precision','localizadores_repositorio','alcance_dictamen']),'Dictamen incompleto: '+sid)

def validar_bibliografia(raw,fixed,inc):
 ensure(len(raw[0])==12 and len(raw)==23,'Cabecera y 22 registros 6C')
 ensure(fixed[0]==raw[0]+['publicable','estado_propuesta'],'Cabecera de propuesta')
 ensure(len(fixed)==len(raw),'Cantidad bibliográfica alterada')
 changed=[]
 for n,(a,b) in enumerate(zip(raw[1:],fixed[1:]),2):
  original=list(a)
  if a[0]=='S04': a=a[:6]+[','.join(a[6:9])]+a[9:]
  elif a[0]=='S06': a=a[:1]+[','.join(a[1:3])]+a[3:]
  elif a[0]=='S17': a=a[:5]+[','.join(a[5:7])]+a[7:]
  elif len(a)==13: a=a[:6]+[','.join(a[6:8])]+a[8:]
  ensure(b==a+['false','pendiente_revision_humana'],'Reconstrucción alterada: '+a[0])
  if a!=original: changed.append((a[0],n,len(original)))
 ensure([tuple((x['id'],x['linea_original'],x['campos_originales'])) for x in inc['incidencias']]==changed and len(changed)==10,'Incidencias incompletas')

def validar_traza(trace,scenes):
 expected={e['package']+':'+e['id'] for s in scenes for e in s['eventRefs']}
 ensure(trace['publicable'] is False,'Traza no publicable')
 ensure(len(trace['eventos'])==len(expected)==97,'Cobertura de 97 registros')
 ensure({x['clave'] for x in trace['eventos']}==expected,'Identidades de traza')
 for e in trace['eventos']:
  path,ptr=e['localizador'].split('#',1)
  ensure(getpointer(load(ROOT/path),ptr)==e['registroOriginal'],'Registro original modificado: '+e['clave'])
  ss=[s['id'] for s in scenes if e['clave'] in {r['package']+':'+r['id'] for r in s['eventRefs']}]
  ensure(e['escenas']==ss,'Uso narrativo de registro incorrecto')
 dup=[{'clave':e['clave'],'escenas':e['escenas'],'interpretacion':'Reutilización narrativa; no contar como hechos independientes.'} for e in trace['eventos'] if len(e['escenas'])>1]
 ensure(trace['duplicaciones']==dup,'Duplicaciones no preservadas')

def validar_fuentes(sources,scenes):
 expected={e['package']+':'+sid for s in scenes for e in s['eventRefs'] for sid in e['sourceIds']}
 ensure(sources['publicable'] is False,'Fuentes pendientes')
 ensure(len(sources['fuentes'])==len(expected)==113,'Cobertura de 113 fichas')
 ensure({s['clave'] for s in sources['fuentes']}==expected,'Identidades de fuentes')
 ensure(sources['fichasAusentes']==[],'Fichas faltantes')
 for s in sources['fuentes']:
  ensure(s['lecturaNueva6K'] is False and s['fichaDeclarada'] is not None,'Lectura indebidamente promovida')

def ejecutar():
 checks=[]
 def check(name,fn): fn(); checks.append(name)
 ins=load(P/'insumos.sha256.json')
 check('52 huellas de insumos conservadas',lambda:ensure(len(ins['archivos'])==52 and all(hashlib.sha256((ROOT/e['ruta']).read_bytes()).hexdigest()==e['sha256'] for e in ins['archivos']),'Deriva de insumos'))
 old=load(ROOT/'research/ampliacion-concurso/6I-georreferenciacion/insumos.sha256.json')
 check('18 huellas heredadas de 6I coincidentes',lambda:ensure(len(old['archivos'])==18 and all(hashlib.sha256((ROOT/e['ruta']).read_bytes()).hexdigest()==e['sha256'] for e in old['archivos']),'Deriva respecto de 6I'))
 g=load(ROOT/'research/ampliacion-concurso/6G-direccion-narrativa/cronologia-maestra.json'); scenes=g['scenes']+g['malvinasNestedScenes']
 geo=load(ROOT/'research/ampliacion-concurso/6I-georreferenciacion/escenas-geograficas.json')
 rows=list(csv.DictReader(io.StringIO((P/'auditoria-escenas.csv').read_text())))
 check('30 filas, clases, propuestas, fuentes y precisión preservadas',lambda:validar_filas(rows,scenes,geo))
 summary=load(P/'resumen-auditoria.json')
 check('Conteos coherentes y cero aprobaciones',lambda:ensure(summary['clases']==dict(Counter(r['clasificacion'] for r in rows)) and summary['total']==len(rows) and summary['publicable'] is False and summary['publicationApproved'] is False and summary['identificadoresExcluidos']==['s13'],'Resumen inconsistente'))
 check('Trazabilidad exacta de los 97 registros y duplicaciones',lambda:validar_traza(load(P/'trazabilidad-eventos.json'),scenes))
 check('113 fichas citadas sin promover lecturas',lambda:validar_fuentes(load(P/'trazabilidad-fuentes.json'),scenes))
 raw=list(csv.reader(io.StringIO((ROOT/'research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv').read_text())))
 fixed=list(csv.reader(io.StringIO((P/'fuentes-6C-reconstruidas.propuesta.csv').read_text())))
 check('Diez reconstrucciones exactas, 22 fuentes, campos preservados',lambda:validar_bibliografia(raw,fixed,load(P/'incidencias-bibliograficas.json')))
 src6i=list(csv.DictReader(io.StringIO((ROOT/'research/ampliacion-concurso/6I-georreferenciacion/fuentes.csv').read_text())))
 check('Propagación S06 comprobada sin editarla',lambda:ensure(next(x for x in src6i if x['id']=='6C:S06')['url']=='Revista TEFROS' and next(x for x in fixed[1:] if x[0]=='S06')[3].startswith('https://'),'Evidencia de S06 cambió'))
 points=load(ROOT/'research/ampliacion-concurso/6I-georreferenciacion/localizaciones-verificadas.geojson')['features']
 check('36 puntos aún pendientes y sin marcador de acto',lambda:ensure(len(points)==36 and all(f['properties']['publicable'] is False and f['properties']['marcadorDeAcontecimientoPermitido'] is False for f in points),'Estados geográficos cambiaron'))
 check('Clases geográficas 2/17/8/3 preservadas',lambda:ensure(dict(Counter(r['clase_geografica_principal_6i'] for r in rows))==summary['geografia']=={'emplazamiento_comprobado':2,'referencia_contextual':17,'region_aproximada':8,'sin_respaldo':3},'Conteo geográfico incoherente'))
 for name in ['INFORME-6K.md','decisiones-prioritarias.md','correcciones-documentadas.md','riesgos-publicacion.md']:
  check('Informe presente: '+name,lambda name=name:ensure(len((P/name).read_text())>2000,'Informe vacío'))
 check('Cotejos oficiales puntuales con límites de lectura',lambda:ensure(len(load(P/'registro-cotejos-6K.json')['cotejos'])==5 and all(x['publicable'] is False and x['localizador'] and x['url'].startswith('https://') for x in load(P/'registro-cotejos-6K.json')['cotejos']),'Cotejos incompletos'))
 manifest=load(P/'entrega.sha256.json')
 check('Integridad de entregables congelados',lambda:ensure(all(hashlib.sha256((P/e['ruta']).read_bytes()).hexdigest()==e['sha256'] for e in manifest['archivos']),'Deriva de entregables'))
 result={'estado':'PASS','naturaleza':'Integridad, cobertura y trazabilidad; NO veracidad histórica, revisión jurídica ni autorización de publicación','publicable':False,'publicationApproved':False,'comprobaciones':checks,'cantidadComprobaciones':len(checks),'escenas':30,'clasificaciones':summary['clases']}
 (P/'validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':
 try: ejecutar()
 except (ValueError,KeyError,OSError,StopIteration,AssertionError) as e:
  print('FAIL: '+str(e),file=sys.stderr);sys.exit(1)

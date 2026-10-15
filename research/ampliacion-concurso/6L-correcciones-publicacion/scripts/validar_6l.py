#!/usr/bin/env python3
"""Integridad y revisión por defecto; no valida historia, derechos ni autoría humana."""
import csv,hashlib,io,json,sys
from collections import Counter
from pathlib import Path
P=Path(__file__).resolve().parents[1];ROOT=P.parents[2]
def rd(p):return json.loads(p.read_text())
def rows(p):return list(csv.DictReader(io.StringIO(p.read_text())))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ensure(ok,msg):
 if not ok:raise ValueError(msg)

def validar_escenas(data,story):
 ss=data['escenas'];actual={s['id']:s for s in story['scenes']}
 ensure(len(ss)==30 and len({s['id'] for s in ss})==30 and {s['id'] for s in ss}==set(actual),'Cobertura de treinta escenas')
 ensure(Counter(s['grupo'] for s in ss)=={'A':25,'B':4,'C':1},'Grupos de escenas')
 ensure({s['id'] for s in ss if s['grupo']=='B'}=={'s01','s05','s15','s18'},'Pendientes especializadas')
 for s in ss:
  ensure(s['publicable'] is False and s['publicationApproved'] is False and s['decisionHumana'] is None,'Estado indebidamente promovido')
  ensure(s['actual']=={k:actual[s['id']][k] for k in s['actual']},'Texto actual no coincide con frontend')
  ensure(s['propuestaDocumentalCompleta']==(s['grupo']=='A'),'Compleción declarada incorrectamente')
  if s['id']=='s13':ensure(s['grupo']=='C' and s['propuesto'] is None,'s13 debe seguir excluida')
  else:
   ensure(s['propuesto'] is not None and all(s['propuesto'].get(k) for k in ['title','date','lead','expand','comprehension','map']),'Propuesta incompleta')
   ensure(s['fuentes'] and any(f.get('url') for f in s['fuentes']),'Fuentes ausentes')
 ensure(data['publicable'] is False and data['publicationApproved'] is False,'Paquete aprobado indebidamente')

def validar_planilla(rs):
 ensure(len(rs)==189 and len({r['id'] for r in rs})==189,'Planilla incompleta o duplicada')
 ensure(Counter(r['tipo'] for r in rs)=={'escena':30,'chip':106,'episodio_hijo':7,'parrafo_lectura':26,'simbolo':3,'cultural_opcional':3,'bibliografia':10,'cartografia_derechos':4},'Tipos de unidades')
 for r in rs:
  ensure(r['grupo'] in {'A','B','C','D'} and r['prioridad'] in {'P0','P1','P2'},'Clase o prioridad')
  ensure(r['publicable']=='false' and r['estado_publicacion']=='no_aprobada','Publicación promovida')
  ensure(all(r[k]=='' for k in ['decision_autor','responsable','fecha_decision','version_aprobada']),'Decisión humana inventada')
  ensure(all(r[k] for k in ['texto_actual','problema','precision_geografica','derechos','decision_requerida','origen']),'Unidad sin dictamen')
 ensure(next(r for r in rs if r['id']=='bib:S04')['grupo']=='B','Identidad S04 no resuelta')

def admisible(unidad,seleccion,decision,hash_actual):
 """Demostración: nunca se usa para modificar paquetes ni certificar autenticidad humana."""
 if unidad.get('id') in seleccion.get('exclusionesObligatorias',[]):return False
 if unidad.get('grupo') not in {'A','D'} or unidad.get('bloqueo',True):return False
 ids=sum((seleccion.get(k,[]) for k in ['escenasSeleccionadas','chipsSeleccionados','parrafosSeleccionados','simbolosSeleccionados','culturalesSeleccionados']),[])
 if unidad.get('id') not in ids:return False
 if not decision or decision.get('id')!=unidad.get('id') or decision.get('sha256')!=hash_actual:return False
 if not all(decision.get(k) for k in ['responsable','fecha','version','evidencia']):return False
 roles=unidad.get('revisionesRequeridas',['editorial','historica','geografica','derechos','publicacion'])
 return all(decision.get('revisiones',{}).get(r) is True for r in roles)

def ejecutar():
 checks=[]
 def check(name,fn):fn();checks.append(name)
 ins=rd(P/'insumos.sha256.json')
 check('Huellas de todos los insumos conservadas',lambda:ensure(all(sha(ROOT/e['ruta'])==e['sha256'] for e in ins['archivos']),'Deriva en frontend o investigación'))
 story=rd(ROOT/'frontend/public/data/narrative/story.json');ev=rd(ROOT/'frontend/public/data/narrative/eventos.json'); data=rd(P/'textos-corregidos.json')
 check('30 escenas, 25 A, 4 B, s13 C y textos exactos',lambda:validar_escenas(data,story))
 sheet=rows(P/'planilla-aprobacion-humana.csv')
 check('189 unidades sin decisiones humanas',lambda:validar_planilla(sheet))
 cor=rows(P/'correcciones-propuestas.csv')
 check('56 correcciones incluidas sin divergencia en planilla',lambda:ensure(len(cor)==56 and Counter(r['tipo'] for r in cor)=={'escena':30,'chip':16,'bibliografia':10} and all(r in sheet for r in cor),'Tabla de correcciones inconsistente'))
 inv=rows(P/'inventario-chips.csv')
 check('106 chips inventariados y muestra dirigida de 62',lambda:ensure(len(inv)==106 and {r['id'] for r in inv}==set(ev['events']) and sum(r['nivel_revision']=='muestra_dirigida' for r in inv)==62,'Inventario o muestra incompletos'))
 check('Estados de chips preservados',lambda:ensure(all(r['estado_actual']==ev['events'][r['id']]['state'] and r['publicable']=='false' for r in inv),'Estado de chip alterado'))
 source=ROOT/'research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv';k=ROOT/'research/ampliacion-concurso/6K-auditoria-editorial/fuentes-6C-reconstruidas.propuesta.csv';b=rd(P/'reconstruccion-bibliografica.json')
 check('Reconstrucción idéntica a 6K y original intacto',lambda:ensure((P/'fuentes-6C-reconstruidas.propuesta.csv').read_bytes()==k.read_bytes() and sha(source)==b['originalSHA256'] and sha(P/'fuentes-6C-reconstruidas.propuesta.csv')==b['propuestaSHA256'],'Bibliografía alterada'))
 raw=list(csv.reader(io.StringIO(source.read_text())));fixed=list(csv.reader(io.StringIO(k.read_text())))
 check('22 fichas y diez anchos erróneos documentados',lambda:ensure(len(raw)==len(fixed)==23 and {r[0] for r in raw[1:] if len(r)!=12}=={'S04','S06','S10','S11','S14','S17','S19','S20','S21','S22'} and len(b['incidencias'])==10,'Control bibliográfico inconsistente'))
 control=rd(P/'control-bibliografico.json')
 check('Seis accesos y cuatro referencias internas identificadas',lambda:ensure(len(control['fuentes'])==10 and all(sha(ROOT/r['rutaResueltaDesdeRaiz'])==r['sha256'] for r in control['fuentes'] if 'rutaResueltaDesdeRaiz' in r),'Referencias internas rotas'))
 check('S04 no se corrige renombrando silenciosamente una obra',lambda:ensure('Manual de Historia Argentina Colonial' in next(r for r in control['fuentes'] if r['id']=='S04')['observacion'] and 'metadatosObservados6L' in next(r for r in cor if r['id']=='bib:S04')['texto_corregido_propuesto'],'Falta control de identidad S04'))
 missing={k for k,v in ev['fuentes'].items() if v.get('missing')}
 check('Tres IDs bibliográficos ausentes conservados',lambda:ensure(missing=={'6D:morales-afro','6D:mujeres-independencia','6D:ternavasio-mujeres'} and all(any(k in r['problema'] for r in sheet) for k in missing),'Fuentes ausentes ocultadas'))
 check('ANIDA preservada en el registro de restricciones',lambda:ensure('ANIDA' in (P/'correcciones-propuestas.csv').read_text() and 'ANIDA' in source.parent.joinpath('eventos.candidatos.json').read_text(),'Nombre de fuente eliminado'))
 sel=rd(P/'seleccion-publica.propuesta.json')
 check('Selección y aprobaciones vacías; exclusiones explícitas',lambda:ensure(sel['publicable'] is False and sel['publicationApproved'] is False and all(sel[k]==[] for k in ['escenasSeleccionadas','chipsSeleccionados','parrafosSeleccionados','simbolosSeleccionados','culturalesSeleccionados','aprobacionesHumanas']) and {'s13','6E:p1983','capa-1884'}<=set(sel['exclusionesObligatorias']),'Selección indebidamente habilitada'))
 check('Denegación por defecto para las 189 unidades',lambda:ensure(not any(admisible(r,sel,None,'') for r in sheet),'Filtro no deniega por defecto'))
 bound=rd(ROOT/'frontend/public/data/geo/referencia/limites-provinciales-actuales.json');base=ROOT/'frontend/public/data'
 check('Procedencia provincial: 2010 y recorte 1869 verificables',lambda:ensure(sha(base/bound['derivedFrom'])==bound['inputSha256'] and sha(base/bound['clippedTo']['file'])==bound['clippedTo']['sha256'] and bound['counts']=={'lines':23,'labels':24,'vertices':3440},'Procedencia cartográfica cambió'))
 check('No se generan geometrías ni imágenes',lambda:ensure(not any(f.suffix.lower() in {'.geojson','.png','.jpg','.webp','.svg'} for f in P.rglob('*') if f.is_file()),'Recurso gráfico inesperado'))
 check('3160 distingue transcripción de facsímil no leído',lambda:ensure(next(s for s in rd(P/'fuentes-cotejadas.json')['fuentes'] if s['id']=='L-3160')['lectura']=='transcripcion_integra_en_ingles_leida' and '403' in next(s for s in rd(P/'fuentes-cotejadas.json')['fuentes'] if s['id']=='L-UN-CAT')['lectura'],'Lectura promovida indebidamente'))
 summary=rd(P/'resumen.json')
 check('Conteos y documentación requeridos',lambda:ensure(summary['filasPlanilla']==len(sheet) and summary['filasCorrecciones']==len(cor) and all((P/n).exists() for n in ['INFORME-6L.md','auditoria-chips.md','derechos-y-cartografia.md','bloqueos-publicacion.md','validaciones.md']),'Entrega incompleta'))
 manifest=rd(P/'entrega.sha256.json')
 check('Huellas de artefactos entregados',lambda:ensure(all(sha(P/x['ruta'])==x['sha256'] for x in manifest['archivos']),'Deriva de entregables'))
 result=dict(estado='PASS',publicable=False,publicationApproved=False,naturaleza='Integridad, cobertura y trazabilidad. NO veracidad histórica, dictamen jurídico ni aprobación humana.',cantidadComprobaciones=len(checks),comprobaciones=checks,escenasCompletas=25,escenasPendientes=4,escenasExcluidas=1)
 (P/'validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':
 try:ejecutar()
 except (ValueError,KeyError,OSError,StopIteration) as e:print('FAIL: '+str(e),file=sys.stderr);sys.exit(1)

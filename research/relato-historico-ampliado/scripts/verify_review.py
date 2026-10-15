#!/usr/bin/env python3
"""Verifica integridad y trazabilidad del paquete 5F. No valida su verdad histórica.

Solo lectura. Biblioteca estándar; ejecutar desde cualquier directorio.
"""
from pathlib import Path
from datetime import date
from collections import Counter
import json
import re

ROOT=Path(__file__).resolve().parents[1]
NAMES=['autoridades','independencia','batallas-conflictos','malvinas','timeline-ampliada']
P={n:json.loads((ROOT/(n+'.review.json')).read_text()) for n in NAMES}
T=P['timeline-ampliada']
errors=[]
def check(ok,msg):
    if not ok:errors.append(msg)
def index(rows,label):
    ids=[r['id'] for r in rows]
    check(len(ids)==len(set(ids)),label+': ids repetidos')
    return {r['id']:r for r in rows}
S=index(T['sources'],'sources')
E=index(T['events'],'events')
A=index(P['autoridades']['authorities'],'authorities')
B=index(P['batallas-conflictos']['battles'],'battles')
M=index(P['malvinas']['records'],'malvinas')
C=index(T['chapters'],'chapters')
states={'corroborado','condicionado','pendiente'}
degrees={'texto_completo','parcial','resumen','ficha','extracto_buscador','informe_previo'}
def valid_date(d):
    if d is None:return True
    if not isinstance(d,str):return False
    if '/' in d:
        x,y=d.split('/',1)
        return valid_date(x) and valid_date(y) and x<=y
    if not re.fullmatch(r'\d{4}(?:-\d{2})?(?:-\d{2})?',d):return False
    try:date.fromisoformat(d+'-01-01' if len(d)==4 else d+'-01' if len(d)==7 else d)
    except ValueError:return False
    return True
def links(ls,ctx):
    check(bool(ls),ctx+': sin fuentes')
    for l in ls:
        check(l['sourceId'] in S,ctx+': fuente inexistente '+l['sourceId'])
        check(bool(l.get('locator')),ctx+': localizador vacío')
        check(bool(l.get('soporta')),ctx+': afirmación respaldada vacía')
        if l['sourceId'] in S:
            check(l['lectura']==S[l['sourceId']]['reading']['degree'],ctx+': lectura divergente')
def walk(o,ctx='root'):
    if isinstance(o,dict):
        if 'validation' in o:check(o['validation']['status']=='pending',ctx+': validación humana indebida')
        if 'claims' in o:
            for c in o['claims']:verify_claim(c,ctx)
        for k,v in o.items():walk(v,ctx+'.'+k)
    elif isinstance(o,list):
        for i,x in enumerate(o):walk(x,ctx+'['+str(i)+']')
def verify_claim(c,ctx):
    check(c['estado'] in states,ctx+': estado inválido')
    check(bool(c['text'].strip()),ctx+': afirmación vacía')
    links(c['fuentes'],ctx+': '+c['id'])
    if c['estado']=='corroborado':
        check(any(S.get(l['sourceId'],{}).get('evidence')=='primary_document' and l['lectura'] in {'parcial','texto_completo'} for l in c['fuentes']),ctx+': corroborado sin pasaje primario leído')
for n,p in P.items():
    check(p['schemaVersion']=='5F-review-1',n+': versión')
    check(p['provisional'] and p['reviewStatus']=='en_revision',n+': estado de revisión')
    check(p['humanReview']=={'status':'no_realizada','approved':False},n+': revisión humana no acreditada')
    walk(p,n)
for s in S.values():
    check(s['reading']['degree'] in degrees,s['id']+': grado de lectura')
    check(bool(s['reading']['locator']) and bool(s['reading']['detail']),s['id']+': lectura sin detalle')
    check(s['url'].startswith(('https://','../')),s['id']+': enlace inválido')
    check(not any(s['reuse'][x] for x in ['images','maps','geometry']),s['id']+': reutilización no autorizada')
for e in E.values():
    check(e['grandPeriodId'] in C,e['id']+': capítulo inexistente')
    check(e['periodIds']==[e['grandPeriodId']],e['id']+': períodos divergentes')
    check(e['category']=='point_event',e['id']+': naturaleza de capa incorrecta')
    check(e['location']['status']=='unlocated',e['id']+': ubicación no acreditada')
    check(e['cartographicRelation']['status']=='none',e['id']+': geometría no acreditada')
    ed=e['editorial'];check(ed['ubicacion']['coordenadas'] is None,e['id']+': coordenadas inesperadas')
    classes=ed['relacionHistoriaMapa']['clases']
    check(bool(classes) and set(classes)<=set('ABCDE'),e['id']+': clasificación')
    check(ed['relacionHistoriaMapa']['nuevoPoligonoAutomatico'] is False,e['id']+': polígono automático')
    check(set(e['sourceIds'])=={x['sourceId'] for x in ed['fuentes']},e['id']+': fuentes divergentes')
    links(ed['fuentes'],e['id'])
    for d in ed['fechas'].values():
        check(valid_date(d['fecha']),e['id']+': fecha inválida')
        check(d['fuente'] in e['sourceIds'],e['id']+': fecha sin fuente propia')
    check(int(ed['fechas']['acto']['fecha'][:4])==e['actDate']['year'],e['id']+': año divergente')
    for aid in e['authorityIds']:check(aid in A,e['id']+': autoridad inexistente '+aid)
    state=ed['corroboracion']['grado']
    check(ed['estado']==('solida' if state=='corroborado' else 'condicionada'),e['id']+': grados divergentes')
    if state=='condicionado':check(bool(ed['corroboracion']['reservas']),e['id']+': condicionado sin reserva')
for a in A.values():
    for k in ['nombre','cargo','institucion','ambitoTerritorial','regimen','tipoIntervalo']:
        check(bool(a[k]),a['id']+': '+k+' vacío')
    check(a['estado'] in states,a['id']+': estado')
    links(a['fuentes'],a['id'])
    for k in ['inicio','fin']:
        check(valid_date(a['fechas'][k]['fecha']),a['id']+': fecha inválida')
        links(a['fechas'][k]['fuentes'],a['id']+': '+k)
    start=a['fechas']['inicio']['fecha'];end=a['fechas']['fin']['fecha']
    if start and end:check(start<=end,a['id']+': intervalo invertido')
    check(a['controlEfectivo']['geometria'] is None,a['id']+': geometría de control')
for b in B.values():
    check(valid_date(b['date']['value']),b['id']+': fecha')
    check(b['coordenadas'] is None and b['location']['status']=='unlocated',b['id']+': ubicación no acreditada')
    expected=None if b['currentTerritory'].startswith('Islas Malvinas') else b['currentTerritory']=='Argentina'
    check(b['insideCurrentArgentina']==expected,b['id']+': territorio actual inconsistente')
    links(b['fuentes'],b['id'])
    for x in b['eventIds']:check(x in E,b['id']+': hito inexistente')
    if 'coordinateCandidate' in b:
        c=b['coordinateCandidate']
        check(c['estado']=='condicionado_no_publicar' and c['datum'] is None,b['id']+': candidato promovido indebidamente')
        check(c['sourceId'] in S and c['positionalAccuracyMetres'] is None,b['id']+': precisión inventada')
        check(c['decimalAngular']==[-(61+32/60),-(55+24/60)],b['id']+': conversión angular incorrecta')
for s in P['independencia']['sections']:
    for c in s['paragraphs']:verify_claim(c,s['id'])
    for x in s['eventIds']:check(x in E,s['id']+': hito inexistente')
    for x in s['authorityIds']:check(x in A,s['id']+': autoridad inexistente')
for m in M.values():
    check(valid_date(m['fecha']),m['id']+': fecha')
    for x in m['eventIds']:check(x in E,m['id']+': hito inexistente')
for c in T['contemporaryContext']:verify_claim(c,'contemporaryContext')
assigned=[e for c in C.values() for e in c['eventIds']]
check(set(assigned)==set(E) and len(assigned)==len(E),'Cobertura de capítulos')
check(25<=len(E)<=40,'Cantidad de hitos fuera de alcance')
check(T['policy']['census']['existingCutsToPreserve']==10,'Cortes censales alterados')
check(not T['policy']['publicReleaseApproved'],'Publicación aprobada indebidamente')
for x in P['autoridades']['coexistence']:
    check(len(x['authorityIds'])>=2,x['id']+': coexistencia sin pluralidad')
    for aid in x['authorityIds']:check(aid in A,x['id']+': autoridad inexistente')
for f in ['fuentes.md','propuesta-narrativa.md','pendientes.md','FASE5F.md']:
    check((ROOT/f).is_file(),'Falta entregable '+f)
if errors:
    print('\n'.join(errors));raise SystemExit(1)
print(json.dumps({'result':'OK','events':len(E),'chapters':len(C),'authorities':len(A),'battles':len(B),
 'malvinasRecords':len(M),'sources':len(S),'independenceSections':len(P['independencia']['sections']),
 'eventEvidence':dict(Counter(e['editorial']['corroboracion']['grado'] for e in E.values())),
 'documentedLocations':0,'retainedCoordinateCandidates':sum('coordinateCandidate' in b for b in B.values()),
 'humanApprovals':0},ensure_ascii=False,indent=2))

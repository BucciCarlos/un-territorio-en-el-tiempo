#!/usr/bin/env python3
"""Paquete editorial propuesto; solo escribe 6L. No ejecuta constructores del frontend."""
import csv,hashlib,io,json
from collections import Counter
from pathlib import Path
P=Path(__file__).resolve().parents[1];ROOT=P.parents[2];BASE=ROOT/'research/ampliacion-concurso';K=BASE/'6K-auditoria-editorial'
def rd(p):return json.loads((ROOT/p).read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def out(n,d):(P/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def csvout(n,rows):
 with (P/n).open('w',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
story=rd('frontend/public/data/narrative/story.json'); ev=rd('frontend/public/data/narrative/eventos.json'); g=rd('research/ampliacion-concurso/6G-direccion-narrativa/cronologia-maestra.json');orig={s['id']:s for s in g['scenes']+g['malvinasNestedScenes']}; kr={r['id']:r for r in csv.DictReader(io.StringIO((K/'auditoria-escenas.csv').read_text()))}; gf=rd('research/ampliacion-concurso/6I-georreferenciacion/escenas-geograficas.json'); geo={s['id']:s for s in gf['escenas']}; legacy={e['id']:e for e in rd('frontend/public/data/editorial/events.json')}
sf={s['clave']:s for s in rd('research/ampliacion-concurso/6K-auditoria-editorial/trazabilidad-fuentes.json')['fuentes']}
# Los pasajes son localizadores y resúmenes propios, no citas textuales extensas.
NEW=[
 dict(id='L-SF',titulo='Conmemoración del fuerte de Sancti Spíritu',url='https://www.santafe.gov.ar/noticias/noticia/283277/',localizador='Nota 9-VI-2025, párrafo de Sebastián Gaboto y 9 de junio de 1527',pasaje_resumido='La provincia conmemora la fundación el 9 de junio de 1527; no es un acta de 1527 ni prueba de convivencia pacífica.',lectura='nota_oficial_leida',limite='Usar 1527 como fecha propuesta; no reproducir discursos, fotos ni mapa.'),
 dict(id='L-3160',titulo='A/RES/3160 (XXVIII)',url='https://www.refworld.org/legal/resolution/unga/1973/9875',localizador='14-XII-1973, preámbulo y párrafos operativos 1–4; en especial 2–3',pasaje_resumido='Pide acelerar y proseguir sin demora las negociaciones para una solución pacífica de la disputa de soberanía.',lectura='transcripcion_integra_en_ingles_leida',limite='Fuente: Asamblea General; transcripción alojada en Refworld, no facsímil original cotejado. No adjudica soberanía.'),
 dict(id='L-UN-CAT',titulo='Registro de A/RES/3160(XXVIII)',url='https://digitallibrary.un.org/record/652198?ln=en',localizador='Resultado indexado: símbolo, fecha 14-XII-1973 y A/PV.2202',pasaje_resumido='Catálogo identifica resolución y sesión.',lectura='resultado_busqueda; apertura_403',limite='No se usa como lectura integral. docs.un.org/en/A/RES/3160(XXVIII) también devolvió 403.'),
 dict(id='L-NAVY',titulo='Duncan I, Dictionary of American Naval Fighting Ships',url='https://www.history.navy.mil/research/histories/ship-histories/danfs/d/duncan-i.html',localizador='Pasajes indexados sobre buques loberos y Lexington, diciembre de 1831',pasaje_resumido='Síntesis naval estadounidense vincula la intervención con capturas de barcos y refiere daños y detenciones.',lectura='extracto_indexado_oficial; apertura_502',limite='Síntesis retrospectiva, no informe de Duncan leído. No cierra fecha diaria, daños cuantificados ni efectos jurídicos.'),
 dict(id='L-1532',titulo='Ley 1532, ficha oficial',url='https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923',localizador='Campo Sanción y observación Registro Nacional p.857',pasaje_resumido='Ficha identifica sanción el 1 de octubre de 1884.',lectura='ficha_oficial_leida',limite='No determina entrada en vigor ni trazado geográfico.'),
 dict(id='L-14408',titulo='Ley 14408, texto oficial',url='https://www.argentina.gob.ar/normativa/nacional/norma-197786/texto',localizador='Cabecera, art.1 y cierre de texto',pasaje_resumido='Ficha indica 16-VI-1955, cierre 15-VI-1955 y BO 30-VI-1955; art.1 declara provincias.',lectura='texto_oficial_extractos_leidos',limite='Se conserva discrepancia de día; propuesta anual. No equivale a instalación efectiva.'),
 dict(id='L-2191',titulo='Decreto ley 2191/1957, versión actualizada',url='https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion',localizador='Cabecera, arts.1–4 y 80',pasaje_resumido='Dictado 28-II-1957; art.80 fija vigencia 1-III-1957; publicado 19-III-1957.',lectura='version_actualizada_extractos_leidos',limite='No facsímil original completo; no atribuir el texto actualizado íntegro al momento inicial.'),
 dict(id='L-CONICET',titulo='Rodríguez, Base cartográfica censal',url='https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full',localizador='dc.identifier.citation, dc.rights.uri, dc.datacite.description',pasaje_resumido='Ficha atribuye a Rodríguez y enlaza CC BY 2.5 AR; describe reconstrucción retrospectiva desde cartografía reciente.',lectura='ficha_oficial_leida',limite='No garantiza límites políticos históricos ni cubre automáticamente todos los materiales del paquete.'),
 dict(id='L-CC',titulo='CC BY 2.5 Argentina, código legal',url='https://creativecommons.org/licenses/by/2.5/ar/legalcode.es',localizador='Secciones 3 y 4; especialmente 4(a) y 4(b)',pasaje_resumido='Permite obras derivadas con condiciones de atribución y conservación de licencia; no permite sublicenciar la obra fuente.',lectura='clausulas_leidas',limite='No es dictamen jurídico sobre la cesión del concurso.'),
]
for n in NEW:n.update(publicable=False,consulta='2026-10-15')
out('fuentes-cotejadas.json',{'publicable':False,'fuentes':NEW,'nota':'Lecturas focalizadas; no se declaran cotejados todos los originales de 6C–6F.'})
new={x['id']:x for x in NEW}
five_sources={x['id']:x for x in rd('research/contenido-editorial-v2/sources.review.json')}
def ficha(ref):
 s=sf.get(ref)
 if s:
  f=s['fichaDeclarada'];return dict(id=ref,titulo=f.get('titulo',f.get('title','')),url=f.get('url',f.get('URL','')),localizador=f.get('localizador_usado',f.get('localizador',f.get('locator',f.get('editorial',{}).get('lecturaDetalle','Ver registro de evento')))),pasaje_resumido='Alcance y lectura declarados en ficha original; no nueva lectura íntegra de 6L.',lectura=f.get('lectura_efectiva',f.get('lectura',f.get('reading_status',f.get('lectura_y_limite',f.get('editorial',{}).get('lectura','no_especificada'))))),limite=('S04: identidad obra/URL pendiente; no usar su atribución como sustento hasta resolverla. ' if ref=='6C:S04' else '')+'Cita y enlace no autorizan reproducción.',archivo=s['archivoOrigen'])
 if ref.startswith('5H:') and ref[3:] in five_sources:
  f=five_sources[ref[3:]]
  return dict(id=ref,titulo=f['title'],url=f['url'],localizador=f.get('editorial',{}).get('lecturaDetalle','Ver ficha original 5H'),pasaje_resumido='Lectura declarada en 5H; no nueva lectura de 6L.',lectura=f.get('editorial',{}).get('lectura','no_especificada'),limite='Mantener reservas y usos de la ficha 5H.')
 f=ev['fuentes'].get(ref,{})
 return dict(id=ref,titulo=f.get('title',ref),url=f.get('url',''),localizador='Ver referencias del registro integrado',pasaje_resumido='Ficha integrada pendiente de revisión.',lectura=f.get('lectura','no_especificada'),limite=f.get('cautela','Derechos no aprobados.'))
def refs_scene(s):
 refs=[]
 for e in orig[s['id']]['eventRefs']:
  refs.extend(e['package']+':'+i for i in e['sourceIds'])
 if s['id'] in {'s07','s08','s09'}:
  refs.extend(r for sym in ev['simbolos'] for h in sym['hitos'] for r in h.get('fuentes',[]))
 return [ficha(r) for r in dict.fromkeys(refs)]
# Desarrollo propuesto distinto de instrucciones internas y condicionado a revisión humana.
EXP={
's01':'Las categorías arqueológicas y las jurisdicciones posteriores no equivalen a fronteras étnicas. Esta síntesis no representa todas las historias ni sustituye las voces de los pueblos indígenas.',
's02':'El fuerte fue un asentamiento de expedición. La conmemoración provincial refiere el 9 de junio, pero aquí se conserva el año. El asentamiento de Buenos Aires de 1536 no tuvo continuidad urbana ininterrumpida con la ciudad fundada en 1580.',
's03':'El sitio arqueológico de Santa Fe la Vieja corresponde al primer emplazamiento. La secuencia de El Barco y su relación con Santiago del Estero requieren distinguir establecimientos y traslados; no se sitúan aquí en un punto exacto.',
's04':'Las fundaciones de Mendoza, San Juan, San Miguel en Ibatín, Córdoba, Salta, Corrientes y Jujuy tuvieron contextos y trayectorias diferentes. Ibatín no es el emplazamiento actual de San Miguel de Tucumán; el acto y la traza de Córdoba también deben distinguirse.',
's05':'La creación virreinal, su confirmación y las reformas de intendencias fueron disposiciones diferentes. La Ordenanza de 1782 y sus modificaciones de 1783 no describen por sí solas un control uniforme del territorio.',
's06':'La rendición británica de 1806 y la defensa de Buenos Aires de 1807 fueron acontecimientos distintos. La junta de mayo de 1810 abrió una transformación política; la independencia se declaró años después.',
's07':'La bandera comunicada por Belgrano en 1812 no se reconstruye a partir del diseño actual. La aprobación de la Marcha Patriótica y la orden sobre el sello corresponden a 1813, mediante actos distintos.',
's08':'La declaración de independencia, su adición posterior y la consagración de la bandera corresponden a actos diferentes. La Casa de Tucumán conserva el salón histórico dentro de un inmueble reconstruido; el punto del edificio no señala el lugar de una firma.',
's09':'En 1816 se consagró la bandera, en 1818 se incorporó el sol y normas posteriores regularon sus patrones y su uso. La ampliación documental llega a la normativa de 2010. Las representaciones modernas no son facsímiles de la bandera de 1812.',
's10':'Los proyectos federales de 1815 se presentan como antecedentes. Los pactos del Pilar de 1820 y del Cuadrilátero de 1822 y la Ley fundamental de 1825 pertenecen a momentos distintos de la organización política.',
's11':'La separación de Buenos Aires corresponde a la etapa iniciada en 1852. El Pacto Federal de 1831 es un antecedente; no debe presentarse toda la etapa 1831–1853 como una separación continua.',
's12':'El Pacto de San José de Flores se sitúa aquí en noviembre de 1859, sin elegir entre los días discutidos. Las normas sobre territorios nacionales no demuestran por sí mismas ocupación ni límites precisos.',
's14':'La Ley 1532 fue sancionada el 1 de octubre y promulgada el 16 de octubre de 1884. Sus categorías administrativas no equivalen a control efectivo ni a un mapa completo de las gobernaciones.',
's15':'El tratado con Chile de 1881 y la organización de territorios nacionales de 1884 son instrumentos de naturaleza diferente. Esta comparación no reconstruye sus límites ni reemplaza la lectura de las cláusulas y sus actos de aplicación.',
's16':'Las declaraciones provinciales de 1951 y 1955 deben distinguirse de la instalación de autoridades. El decreto ley de Tierra del Fuego se dictó el 28 de febrero de 1957 y fijó su vigencia el 1 de marzo; su publicación ocurrió el 19 de marzo.',
's17':'La promulgación parcial de 1990 observó un párrafo sobre límites. La enumeración territorial incorporada en 2009 pertenece a la legislación argentina y no resuelve la disputa de soberanía ni acredita administración efectiva de todas las áreas reclamadas.',
's18':'Las fuentes oficiales argentinas y británicas expresan perspectivas distintas sobre los títulos. La intervención estadounidense del Lexington en 1831 debe tratarse con sus reservas documentales; no se afirma una destrucción total ni una consecuencia jurídica definitiva.',
's19':'Pinedo era el comandante argentino y Onslow el británico en la secuencia de enero; Vernet interviene como antecedente. La lista del 16 de enero no equivale a un censo completo ni fija por sí sola una fecha de partida.',
's20':'La cronología distingue resoluciones de Naciones Unidas, guerra, relaciones diplomáticas y trabajo humanitario. El epílogo presenta posiciones oficiales fechadas en 2026. Ningún resultado militar ni norma interna resolvió por sí mismo la disputa de soberanía.',
'malvinas-01':'Malvinas, Georgias del Sur y Sandwich del Sur deben distinguirse geográficamente. La Ley 26552 de 2009 describe una composición provincial según la legislación argentina; no acredita control efectivo ni decide el título internacional.',
'malvinas-02':'Los establecimientos francés, británico y español estuvieron en lugares distintos y cambiaron con el tiempo. Restitución, retirada de una guarnición y renuncia a una reivindicación no son términos equivalentes.',
'malvinas-03':'La retirada española de 1811, el acto de Jewett de 1820 y la comandancia creada en 1829 fueron episodios distintos. Su interpretación como títulos de soberanía requiere distinguir los documentos y las posiciones de las partes.',
'malvinas-04':'La comunicación del 2, el desplazamiento del 3, la lista del 16 y la protesta del 22 de enero corresponden a documentos diferentes. Ninguno autoriza por sí solo una generalización sobre la salida de todos los residentes civiles.',
'malvinas-05':'La Resolución 2065 de 1965 invitó a negociar teniendo en cuenta los intereses de la población. La Resolución 3160 del 14 de diciembre de 1973 pidió acelerar las negociaciones para una solución pacífica de la disputa de soberanía. No adjudicó el título a una parte.',
'malvinas-06':'La Resolución 502 del 3 de abril exigió el cese de hostilidades y la retirada de las fuerzas argentinas. Su alcance no fue adjudicar soberanía. Las consecuencias humanas del conflicto se presentan con fuentes y categorías diferenciadas.',
'malvinas-07':'Georgias del Sur fue un escenario separado. Belgrano, Sheffield, Fitzroy y las alturas finales se conservan sin una posición de combate verificada. Un pueblo actual no representa el lugar exacto de una operación.',
'malvinas-08':'El trabajo humanitario de identificación continuó décadas después. Los seis casos informados por el CICR en 2021 corresponden a esa etapa, no al total actual. No se incorporan testimonios ni datos familiares sin autorización.',
'malvinas-09':'Las declaraciones de 1989 y 1990 diferenciaron relaciones consulares y diplomáticas y conservaron reservas sobre soberanía. Los compromisos anunciados después se distinguen de su ejecución efectiva.',
'malvinas-10':'Las posiciones se atribuyen a sus gobiernos y a documentos fechados. La administración británica, el reclamo argentino, las normas internas y el tratamiento de Naciones Unidas describen dimensiones diferentes de la controversia.',
}
DATES={'s04':'1561–1593','s09':'1816–2010; actos y normas diferentes','s10':'1820–1825; antecedente de 1815','s17':'1990–2009; antecedente de 1955','s20':'1960–2026; epílogo de posiciones fechado','malvinas-01':'Panorama geográfico; referencia normativa de 2009','s02':'1527; día no fijado en esta propuesta'}
EXTRA={'s02':['L-SF'],'s14':['L-1532'],'s16':['L-14408','L-2191'],'s17':['L-14408'],'malvinas-05':['L-3160','L-UN-CAT'],'s18':['L-NAVY']}
B={'s01','s05','s15','s18'}
scenes=[];sheet=[];changes=[]
def addrow(id,tipo,grupo,prior,current,proposed,problema,sources,precision,decision,pointer):
 sources=[s for s in sources if s];row=dict(id=id,tipo=tipo,grupo=grupo,prioridad=prior,texto_actual=json.dumps(current,ensure_ascii=False,sort_keys=True),texto_corregido_propuesto=json.dumps(proposed,ensure_ascii=False,sort_keys=True) if proposed is not None else '',problema=problema,fuentes=' | '.join(s['id'] for s in sources),urls=' | '.join(dict.fromkeys(s['url'] for s in sources if s.get('url'))),pasaje_y_localizador=' | '.join(s['id']+': '+str(s.get('localizador','')) for s in sources),precision_geografica=precision,derechos='Paráfrasis para revisión; citar/enlazar no autoriza reproducción. Licencia del texto propio y cesión del concurso pendientes. Sin imágenes aprobadas.',decision_requerida=decision,origen=pointer,publicable='false',decision_autor='',responsable='',fecha_decision='',version_aprobada='',estado_publicacion='no_aprobada')
 sheet.append(row);return row
for n,s in enumerate(story['scenes']):
 sid=s['id'];group='C' if sid=='s13' else 'B' if sid in B else 'A';ks=kr[sid]
 current={k:s[k] for k in ['title','date','lead','expand','comprehension','protagonists','map']}
 proposal=None
 if sid!='s13':
  lead=ks['texto_minimo_propuesto_no_aprobado']
  if sid=='s09':lead='La bandera fue consagrada en 1816 y su regulación cambió mediante actos posteriores.'
  if sid=='malvinas-05':lead='Naciones Unidas mantuvo el llamado a una solución negociada de la disputa de soberanía.'
  proposal=dict(title='La Confederación y Buenos Aires separado' if sid=='s11' else s['title'],date={**s['date'],'display':DATES.get(sid,s['date']['display']),'precision':'broad-period' if sid=='malvinas-01' else s['date']['precision']},lead=lead,expand=EXP[sid],comprehension={'malvinas-01':'El cambio de escala sitúa el archipiélago respecto del continente. La Ley nacional 26552 describe una composición provincial, sin adjudicar soberanía internacional.','s14':'La Ley 1532 organizó nueve territorios nacionales. Una enumeración legal no demuestra control efectivo ni autoriza a representar sus límites sin evidencia.','s17':'La creación provincial de 1990 tuvo promulgación parcial y observación de un párrafo sobre límites. La norma de 2009 es posterior; ninguna resuelve por sí sola la controversia internacional.'}.get(sid,s['comprehension']),protagonists=['José María Pinedo, comandante argentino en enero de 1833','John James Onslow, comandante británico','Luis Vernet, antecedente de la administración de las islas'] if sid=='s19' else s['protagonists'],map={**s['map'],'evidence':'Referencia candidata según 6I; no representa límites ni posiciones históricas no verificadas.','precision':geo[sid]['clasePrincipal']+'; clase principal no cubre todos los episodios'})
 sources=refs_scene(s)+[new[k] for k in EXTRA.get(sid,[])]
 difference=[k for k in ['lead','expand','title','date'] if s[k]!=(orig[sid].get('copy',{}).get(k) if k in ['lead','expand'] else orig[sid].get(k))]
 problem=ks['hallazgo']
 if sid=='malvinas-05':problem+=' 6L leyó la transcripción íntegra de 3160 en Refworld; se subsana la carencia para esta paráfrasis, no se cotejó facsímil.'
 if sid=='malvinas-01':problem+=' La comprensión original llama provincial a una norma nacional: corregir naturaleza y alcance de la Ley 26552.'
 if sid=='s13':problem+=' La escena y sus chips están accesibles en el recorrido provisional de 6J; excluir de selección pública.'
 decision='Revisar texto, fuentes, localización y derechos de esta versión; decidir inclusión expresa. Chips y lecturas requieren decisiones separadas.' if group=='A' else 'Mantener pendiente de revisión especializada; la alternativa neutral es borrador, no propuesta documental completa.' if group=='B' else 'Excluir de cualquier selección pública; resolver revisiones históricas e indígenas específicas antes de replantear.'
 record=dict(id=sid,grupo=group,propuestaDocumentalCompleta=group=='A',actual=current,propuesto=proposal,fuentes=sources,problema=problem,divergenciasTexto6Jvs6G=difference,geografia=geo[sid]['clasePrincipal'],eventKeysActuales=ev['sceneEvents'][sid],publicable=False,publicationApproved=False,decisionHumana=None)
 scenes.append(record)
 changes.append(addrow(sid,'escena',group,'P0' if ks['prioridad']=='P0' or sid=='s13' else 'P1',current,proposal,problem,sources,geo[sid]['clasePrincipal'],decision,'frontend/public/data/narrative/story.json#/scenes/'+str(n)))
out('textos-corregidos.json',{'schemaVersion':1,'fecha':'2026-10-15','publicable':False,'publicationApproved':False,'alcance':'25 versiones textuales acotadas completas para revisión; 4 borradores con revisión especializada pendiente; s13 sin texto sustituto. No parche de frontend ni autorización de chips.','escenas':scenes})
# Propuestas concretas adicionales para contenido efectivamente visible.
FIX={
'6C:sancti-spiritu-1527':('A',{'date':'1527','summary':'En 1527 se estableció el fuerte de Sancti Spíritu junto al Paraná, en el área del actual Puerto Gaboto. Fue un asentamiento de expedición; la fecha no señala el comienzo de la historia de la región.'},'Día erróneo heredado; usar año, conservar contexto sin copiar discursos de conmemoración.',['L-SF']),
'6C:intendencias-1782-1784':('B',{'summary':'La Ordenanza de 1782 y sus modificaciones de 1783 reorganizaron las intendencias. La dependencia de Cuyo y la aplicación de las reformas requieren distinguir los actos y sus fechas.'},'No presentar el paso de Cuyo desde Chile a Córdoba como un acto único de 1782; conservar ANIDA en el registro interno como fuente que no debe reproducirse.',[]),
'5D:ley-1532-1884':('A',{'date':'1884; sanción 1 de octubre y promulgación 16 de octubre'},'La fecha del chip no explica el acto; la ficha 5D debe revisarse junto con el rótulo.',['L-1532']),
'5D:ley-14408-1955':('A',{'date':'1955; día de sanción discrepante entre ficha y cierre del texto'},'Conservar 15/16 de junio como discrepancia interna; no elegir uno por frecuencia.',['L-14408']),
'5D:pacto-flores-1859':('A',{'date':'Noviembre de 1859; día en revisión'},'Diferencia 10/11; mes respaldado sin elegir día.',[]),
'6F:tierra-del-fuego-territorio-1957':('A',{'date':'1957; dictado 28 de febrero, vigencia 1 de marzo, publicación 19 de marzo'},'El chip muestra solo la fecha de dictado; no es la de entrada en vigor.',['L-2191']),
'6E:d1973':('A',{'date':'1973-12-14','summary':'La Resolución 3160 de la Asamblea General pidió acelerar las negociaciones entre la Argentina y el Reino Unido para alcanzar una solución pacífica de la disputa de soberanía.','reservaPropuesta':'Paráfrasis de transcripción íntegra en Refworld; no adjudica soberanía. Se conserva la lectura anterior de 6E como antecedente.'},'Carencia de lectura subsanada para el resumen acotado; agregar ficha nueva sin borrar la fuente previa.',['L-3160']),
'6E:h1831':('B',{'date':'1831','summary':'La intervención del USS Lexington se produjo en el contexto de capturas de barcos loberos estadounidenses. Su alcance y consecuencias requieren contrastar documentación de las partes.'},'Nuevo extracto oficial estadounidense no basta para cerrar día, daños específicos ni efectos jurídicos. No destrucción total.',['L-NAVY']),
'6E:h1841':('B',None,'Agregado por fecha a malvinas-04, rotulada enero de 1833. Diferir o proponer epílogo explícito; no cambiar fecha del hecho para encajarlo.',[]),
'6E:p1983':('C',None,'Agregado por fecha a malvinas-08; interpretación causal condicionada con bibliografía política insuficiente. Diferir este desarrollo, no presentar la guerra como causa única.',[]),
'6D:h32-conquista':('C',None,'Contenido de s13 sigue condicionado; excluir el chip junto con la escena, no conservarlo por una aprobación del padre.',[]),
'ret:ley-947-1878':('C',None,'Retenido; fecha 4/5-X pendiente y asociado a s13.',[]),
'ret:ley-14037-1951':('B',None,'Retenido en 5D; no promoverlo porque el resumen de s16 tenga propuesta. Requiere revisión canónica.',[]),
'ret:ley-23775-1990':('B',None,'Retenido en 5D; no promoverlo por la presencia de p1990-provincia/p2009.',[]),
'6E:g0504':('A',{'date':'1982-05-04','summary':'El HMS Sheffield fue alcanzado por un misil el 4 de mayo de 1982. La fecha del ataque no equivale a la de su hundimiento.'},'Preservar distinción ataque/hundimiento; no crear posición.',[]),
'6E:g0403-georgias':('B',{'date':'3–4 de abril de 1982; precisión pendiente'},'Fuente de origen conserva 3/4; no fijar término diario u horario sin lectura suficiente.',[]),
}
# No se inventan claves de chip para completar correcciones.
assert set(FIX)<=set(ev['events'])
inv=[];eventpatches=[]
for key,e in ev['events'].items():
 refs=e.get('sources',[]);sourceentries=[ficha(r['ref']) for r in refs]; detail=legacy.get(e.get('editorialId'))
 if e.get('retained'): sourceentries.append(ficha('5H:'+e['id']))
 if detail:
  refs=detail.get('sourceIds',[])
  for r in refs:
   rid=r.get('sourceId',r.get('id')) if isinstance(r,dict) else r
   if rid:sourceentries.append(ficha('5H:'+rid))
 reasons=[]
 if e['state'] in {'condicionado','retenido'}:reasons.append('estado_'+e['state'])
 if e['pkg'] in {'5D','6C','6F'}:reasons.append('reutilizado_o_fecha_o_bibliografia')
 if e.get('agregadoPorFecha'):reasons.append('agregado_por_fecha_fuera_asignacion_6G')
 if any(ev['fuentes'].get(r.get('ref'),{}).get('malformed') for r in e.get('sources',[])):reasons.append('fuente_desalineada')
 if e.get('cobertura',{} ) and e['cobertura'].get('clase')!='emplazamiento_comprobado':reasons.append('precision_no_es_emplazamiento')
 group='B';prop=None;problem='No se certifica cada afirmación de esta ficha; requiere selección y revisión individual.'
 if key in FIX:
  group,prop,problem,ns=FIX[key];sourceentries += [new[s] for s in ns]
 current={k:e[k] for k in ['title','date','summary','context','consequence','reservas','extra'] if k in e}
 if detail:current['ficha5D']=detail
 row=addrow(key,'chip',group,'P0' if key in FIX else 'P1',current,prop,problem,sourceentries,(e.get('cobertura') or {}).get('clase','sin_destino_asignado'),'Decidir individualmente; no heredar aprobación de escena. '+('Excluir esta versión.' if group=='C' else 'Mantener pendiente hasta revisión de la ficha y fuentes.'),'frontend/public/data/narrative/eventos.json#/events/'+key)
 if key in FIX:changes.append(row);eventpatches.append(dict(id=key,propuesto=prop,grupo=group,fuentes=sourceentries,publicable=False))
 inv.append(dict(id=key,escenas=' | '.join(s for s,keys in ev['sceneEvents'].items() if key in keys),estado_actual=e['state'],agregado_por_fecha=str(bool(e.get('agregadoPorFecha'))).lower(),nivel_revision='muestra_dirigida' if any(not x.startswith('precision_') for x in reasons) else 'inventario_sin_cotejo_sustantivo',criterios=' | '.join(reasons),hallazgo=problem,grupo=group,publicable='false',aprobacion='pendiente'))
 for child in e.get('children',[]):
  addrow(key+'/'+child['id'],'episodio_hijo','B','P1',child,None,'El episodio hijo no forma parte de los 106 registros principales; posee estado propio y carece de lugar de combate comprobado.',[ficha(r['ref']) for r in child.get('sources',[])],'sin_posicion_de_combate','Decidir por separado; no heredar revisión del acontecimiento padre.','frontend/public/data/narrative/eventos.json#/events/'+key+'/children')
for l in ev['lecturas']:
 for paragraph in l['paragraphs']:
  addrow(paragraph['id'],'parrafo_lectura','B','P1',paragraph,None,'Estado '+paragraph['state']+'; algunas lecturas se asignaron temáticamente. Corroboración no es aprobación. '+('Fichas ausentes: '+', '.join(r['ref'] for r in paragraph['sources'] if ev['fuentes'].get(r['ref'],{}).get('missing')) if any(ev['fuentes'].get(r['ref'],{}).get('missing') for r in paragraph['sources']) else ''),[ficha(r['ref']) for r in paragraph['sources']],'sin_localizacion_propia','Seleccionar párrafo y versión explícitos; diferir mientras no exista revisión.','frontend/public/data/narrative/eventos.json#/lecturas/'+l['id']+'/'+paragraph['id'])
for sym in ev['simbolos']:
 symrefs=list(dict.fromkeys(sym.get('fuentes',[])+[r for h in sym['hitos'] for r in h.get('fuentes',[])]+[r['fuente'] for r in sym['representaciones'] if r.get('fuente')]))
 addrow(sym['id'],'simbolo','B','P1',sym,None,'Normas y representaciones históricas tienen precisión y fuentes propias; ninguna imagen está aprobada.',[ficha(r) for r in symrefs],'sin_destino_propio','Decidir hitos y relatos inciertos por componente; mantener sin imágenes.','frontend/public/data/narrative/eventos.json#/simbolos/'+sym['id'])
for cul in ev['cultural']['eventos']:
 addrow(cul['key'],'cultural_opcional','D','P2',cul,None,'Fuera de las 30 escenas; capa opcional apagada. No es contenido aprobado por activación del interruptor.',[ficha(r['ref']) for r in cul.get('sources',[])],'sin_coordenadas','Decidir inclusión separada; contexto de 1978, fuente de memoria y derechos por material.','frontend/public/data/narrative/eventos.json#/cultural/eventos/'+cul['key'])
# Copia reconstruida de 6K con testigo contra cada campo original.
raw=list(csv.reader(io.StringIO((BASE/'6C-origenes-colonias/fuentes.csv').read_text()))); fixed=list(csv.DictReader(io.StringIO((K/'fuentes-6C-reconstruidas.propuesta.csv').read_text()))); inc=rd('research/ampliacion-concurso/6K-auditoria-editorial/incidencias-bibliograficas.json')
(P/'fuentes-6C-reconstruidas.propuesta.csv').write_bytes((K/'fuentes-6C-reconstruidas.propuesta.csv').read_bytes())
out('reconstruccion-bibliografica.json',{'publicable':False,'metodo':'Mismas diez uniones de campos de 6K; testigo contra filas originales, sin completar datos desconocidos. No se declaran cotejadas íntegramente las 22 obras.','incidencias':inc['incidencias'],'originalSHA256':sha(BASE/'6C-origenes-colonias/fuentes.csv'),'propuestaSHA256':sha(P/'fuentes-6C-reconstruidas.propuesta.csv')})
for x in inc['incidencias']:
 f=x['propuesta'];sources=[dict(id='6C:'+x['id'],url=f['url'],localizador=f['localizador_usado'])]
 observado={
 'S04':{'tituloObraEnURL':'Manual de Historia Argentina Colonial','autorObraEnURL':'Ernesto J. A. Maeder','edicion':'IIGHI-CONICET/UNNE, 2018','pasaje':'Portada PDF pp.1–4 e índice','derechosObservados':'Aviso de reproducción restringida; no se concede uso gráfico.','decision':'Resolver discrepancia de identidad y correspondencia con pasajes: no renombrar silenciosamente una obra como si fuera la que se leyó.'},
 'S10':{'tituloObraEnURL':'Los subdelegados de la ciudad de San Miguel de Tucumán en la intendencia de Salta del Tucumán, virreinato del Río de la Plata (1784-1810)','autorObraEnURL':'Gabriela Paula Lupiañez','edicion':'Estudios del ISHIR 12(33), 2022','pasaje':'Cabecera, autoría, publicación 30-VIII-2022 y aviso de licencia','derechosObservados':'CC BY-NC-ND 4.0; citar y enlazar no autoriza transformación o reproducción para cesión general.'},
 'S11':{'tituloObraEnURL':'Fondos Documentales del Departamento Documentos Escritos. Período Colonial. Volumen 1','autorObraEnURL':'Archivo General de la Nación; coordinación Juan Pablo Zabala','edicion':'AGN, Buenos Aires, 2011','pasaje':'PDF pp.4–5, portada y catalogación','derechosObservados':'Permiso de reproducción parcial con mención; no licencia general de todos los fondos/cartografía.'}}
 propuesta={'delimitacion':f,'metadatosObservados6L':observado.get(x['id']),'lecturaAnteriorConservada':f['lectura_efectiva'],'nota':'Metadatos nuevos no prueban que los pasajes originales se hayan leído en la obra correcta.'}
 changes.append(addrow('bib:'+x['id'],'bibliografia','B' if x['id']=='S04' else 'A','P0',x['fila_original'],propuesta,'Fila de '+str(x['campos_originales'])+' campos para cabecera de 12. '+('La URL S04 no coincide con el título registrado: requiere resolver identidad.' if x['id']=='S04' else 'Reconstrucción de delimitación; control de enlace separado.'),sources,'no_aplica','Revisar título, autor, URL, lectura y localizador antes de corregir consumidores. Conservar nombres, declaraciones anteriores y restricciones internas.','research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv:linea'+str(x['linea_original'])))
for id,problem,group in [('limites-actuales','Límites derivados de 2010 y recortados al contorno 1869; no equivalen a delimitación oficial de hoy ni a mapa político histórico.','B'),('capa-1884','Persisten los bloqueos de 6B/6K; no incorporar capa de seis gobernaciones como territorio completo.','C'),('cesion-concurso','Bases §12–13 frente a licencias de terceros: no prometer propiedad o cesión irrestricta de sus obras.','B'),('tipografia-cormorant','Fontsource Cormorant Garamond con OFL 1.1; conservar licencia del software tipográfico.','B')]:
 addrow(id,'cartografia_derechos',group,'P0',problem,None,problem,[new['L-CONICET'],new['L-CC']] if id=='limites-actuales' else [dict(id='BASES-13',url='https://images.udesa.edu.ar/sites/default/files/2026-07/Bases-y-Condiciones-Contar-con-Datos-2026.pdf',localizador='Copia local research/muestras/bases/bases2026.txt, secciones 12–13')] if id=='cesion-concurso' else [dict(id='OFL',url='http://scripts.sil.org/OFL',localizador='frontend/node_modules/@fontsource/cormorant-garamond/LICENSE: encabezado, condiciones de distribución y copyright')] if id=='tipografia-cormorant' else [],'Referencia actual aproximada; no nueva geometría','Revisión jurídica/editorial por componente; ningún permiso emitido.','derechos-y-cartografia.md')
changes.sort(key=lambda r:(r['prioridad'],r['tipo'],r['id'])); sheet.sort(key=lambda r:(r['prioridad'],r['grupo'],r['tipo'],r['id']))
csvout('correcciones-propuestas.csv',changes);csvout('planilla-aprobacion-humana.csv',sheet);csvout('inventario-chips.csv',inv)
out('correcciones-chips.json',{'publicable':False,'correcciones':eventpatches})
out('seleccion-publica.propuesta.json',{'publicable':False,'publicationApproved':False,'regla':'Denegar por defecto. La pertenencia por fecha o a una escena no concede permiso.','escenasSeleccionadas':[],'chipsSeleccionados':[],'parrafosSeleccionados':[],'simbolosSeleccionados':[],'culturalesSeleccionados':[],'aprobacionesHumanas':[],'exclusionesObligatorias':['s13','6D:h32-conquista','ret:ley-947-1878','6E:p1983','capa-1884']})
# Congelar también entradas frontend, sin ejecutar su build ni escribir en ellas.
inputs={x['ruta'] for x in rd('research/ampliacion-concurso/6K-auditoria-editorial/insumos.sha256.json')['archivos']}
for f in K.rglob('*'):
 if f.is_file() and '__pycache__' not in f.parts:inputs.add(str(f.relative_to(ROOT)))
for name in ['FRONTEND-FASE6J.md','public/data/narrative/story.json','public/data/narrative/eventos.json','public/data/narrative/camara.json','public/data/geo/referencia/limites-provinciales-actuales.json','public/data/geo/censos/1869.geojson','public/data/geo/censos/2010.geojson','public/data/editorial/events.json','public/data/editorial/sources.json','public/data/editorial/excluded.json','scripts/build-events.mjs','scripts/build-provincial-reference.mjs','src/story/EventViews.tsx','src/story/scenes.ts','src/story/Drawer.tsx','src/styles/tokens.css','node_modules/@fontsource/cormorant-garamond/LICENSE','public/data/sources.json','tests/data-integrity.test.ts','public/data/census/viewer-metadata.json']:
 inputs.add('frontend/'+name)
for name in ['research/relato-historico-ampliado/FASE5F.md','research/contenido-editorial-v2/FASE5H.md','research/cartografia-historica-3/FASE5G.md','research/fuentes.md','research/muestras/bases/bases2026.txt','research/licencias-complementarias/conicet.md','research/licencias-complementarias/muestras/conicet_Notas_a_la_versión_2026v2.txt']:
 if (ROOT/name).exists():inputs.add(name)
out('insumos.sha256.json',{'publicable':False,'archivos':[dict(ruta=f,sha256=sha(ROOT/f)) for f in sorted(inputs)]})
summary=dict(publicable=False,publicationApproved=False,escenas=30,gruposEscenas=dict(Counter(s['grupo'] for s in scenes)),propuestasDocumentalesCompletas=sum(s['propuestaDocumentalCompleta'] for s in scenes),chipsPrincipales=len(ev['events']),estadosChips=dict(Counter(e['state'] for e in ev['events'].values())),muestraDirigida=sum(r['nivel_revision']=='muestra_dirigida' for r in inv),chipsConCorreccionEspecifica=len(FIX),agregadosPorFecha=sum(bool(e.get('agregadoPorFecha')) for e in ev['events'].values()),episodiosHijos=sum(len(e.get('children',[])) for e in ev['events'].values()),lecturas=len(ev['lecturas']),parrafos=sum(len(l['paragraphs']) for l in ev['lecturas']),simbolos=len(ev['simbolos']),culturales=len(ev['cultural']['eventos']),filasPlanilla=len(sheet),filasCorrecciones=len(changes),bibliografiaReconstruida=10,fuentesNuevasLectura3160='Transcripción íntegra leída; facsímil bloqueado 403; sin aprobación humana')
out('resumen.json',summary);print(json.dumps(summary,ensure_ascii=False,indent=2))

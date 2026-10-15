#!/usr/bin/env python3
"""Construcción determinista del paquete de investigación 5F; no consulta la red.

Ejecutar desde cualquier carpeta. Solo escribe dentro de relato-historico-ampliado.
Las lecturas son declaraciones de la investigación del 14/10/2026, no se repiten al generar.
"""
from pathlib import Path
import json
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
DATE = '2026-10-14'
SOURCES = {}
def source(id, title, author, url, locator, reading='parcial', evidence='institutional', detail='', caution=''):
    SOURCES[id] = dict(id=id, title=title, author=author, url=url, accessedOn=DATE,
        kind={'primary_document':'norm','academic':'academic'}.get(evidence,'institutional'),
        evidence=evidence, license={'name':'Derechos de la obra y de sus componentes por verificar; solo referencia y paráfrasis propia', 'status':'pending'},
        reading={'degree':reading, 'locator':locator, 'detail':detail or 'Lectura del pasaje indicado; no se declara lectura integral de la obra.', 'method':'web_text'},
        caution=caution, reuse={'text':'referencia y paráfrasis', 'images':False,'maps':False,'geometry':False})
    return id

source('agn-colonia','Fondos documentales. Período colonial','Archivo General de la Nación',
 'https://www.argentina.gob.ar/sites/default/files/librocolonia_1.pdf','pp. impresas 27–32; especialmente p. 31, lista de virreyes y referencia al bando del 1/8/1776',
 detail='PDF: lectura de las secciones sobre Virrey y Secretaría de Cámara y lista; no del volumen de 406 páginas completo.',
 caution='La guía describe fondos: no equivale a consulta del bando original. La jurisdicción virreinal no acredita ocupación de todos los espacios reclamados.')
source('agn-nacional','Fondos documentales. Período nacional','Archivo General de la Nación',
 'https://www.mininterior.gob.ar/archivo/xtras/libronacional.pdf','pp. impresas 33, 35–36, 40 y 45 (PDF pp. 29, 31–32, 36 y 41)',
 detail='PDF descargado y pdftotext -layout; lectura parcial de historia institucional del Ministerio de Gobierno.',
 caution='Se retienen las distinciones institucionales; no se adopta como censo de provincias ni como cronología diaria exhaustiva.')
source('mhn-catalogo','Tiempo de Revolución / Tiempo de Provincias. Catálogo','Museo Histórico Nacional',
 'https://museohistoriconacional.cultura.gob.ar/media/uploads/site-6/catalogo_mhn_tiempo_de_revolucion-tiempo_de_provincias_baja.pdf',
 'pp. 56–63, 70–75, 148–153, 164–165, 198–203, 210–219, 224–227, 414–415 y 432–433',
 detail='PDF descargado; pasajes leídos mediante extracción de texto. Numeración impresa distinta de la página del PDF; no se inspeccionaron imágenes de objetos ni se leyó todo el catálogo.',
 caution='Relato museográfico documentado; requiere contraste especializado. No usar ilustraciones ni planos sin licencia individual.')
source('bcn-actas','Independencia. 200 años. Boletín de la BCN 130. Anexo: Actas del año 1816','Biblioteca del Congreso de la Nación; facsímil de Asambleas Constituyentes Argentinas, Ravignani (1937)',
 'https://bcn.gob.ar/uploads/Boletin-130-completo-reducido.pdf','PDF pp. 149, 151–163; facsímil pp. 106, 108–109, 152–162; declaración pp. 156–157; sesión secreta p. 161',
 evidence='primary_document',detail='Descarga directa: pdftotext no recupera estas actas. Lectura VISUAL de páginas renderizadas: sesiones de instalación, 6, 9, 12, 18, 19, 20 y 21 de julio; no lectura completa del boletín ni de todos los debates. El 19 de julio se leyó en PDF p. 162.',
 caution='Edición documental reproducida, no manuscrito original. El alcance de una declaración política no es un límite georreferenciable.')
SOURCES['bcn-actas']['reading']['method']='pdf_render_visual'
SOURCES['agn-nacional']['reading']['method']='pdf_text_local'
SOURCES['mhn-catalogo']['reading']['method']='pdf_text_local'
source('mayo-miembros','25 de mayo de 1810 – Día de la Revolución de Mayo y Primer Gobierno Patrio','Ministerio de Defensa',
 'https://www.argentina.gob.ar/noticias/25-de-mayo-de-1810-dia-de-la-revolucion-de-mayo-y-primer-gobierno-patrio','párrafos 1–3: presidencia, secretarías y seis vocales','texto_completo',detail='Leído el cuerpo breve de la noticia; no se adoptó como explicación única de las motivaciones de todos los actores.')
source('confederacion-educar','Federación o confederación. Ideas, conceptos y palabras de 1810, CD 28','Educ.ar; documentos del Archivo Artigas y El Redactor de la Asamblea',
 'https://cdn.educ.ar/dinamico/UnidadHtml__get__fe3ded31-6ed9-4972-a1de-9caeb6ca388a/CD28/actividades/index9.html','Instrucciones orientales: arts. 2, 7–13, 16–18; decreto de 8/3/1813; cita final de Chiaramonte',evidence='primary_document',detail='Lectura de los extractos documentales transcritos y del comentario; no de las obras originales completas.',caution='Respalda proyectos en conflicto, no adhesión uniforme de las poblaciones ni límites efectivos.')
source('suipacha','7 de noviembre: Batalla de Suipacha, la primera victoria Patria','Ejército / Ministerio de Defensa',
 'https://www.argentina.gob.ar/noticias/7-de-noviembre-batalla-de-suipacha-la-primera-victoria-patria','entradilla y apartados La batalla, Los combatientes y Una bandera y un parte',
 caution='La atribución de un papel a Güemes requiere contraste: la propia nota reconoce su ausencia en el parte. No se adopta el superlativo del título ni cifras de efectivos.')
source('tucuman','24 de septiembre de 1812 – Batalla de Tucumán','Instituto Nacional Belgraniano / Ministerio de Cultura',
 'https://www.argentina.gob.ar/noticias/24-de-septiembre-de-1812-batalla-de-tucuman-su-especial-significado-segun-el-instituto',
 'párrafos sobre apoyo del Cabildo y vecinos; final: parte de Manuel Belgrano de 26/9/1812',evidence='primary_document',
 detail='Lectura del parte transcrito completo al final y de los párrafos sobre movilización. No consulta del original del AGN.',
 caution='Se distingue el parte de victoria, escrito por un contendiente, de la valoración conmemorativa. No se adopta que Tucumán y Salta hayan sido las únicas batallas campales.')
source('salta','20 de febrero: Aniversario de la Batalla de Salta','Ministerio de Cultura / Instituto Nacional Belgraniano',
 'https://www.argentina.gob.ar/noticias/20-de-febrero-aniversario-de-la-batalla-de-salta','entradilla; párrafos sobre reorganización, Castañares y rendición',caution='No se adopta el titular como prueba de control permanente de todo el Norte.')
source('san-lorenzo','208° aniversario del combate de San Lorenzo','Ministerio de Defensa',
 'https://www.argentina.gob.ar/noticias/rossi-en-el-208deg-aniversario-del-combate-de-san-lorenzo-celebro-la-reincorporacion-de',
 'párrafo que comienza El combate de San Lorenzo tuvo lugar: fecha, localidad y mando',caution='Una efeméride institucional; falta parte militar y localización específica del campo.')
source('exodo','23 de agosto: aniversario del Éxodo Jujeño','Ministerio de Cultura',
 'https://www.argentina.gob.ar/node/437196','cuerpo de la noticia: orden de retirada, desplazamiento de población y relación con Tucumán', 'extracto_buscador',detail='Solo extracto de búsqueda; no se declara lectura del bando ni del cuerpo completo.',caution='No usar kilómetros, unanimidad de adhesión ni trayecto exacto sin leer el bando y estudios sociales.')
source('belgrano-campanas','20 de Junio – Paso a la inmortalidad del general Manuel Belgrano','Ministerio de Cultura',
 'https://www.argentina.gob.ar/noticias/20-de-junio-paso-la-inmortalidad-del-general-manuel-belgrano',
 'pasaje Tras los reveses de Vilcapugio y Ayohuma; apartado sobre reemplazo de Rondeau','extracto_buscador',detail='Extractos de búsqueda leídos; no artículo completo.',caution='Fecha de Sipe Sipe: esta nota dice 28/11/1815; otras fuentes del AGN dicen 29. Se conserva solo año/mes hasta cotejo.')
source('agn-privados','Fondos documentales. Archivos privados, tomo I','Archivo General de la Nación',
 'https://www.argentina.gob.ar/sites/default/files/archivos_privados.tomoi__0.pdf','extractos indexados sobre Huaqui (20/6/1811) y Sipe Sipe (29/11/1815)','extracto_buscador',detail='No se leyó el PDF; solo los extractos localizados por búsqueda. Páginas pendientes.')
source('chile-batallas','Batallas durante la Reconquista y la Patria Nueva (1814–1819)','Memoria Chilena, Biblioteca Nacional de Chile',
 'https://www.memoriachilena.gob.cl/602/w3-article-100852.html','párrafos de organización en Mendoza y de Chacabuco, Cancha Rayada, Maipú y expedición al Perú',
 detail='Leído el ensayo de la página; no los libros enlazados de Lynch, Jocelyn-Holt, Lara ni Barros Arana.',caution='El cuerpo contiene simplificaciones del cierre de la guerra; no se adopta un fin total de la resistencia realista en 1818. Licencia del ensayo no cubre objetos digitales.')
source('mata-salta','La guerra de independencia en Salta y la emergencia de nuevas relaciones de poder','Sara Mata de López, CONICET / Universidad Nacional de Salta',
 'https://ri.conicet.gov.ar/bitstream/handle/11336/62533/CONICET_Digital_Nro.65946375-ed27-4def-a723-0405067536cf_d-2-23.pdf?isAllowed=y&sequence=5',
 'pp. PDF 1–2 y 14–15; movilización rural, fuero militar y conflicto con el Cabildo de Jujuy',evidence='academic',
 detail='Lectura de estos pasajes del artículo; referencias bibliográficas finales y edición original pendientes.')
source('guemes-vida','Un recorrido por la vida de Martín Miguel de Güemes','CONICET; entrevista a Sara Mata',
 'https://www.conicet.gov.ar/un-recorrido-por-la-vida-de-martin-miguel-de-guemes/','apartado Gobernador de Salta','extracto_buscador',detail='Extracto leído: nombramiento de 1815 y oposición salto-jujeña.',caution='No es línea independiente del trabajo de Mata. El día de elección se cotejará; aquí se usa solo 1815.')
source('pehuenches-conicet','La presencia mapuche y de sus ancestros en Mendoza desde épocas precolombinas','CONICET; Bruno Geller, entrevistas a Bragoni, Escolar y Briones',
 'https://www.conicet.gov.ar/la-presencia-mapuche-y-de-sus-ancestros-en-mendoza-desde-epocas-precolombinas/',
 'Conjunto de evidencias: párrafos de Carripihue, Quichudeo, Inalicán y tratado de 1816; pasajes sobre capturas y traslados de fines del XIX',
 detail='Leídos esos pasajes y las advertencias sobre identidades; no los documentos primarios citados.',caution='Voces de investigadores, no consulta directa con comunidades ni autoría indígena acreditada.')
source('vilarino-2024','Alianzas interétnicas en Cuyo a inicios del siglo XIX: parcialidades mapuche-pehuenches y gobierno sanmartiniano','Martín R. Vilariño (2024), Revista del Museo de Antropología 17(3), 221–234. DOI 10.31048/c02v0e33',
 'https://revistas.unc.edu.ar/index.php/antropologia/article/download/43815/47609/199532','resumen en primera página','resumen',evidence='academic',detail='Solo resumen indexado: relaciones diplomáticas durante 1814–1816; no se usa como lectura completa ni como segunda corroboración del tratado específico.',caution='Licencia CC BY-NC-SA informada por la ficha intermediaria, no verificada en el original. Solo referencia, sin reproducción.')
source('ternavasio-mujeres','Las princesas de la Independencia','Marcela Ternavasio, CONICET (2019)',
 'https://www.conicet.gov.ar/las-princesas-de-la-independencia-2/','párrafos iniciales sobre diversidad de experiencias femeninas y pasajes de diplomacia dinástica de 1816',evidence='academic',detail='Lectura parcial del ensayo firmado por especialista; no de sus investigaciones enlazadas.')
source('morales-afro','La Revolución de los esclavos mendocinos','Gabriel Morales, INCIHUSA-CONICET (2016)',
 'https://incihusa.conicet.gov.ar/la-revolucion-de-los-esclavos-mendocinos/','párrafos de mayo de 1812: Joaquín Fretes, Bernardo, expediente criminal; párrafo final sobre demandas de mujeres esclavizadas',evidence='academic',detail='Leído el ensayo firmado; el expediente judicial y el estudio de Bragoni se conocen por esta mediación, no por consulta directa.')
source('mujeres-independencia','Las mujeres en la Independencia','Ministerio de Cultura',
 'https://www.argentina.gob.ar/noticias/las-mujeres-en-la-independencia','apartado María Remedios del Valle','extracto_buscador',detail='Extracto extenso leído. No se adopta fecha de nacimiento, cifras de heridas ni detalles biográficos sin expediente.')
source('peru-proclamacion','Cartilla de información legislativa 2021–2026','Congreso del Perú',
 'https://www3.congreso.gob.pe/Docs/constitucion/cartillas/cartilla_legislativa_2021-2026/files/basic-html/page7.html','p. 7: acta del Cabildo del 15 y proclamación del 28/7/1821','extracto_buscador',detail='Pasaje indexado leído; no la cartilla completa.',caution='El propio texto distingue Lima del conjunto del Perú.')
source('ayacucho','Santuario Histórico de la Pampa de Ayacucho','SERNANP, Perú',
 'https://www.gob.pe/institucion/sernanp/informes-publicaciones/1793229-santuario-historico-de-la-pampa-de-ayacucho',
 'primeros párrafos: 9/12/1824 y pampa junto a Quinua','extracto_buscador',detail='Extracto institucional leído; no se descargó ni reutilizó el mapa.')
source('rivadavia','Bernardino Rivadavia (1826–1827)','Casa Rosada, galería de presidentes',
 'https://www.casarosada.gob.ar/galeria-de-presidentes/470-bernardino-rivadavia-1826-1827?template=blank','ficha completa: cargo y mandato 8/2/1826–27/6/1827','texto_completo')
source('caseros','La Confederación Argentina y el proyecto de organización territorial','Museo Casa Rosada',
 'https://www.argentina.gob.ar/secretariageneral/museo-casa-rosada/la-confederacion-argentina-y-el-proyecto-de-organizacion-territorial',
 'tres párrafos del cuerpo: oposición a Rosas, composición del Ejército Grande, Caseros y secesión','texto_completo')
source('agn-ba','Estado de Buenos Aires. Fondos documentales, División Nacional','Archivo General de la Nación',
 'https://www.argentina.gob.ar/sites/default/files/estado_de_buenos_aires.pdf','pp. impresas 365–371 y 374; Cepeda en p. 374 (PDF pp. 10–11); tratados con Yanquetruz en pies de imagen',
 detail='Lectura parcial del texto institucional y pasajes de Cepeda/Pavón; no lectura paleográfica de tratados fotografiados.')
source('pavon','Batalla de Pavón','Comisión Nacional de Monumentos / Ministerio de Cultura',
 'https://www.argentina.gob.ar/node/418086','entradilla: 17/9/1861, sur de Santa Fe','extracto_buscador',detail='Solo extracto. Se contrasta el resultado institucional con AGN, no se reconstruye la táctica.')
source('cepeda-1820','Batalla de Cepeda','Comisión Nacional de Monumentos / Ministerio de Cultura',
 'https://www.argentina.gob.ar/node/418092','entradilla: 1/2/1820','extracto_buscador',detail='Solo extracto, complementado con lectura del Pacto del Pilar.')
source('autonomia-santiago','Provincia de Santiago del Estero','Argentina.gob.ar',
 'https://www.argentina.gob.ar/node/207388','párrafo de autonomía de 1820 e Ibarra','extracto_buscador',detail='Solo extracto histórico; no se toman autoridades contemporáneas ni relato de fundación urbana de esta página.')
source('pacto-federal','Pacto Federal (4/1/1831)','Gobiernos de Buenos Aires, Entre Ríos y Santa Fe; copia Educ.ar',
 'https://backend.educ.ar/refactor_resource/get-attachment/22650','preámbulo, arts. 1–5 y 15–17, adicional y ratificación; fuente declarada Gianello (1978), p. 394',evidence='primary_document',detail='Lectura parcial de transcripción de seis páginas; las firmas son de representantes, no de los tres gobernadores.')
source('presidentes','Presidentes: galería histórica','Casa Rosada',
 'https://www.casarosada.gob.ar/nuestro-pais/presidentes','entradas de Mitre, Sarmiento, Avellaneda, Roca I, Perón I–II, Illia, Lanusse, Videla, Galtieri, Bignone, Alfonsín y Menem',
 detail='Índice leído con años; no todas las biografías. Se registran años, no se infieren días de transferencia.',caution='La galería no es fuente suficiente de legitimidad democrática: los gobiernos militares se identifican con sus fichas individuales y documentación del golpe.')
source('derqui','Santiago Derqui (1860–1861)','Casa Rosada',
 'https://www.casarosada.gob.ar/galeria-de-presidentes/468-santiago-derqui-1860-1861?template=blank','cargo, vicepresidencia y mandato','extracto_buscador',detail='Ficha breve indexada leída: 5/3/1860–5/11/1861.')
source('galtieri','Leopoldo Fortunato Galtieri (1981–1982)','Casa Rosada',
 'https://www.casarosada.gob.ar/informacion/discursos/18-nuestro-pais/galeria-de-presidentes/425-leopoldo-fortunato-galtieri-1981-1982',
 'cargo de facto; mandato 22/12/1981–18/6/1982','extracto_buscador',detail='Ficha indexada leída. No confundir su renuncia con el fin de la dictadura.')
source('hayes','Sentencia arbitral sobre límites entre Argentina y Paraguay, 12/11/1878','Rutherford B. Hayes; archivo de tratados de Cancillería',
 'https://tratados.cancilleria.gob.ar/tratado_archivo.php?caso=pdf&id=k6Kilw%3D%3D&tipo=kg%3D%3D&tratados_id=kqSjnpg%3D',
 'PDF p. 4, traducción, decisión sobre Pilcomayo–Verde y Villa Occidental',evidence='primary_document',detail='Leída traducción castellana de la decisión y fecha, con OCR defectuoso contrastado con extracto indexado. No lectura integral del tratado de 1876.')
source('organizacion-estado','La Pacificación Política y la Organización del Estado','Museo de la Inmigración / Dirección Nacional de Migraciones',
 'https://www.argentina.gob.ar/interior/migraciones/museo/el-estado-y-la-inmigracion/la-pacificacion-politica-y-la-organizacion-del-estado',
 'primeros párrafos: montoneras de 1860–1870, guerra de Paraguay 1865–1870 y crisis de 1880','extracto_buscador',detail='Extracto extenso leído. No se adopta el relato de pacificación total ni de modernización como evaluación consensuada.')
source('ley-capital','Ley 1029, capitalización de Buenos Aires','Congreso Nacional / texto oficial',
 'https://www.argentina.gob.ar/normativa/nacional/ley-1029-48865/texto','arts. 1–9, especialmente 6 y 8; colofones del 20 y 21/9/1880','texto_completo','primary_document',caution='La vigencia está condicionada a cesión provincial: sanción no equivale a implementación inmediata.')
source('ley-chile','Ley 1116, aprobación del tratado de límites con Chile','Congreso Nacional / texto oficial',
 'https://www.argentina.gob.ar/normativa/nacional/ley-1116-216105','ficha: sanción 11/10/1881; resumen de aprobación','ficha',detail='Se leyó la ficha, no el articulado ni todo el tratado de 23/7/1881. No habilita trazar límites.')
source('beagle','Ley 23.172 y Tratado de Paz y Amistad con Chile','Congreso Nacional; gobiernos de Argentina y Chile',
 'https://www.argentina.gob.ar/normativa/nacional/26322/texto','ley art. 1; tratado preámbulo, arts. 1, 7–10 y 14–16',evidence='primary_document',detail='Lectura parcial: firma 29/11/1984, aprobación 14/3/1985, delimitación y navegación; no se digitalizaron coordenadas ni cartas anexas.')
source('beagle-ratificacion','Homenaje conjunto a la mediación papal por el Beagle','Cancillería argentina',
 'https://www.cancilleria.gob.ar/es/actualidad/comunicados/beatificacion-de-juan-pablo-ii-manana-la-argentina-y-chile-haran-un-homenaje',
 'primer párrafo: firma 29/11/1984 y canje 2/5/1985','extracto_buscador',detail='Solo pasaje indexado; falta acta de canje.')
source('malvinas-ar-historia','Cuestión Malvinas: antecedentes históricos','Cancillería argentina',
 'https://cancilleria.gob.ar/es/politica-exterior/cuestion-malvinas/antecedentes/antecedentes-historicos',
 'pasajes sobre 1764–1774, 1811, Jewett 1820, Comandancia 1829 y enero de 1833',
 detail='Lectura del texto servido por búsqueda, amplio pero no cotejado con originales diplomáticos.',caution='Fuente de posición de una parte. No se adoptan como consenso el descubrimiento, títulos jurídicos, acuerdo verbal de 1771 ni control continuo de todo el archipiélago.')
source('malvinas-uk-historia','Falkland Islanders must be masters of their own fate','Foreign & Commonwealth Office; William Hague (2012)',
 'https://www.gov.uk/government/news/falkland-islanders-must-be-masters-of-their-own-fate',
 'párrafos de posesión en 1765 y expulsión de guarnición en 1833','parcial',detail='Lectura del pasaje histórico del artículo; fuente diplomática británica, no investigación independiente.',caution='No se adopta como consenso que no hubiera protesta argentina ni que no salieran civiles en 1833.')
source('malvinas-2065','Resolución 2065 (XX), 16/12/1965','Asamblea General de la ONU; transcripción IRI-UNLP',
 'https://www.iri.edu.ar/publicaciones_iri/IRI%20COMPLETO%20-%20Publicaciones-V05/Publicaciones/I2/I2-2D.htm',
 'preámbulo y párrafos operativos 1–2','texto_completo','primary_document',detail='Texto íntegro de la transcripción leído; original de docs.un.org inaccesible (403). La ficha ONU confirma fecha y número.',caution='No adjudica soberanía a ninguna parte. Falta cotejo tipográfico con original ONU.')
source('malvinas-2065-onu','Registro de votación A/RES/2065(XX)','Biblioteca Digital de Naciones Unidas',
 'https://digitallibrary.un.org/record/661370','número de resolución y fecha de votación 1965-12-16','ficha',detail='Ficha indexada, no texto de resolución; no se usa como fuente del contenido de los párrafos.')
source('malvinas-502','Resolución 502 (1982), 3/4/1982','Consejo de Seguridad de la ONU; copia IRI-UNLP',
 'https://www.iri.edu.ar/publicaciones_iri/manual/Malvinas/RESOLUCION%20502.pdf',
 'p. 1, preámbulo y párrafos operativos 1–3','texto_completo','primary_document',detail='Transcripción completa de una página; original ONU bloqueado por 403, ficha oficial confirma fecha.',caution='No decide soberanía; exige cese y retirada argentina, exhorta a solución diplomática.')
source('malvinas-1971','Período 1966–1982: comunicaciones y negociaciones','Cancillería argentina',
 'https://cancilleria.gob.ar/es/politica-exterior/cuestion-malvinas/antecedentes/periodo-1966-1982',
 'Declaración Conjunta 1/7/1971 y notas de 5/8/1971, fórmula de reserva y medidas prácticas',
 detail='Lectura de estos párrafos y de la fórmula transcrita; no de todos los expedientes negociadores.',caution='Vuelos, escuelas o servicios no transfieren soberanía.')
source('malvinas-guerra-nam','The British Army and the Falklands War','National Army Museum, Reino Unido',
 'https://www.nam.ac.uk/explore/british-army-and-falklands-war','Invasion, Landing, Goose Green y Surrender',
 detail='Lectura parcial de cuatro secciones: 2/4, 21/5, 28–29/5 y 14/6 de 1982; no se reutiliza mapa ni se dibujan itinerarios.',caution='Relato institucional británico; se retienen hechos fechados, no legitimación jurídica ni interpretación única de decisiones militares.')
source('armada-mayo','Efemérides navales: mayo','Armada Argentina',
 'https://www.argentina.gob.ar/armada/efemerides-navales/mayo',
 '2 de mayo de 1982 (General Belgrano), 4 de mayo (Sheffield) y 17 de mayo de 1814 (Montevideo)',
 detail='Lectura de estos tres apartados; coordenada transcrita del Belgrano con resolución de un minuto, datum y error posicional no informados.',
 caution='El texto comprime ataque y hundimiento del Sheffield; en esta fase solo se afirma ataque del 4/5. No se adopta su fecha de toma terrestre de Montevideo para resolver capitulación/entrada.')
source('malvinas-academia','La diplomacia boliviana en la cuestión de Malvinas. Remembranza de hitos a favor de la Argentina a 40 años del conflicto','Rene Quisbert Aguilar (2022), Relaciones Internacionales 31(62), e152, 196–217. DOI 10.24215/23142766e152',
 'https://revistas.unlp.edu.ar/RRII-IRI/article/download/13691/12816/50713','pp. 200–201 y 212: nota de 14/6/1833 y retorno a negociaciones',evidence='academic',
 detail='Lectura parcial de estos pasajes. El autor declara que el original de la nota no fue localizado; no se asume acceso a ese original.',caution='Estudio explícitamente favorable a Argentina; no es árbitro neutral de títulos de soberanía. Su nota refiere 2 de enero y requiere distinguir llegada de expulsión.')
source('malvinas-ar-2026','Cuestión de las Islas Malvinas: la Argentina reafirma sus legítimos derechos de soberanía, 3/1/2026','Cancillería argentina',
 'https://cancilleria.gob.ar/es/actualidad/noticias/cuestion-de-las-islas-malvinas-la-argentina-reafirma-sus-legitimos-derechos-de-4',
 'primeros tres párrafos: mantenimiento del reclamo y posición sobre negociación','extracto_buscador',detail='Declaración contemporánea leída en extracto; posición oficial, no hecho consensuado sobre población de 1833.')
source('malvinas-uk-2026','Doing business with the Falkland Islands','FCDO, gobierno del Reino Unido',
 'https://www.gov.uk/guidance/doing-business-with-the-falkland-islands','The status of the Falkland Islands; fecha de consulta 14/10/2026',
 detail='Lectura de sección sobre estatus, autodeterminación y administración. No se adopta la exclusión de jurisdicción argentina como adjudicación internacional.',caution='Posición británica; distinguir administración efectiva de soberanía disputada.')
source('malvinas-onu-estatus','Islas Malvinas (Falkland Islands), Territorios No Autónomos','ONU, Descolonización',
 'https://www.un.org/dppa/decolonization/es/nsgt/falkland-islands-malvinas','Incluido en la lista; Potencia administradora; Medida conexa','extracto_buscador',detail='Extracto indexado leído. Apertura directa devuelve desafío JavaScript. No se presentan cifras demográficas como actuales.')
source('madrid-1989','Declaración Conjunta de Madrid, 19/10/1989','Gobiernos de Argentina y Reino Unido; archivo de tratados',
 'https://tratados.cancilleria.gob.ar/tratado_archivo.php?caso=pdf&id=mKComA%3D%3D&tipo=kg%3D%3D&tratados_id=kqCpl5c%3D',
 'cabecera y fecha','ficha',detail='Documento localizado, solo cabecera indexada leída; cláusulas aún pendientes.')

# Reutilización acotada de 4C y 5C: no inventar una segunda lectura primaria.
PROJECT = ROOT.parents[1]
old_sources = json.loads((PROJECT/'research/contenido-editorial/sources.review.json').read_text())
LOCAL_LOC={
 'pacto-pilar-1820':'Copia local research/contenido-editorial/muestras/pilar.txt: preámbulo y arts. 1–10; particularmente art. 6 sobre deslindes',
 'acuerdo-san-nicolas-1852':'Copia local research/contenido-editorial/muestras/sannicolas.txt: preámbulo, arts. 1–6 y 18–19',
 'ley-1532-1884':'Copia local research/historia/muestras/ley1532_educar.txt: arts. 1–6 y comienzo del art. 7; especialmente arts. 1, 4–6',
}
for sid in ['pacto-pilar-1820','acuerdo-san-nicolas-1852','ley-1532-1884']:
    s=next(s for s in old_sources if s['id']==sid)
    source(sid,s['title'],s.get('author',''),s['url'],LOCAL_LOC[sid],evidence='primary_document',
      detail='Ficha bibliográfica heredada de 4C; lectura 5F limitada a los pasajes de la copia local indicados en el localizador. No nueva descarga ni repetición de la lectura completa de 4C.')
    SOURCES[sid]['reading']['method']='local_existing_copy'
source('5c-ordenanza','Verificación 5C de la Ordenanza de 1782 y modificaciones de 1783','Investigación interna 5C',
 '../revision-editorial/FASE5C.md','§2.1 y §3; ejemplo ordenanza-intendentes-1782','informe_previo','unverified',
 detail='Leído informe y ejemplo. No se repitieron las lecturas primarias de 5C; evidencia heredada y condicionada para este paquete.')
source('5c-provincializaciones','Verificación 5C de provincializaciones y decreto 905/90','Investigación interna 5C',
 '../revision-editorial/FASE5C.md','§2.1–2.3; ejemplos ley-14037-1951 y ley-23775-1990','informe_previo','unverified',
 detail='Se leyeron informe y enlaces de los ejemplos. No se declara nueva consulta del Diario de Sesiones de 1951 ni del decreto 905/90.')
source('5c-flores','Verificación 5C del Pacto de Flores','Investigación interna 5C',
 '../revision-editorial/FASE5C.md','§2.1 y ejemplo pacto-flores-1859','informe_previo','unverified',detail='Se hereda discrepancia 10/11 y propuesta firma/ratificación; no nueva revisión del facsímil.')
source('5c-calfucura','Verificación 5C de Calfucurá y Salinas Grandes','Investigación interna 5C',
 '../revision-editorial/FASE5C.md','§2.2 y ejemplo salinas-grandes-1841','informe_previo','unverified',detail='Informe y ficha leídos; legajo AGN Sala X 26.1.2 no consultado en 5F. Se mantiene condicionado.')
source('ley-14408','Ley 14.408, provincialización de territorios nacionales','Congreso Nacional',
 'https://www.argentina.gob.ar/normativa/nacional/ley-14408-197786/texto','arts. 1, 2 y 10; ficha y colofón',evidence='primary_document',
 detail='Lectura parcial del texto web. La ficha y el colofón tienen diferencia 15/16 de junio: se usa mes; no se deriva configuración posterior.')
source('ley-23775','Ley 23.775, texto actualizado y marcas de modificación','Congreso Nacional',
 'https://www.argentina.gob.ar/normativa/nacional/ley-23775-176/actualizacion','fecha, arts. 1–4 y 10–11; marcas de observación de 1990 e incorporación de 2009',evidence='primary_document',
 detail='Lectura parcial. Se separa texto original observado de adición de 2009; no se proyecta esta última hacia 1990.')
source('5c-constitucion','Constitución de 1853: lectura de 4C y revisión de contratos 5C','Investigación interna 4C/5C',
 '../contenido-editorial/FASE4C.md','§2 y §3.4; evento constitucion-1853','informe_previo','unverified',detail='Leído informe y ficha 4C. Art. 64 original no reconsultado en 5F; no sustituir por numeración constitucional actual.')

def link(sid, supports, loc=None):
    return dict(sourceId=sid, locator=loc or SOURCES[sid]['reading']['locator'], soporta=supports,
                lectura=SOURCES[sid]['reading']['degree'])
def claim(id,text,sids,state='condicionado',locs=None):
    return dict(id=id,text=text,estado=state,fuentes=[link(s,text,(locs or {}).get(s)) for s in sids])

META=dict(schemaVersion='5F-review-1',generatedOn=DATE,provisional=True,reviewStatus='en_revision',
 validation={'status':'pending'},humanReview={'status':'no_realizada','approved':False},
 contractNote='Investigación compatible conceptualmente con HistoricalEvent y EditorialEvent 5D. Extensiones 5F explícitas; no es un paquete importable por el frontend. Los estados condicionada y pendiente exigen adaptación futura, no se convierten en solida para pasar un validador.')
CLASS={
 'A':'Cambio de jurisdicción formal', 'B':'Cambio de control efectivo documentado',
 'C':'Cambio institucional o político sin modificación cartográfica inmediata acreditada',
 'D':'Conflicto, reclamación o disputa territorial', 'E':'Hecho de contexto sin cambio territorial directo'}
EVENTS=[]
def event(id,date,title,summary,consequence,classes,sids,authorities,place,chapter,state='condicionado',end=None,detail=None,reserve=None,nature='political'):
    parts=date.split('-'); y=int(parts[0]); d=dict(year=y,precision='exact' if len(parts)==3 else 'year' if len(parts)==1 else 'circa',label=date)
    if len(parts)>1:d['month']=int(parts[1])
    if len(parts)>2:d['day']=int(parts[2])
    cs=[claim(id+'-hecho',summary,sids,state),claim(id+'-consecuencia',consequence,sids,state)]
    note=reserve or ('El hecho central está respaldado por pasaje primario leído; sigue pendiente revisión especializada.' if state=='corroborado' else 'Fuentes institucionales, lectura limitada o evidencia heredada; completar contraste primario/académico antes de publicación.')
    EVENTS.append(dict(id=id,title=title,actDate=d,nature=nature,summary=summary,periodIds=[chapter],grandPeriodId=chapter,
      category='point_event',sourceIds=sids,license={'name':'Redacción del proyecto; licencia por definir','status':'pending'},
      uncertainty={'level':'medium','kinds':['nominal_not_effective'] if 'A' in classes else [],'note':note},
      validation={'status':'pending'},provisional=True,reviewStatus='en_revision',
      location={'status':'unlocated','reason':'Lugar nombrado; coordenadas del acontecimiento no verificadas. No sustituir por centro urbano o monumento.'},
      cartographicRelation={'status':'none','reason':'Evidencia histórica textual; sin geometría asociada por esta fase.'},
      authorityIds=authorities,claims=cs,
      editorial=dict(estado='solida' if state=='corroborado' else 'condicionada',motivoEstado=note,
       corroboracion={'grado':state,'alcance':'Afirmaciones de esta ficha; no validación humana ni cartográfica','reservas':[] if state=='corroborado' else [note]},
       categoriaHecho=[CLASS[c] for c in classes],explicacionAmpliada=detail or summary+' '+consequence,
       actores=[],fechas={'acto':{'fecha':date,'tipo':'acto_o_inicio_del_proceso','estado':state,'fuente':sids[0]}},
       fuentePrincipal={'sourceId':sids[0],'locator':SOURCES[sids[0]]['reading']['locator']},
       fuentes=[link(s,'hecho, cronología y consecuencia, dentro del alcance de lectura declarado') for s in sids],
       ubicacion={'estado':'lugar_nombrado','lugarDocumentado':place,'coordenadas':None},
       asociacionConCapas='No inferir fronteras a partir de un hito. Cortes censales complementarios sin equivalencia territorial.',
       queNoPermiteConcluir='No acredita límites precisos, control uniforme ni consenso de todas las poblaciones.',
       revisionHumana=['Historia argentina','Control bibliográfico'],
       relacionHistoriaMapa={'clases':classes,'consecuencia':consequence,'nuevoPoligonoAutomatico':False,'geometriaAcreditada':False})))
    if end:EVENTS[-1]['editorial']['fechas']['intervalo']={'fecha':date+'/'+end,'tipo':'intervalo','estado':state,'fuente':sids[0]}
    return EVENTS[-1]

# Cuarenta hitos editoriales. Un hito puede abrir un proceso, no finge un instante único.
event('h01-virreinato','1776','Un nuevo virreinato, dentro de una monarquía',
 'La Corona creó el Virreinato del Río de la Plata y nombró a Pedro de Cevallos virrey. Buenos Aires se convirtió en cabecera de una organización imperial.',
 'Cambió la dependencia administrativa de distintas jurisdicciones. Su extensión nominal no prueba dominio efectivo sobre espacios indígenas.',
 ['A'],['agn-colonia'],['a-cevallos'],'Buenos Aires y jurisdicciones del nuevo virreinato','cap-1')
event('h02-intendencias','1782','Reorganizar para gobernar y recaudar',
 'La Ordenanza de Intendentes de 1782 fue modificada en 1783 antes de su aplicación. Las jurisdicciones no deben confundirse con las provincias actuales.',
 'La reforma reorganizó administración, hacienda y mandos. Deben distinguirse la lista original y su modificación de 1783.',
 ['A'],['5c-ordenanza'],['a-vertiz'],'Virreinato del Río de la Plata','cap-1',end='1783',reserve='Evidencia heredada de 5C; no se repite su verificación normativa.')
event('h03-crisis-imperial','1806','Milicias y crisis de la monarquía',
 'Las invasiones británicas y la crisis dinástica española alteraron la autoridad imperial. Las milicias porteñas adquirieron capacidad de intervención política.',
 'El problema de quién podía gobernar en ausencia del rey abrió alternativas de autonomía; el resultado independiente todavía no estaba decidido.',
 ['C','E'],['mhn-catalogo','agn-colonia'],['a-sobremonte','a-liniers','a-cisneros'],'Buenos Aires; crisis política en la monarquía española','cap-1',end='1809')
event('h04-mayo','1810-05-25','Mayo: una junta busca obediencia',
 'En Buenos Aires se formó la Junta presidida por Cornelio Saavedra, con Mariano Moreno y Juan José Paso como secretarios. Se invocaba a Fernando VII.',
 'La nueva autoridad buscó adhesiones y encontró resistencias. No reemplazó al poder colonial de manera simultánea en todo el antiguo virreinato.',
 ['C'],['mayo-miembros','agn-nacional'],['a-primera-junta'],'Buenos Aires','cap-2')
event('h05-primer-norte','1810','Hacia el Alto Perú: victorias y retrocesos',
 'La expedición enviada al Norte consiguió la victoria de Suipacha, en el actual territorio boliviano, pero la campaña no aseguró un dominio duradero del Alto Perú.',
 'Los avances y retrocesos militares muestran un espacio disputado; no constituyen una incorporación de Bolivia a una Argentina de fronteras actuales.',
 ['B','D'],['suipacha','mhn-catalogo'],['a-primera-junta','a-junta-grande'],'Suipacha; Alto Perú','cap-2',end='1811',nature='military')
event('h06-gobiernos','1811-09-23','De juntas a triunviratos y Directorio',
 'La Junta Grande dio paso al Primer Triunvirato. En octubre de 1812 se estableció otro triunvirato y en enero de 1814 un director supremo.',
 'Cambió la forma del poder ejecutivo, mientras seguía en discusión la representación de los pueblos y la obediencia a Buenos Aires.',
 ['C'],['agn-nacional','mhn-catalogo'],['a-junta-grande','a-triunvirato-1','a-triunvirato-2','a-posadas'],'Buenos Aires y jurisdicciones que reconocían al gobierno central','cap-2',end='1814')
event('h07-exodo','1812-08-23','El Éxodo Jujeño: la guerra desplaza a la población',
 'La retirada dirigida por Manuel Belgrano incluyó el desplazamiento de población desde Jujuy. La guerra afectó hogares, alimentos y medios de subsistencia.',
 'La población participó y soportó costos de una estrategia militar. Una retirada no equivale a una cesión formal de jurisdicción.',
 ['B','E'],['exodo','mata-salta'],['a-triunvirato-1'],'Jujuy y camino hacia Tucumán','cap-2',reserve='Fecha en extracto institucional; falta bando completo y estudio de coerción, resistencias y experiencias familiares. No se acredita aquí itinerario exacto.',nature='military')
event('h08-tucuman','1812-09-24','Tucumán: sostener la revolución',
 'El ejército de Belgrano venció en Tucumán con apoyo y recursos locales. Su parte del 26 de septiembre comunicó la victoria del día 24.',
 'El avance realista fue detenido en esta campaña. El triunfo no fijó una frontera nacional ni terminó la guerra en el Norte.',
 ['B'],['tucuman'],['a-triunvirato-1'],'Campo de las Carreras, San Miguel de Tucumán','cap-2',state='corroborado',nature='military',reserve='Corroboración limitada a fecha y victoria relatadas en el parte. Lectura por transcripción; costos sociales y alcance espacial requieren ampliación.')
event('h09-asamblea','1813','La Asamblea: soberanía y libertades con límites',
 'La Asamblea del Año XIII afirmó su soberanía y adoptó reformas como la libertad de vientres. No declaró la independencia ni sancionó una constitución.',
 'Las reformas alteraron instituciones y relaciones sociales, pero la esclavitud persistió. La representación nacional propuesta chocó con el proyecto confederal oriental.',
 ['C'],['agn-nacional','confederacion-educar','mhn-catalogo'],['a-triunvirato-2'],'Buenos Aires; provincias y pueblos representados o en conflicto','cap-2')
event('h10-san-lorenzo','1813-02-03','San Lorenzo y la guerra sobre el Paraná',
 'Los granaderos dirigidos por José de San Martín combatieron contra fuerzas realistas en San Lorenzo, en la actual provincia de Santa Fe.',
 'El combate ayuda a comprender la guerra fluvial y costera; no documenta por sí mismo un cambio de jurisdicción ni una frontera nueva.',
 ['E'],['san-lorenzo'],['a-triunvirato-2'],'San Lorenzo, Santa Fe','cap-2',nature='military')
event('h11-salta','1813-02-20','Salta: una victoria que no clausura el frente',
 'El Ejército del Norte, al mando de Belgrano, venció a las fuerzas realistas en Salta y obtuvo su rendición.',
 'El éxito permitió reanudar operaciones hacia el Alto Perú. Las posteriores invasiones impiden representar el Norte como un espacio definitivamente pacificado.',
 ['B'],['salta','mhn-catalogo'],['a-triunvirato-2'],'Castañares y ciudad de Salta','cap-2',nature='military')
event('h12-reveses','1813','Vilcapugio y Ayohuma: la independencia también retrocede',
 'Después de Salta, el ejército de Belgrano sufrió derrotas en Vilcapugio y Ayohuma, en el Alto Perú, y tuvo que retirarse.',
 'La secuencia obliga a distinguir una victoria de la capacidad de mantener una región. Las campañas se desarrollaron en la actual Bolivia.',
 ['B','D'],['belgrano-campanas'],['a-triunvirato-2'],'Vilcapugio y Ayohuma, Alto Perú','cap-2',reserve='Año y resultado en extractos institucionales; no se presentan días ni emplazamientos precisos sin partes y bibliografía leída.',nature='military')
event('h13-montevideo','1814','Montevideo: cae un bastión realista',
 'La campaña naval conducida por Guillermo Brown y la presión terrestre culminaron en la rendición de Montevideo a las fuerzas revolucionarias.',
 'Se perdió un centro realista del Río de la Plata. El posterior predominio artiguista y la invasión portuguesa muestran que no hubo control porteño continuo de la Banda Oriental.',
 ['B'],['armada-mayo','mhn-catalogo'],['a-posadas','a-vigodet'],'Montevideo y Río de la Plata','cap-2',nature='military')
event('h14-proyectos-federales','1815','Artigas y los proyectos de autogobierno',
 'La Liga de los Pueblos Libres disputó la centralización porteña. En Misiones, Andrés Guacurarí impulsó un proyecto de autogobierno de pueblos guaraníes.',
 'Existieron organizaciones políticas coexistentes y proyectos indígenas. La invasión portuguesa iniciada en 1816 alteró esa relación de fuerzas.',
 ['C','D'],['confederacion-educar','mhn-catalogo'],['a-artigas','a-guacurari','a-alvarez-thomas'],'Litoral, Banda Oriental y pueblos de Misiones','cap-2',end='1819')
event('h15-sipe-sipe','1815-11','Sipe Sipe y la persistencia de la guerra norteña',
 'La expedición del Ejército Auxiliar al Alto Perú fue derrotada en 1815. La lucha continuó con guerrillas altoperuanas y milicias de Salta y Jujuy.',
 'La defensa no dependió solo de ejércitos enviados desde Buenos Aires: movilización rural, poder provincial y guerra se entrelazaron.',
 ['B','D'],['mhn-catalogo','mata-salta','agn-privados','belgrano-campanas'],['a-alvarez-thomas','a-guemes'],'Sipe Sipe, Alto Perú; Salta y Jujuy','cap-2',reserve='Discrepancia 28/29 de noviembre en fuentes oficiales; solo se afirma mes. No se confunde retirada militar con creación inmediata de Bolivia.',nature='military')
event('h16-congreso','1816-03-24','Un congreso en Tucumán',
 'El Congreso inició sus sesiones en Tucumán. La documentación distingue representación de pueblos y debate sobre el ejercicio de la soberanía.',
 'Reunir diputados no resolvió la forma de gobierno. Hubo representantes altoperuanos y ausencias vinculadas a los conflictos con el proyecto artiguista.',
 ['C'],['bcn-actas','agn-nacional'],['a-congreso','a-pueyrredon','a-balcarce'],'San Miguel de Tucumán','cap-2',reserve='Apertura acreditada en facsímil; composición contrastada con guía AGN. Pueyrredón fue elegido después de la apertura: el vínculo es de contexto del proceso, no titular al 24 de marzo.')
event('h17-independencia','1816-07-09','Declarar la independencia, construir un orden',
 'El Congreso declaró independientes a las Provincias Unidas en Sud América del rey Fernando VII, sus sucesores y metrópoli. El 19 de julio agregó la referencia a toda otra dominación extranjera.',
 'Fue una ruptura política formal. El acta no delimita fronteras: forma de gobierno, guerra y organización territorial continuaron abiertas.',
 ['C'],['bcn-actas'],['a-congreso','a-pueyrredon','a-balcarce'],'San Miguel de Tucumán','cap-2',state='corroborado',reserve='Facsímil leído visualmente, pp. 156–157 y 161. Corroboración de declaración y agregado; no aprobación humana ni prueba de control de todos los territorios invocados.')
event('h18-pehuenches','1816','Negociar con autoridades pehuenches',
 'La investigación documenta pactos entre el gobierno de Cuyo y autoridades pehuenches, con mediación de Francisco Inalicán y participación de Carripihue y Quichudeo.',
 'La preparación de la campaña dependió también de negociaciones con poderes indígenas. No se desprende de ellas una subordinación general ni límites étnicos cerrados.',
 ['C','E'],['pehuenches-conicet','vilarino-2024'],['a-sanmartin-cuyo','a-carripihue','a-quichudeo'],'Fuerte de San Carlos y frontera sur de Cuyo','cap-2',reserve='Documento específico mediado por Bragoni; Vilariño solo leído en resumen. Faltan tratado, correspondencia y voces indígenas. No se adopta una fecha diaria discutida.')
event('h19-andes','1817','Cruzar los Andes, abrir otro frente',
 'San Martín organizó la campaña desde Cuyo con apoyo del gobierno de Pueyrredón. El Ejército de los Andes venció en Chacabuco el 12 de febrero de 1817, en Chile.',
 'El triunfo favoreció la instalación de un gobierno patriota chileno y la estrategia hacia el Perú. No fue una anexión de Chile.',
 ['B','E'],['mhn-catalogo','chile-batallas'],['a-pueyrredon','a-ohiggins'],'Cuyo y cordillera; hacienda de Chacabuco, Chile','cap-2',nature='military')
event('h20-maipu','1818-04-05','Maipú: consolidación y guerra persistente',
 'Después del revés de Cancha Rayada, las fuerzas patriotas vencieron en Maipú. La victoria consolidó el gobierno independentista en Chile.',
 'Se fortalecieron las condiciones para preparar la expedición al Perú; no desapareció toda resistencia realista al sur de Chile.',
 ['B','E'],['chile-batallas'],['a-pueyrredon','a-ohiggins'],'Cerrillos de Maipú, Chile','cap-2',nature='military')
event('h21-cepeda-pilar','1820-02-01','El poder central cae; las provincias pactan',
 'La derrota del Directorio en Cepeda precedió a su disolución. El 23 de febrero Sarratea, Ramírez y López acordaron la paz en el Pilar.',
 'El pacto reconoció una organización confederal por discutir y remitió deslindes al futuro congreso. Los gobernadores no eran presidentes de un Estado unificado.',
 ['C'],['cepeda-1820','pacto-pilar-1820','mhn-catalogo'],['a-rondeau','a-sarratea','a-ramirez','a-lopez'],'Cañada de Cepeda y capilla del Pilar','cap-3',nature='treaty')
event('h22-autonomias','1820','Las autonomías tienen historias propias',
 'La organización provincial se afirmó a través de procesos locales. Santiago del Estero se separó de la Gobernación de Tucumán en 1820, con Juan Felipe Ibarra como protagonista.',
 'Las provincias no aparecieron todas en una misma fecha. Cada separación necesita sus actas, autoridades y negociación posterior, sin proyectar límites actuales.',
 ['A','C'],['autonomia-santiago','mhn-catalogo'],['a-ibarra'],'Santiago del Estero; Tucumán','cap-3',end='1821')
event('h23-america','1821','La independencia se juega en Sudamérica',
 'San Martín proclamó la independencia del Perú en Lima en julio de 1821. La guerra continuó y la batalla de Ayacucho se libró el 9 de diciembre de 1824.',
 'El proceso excede el territorio argentino actual y también la trayectoria individual de San Martín. La proclamación en una capital no equivale a control de todo un país.',
 ['C','E'],['peru-proclamacion','ayacucho'],['a-sanmartin-peru'],'Lima y pampa de Ayacucho, Perú','cap-3',end='1824')
event('h24-presidencia-brasil','1826','Una presidencia breve, una región en disputa',
 'Bernardino Rivadavia ejerció la presidencia de las Provincias Unidas en 1826–1827. La guerra con Brasil y el desacuerdo sobre la organización política atravesaron el período.',
 'La presidencia no inauguró una continuidad nacional ininterrumpida. La paz de 1828 fue negociada bajo el gobierno bonaerense de Dorrego; su dimensión oriental requiere desarrollo documental.',
 ['C','D'],['rivadavia','mhn-catalogo'],['a-rivadavia','a-dorrego'],'Buenos Aires; Banda Oriental y guerra con el Imperio del Brasil','cap-3',end='1828',reserve='Mandato en ficha oficial y proceso en catálogo. Falta Convención Preliminar de Paz de 1828: no se dibuja frontera uruguaya ni se afirma que una batalla decidió la independencia oriental.')
event('h25-pacto-federal','1831-01-04','La Confederación, un vínculo entre provincias',
 'Buenos Aires, Entre Ríos y Santa Fe celebraron el Pacto Federal, con adhesiones posteriores. Sus representantes acordaron alianza y mecanismos de acción común.',
 'La Confederación conservó gobiernos provinciales. Rosas gobernó Buenos Aires y ejerció relaciones exteriores delegadas; no tuvo el cargo de presidente nacional.',
 ['C'],['pacto-federal','mhn-catalogo'],['a-rosas-1','a-rosas-2','a-lopez'],'Santa Fe y provincias adherentes','cap-3')
event('h26-malvinas-1833','1833-01-03','Malvinas: fuerza y controversia de soberanía',
 'Fuerzas británicas desplazaron a las autoridades y a la guarnición de Buenos Aires en Malvinas. Argentina protestó; las partes sostienen interpretaciones jurídicas contrapuestas.',
 'Cambió la relación de poder en las islas, sin resolver la controversia. El alcance del desplazamiento de población civil debe investigarse por separado.',
 ['B','D'],['malvinas-ar-historia','malvinas-uk-historia','malvinas-academia'],['a-balcarce-ba'],'Puerto Soledad / Port Louis, Islas Malvinas','cap-3',reserve='Convergencia sobre retiro de autoridades/guarnición; divergencias sobre población, títulos y fecha de llegada. No se describe expulsión de toda la población como hecho consensuado.')
event('h27-caseros-acuerdo','1852-02-03','Caseros y la búsqueda de un acuerdo',
 'El Ejército Grande de Urquiza derrotó a Rosas en Caseros. En mayo, el Acuerdo de San Nicolás convocó un congreso y organizó una dirección provisoria.',
 'La coalición tuvo dimensión provincial e internacional. La caída de Rosas abrió una reorganización que no aseguró la participación estable de Buenos Aires.',
 ['C','B'],['caseros','acuerdo-san-nicolas-1852'],['a-rosas-2','a-urquiza-provisorio'],'Caseros y San Nicolás de los Arroyos','cap-4')
event('h28-dos-organizaciones','1852-09','Buenos Aires separado; una Constitución federal',
 'Buenos Aires se separó del proceso confederal. La Constitución de 1853 organizó instituciones federales, mientras Buenos Aires mantuvo gobierno propio.',
 'Coexistieron la Confederación y el Estado de Buenos Aires. Una constitución no convierte automáticamente su jurisdicción declarada en control efectivo.',
 ['A','C'],['agn-ba','5c-constitucion'],['a-urquiza-provisorio','a-urquiza-presidente','a-obligado'],'Buenos Aires; Santa Fe; Paraná','cap-4',end='1854')
event('h29-cepeda-flores','1859-10-23','De Cepeda al pacto de incorporación',
 'La Confederación venció a Buenos Aires en Cepeda. El Pacto de San José de Flores dispuso su incorporación, seguida por la reforma constitucional de 1860.',
 'La incorporación jurídica y la recomposición del poder político fueron momentos diferentes. El convenio no evitó un nuevo enfrentamiento.',
 ['A','C','D'],['agn-ba','5c-flores'],['a-urquiza-presidente','a-alsina'],'Cañada de Cepeda; San José de Flores','cap-4',end='1860',reserve='Fecha de Cepeda en AGN; pacto 10/11 versus denominación del 11 heredada de 5C, sin resolver por decreto editorial.',nature='treaty')
event('h30-pavon-mitre','1861-09-17','Pavón y la presidencia de Mitre',
 'El desenlace de Pavón precipitó la crisis del gobierno de la Confederación. Bartolomé Mitre asumió la presidencia nacional en 1862.',
 'Se reorganizó el poder nacional con predominio bonaerense, pero siguieron conflictos en provincias. No se confunde el fin del gobierno de Derqui con el final previo del mandato de Urquiza.',
 ['C'],['agn-ba','pavon','presidentes','derqui'],['a-derqui','a-mitre-ba','a-mitre-presidente'],'Pavón, Santa Fe; Buenos Aires y provincias','cap-4',end='1862')
event('h31-paraguay','1865','Guerra del Paraguay y arreglo de límites',
 'La Argentina participó en la guerra contra Paraguay. La controversia limítrofe posterior incluyó un arbitraje que Hayes resolvió a favor de Paraguay en 1878 para el sector Pilcomayo–Verde y Villa Occidental.',
 'La guerra, el tratado y el laudo son evidencias distintas. El fallo no demuestra dominio estatal previo ni ausencia de pueblos indígenas en el Chaco.',
 ['D','A'],['organizacion-estado','hayes'],['a-mitre-presidente','a-sarmiento','a-avellaneda'],'Cuenca del Plata; sector entre Pilcomayo y río Verde','cap-4',end='1878',reserve='Laudo leído en traducción; falta tratado completo de 1876 y bibliografía paraguaya sobre guerra y población. No se trata todo el Chaco como objeto de ese único laudo.')
event('h32-conquista','1878','Conquista estatal y desposesión indígena',
 'Las campañas del Estado sobre territorios indígenas incluyeron violencia, cautiverio, traslados y distribución de sobrevivientes. La investigación distingue reclamos estatales previos de ocupación militar.',
 'Cambió el control de espacios y poblaciones por procesos desiguales. No debe colorearse toda la Patagonia o el Chaco como ocupados el mismo día ni presentar su población como desaparecida.',
 ['B','D'],['pehuenches-conicet','5c-calfucura'],['a-avellaneda','a-roca','a-calfucura'],'Pampa, norte de Patagonia y sur de Mendoza; Chaco requiere cronología propia','cap-5',end='1885',reserve='El intervalo es una ventana editorial, no comienzo/fin uniforme de las conquistas. Fuente de Cuyo no se extrapola al Chaco. Calfucurá corresponde al antecedente de 1841, no se lo presenta activo en esta campaña.',nature='military')
event('h33-capital','1880-09-20','Buenos Aires, capital federal',
 'La Ley 1029 declaró capital de la República al municipio de Buenos Aires y estableció condiciones para su entrada en vigor.',
 'La capitalización alteró jurisdicciones nacionales y provinciales. La ley reservó bienes provinciales y condicionó su vigencia a la cesión de la legislatura bonaerense.',
 ['A'],['ley-capital'],['a-avellaneda','a-roca'],'Municipio de la ciudad de Buenos Aires de 1880','cap-5',state='corroborado',reserve='Texto de los nueve artículos leído. Fecha de sanción, no afirmación de implementación; Roca corresponde a la etapa posterior, no a la firma de septiembre.',nature='legal_act')
event('h34-chile','1881','Delimitar con Chile',
 'El Congreso aprobó mediante la Ley 1116 el tratado de límites con Chile y su protocolo. La ficha oficial fecha la sanción el 11 de octubre de 1881.',
 'El acuerdo debe distinguirse de la demarcación y de las controversias posteriores. La ficha no permite reconstruir la línea de frontera.',
 ['A','D'],['ley-chile'],['a-roca'],'Frontera entre Argentina y Chile','cap-5',reserve='Solo ficha de aprobación leída; falta tratado completo, instrumentos de ratificación, protocolos y laudo de 1902. Se usa año, sin geometría.',nature='treaty')
event('h35-territorios','1884-10-16','Territorios nacionales: gobierno sin condición provincial',
 'La Ley 1532 dividió territorios nacionales en nueve gobernaciones para su administración. Sus gobernadores eran designados por el Poder Ejecutivo con acuerdo del Senado.',
 'No tenían el mismo régimen que las provincias. La organización legal no acredita control homogéneo ni entrega de derechos políticos provinciales a sus habitantes.',
 ['A','C'],['ley-1532-1884'],['a-roca'],'Gobernaciones de La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego, Misiones, Formosa y Chaco','cap-5',state='corroborado',reserve='Arts. 1–6 y comienzo del 7 leídos en copia local; el núcleo se apoya en 1, 4–6. Errata del límite sur de Chubut retenida, sin corregir geometrías. 5E tiene muestra independiente y parcial; aquí no se certifica.',nature='legal_act')
event('h36-provincializaciones','1951','De territorios a provincias: un proceso interrumpido',
 'Chaco y La Pampa fueron provincializados en 1951. La Ley 14.408 de 1955 abrió otra etapa de organización provincial; entre ambas debe investigarse también Misiones en 1953.',
 'Sanción, constituciones y asunción de autoridades no coincidieron. El golpe de 1955 alteró la implementación; no corresponde mostrar un único salto territorial instantáneo.',
 ['A','C'],['5c-provincializaciones','ley-14408'],['a-peron-1','a-peron-2','a-lonardi','a-aramburu'],'Territorios nacionales del norte y la Patagonia','cap-6',end='1958',reserve='1951 e implementación heredadas de 5C; 1955 leído parcialmente; Ley 14294 de Misiones pendiente de lectura. Fechas 15/16 de junio de 1955 discordantes: usar mes.',nature='legal_act')
event('h37-onu','1965-12-16','Malvinas en la agenda de descolonización',
 'La Resolución 2065 (XX) tomó nota de la disputa de soberanía entre Argentina y Reino Unido e invitó a continuar negociaciones, considerando los intereses de la población de las islas.',
 'La resolución abrió un marco diplomático: no adjudicó la soberanía ni modificó por sí misma la administración efectiva.',
 ['D','C'],['malvinas-2065','malvinas-2065-onu'],['a-illia'],'Nueva York; Islas Malvinas','cap-6',state='corroborado',reserve='Transcripción íntegra en repositorio universitario y metadatos ONU coincidentes; original ONU pendiente de cotejo. Corroboración del contenido limitado citado, no de una interpretación jurídica general.')
event('h38-guerra-malvinas','1982-04-02','La guerra de Malvinas',
 'La dictadura argentina decidió el desembarco y ocupó las islas el 2 de abril. El Reino Unido envió fuerzas; la rendición argentina en Puerto Argentino / Stanley se produjo el 14 de junio.',
 'La guerra produjo cambios de control y graves pérdidas humanas. Su resultado no resolvió la disputa de soberanía ni finalizó ese día la dictadura argentina.',
 ['B','D'],['malvinas-guerra-nam','malvinas-502','galtieri'],['a-junta-1982','a-galtieri','a-menendez','a-thatcher'],'Islas Malvinas y Atlántico Sur','cap-6',end='1982-06-14',reserve='Secuencia contrastada entre resolución y museo; completar documentos argentinos, voces de veteranos, mujeres y civiles. Sin rutas ni posiciones militares inferidas.',nature='military')
event('h39-democracia-beagle','1983','Democracia y solución pacífica de controversias',
 'La recuperación del gobierno constitucional con Raúl Alfonsín abrió una nueva etapa. Argentina y Chile firmaron el Tratado de Paz y Amistad el 29 de noviembre de 1984.',
 'La delimitación y las reglas de navegación acordadas son diferentes de la crisis militar previa. Firma, aprobación legislativa de 1985 y canje de ratificaciones deben mostrarse por separado.',
 ['C','A','D'],['presidentes','beagle','beagle-ratificacion'],['a-alfonsin'],'Argentina; Ciudad del Vaticano; zona austral argentino-chilena','cap-6',end='1985')
event('h40-tierra-fuego','1990-04-26','La última provincialización y las diferencias de alcance',
 'La Ley 23.775 declaró provincia al Territorio Nacional de Tierra del Fuego, Antártida e Islas del Atlántico Sur. Fue promulgada parcialmente y previó constitución y elección de autoridades posteriores.',
 'El cambio de régimen provincial no demuestra control sobre Malvinas ni modifica el régimen antártico. El párrafo de límites observado en 1990 no debe confundirse con la adición de 2009.',
 ['A','C','D'],['ley-23775','5c-provincializaciones'],['a-menem'],'Tierra del Fuego y ámbitos declarados por la legislación argentina','cap-6',state='corroborado',reserve='Corroborado solo el cambio normativo, su promulgación parcial y procedimiento. Implementación 1991 se remite a 5C; ninguna superficie ni reclamación queda validada.',nature='legal_act')

source('thatcher','Baroness Thatcher: past Prime Ministers','Gobierno del Reino Unido',
 'https://www.gov.uk/government/history/past-prime-ministers/margaret-thatcher','Dates in office: 1979 to 1990','extracto_buscador',detail='Ficha indexada; solo cargo y años, no valoración de su gestión.')
source('vernet','Fondo LVE01 – Luis Vernet','Archivo General de la Nación',
 'https://www.argentina.gob.ar/interior/archivo-general-de-la-nacion/fondo-lve01-luis-vernet','apartado Luis Vernet: creación de Comandancia el 10/6/1829','extracto_buscador',detail='Descripción indexada del fondo; no consulta de los documentos del fondo ni verificación de títulos jurídicos.')
source('menendez','Arenga de Mario Benjamín Menéndez, Puerto Argentino, 1/6/1982','Archivo de la Fuerza Aérea Argentina; recorte de Télam / La Gaceta Argentina',
 'https://www.argentina.gob.ar/sites/default/files/ar_faa_mlv_c86_002.pdf','cabecera y recorte que identifica al gobernador militar','extracto_buscador',detail='Extracto de documento de época; no lectura del discurso entero ni del decreto de nombramiento.',caution='Documento de propaganda bélica: acredita identificación del cargo, no la verdad de sus pronósticos.')
source('golpe-1976','Memoria, Verdad y Justicia: 24 de marzo de 1976','Buenos Aires Ciudad, Escuela de Capacitación Docente',
 'https://buenosaires.gob.ar/areas/educacion/cepa/memoria_verdad_justicia.php?menu_id=20812','párrafo sobre derrocamiento del gobierno constitucional, Junta y designación de Videla','extracto_buscador',detail='Extracto de recurso educativo oficial, no expediente judicial completo.')

AUTHORITIES=[]
def authority(id,name,role,institution,scope,start,end,sids,control,regime,kind='mandato',members=None,state='condicionado',note=''):
    # Cada extremo conserva su fuente. Testimonio puntual NO es fecha de nombramiento/cese.
    text=f'{name}: {role}; {institution}; ámbito: {scope}. Fechas registradas: {start or "sin precisar"} a {end or "sin precisar"} ({kind}).'
    a=dict(id=id,nombre=name,cargo=role,institucion=institution,ambitoTerritorial=scope,
      regimen=regime,tipoIntervalo=kind,
      fechas={'inicio':{'fecha':start,'estado':state if start else 'pendiente','fuentes':[link(s,'extremo inicial o fecha de testimonio') for s in sids]},
              'fin':{'fecha':end,'estado':state if end else 'pendiente','fuentes':[link(s,'extremo final o fecha de testimonio') for s in sids]}},
      controlEfectivo={'descripcion':control,'geometria':None,'estado':'condicionado'},
      fuentes=[link(s,'nombre, cargo, institución y cronología dentro del alcance declarado') for s in sids],
      claims=[claim(id+'-identificacion',text,sids,state),claim(id+'-alcance',control,sids,'condicionado')],
      estado=state,validation={'status':'pending'},reviewStatus='en_revision',
      reservas=[note or 'Cronología y alcance selectivos; completar nombramiento, cese y variaciones locales antes de uso como servicio de autoridad por fecha.'],
      authoritySelection='No exclusiva; no asignar por prioridad ni rellenar ámbitos sin evidencia')
    if members:a['integrantesDocumentados']=members
    AUTHORITIES.append(a);return a

COL='Virreinato del Río de la Plata: jurisdicciones imperiales, sin equiparar al país actual'
for id,name,start,end in [('a-cevallos','Pedro de Cevallos','1776','1778'),('a-vertiz','Juan José de Vértiz y Salcedo','1778','1784'),('a-sobremonte','Rafael de Sobremonte','1804','1807'),('a-liniers','Santiago de Liniers','1807','1809'),('a-cisneros','Baltasar Hidalgo de Cisneros','1809','1810')]:
    authority(id,name,'Virrey','Monarquía española',COL,start,end,['agn-colonia'],
      'Competencia imperial nominal; la guía no acredita control efectivo de cada espacio ni su continuidad durante ocupaciones británicas.','colonial',note='Años de la lista de virreyes; nombramiento, toma de posesión y entrega de mando no están desagregados.')
CENTRAL='Buenos Aires y pueblos/jurisdicciones que reconocían a los gobiernos revolucionarios; alcance disputado'
authority('a-primera-junta','Junta Provisional Gubernativa','Gobierno colegiado; presidencia de Cornelio Saavedra','Junta de Buenos Aires',CENTRAL,
 '1810-05-25','1810-12',['mayo-miembros','mhn-catalogo'],
 'Pretensión de reemplazar al virrey y pedir adhesión; no gobernó simultáneamente Montevideo, Paraguay y todo el Alto Perú.','revolucionario',
 members=[{'nombre':n,'cargo':r} for n,r in [('Cornelio Saavedra','Presidente'),('Mariano Moreno','Secretario'),('Juan José Paso','Secretario'),('Manuel Belgrano','Vocal'),('Juan José Castelli','Vocal'),('Miguel de Azcuénaga','Vocal'),('Manuel Alberti','Vocal'),('Juan Larrea','Vocal'),('Domingo Matheu','Vocal')]],note='Composición inicial verificada en noticia oficial; se registra diciembre, no un día de final no cotejado.')
authority('a-junta-grande','Junta Grande','Gobierno colegiado ampliado','Gobierno revolucionario',CENTRAL,'1810-12','1811-09-23',
 ['mhn-catalogo','agn-nacional'],'Adhesiones territoriales desiguales y guerra en varias regiones.','revolucionario',members=[{'nombre':'Cornelio Saavedra','cargo':'Presidente al comienzo; suplencias y relevo pendientes'}],note='No es nómina completa: incorporación de diputados, presidencias interinas y duración individual pendientes.')
authority('a-triunvirato-1','Primer Triunvirato','Poder Ejecutivo de tres miembros','Gobierno de las Provincias Unidas',CENTRAL,'1811-09-23','1812-10',
 ['agn-nacional','mhn-catalogo'],'Autoridad central con decisiones y designaciones provinciales discutidas.','revolucionario',
 members=[{'nombre':n,'cargo':'Vocal inicial'} for n in ['Feliciano Chiclana','Manuel de Sarratea','Juan José Paso']]+[{'nombre':'Juan Martín de Pueyrredón','cargo':'Integrante en 1812; fechas de reemplazo pendientes'}],note='Rivadavia fue secretario: no se toma el listado auxiliar AGN que lo presenta como vocal sustituto. El catálogo documenta Pueyrredón en 1812.')
authority('a-triunvirato-2','Segundo Triunvirato','Poder Ejecutivo colegiado','Gobierno de las Provincias Unidas',CENTRAL,'1812-10','1814-01',
 ['agn-nacional','salta'],'Convivió con la Asamblea, que se proclamó soberana; no equivale a presidencia nacional.','revolucionario',
 members=[{'nombre':n,'cargo':'Composición inicial; rotaciones posteriores pendientes'} for n in ['Juan José Paso','Nicolás Rodríguez Peña','Antonio Álvarez Jonte']])
for id,name,start,end in [('a-posadas','Gervasio Antonio de Posadas','1814-01','1815-01'),('a-alvear','Carlos María de Alvear','1815-01','1815-04'),('a-alvarez-thomas','Ignacio Álvarez Thomas','1815','1816'),('a-balcarce','Antonio González Balcarce','1816','1816-07'),('a-pueyrredon','Juan Martín de Pueyrredón','1816','1819'),('a-rondeau','José Rondeau','1819','1820')]:
    authority(id,name,'Director Supremo'+(' interino' if id in ['a-alvarez-thomas','a-balcarce'] else ''),
      'Poder Ejecutivo de las Provincias Unidas',CENTRAL,start,end,['agn-nacional','mhn-catalogo'],
      'Mandato central disputado por gobiernos y proyectos regionales; no acredita soberanía uniforme del antiguo virreinato.','revolucionario',
      note='Años o meses selectivos, no cronología diaria. Para Álvarez Thomas: ejercicio interino ante ausencia de Rondeau; para Balcarce y Pueyrredón distinguir elección, delegación, llegada y ejercicio efectivo.')
authority('a-congreso','Congreso de las Provincias Unidas','Asamblea constituyente; Francisco Narciso de Laprida preside en julio de 1816','Congreso de Tucumán',
 'Pueblos representados; no todos los territorios del antiguo virreinato','1816-03-24','1820',['bcn-actas','mhn-catalogo'],
 'Deliberación y decisiones políticas; su representación no acredita control militar. Traslado a Buenos Aires desde 1817.','constituyente',members=[{'nombre':'Francisco Narciso de Laprida','cargo':'Presidente en sesión del 9 de julio, no durante todo el Congreso'},{'nombre':'José Mariano Serrano','cargo':'Secretario firmante del acta'},{'nombre':'Juan José Paso','cargo':'Secretario firmante del acta'}])
authority('a-vigodet','Gaspar de Vigodet','Autoridad militar realista de Montevideo; título exacto por cotejar','Gobierno realista',
 'Montevideo y dependencias bajo su mando',None,'1814',['mhn-catalogo'],
 'Mando realista contrapuesto al gobierno de Buenos Aires; la rendición no acredita anterior control de toda la Banda Oriental.','colonial',kind='testimonio_y_final',note='Inicio y denominación completa del cargo pendientes de documentación de nombramiento.')
authority('a-sanmartin-cuyo','José de San Martín','Gobernador intendente de Cuyo','Gobierno de Cuyo, dependiente del Directorio',
 'Cuyo; relación diplomática con autoridades indígenas en la frontera sur','1814','1816',['mhn-catalogo','pehuenches-conicet'],
 'Autoridad provincial y preparación militar; no dominio de los territorios pehuenches con los que negociaba.','revolucionario',kind='tramo_documentado',note='El tramo de fuentes 1814–1816 no se publica como fecha exacta de cese de su gobernación; separar del mando del Ejército de los Andes.')
authority('a-guemes','Martín Miguel de Güemes','Gobernador de Salta y jefe de milicias','Gobierno provincial de Salta',
 'Salta con Jujuy en su marco jurisdiccional de época, con disputas locales','1815','1821',['guemes-vida','mata-salta','mhn-catalogo'],
 'Poder provincial construido con movilización rural; resistencia del Cabildo jujeño y oposición de sectores salteños.','provincial')
authority('a-artigas','José Gervasio Artigas','Conductor del proyecto confederal; Protector de los Pueblos Libres (título a cotejar)','Liga de los Pueblos Libres',
 'Banda Oriental y provincias aliadas del Litoral, sin mando uniforme sobre cada gobierno','1813','1820',['confederacion-educar','mhn-catalogo'],
 'Alianzas variables y disputa con Buenos Aires y Portugal; no un presidente alternativo de todo el territorio argentino.','confederal',kind='tramo_del_proceso',note='El cargo de protector y sus extremos requieren documentación específica; se acredita la conducción del proyecto, no una presidencia territorial única.')
authority('a-guacurari','Andrés Guacurarí','Conductor político y militar guaraní','Gobierno de pueblos de Misiones vinculado al artiguismo',
 'Pueblos guaraníes en región misionera; extensión variable','1815',None,['mhn-catalogo'],
 'Proyecto indígena de autogobierno afectado por invasiones portuguesas; sin polígono étnico ni equivalencia con Misiones actual.','indigena_y_artiguista',kind='testimonio',note='Cargo formal, fecha de designación y final del ejercicio requieren correspondencia y documentación regional, no inferencia de fecha de captura.')
for id,name in [('a-carripihue','Carripihue'),('a-quichudeo','Quichudeo')]:
    authority(id,name,'Cacique pehuenche, según documentación comentada por Bragoni','Cacicazgos pehuenches',
      'Redes y parcialidades de la frontera sur de Cuyo; sin límites cerrados acreditados','1816','1816',['pehuenches-conicet'],
      'Interlocución y capacidad de acuerdo propias, no funcionarios designados por el gobierno de Cuyo.','indigena',kind='testimonio',note='1816 fecha el acuerdo comentado, no inicio ni fin de su autoridad. Sin autoría indígena ni consulta realizada.')
for id,name,province in [('a-sarratea','Manuel de Sarratea','Buenos Aires'),('a-ramirez','Francisco Ramírez','Entre Ríos'),('a-lopez','Estanislao López','Santa Fe')]:
    authority(id,name,'Gobernador','Gobierno de '+province,province+' según jurisdicción de época',
      '1820-02-23','1820-02-23',['pacto-pilar-1820'],'Reconocimiento en la firma del pacto; alcance efectivo de cada gobierno no reconstruido.','provincial',kind='testimonio',note='Fecha del pacto acredita el cargo ese día; no representa un mandato de un día.')
authority('a-ibarra','Juan Felipe Ibarra','Autoridad provincial vinculada a la autonomía; cargo y mandato completos por cotejar','Gobierno de Santiago del Estero',
 'Provincia en formación, separada de Tucumán','1820',None,['autonomia-santiago'],'La noticia no permite reconstruir límites ni el ejercicio cotidiano.','provincial',kind='testimonio')
authority('a-rivadavia','Bernardino Rivadavia','Presidente de las Provincias Unidas del Río de la Plata','Presidencia creada por el Congreso',
 'Gobierno central de las Provincias Unidas, con obediencia discutida','1826-02-08','1827-06-27',['rivadavia','mhn-catalogo'],
 'Pretensión nacional y fuerte oposición provincial; no control efectivo de todos los territorios reclamados.','presidencia_1826')
authority('a-dorrego','Manuel Dorrego','Gobernador de Buenos Aires','Gobierno provincial',
 'Buenos Aires; relaciones exteriores delegadas por provincias','1827','1828',['mhn-catalogo'],
 'Gobernador con funciones exteriores delegadas; no presidente de la República.','provincial')
for id,start,end in [('a-rosas-1','1829','1832'),('a-rosas-2','1835','1852')]:
    authority(id,'Juan Manuel de Rosas','Gobernador de Buenos Aires; relaciones exteriores delegadas','Gobierno bonaerense / Confederación',
      'Buenos Aires como gobernador; provincias delegantes en relaciones exteriores',start,end,['mhn-catalogo'],
      'Influencia hegemónica y pactos con provincias; no presidencia nacional ni subordinación administrativa total de cada provincia.','provincial_confederal')
authority('a-balcarce-ba','Juan Ramón Balcarce','Gobernador de Buenos Aires','Gobierno provincial',
 'Buenos Aires; representación exterior confederal en la crisis de 1833','1833','1833',['agn-nacional','malvinas-ar-historia'],
 'La protesta corresponde al gobierno de Buenos Aires, no a un presidente nacional.','provincial_confederal',kind='tramo_documentado',note='Identificación del titular requiere cotejo específico: véase pendiente P-AUT. No se afirma cronología completa de 1832–1833.',state='pendiente')
authority('a-calfucura','Calfucurá','Jefe de una coalición de caciques, según estudios citados en 5C','Organización política indígena de Salinas Grandes',
 'Salinas Grandes y redes aliadas; sin fronteras cerradas acreditadas','1841-06','1841-06',['5c-calfucura'],
 'Actor diplomático autónomo en relación con gobiernos provinciales; no autoridad subordinada por defecto.','indigena',kind='testimonio',note='Se hereda condicionamiento 5C y falta de consulta del legajo. Esta fecha no corresponde al conjunto de su trayectoria.')
authority('a-urquiza-provisorio','Justo José de Urquiza','Director Provisorio de la Confederación','Acuerdo de San Nicolás',
 'Provincias participantes del acuerdo; Buenos Aires en disputa','1852-05-31','1854',['acuerdo-san-nicolas-1852','presidentes'],
 'Competencias conferidas por el acuerdo, con oposición porteña; no presidencia desde Caseros.','provisorio')
authority('a-urquiza-presidente','Justo José de Urquiza','Presidente de la Confederación Argentina','Presidencia constitucional',
 'Confederación; Buenos Aires separado durante la mayor parte del mandato','1854','1860',['presidentes','agn-ba'],
 'Poder nacional con sede en Paraná y provincias integrantes; no autoridad de gobierno ordinario en el Estado de Buenos Aires.','constitucional')
authority('a-derqui','Santiago Derqui','Presidente de la Confederación Argentina','Presidencia constitucional',
 'Confederación en proceso de incorporación de Buenos Aires','1860-03-05','1861-11-05',['derqui','agn-ba'],
 'Autoridad jurídica y obediencia efectiva en crisis tras Pavón. Urquiza dirigió fuerzas sin ser entonces presidente.','constitucional')
authority('a-obligado','Pastor Obligado','Gobernador constitucional del Estado de Buenos Aires','Gobierno del Estado de Buenos Aires',
 'Jurisdicción bonaerense; reclamos más amplios que control efectivo','1854',None,['agn-ba'],
 'Gobierno coexistente con la Confederación. El texto constitucional bonaerense no acredita dominio de toda la Patagonia reclamada.','estado_de_buenos_aires',kind='nombramiento_documentado',note='Se verifica designación constitucional de 1854; comienzo previo como gobernador provisorio y final del mandato pendientes.')
authority('a-alsina','Valentín Alsina','Gobernador de Buenos Aires','Estado de Buenos Aires',
 'Buenos Aires en conflicto con la Confederación','1859','1859',['agn-ba'],
 'Gobierno propio, con fuerzas dirigidas por Mitre; no presidente nacional.','estado_de_buenos_aires',kind='tramo_documentado',note='Testimonio durante el conflicto de 1859, no extremos del mandato.')
authority('a-mitre-ba','Bartolomé Mitre','Gobernador de Buenos Aires y jefe de fuerzas porteñas','Gobierno bonaerense',
 'Buenos Aires y proyección militar sobre otras provincias','1861','1862',['agn-ba','presidentes'],
 'La jefatura militar de Pavón no constituye ya el cargo presidencial de 1862.','provincial',kind='tramo_documentado')
for id,name,start,end in [('a-mitre-presidente','Bartolomé Mitre','1862','1868'),('a-sarmiento','Domingo Faustino Sarmiento','1868','1874'),('a-avellaneda','Nicolás Avellaneda','1874','1880'),('a-roca','Julio Argentino Roca','1880','1886'),('a-peron-1','Juan Domingo Perón','1946','1952'),('a-peron-2','Juan Domingo Perón','1952','1955'),('a-illia','Arturo Umberto Illia','1963','1966'),('a-alfonsin','Raúl Ricardo Alfonsín','1983','1989'),('a-menem','Carlos Saúl Menem','1989','1999')]:
    authority(id,name,'Presidente de la Nación','Poder Ejecutivo nacional',
      'República Argentina según marco constitucional de su período; competencias provinciales coexistentes',start,end,['presidentes'],
      'El cargo nacional no elimina gobiernos provinciales ni demuestra control de todos los espacios reclamados.','constitucional',
      note='Años de galería oficial. No es evaluación de calidad electoral ni aprobación de sus políticas; delegaciones e interinatos pendientes. Roca solo primer mandato; Menem agrupa dos períodos.')
for id,name,start,end in [('a-lonardi','Eduardo Lonardi','1955','1955'),('a-aramburu','Pedro Eugenio Aramburu','1955','1958'),('a-lanusse','Alejandro Agustín Lanusse','1971','1973'),('a-videla','Jorge Rafael Videla','1976','1981'),('a-bignone','Reynaldo Benito Bignone','1982','1983')]:
    authority(id,name,'Presidente de facto','Poder Ejecutivo de gobierno militar',
      'Argentina bajo gobierno de facto; autoridades provinciales intervenidas',start,end,['presidentes','golpe-1976'] if id=='a-videla' else ['presidentes'],
      'Ejercicio del poder por régimen militar; no autoridad constitucional derivada de elección presidencial.','de_facto',
      note='Años en índice oficial. Falta ficha individual y fuente específica del nombramiento para cada régimen; no extender evidencia del golpe de 1976 a 1955 o 1971.')
authority('a-galtieri','Leopoldo Fortunato Galtieri','Presidente de facto','Poder Ejecutivo de la dictadura',
 'Argentina; conducción política de la guerra','1981-12-22','1982-06-18',['galtieri'],
 'Su presidencia y la Junta Militar son órganos diferentes, vinculados en el régimen.','de_facto')
authority('a-junta-1982','Junta Militar','Órgano de conducción del régimen militar','Dictadura argentina',
 'Argentina; decisión de la operación militar de abril','1982','1982',['malvinas-guerra-nam','galtieri'],
 'Órgano colegiado distinto de presidencia y gobernación militar en las islas.','de_facto',kind='testimonio',
 note='Composición nominal completa y fechas de cada reemplazo pendientes del informe Rattenbach y actas; no se completa de memoria.')
authority('a-menendez','Mario Benjamín Menéndez','Gobernador militar y comandante argentino en las islas','Gobierno militar establecido por Argentina en 1982',
 'Islas Malvinas; control bélico localizado, no pleno dominio marítimo','1982','1982-06-14',['menendez','malvinas-guerra-nam'],
 'Control efectivo disputado militarmente durante la guerra; la rendición no decide el título soberano.','de_facto_militar',kind='tramo_documentado',note='El decreto y día exacto de asunción no se verificaron; junio acredita presencia, 14/6 rendición.')
authority('a-thatcher','Margaret Thatcher','Primera ministra','Gobierno del Reino Unido',
 'Gobierno británico; dirección política de su respuesta militar','1979','1990',['thatcher'],
 'No se equipara a gobernadora local de las islas ni a comandante de las operaciones.','parlamentario')
authority('a-ohiggins','Bernardo O’Higgins','Director Supremo','Gobierno patriota de Chile',
 'Chile; extensión controlada en disputa con realistas','1817',None,['chile-batallas'],
 'Gobierno propio aliado en la campaña continental; no dependencia provincial del Río de la Plata.','revolucionario',kind='tramo_documentado',note='Año de formación del gobierno acreditado; fecha final de mandato fuera de la lectura realizada.')
authority('a-sanmartin-peru','José de San Martín','Protector del Perú; cargo a cotejar con decreto','Gobierno independentista peruano',
 'Lima y zonas bajo gobierno patriota; no todo el Perú','1821',None,['peru-proclamacion'],
 'La proclamación en Lima no equivale al fin de la guerra ni al control de la sierra realista.','revolucionario',kind='testimonio',note='Fuente respalda proclamación; título y límites de facultades del Protector requieren decreto específico. No usar aún como ficha cerrada.',state='pendiente')
authority('a-vernet','Luis Vernet','Comandante Político y Militar','Comandancia creada por el gobierno de Buenos Aires',
 'Malvinas y adyacencias según decreto; ejercicio localizado en Puerto Soledad','1829-06-10',None,['vernet'],
 'Actividad administrativa y económica documentada; alcance jurídico disputado por Reino Unido.','bonaerense',kind='nombramiento_documentado',note='Falta decreto original y cronología de ausencias/reemplazos; no se lo presenta como autoridad presente en enero de 1833.')

COEXISTENCE=[
 dict(id='cx-1814',intervalo='1814/1815',authorityIds=['a-posadas','a-vigodet','a-artigas'],nota='Gobierno revolucionario central, bastión realista y organización artiguista; no asignar uno al conjunto del antiguo virreinato.'),
 dict(id='cx-1816',intervalo='1816',authorityIds=['a-pueyrredon','a-balcarce','a-congreso','a-guemes','a-sanmartin-cuyo','a-artigas','a-guacurari','a-carripihue','a-quichudeo'],nota='Se distinguen titular elegido, ejercicio interino/delegado, asamblea, autoridades provinciales y poderes indígenas; las fechas de traspaso no están cerradas.'),
 dict(id='cx-1854',intervalo='1854',authorityIds=['a-urquiza-presidente','a-obligado'],nota='Dos organizaciones políticas coexistentes; reclamaciones bonaerenses y jurisdicción confederal no son límites de control efectivo.'),
 dict(id='cx-1982',intervalo='1982-04/1982-06',authorityIds=['a-junta-1982','a-galtieri','a-menendez','a-thatcher'],nota='Órgano militar, presidencia de facto, gobierno militar insular y gobierno británico en conflicto; las funciones no son intercambiables.'),
]

SECTIONS=[]
def section(id,title,paragraphs,hits,authorities):
    SECTIONS.append(dict(id=id,title=title,paragraphs=[claim(id+'-'+str(i+1),t,ss,st) for i,(t,ss,st) in enumerate(paragraphs)],
      eventIds=hits,authorityIds=authorities,validation={'status':'pending'},reviewStatus='en_revision'))
section('ind-01','Antes de una Argentina: jurisdicciones, habitantes y una monarquía',[
 ('El punto de partida no es una Argentina que esperaba ser liberada. La administración virreinal pertenecía a la monarquía española y se organizaba en jurisdicciones de diferente rango. Virreyes, gobernadores intendentes, cabildos y otras corporaciones ejercían funciones que no se reducen al gobierno de un presidente sobre provincias actuales.', ['agn-colonia','agn-nacional'],'condicionado'),
 ('Los reclamos imperiales tampoco describen por sí solos quién podía gobernar cada espacio. La documentación de relaciones con autoridades indígenas y su persistencia durante el siglo XIX obliga a distinguir jurisdicción declarada, negociación y control. El mapa necesita conservar esa diferencia desde el comienzo del recorrido.', ['pehuenches-conicet'],'condicionado')],['h01-virreinato','h02-intendencias'],['a-cevallos','a-vertiz','a-cisneros'])
section('ind-02','La crisis abre alternativas',[
 ('Las invasiones británicas de 1806–1807 dieron protagonismo a milicias locales. La invasión napoleónica de España y la crisis de la autoridad del rey agravaron el problema de quién podía gobernar en América. La salida independentista no fue la única alternativa imaginada por los contemporáneos.', ['mhn-catalogo','agn-nacional'],'condicionado'),
 ('Para una lectura ampliada hay que situar estas crisis en el ciclo de revoluciones atlánticas sin convertirlas en una cadena causal automática. La movilización afrodescendiente de Mendoza en 1812 permite, además, seguir expectativas de libertad relacionadas con noticias de Chile y Haití: la revolución tuvo significados sociales distintos.', ['morales-afro'],'condicionado')],['h03-crisis-imperial'],['a-sobremonte','a-liniers','a-cisneros'])
section('ind-03','Mayo no fue una declaración de independencia',[
 ('El 25 de mayo de 1810 una junta reemplazó al gobierno virreinal en Buenos Aires. La presidía Saavedra; Moreno y Paso eran secretarios. Los revolucionarios invocaron a Fernando VII y convocaron a otras ciudades: construir legitimidad fuera de Buenos Aires era un problema inmediato.', ['mayo-miembros','agn-nacional'],'condicionado'),
 ('La Junta no recibió obediencia uniforme. La expedición al Norte y la resistencia de centros como Montevideo muestran que la revolución fue también una disputa por recursos, instituciones y fuerza armada. Los pueblos no deben aparecer como simples casilleros de un mapa que cambiaron todos a la vez.', ['mhn-catalogo'],'condicionado')],['h04-mayo','h05-primer-norte'],['a-primera-junta','a-vigodet'])
section('ind-04','Ensayar gobiernos, discutir la representación',[
 ('La incorporación de diputados de otras ciudades dio lugar a la Junta Grande. Luego se concentró el Ejecutivo en triunviratos y, desde 1814, en un director supremo. Esa sucesión expresa desacuerdos sobre conducción y representación, no una lista temprana de presidentes argentinos.', ['agn-nacional','mhn-catalogo'],'condicionado'),
 ('En 1813 las instrucciones orientales defendían competencias reservadas a cada provincia. La Asamblea, por su parte, sostuvo que sus diputados representaban a la nación. Son formulaciones políticas en pugna: no corresponde convertir la palabra nación en prueba de que ya existía un Estado nacional consolidado.', ['confederacion-educar'],'corroborado')],['h06-gobiernos','h09-asamblea'],['a-junta-grande','a-triunvirato-1','a-triunvirato-2','a-posadas','a-artigas'])
section('ind-05','El Norte: campañas, retiradas y una sociedad movilizada',[
 ('El Alto Perú fue decisivo para las campañas revolucionarias. La victoria de Suipacha de 1810 no terminó la disputa: la derrota de Huaqui en 1811 y los reveses posteriores impiden leer la guerra como un avance acumulativo. Son escenarios de la actual Bolivia, conectados entonces con Salta, Jujuy y el resto del Río de la Plata.', ['suipacha','agn-privados','mhn-catalogo'],'condicionado'),
 ('El Éxodo Jujeño y la batalla de Tucumán muestran dos dimensiones de una misma guerra: el desplazamiento de la población y el esfuerzo para resistir. El parte de Belgrano confirma la victoria del 24 de septiembre de 1812. El apoyo local no autoriza a afirmar que todas las personas participaron de manera voluntaria o con los mismos intereses.', ['exodo','tucuman','mata-salta'],'condicionado'),
 ('Salta permitió continuar la campaña, pero Vilcapugio y Ayohuma obligaron a retroceder en 1813. Tras la expedición derrotada de 1815, las guerrillas y las milicias rurales mantuvieron la lucha. Sara Mata estudia cómo el fuero militar, la movilización y los conflictos con las élites produjeron relaciones nuevas de poder: los combatientes también perseguían objetivos propios.', ['salta','belgrano-campanas','mata-salta'],'condicionado')],['h05-primer-norte','h07-exodo','h08-tucuman','h11-salta','h12-reveses','h15-sipe-sipe'],['a-triunvirato-1','a-triunvirato-2','a-guemes'])
section('ind-06','La Asamblea y las promesas de igualdad',[
 ('La Asamblea del Año XIII ensayó decisiones soberanas y transformaciones sociales. La libertad de vientres no liberó automáticamente a todas las personas esclavizadas. Su reglamentación mantuvo obligaciones de los hijos de mujeres esclavizadas con los patrones de sus madres: es necesario explicar las condiciones de esa libertad.', ['mhn-catalogo','agn-nacional'],'condicionado'),
 ('La Asamblea no consiguió declarar la independencia ni sancionar una constitución. Sus reformas y sus conflictos con los diputados orientales permiten mostrar que la igualdad jurídica, la representación y la distribución del poder no avanzaban al mismo ritmo. La experiencia institucional es tan importante como las batallas para comprender el período.', ['agn-nacional','confederacion-educar'],'condicionado')],['h09-asamblea'],['a-triunvirato-2','a-posadas','a-artigas'])
section('ind-07','Tucumán: declarar, jurar y debatir',[
 ('El Congreso comenzó a sesionar el 24 de marzo de 1816 en Tucumán. La elección de representantes no equivale a una fotografía del territorio controlado: concurrieron diputados de Charcas, Chichas y Mizque, mientras faltaron representantes de varios territorios vinculados al artiguismo. La presencia de Córdoba impide igualar mecánicamente alianzas previas con ausencia total.', ['bcn-actas','agn-nacional'],'condicionado'),
 ('El 9 de julio se declaró la independencia respecto del rey Fernando VII, sus sucesores y metrópoli. La sesión secreta del 19 de julio incorporó la fórmula referida a cualquier otra dominación extranjera. Ambas fechas están documentadas en el facsímil; la decisión y el juramento deben tener lugar propio en la lectura ampliada.', ['bcn-actas'],'corroborado'),
 ('La independencia no decidió por sí sola una forma definitiva de gobierno. En la sesión del 6 de julio Belgrano propuso una monarquía con dinastía inca; las sesiones posteriores registraron debates. La propuesta no significó restauración de un gobierno inca efectivamente constituido. Tampoco las firmas del acta dibujan un perímetro nacional.', ['bcn-actas'],'corroborado')],['h16-congreso','h17-independencia'],['a-congreso','a-pueyrredon','a-balcarce'])
section('ind-08','Las mujeres atraviesan todo el relato',[
 ('Marcela Ternavasio distingue mujeres que sostuvieron negocios, hogares y trabajo rural, acompañaron ejércitos o intervinieron en la política y la diplomacia. Integrarlas al relato requiere seguir esas experiencias en cada capítulo, sin reducir su participación a una nómina de heroínas ni suponer que todas fueron patriotas.', ['ternavasio-mujeres'],'condicionado'),
 ('La ficha de María Remedios del Valle abre una investigación sobre participación afrodescendiente y femenina en el Ejército del Norte. Juana Azurduy permite abordar la conducción de guerrillas altoperuanas. En ambos casos deben cotejarse servicios, grados y reconocimientos con documentos: no se agregan escenas de combate o cifras biográficas sin respaldo.', ['mujeres-independencia','mhn-catalogo'],'condicionado')],['h08-tucuman','h12-reveses','h15-sipe-sipe'],['a-guemes'])
section('ind-09','Ser libre podía significar cosas distintas',[
 ('El caso de Joaquín Fretes y Bernardo en Mendoza, reconstruido por la investigación sobre un expediente criminal, muestra a esclavizados y libres actuando políticamente para conseguir libertad. Las demandas judiciales de mujeres esclavizadas amplían esa perspectiva. No eran solo acompañantes de dirigentes: tenían iniciativas y expectativas propias.', ['morales-afro'],'condicionado'),
 ('La formación del Ejército de los Andes incluyó libertos y personas nacidas en África. Sus servicios militares deben explicarse junto a las condiciones y obligaciones asociadas a la promesa de libertad. Falta ampliar la investigación de trayectorias y evitar que el relato sugiera una emancipación automática por alistarse.', ['mhn-catalogo','morales-afro'],'condicionado')],['h09-asamblea','h19-andes'],['a-sanmartin-cuyo'])
section('ind-10','Pueblos indígenas: proyectos y diplomacia propios',[
 ('El proyecto de Andrés Guacurarí en Misiones y los acuerdos de autoridades pehuenches con el gobierno de Cuyo son experiencias diferentes. Uno permite explorar autogobierno guaraní en el espacio artiguista; los otros, negociaciones, servicios y alianzas a ambos lados de la frontera cuyana. No deben fundirse en una participación indígena uniforme.', ['mhn-catalogo','pehuenches-conicet'],'condicionado'),
 ('La evidencia consultada procede sobre todo de instituciones y autores no indígenas. Vilariño ofrece una línea académica para ampliar las negociaciones de 1814–1816, pero aquí solo se leyó su resumen. Faltan fuentes y participación de organizaciones indígenas en la revisión; no se declara realizada ninguna consulta.', ['vilarino-2024','pehuenches-conicet'],'condicionado')],['h14-proyectos-federales','h18-pehuenches'],['a-guacurari','a-carripihue','a-quichudeo','a-sanmartin-cuyo'])
section('ind-11','San Martín y la escala continental',[
 ('La estrategia de cruzar los Andes necesitó recursos de Cuyo, respaldo del gobierno central y participación de exiliados chilenos, trabajadores y soldados. La campaña fue una organización social y logística antes de ser una sucesión de victorias. San Martín actuó como gobernador y jefe militar, nunca como presidente argentino.', ['mhn-catalogo','chile-batallas'],'condicionado'),
 ('Chacabuco y Maipú ocurrieron en Chile y ayudaron a consolidar su gobierno independentista. La expedición al Perú y la proclamación de 1821 pertenecen a otro escenario político; Ayacucho, en 1824, corresponde a una fase posterior. El mapa puede conectar estos espacios como campañas sudamericanas, con trayectos solo cuando estén documentados.', ['chile-batallas','peru-proclamacion','ayacucho'],'condicionado')],['h19-andes','h20-maipu','h23-america'],['a-pueyrredon','a-ohiggins','a-sanmartin-peru'])
section('ind-12','Después de 1816: la organización sigue abierta',[
 ('El colapso del Directorio en 1820 y los pactos provinciales abrieron otra etapa. El Pilar no creó de inmediato una república federal con instituciones nacionales estables: proyectó una reunión de representantes y reservó cuestiones para esa deliberación. El propio texto remitió las dudas sobre deslindes al futuro congreso.', ['pacto-pilar-1820'],'corroborado'),
 ('La presidencia de Rivadavia fue una experiencia breve, distinta de los gobiernos provinciales y de las funciones exteriores delegadas en Buenos Aires. Más tarde, la Confederación, la separación porteña y las guerras de organización llevaron a otros arreglos. La independencia fue una condición de esa historia, no su desenlace territorial predeterminado.', ['rivadavia','mhn-catalogo','agn-ba'],'condicionado')],['h21-cepeda-pilar','h22-autonomias','h24-presidencia-brasil','h25-pacto-federal'],['a-rondeau','a-sarratea','a-rivadavia','a-rosas-2'])

BATTLES=[]
def battle(id,name,date,place,country,hits,sids,outcome,why,classification,actors,precision='año_o_intervalo',state='condicionado'):
    BATTLES.append(dict(id=id,title=name,date={'value':date,'precision':precision,'estado':state},
      namedPlace=place,currentTerritory=country,insideCurrentArgentina=None if country.startswith('Islas Malvinas') else country=='Argentina',eventIds=hits,
      claims=[claim(id+'-hecho',name+' ('+date+'): '+outcome,sids,state),claim(id+'-relevancia',why,sids,state)],
      actores=actors,relacionHistoriaMapa={'clases':classification,'nuevoPoligonoAutomatico':False,'geometriaAcreditada':False},
      location={'status':'unlocated','reason':'Nombre de lugar acreditado; no coordenada del acontecimiento con datum y precisión verificados.'},
      fuentes=[link(s,'fecha con precisión declarada, lugar y resultado; límite de lectura de la fuente') for s in sids],
      coordenadas=None,estado=state,validation={'status':'pending'},reviewStatus='en_revision',
      pendientes=['Parte o bibliografía especializada cuando solo hay divulgación','Localización del campo, no de un monumento; fuente, datum, error y derechos de datos']))
    if country.startswith('Islas Malvinas'):
        BATTLES[-1]['jurisdictionNote']='La bandera geográfica queda null: ámbito disputado; no se adjudica soberanía mediante insideCurrentArgentina. Ver malvinas.review.json.'
battle('b-suipacha','Suipacha','1810-11-07','Río Suipacha, proximidades de Nazareno y Tupiza','Bolivia',['h05-primer-norte'],['suipacha'],
 'Victoria revolucionaria en la primera expedición auxiliadora.','Explica el avance inicial al Alto Perú y su escala regional.',['B','D'],['Antonio González Balcarce','Juan José Castelli','Fuerzas realistas'],'día')
battle('b-huaqui','Huaqui','1811-06-20','Huaqui / Guaqui, Alto Perú','Bolivia',['h05-primer-norte'],['agn-privados'],
 'Derrota de la expedición revolucionaria.','Impide presentar Suipacha como control duradero.',['B','D'],['Ejército Auxiliar','Ejército realista'],'día_en_extracto')
battle('b-tucuman','Tucumán','1812-09-24','Campo de las Carreras','Argentina',['h08-tucuman'],['tucuman'],
 'Victoria de las fuerzas de Belgrano comunicada en parte del 26 de septiembre.','Detuvo el avance de esa campaña; no estableció frontera permanente.',['B'],['Manuel Belgrano','Pío Tristán','Tropas y movilización local'],'día','corroborado')
battle('b-san-lorenzo','San Lorenzo','1813-02-03','San Lorenzo, actual Santa Fe','Argentina',['h10-san-lorenzo'],['san-lorenzo'],
 'Victoria de los granaderos de San Martín contra fuerzas realistas.','Explica operaciones sobre las costas del Paraná.',['E'],['José de San Martín','Granaderos','Fuerzas realistas'],'día')
battle('b-salta','Salta','1813-02-20','Castañares y ciudad de Salta','Argentina',['h11-salta'],['salta'],
 'Victoria y rendición realista.','La ofensiva posterior volvió a dirigirse al Alto Perú.',['B'],['Manuel Belgrano','Pío Tristán'],'día')
for id,name in [('b-vilcapugio','Vilcapugio'),('b-ayohuma','Ayohuma')]:
    battle(id,name,'1813',name+', Alto Perú','Bolivia',['h12-reveses'],['belgrano-campanas'],
      'Derrota revolucionaria y posterior retirada.','Explica el fracaso de la continuidad ofensiva después de Salta.',['B','D'],['Ejército de Belgrano','Ejército realista'])
battle('b-montevideo','Campaña naval y rendición de Montevideo','1814-05/1814-06','Río de la Plata y Montevideo','Uruguay',['h13-montevideo'],['armada-mayo','mhn-catalogo'],
 'Victoria naval y rendición del bastión realista.','Distinguir combate naval, capitulación y entrada terrestre; no equivalen a controlar toda la Banda Oriental.',['B'],['Guillermo Brown','Carlos María de Alvear','Gaspar de Vigodet'])
battle('b-sipe-sipe','Sipe Sipe','1815-11','Sipe Sipe, Alto Perú','Bolivia',['h15-sipe-sipe'],['agn-privados','belgrano-campanas','mhn-catalogo'],
 'Derrota de la expedición auxiliadora.','Conecta el repliegue del ejército con persistencia de guerrillas y defensa norteña.',['B','D'],['José Rondeau','Fuerzas realistas'],'mes; día 28/29 pendiente')
battle('b-chacabuco','Chacabuco','1817-02-12','Hacienda de Chacabuco','Chile',['h19-andes'],['chile-batallas'],
 'Victoria patriota que abrió el acceso a Santiago.','Contribuyó al gobierno independentista chileno, no a una anexión argentina.',['B'],['José de San Martín','Bernardo O’Higgins','Miguel Estanislao Soler'],'día')
battle('b-cancha-rayada','Cancha Rayada','1818-03-19','Cancha Rayada','Chile',['h20-maipu'],['chile-batallas'],
 'Ataque realista y revés de las fuerzas patriotas.','Da contexto a Maipú y evita presentar una campaña sin derrotas.',['E'],['Fuerzas patriotas','Fuerzas realistas'],'día')
battle('b-maipu','Maipú','1818-04-05','Cerrillos de Maipú','Chile',['h20-maipu'],['chile-batallas'],
 'Victoria patriota.','Consolidó el gobierno independentista; no puso fin instantáneo a toda resistencia realista en Chile.',['B'],['José de San Martín','Bernardo O’Higgins','Fuerzas realistas'],'día')
battle('b-ayacucho','Ayacucho','1824-12-09','Pampa de Ayacucho, junto a Quinua','Perú',['h23-america'],['ayacucho'],
 'Batalla decisiva del proceso peruano con capitulación realista.','Corrige la pista errónea de enero de 1825 del informe 5E; no es una batalla dirigida por San Martín.',['E'],['Ejército Unido Libertador del Perú','Fuerzas realistas'],'día')
battle('b-cepeda-1820','Cepeda (1820)','1820-02-01','Cañada de Cepeda','Argentina',['h21-cepeda-pilar'],['cepeda-1820','mhn-catalogo','pacto-pilar-1820'],
 'Derrota del Directorio.','Precede a su disolución y a pactos provinciales.',['C'],['José Rondeau','Francisco Ramírez','Estanislao López'],'día')
battle('b-caseros','Caseros','1852-02-03','Caseros / El Palomar','Argentina',['h27-caseros-acuerdo'],['caseros'],
 'Derrota de Rosas frente al Ejército Grande.','Alteró la conducción de la Confederación y abrió el proceso constituyente.',['B','C'],['Justo José de Urquiza','Juan Manuel de Rosas','Fuerzas provinciales, brasileñas y orientales'],'día')
battle('b-cepeda-1859','Cepeda (1859)','1859-10-23','Cañada de Cepeda','Argentina',['h29-cepeda-flores'],['agn-ba'],
 'Victoria confederal frente a las fuerzas de Buenos Aires.','Precede al Pacto de Flores; distinguir de Cepeda de 1820.',['C','D'],['Justo José de Urquiza','Bartolomé Mitre'],'día')
battle('b-pavon','Pavón','1861-09-17','Pavón, sur de Santa Fe','Argentina',['h30-pavon-mitre'],['pavon','agn-ba'],
 'El retiro de Urquiza favoreció a Mitre y la crisis del gobierno confederal.','No atribuir la presidencia en ejercicio a Urquiza: el presidente era Derqui.',['C'],['Justo José de Urquiza','Bartolomé Mitre'],'día')
battle('b-belgrano','Hundimiento del ARA General Belgrano','1982-05-02','Atlántico Sur; posición publicada por Armada','Atlántico Sur',['h38-guerra-malvinas'],['armada-mayo'],
 'El crucero fue atacado por el HMS Conqueror y se hundió.','Explica la dimensión naval y humana de la guerra; no produjo un límite soberano nuevo.',['D','E'],['Tripulación del ARA General Belgrano','HMS Conqueror'],'día')
BATTLES[-1]['coordinateCandidate']={
 'estado':'condicionado_no_publicar','sourceId':'armada-mayo','locator':'2 de mayo de 1982, segundo párrafo',
 'sourceValue':{'latitude':"55°24′ S",'longitude':"61°32′ W"},
 'decimalAngular':[-(61+32/60),-(55+24/60)],'order':'longitud_latitud',
 'datum':None,'datumEstado':'no_informado','sourceResolution':'un minuto de arco',
 'positionalAccuracyMetres':None,'precisionNote':'Un minuto de latitud equivale aproximadamente a 1,85 km; resolución no es exactitud ni radio de error. No se declara WGS84.',
 'interpretation':'Posición del ataque según efeméride, no ubicación verificada del pecio ni punto de toda la campaña',
 'mapDecision':'Mantener fuera de location y del mapa hasta contraste naval y datum; no reconstruir trayectoria.'}
battle('b-san-carlos','Desembarco británico de San Carlos','1982-05-21','San Carlos Water','Islas Malvinas (administración y soberanía distinguidas)',['h38-guerra-malvinas'],['malvinas-guerra-nam'],
 'Las fuerzas británicas establecieron una cabeza de playa.','Permite explicar el paso a la campaña terrestre, sin dibujar rutas inferidas.',['B','D'],['Fuerzas británicas','Fuerzas argentinas'],'día')
battle('b-darwin','Darwin / Goose Green','1982-05-28/1982-05-29','Darwin y Goose Green / Pradera del Ganso','Islas Malvinas (administración y soberanía distinguidas)',['h38-guerra-malvinas'],['malvinas-guerra-nam'],
 'Combate terrestre seguido de rendición de la guarnición argentina.','Es un episodio de control militar, no resolución de la controversia de soberanía.',['B','D'],['Fuerzas argentinas','Fuerzas británicas'],'intervalo_de_días')

# Los detalles y narraciones se vinculan con hitos; no se duplican todos los eventos como copias divergentes.
MALVINAS=[]
def malvinas(id,date,title,text,ss,classes,kind='hecho_documentado',state='condicionado',hits=None):
    MALVINAS.append(dict(id=id,title=title,fecha=date,tipoAfirmacion=kind,claims=[claim(id+'-claim',text,ss,state)],
      eventIds=hits or [],estado=state,validation={'status':'pending'},reviewStatus='en_revision',
      location={'status':'unlocated','reason':'Lugar nombrado, sin punto ni superficie de control acreditados en esta investigación.'},
      relacionHistoriaMapa={'clases':classes,'nuevoPoligonoAutomatico':False,'geometriaAcreditada':False}))
malvinas('m01-colonial','1764/1811','Establecimientos y reclamos coloniales',
 'Las historias oficiales registran establecimiento francés en 1764, presencia británica desde 1765 y establecimiento en 1766, transferencia francesa a España en 1767 y retiro británico de Port Egmont en 1774. La fuente argentina registra retirada de la guarnición española en 1811. Los efectos jurídicos y la continuidad de los títulos son discutidos.',
 ['malvinas-ar-historia','malvinas-uk-historia'],['A','B','D'])
malvinas('m02-interpretaciones',None,'No confundir un antecedente con un título aceptado',
 'Argentina fundamenta su posición en antecedentes españoles y sucesión de derechos. Reino Unido sostiene que la posesión británica del siglo XVIII no fue abandonada jurídicamente. Los relatos oficiales acreditan esas posiciones; no resuelven su validez frente a la otra parte.',
 ['malvinas-ar-historia','malvinas-uk-historia'],['D'],'posiciones_atribuidas')
malvinas('m03-1820','1820','Jewett y las acciones rioplatenses',
 'La Cancillería argentina describe una toma de posesión de David Jewett en nombre de las Provincias Unidas en Puerto Soledad en 1820. Su alcance, recepción y consecuencias deben cotejarse con documentos de época y otras interpretaciones.',
 ['malvinas-ar-historia'],['C','D'],'posicion_argentina_sobre_hecho_historico')
malvinas('m04-vernet','1829-06-10','La Comandancia y Vernet',
 'La descripción del fondo Luis Vernet del AGN sitúa la creación de la Comandancia Política y Militar el 10 de junio de 1829, encabezada por Vernet. Deben separarse jurisdicción del decreto, administración del asentamiento y reclamación británica.',
 ['vernet','malvinas-ar-historia'],['A','D'])
malvinas('m05-1833','1833-01-03','Desplazamiento de las autoridades',
 'Las dos posiciones oficiales reconocen que fuerzas británicas exigieron la salida de la guarnición rioplatense en 1833, aunque difieren en la legitimidad del acto. La formulación común de trabajo es desplazamiento de autoridades y guarnición; no expulsión de toda la población civil.',
 ['malvinas-ar-historia','malvinas-uk-historia'],['B','D'],hits=['h26-malvinas-1833'])
malvinas('m06-poblacion',None,'Población de 1833: controversia pendiente',
 'Una declaración argentina de 2026 afirma desalojo de autoridades y población; el texto británico de 2012 niega expulsión de civiles. El estudio de Quisbert señala límites de acceso a documentación y una referencia al 2 de enero. Hay que distinguir llegada de buques, exigencia de retiro, salida y permanencia de habitantes, sin resolver por conteo de fuentes dependientes.',
 ['malvinas-ar-2026','malvinas-uk-historia','malvinas-academia'],['D'],'controversia_documental',hits=['h26-malvinas-1833'])
malvinas('m07-onu','1965-12-16','Una resolución reconoce la disputa',
 'La Resolución 2065 (XX) reconoce la existencia de una disputa, invita a negociar pacíficamente y manda considerar intereses de la población. No es una sentencia que adjudique las islas ni una modificación del control administrativo.',
 ['malvinas-2065','malvinas-2065-onu'],['D','C'],state='corroborado',hits=['h37-onu'])
malvinas('m08-comunicaciones','1971','Comunicaciones sin renuncia a posiciones',
 'La Declaración Conjunta del 1 de julio de 1971 y las notas de aprobación del 5 de agosto facilitaron comunicaciones y movimientos entre islas y continente bajo una reserva recíproca de posiciones soberanas. Esas actividades no deben convertirse en una transferencia de soberanía o control general.',
 ['malvinas-1971'],['C','D'])
malvinas('m09-inicio','1982-04-02','Comienza la guerra',
 'Fuerzas argentinas ocuparon las islas por decisión de la dictadura. El gobierno británico organizó una fuerza expedicionaria. Debe distinguirse el régimen argentino, el gobierno británico, los mandos militares y las personas que combatieron o vivieron bajo ocupación.',
 ['malvinas-guerra-nam','galtieri'],['B','D'],hits=['h38-guerra-malvinas'])
malvinas('m10-502','1982-04-03','El Consejo de Seguridad exige cese y retirada',
 'La Resolución 502 exige cesación inmediata de hostilidades y retirada de las fuerzas argentinas, y exhorta a una solución diplomática. No adjudica soberanía. Se leyó la transcripción completa de IRI; falta cotejo con el original ONU.',
 ['malvinas-502'],['C','D'],state='corroborado',hits=['h38-guerra-malvinas'])
malvinas('m11-mar','1982-05','La guerra naval y aérea',
 'El ARA General Belgrano se hundió el 2 de mayo tras ser atacado por el HMS Conqueror. El Sheffield recibió un ataque argentino el 4 de mayo. No se identifica automáticamente fecha del ataque con fecha del hundimiento de este último ni se deducen rutas de aproximación.',
 ['armada-mayo'],['D','E'],hits=['h38-guerra-malvinas'])
malvinas('m12-tierra','1982-05/1982-06','Desembarco y combates terrestres',
 'El desembarco británico en San Carlos el 21 de mayo fue seguido por los combates de Darwin / Goose Green del 28–29 de mayo y por la presión sobre las posiciones próximas a la capital. Son episodios documentados en el relato del National Army Museum, que requiere contraste con documentación y testimonios argentinos.',
 ['malvinas-guerra-nam'],['B','D'],hits=['h38-guerra-malvinas'])
malvinas('m13-rendicion','1982-06-14','Rendición en la capital de las islas',
 'La rendición de Menéndez ante las fuerzas británicas en Puerto Argentino / Stanley terminó los combates principales en las islas el 14 de junio. La fecha no resuelve la soberanía ni debe convertirse en una paz diplomática formal o final universal de toda operación en el Atlántico Sur.',
 ['malvinas-guerra-nam'],['B','D'],hits=['h38-guerra-malvinas'])
malvinas('m14-posguerra','1982/1990','La controversia después de la guerra',
 'La investigación académica registra el regreso del problema a la negociación en resoluciones de posguerra. Se localizó la Declaración de Madrid de 1989, pero sus cláusulas y la restauración de relaciones de 1990 requieren lectura primaria antes de incorporarlas a una ficha cerrada.',
 ['malvinas-academia','madrid-1989'],['C','D'],'linea_de_investigacion',state='pendiente')
malvinas('m15-actualidad','2026-10-14','Administración efectiva y posiciones contemporáneas',
 'El Reino Unido administra efectivamente las islas y sostiene su soberanía y la autodeterminación de los isleños. Argentina mantiene su reclamo y pide negociación bilateral. La ONU las incluye en la lista de Territorios No Autónomos con Reino Unido como potencia administradora. Estos tres planos se presentan separados; ninguna legislación interna prueba por sí sola aceptación internacional.',
 ['malvinas-uk-2026','malvinas-ar-2026','malvinas-onu-estatus'],['D'],'estado_de_consulta',state='condicionado')

# Ampliación normativa nueva, sin reeditar los entregables 5C.
source('ley-14294','Ley 14.294: Misiones, declaración de provincia','Congreso Nacional',
 'https://www.argentina.gob.ar/normativa/nacional/ley-14294-195561/texto',
 'ficha, arts. 1–4 y 22–24; colofón de 10/12/1953',evidence='primary_document',
 detail='Pasajes de transcripción oficial servidos por búsqueda; no se leyó todo el articulado. La publicación fue el 4/1/1954, no la fecha de declaración.')
source('constitucion-1994','Constitución Nacional: texto publicado por Ley 24.430','Convención Constituyente / Congreso Nacional',
 'https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto',
 'arts. 75 inc. 17 y 129; disposición transitoria primera','parcial','primary_document',
 detail='Lectura de artículos seleccionados; no se usa como texto de la Constitución de 1853.')
source('balcarce-protesta','Primeras protestas: documentos históricos de la Cuestión Malvinas','Cancillería argentina',
 'https://www.argentina.gob.ar/malvinas-nos-une/documentos-historicos-sobre-la-cuestion-malvinas/primeras-protestas',
 'párrafo sobre mensaje del gobernador Juan Ramón Balcarce a la legislatura el 24/1/1833; inventario de notas de 15–24 de enero',
 detail='Cuerpo de la página leído. Se acredita identificación y testimonio fechado; documentos enlazados no leídos, no se adopta el juicio de ilegalidad de la parte como adjudicación.')
source('peru-protector','Decreto Supremo 1-1821-RE: decreto de José de San Martín','Ministerio de Relaciones Exteriores del Perú',
 'https://www.gob.pe/institucion/rree/normas-legales/6472510-1-1821-re',
 'fecha 3/8/1821; cláusulas de título de Protector, departamentos libres y vigencia hasta reunión de representantes','extracto_buscador','primary_document',
 detail='Texto normativo servido en resultado indexado, con sus siete cláusulas. Apertura directa devolvió 418 y PDF paralelo del Congreso 403. Se mantiene lectura limitada; no se declara consulta del original.')
a=next(a for a in AUTHORITIES if a['id']=='a-balcarce-ba')
a.update(estado='condicionado',tipoIntervalo='testimonio',reservas=['Identificación y presencia como gobernador el 24/1/1833 acreditadas en relato institucional. Mandato completo y mensaje original pendientes.'])
for k in ['inicio','fin']:
    a['fechas'][k]={'fecha':'1833-01-24','estado':'condicionado','fuentes':[link('balcarce-protesta','cargo en el testimonio de 24/1/1833, no nombramiento ni cese')]}
a['fuentes']=[link('balcarce-protesta','identificación como gobernador y mensaje de 24/1/1833')]
a['claims']=[claim('a-balcarce-ba-identificacion','Juan Ramón Balcarce era gobernador de Buenos Aires cuando informó a la legislatura el 24 de enero de 1833 sobre los sucesos de Malvinas.',['balcarce-protesta']),claim('a-balcarce-ba-alcance',a['controlEfectivo']['descripcion'],['balcarce-protesta'])]
a=next(a for a in AUTHORITIES if a['id']=='a-sanmartin-peru')
a.update(cargo='Protector del Perú',estado='condicionado',tipoIntervalo='nombramiento_documentado',reservas=['Título, fecha y alcance de departamentos libres en decreto indexado; original y fecha final del ejercicio pendientes.'])
a['fechas']['inicio']={'fecha':'1821-08-03','estado':'condicionado','fuentes':[link('peru-protector','título y asunción de mando de departamentos libres')]}
a['fechas']['fin']={'fecha':None,'estado':'pendiente','fuentes':[link('peru-protector','vigencia prevista hasta reunión de representantes, no fecha efectiva de cese')]}
a['fuentes']=[link('peru-protector','nombre, título, fecha y alcance territorial declarado')]
a['claims']=[claim('a-sanmartin-peru-identificacion','El decreto del 3 de agosto de 1821 reunió en San Martín el mando político y militar de los departamentos libres del Perú bajo el título de Protector.',['peru-protector']),claim('a-sanmartin-peru-alcance',a['controlEfectivo']['descripcion'],['peru-protector','peru-proclamacion'])]
e=next(x for x in EVENTS if x['id']=='h36-provincializaciones')
e['sourceIds'].append('ley-14294')
e['summary']='Chaco y La Pampa fueron provincializados en 1951; la Ley 14.294 declaró provincia a Misiones en diciembre de 1953. La Ley 14.408 de 1955 abrió otra etapa de organización provincial.'
e['claims'][0]=claim('h36-provincializaciones-hecho',e['summary'],['5c-provincializaciones','ley-14294','ley-14408'])
e['editorial']['fuentes'].append(link('ley-14294','declaración provincial de Misiones, fecha y procedimiento constituyente'))
e['editorial']['explicacionAmpliada']=e['summary']+' '+e['claims'][1]['text']
e['editorial']['motivoEstado']='1951 e implementación heredadas de 5C; 1953 y 1955 leídos parcialmente en texto oficial. Faltan implementación completa y reorganización austral de 1956. Usar junio para Ley 14408 por discrepancia 15/16.'
e['editorial']['corroboracion']['reservas']=[e['editorial']['motivoEstado']]
e['uncertainty']['note']=e['editorial']['motivoEstado']
CONTEMPORARY=[
 claim('actualidad-indigena','El art. 75 inc. 17 reconoce la preexistencia étnica y cultural de los pueblos indígenas y derechos colectivos. El reconocimiento jurídico no acredita por sí solo cumplimiento, delimitación ni resolución de conflictos territoriales.', ['constitucion-1994'],'corroborado'),
 claim('actualidad-caba','El art. 129 establece autonomía de gobierno, legislación y jurisdicción de la ciudad de Buenos Aires. No debe confundirse la capitalización de 1880 con el régimen de autonomía incorporado en 1994.', ['constitucion-1994','ley-capital'],'corroborado'),
 claim('actualidad-malvinas-constitucion','La disposición transitoria primera expresa el reclamo soberano argentino y el objetivo de recuperación por medios compatibles con el derecho internacional, respetando el modo de vida de los habitantes. Es derecho interno y posición argentina; no una adjudicación internacional ni descripción de administración efectiva.', ['constitucion-1994'],'corroborado')]

INCIDENTS=[
 dict(id='I-01',tipo='error_en_fuente_oficial',fuente='https://www.argentina.gob.ar/secretariageneral/museo-casa-rosada/las-formas-de-gobierno',locator='párrafo final del apartado Asamblea del Año XIII',
  problema='Atribuye al Congreso de Tucumán la abolición final de la esclavitud.',decision='No se adopta. Contrastar con documentos y reglamentación de libertos; ver catálogo MHN pp. 74–75. La abolición posterior requiere estudio de alcances y jurisdicciones, no una sustitución simplificada de fecha.'),
 dict(id='I-02',tipo='cronologia_erronea',fuente='https://www.casarosada.gob.ar/la-casa-rosada/bustos-presidenciales/50504-justo-jose-de-urquiza-1801-1870',locator='apartado Salida del poder y referencia a presidencia de facto de Rosas',
  problema='Relaciona Pavón con final del mandato presidencial de Urquiza y usa para Rosas una presidencia de facto.',decision='No se adopta. Galería y ficha de Derqui distinguen 1854–1860 y 1860–1861; Rosas se registra como gobernador con relaciones exteriores delegadas.'),
 dict(id='I-03',tipo='errata_de_fecha',fuente='https://www.casarosada.gob.ar/slider-principal/50339-bernardino-rivadavia-el-primer-presidente-argentino',locator='primer párrafo',
  problema='Contiene 1927 para la renuncia de Rivadavia.',decision='Se usa ficha de mandato 1826–1827. No se toma la nota como fuente cronológica exclusiva.'),
 dict(id='I-04',tipo='discrepancia_abierta',sourceIds=['agn-privados','belgrano-campanas'],
  problema='Sipe Sipe: 29/11 frente a 28/11 de 1815.',decision='Mantener mes y año; partes contemporáneos y bibliografía especializada pendientes.'),
 dict(id='I-05',tipo='transcripcion_sospechosa',fuente='https://www.argentina.gob.ar/sites/default/files/documentacion_complementaria_-_directriz_isaar_cpf_-_listado_de_lugares_y_autoridades_para_elementos_lugares_y_contexto_general.pdf',locator='PDF p. 11 (impresa 10)',
  problema='Listado auxiliar incluye Rivadavia como vocal del Primer Triunvirato y fechas de Aguirre en septiembre de 1820 incompatibles con caída del Directorio en febrero.',decision='No se usa para completar automáticamente autoridades. Leer nombramientos y suplencias; Rivadavia aparece como secretario en guía nacional y Pueyrredón como integrante en catálogo MHN.'),
 dict(id='I-06',tipo='controversia',sourceIds=['malvinas-ar-2026','malvinas-uk-historia','malvinas-academia'],
  problema='Población civil y secuencia 2/3 de enero de 1833.',decision='Distinguir posiciones y momentos; no afirmar expulsión total ni ausencia total de desplazamiento sin registros nominales y documentos contrastados.'),
 dict(id='I-07',tipo='acceso_limitado',sourceIds=['malvinas-2065','malvinas-502','malvinas-onu-estatus'],
  problema='Originales ONU devolvieron 403 y página de descolonización desafío JavaScript.',decision='Textos primarios leídos en transcripción IRI; ficha/estatus indexados con lectura declarada. Cotejo final pendiente.'),
 dict(id='I-08',tipo='evidencia_heredada',sourceIds=['5c-flores','5c-provincializaciones','5c-ordenanza','5c-calfucura'],
  problema='5F no repite toda la investigación normativa 5C.',decision='Conservar dependencia y condicionamientos, no atribuirse lectura primaria. Ley 23775, 14294 y 14408 tienen lecturas nuevas parciales identificadas.'),
 dict(id='I-09',tipo='error_aparente_copia',sourceIds=['ley-1532-1884'],
  problema='Copia de Ley 1532 repite 42° como límite norte y sur de Chubut.',decision='No corregir en silencio ni generar geometría. Remitir cotejo del Registro Nacional a 5C y trabajo cartográfico a 5E.'),
 dict(id='I-10',tipo='posicion_no_equivale_a_trayectoria',sourceIds=['armada-mayo'],
  problema='Efeméride no informa datum ni error del punto del Belgrano; comprime ataque y hundimiento del Sheffield.',decision='Un candidato angular retenido, ninguna ubicación WGS84 documentada ni ruta militar. Solo ataque del Sheffield el 4/5.'),
 dict(id='I-11',tipo='fecha_ley_14408',sourceIds=['ley-14408'],
  problema='Ficha 16/6/1955 frente a colofón 15/6/1955.',decision='Usar junio de 1955; separar publicación del 30/6 e implementación posterior.'),
]

def package(**kwargs):return dict(META,**kwargs)
def dump(name,obj):
    (ROOT/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

CHAPTERS=[]
for i,(title,span,lead) in enumerate([
 ('Jurisdicciones coloniales y crisis imperial','1776–1809','La monarquía organizó jurisdicciones; su mapa nominal no describe por sí solo la ocupación de todos los espacios.'),
 ('Revolución, independencia y campañas','1810–1818','La independencia se construyó entre instituciones, movilización social, negociaciones y guerras conectadas con Sudamérica.'),
 ('Provincias y proyectos de unión','1820–1851','La caída del gobierno central abrió otra etapa: gobiernos provinciales, pactos y conflictos sobre la organización común.'),
 ('Constitución y organización del poder nacional','1852–1878','La reorganización constitucional convivió con gobiernos separados, guerras civiles y negociaciones internacionales.'),
 ('Conquista, fronteras y territorios nacionales','1878–1885','Los cambios legales y la expansión militar se explican por separado, junto a sus consecuencias sobre pueblos indígenas.'),
 ('Provincializaciones, controversias y democracia','1951–actualidad','El régimen provincial, la diplomacia y las rupturas institucionales tienen tiempos diferentes de las representaciones censales.')],1):
    es=[e for e in EVENTS if e['grandPeriodId']==f'cap-{i}']
    CHAPTERS.append(dict(id=f'cap-{i}',order=i,title=title,shortLabel=title,spanLabel=span,kind='span' if i<6 else 'present',
     eventIds=[e['id'] for e in es],relato={'texts':[lead],'status':'borrador_en_revision','extractedFrom':None},
     cartography={'status':'sin_cartografia_verificada','note':'Esta fase no asocia geometrías. 5E evalúa cortes históricos y una muestra parcial de 1884; su eventual uso necesita revisión propia. Sin polígonos no significa sin habitantes ni sin organización.'},
     sourceIds=sorted({s for e in es for s in e['sourceIds']}),pending=['Revisión histórica y editorial','Vínculo con cartografía verificada, si existe'],validation={'status':'pending'}))

def main():
    authority_by_id={a['id']:a for a in AUTHORITIES}
    for e in EVENTS:
        # Vínculos de contexto ya documentados; no resolver un gobernante único por año.
        e['editorial']['actores']=[authority_by_id[a]['nombre'] for a in e['authorityIds']]
    dump('autoridades.review.json',package(authorities=AUTHORITIES,coexistence=COEXISTENCE,
      sourceCatalog='timeline-ampliada.review.json#/sources',coverage={
       'type':'catalogo_selectivo','completeRoster':False,
       'note':'Autoridades para los hitos y lecturas; no nómina exhaustiva de todos los gobiernos, reemplazos o provincias. Testimonio y tramo_documentado no equivalen a mandato. No ejecutar una asignación única por año.',
       'gaps':['Gobiernos anteriores a 1776: remisión a investigaciones previas','Rotaciones completas de juntas y triunviratos','Interinatos directoriales y 1827','Gobernadores de todas las provincias y territorios','Gobernadores británicos y españoles de Malvinas','Presidentes y gobiernos provinciales no vinculados con esta selección']}))
    dump('independencia.review.json',package(sourceCatalog='timeline-ampliada.review.json#/sources',
      title='La independencia como proceso político, social y sudamericano',sections=SECTIONS,
      eventIds=[e['id'] for e in EVENTS if 1806<=e['actDate']['year']<=1828],
      readingsNote='Las afirmaciones primarias corroboradas no validan el conjunto de la interpretación. Participación social integrada al relato; ampliar expedientes y autoría indígena.',
      incidents=INCIDENTS[:5]))
    dump('batallas-conflictos.review.json',package(sourceCatalog='timeline-ampliada.review.json#/sources',battles=BATTLES,
      selectionRule='Relevancia institucional, militar o territorial explicada por registro. Evitar marcadores de relleno. No son todos hitos principales.',
      geolocationSearch={
       'status':'realizada_sin_ubicaciones_publicables',
       'queries':['Chacabuco coordenadas sitio:monumentos.gob.cl','Maipú coordenadas sitio:monumentos.gob.cl','Campo de la Gloria latitud','Batalla de Tucumán coordenadas sitio'],
       'rejected':['Copias de Wikipedia sin fuente de la medición','Coordenadas de un barrio llamado Batalla de Tucumán','Monumentos o parques conmemorativos sin identidad acreditada con campo de batalla','Resultados chilenos de calles o polígonos de protección ajenos al acontecimiento'],
       'result':'Se conserva nombre de lugar. Único candidato angular: General Belgrano, fuente naval, retenido por datum/error no informados.',
       'anidaGeometryUsed':False},incidents=[x for x in INCIDENTS if x['id'] in ['I-04','I-10']]))
    dump('malvinas.review.json',package(sourceCatalog='timeline-ampliada.review.json#/sources',records=MALVINAS,
      authorityIds=['a-vernet','a-balcarce-ba','a-junta-1982','a-galtieri','a-menendez','a-thatcher'],
      battleIds=['b-belgrano','b-san-carlos','b-darwin'],
      editorialPlanes={'argentina':'Reclamo, fundamentos y objetivo diplomático atribuidos a documentos argentinos.',
       'reinoUnido':'Posición de soberanía y autodeterminación atribuida a su gobierno.',
       'administracionEfectiva':'Administración británica actual; episodio de control argentino en 1982 separado de soberanía.',
       'onu':'Marco de descolonización y negociación; no adjudicación de títulos.',
       'habitantes':'Incluir experiencias y preferencias sin adjudicar automáticamente la disputa; faltan fuentes directas y diversidad de testimonios.'},
      pendientesDocumentales=['Expedientes coloniales de 1764–1774 y retiro de 1811','Jewett, decreto 1829 y reemplazos de Vernet','Registros de población y protestas 1833–1850','Resoluciones 3160 (XXVIII), 31/49 y 37/9: cotejar originales; transcripción IRI de 37/9 contiene errores en fechas de antecedentes, no adoptarla sin cotejo','Notas de 1971; Declaraciones de Madrid 1989–1990','Rattenbach, archivos operativos, rendición, testimonios de conscriptos, profesionales, mujeres y civiles','Administración local contemporánea y revisión a fecha de eventual publicación'],
      incidents=[x for x in INCIDENTS if x['id'] in ['I-06','I-07','I-10']]))
    dump('timeline-ampliada.review.json',package(chapters=CHAPTERS,events=EVENTS,sources=list(SOURCES.values()),
      classification=CLASS,contemporaryContext=CONTEMPORARY,incidents=INCIDENTS,
      policy={'mainTimeline':'Historia política, social, militar y diplomática; no calendario censal',
       'milestoneCandidates':40,'publishAll':False,'automaticPolygonGeneration':False,
       'census':{'role':'exploracion_complementaria','existingCutsToPreserve':10,'filesModified':False},
       'authorityRelation':'Contextual y no exclusiva. En hitos compuestos cada autoridad corresponde a un tramo o faceta, no necesariamente a actDate. Antes de automatizar, separar subhitos y cotejar intervalos.',
       'publicReleaseApproved':False}))
    lines=['# Fuentes y registro de lectura — Fase 5F','',
     'Consulta: 14/10/2026. Catálogo canónico también en `timeline-ampliada.review.json#/sources`. Cada afirmación (`claims`) enlaza fuente, localizador y lectura. Las fuentes de posición prueban qué sostiene una parte; no convierten esa posición en consenso. No se copiaron imágenes, mapas ni geometrías.',
     '', '## Escala de evidencia y de lectura','',
     '- `corroborado`: hecho acotado apoyado en documento primario leído, incluso en edición o transcripción identificada. No es aprobación humana ni habilitación cartográfica.',
     '- `condicionado`: divulgación institucional, un estudio parcial, inferencia editorial explícita, dependencia de 5C o contraste incompleto.',
     '- `pendiente`: falta documento o dato que permita cerrar la afirmación o el campo; queda fuera de un texto publicable.',
     '- `texto_completo` se refiere al cuerpo del documento o ficha indicada; `parcial` a pasajes identificados; `resumen`, `ficha` y `extracto_buscador` no son lecturas del texto completo. `informe_previo` no es nueva lectura de sus fuentes.',
     '', '## Fichas consultadas','']
    for s in SOURCES.values():
        lines += [f"### {s['id']}",'',f"[{s['title']}]({s['url']}) — {s['author']}.",'',
         f"- Evidencia: `{s['evidence']}`. Lectura: `{s['reading']['degree']}` mediante `{s['reading']['method']}`.",
         '- Localizador: '+s['reading']['locator']+'.','- Alcance real: '+s['reading']['detail'],
         '- Derechos: '+s['license']['name']+'. Sin permiso inferido sobre imágenes, objetos o mapas.']
        if s['caution']:lines.append('- Reserva: '+s['caution'])
        lines.append('')
    lines += ['## Ediciones descargadas para lectura','',
     'Descargas de trabajo en `/tmp/fase5f/`; no se redistribuyen los PDF. La generación del paquete no depende de esos temporales. Huellas SHA-256 de los PDF leídos:',
     '', '| Edición | SHA-256 |','|---|---|',
     '| AGN, período nacional | `9f5de9e63f1ebeb7e9d7a7dacf1caa138f444e91788740346c0d728c5a457d91` |',
     '| BCN, Boletín 130 reducido | `d4d824edfd999ce743ba94ff4ef486341e44561134070009b03487a7c46ecf30` |',
     '| MHN, catálogo | `596ea858f2a2af44e54c84bdef5315421e620517a7bfd3721c6016bdd953d5af` |',
     '', 'El facsímil de la BCN se leyó mediante renderizado porque su extracción no recupera las páginas de las actas. Páginas comprobadas visualmente: PDF 149, 151–163; la declaración aparece en 157–158 y el agregado del 19 de julio en 162. No se afirma consulta del manuscrito original.',
     '', '## Accesos y descartes','',
     'Los originales ONU consultados mediante docs.un.org y Biblioteca Digital devolvieron 403; el portal de descolonización devolvió desafío JavaScript. Se usaron transcripciones universitarias para 2065 y 502 y extractos/fichas identificados. El PDF del bicentenario del AGN no pudo recuperarse en el primer enlace; no se declara leído. La descarga alternativa del volumen nacional y la descarga directa BCN/MHN sí funcionaron.',
     '', 'La búsqueda geográfica no acreditó coordenadas de los campos de batalla. Resultados con nombres homónimos, barrios o monumentos fueron descartados. La posición angular naval del Belgrano queda como candidato retenido, no como punto WGS84 ni como trayectoria.',
     '', 'No se usó Wikipedia como respaldo de afirmaciones del paquete. Las lecturas de 5C se identifican como heredadas; no se revalidaron sus normas ni su bibliografía. No se obtuvo permiso de imágenes ni consulta indígena.']
    (ROOT/'fuentes.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    print(json.dumps({'events':len(EVENTS),'authorities':len(AUTHORITIES),'independenceSections':len(SECTIONS),
      'battles':len(BATTLES),'malvinasRecords':len(MALVINAS),'sources':len(SOURCES),
      'eventEvidence':dict(Counter(e['editorial']['corroboracion']['grado'] for e in EVENTS))},ensure_ascii=False))

if __name__=='__main__':main()

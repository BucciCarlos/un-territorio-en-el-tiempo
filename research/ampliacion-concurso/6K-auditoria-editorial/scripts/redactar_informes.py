#!/usr/bin/env python3
"""Genera informes de revisión a partir del dictamen explícito; no aprueba contenido."""
import csv,json
from pathlib import Path
P=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((P/'auditoria-escenas.csv').open()))
def put(n,t): (P/n).write_text(t.strip()+'\n')
put('INFORME-6K.md','''# Fase 6K — Auditoría editorial final

**Corte: 15 de octubre de 2026. Estado: revisión documental, sin aprobación ni publicación.**

## Resultado ejecutivo

| Dictamen excluyente por escena | Cantidad | Identificadores |
|---|---:|---|
| Sustento suficiente para solicitar revisión humana del núcleo textual | 11 | s06, s07, s08, s11, s12; malvinas-02, 03, 04, 08, 09, 10 |
| Necesita corrección concreta | 13 | s02, s03, s04, s09, s10, s14, s16, s17, s19, s20; malvinas-01, 06, 07 |
| Necesita fuente o perspectiva adicional para conservar todo su desarrollo | 5 | s01, s05, s15, s18; malvinas-05 |
| Debe seguir excluida por bloqueo específico | 1 | s13 |
| **Total: 20 maestras + 10 subescenas** | **30** | **0 aprobadas** |

«Preparada» se refiere al **núcleo textual delimitado en el CSV**, con sus reservas y sin material gráfico añadido. No certifica toda la expansión, cada afirmación de cada referencia ni la precisión de todos sus destinos. Las trece correcciones son propuestas no aplicadas; no se reclasifican automáticamente como preparadas. Las cinco escenas con fuentes pendientes tampoco se habilitan por disponer de una variante breve. Las cuatro categorías no sustituyen los gates humanos de 6B/6G.

**Bloqueos que debe resolver el autor primero:** exclusión de s13; tratamiento de la Lexington de 1831 y de la Resolución 3160; retirada del día erróneo de Sancti Spíritu; reparación revisada de la bibliografía 6C; intervalos que omiten actos seleccionados; fechas y alcance de normas; separación entre reclamo y administración en Malvinas; permisos por componente. La tabla priorizada ofrece decisiones de conservación, reducción o exclusión, sin resolverlas por el autor.

## Evidencia y alcance

Se cotejaron la selección y el storyboard de 6G, la cobertura geográfica de 6I, el contrato y las reservas de 6B, los eventos y catálogos de fuentes 6C–6F, y las fichas canónicas 5H. La selección tiene **125 referencias narrativas a 97 registros de paquete** y **113 fichas de fuentes distintas por paquete**. No son 125 hechos independientes ni 113 documentos leídos íntegramente. Los padres de Malvinas repiten deliberadamente episodios de sus subescenas; Ley 1532 reaparece además en dos paquetes.

[trazabilidad-eventos.json](trazabilidad-eventos.json) conserva cada registro seleccionado y un puntero JSON al original. [trazabilidad-fuentes.json](trazabilidad-fuentes.json) conserva las fichas y sus grados de lectura declarados; complementa las filas 6D con la ficha 5H cuando existe. Un campo de lectura vacío en el CSV 6D no demuestra que el documento no haya sido leído. Tampoco un enlace o una ficha bibliográfica prueba lectura integral.

Se hicieron cotejos puntuales de fuentes normativas oficiales para resolver o delimitar discrepancias, registrados en [registro-cotejos-6K.json](registro-cotejos-6K.json). Los demás grados de lectura se atribuyen a las fases originales; no se anuncia una nueva consulta de todos los originales. No se realizó investigación histórica general ni se amplió el catálogo de escenas.

## Hallazgos decisivos

1. Sancti Spíritu: 6C dice 9 de mayo de 1527; la fuente provincial recogida en 6I indica 9 de junio. El rótulo de 6G ya conserva solo el año. No se ha cotejado un acta que permita declarar resuelta toda la discusión del día.
2. Intervalos: s04 termina en 1594 sin evento seleccionado de ese año; s09 excluye 1816 y 1985 —y 2010 si se conserva ese detalle del storyboard—; s10 omite su antecedente de 1815; s17 incluye un antecedente de 1955; s20 y su epílogo deben explicitar el corte 2024/2026. El marco 1960 de s20 se sostiene en el recorrido anidado.
3. Las diez filas CSV 6C mal delimitadas tienen una reconstrucción de campos verificable dentro de 6K. El error S06 ya afectó la URL de 6I. **Reparar columnas no verifica la afirmación histórica ni su licencia.**
4. Ley 1532: sanción el 1 de octubre y promulgación el 16; los originales 5H/6D confunden la etiqueta. Ley 14408: la ficha oficial dice 16 de junio de 1955 y el cierre del texto dice 15; usar año mientras no se resuelva. DL 2191: vigencia expresa el 1 de marzo de 1957, distinta de dictado y publicación. No extrapolar esa regla a otras normas.
5. Malvinas: separar acontecimientos, interpretaciones, reclamaciones y administración. La Resolución 2065 no adjudica soberanía; una ley argentina tampoco resuelve la controversia. En 1833, precisar Pinedo/Onslow/Vernet y evitar generalizaciones sobre civiles. El 4 de mayo es el ataque al Sheffield, no su hundimiento. Las identificaciones de 2021 no son el total vigente de identificados.
6. s13: no elevar a publicación el texto condicionado sobre campañas y desposesión mientras permanezcan las revisiones históricas y de perspectivas indígenas identificadas en las fases previas. Ninguna validación técnica levanta ese bloqueo.

## Geografía: qué permiten realmente los datos

| Clase principal 6I | Escenas | Alcance |
|---|---:|---|
| Emplazamiento comprobado | 2 | s03 y s08: identidad patrimonial de Santa Fe la Vieja y Casa de Tucumán; centro del sitio/edificio, no del acto |
| Referencia contextual | 17 | Ciudad o topónimo actual; no emplazamiento histórico exacto |
| Región aproximada | 8 | Encuadre general; sin límite histórico reconstruido |
| Sin destino respaldado | 3 | s09, malvinas-05 y malvinas-09: pausas documentales deliberadas |

La clase principal **no significa cobertura geográfica de cada episodio**. En los 97 registros, 6I deja 41 sin ancla: 32 pausas documentales y 9 pendientes de respaldo. Los nueve pendientes son Buenos Aires 1536, El Barco, Ibatín, proyectos federales, Cuadrilátero, Belgrano, Sheffield, Fitzroy y alturas de junio. No convertir la existencia de una ciudad homónima en evidencia del acto.

Los 36 puntos de 6I conservan `marcadorDeAcontecimientoPermitido=false`, `publicable=false`, precisión y procedencia. Los dos sitios patrimoniales derivan sus puntos de OSM, no de una mensura histórica. Ningún vuelo precisa dibujar una ruta; la animación entre centros no representa un itinerario militar. No se generaron nuevas coordenadas ni geometrías en 6K.

## Derechos y revisión humana

No existe en la selección una fotografía, mapa fuente, facsímil, partitura, grabación o recreación aprobados. Referenciar un documento y parafrasear hechos no equivale a autorizar la reproducción de su soporte. Las coordenadas Georef/GeoNames llevan CC BY 4.0; los dos puntos derivados de OSM conservan ODbL 1.0 y su atribución, sin declarar equivalentes las licencias. Ver [riesgos-publicacion.md](riesgos-publicacion.md).

Para una posible edición del 15 de octubre, el autor puede comenzar por los once núcleos preparados, resolver las trece correcciones y decidir expresamente si reduce o difiere las cinco escenas con fuentes pendientes. **La fecha objetivo no constituye aprobación.** Se requiere registrar responsable, fecha, versión exacta, alcance textual/cartográfico, derechos y decisión de publicación conforme a 6B. No se contactó a terceros ni se cumplimentaron esos campos.

## Entrega y reproducción

- [auditoria-escenas.csv](auditoria-escenas.csv): treinta dictámenes, con propuesta textual no aprobada, precisión, duplicaciones y punteros a evidencia.
- [decisiones-prioritarias.md](decisiones-prioritarias.md): cola ejecutiva y decisiones por escena.
- [correcciones-documentadas.md](correcciones-documentadas.md): cambios verificables y bibliografía reconstruida.
- [riesgos-publicacion.md](riesgos-publicacion.md): bloqueos, derechos y mejoras opcionales.
- [insumos.sha256.json](insumos.sha256.json): 52 insumos auditados; las 18 huellas heredadas de 6I coinciden al preparar esta entrega.
- [validacion.json](validacion.json): resultado mecánico reproducible, sin dictamen de verdad histórica.

Desde la raíz del repositorio:

```sh
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/validar_6k.py
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/probar_rechazos.py
```

Los constructores `construir_auditoria.py` y `redactar_informes.py` regeneran solo artefactos de 6K desde el dictamen explícito. El constructor vuelve a fijar huellas: **primero ejecutar el validador**, que detecta deriva, y no regenerar para ocultar un cambio de insumos. Los validadores no requieren red ni paquetes adicionales. La validación comprueba cobertura, integridad, referencias y estados; **no prueba que un acontecimiento sea históricamente correcto**.

No se modificaron investigaciones anteriores, frontend ni data; no se auditó la implementación paralela 6J. No se hicieron commits, merges, despliegues, aprobaciones ni solicitudes a titulares. Las consultas web fueron de lectura pública.
''')
put('correcciones-documentadas.md','''# Correcciones documentadas — propuestas sin aplicar

**Todas pendientes de decisión humana; ningún original modificado.** Las rutas completas y punteros de cada acontecimiento están en `auditoria-escenas.csv` y `trazabilidad-eventos.json`.

## C01 — Sancti Spíritu y emplazamientos trasladados

- Original: `6C-origenes-colonias/eventos.candidatos.json`, ID `sancti-spiritu-1527`, día 1527-05-09. La [noticia oficial provincial](https://www.santafe.gov.ar/noticias/noticia/283277/) utilizada por 6I consigna 9 de junio de 1527. Propuesta: **1527**, sin repetir mayo ni afirmar lectura de un acta fundacional. 6G ya utiliza el año, por lo que el cambio afecta al detalle heredado, no a un día mostrado por su rótulo.
- [Ley santafesina 13434](https://www.santafe.gob.ar/boletinoficial/ver.php?seccion=13-11-2014ley13434-2014.html), arts. 1–2: delimita un área de protección con coordenadas POSGAR 94; no trasladar esas cifras sin transformación y revisión al WGS84. Gaboto es solo referencia actual en 6I.
- [Santa Fe la Vieja, sitio oficial](https://www.santafecultura.gob.ar/espacio/parque-arqueologico-y-museo-de-sitio-santa-fe-la-vieja/) y [ficha patrimonial nacional](https://www.argentina.gob.ar/node/417924): distinguir ciudad fundada en 1573, proceso de traslado 1651–1660 e hitos intermedios. No fijar el acto fundacional en el punto representativo del parque.
- [Ibatín, turismo provincial](https://www.tucumanturismo.gob.ar/articulos/articulo/990/parque-provincial-y-museo-arqueologico-a-cielo-abierto-ibatin): no es el centro actual de San Miguel de Tucumán. El Barco I–III y Buenos Aires 1536 siguen sin punto suficiente. Córdoba: fundación del 6 de julio y traza definitiva del 28 de agosto de 1573 no son intercambiables.
- [Casa de Tucumán](https://www.argentina.gob.ar/node/506983): distinguir salón conservado y reconstrucción del inmueble. El punto OSM se refiere al edificio actual; no acredita el lugar exacto de la firma.

Estas páginas patrimoniales respaldan identidades y procesos descritos en 6I; no constituyen nuevas mensuras de 6K.

## C02 — Intervalos y duplicaciones

| Escena | Problema | Propuesta verificable |
|---|---|---|
| s04 | 1561–1594; último evento Jujuy 1593 | 1561–1593, conservando solo la selección actual |
| s09 | 1818–1944 omite evento central 1816 y expansión 1985; storyboard incluye 2010 | 1816–1985 si termina allí; ampliar a 2010 si conserva esa norma. No añadir acontecimientos de relleno |
| s10 | 1820–1825 incluye h14, fechado 1815 | Identificar 1815 como antecedente o ampliar intervalo |
| s17 | 1990–2009 incluye referencia de 1955 | Marcar antecedente, no presentar todos los registros como simultáneos |
| s20 | Rótulo 1960–2024 con recorrido anidado hasta 2026 | Extender a 2026 o separar epílogo; 1960 proviene de subescena ONU |
| malvinas-01 | Marco 1764–2009 con única referencia directa p2009 | Separar marco narrativo de fecha de fuente y cruzar fuentes de posiciones ya presentes |

Las repeticiones padre/subescena no son por sí mismas errores. Hay 125 referencias a 97 registros de paquete; `trazabilidad-eventos.json#/duplicaciones` muestra cada repetición. Bandera 1816 reaparece en s08/s09; los episodios de 1833 en s19/malvinas-04. Ley 1532 en 5H y 6D es un mismo acto: conservar identidad canónica y reservas, sin sumar «dos leyes». No sumar 97 como acontecimientos históricos distintos sin consolidar esas identidades.

## C03 — Normas: acto, publicación y vigencia

| Norma | Evidencia y reserva | Tratamiento propuesto |
|---|---|---|
| Virreinato/Intendencias | 1776 creación, 1777 confirmación, 1782 ordenanza, 1783 cambios, 1784 aplicación; lectura de instrumentos incompleta | Año y proceso general; cotejo primario pendiente para detalle. Cuyo no se trasladó desde Chile simplemente «en 1782» |
| Ley 28, 1862 | 5H/6D distinguen sanción 13-X y promulgación 17-X; publicación/vigencia no verificadas aquí | Usar 1862; no fecha de control efectivo ni polígono |
| Ley 947, 1878 | 5H/6B conservan alternativas 4/5-X | No resolver por mayoría de fichas ni precisar día mientras siga pendiente |
| Ley 1532, 1884 | [Ficha normativa oficial](https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923): sanción 1-X. [Transcripción Educ.ar](https://backend.educ.ar/refactor_resource/get-attachment/22718), última página: sanción 1-X y promulgación 16-X | Corregir la etiqueta «sanción 16-X» heredada de 5H/6D. Publicación y entrada en vigor no determinadas. Mantener la discrepancia de transcripciones 42°/46° de Chubut, sin arreglar un límite por intuición |
| Ley 14037, 1951 | 5H distingue sesión 19–20-VII, promulgación 8-VIII, BO 10-VIII e instalación de gobiernos en 1953; facsímil parcial y alternativa académica de día | No comprimir ley e implementación ni presentar denominaciones posteriores como texto de la norma. Usar año si no se cita acto específico |
| Ley 14408, 1955 | [Texto oficial](https://www.argentina.gob.ar/normativa/nacional/norma-197786/texto): ficha indica sanción 16-VI; cierre indica 15-VI; BO 30-VI | **Discrepancia abierta**. Proponer 1955. No reemplazar automáticamente una fecha por otra; cotejar Diario de Sesiones/BO si se necesita día |
| DL 2191/1957 | [Versión oficial actualizada](https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion): dictado 28-II; BO 19-III; art.80 fija vigencia 1-III | Fechas separadas. Se cotejó versión actualizada, no facsímil original completo: no atribuir todos sus artículos sin comprobar modificaciones |
| Ley 23775, 1990 | Fichas 5H: sanción 26-IV, promulgación parcial 10-V, BO 15-V; Decreto 905/90 observa un párrafo sobre límites | No adjudicar al texto promulgado una disposición vetada ni resolver por él la soberanía de islas |
| Ley 26552, 2009 | [Texto oficial](https://www.argentina.gob.ar/normativa/nacional/ley-26552-161401/texto): sanción 18-XI, BO 11-XII, art.1 incorpora enumeración a Ley 23775 | No retrotraer esa enumeración a 1990. No se verificó una fecha específica de entrada en vigor; no igualarla automáticamente al BO |

La fecha de una ficha, la promulgación y la publicación no demuestran por sí mismas vigencia, instalación institucional ni ocupación territorial. No se aplicó retrospectivamente una regla general de entrada en vigor para completar los vacíos.

## C04 — Las diez filas bibliográficas de 6C

Archivo original: `../6C-origenes-colonias/fuentes.csv`: 12 columnas de cabecera, **22 registros**, diez de ancho incorrecto. La propuesta conserva 22 registros; no añade nuevas fuentes. Se unieron solo fragmentos separados por comas que carecían de comillas. No se cambiaron fechas de consulta, lecturas ni derechos. La reconstrucción no prueba que el texto citado sustente cada afirmación.

[CSV reconstruido propuesto](fuentes-6C-reconstruidas.propuesta.csv) · [Filas originales y propuestas](incidencias-bibliograficas.json).
''')
inc=json.loads((P/'incidencias-bibliograficas.json').read_text())['incidencias']
with (P/'correcciones-documentadas.md').open('a') as f:
 f.write('\n| ID | Línea original | Campos | Campo a recomponer |\n|---|---:|---:|---|\n')
 for x in inc:
  field='titulo' if x['id']=='S06' else 'lectura_efectiva' if x['id']=='S17' else 'localizador_usado'
  f.write(f"| {x['id']} | {x['linea_original']} | {x['campos_originales']} → 12 | {field} |\n")
 f.write('''
**Efecto probado:** en `../6I-georreferenciacion/fuentes.csv`, ID `6C:S06`, la URL quedó como «Revista TEFROS». La URL reconstruida procede de la columna original siguiente, no de una dirección inventada. Antes de integrar, revisar título, autor, URL y localizador contra la fila propuesta; corregir también los consumidores afectados. No editar el CSV fuente durante esta auditoría.

## C05 — Malvinas: redacciones y atribuciones

- **s18:** `6E:h1831` conserva condición; no convertir una síntesis sobre la Lexington en demostración de todos sus daños o consecuencias jurídicas. Propuesta de edición reducida: terminar en 1829, solo mediante decisión del autor.
- **s19/malvinas-04:** [AGN, Documentos históricos sobre Malvinas](https://www.argentina.gob.ar/sites/default/files/agn_-_documentos_historicos_malvinas.pdf), docs.35–37, pp.162–170. Distinguir 2, 3, 16 y 22 de enero. La lista del 16 no es una fecha de partida. Pinedo era el comandante argentino de la secuencia de enero; Vernet debe figurar por su papel anterior, sin atribuirle mando presencial. Evitar «todos los civiles fueron expulsados» o «nadie fue desplazado» como generalizaciones no documentadas.
- **malvinas-05:** la [Resolución 2065](https://www.refworld.org/legal/resolution/unga/1965/en/7173) invita a negociar atendiendo a intereses; no adjudica título ni debe reescribirse como consulta vinculante de deseos. `6E:d1973` sigue condicionado por lectura indirecta de la 3160. Mantener niveles de lectura separados para cada instrumento.
- **malvinas-06:** sustituir la secuencia redundante «guerra seguida por conflicto armado» por hechos del 2 y 3 de abril, con responsabilidad de la dictadura y alcance propio de la 502. La resolución no resuelve soberanía.
- **malvinas-07:** distinguir ataque del Sheffield (4-V) de su hundimiento posterior. La fuente de Georgias usa 3/4-IV; no fijar hora ni día final no resuelto. Belgrano no tiene coordenada de pecio respaldada; no convertir el registro angular heredado de 5F en una localización exacta.
- **malvinas-08:** la rendición del 14-VI no significa cierre de todas las operaciones del Atlántico Sur ni solución jurídica. [Informe CICR 2021](https://www.icrc.org/en/document/falkland-islands-malvinas-icrc-presents-final-report-six-argentine-soldiers-identified): seis identificados en esa etapa, no total contemporáneo. Si se mantienen cifras de muertos, separar 649 argentinos, 255 británicos y 3 civiles según la fuente y categorías registradas en 6E; los 323 del Belgrano forman parte del total argentino. La propuesta textual mínima no usa esas cifras hasta revisión. No ubicar el cementerio en el punto del pueblo de Darwin.
- **malvinas-09:** separar relaciones consulares 1989/diplomáticas 1990, con reserva de soberanía. La [declaración británica de 2024](https://www.gov.uk/government/news/statement-meeting-between-the-foreign-ministers-of-the-united-kingdom-and-argentina) registra anuncios; no prueba ejecución completa de medidas.
- **malvinas-01/10 y s17:** distinguir reclamo argentino, posiciones británicas, administración efectiva y jurisdicción nominal argentina. Malvinas no equivale a Georgias/Sandwich; la Antártida tiene un régimen propio. Las fuentes de posiciones de 2026 se presentan fechadas y atribuidas, sin anunciar una nueva verificación independiente diaria.

## C06 — Perspectivas y materiales

s01 requiere enriquecer y revisar la síntesis con perspectivas pertinentes; no se presenta su bibliografía académica como voz indígena. s13 conserva un bloqueo explícito del desarrollo sobre campañas y desposesión, incluida la revisión especializada y de perspectivas indígenas prevista en fases anteriores. Reconocer esa ausencia no autoriza inventar testimonios ni realizar contactos no solicitados.

Los símbolos actuales no son facsímiles automáticos de 1812/1813. Las fotografías de museos, mapas escaneados, partituras y grabaciones necesitan control propio aunque el hecho o el texto histórico tengan otra situación jurídica. Ninguna reconstrucción visual se aprobó en 6K.
''')
put('riesgos-publicacion.md','''# Riesgos de publicación — decisión por alcance

**Estado: todo `publicable=false`; cero aprobaciones de escenas, imágenes o localizaciones.** La auditoría no revisa ni certifica el frontend de 6J.

## Bloqueantes para el contenido afectado

| Bloqueo | Afecta | Condición verificable para volver a revisión |
|---|---|---|
| Texto condicionado de campañas/desposesión; perspectivas indígenas y fecha de Ley 947 pendientes | s13 | Versión exacta revisada por especialistas y perspectivas indígenas pertinentes, con decisiones registradas. Esta versión sigue excluida |
| Lexington 1831 y Resolución 3160 con respaldo insuficiente para el detalle | s18; malvinas-05 | Documento cotejado y localizador, o decisión expresa de omitir el contenido condicionado y reevaluar la nueva versión |
| Síntesis indígena, instrumentos virreinales y tratado limítrofe con desarrollo incompleto | s01, s05, s15 | Fuente/perspectiva concreta o alcance reducido aprobado para revisión; no dibujar límites para suplir la carencia |
| Fechas, intervalos, roles y alcance jurídico señalados en la tabla | 13 escenas | Corregir una versión identificable y someterla a revisión; 6K no aplica ni aprueba estos cambios |
| Error de delimitación CSV 6C propagado a la referencia de 6I | s04 y consumidores de esas fichas | Revisión de las diez reconstrucciones y reparación de consumidores dentro de una fase autorizada |
| Falta de decisión humana para publicación | Todas | Gates 6B separados: editorial, historia especializada, geografía/cartografía, derechos, jurídica cuando corresponda y decisión expresa del autor con fecha/versión |

Una escena preparada para revisión no está bloqueada por necesitar una investigación histórica general nueva; sí sigue pendiente de esas decisiones humanas. Las categorías no contabilizan dos veces cada escena y no implican 29 autorizaciones frente a una sola exclusión.

## Geografía y representación

| Elemento | Riesgo | Tratamiento pendiente |
|---|---|---|
| 17 referencias contextuales | Ciudad actual presentada como sitio exacto antiguo | Etiqueta de contexto persistente; sin marcador de acontecimiento |
| 8 encuadres regionales | Centro convertido en límite o jurisdicción histórica | No usar contorno actual como área histórica; conservar el carácter de encuadre |
| Casa de Tucumán y Santa Fe la Vieja | Coordenada del edificio/parque confundida con el acto | Conservar método y precisión de 6I; sin punto de firma ni traza antigua inventada |
| Nueve registros sin localización suficiente | Falso vuelo preciso | Mantener texto o pausa; no completar con geocodificador genérico |
| s09, malvinas-05 y malvinas-09 | Ausencia deliberada de destino interpretada como error | Pausa documental; no necesitan coordenadas para existir |
| Capa de gobernaciones de 1884 | Seis de nueve; procedencia parcial, discrepancia Chubut y control nominal | Mantener la reserva de 6B. Ningún enlace temporal de escena equivale a relación evento-polígono |
| Malvinas/Georgias/Sandwich/Antártida | Fusión de reclamo, administración y regímenes jurídicos | Notas diferenciadas y revisión jurídica. Códigos FK/GS de un nomenclátor no adjudican soberanía |
| Guerra | Centros urbanos convertidos en posiciones; animación convertida en itinerario | Sin líneas de operaciones, posiciones o pecios no documentados; tono sobrio, sin recreación inventada |

## Derechos por componente

| Componente | Evidencia de derechos | Estado y límite |
|---|---|---|
| Texto narrativo propuesto en 6K | Paráfrasis y atribuciones; licencia editorial del proyecto pendiente según 6B | No se licencia ni aprueba para el concurso en esta auditoría |
| Hechos y referencias | Las fichas distinguen usos bibliográficos y reproducción | Citar no autoriza copiar un mapa, escaneo o imagen |
| Georef y GeoNames de 6I | CC BY 4.0 en las fichas/manifiestos | Mantener autor, licencia, procedencia y modificaciones. [Georef](https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia) |
| Dos puntos derivados de OpenStreetMap | ODbL 1.0, atribución original en 6I | [Condiciones OSM](https://www.openstreetmap.org/copyright). Revisar uso de base y adaptación; no declararlos CC BY 4.0 ni suponer cesión exclusiva compatible |
| Cartografía histórica, mapas académicos y transcripciones | Licencias propias; algunas NC/ND/SA en 5H | Preservar usos A–E de 5H y restricciones de 6B. Referencia permitida no autoriza transformación o redistribución |
| Fotografías, facsímiles, retratos, mapas ilustrados | Ningún componente aprobado en 6G/6I | No incorporar por estar alojado en web oficial. Falta registro de autor, origen, licencia y alcance |
| Bandera/sello/himno | Actos históricos separados de imágenes, arreglos y ejecuciones | No sustituir símbolo histórico por variante moderna sin rótulo. Sin audio, partitura o recreación aprobados |
| Identificaciones y dimensión humana | Informe humanitario público; permisos de imagen y testimonios no equivalentes | Sin datos genéticos, retratos, historias familiares o testimonios no autorizados. Distinguir totales y etapas |

**Recursos de 6I:** sus descargas cartográficas verificadas tienen manifiesto propio. 6K no las relicencia, no incorpora gráficos y no prueba permisos de materiales que pudieran agregarse en 6J. El SHA-256 acredita identidad de bytes, no autoría ni permiso de uso.

## Mejoras opcionales después de resolver los bloqueos

- Corregir la concordancia del título s11; conservar el matiz temporal de la separación desde 1852.
- Ordenar referencias padre/subescena sin duplicar tarjetas ni contadores de hechos.
- Ampliar voces, bibliografía y detalle cuando exista revisión; no es requisito añadir todo ese detalle a la versión mínima.
- Conseguir facsímiles o imágenes con permisos por componente; la narración textual no necesita agregarlos para ser evaluada.
- Afinar destinos históricos con nuevos estudios topográficos. No se requiere inventar precisión para publicar una referencia contextual correctamente rotulada.

## Registro que debe completar el autor

Por escena y versión: decisión (conservar/corregir/reducir/diferir/excluir), responsable y fecha; texto exacto aceptado; fuentes y localizadores; localizaciones y precisión admitida; componentes visuales y permisos; revisiones requeridas y decisión explícita de publicación. Los campos de aprobación de la tabla permanecen **pendientes**. No se enviaron solicitudes a titulares ni revisores.
''')
put('decisiones-prioritarias.md','''# Decisiones prioritarias para el autor — 15 de octubre de 2026

**Cola de revisión, sin autorizaciones emitidas.** El autor debe decidir sobre versiones concretas. El CSV contiene una propuesta mínima para cada escena; no sustituye la revisión histórica ni concede permisos.

## P0 — Resolver antes de incluir el contenido afectado

| Decisión | Escenas | Acción concreta | Evidencia accesible |
|---|---|---|---|
| D01 | s13 | Mantener excluido el desarrollo actual; asignar revisión especializada y de perspectivas indígenas. No resolver el 4/5-X-1878 por intuición | 6D:ley-947-1878/h32-conquista; 5H:ley-947-1878; reservas 6B; C03/C06 de correcciones |
| D02 | s18 | Obtener fuente específica de 1831 o autorizar una versión limitada hasta 1829, sin el episodio condicionado | 6E:h1831; grado de certeza y fuente en trazabilidad-eventos; C05 |
| D03 | malvinas-05 | Cotejar 3160 o retirar su desarrollo; conservar el alcance preciso de la 2065 | 6E:d1973/d1965; ficha de lectura; C05 |
| D04 | s02 | Conservar 1527 y retirar el día de mayo heredado. Gaboto solo contextual | 6C:sancti-spiritu-1527; fuente Santa Fe y C01 |
| D05 | s04 y fuentes afectadas | Revisar las diez filas reconstruidas; corregir luego los consumidores autorizados, incluida URL S06 en 6I | incidencias-bibliograficas.json, CSV propuesto, C04 |
| D06 | s04/s09/s10/s17/s20/malvinas-01 | Elegir intervalos concordantes o marcar antecedentes/epílogo; no añadir hechos para llenar huecos | Fechas y eventRefs de 6G; tabla C02 |
| D07 | s14/s16/s17 | Separar actos y vigencia, conservar discrepancia 15/16-VI-1955; distinguir veto de 1990 y norma de 2009 | Textos oficiales enlazados en C03 y registro-cotejos-6K.json |
| D08 | s19/malvinas-04 | Precisar roles de Pinedo/Onslow/Vernet y alcance de documentos sobre civiles | AGN docs.35–37, pp.162–170; C05 |
| D09 | malvinas-01/06/07/08/10 y s17/s20 | Atribuir reclamos; no confundir administración ni rendición con solución jurídica. Corregir Sheffield; preservar episodios sin posición | Fuentes y cautelas 6E/6I; C05; tabla CSV |
| D10 | Todas las incluidas | Registrar gates de 6B sobre versión exacta y derechos por componente. No aprobar imágenes por asociación con texto aprobado | 6B:FASE6B.md, CONSUMO.md; riesgos-publicacion.md |

## P1 — Orden sugerido para una revisión acotada

1. Revisar los once núcleos preparados: **s06, s07, s08, s11, s12, malvinas-02, 03, 04, 08, 09, 10**. El CSV delimita las afirmaciones y las reservas. No forman por sí solos una narración completa del territorio.
2. Resolver las trece correcciones contra las versiones propuestas. Para s03, el ejemplo localizado más sólido es Santa Fe la Vieja; no convertir El Barco ni Ibatín en vuelos de precisión.
3. Decidir si s01, s05 y s15 reciben la fuente/perspectiva pendiente o se reducen a una formulación cuya revisión quede registrada. No incorporar contenido ampliado condicionado.
4. Resolver D02/D03 o diferir esos detalles. Conservar la exclusión D01 mientras subsista el bloqueo.
5. Revisar rótulos, atribuciones y precisión junto con el material que el autor efectivamente pretenda publicar. Esta entrega no inspecciona ni aprueba la integración 6J.

## Decisión pendiente por cada escena

Categorías: `preparada_revision` = núcleo defendible para solicitar revisión; `correccion_concreta` = modificación identificada; `fuente_adicional` = falta respaldo para el desarrollo; `excluir_bloqueo` = no incluir esta versión mientras subsista el bloqueo. Todas: `publicable=false`, aprobación humana pendiente.
''')
with (P/'decisiones-prioritarias.md').open('a') as f:
 f.write('\n| Escena | Clase | Decisión propuesta | Registro de evidencia |\n|---|---|---|---|\n')
 for r in rows: f.write('| '+r['id']+' | '+r['clasificacion']+' | '+r['decision_humana_propuesta'].replace('|','/')+' | '+r['referencias_eventos'].replace(' | ','; ')+' |\n')
 f.write('''
## P2 — Opcional

Concordancia del título s11; orden de tarjetas duplicadas; ampliación bibliográfica y recursos visuales con permisos propios. No confundir esas mejoras con los bloqueos normativos, históricos, jurídicos o de derechos arriba señalados.

**Decisiones humanas tomadas por esta auditoría: ninguna.** Responsable, fecha y autorización de publicación deben registrarse fuera del dictamen del auditor. No cambiar estados por el resultado de un validador.
''')
# Solo cotejos puntuales nuevos; las demás lecturas pertenecen a las fases citadas.
cotejos=[
('K01','https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923','Ficha normativa, campo Sanción','1884-10-01; la ficha no fija vigencia','ficha_oficial'),
('K02','https://backend.educ.ar/refactor_resource/get-attachment/22718','Última página del PDF, etiquetas Sanción y Promulgación','1 y 16 de octubre de 1884 respectivamente; no prueba el perímetro transcripto ni vigencia','transcripcion_oficial_extracto'),
('K03','https://www.argentina.gob.ar/normativa/nacional/norma-197786/texto','Cabecera Sanción, cierre de ley y BO','Ficha 16-VI-1955 frente a cierre 15-VI-1955; BO 30-VI; discrepancia sin resolver','texto_original_portal_extractos'),
('K04','https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion','Cabecera, arts.1–4 y art.80','Dictado 28-II-1957, vigencia 1-III-1957, BO 19-III-1957; versión actualizada','texto_actualizado_extractos'),
('K05','https://www.argentina.gob.ar/normativa/nacional/ley-26552-161401/texto','Cabecera y arts.1–2','Sanción 18-XI-2009, BO 11-XII-2009, incorporación de enumeración; vigencia específica no determinada','texto_original_portal'),
]
(P/'registro-cotejos-6K.json').write_text(json.dumps({'publicable':False,'fecha':'2026-10-15','metodo':'Lectura web pública puntual; no descarga de facsímiles originales ni nueva investigación general. No consulta integral de todos los documentos citados en las fases.','cotejos':[dict(id=i,url=u,localizador=l,resultado=r,lectura=t,publicable=False) for i,u,l,r,t in cotejos]},ensure_ascii=False,indent=2)+'\n')

# FASE 6I — Georreferenciación histórica y revisión prioritaria

**Corte: 15 de octubre de 2026. Paquete candidato, sin aprobación humana ni integración.** Todo lo escrito está en `research/ampliacion-concurso/6I-georreferenciacion/`. No se modificaron `frontend/`, `data/`, 6H ni otras fases. No hubo commits, merges, despliegues o contactos externos.

## Resultado para las escenas seleccionadas

Se revisaron **las 20 escenas maestras y las diez subescenas de Malvinas de 6G**, con **97 eventos de origen únicos**, sin ampliar el catálogo de acontecimientos. Se prepararon **36 puntos candidatos** y una tabla de **36 decisiones humanas pendientes**. Hay destinos de cámara candidatos en 27 escenas; tres conservan pausas documentales sin destino.

| Clasificación del destino principal | Maestras (20) | Malvinas (10) | Total (30) |
|---|---:|---:|---:|
| Emplazamiento histórico comprobado a escala de sitio | 2 | 0 | **2** |
| Referencia contextual actual | 11 | 6 | **17** |
| Referencia regional aproximada documentada | 6 | 2 | **8** |
| Sin destino geográfico asignado | 1 | 2 | **3** |

**Los conteos clasifican el ancla principal de cada escena, no todos sus acontecimientos.** Santa Fe la Vieja permite situar el asiento histórico en s03, pero no resuelve El Barco; la Casa Histórica permite situar el Congreso en s08, pero no reconstruye el cruce de los Andes. Las tres escenas sin destino son **s09, malvinas-05 y malvinas-09**: su diseño documental no necesita inventar un vuelo. Las lagunas espaciales de eventos secundarios se informan aparte.

Por evento único, 56 tienen algún destino candidato: cuatro usan uno de los dos sitios históricos, 47 referencias contextuales y cinco regionales. De los 41 restantes, 32 son actos/documentos o fichas para pausa documental y nueve conservan localización pendiente. Esto no equivale a 56 coordenadas exactas ni a 56 localizaciones aprobadas.

Todos los registros nuevos de escena, evento y punto mantienen **`publicable=false`**. Los gates de elegibilidad y aprobación también permanecen en falso. Ningún punto permite automáticamente un marcador de acontecimiento exacto.

## Entregables

| Archivo | Función |
|---|---|
| [localizaciones-verificadas.geojson](localizaciones-verificadas.geojson) | 36 puntos, clase, método, fuente de coordenadas, identificadores, precisión, confianza, derechos y vínculos |
| [escenas-geograficas.json](escenas-geograficas.json) | Los 30 IDs exactos de 6G; ancla, secuencia candidata, modo de cámara y cobertura de cada uno de los 97 eventos |
| [fuentes.csv](fuentes.csv) | 138 referencias: 25 fichas de trabajo 6I y 113 referencias heredadas para trazabilidad, sin atribuirles lectura nueva |
| [revision-editorial-priorizada.md](revision-editorial-priorizada.md) | Hallazgos, decisiones propuestas y referencias por escena |
| [decisiones-humanas.csv](decisiones-humanas.csv) | 30 decisiones por escena y seis globales; responsable, fecha y decisión vacíos |
| [CONSUMO-PARA-INTEGRACION.md](CONSUMO-PARA-INTEGRACION.md) | Contrato de entrega para una integración posterior a 6H, sin activación automática |
| [scripts/](scripts/) | Compilación de datos, revisión editorial y validación reproducible |
| [recursos/](recursos/) | 13 archivos de datos fijados con licencia/origen/hash; sin imágenes |
| [insumos.sha256.json](insumos.sha256.json), [validacion.json](validacion.json), [reproducibilidad.json](reproducibilidad.json) | Huellas de 18 insumos previos, comprobaciones y reproducción determinista |

«Verificadas» en el nombre del GeoJSON significa **procedencia e identidad comprobadas al grado declarado en cada punto**. La propiedad `clase` identifica cuáles son solo contextuales o regionales. No significa que todos sean emplazamientos históricos exactos o estén aprobados para publicar.

## Método y límites

Se leyó el storyboard y la cronología de 6G, se extrajeron sus referencias exactas y se inspeccionaron los eventos 6C–6F correspondientes. También se consultaron el contrato de consumo y el informe de 6B, así como los originales 5H que 6G reutiliza. Los textos y fechas originales de las escenas se conservan en el JSON para que las propuestas de cambio sean revisables; no se corrigen silenciosamente los originales.

Se separan dos pruebas: **identidad histórica del lugar** y **origen cartográfico de la coordenada**. La primera procede de documentos, fichas patrimoniales, investigación arqueológica o del registro original. La segunda procede de datos cartográficos oficiales o abiertos fijados. Un centroide de ciudad no se promueve a sitio histórico porque coincida su nombre.

Para referencias actuales se priorizó **Georef**, que entregó 4.037 registros de localidades. Se seleccionaron por identificador, nombre y provincia, evitando homónimos como Pilar o San Lorenzo. Hubo un error 500 en la consulta inicial v2; el endpoint operativo `/georef/api/localidades` respondió correctamente. No se inventaron coordenadas para reemplazar la respuesta fallida. [Servicio y condiciones de licencia](https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia).

GeoNames respalda referencias físicas y regionales y ciertos topónimos insulares; sus códigos de archivo no se usan como reconocimiento político. OSM respalda los dos puntos representativos de sitios históricos, conservando licencia ODbL. Las fuentes históricas de los sitios son independientes de OSM. Ninguna geometría de contorno, campo de batalla o ruta se exporta.

Las coordenadas usan longitud/latitud WGS84 para el visor, salvo los valores de origen POSGAR94 **expresamente retenidos fuera del GeoJSON**. `errorMetros=null` significa que la fuente no certifica ese error, no que sea cero. La confianza distingue identidad del sitio de la calidad de su coordenada actual. Los zooms son propuestas de diseño y no magnitudes de precisión.

## Lugares resueltos y cautelas

### Dos sitios históricos comprobados, con coordenadas representativas

**Santa Fe la Vieja:** fuentes patrimoniales provincial y nacional identifican el parque sobre el asiento fundacional de 1573 y explican el traslado posterior. Se usa el punto representativo de la relación OSM 8319271, cuya identidad como sitio arqueológico se comprobó. No es el centro de Cayastá, el punto del acta ni una plaza específica. Tampoco se exporta su límite protegido como contorno colonial. [Santa Fe Cultura](https://www.santafecultura.gob.ar/espacio/parque-arqueologico-y-museo-de-sitio-santa-fe-la-vieja/), [ficha de Monumentos](https://www.argentina.gob.ar/node/417924).

**Casa Histórica de Tucumán:** la fuente nacional documenta el salón del Congreso conservado dentro de un edificio que tuvo demoliciones y reconstrucción. La geometría OSM del edificio actual se fija en XML y se calcula el centro de su caja envolvente para orientar la cámara. Esa operación no sitúa un asiento, mueble, firma o posición exacta de 1816. El punto sirve al Congreso y la declaración; el evento de adopción de la bandera sigue requiriendo revisión de su fuente específica. [Fuente patrimonial nacional](https://www.argentina.gob.ar/node/506983), [elemento cartográfico OSM](https://api.openstreetmap.org/api/0.6/way/87896967/full).

### Fundaciones y traslados

Sancti Spíritu tiene un avance documental: la **Ley provincial 13.434, artículos 1–2**, identifica el área de protección del yacimiento y publica coordenadas vinculadas a POSGAR94. Son vértices del área legal, no coordenadas del fuerte o del acto de 1527. Se conservan un vértice original y su conversión angular a grados decimales como evidencia; no se supone que cambiar el formato resuelva el datum. Sin transformación geodésica revisada, la cámara usa **Gaboto actual como contexto**. [Boletín Oficial de Santa Fe](https://www.santafe.gob.ar/boletinoficial/ver.php?seccion=13-11-2014ley13434-2014.html).

Córdoba, Mendoza, San Juan, Salta, Corrientes, Jujuy y Santiago del Estero reciben referencias de ciudad actual, con avisos sobre emplazamientos tempranos y sucesivos. Córdoba conserva la diferencia entre acto de julio y traza de agosto; San Juan no recibe una coordenada del núcleo anterior al traslado. El Barco sigue sin individualizar sus tres emplazamientos. Buenos Aires 1536 conserva la localización discutida y no recibe un punto de Parque Lezama por tradición.

**Ibatín** se mantiene sin punto del acontecimiento. La ficha oficial sitúa el parque en Monteros y describe el asiento antiguo; la investigación académica respalda su estudio arqueológico. Sin embargo, los registros cartográficos hallados identifican una vivienda/localidad o calles homónimas, no prueban el sitio. Tampoco se usa San Miguel actual para el asentamiento de 1565. [Ente Tucumán Turismo](https://www.tucumanturismo.gob.ar/articulos/articulo/990/parque-provincial-y-museo-arqueologico-a-cielo-abierto-ibatin), [investigación de prospección](https://rdahayl.org/index.php/rdahayl/article/download/293/480/2568?inline=1).

### Independencia, pactos y batallas

Jujuy, Tucumán, Salta, San Lorenzo y Rosario son referencias actuales para los eventos seleccionados, sin puntos de combate o baterías. Para Vilcapugio y Ayohuma se ofrece la actual Bolivia como referencia regional, no la extensión íntegra del Alto Perú. Maipú se identifica en **Chile**, con un punto del poblado actual y respaldo bibliográfico del entorno de la batalla, evitando el homónimo argentino. Mendoza orienta en el contexto de Cuyo; no define una salida o paso del cruce. [Memoria Chilena](https://www.memoriachilena.gob.cl/602/w3-article-100852.html).

Para Pavón, la investigación arqueológica de Leoni y Tamburini sitúa el campo en terrenos cercanos a **Rueda**, Santa Fe. Se ofrece el centroide de Rueda **solo como localidad vecina contextual**, sin ubicar allí el combate o los hallazgos. Pilar, Santa Fe, San Nicolás y Flores también son referencias actuales, sin georreferenciar firmas dentro de templos o edificios. [Investigación de Pavón, resumen e introducción pp.131–132](https://ri.conicet.gov.ar/bitstream/handle/11336/234481/CONICET_Digital_Nro.c7b96cac-9697-439f-9474-cc1344333ec8_B.pdf?isAllowed=y&sequence=2).

### Organización territorial y Malvinas

Las escenas normativas conservan documentos y encuadres amplios; no se deducen límites de puntos, leyes, capitales o centroides. Pampas y Patagonia son referencias regionales parciales, no áreas de conquista o de control. Ushuaia orienta en la parte efectivamente administrada por Argentina; no representa toda la provincia nominal ni el lugar de sanción de sus leyes.

Se reutilizó con trazabilidad la base geográfica abierta de 6E. Soledad, Egmont, Stanley, San Carlos, Darwin, Goose Green y Grytviken conservan precisión contextual. Los tres archipiélagos tienen referencias físicas separadas. No se asignan puntos al Belgrano, Sheffield, Fitzroy, alturas finales o cementerio de Darwin. La cámara no dibuja itinerarios, posiciones o fronteras. La leyenda debe mantener separados reclamo argentino, administración británica y soberanía disputada.

## Revisión editorial: bloqueos imprescindibles

1. **Sancti Spíritu, mayo/junio:** 6C dice 9 de mayo de 1527; una fuente oficial santafesina usa 9 de junio. Propuesta: conservar solo «1527» hasta cotejo primario. La fuente conmemorativa no sustituye ese cotejo. [Gobierno de Santa Fe, 9/6/2025](https://www.santafe.gov.ar/noticias/noticia/283277/).
2. **Intervalos incoherentes:** s09 muestra 1818–1944, pero selecciona 1816 y amplía a 1985/2010; s17 incluye un evento de 1955 bajo 1990–2009; s20 termina en 2024 y desemboca en posiciones de 2026. s04 llega a 1594 con selección que acaba en 1593. Resolver alcance o antecedentes explícitos.
3. **Traslados y emplazamientos:** no unificar El Barco/Santiago, Ibatín/Tucumán, Cayastá/Santa Fe actual o las fases de Córdoba. La geografía contextual no resuelve las dudas de fechas y actos.
4. **Fechas y alcance normativo:** separar sanción y promulgación de Ley 1532; mantener diferencias de día de Pacto de Flores y Ley 947; no tratar seis geometrías como nueve gobernaciones ni resolver Chubut por el mapa. Revisar cronología de dependencias de Cuyo en s05.
5. **Malvinas:** corregir el lead de s20 y la redundancia de malvinas-06; precisar el papel de Vernet como antecedente frente a la acción de Pinedo/Onslow de 1833. Conservar las reservas demográficas, de resoluciones ONU y de cifras humanas; no presentar cooperación anunciada en 2024 como resultado ejecutado.
6. **Catálogo y lectura:** diez filas de `6C/fuentes.csv` contienen campos desalineados por comas no entrecomilladas: S04, S06, S10, S11, S14, S17, S19, S20, S21 y S22. Hay referencias 6D con localizador/lectura vacíos que requieren volver a la ficha original. 6I registra el defecto y no reescribe esas fuentes.
7. **Derechos, voz y revisión humana:** preservar atribuciones CC BY y ODbL por componente, revisar compatibilidad con la cesión del concurso, revisión cartográfica/jurídica y voces indígenas cuando corresponda. Ninguna coordenada aprueba texto, derechos o testimonio.

La [revisión priorizada](revision-editorial-priorizada.md) desarrolla cada decisión y sus referencias. Se conserva el texto 6G original para comparar; las propuestas no son cambios aplicados.

## Lagunas espaciales que siguen abiertas

Nueve eventos conservan `necesidadGeografica=localizacion_pendiente`: Buenos Aires 1536, El Barco, Ibatín, los proyectos federales de 1815, Cuadrilátero 1822 y cuatro registros de Malvinas —Belgrano, Sheffield, Fitzroy y las alturas finales—. El balance humano y la Resolución 502 pertenecen a las 32 pausas documentales: no requieren inventar un punto del duelo o de una resolución sobre las islas. Estas pausas no son errores de navegación.

Para cada uno se conserva la razón en `coberturaEventos`; no se rellena con el ancla principal de la escena. Los acontecimientos diplomáticos pueden estar fechados y documentados aunque no se busque una coordenada para una reunión. Antes de ampliar el mapa, definir si el lugar es necesario para el relato y qué escala se quiere afirmar.

## Validación y reproducción

Desde la raíz del proyecto, Python 3 con biblioteca estándar, sin red ni instalaciones:

```sh
python3 -I research/ampliacion-concurso/6I-georreferenciacion/scripts/construir.py
python3 -I research/ampliacion-concurso/6I-georreferenciacion/scripts/revision.py
python3 -I research/ampliacion-concurso/6I-georreferenciacion/scripts/validar.py --self-test --informe
```

El constructor primero verifica las 18 huellas de insumos y se detiene si alguno cambió. Escribe solo en 6I. El validador sin `--informe` es de lectura; con esa opción escribe `validacion.json` en 6I. No ejecuta generadores ni pruebas de otras fases, no lee 6H y no toca el frontend.

Resultado: **PASS, cero errores y 14/14 pruebas negativas rechazadas**. Comprueba selección exacta, relaciones escena/evento/lugar, coordenadas frente a los archivos de origen, identidad de homónimos, distinción centroide/sitio, método de los dos puntos OSM, derechos/atribución, hashes, ausencia de rutas y aprobación/publicación falsas. La revisión de identidad detectó y permitió corregir un identificador inicial de Parque Chacabuco usado para Flores; la versión final valida expresamente nombre y jurisdicción.

Dos compilaciones con los mismos archivos fijados producen iguales bytes en las seis salidas generadas de datos y revisión. Las 18 huellas de antecedentes siguen coincidiendo. Esto acredita estabilidad de esos insumos y alcance de nuestras escrituras; no es un inventario global del workspace, que puede estar siendo modificado por 6H.

Ninguna prueba automática demuestra verdad histórica, exactitud topográfica de un proveedor, compatibilidad jurídica total de la publicación o aprobación de una persona. Se entrega una base preparada para revisión e integración posterior, conservando todos los bloqueos.

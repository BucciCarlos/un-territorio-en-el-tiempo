# Verificación de hechos (Fase 5C)

14/10/2026. Se verificaron los cinco acontecimientos condicionados de la Fase 4C y cuatro contradicciones. Nada de lo que sigue está validado: la verificación puede **proponer** una reclasificación, y la decide una persona (ver `decisiones-pendientes.md`).

## 0. Cómo leer este informe

**Qué se leyó.** Cada afirmación lleva una marca que dice cómo se sabe:
- **[T]** texto leído por mí en una copia local (`muestras/`), con el pasaje verificable: `python3 research/revision-editorial/scripts/check_locators.py` comprueba **117 localizadores** (frase y página impresa).
- **[R]** referencia indirecta: la afirma otra obra, un buscador o una herramienta de lectura que resume; no se leyó el texto.
- **[Inf]** inferencia mía, a confirmar.

**Escala de evidencia** (la misma del contrato 3A: primario, académico, secundario, institucional) más la **profundidad de lectura**: texto completo, parcial, resumen, resumen de herramienta, solo cita.

**Criterio de «corroborado»** (propuesto): el hecho central y su fecha de acto están respaldados por un texto primario leído (completo o el pasaje decisivo) **o** por dos trabajos académicos de grupos de investigación distintos leídos en los pasajes citados; y no queda una discrepancia sin explicar sobre lo que se muestra. **«Condicionado»**: falta alguna de las dos cosas. **Corroborado no es validado**: `validation.status` sigue `pending` hasta la revisión humana.

## 1. Resultado

| Hecho | Fase 4C | Propuesta 5C | Por qué |
|---|---|---|---|
| Gran Alzamiento Diaguita | Condicionado (solo resumen) | **Corroborado, con reservas** | Tres trabajos académicos de tres grupos, con pasajes leídos; el cierre varía (1637, 1640, 1643); sin voz indígena |
| Calfucurá en Salinas Grandes (1841) | Condicionado | **Sigue condicionado** (evidencia mejorada) | Fecha y cifra vienen de un solo grupo y de un legajo no consultado |
| Ley 947 (1878) | Condicionado | **Corroborado, con reservas** (mostrar solo el mes) | Dos transcripciones completas coinciden; el día difiere (4 o 5 de octubre) |
| Ley 14.037 (1951) | Condicionado | **Corroborado, con reservas** | Diario de Sesiones leído; fecha del 21 de julio descartada; los nombres no estaban en la ley |
| Ley 23.775 (1990) | Condicionado | **Corroborado, con reservas** y **errata de 4C** | Ley y decreto 905/90 leídos completos; el párrafo de límites fue observado |
| Ordenanza de Intendentes (1782) | Sólido | Sigue sólido; contradicción **aparente y resuelta** | Estudio académico + transcripción; la reforma de 1783 explica la lista |
| Pacto de San José de Flores (1859) | Sólido | Sigue sólido; fecha **abierta** | Firma el 10; se lo cita «del 11»; sin documento de ratificación |
| Los otros 8 «sólidos» | Sólido | Sin cambios | No se re-verificaron en esta fase |

Los siete acontecimientos revisados están en `ejemplos/events.example.json`, en el formato del contrato v2, y cada uno pasa los validadores reales de 3A y 5D (`contrato-editorial-propuesto.md`).

## 2. Los cinco acontecimientos condicionados

### 2.1 Gran Alzamiento Diaguita (1630–1643)

**Qué decía 4C.** Solo se había leído el resumen de Iglesias y Moralejo; el intervalo salía del título; nombre y causas sin verificar.

**Qué se leyó en 5C.**
- **[T]** Ferrari Bisceglia y Boixadós (2022, *Mundo de Antes* 16(2), pp. 271–304): introducción, apartado sobre las cartas de Albornoz y comentarios finales. Llaman al episodio «Gran Alzamiento Diaguita» siguiendo a Montes (p. 274), lo describen como un proceso complejo que combina resistencia en el valle Calchaquí y rebelión abierta de encomendados de La Rioja y San Juan Bautista de la Rivera, con tensiones con los «indios amigos» pulares (p. 275), dan 1630–1637 como el cierre según el gobernador (p. 277) y 1643 según la tradición (p. 273), y advierten que las cartas son informes de quien debía controlar el levantamiento (p. 275).
- **[T]** Giudicelli (2018, *Chungara* 50(1), pp. 133–144): resumen y secciones sobre el valle y el alzamiento. Habla del «gran alzamiento» de 1630-40 (p. 133), sitúa el detonante en el ataque de 1630 a la estancia de Juan Ortiz de Urbina (p. 135), dice que faltan datos para corroborar el relato de las vetas de plata (p. 136) y que sería imprudente fijar fronteras étnicas (p. 135).
- **[T]** Montes (1998, *Estudios* 10, pp. 57–70; extractos de un trabajo de 1961): copia escaneada con OCR defectuoso, pp. 57–62. Tres períodos de guerra entre 1630 y 1643 (p. 58) y, para las causas, razona por analogía con los comechingones de Córdoba (p. 61).
- **[R]** Iglesias y Moralejo (2022, *Americanía* 15, pp. 88–120): solo metadatos y resumen. **Hallazgo:** el repositorio la declara **CC BY-NC-ND 4.0** y fue publicada el 2/8/2022; 4C tenía licencia «no verificada» y año sin confirmar.

**Qué se sostiene.** Que hubo un alzamiento que empezó en 1630 y abarcó varios frentes está respaldado por tres grupos distintos. **El cierre no tiene una fecha común** (1637, 1640 o 1643): es una **contradicción real** que no se resuelve con las fuentes leídas; el contrato v2 la registra como intervalo de extremos divergentes con sus tres alternativas.

**Lo que sigue condicionado.** Los tres trabajos comparten la base documental colonial (cartas de Albornoz y probanzas); ninguno es de autoría indígena; solo se leyó parte de cada uno. La **denominación** es de la historiografía.

**Cambios respecto de 4C.** Se reemplaza a Iglesias y Moralejo (licencia NC-ND, que el validador 3A rechaza como fuente) por las otras tres; el hecho pasa de «punto» a **proceso con intervalo**; se agrega que el nombre viene de Montes.

### 2.2 Calfucurá y los 37 caciques en Salinas Grandes (junio de 1841)

**Qué decía 4C.** Una página web leída sin paginación; cifras de documentación estatal.

**Qué se leyó en 5C.**
- **[T]** De Jong y Ratto (2008, *Intersecciones en Antropología* 9): texto completo en la versión HTML de SciELO. «En junio de 1841, una coalición de 37 caciques encabezada por el cacique Calfucurá se asentó de manera definitiva en Salinas Grandes», sitio que desde 1836 «no había sido ocupado de manera permanente por ningún grupo»; raciones de 1500 yeguas y 500 vacas. Recibido el 6/7/2007 y aceptado el 14/4/2008.
- **[T]** Ratto (2011, en Villar y Jiménez, eds., pp. 172–197): confirma «junio de 1841, los caciques Calfucurá y Namuncurá, acompañado por 37 caciques y con solo “500 indios de lanza, 100 de machete y bola y 100 muchachos para arrear”» (p. 176) y **cita el legajo de archivo**: AGN, Sala X, 26.1.2 (nota 10). La introducción dice «a mediados del año 1841» (p. 173).
- **[T]** De Jong (2009, *Quinto Sol* 13, p. 21): la instalación definitiva fue posible por la diplomacia con Rosas; alianzas con Catriel, Cachul, Pichuin y Reuquecurá; nota 11 sobre el origen de Calfucurá.
- **[T]** Foerster y Vezub (2011, *Historia* [Santiago] 44(2)): retoma a Ratto (entradas de 1831 y 1834, asentamiento de 1841 con 37 caciques). **No es una confirmación independiente.**

**Qué se sostiene.** Fecha (junio de 1841) y cifra se trazan a un documento de archivo citado por dos publicaciones y repetidas por una tercera.

**Por qué sigue condicionado.** Las cuatro obras pertenecen a **un mismo grupo de investigación o lo citan** y comparten la base (AGN, Sala X): no hay una segunda línea independiente. El legajo no se consultó. Las cifras provienen de informes estatales. El texto de Ratto describe a Salinas Grandes como «prácticamente vacía» tras 1838: expresión de la fuente que el atlas no adopta; las propias fuentes muestran que el sitio estaba ocupado antes por los boroganos.

**Qué falta para pasar a corroborado.** Cotejar con el legajo o con otra línea de investigación; leer la correspondencia del propio cacique (Lobos, 2015 **[R]**); consultar a organizaciones mapuche, ranquel y tehuelche.

### 2.3 Ley 947 (octubre de 1878)

**Qué decía 4C.** Transcripción de Wikisource sin edición citada; fecha sin separar sanción y promulgación; duda sobre la Ley 954.

**Qué se leyó en 5C.**
- **[T]** Transcripción de educ.ar (Archivo histórico), que cita «R. N. 1878/31, p. 57» (Registro Nacional, vía el archivo digital de la Legislatura de La Pampa): texto completo. Trae la cláusula «Dada en la Sala de Sesiones… a **4** de Octubre de 1878», las firmas de Agosta, Frías, Sarama y Ledesma, y la promulgación «Buenos Aires, Octubre **4** de 1878. Por tanto: Cúmplase…», firmada por Avellaneda y Roca.
- **[T]** Transcripción de Wikisource: texto completo, encabezado «octubre **5** de 1878», sin cláusula de sanción.
- **[T]** Ley 215 de 1867 (educ.ar, tomada de Guerin, 1980): arts. 1 a 6. El art. 2 prevé conceder a las «tribus nómades» lo necesario para una «existencia fija y pacífica»; el art. 3, convenios con las que se sometan voluntariamente; el art. 4, una «expedición general hasta someterlas y arrojarlas al Sud de los Ríos Negro y Neuquén».

**Contenido sobre el que coinciden las dos transcripciones.** Crédito de 1.600.000 pesos fuertes; ley de 1867 sobre la línea de fronteras de los ríos Negro y Neuquén; «indios bárbaros de la Pampa» en el art. 1; límites de las tierras nacionales (art. 3); financiación con tierras (arts. 2 y 5 a 10); reserva de terrenos «para el establecimiento de los indios que se sometan» (art. 19).

**Dónde discrepan.** (a) El día: 4 o 5 de octubre. (b) El art. 1: «previo sometimiento **por** desalojo» (educ.ar) frente a «prévio sometimiento **ó** desalojo» (Wikisource): una variante de transcripción, no un cambio de sentido. (c) La ley de 1867: «de 13 de Agosto» (educ.ar, que fecha la Ley 215 el 13) o «del 23 de agosto» (Wikisource). **[Inf]** Podrían ser sanción y promulgación de la Ley 215; ninguna fuente leída lo dice.

**Errata de 4C.** El resumen de 4C pone «**remover**» entre comillas como si fuera del texto: la ley dice «sometimiento o desalojo». 4C también escribe «haber removido antes». Se corrige en el ejemplo.

**Propuesta.** Corroborado con reservas, **mostrando solo «octubre de 1878»** hasta cotejar el volumen del Registro Nacional; las dos fechas y su base quedan registradas como alternativas. Sigue sin leerse la Ley 954 ni nada sobre las campañas de 1879–1884.

### 2.4 Ley 14.037 (1951)

**Qué decía 4C.** Se había leído el despacho del Senado, no el texto final; promulgación solo por fuentes secundarias.

**Qué se leyó en 5C.**
- **[T]** Diario de Sesiones de Diputados, 19–20 de julio de 1951 (HCDN, pp. 1199–1201 y 1203): «Queda sancionado el proyecto de ley» (p. 1200); «Es la hora 4 y 15 del día 20 de julio» (p. 1201); texto de los arts. 21 a 24 sancionados (p. 1203). La página 1202, con los arts. 1 a 20, **falta en el PDF**. La carátula dice «Texto Sancionado: Publicación Boletín Oficial 10/08/1951».
- **[T]** Leoni de Rosciani (1996, *Nordeste* 2, pp. 93–95): promulgación el 8 de agosto; dice que se sancionó «el 21 de julio»; el Chaco fue gobernado por un comisionado federal; convencionales elegidos el 11/11/1951; constitución sancionada el 21/12/1951 con el preámbulo «Provincia Presidente Perón»; elecciones el 12/4/1953; asunción el 4/6/1953.
- **[T]** Zink (2007, ponencia, UNPam): Salvador Ananía asumió el 4/6/1953 como primer gobernador electo de La Pampa.
- **[T]** Fundamentos de proyectos de la HCDN (2021 y 2026): sanción el 20 de julio y promulgación el 8 de agosto; el de 2026 menciona el decreto 15.666 (**[R]**: no se leyó).

**Contradicción de la fecha de sanción: aparente y resuelta.** Leoni dice 21; el Diario de Sesiones (primario) cierra la sesión a las 4:15 del 20, y los documentos de la HCDN dicen 20. Se adopta el 20.

**Hallazgo sobre los nombres.** En la sesión de Diputados se propuso un artículo 24 que llamara a las provincias «Provincia Coronel Perón» y «Provincia Eva Perón»; **el proponente retiró su proposición** (pp. 1199–1200) y el art. 24 sancionado es el de forma (p. 1203). **La ley no dio nombre a las provincias**: el Chaco lo adoptó en su constitución (Leoni); lo de La Pampa se conoce solo por fuentes secundarias no leídas. 4C escribía que los nombres fueron «adoptados por las primeras constituciones» sin verificar: es correcto para el Chaco, no está leído para La Pampa.

**Ley ≠ implementación (Chaco).** Ley: julio de 1951; constitución: diciembre de 1951; autoridades electas en funciones: junio de 1953, **22 meses después**. En 1956 se dejaron sin efecto las constituciones de Chaco, La Pampa y Misiones y en 1957 se convocó a nuevas convenciones (Ruffini, 2012, p. 89 **[T]**).

**Propuesta.** Corroborado con reservas: falta el texto sancionado de los arts. 1 a 20 y el decreto de promulgación; la constitución chaqueña se fecha el 21 (Leoni) o el 22 de diciembre (fuentes de divulgación **[R]**).

### 2.5 Ley 23.775 (1990)

**Qué decía 4C.** Se habían leído artículos sueltos de un texto de biblioteca; falta texto completo y fecha de instalación.

**Qué se leyó en 5C.**
- **[T]** Texto actualizado de argentina.gob.ar: «Promulgada Parcialmente: Mayo 10 de 1990»; B.O. 15/5/1990, n.º 26884; el artículo 1 marca «(Párrafo observado por Decreto N° 905/1990)» y «(Párrafo incorporado por art. 1° de la Ley N° 26.552, B.O. 11/12/2009)».
- **[T]** Decreto 905/90 (texto original): fechado el 10 de mayo de 1990; «proyecto de Ley Nº 23.775, sancionado el 26 de abril de 1990»; **observa el artículo 1 en el párrafo que fija los límites** (paralelos y meridianos, e islas, Malvinas, Georgias, Sandwich, sector antártico y Canal de Beagle) porque podrían generar «interpretaciones de terceros Estados» distintas de la posición argentina, promete «un texto sustitutivo» «a la mayor brevedad» y promulga el resto; los considerandos hablan de «punto culminante de un largo proceso» cuyo hito fue la Ley 14.408.
- **[T]** Legislatura de Tierra del Fuego (2021, relato institucional): decreto 1491 del 3/8/1990 (convención), constitución «sancionada y promulgada el 17 de mayo de 1991», decreto 1381 del 24/7/1991 (elecciones), Primera Legislatura el 17/12/1991. La constitución (HCDN) dice «Sancionada: 17 de mayo de 1991».
- **[R]** Ley 26.552: solo por el texto actualizado y el listado de normas que modifican la 23.775.

**Errata de 4C (importante).** 4C describió el territorio de la provincia con el artículo 1 completo («el texto consolidado describe un territorio que incluye…»). **Ese párrafo fue observado y no se promulgó**: el texto de biblioteca que se leyó en 4C reproducía el artículo tal como lo sancionó el Congreso. El párrafo sobre lo que comprende la provincia es de 2009 (Ley 26.552). Para el atlas esto importa porque las capas censales incluyen unidades insulares y antárticas y el hilo «Malvinas» de 5D se apoya en este tema.

**Contradicciones.** El gobierno provincial da el 28 de abril como sanción **[R]**; el decreto y la ley dicen 26: aparente, error de una fuente secundaria. **[Inf]** El decreto de convocatoria (3/8/1990) es 99 días posterior a la sanción; el art. 4 fijaba 60.

**Propuesta.** Corroborado con reservas: la implementación se apoya en una página institucional y en la constitución; falta la asunción de las primeras autoridades; el criterio sobre Malvinas, el Atlántico Sur y la Antártida requiere decisión jurídica.

## 3. Contradicciones

| # | Contradicción | Clase | Resolución | Fuentes |
|---|---|---|---|---|
| X-01 | Lista de intendencias del art. I (Tucumán, Santa Cruz, Mendoza) frente a las capas del IGN «1782» (Córdoba, Salta, Cochabamba) | **Aparente, resuelta** | La Real Orden del 5/8/1783 cambió la lista antes de aplicarla; vigencia desde el 25/11/1783 | Comadrán Ruiz **[T]**; Salinas de Vico **[T]**; transcripción **[T]** |
| X-02 | «Real Orden» (Comadrán Ruiz) frente a «Real Cédula» (Salinas de Vico) del 5/8/1783 | Aparente, resuelta | Es el mismo acto, con dos nombres | Ídem |
| X-03 | Una búsqueda mencionó una «Real Cédula de 5 de agosto de 1785» como reforma definitiva | Sin respaldo | No aparece en las fuentes leídas; no se adopta | **[R]** |
| X-04 | Pacto de Flores: firma el 10 de noviembre y «Convenio del 11 de noviembre» | **Abierta** | Una fuente de cátedra lo explica como firma y ratificación; sin documento de ratificación | educ.ar y Biblioteca Digital **[T]**; Moreno **[T]**; textos de 1860 **[T]** |
| X-05 | Carátula de educ.ar del Pacto de Flores («19 de noviembre»; «firmado por los gobernadores») frente a su propio texto | Aparente, resuelta | Prevalece el texto: colofón del 10, firmado por mediador y comisionados | **[T]** |
| X-06 | Ley 14.037: sanción el 20 o el 21 de julio | Aparente, resuelta | Diario de Sesiones: sesión cerrada a las 4:15 del 20 | **[T]** |
| X-07 | Ley 14.037: constitución chaqueña el 21 o el 22 de diciembre | Abierta | Leoni dice 21; el 22 sale de divulgación | **[T]**/**[R]** |
| X-08 | Ley 947: sanción y promulgación el 4 o el 5 de octubre | **Real** | No se decide sin el volumen del Registro Nacional | **[T]** |
| X-09 | Ley de 1867: «13» o «23 de agosto» | Abierta | **[Inf]** sanción y promulgación | **[T]** |
| X-10 | Alzamiento diaguita: cierre en 1637, 1640 o 1643 | **Real** | Convención de cada autor; se muestra el intervalo con alternativas | **[T]** |
| X-11 | Ley 23.775: «26» o «28 de abril» | Aparente, resuelta | El decreto y la ley dicen 26 | **[T]**/**[R]** |
| X-12 | Ley 23.775: artículo 1 «completo» (4C) frente a decreto 905/90 | **Real corrección de 4C** | El párrafo de límites no se promulgó | **[T]** |
| X-13 | Ley 14.408: promulgación el 28/6/1955 (prensa) y BO 30/6/1955 | Abierta | Sin decreto leído; 4C la marca como secundaria | **[R]** |

## 4. Representaciones nominales frente a control efectivo

Regla del atlas: una norma declara una jurisdicción; **no prueba control**. Lo que cada hecho permite decir:

| Hecho | Lo nominal (documentado) | Lo efectivo (documentado) | Lo que no se sabe |
|---|---|---|---|
| Intendencias, 1782–83 | Ocho intendencias, luego reformadas; vigencia el 25/11/1783 | Sobremonte toma posesión en Córdoba el 10/10/1784 | Qué controlaban en el interior; el Chaco mantenía «marcada autonomía» indígena entre los siglos XVII y XIX (Ceriani Cernadas y Lavazza, p. 145 **[T]**) |
| Valle Calchaquí, siglo XVII | Jurisdicciones coloniales (La Rioja, Salta, San Juan) | El «valle de Calchaquí» fue delimitado por una lógica colonial que «plasma ante todo la impotencia colonial» ante grupos que conservaron «su autonomía política y su independencia territorial» (Giudicelli, p. 135 **[T]**); la resistencia sostuvo la conquista sin efecto hasta la década de 1660 (Ferrari Bisceglia y Boixadós, p. 273 **[T]**) | Extensión y límites de las comunidades |
| Pactos y constituciones, 1820–1859 | Gobiernos que se reconocen y organizan | El Pacto de Flores no puso fin al conflicto: Pavón, 1861 (Moreno **[T]**) | Cumplimiento y ratificaciones |
| Salinas Grandes, 1841 | Ninguna jurisdicción estatal documentada | Asentamiento de una coalición y relaciones con Buenos Aires (De Jong y Ratto **[T]**); control «probablemente difuso» (De Jong 2022 **[R]**) | Cuánto y sobre quiénes |
| Ley 947 (1878) | Límites de «tierras nacionales» hasta el Río Negro; línea de fronteras | Nada: la ley financia un plan | El curso de las campañas y sus efectos sobre los pueblos |
| Ley 1532 (1884) | Nueve gobernaciones «para los efectos de la administración» | Ocupación efectiva del Chaco con campañas militares de 1884 a 1911 (Ceriani Cernadas y Lavazza, p. 146 **[T]**) | Situación por gobernación |
| Ley 14.037 (1951) | Chaco y La Pampa «provincias» | Autoridades electas en funciones desde el 4/6/1953 | Funcionamiento intermedio |
| Ley 14.408 (1955) | Cinco provincias (Ruffini, p. 80 **[T]**) | Golpe del 16/9/1955; convenciones en 1957 (Ruffini, p. 89 **[T]**) | Primeras autoridades de Formosa, Neuquén, Río Negro, Chubut y Santa Cruz |
| Ley 23.775 (1990) | Provincia declarada; límites observados | Constitución de 1991; primera Legislatura en diciembre de 1991 | Asunción del primer gobierno; alcance territorial hasta 2009 |

**Lo que el atlas no debe hacer** con estos hechos: mostrar la fecha de una ley como la fecha de existencia de una provincia; dibujar la jurisdicción nominal como si fuera territorio controlado; usar el contorno actual para el siglo XIX.

## 5. Fe de erratas de la Fase 4C

No se modificó `research/contenido-editorial/` (5D lo lee con un constructor que exige 10 sólidos y 5 condicionados). Las correcciones se proponen aquí y en `ejemplos/`.

| # | Dónde (4C) | Qué dice | Qué corresponde |
|---|---|---|---|
| E-01 | `ley-23775-1990`, explicación | El texto consolidado «describe un territorio que incluye…» | Ese párrafo fue **observado** por el decreto 905/90; el de 2009 se incorporó por la Ley 26.552 |
| E-02 | `ley-23775-1990`, fechas | Promulgación «10/05/1990 (decreto 905/90)» | Promulgación **parcial**; publicación el 15/5/1990 (B.O. 26884) |
| E-03 | `periods.review.json` › corte-1895 (resumen y contexto) | «remover» entre comillas; «haber removido antes» | La ley dice «sometimiento o desalojo»; «indios bárbaros» solo citado |
| E-04 | `ley-947-1878`, fechas | 5 de octubre «verificada en transcripción» | Dos transcripciones: 4 y 5; mostrar el mes |
| E-05 | `alzamiento-diaguita-1630`, fuente | Solo Iglesias y Moralejo; licencia «no verificada» | CC BY-NC-ND 4.0, Americanía 15 (2022); respaldar con tres obras leídas |
| E-06 | `ley-14037-1951`, explicación | Nombres «adoptados por las primeras constituciones» | La ley no los tenía; el Chaco lo hizo en su constitución; La Pampa sin leer |
| E-07 | `ley-14037-1951`, sanción | «19–20 de julio» (sesión) | Sanción el 20 de julio a las 4:15 |
| E-08 | `virreinato`, contexto | «Real Cédula del 5 de agosto de 1783» | Comadrán Ruiz: **Real Orden** (San Ildefonso, 17 declaraciones); otras fuentes: Real Cédula |
| E-09 | `ley-947-1878`, texto | «ley del 23 de agosto de 1867» | La otra transcripción dice 13 de agosto |

## 6. Hechos y afirmaciones que deben excluirse

**Afirmaciones** (no deben publicarse tal como están): la descripción del alcance territorial de la Ley 23.775 con el párrafo observado (E-01); la palabra «remover» entre comillas (E-03); la fecha «5 de octubre de 1878» como dato firme (E-04); Iglesias y Moralejo como respaldo (E-05); los nombres de las provincias como atribuidos por la ley (E-06).

**Candidatos que siguen excluidos como acontecimiento:**
- Creación del Virreinato (1776): las fuentes dan 1, 6 u 8 de agosto y Comadrán Ruiz menciona la Real Cédula del 1.º de septiembre de 1776; no se leyó la norma.
- Gobernación de la Patagonia (Ley 954, 1878): solo transcripciones secundarias, una con una cita a una ley de 1872 en su art. 2 (posible errata).
- Los Andes, Zona Militar de Comodoro Rivadavia, Ley 14.294, Caseros/Cepeda/Pavón, Congreso de Tucumán, relato de las campañas de 1879–1884, Guerras Calchaquíes, incorporación inca del Noroeste y fundaciones: sin cambios (ver `research/contenido-editorial/pendientes-historiograficos.md` §3).

**Candidatos nuevos, en evaluación (no incluidos):** Ley 215 de 1867 (texto clave para entender la 947; falta edición y fecha); masacre de Napalpí (1924) y su sentencia de 2022; caso Lhaka Honhat (2020). Los tres con fuentes que no se leyeron (`revision-indigena.md`).

**No hay un acontecimiento que deba excluirse del todo** por esta verificación: todos los condicionados tienen un hecho central respaldado; lo que se corrige es el texto y lo que se retiene es Salinas Grandes.

## 7. Hallazgos sobre el frontend (solo lectura)

Mientras se trabajaba apareció en `frontend/` la integración de la Fase 5D (`src/domain/editorial.ts`, `scripts/build-editorial.mjs`, `public/data/editorial/`), que lee el paquete 4C tal cual. No se tocó. Observaciones:
1. **Ningún error de los hallados en 5C está hoy publicado en el prototipo**: la Ley 947, la Ley 23.775 y el alzamiento están retenidos. Pero `excluded.json` repite los motivos de 4C, que 5C actualiza.
2. **Posible defecto en `gp-4`**: el texto del gran período «Autonomías provinciales y Confederación» empieza «1) y acuerdan que las provincias…»: el constructor divide la oración en «art.» y se queda con un fragmento. Conviene revisarlo.
3. El constructor **exige 10 sólidos y 5 condicionados**: promover los cuatro propuestos obliga a cambiar el constructor (decisión D-12).

## 8. Qué no se hizo

- No se consultó ningún archivo físico ni el Registro Nacional, el Boletín Oficial ni el Archivo General de la Nación: todo es copia digital.
- No se contactó a instituciones, especialistas ni organizaciones; no se afirma que haya habido consulta.
- No se leyeron completos los trabajos académicos (se indica en cada caso qué páginas).
- No se re-verificaron los otros ocho hechos sólidos.
- No se tocaron `frontend/`, `data/` ni `research/contenido-editorial/`; no hay commits ni despliegues.

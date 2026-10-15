# Fase 6S — Jurisdicciones históricas, 1500–1869

Consulta: 15 de octubre de 2026. Investigación provisional; **todo `publicable=false`**. No se modificaron frontend, data ni las investigaciones consultadas. No se realizaron contactos, commits, envíos ni despliegues.

## Respuesta concreta

**No se encontró ni se produjo una capa vectorial anterior a 1869 que reúna límites comprobados, período inequívoco y derechos cerrados para integración final.** No hay una malla completa para animar de 1500 a 1869. Sí hay documentos reutilizables y reconstrucciones parciales defendibles, con distinto trabajo pendiente:

| Recurso | Qué permite hoy en el paquete de investigación | Qué NO permite todavía |
|---|---|---|
| Cruz Cano 1775, CNIG y copia BL; Arrowsmith 1806; Colton 1855 | Recuperar los candidatos documentales de 6O, con licencias/declaraciones individuales identificadas | Presentarlos como polígonos políticos exactos de 1776, 1782, 1816 o 1853 |
| Du Graty / British Library 1858 | Ficha individual accesible con declaración «sin restricciones de copyright conocidas»; candidato documental nuevo | Dar por adquirida su rectificación o garantizar derechos universales |
| Carta de Entre Ríos, Grondona 1862, AGN | Lámina completa adquirida e inspeccionada; mejor piloto nuevo para reconstruir líneas departamentales de un documento fechado | Tratar esas líneas como deslinde oficial sin cotejo normativo, o extrapolarlas a 1814/1869 |
| Decreto de Entre Ríos/Corrientes 1814 | Descripción normativa explícita; investigación de segmentos fluviales reproducible | Dibujar un anillo completo antes de resolver topónimos, cursos históricos y discrepancias |
| Buenos Aires administrada, Grondona 1858, AGN | Investigar frontera representada y contrastarla con reclamo constitucional de 1854 | Confundir extensión del mapa, declaración legal y control efectivo |
| Esquema virreinal «1796», AGN | Comprender relaciones y localizar un ajuste por investigar | Afirmar que es original de 1796 o digitalizarlo como geometría histórica medida |
| Oroño 1869, AGN | Mostrar, tras revisión de derechos, un proyecto territorial como documento | Aplicarlo como división vigente al primer censo |

Las clases del inventario se refieren a **geometría para este objetivo**, no al mérito del documento: A=apta para revisión final de integración; B=fuente reutilizable con validación pendiente; C=documental sin permiso suficiente o sin capacidad actualmente demostrada de producir polígonos; D=descartada para este uso. Resultado: **0 A, 6 B, 7 C y 2 D**. G15 reúne descartes metodológicos, no es un mapa individual. G09/G10 son dos ejemplares de una misma obra; no constituyen corroboración independiente. Colton pasa de A documental en 6O a B en este inventario orientado a geometrías: no se contradice aquella evaluación.

## Entrega y alcance

Se estructuraron **48 entidades**, **37 acontecimientos**, **31 relaciones de transformación**, **15 candidatos** y **15 ventanas/escenas propuestas para 6Q**, con **63 registros de fuentes**. Los 63 incluyen inventarios locales y fuentes heredadas: no son 63 mapas ni 63 documentos primarios nuevamente cotejados. `lectura` distingue texto leído, ficha, extracto indexado y auditoría heredada. Cinco PDF cartográficos nuevos del AGN fueron descargados e inspeccionados visualmente; no se calcularon coordenadas, puntos de control ni errores posicionales.

Los seis CSV son UTF-8, delimitados por coma, con listas internas separadas por `|`. La fuente editable reproducible es `construir_csv.py`. El resto de los entregables especifica método, derechos e integración. `validar.py` comprueba estructura, referencias, cronología y que ninguna geometría ni aprobación aparezca sin respaldo. `consultar_fecha.py` devuelve las ventanas pertinentes, sus entidades y sus cambios documentados; no inventa un padrón exhaustivo de jurisdicciones vigentes.

## Método y continuidad con 6N/6O

1. Se leyeron las auditorías 6N/6O y fichas seleccionadas de 5H y 6D. Se conservaron sus exclusiones: ANIDA NC-ND, OHM sin procedencia suficiente, mapas mal fechados y armonizaciones censales. No se volvieron a descargar sus vectores ni se investigó 1884.
2. Se examinó el catálogo público incrustado del [AGN](https://www.argentina.gob.ar/interior/archivo-general/cartografia-historica). El HTML referencia una planilla pública; se preservó XLSX y extracción de su hoja 3. La captura completa del catálogo contiene materiales posteriores al corte, pero no se evaluaron como candidatos de 6S.
3. Se adquirieron las láminas de Entre Ríos 1862, Buenos Aires 1858, Chaco catalogado 1780, esquema pos-Puno y proyecto Oroño 1869. Se extrajeron textos y se renderizó la página del mapa para inspección. Las cubiertas educativas modernas se distinguieron de la obra histórica.
4. Se consultaron normas y referencias archivísticas para separaciones y cambios de dependencia. No se confundió la accesibilidad de una transcripción con autenticación del original. Los documentos legales de 1813/1814 describen jurisdicciones heredadas; casi nunca suministran un perímetro directamente convertible.
5. Se separó objeto jurídico, control efectivo, reclamo, presencia indígena y referencia contemporánea. No se dibujó ningún límite para resolver un vacío.

## Hallazgos por prioridad

**Tucumán y colonia temprana.** La autoridad archivística del AGN y el Museo del Norte respaldan el hito de 1563 y la relación con Chile/Charcas. La cédula original y los deslindes urbanos siguen pendientes. No se puede convertir una lista de provincias actuales en la superficie colonial. Las capitulaciones de 1534 son concesiones, no mediciones de ocupación. Chile tiene instalación, confirmación y delimitación en momentos distintos. Cuyo se registra con fecha inicial abierta en lugar de inventar una creación del corregimiento.

**Perú → Río de la Plata.** La creación de 1776 es un cambio de dependencia; Perú continúa. Cruz Cano 1775 es evidencia anterior, no una capa del nuevo virreinato. No existe aquí un anillo verificado que pueda animarse por sustracción. El mapa esquemático cuyo catálogo dice 1796 no tiene fecha de producción probada.

**Intendencias.** Se distinguen el plan de 1782, sus alternativas y la revisión de agosto de 1783. Se modelan las ocho intendencias de la configuración revisada y los gobiernos especiales como entidades sin polígonos. Puno queda como transferencia contextual por corroborar. No se afirma instalación simultánea ni una jerarquía única para justicia, guerra y hacienda.

**1810–1820.** Revolución no equivale a traspaso uniforme del espacio virreinal. Los decretos de Cuyo, Salta/Tucumán y Entre Ríos/Corrientes permiten relaciones explícitas. El [decreto de septiembre de 1814](https://es.wikisource.org/wiki/Decreto_de_creaci%C3%B3n_de_las_provincias_de_Corrientes_y_de_Entre_R%C3%ADos) contiene referencias hidrográficas: se propone investigar segmentos, sin utilizar el límite actual. Las jurisdicciones de Tarija, Santa María y Misiones plantean problemas que impiden cerrar polígonos. Las autoridades rivales necesitan series adicionales de control efectivo.

**1820–1835.** Se registra la desarticulación de Cuyo, las autonomías de Córdoba, La Rioja, Santiago y Catamarca y la separación de Jujuy. Se distinguen acta, movimiento previo, conmemoración y reconocimiento. Las repúblicas de Entre Ríos y Tucumán son nodos condicionados: falta cotejar sus documentos y distritos, por lo que no habilitan animaciones de fusión. La Confederación es una relación entre provincias con adhesiones, no la suma de actuales provincias desde enero de 1831.

**1853–1869.** Buenos Aires conserva identidad provincial, con una fase de Estado separado. Su Constitución de 1854 declara una extensión que no equivale a administración. Entre Ríos federalizada es una fase institucional, no la desaparición de la provincia. Debe resolverse aparte el distrito de Paraná. Ley 28 distingue territorios nacionales y reclama información sobre límites; no proporciona una malla nacional. Ley 215 dispone una ocupación futura y condiciona su ejecución: no prueba control de 1867. Oroño 1869 debe permanecer en la categoría de proyecto.

## Contradicciones y vacíos que afectan decisiones

| Asunto | Evidencias y tratamiento |
|---|---|
| ER/Corrientes 1814 | S24 y localizador AGN S25: 10 de septiembre; índice S26: 18. Se conserva el 10 como fecha de la transcripción, explicitando discrepancia y cotejo pendiente |
| Santiago 1820 | Conmemoración 27 de abril frente a acta sin fecha descrita por Gargaro. Se conserva fecha convencional, no fecha inscrita |
| San Luis 1820 | Movimiento 15 y acta 26 de febrero son distintos; fuentes discrepan sobre elección del gobernador. No se resuelve por promedio |
| Córdoba 1820 | El 18 de marzo conmemora la muerte del gobernador; no se adopta como fecha acreditada de autonomía |
| San Juan | La página institucional contiene una secuencia de fechas inconsistente; se requiere el acta |
| Flores 1859 | La revisión heredada requiere separar firma, ratificación y discrepancia 10/11; precisión de mes hasta cotejo |
| Ley 201 | La ficha oficial la fecha en 1858 pero incluye una observación genérica de numeración 1862–1917. Usar identificador del registro y recuperar texto original |
| Mapas AGN | Fecha de la planilla no garantiza fecha de producción ni vigencia de todo dato dibujado; no se inventan intervalos geométricos |

Faltan especialmente: cambios de jurisdicciones urbanas coloniales, historia de límites de Tarija, partidos/subdelegaciones de las intendencias, control y autonomía indígena por fuentes locales, variaciones de Misiones, tratados de frontera interprovincial, distritos de las repúblicas de 1820, reconocimientos de Jujuy, régimen de Paraná y divisiones internas comprobadas de las catorce provincias antes del censo. Malvinas no se transforma en una dependencia continental por omisión: requiere la secuencia especializada de 6E. Ninguna lista de este paquete es un censo exhaustivo de pueblos o entidades de todo el antiguo virreinato.

## Límite de la conclusión

La revisión posterior a la interrupción encontró los diez entregables presentes y la validación estructural en estado OK. Se conservaron sus datos y evidencias. Sólo se completó el cierre de referencias de Buenos Aires1820 y del cambio de autoridad de1810; esas referencias también indican su lectura parcial o heredada. Los CSV, el contrato de consumo y los controles están entregados; la investigación de geometrías, el cotejo de originales y las revisiones humanas señaladas siguen **incompletos**. Tampoco se cerró la secuencia institucional y territorial de Buenos Aires durante la capitalización de1826: debe investigarse antes de afirmar una serie exhaustiva del siglo XIX.

La estructura permite integrar **relaciones temporales y narración**, y preparar pilotos cartográficos concretos. No satisface aún una animación nacional continua de superficies. Ese resultado necesitaría nuevas verificaciones por segmento, permisos de copias concretas y revisión histórica/cartográfica humana. La fecha del concurso no altera esas condiciones.

Ver [derechos](derechos-y-licencias.md), [reconstrucciones](reconstrucciones-viables.md), [prioridades 6Q](prioridades-integracion-6Q.md), [matriz](matriz-temporal-capas.csv) y [validaciones](VALIDACIONES.md).

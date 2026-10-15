# Viabilidad para Contar con Datos 2026

Investigación del 14/10/2026. Nada fue contactado ni desplegado. Las fuentes están en `fuentes.md`.

## 1. Bases oficiales 2026 (verificadas en el PDF)

PDF: https://images.udesa.edu.ar/sites/default/files/2026-07/Bases-y-Condiciones-Contar-con-Datos-2026.pdf
Copia local de trabajo: `research/muestras/bases/bases2026.pdf` y `bases2026.txt`.
Página del concurso: https://udesa.edu.ar/contar-con-datos

| Pregunta | Respuesta | Estado |
|---|---|---|
| Cierre | **15 de octubre** (punto 4). Las bases y la web no publican hora. | Fecha confirmada, **hora PENDIENTE** |
| ¿Dos proyectos por persona? | El PDF no fija límite. La web oficial dice: «Cada participante puede presentar tantas visualizaciones como quiera», y que se puede participar en una o ambas categorías. | Permitido según la web de UdeSA. El PDF calla. Riesgo bajo, pero no está escrito en las bases |
| Restricciones por categoría | Las categorías son excluyentes. La organización puede reubicar un proyecto presentado en la categoría equivocada (punto 3). | Confirmado |
| ¿Encaja un atlas histórico en Exploración interactiva? | La categoría exige visualizaciones «interactivas» que permitan «filtrar y analizar los datos en profundidad». Un atlas con línea de tiempo y capas encaja formalmente. Un relato lineal no encajaría. | Encaje parcial. Hay que diseñar filtros y análisis reales |
| Datos abiertos y fuentes | Condición de admisibilidad (puntos 6 y 10): «elaborada con datos abiertos» y fuente explicitada «de forma clara y rigurosa». El jurado verifica la citación. | Confirmado |
| Rigor | Primer criterio del jurado: «Precisión de los datos y rigor metodológico» (0–3, máximo 15 puntos en total). | Confirmado |
| IA | No se permite crear la visualización con IA generativa. Sí se permite IA para explorar y procesar datos, generar código «bajo supervisión humana» y generar ideas. Hay que declarar herramienta, etapa y finalidad en la descripción metodológica. Una IA no declarada es plagio y anula la participación (Anexo A). | Confirmado. **Hay que declarar el uso de Claude** |
| Entrega de una app | Link para examinar la aplicación completa **más** video de 1 minuto como máximo en plataforma online (punto 11). Formatos de archivo: PNG, JPG, GIF, PDF. No se aceptan scripts ni programas. No se aceptan enlaces de descarga. | Confirmado |
| Seudónimo | Obligatorio. La autoría se verifica después del fallo (punto 10). **La app publicada no puede revelar la identidad del autor** (repo, URL, créditos). | Confirmado |
| Descripción | Título y «breve descripción metodológica» de máximo 200 palabras, más link a la fuente de los datos (Anexo C). | Confirmado |
| Inscripción | Formulario de Google con datos personales, DNI y aval institucional si corresponde. Existe un formulario de pre-inscripción para proyectos sin terminar. | Confirmado |
| Propiedad intelectual | El proyecto debe ser propiedad de los participantes. Se declara no vulnerar derechos de terceros. Se cede a la Secretaría y a UdeSA, sin límite de tiempo ni de territorio y de forma gratuita, el derecho de usar, reproducir, **transformar** y comunicar la obra (punto 13). | Confirmado. Tiene consecuencias para las licencias (ver abajo) |
| Calendario | Resultados en la semana del 16/11. Premiación en la primera quincena de diciembre. | Confirmado |
| Premios | 1.º por categoría: $1.500.000 y laptop. 2.º: $500.000 y tablet. | Confirmado |

### Pendientes que no pude confirmar
- Hora exacta de cierre.
- Si una prórroga fue anunciada. Las bases hablan de «prórrogas anunciadas oportunamente». No encontré ninguna para 2026.
- Si el PDF y la web discrepan sobre el máximo de proyectos. Confirmarlo exige contactar a la organización (concursocontarcondatos@udesa.edu.ar). No lo hice porque no estaba autorizado.
- Si la reutilización de datos con licencia CC BY-SA o NC es compatible con la cesión del punto 13. Es una duda jurídica, no la resolví.

## 2. Respuestas a las 10 preguntas

1. **¿Fuentes abiertas suficientes?** Solo para una ventana: 1869–2010 en geometrías y fechas censales, más el contorno actual. Para antes de 1869 (precolonial, colonial, virreinato, independencia, Confederación) **no encontré geometrías abiertas reutilizables**.
2. **¿Se pueden representar cambios territoriales verificables?** Sí, para los cambios de **división administrativa censal** entre 1869 y 1980. Eso no es control efectivo del territorio. Ver el riesgo historiográfico en `cartografia-disponible.md`.
3. **¿Cuántos períodos rigurosamente?** Tres a cuatro cortes censales (1869, 1895, 1914, 1947), más el presente. Con menos de 24 horas, tres.
4. **¿Geometrías listas o digitalizar?** Para 1869–2010 hay geometrías listas (validé una muestra). Para el resto habría que digitalizar, y no tengo materiales cuya licencia lo permita con claridad.
5. **¿Experiencia atractiva sin inventar datos?** Sí en el recorte censal. La experiencia amplia de la visión original, no.
6. **¿Pueblos indígenas?** Responsablemente: población actual autoidentificada por pueblo y provincia (Censo 2022, INDEC) y el número de comunidades con personería o relevamiento (INAI). **No** polígonos de territorios históricos. Ver `cartografia-disponible.md`.
7. **¿Es adecuada la categoría?** Parcialmente. Exploración interactiva exige «filtrar y analizar»; hay que sumar análisis (por ejemplo, cuántas unidades administrativas y cuánta superficie bajo cada categoría en cada corte).
8. **¿Se permiten dos proyectos?** Según la web de UdeSA sí. Las bases PDF no lo dicen. Ver sección 1.
9. **¿Es viable llegar al cierre?** Con un alcance menor que el MVP propuesto, técnicamente sí. Con rigor defendible, no con holgura. Ver el veredicto.
10. **Riesgos que harían preferible continuar después:** ver sección 3.

## 3. Riesgos

### Bloquean la entrega
| # | Riesgo | Detalle |
|---|---|---|
| B1 | **Licencia de las geometrías históricas sin confirmar** | La base de Rodríguez (CEUR-CONICET) se distribuye desde un espejo en GitHub de un tercero (PoliticaArgentina/data_warehouse). Ese repositorio declara copyright del autor del espejo y no cita la licencia original. El repositorio institucional de CONICET devolvió «El servicio no está disponible» al consultarlo. Un registro hermano de Poblaciones (provincias 1991, mismos autores) declara CC BY 4.0, pero no es el mismo dataset. Las bases exigen declarar que no se vulneran derechos de terceros. |
| B2 | **Tiempo** | Quedan menos de 36 horas desde el inicio de esta tarea, y la hora de cierre es desconocida. Hay que construir, verificar contenido histórico, escribir atribuciones, grabar un video de 1 minuto y completar el formulario. |
| B3 | **Contenido narrativo sin verificar** | Las anotaciones de hitos (leyes, campañas) requieren fuentes académicas que no verifiqué en esta fase. Sin ellas no se cumple el criterio de rigor. |
| B4 | **Anonimato** | Seudónimo obligatorio: hay que publicar sin nombre ni usuario identificable. |

### Se pueden mejorar después
- Períodos anteriores a 1869 (requieren digitalización documentada).
- Capa indígena histórica (requiere trabajo con fuentes académicas y comunidades; ver ética en `periodos-candidatos.md`).
- Comparador temporal, ficha por unidad, búsqueda.
- Cortes censales intermedios (1947, 1960, 1970, 1980).

## 4. VEREDICTO

# NO-GO PARA EL CONCURSO (con el concepto y el plazo actuales)

Motivos, en orden de peso:
1. **El concepto central no tiene datos.** Antes de 1869 no hay geometrías abiertas defendibles. Lo que se puede mapear con rigor es una sola dimensión (la división administrativa censal), que es lo que el título y la visión prometen contar «desde antes de 1810». Presentar solo eso con el nombre «Cómo se formó la Argentina» sería engañoso.
2. **Licencia sin confirmar (B1).** Publicar una app con esas geometrías sin saber bajo qué condiciones se reutilizan arriesga la exclusión por derechos de terceros.
3. **Rigor narrativo sin verificar (B3), y tiempo (B2).** Con un día de plazo y la hora de cierre desconocida no hay margen para verificar el contenido histórico.

Esto no es un descarte del proyecto. Es **GO para continuar como producto público personal**, con alcance a definir en `propuesta-mvp.md`.

### Si decidís intentarlo igual
Existe un recorte técnicamente factible, **bajo tu autorización explícita y asumiendo B1**: un mapa de tres cortes censales (1869, 1895, 1914) con la leyenda «división administrativa censal, no control efectivo», sin pueblos indígenas históricos y sin anotaciones narrativas más allá de datos censales. No lo recomiendo, porque el resultado es una visualización honesta pero pobre frente al criterio de originalidad e impacto, y llega sin la licencia resuelta. Si hay una prórroga, el cálculo cambia.

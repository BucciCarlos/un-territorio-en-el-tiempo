# 7F-B2 — Reconciliación de referencias bibliográficas

**Proyecto:** Un territorio en el tiempo: cómo se formó la Argentina.
**Fecha de corte:** 18 de octubre de 2026.
**Base exacta:** `fase-7f-bibliografia`, `4dc915c4d1854394fef2c7b472740dc3c75f37b4`.
**Rama de auditoría:** `fase-7fb-auditoria-fuentes`.
**Worktree:** `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-auditoria`.
**Naturaleza:** investigación y propuestas documentales. No modifica código, catálogos, tests, geometrías ni aprobaciones. No autoriza publicación.

## 1. Resultado

Se identificaron exactamente los **8 registros de identidad** y las **14 manifestaciones** del checkpoint. Hay **22 casos de seguimiento, correspondientes a 19 aliases distintos**: las tres fichas 6D ausentes aparecen en ambas listas. No son 22 obras diferentes ni 22 recursos que puedan declararse aprobados.

| Universo | A: resuelto documentalmente | B: parcial | C: decisión humana | D: no verificable | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Identidades | 3 | 3 | 1 | 1 | 8 |
| Manifestaciones | 5 | 4 | 5 | 0 | 14 |
| Casos de seguimiento | 8 | 7 | 6 | 1 | 22 |

**El alcance de A es la identificación/restauración de los metadatos y de la manifestación descritos, no la aprobación de todos sus usos.** M11 es B aunque I01 sea A: conocer qué ensayo es Morales no acredita íntegramente la frase sobre procedencia africana y condiciones del servicio militar. Los campos de derechos no comprobados siguen pendientes incluso en A; existe evidencia suficiente para proponer su valor como desconocido, no para inventar una licencia. Ningún caso pasa a publicable.

Hallazgos principales:

- Las tres referencias 6D se recuperan literalmente en las fichas 5F de `research/relato-historico-ampliado/`, con la misma clave y localizador. Las páginas originales siguen identificables. La pérdida es de transmisión de ficha, no inexistencia demostrada de fuentes.
- S04 apunta al manual de **Maeder**, no al libro que su rótulo describe; S17 apunta al **Cancionero de Carrizo**, no a una obra titulada Historia de Jujuy. Recomponer comas no basta para corregir esos títulos.
- La misma URL y archivo sustentan la consolidación de S11 con `6D:agn-colonia`, conservando localizadores distintos. En cambio, Igareta 2010/2012, acta de 1590/artículo de Doucet y obras agrupadas por apellidos deben seguir separados.
- S19–S22 son informes internos disponibles; su recuperación estructural no los convierte en documentos históricos públicos. S47 es ruteo editorial, no obra. Requieren decisiones sobre qué fuentes y afirmaciones conservar.

## 2. Método, corpus y límites

El repositorio original estaba limpio en `fase-7b2-integracion`, HEAD `90e17644efaebf5ce13abd77e697b4aadb4570f1`. Se verificaron ramas y worktrees; la rama de partida resolvía al SHA solicitado. Se creó el worktree nuevo desde ese SHA, sin checkout ni cambios en los worktrees existentes. Se verificó el inventario de worktrees, sin operar en el de estabilización.

El sandbox falló antes de ejecutar comandos (`bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`). Las lecturas y escrituras autorizadas se hicieron mediante escalación disponible; no hubo rechazo automático de aprobación. La ruta nueva está fuera de la raíz escribible original, por eso sus escrituras también usaron ese mecanismo.

Se revisaron los resultados y problemas de 7F-A, el informe de pausa 7F-B, el resolver/registro y pendientes, catálogos originales y generados, contratos de citas/selección, 6P, 7P-B, propuestas 7P-A, reconstrucción 6L y procedencia censal/6I. Se rastrearon las claves 6D hasta 5F. **7F-A tiene anexos masivos: se leyeron sus secciones de diagnóstico y se hicieron búsquedas focalizadas en sus anexos; no se declara lectura línea por línea de todo ese archivo ni de todas las obras allí listadas.** `CORPUS-Y-CONTROL.json` fija blobs y SHA-256 de los insumos principales; el anexo de delimitación conserva las diez filas/testigos 6L.

Se invocaron en memoria `loadReview`, `buildBibliography` y `buildInventory` sobre esta base, escribiendo solo resultados auxiliares en `/tmp`. Se identificaron 295 unidades editoriales y 29 unidades con uso directo en estos casos; el ledger conserva 0 aprobaciones. Las cantidades de 215 de 6P y 282 de 7P-B describen bases anteriores; no se trasladan como actuales. Los 193 códigos y 201 identidades del rescate son el universo bibliográfico, no el de unidades aprobables.

Se consultaron originales institucionales, publicaciones de autores y catálogos custodios. Wikipedia y reseñas de prensa no se utilizaron como prueba definitiva. Una ficha de biblioteca acredita metadatos del ejemplar, no lectura del contenido. Las consultas negativas son acotadas a los accesos y búsquedas documentados: no prueban inexistencia universal. No se contactó a instituciones, titulares ni personas.

Se aplicó la skill PDF para extracción textual y cotejo focalizado: Maeder y AGN (créditos además renderizados e inspeccionados), Michieli, Igareta 2010 y las dos versiones de Flores. El servicio web no pudo generar capturas de tres PDF; se usó renderizado local de créditos de Maeder/AGN. No se certifican mapas ni precisión geográfica por esa lectura. Los archivos completos quedaron en `/tmp/7fb-evidencia`, fuera del commit. No se regeneraron productos de la aplicación, no se instaló software ni se ejecutaron tests de interfaz: el trabajo es documental.

## 3. Ocho identidades pendientes

| Caso / categoría | Código actual e identificador técnico | Documento; autor/institución; fecha | Evidencia y problema preciso | Duplicados posibles |
| --- | --- | --- | --- | --- |
| I01 **A** / `6D:morales-afro` | Sin código; `unresolved:6D:morales-afro` | La Revolución de los esclavos mendocinos. Gabriel Morales; INCIHUSA-CONICET. 2016-05-27. | E01. Ficha exacta recuperada en 5F; perdida en 6D. No confundir ensayo con tesis, expediente de 1812 o artículo Bragoni/Morales. | Sin duplicado demostrado en el catálogo central; 5F es antecedente de la misma ficha. |
| I02 **A** / `6D:mujeres-independencia` | Sin código; `unresolved:6D:mujeres-independencia` | Las mujeres en la Independencia. Argentina.gob.ar; 5F atribuye Ministerio de Cultura; sin firma personal comprobada. 2021-07-09. | E03. Identidad de página recuperada en 5F; no reconstruir biografías ni autor personal. | Mismo título genérico en otros portales no prueba duplicación. |
| I03 **A** / `6D:ternavasio-mujeres` | Sin código; `unresolved:6D:ternavasio-mujeres` | Las princesas de la Independencia. Marcela Ternavasio; CONICET. 2019-07-09. | E02. Ensayo firmado recuperado en 5F; no es el libro sobre Carlota Joaquina ni otras investigaciones de la autora. | 5F conserva la misma URL exacta; no otro original. |
| I04 **D** / `lugares:autores-margen-dulce` | Sin código; `unresolved:lugares:autores-margen-dulce` | Agrupación de interpretaciones sobre la margen del Dulce; obra no individualizada. Gargaro, Alfredo; Palacio, Eudoxio de Jesús; Christensen, Juan; Castiglione, Antonio Virgilio (declarados por catálogo). No comprobada. | Sin original identificado. R2 completo no disponible; no se verificaron obras ni posiciones individuales. No repartir posiciones ni fechas desde apellidos. | Castiglione se solapa nominalmente con I05; no demuestra misma obra/edición. |
| I05 **B** / `lugares:castiglione` | Sin código; `unresolved:lugares:castiglione` | Estudio sobre Barco III (actual); candidato: Historia de Santiago del Estero: Muy noble ciudad - Madre de ciudades (Siglos XVI, XVII y XVIII). Antonio Virgilio Castiglione. 2012 para el libro candidato; fecha del recurso actual desconocida. | E14. Catálogo verifica libro, edición e ISBN; falta R2 y pasaje que permita identificar ese libro como obra utilizada. | Posible relación con I04, sin equivalencia acreditada. |
| I06 **B** / `lugares:doucet` | Sin código; `unresolved:lugares:doucet` | Investigaciones sobre documentos capitulares (actual); candidato: Alguaciles mayores y oficiales reales en el cabildo de la ciudad de El Barco, Santiago del Estero (1550-1590): apuntes para un estudio. Gastón Gabriel Doucet para el candidato; actual abrevia Gastón Doucet. 1984 para actas; 1590 es fecha documental, no publicación. | E15. Registro de contribución localizado; falta texto y extracto capitular concreto, edición y archivo de procedencia. | Artículo de 1984 y acta de 1590 son objetos distintos; no unificarlos. |
| I07 **B** / `lugares:igareta` | Sin código; `unresolved:lugares:igareta` | Investigación arqueológica (actual); candidatos distintos: capítulo Arqueología de Santiago del Estero colonial: historia de varias ciudades (2012), artículo Urbanismo colonial temprano... (2010). Ana Igareta. 2012 y 2010 son publicaciones diferentes. | E12, E13. Artículo 2010 cotejado; capítulo 2012 identificado por catálogo pero PDF antiguo 404. R2 no permite elegir cuál era la fuente. | No fusionar 2010/2012; tampoco con estudios de 2019/2021 citados por buscadores. |
| I08 **C** / `lugares:levillier-fortuny` | Sin código; `unresolved:lugares:levillier-fortuny` | Agrupación de hipótesis sobre Barco II, no una obra individual. Levillier y Fortuny (tal como declara el catálogo). No comprobada. | Sin original identificado. Requiere decidir descomposición por obras originales y atribuir pasajes separados; proximidad de San Carlos no acredita coautoría. | No obra conjunta demostrada. Carmignani 2018 es otra autora, no alias de este grupo. |

Los ocho códigos actuales son nulos. No se asignan códigos nuevos en esta auditoría. Las URLs exactas figuran por E en §5 y en `EVIDENCIAS.json`; no se comprobó DOI para ninguno de estos ocho casos. La ausencia de DOI comprobado no equivale a afirmar que no existe.

## 4. Catorce manifestaciones ausentes o desalineadas

| Caso / categoría / fuente principal | Manifestación, edición y localizador necesario | Correspondencia comprobada y límite | Derechos/condiciones |
| --- | --- | --- | --- |
| M01 **B** / `6C:S04` / `HIS-044` / `bib:HIS-044` | PDF Maeder 2018, Cuadernos Docentes 10, 333 páginas; pp.72–73 impresas (PDF 73–74). (E04) | La URL actual representa obra distinta del título del CSV. Coincide el pasaje regional pero no avala todos los acontecimientos: Salta 1580 y Santiago 1554 discrepan del atlas. | Aviso restrictivo de PDF 3; sin CC comprobada. No reproducir ni licenciar con el pie general CONICET. |
| M02 **A** / `6C:S06` / `HIS-116` / `bib:HIS-116` | Artículo TEFROS 12(2), 2014, pp.25–46; PDF 22 páginas. Mendoza p.37 (PDF13); refundación p.38 (PDF14); San Juan p.39 (PDF15). (E05, E06) | Recuperación de título partido, autora completa y fechas; los pasajes coinciden con fundaciones citadas. No transforma jurisdicción textual en geometría. | CC BY-NC-SA 4.0 declarada en ficha; compatibilidad de reproducción/derivados y concurso pendiente de responsable. |
| M03 **B** / `6C:S10` / `HIS-041` / `bib:HIS-041` | HTML Estudios del ISHIR 12(33), 2022; introducción/apartado de Real Ordenanza, párrafo que enumera ocho intendencias. (E07) | Identidad/autor/fecha y párrafo verificables. Para alcance normativo falta cotejo de Ordenanza 1782 y disposiciones 1783/1784. | CC BY-NC-ND 4.0 explícita. Contrato v2 mantiene restricción para respaldo factual de obra ND; decidir fuente normativa y uso, sin ocultar ND. |
| M04 **A** / `6C:S11` / `HIS-083` / `bib:HIS-083` | Volumen 1, 1a edición AGN 2011; créditos PDF5; pp.28 y 61 impresas (PDF29 y 62), también pp.27–32 para 6D:agn-colonia. (E08) | Título del CSV es descripción temática; identificar obra real. Misma URL y bytes que 6D:agn-colonia, pero conservar sus localizadores diferentes. | Permiso de reproducción parcial con mención de fuente. No licencia CC ni autorización de todos los documentos/ilustraciones. |
| M05 **B** / `6C:S14` / `HIS-047` / `bib:HIS-047` | Página Colegio San José, cuerpo inicial Salta, Fundación Necesaria; fecha de publicación no comprobada. Acta oficial candidata en E19, sin signatura/lectura. (E09, E19) | Apoya conmemoración 16-IV-1582; no resuelve por sí sola divergencia con Maeder ni emplazamiento. Hace falta original/copia auténtica y valoración editorial. | Licencia de la página no comprobada. Portal de Escribanía declara derechos reservados; imágenes no autorizadas por esta auditoría. |
| M06 **A** / `6C:S17` / `HIS-089` / `bib:HIS-089` | Carrizo, edición digital BVMC 2003 basada en Tucumán 1934; cap.III, título II, secciones I–III, pp.romanas LXXVI–LXXXII. (E10, E11) | El rótulo del CSV no es título de obra. Fragmento y ficha enlazan mismo identificador ffea72c4; comisión y fundación deben citarse separadamente. | Licencia de edición digital no determinada; antigüedad del original no acredita permiso de la copia. |
| M07 **C** / `6C:S19` / `INT-001` / `bib:INT-001` | FASE5F Historia argentina ampliada; research/relato-historico-ampliado/FASE5F.md; 2026-10-14; Historia y mapa / Fuentes y rigor. (evidencia local) | Archivo existente y delimitación recuperable. Es informe interno, no fuente pública histórica para Mayo. Decidir citas públicas por afirmación o retención. | Sin licencia pública comprobada; no convertir ruta interna en URL de fuente histórica. |
| M08 **C** / `6C:S20` / `INT-002` / `bib:INT-002` | FASE5H Consolidación editorial histórica; research/contenido-editorial-v2/FASE5H.md; 2026-10-14; resumen, fuentes/licencias y pendientes (etiqueta heredada, cotejar encabezados reales). (evidencia local) | Archivo existe; informe de método y preparación editorial. No atribuirle evidencia primaria de Mayo. | Interno; derechos de fuentes subyacentes no se heredan. |
| M09 **C** / `6C:S21` / `INT-003` / `bib:INT-003` | FASE6B Preparación de integración; research/integracion-historica-concurso/FASE6B.md; 2026-10-15; Resultado ejecutivo, riesgos y cartografía. (evidencia local) | Informe existente, no original sobre virreinato/Mayo. Elegir fuentes públicas o retener los acontecimientos. | Interno; ningún permiso trasladable a hechos, imágenes o mapas. |
| M10 **C** / `6C:S22` / `INT-004` / `bib:INT-004` | FASE5G Formación territorial; research/cartografia-historica-3/FASE5G.md; 2026-10-14; §1, §5 y §8. (evidencia local) | Informe cartográfico existente; documenta límites y rechazos, no fundación del virreinato. Reconstrucción CSV no soluciona uso histórico. | Interno; no autoriza geometrías OHM ni convierte capas descartadas en publicables. |
| M11 **B** / `6D:morales-afro` / `sin código` / `unresolved:6D:morales-afro` | HTML firmado 2016-05-27; pasajes mayo 1812/Fretes/Bernardo, final sobre demandas judiciales y Ejército de los Andes. (E01) | Ficha recuperable A en I01. Correspondencia suficiente para ind-02-2 e ind-09-1 como ensayo mediador; ind-09-2 afirma nacidos en África y condiciones de servicio no demostradas íntegramente por este ensayo. Requiere cotejar otra fuente/expedientes. | Pie general CC BY 2.5 AR: anotar declaración y alcance textual; no incluir ilustración ni expediente bajo esa licencia. |
| M12 **A** / `6D:mujeres-independencia` / `sin código` / `unresolved:6D:mujeres-independencia` | HTML 2021-07-09; apartados María Remedios del Valle y Juana Azurduy, sin páginas. (E03) | Restaura manifestación institucional exactamente recuperada de 5F. Es apertura de investigación; no acredita nuevos servicios, grados, cifras ni reconocimientos sin originales. | Licencia individual no determinada; conservar pending. Sin permiso inferido de imágenes. |
| M13 **A** / `6D:ternavasio-mujeres` / `sin código` / `unresolved:6D:ternavasio-mujeres` | HTML firmado, 2019-07-09; párrafos iniciales sobre experiencias femeninas y desarrollo dinástico de 1816. (E02) | Respalda la atribución a la autora y diversidad de experiencias. No equivale a lectura de sus libros ni documentos dinásticos citados. | Declaración general CC BY 2.5 AR; alcance sobre texto, sin extenderlo a foto/video y sin autorización editorial. |
| M14 **C** / `6S:S47` / `INT-007` / `bib:INT-007` | Ruteo interno 5H; requiere manifestaciones separadas: pacto 1859, convenio/ley 1860, Constitución original 1853, Constitución BA 1854 y reforma 1860. (E16, E17, E18, E20) | E17 permite artículos del pacto, no sustituye cinco actos por uno ni acredita cuatro acontecimientos completos. Constitución BA y reforma auténtica siguen sin cotejo. | Derechos de cada copia/transcripción pendientes. La norma y el PDF editorial no son idéntico objeto jurídico. |

## 5. Evidencias externas y URLs exactas

Consulta: 18-10-2026. **Texto cotejado** significa lectura focalizada de los pasajes indicados, no de toda la obra. Los accesos GET, tiempos UTC, redirecciones, tamaños y SHA-256 están en `EVIDENCIAS.json`. La herramienta web pudo servir texto indexado donde GET dio 403; eso se informa como tal. No se guardan originales, imágenes, HTML completos ni renderizados en Git.

- **E01 — [Morales](https://incihusa.conicet.gov.ar/la-revolucion-de-los-esclavos-mendocinos/)**: Firma Gabriel Morales; fecha 2016-05-27; pasajes sobre Fretes/Bernardo y demandas judiciales. Es ensayo de divulgación, no expediente judicial. Pie general CC BY 2.5 AR; imagen con crédito propio, no autorizada aquí.
- **E02 — [Ternavasio](https://www.conicet.gov.ar/las-princesas-de-la-independencia-2/)**: Firma Marcela Ternavasio; fecha 2019-07-09; párrafos iniciales y desarrollo dinástico. Pie general CC BY 2.5 AR; no se extiende a fotografías o video.
- **E03 — [Mujeres](https://www.argentina.gob.ar/noticias/las-mujeres-en-la-independencia)**: Fecha 2021-07-09; apartados Juana Azurduy y María Remedios del Valle. Sin firma personal comprobada. Ministerio de Cultura es atribución histórica del paquete 5F, no autoría personal verificada en la página actual.
- **E04 — [Maeder](https://repositorio.unne.edu.ar/server/api/core/bitstreams/3c6f5426-7f15-4d17-966f-858a7105c71c/content)**: PDF de 333 páginas: portada y créditos, Manual de Historia Argentina Colonial, Ernesto J. A. Maeder, 2018, Cuadernos Docentes 10. pp. impresas 72–73 = PDF 73–74. No es Historia de la provincia de Santiago del Estero. Aviso de reproducción restrictivo en PDF 3.
- **E05 — [Michieli ficha](https://www2.hum.unrc.edu.ar/ojs/index.php/tefros/article/view/288)**: TEFROS 12(2), 2014, 25–46; publicación 2014-12-28. Ficha: Teresa Michieli; PDF: Catalina Teresa Michieli. Licencia declarada CC BY-NC-SA 4.0; se observan enlaces ajenos al tema en el pie del HTML, por lo que se contrastó la identidad con el PDF.
- **E06 — [Michieli PDF](https://www2.hum.unrc.edu.ar/ojs/index.php/tefros/article/download/288/269)**: PDF de 22 páginas. Portada y pp. impresas 37–39 (PDF 13–15): Mendoza 2-III-1561, refundación 28-III-1562, San Juan 13-VI-1562. No acredita por sí mismo geometrías actuales.
- **E07 — [Lupiañez](https://portal.amelica.org/ameli/journal/422/4223444015/html/)**: Gabriela Paula Lupiañez, Estudios del ISHIR 12(33), publicación 2022-08-30; introducción y apartado La Real Ordenanza de Intendentes: ocho intendencias y gobernaciones militares. Licencia explícita CC BY-NC-ND 4.0.
- **E08 — [AGN](https://www.argentina.gob.ar/sites/default/files/librocolonia_1.pdf)**: Créditos PDF 5: Archivo General de la Nación, Fondos Documentales del Departamento Documentos Escritos. Período Colonial; coordinación Juan Pablo Zabala; 1a ed., Buenos Aires, 2011; ISBN 978-987-9206-16-4; volumen 1. PDF 406 páginas. Autoriza reproducción parcial con mención de fuente; no es una licencia CC ni permiso general sobre fondos e imágenes.
- **E09 — [Salta colegio](https://sanjosesalta.edu.ar/?p=1075)**: Página Aniversario de la Fundación de Salta, Colegio San José. Pasaje inicial del cuerpo refiere 16-IV-1582 y Hernando de Lerma. No se comprobó fecha de publicación ni licencia individual; no confundir 1582 con fecha bibliográfica.
- **E10 — [Carrizo fragmento](https://www.cervantesvirtual.com/s3/BVMC_OBRAS/ffe/a72/c48/2b1/11d/fac/c70/021/85c/e60/64/mimes/ffea72c4-82b1-11df-acc7-002185ce6064_144.html)**: Texto servido por herramienta web; GET directo 403. Capítulo III, Jujuy y los Valles del Sud y del Naciente; título II, secciones I–III: Nieva, comisión de 25-I-1593 y fundación. Conservar numeración romana LXXVI–LXXXII; no inventar paginación arábiga.
- **E11 — [Carrizo ficha](https://www.cervantesvirtual.com/obra/cancionero-popular-de-jujuy--0/)**: Ficha del mismo recurso: Juan Alfonso Carrizo, Cancionero Popular de Jujuy; edición digital Alicante, BVMC, 2003, basada en Tucumán, Miguel Violento, 1934. Comprobada por web; GET directo 403. No se determinó licencia de esta edición digital.
- **E12 — [Igareta 2010](https://www.unse.edu.ar/trabajoysociedad/15%20IGARETA%20Urbanismo%20Colonial.pdf)**: Ana Igareta, Urbanismo colonial temprano en la República Argentina: Aportes desde la arqueología, Trabajo y Sociedad 15, XIV, 2010, pp.7–17; p.13 = PDF 7, investigación iniciada en 2008 y excavaciones Parque Aguirre. Es obra diferente del capítulo de 2012; no se adopta como alias equivalente.
- **E13 — [Igareta y Castiglione catálogo UNLP](https://www.bfa.fcnym.unlp.edu.ar/catalogo/index.php?lvl=more_results&mode=keyword&tags=ok&user_query=Santiago+del+Estero)**: GET directo leído: volumen Ciudades y territorio en América del Sur: del siglo XV al XVII, Jorge F. Buján editor científico, Nobuko, Buenos Aires, 2012, ISBN 978-987-584-432-2. Índice incluye capítulo de Ana Igareta. No se leyó ese capítulo.
- **E14 — [Castiglione registro](https://www.bfa.fcnym.unlp.edu.ar/id/38624)**: GET directo leído: Historia de Santiago del Estero: Muy noble ciudad - Madre de ciudades (Siglos XVI, XVII y XVIII), Antonio Virgilio Castiglione, 1a, edición del autor, Santiago del Estero, 2012, 565 p., ISBN 978-987-33-1908-2. Existencia bibliográfica, no lectura de pasajes de Barco III.
- **E15 — [Doucet registro](https://dialnet.unirioja.es/servlet/libro?codigo=341814)**: Actas VII Congreso del Instituto Internacional de Historia del Derecho Indiano, edición 1984; lista contribución de Gastón Gabriel Doucet, Alguaciles mayores y oficiales reales en el cabildo de la ciudad de El Barco, Santiago del Estero (1550-1590): apuntes para un estudio, pp.271–298. Texto completo no disponible. No demuestra que sea el documento preciso abreviado en R2.
- **E16 — [Flores entrada GCBA](https://biblioteca-digital.bue.edu.ar/frontend/politica-actualidad-y-documentos-historicos/7730/5650/download)**: GET directo redirige a E17; web no pudo abrir la entrada. No es ausencia del documento.
- **E17 — [Flores PDF GCBA](https://biblioteca-digital.bue.edu.ar/descargar/3d29c9-pacto-de-san-jose-de-flores-1859.pdf)**: PDF de 9 páginas descargado vía E16: pacto arts.1–6 PDF 2, 7–12 PDF 3, 13–16 y colofón PDF 4; convenio complementario PDF 5–8; ley aprobatoria PDF 8–9. Colofón 1859 dice diez; texto 1860 remite a once. Fuente declarada: Sánchez de Bustamante (1940), pp.220/224 y 250/254; no se consultó esa edición. Pie de salida incluye 18-10-2026: huella de esta descarga, no hash de una edición inmutable.
- **E18 — [Flores educ.ar](https://backend.educ.ar/refactor_resource/get-attachment/22700)**: PDF de 4 páginas. Carátula 19-XI-1859; colofón PDF 4 dice diez días de noviembre. No resolver discrepancias por inferencia de firma/ratificación. Licencia de transcripción no determinada.
- **E19 — [Acta Salta portal custodio](https://escribaniadegobierno.salta.gob.ar/acta-fundacional-de-la-provincia-de-salta/)**: Página de Escribanía de Gobierno con dos imágenes; se comprobó la página, no se transcribieron ni autenticaron las imágenes. Candidata para pedir signatura y copia del acta; no constituye lectura del original en esta auditoría.
- **E20 — [INCaP](https://www.argentina.gob.ar/sites/default/files/constitucionalismo_en_argentina.pdf)**: PDF institucional edición 2022, índice apartados 2.2.4–2.2.6 sobre 1853, incorporación y reforma. Contexto institucional; no sustituye los textos normativos auténticos ni se usa para decidir fechas de Flores.


## 6. Propuestas concretas, sin aplicar

`PROPUESTAS-METADATOS.json` contiene los valores exactos para los seis aliases distintos de categoría A. Las ocho filas A incluyen dos duplicaciones de seguimiento identidad/manifestación. Es un anexo documental, **no un catálogo sustituto ni un parche ejecutado**. Los valores `null` significan no comprobado. No se propone `license.status=verified`, aprobar una unidad ni cambiar huellas de aprobación.

### 6.1 Restauración 6D desde 5F (I01–I03; M12–M13)

Destino futuro de edición: `research/ampliacion-concurso/6D-conflictos-territorio/fuentes.csv`, tres claves actualmente ausentes; mantener sus aliases `6D:*`. No editar directamente la copia generada `frontend/public/data/narrative/eventos.json`. El CSV efectivo tiene ocho columnas (`id,title,url,locator,reading_status,reading_method,rights,source_phase`): restaurar ahí los campos compatibles con los valores del anexo y `source_phase=5F`. Si se quiere transportar autor/fecha como campos propios, eso requiere una implementación posterior del esquema/generador; **no mezclar esos datos dentro de un título inventado**.

- **morales-afro:** título, firma y fecha de E01; conservar localizador de Fretes/Bernardo y demandas judiciales. Recuperación de identidad A; manifestación/uso M11 continúa B. No retirar el pendiente de ind-09-2. La licencia del pie se registra como declaración general con alcance, sin añadir imágenes.
- **mujeres-independencia:** página E03, fecha comprobada; `author=null`, editor/plataforma `Argentina.gob.ar`. Conservar por separado la atribución histórica a Ministerio de Cultura recuperada de 5F, pendiente de comprobación institucional. Usar apartados por nombre, sin páginas ficticias. Conservar pendiente de documentos de servicios/grados.
- **ternavasio-mujeres:** E02, firma y fecha explícitas; mantener distinción entre ensayo de divulgación y libros/documentos citados por la autora. Localizador inicial suficiente para la atribución editorial de ind-08-1; no extender a experiencias no descritas.

`FICHAS-5F-RECUPERADAS.json` conserva los registros originales sin reescribir sus declaraciones de lectura/licencia; la consulta nueva está en E01–E03. Restaurar ficha no autoriza marcar como leídos los expedientes subyacentes. No se propone un número HIS nuevo: debe reservarse en una futura actualización del registro sin colisiones y sin renumerar códigos existentes; conservar aliases históricos.

### 6.2 Fichas 6C A (M02, M04, M06)

Destino futuro de edición: `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`. Para las tres filas, delimitar cada campo con el formato CSV válido; usar la propuesta 6L como testigo, **aplicando las rectificaciones de título/autor/edición documentadas aquí**.

- **S06 / HIS-116:** sustituir el título incompleto por el título íntegro E05/E06, autora `Catalina Teresa Michieli`, año `2014`, publicación TEFROS 12(2), pp.25–46, fecha de la ficha `2014-12-28`. Mantener URL de ficha con su parámetro histórico como acceso de procedencia; añadir PDF como manifestación, sin sobrescribirlo. Localizadores por hecho: Mendoza p.37 y San Juan p.39. El rótulo anterior «texto completo no abierto» es histórico: registrar cotejo focalizado nuevo, no lectura íntegra. Licencia declarada NC-SA, sin habilitar reproducción.
- **S11 / HIS-083:** título real `Fondos Documentales del Departamento Documentos Escritos. Período Colonial`; autor institucional AGN; coordinador Juan Pablo Zabala; 1a ed., volumen 1, 2011, ISBN de E08. Conservar alias `6D:agn-colonia` bajo la misma identidad y manifestaciones/usos por separado. No denominarla Instituciones de gobierno y sociedad... como si fuese su título publicado. Registrar permiso parcial exacto, sin traducirlo a CC.
- **S17 / HIS-089:** obra `Cancionero Popular de Jujuy`, Juan Alfonso Carrizo; manifestación digital BVMC 2003 basada en edición Tucumán, Miguel Violento, 1934. El rótulo histórico del CSV no es el título de la obra. Mantener URL exacta del fragmento y añadir la ficha E11; fecha de obra 1934 y de edición digital 2003 en campos distintos. Derechos de la copia pendientes. El anexo conserva localizador romano y apartados; no se aprueba su interpretación histórica.

### 6.3 Correcciones parciales y decisiones C/D

Estas propuestas **no convierten los casos B en A**:

- **S04 / HIS-044:** rectificar descriptivamente hacia Maeder 2018 y marcar el rótulo anterior como erróneo, con E04. Retener la discrepancia Salta 1580/1582 y Santiago 1554/1553. Cotejar por separado los catorce acontecimientos que la usan; p.73 no acredita automáticamente todos. No consolidar con el libro Castiglione por mencionar Santiago.
- **S10 / HIS-041:** título completo, firma Gabriela Paula Lupiañez, fecha 2022-08-30 y publicación E07 recuperables. Preservar ND y el conflicto de uso del contrato v2. Para autoridad normativa, cotejar el texto auténtico y sus disposiciones sucesivas; la historiografía no reemplaza el acto.
- **S14 / HIS-047:** recuperar literal título/institución/URL y unir el localizador partido. Mantener fecha bibliográfica y licencia sin determinar; no usar `1582` como fecha de publicación. E19 localiza una página custodial con imágenes, no una copia autenticada ya leída.
- **S19–S22 / INT-001…004:** las diez delimitaciones propuestas 6L son recuperables, incluidos estos cuatro registros; sus archivos internos existen y tienen fechas en encabezado. Registrar naturaleza interna y método, sin URL pública inventada. La decisión pendiente es sustituir sus usos históricos por originales específicos, reformular o retener las unidades; no borrar la investigación ni aceptar esos informes como evidencia pública.
- **S47 / INT-007:** conservar como ruteo interno hasta descomponer los usos. Para `event:5D:pacto-flores-1859`, E17 permite proponer art.1 (PDF2) para incorporación y arts.2–6 (PDF2) para procedimiento; no para afirmar cumplimiento efectivo. Para T31 hace falta Constitución BA 1854 auténtica; para T34 reforma 1860 y su acto específico; para h28 Constitución 1853 y documentación institucional. No enlazar las cuatro unidades a un mismo artículo. La corrección de cada frase y elección de edición requiere decisión editorial.
- **I05–I07:** mantener candidatos en investigación con registro/URL y edición; no trasladar al alias actual ni asignar código de obra hasta verificar R2/pasaje. Libro, capítulo, artículo y acta son objetos distintos. Para Doucet, 271–298 es rango del catálogo; una mención 271–297 previa no se corrige sin original. Para Castiglione, solicitar páginas de Barco III; para Igareta, obtener capítulo 2012 o decidir explícitamente citar artículo 2010 para alcance limitado.
- **I08:** descomponer hipótesis Levillier/Fortuny solo después de identificar obras y pasajes; decidir si mantener atribución conjunta, individualizarla o retenerla. No hay coautoría demostrada.
- **I04:** recuperar R2 íntegro y originales de Gargaro, Palacio, Christensen y Castiglione; sin eso no hay propuesta de posiciones ni de metadatos. Mantener D.

## 7. Dependencias editoriales por caso

Lista exhaustiva de usos del resolver en el checkpoint. Las escenas de contexto no son citas propias ni aprobaciones heredadas. Los lugares tienen además escenas de inserción; se señalan aparte. El anexo `CASOS-Y-DEPENDENCIAS.json` conserva localizadores, problemas del inventario y dependencias por unidad.

| Casos | Unidades con cita directa | Escenas de contexto / inserción |
| --- | --- | --- |
| I01 `6D:morales-afro` | `paragraph:ind-02:ind-02-2`; `paragraph:ind-09:ind-09-1`; `paragraph:ind-09:ind-09-2` | Sin escena contextual declarada |
| I02 `6D:mujeres-independencia` | `paragraph:ind-08:ind-08-2` | Sin escena contextual declarada |
| I03 `6D:ternavasio-mujeres` | `paragraph:ind-08:ind-08-1` | Sin escena contextual declarada |
| I04 `lugares:autores-margen-dulce` | `place:lugar-barco-iii` | Sin escena contextual declarada; inserción: `scene:qc-barco-iii` |
| I05 `lugares:castiglione` | `place:lugar-barco-iii` | Sin escena contextual declarada; inserción: `scene:qc-barco-iii` |
| I06 `lugares:doucet` | `place:lugar-santiago-1553` | Sin escena contextual declarada; inserción: `scene:qc-santiago` |
| I07 `lugares:igareta` | `place:lugar-santiago-1553` | Sin escena contextual declarada; inserción: `scene:qc-santiago` |
| I08 `lugares:levillier-fortuny` | `place:lugar-barco-ii` | Sin escena contextual declarada; inserción: `scene:qc-barco-ii` |
| M01 `6C:S04` | `event:6C:buenos-aires-1536`; `event:6C:buenos-aires-1580`; `event:6C:cordoba-1573`; `event:6C:el-barco-1550`; `event:6C:jujuy-1593`; `event:6C:mendoza-1561`; `event:6C:salta-1582`; `event:6C:san-juan-1562`; `event:6C:sancti-spiritu-1527`; `event:6C:santa-fe-1573`; `event:6C:santiago-del-estero-1553`; `event:6C:tucuman-ibatín-1565`; `event:6R:gobernacion-tucuman-1563`; `event:6R:la-rioja-1591` | `scene:qc-concesiones`; `scene:qc-cordoba`; `scene:qc-ibatin`; `scene:qc-red-norte`; `scene:qc-santiago`; `scene:qc-tucuman`; `scene:s02`; `scene:s03`; `scene:s04` |
| M02 `6C:S06` | `event:6C:mendoza-1561`; `event:6C:san-juan-1562` | `scene:s04` |
| M03 `6C:S10` | `event:6C:intendencias-1782-1784` | Sin escena contextual declarada |
| M04 `6C:S11` | `event:6C:intendencias-1782-1784` | Sin escena contextual declarada |
| M05 `6C:S14` | `event:6C:salta-1582` | `scene:qc-red-norte` |
| M06 `6C:S17` | `event:6C:jujuy-1593` | `scene:qc-red-norte` |
| M07 `6C:S19` | `event:6D:h04-mayo` | `scene:s06` |
| M08 `6C:S20` | `event:6D:h04-mayo` | `scene:s06` |
| M09 `6C:S21` | `event:6C:virreinato-1776`; `event:6D:h04-mayo` | `scene:s05`; `scene:s06` |
| M10 `6C:S22` | `event:6C:virreinato-1776` | `scene:s05` |
| M11 `6D:morales-afro` | `paragraph:ind-02:ind-02-2`; `paragraph:ind-09:ind-09-1`; `paragraph:ind-09:ind-09-2` | Sin escena contextual declarada |
| M12 `6D:mujeres-independencia` | `paragraph:ind-08:ind-08-2` | Sin escena contextual declarada |
| M13 `6D:ternavasio-mujeres` | `paragraph:ind-08:ind-08-1` | Sin escena contextual declarada |
| M14 `6S:S47` | `event:5D:pacto-flores-1859`; `event:6D:h28-dos-organizaciones`; `event:6S:T31`; `event:6S:T34` | `scene:qc-estados`; `scene:qc-reforma-1860`; `scene:s11`; `scene:s12` |

### 7.1 Efectos sobre afirmaciones, atribución, derechos y visualizaciones

| Grupo de casos | Verificar afirmación | Atribuir obra | Determinar licencia | Aprobar recurso / publicar visualización |
| --- | --- | --- | --- | --- |
| I01/M11 | Parcial: Fretes/Bernardo y demandas localizados; alcance de ind-09-2 incompleto | Identidad del ensayo resuelta | Declaración textual del pie localizada; componentes ajenos aparte | Párrafos siguen sin aprobación, sin derivar estadísticas ni geometrías |
| I02/M12, I03/M13 | Contexto localizado; biografías/expedientes no certificados | Página/ensayo identificados; en I02 firma institucional personal sin comprobar | M12 pendiente; M13 declaración general acotada | Ninguna aprobación heredada ni publicación automática |
| M01, M03, M05 | Conflictos de fecha, alcance normativo o original pendiente | Se proponen rectificaciones, con límites | Derechos específicos restrictivos o no comprobados | Acontecimientos afectados retenidos para revisión; no nuevos polígonos |
| M02, M04, M06 | Pasajes localizados para los usos descritos; no auditoría integral de cada acontecimiento | Metadatos concretos corregibles | NC-SA, permiso parcial o copia pendiente, según cada recurso | Requiere revisión humana por unidad y por uso; puntos independientes |
| M07–M10, M14 | Informe/ruteo no acredita hechos públicos | Debe distinguirse metodología de fuente histórica | No heredar permisos de originales | Impide cerrar esas unidades con las citas actuales |
| I04–I08 | Hipótesis, margen y asientos sin originales exactos | No completar apellidos como si fueran obras | Falta permiso/edición del recurso usado | Lugares siguen bloqueados; ninguna coordenada validada |

**Estadísticas:** ninguno de estos 19 aliases tiene un uso directo `component:censos` en el resolver. No se halló relación documental que permita modificar valores censales o tabulados. La dependencia censal obligatoria y sus problemas propios permanecen fuera de estos 22 casos; arreglarlos no cierra por sí solo la publicación.

**Geometrías y puntos:** ninguna cita investigada valida un polígono político/indígena ni el solar exacto de un asiento. I04–I08 afectan encuadres/hipótesis de los lugares y sus escenas, no sustituyen las fuentes de coordenadas 6I. Los artículos pueden hablar de jurisdicción o dar una referencia urbana sin acreditar una capa. No se alteran `point:*`, `component:base-geografica`, `component:limites-actuales`, `resource:colton-1855` ni `resource:aguadita`; no se demostró uso directo de estos aliases en esas unidades.

El inventario deja constancia de que `place:lugar-barco-ii` depende de `scene:qc-barco-ii`; no inventar la relación inversa. Las escenas contextuales no heredan automáticamente los defectos bibliográficos de cada acontecimiento opcional. Sin embargo, **todas las escenas conservan las condiciones globales 6I**, incluida `REV-csv6c`, y los controles generales 6P/7P-B. Los campos `deps`, `problems` y `acks` exactos de cada unidad directa están en el anexo. Ninguna de las 29 unidades se aprueba aquí.

## 8. Conflictos entre fuentes y equivalencias descartadas

1. **Rótulo S04 frente a archivo:** título heredado sobre Santiago frente a manual de Maeder; la huella y los créditos documentan lo que hoy entrega la URL. No se puede reconstruir qué documento quiso citar originalmente el autor del CSV si fuese otro: conservar ese límite.
2. **Cronologías coloniales:** Maeder pp.72–73 refiere Santiago 1554 y Salta 1580; el contenido usa 1553 y 1582. El colegio usa 1582. Hay que cotejar originales y evaluar las discrepancias, sin votar entre fuentes ni silenciar la alternativa. Carmignani p.27 y día 25-VII aparecen señalados por 7F-A/7P-A; se conservan como conflicto heredado, **no se volvió a leer Carmignani en esta sesión**.
3. **S11 frente a AGN:** descripción temática y título publicado no coinciden. La equivalencia con 6D:agn-colonia se basa en mismo archivo, no en parecido de nombres; el permiso parcial no es licencia abierta universal.
4. **S17:** descripción histórica del CSV frente a obra de Carrizo con introducción histórica. La edición de 1934 y la digital de 2003 no son recursos intercambiables sin indicación.
5. **Flores:** E17 colofón de 1859 dice 10-XI, texto de 1860 refiere 11-XI; E18 carátula 19-XI y colofón 10-XI. Registrar actos/fechas/ediciones por separado; la explicación firma/ratificación no está probada. El pie de E17 fechado en la descarga impide tratar su hash como edición histórica inmutable.
6. **Igareta:** artículo de 2010 y capítulo de 2012 son distintos. La bibliografía reciente encontrada en búsquedas también podría matizar el estado del conocimiento arqueológico: no se usa para declarar encontrado o inexistente el solar ni para certificar coordenadas. La ausencia de acta fundacional no demuestra ausencia total de investigación material.
7. **Autoría/editor:** un repositorio no sustituye al autor; Teresa/Catalina Teresa se distingue por ficha/PDF; Ministerio de Cultura es dato heredado, no firma personal comprobada. Ninguna similitud justifica fusionar I04 con I05 o a Levillier con Fortuny.
8. **Derechos y contrato:** la declaración general CC de un portal no se traslada al PDF restrictivo de Maeder ni a imágenes de terceros. E07 declara ND; el contrato v2 tiene una restricción específica para respaldo factual ND, mientras 7P-B distingue cita de reproducción. Eso requiere determinar qué uso y contrato rigen la unidad; el agente no elimina ND ni emite dictamen jurídico.

## 9. Decisiones humanas y originales todavía necesarios

| Prioridad | Responsable/decisión necesaria | Evidencia que falta | Casos |
| --- | --- | --- | --- |
| P0 documental | Responsable editorial: recuperar fichas 5F y corregir catálogos en una tarea posterior | Implementación revisada de las propuestas; cotejo de ind-09-2 con fuente adicional | I01–I03, M11–M13 |
| P0 editorial | Seleccionar fuentes públicas o retener acontecimientos citados mediante informes internos | Correspondencia afirmación–original–pasaje; no basta reconocer pendiente global | M07–M10 |
| P0 editorial/histórica | Separar actos 1853/1854/1859/1860 y conservar discrepancias | Constituciones auténticas, reforma y criterio de fecha/edición | M14 |
| P1 histórica | Resolver alcance y formulación de cronologías coloniales | Acta/copia auténtica y cotejo entre manual, investigación y documentos | M01, M05 |
| P1 derechos/editorial | Elegir fuente y uso compatibles para ND/NC-SA, sin reproducción automática | Revisión por componente y exigencias de cesión del concurso | M02, M03, M06 y uso previsto de todos los demás |
| P1 documental | Recuperar R2 íntegro y obras de cada autor | Título, edición, página, archivo y vínculo con hipótesis | I04–I08 |
| Posterior, independiente | Autor de la obra: seleccionar y aprobar unidades con hashes vigentes | Revisión histórica, editorial, geográfica y de derechos exigida por 6P | Todas las seleccionadas; ninguna aprobada aquí |

No se pidió confirmación durante esta auditoría porque investigar, clasificar y proponer estaba autorizado. Las decisiones de esta tabla quedan preparadas para revisión posterior, sin ejecutarlas. La corrección documental futura puede cambiar hashes; no deben reutilizarse aprobaciones de otras versiones.

## 10. No verificables y fallos de acceso

**D: I04.** No se identificaron originales suficientes para asignar posiciones individuales sobre márgenes del Dulce. Esto no impugna que existan esas obras; expresa que el corpus y los accesos de esta sesión no permiten reconstruirlas.

**Pendientes dentro de B/C:** el original de Doucet y su extracto capitular de 1590; páginas concretas de Castiglione; capítulo Igareta 2012 y su vínculo con R2; obras de Levillier/Fortuny; informe R2 íntegro; acto auténtico que respalde cada uso de S47; copia/signatura del acta fundacional de Salta. Se conservan pendientes aunque haya fichas y otras obras disponibles.

El PDF antiguo Naturalis `https://naturalis.fcnym.unlp.edu.ar/repositorio/_documentos/sipcyt/bfa003808.pdf` devolvió **404**; el capítulo no se declara leído. BVMC devolvió **403 en GET directo**, pero la herramienta web sirvió ficha y fragmento: no se diagnostica pérdida de obra por ese 403. La herramienta web falló con BFA y entrada GCBA, mientras GET permitió leer catálogos y descargar Flores. Los resultados de ambas vías no se ocultan ni se equiparan. E17 se obtuvo por redirección verificada de E16. No se interpreta disponibilidad como licencia o respaldo histórico.

## 11. Recomendaciones para terminar 7F-B

1. Revisar las seis propuestas de ficha A y las diez delimitaciones 6L; implementar en los insumos originales mediante una tarea separada. Conservar aliases y códigos ya asignados; reservar nuevos códigos solo cuando se acepte identidad precisa. Regenerar después las copias y verificar trazabilidad, sin alterar estados de aprobación.
2. Tratar M01/M03/M05/M11 como paquetes de cotejo parcial, y M07–M10/M14 como decisiones sobre fuentes/uso editorial. No prometer que los 14 defectos desaparecerán por reparar el CSV.
3. Obtener R2 y originales Barco/Santiago; citar por obra y pasaje. Mantener I04 D y las agrupaciones sin código mientras no se resuelvan. Conservar posibles duplicados sin fusionarlos.
4. Para cada unidad que se quiera publicar, completar revisión semántica y jurídica independiente de esta auditoría, incluidos los bloqueos censales y globales 6I. No trasladar permiso de una variante a otra ni de una obra a un mapa/punto.
5. Entregar este diagnóstico al trabajo de estabilización como documentación de alcance; sus pruebas técnicas no certifican estas fuentes. Integración, push, publicación y aprobaciones requieren sus tareas específicas; no se ejecutaron en B2.

## 12. Entrega y comprobaciones

Archivos de esta entrega: este informe y seis anexos JSON: `CASOS-Y-DEPENDENCIAS.json`, `EVIDENCIAS.json`, `FICHAS-5F-RECUPERADAS.json`, `DELIMITACION-6C.json`, `CORPUS-Y-CONTROL.json`, `PROPUESTAS-METADATOS.json`.

Se comprobaron cantidades (8/14), unicidad de casos (22) y aliases (19), clasificación y cruces de dependencias; validez JSON; existencia de los archivos citados del corpus y coincidencia de sus SHA-256. Los anexos contienen metadatos, textos propios diagnósticos y testigos bibliográficos ya versionados, sin originales completos de terceros, imágenes, puntos sensibles nuevos, secretos ni datos personales ajenos a autoría bibliográfica. Los originales temporales no se agregan.

El alcance del commit local debe ser exclusivamente `research/fase-7fb-auditoria/`; se verifican nombres staged y `git diff --check` antes de confirmarlo. El ledger conserva SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`, 0 aprobaciones y declaración vacía. No hay cambios de código, catálogos, tests ni aprobaciones respecto de la base. No se hace push, merge ni despliegue. La auditoría termina con esta entrega.

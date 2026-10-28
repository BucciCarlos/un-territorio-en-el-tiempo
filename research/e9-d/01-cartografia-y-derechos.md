# E9-D — Cartografía censal: dictamen documental para decisión del autor

26 de octubre de 2026. Atlas completo. Investigación focal sobre el expediente E7-P1/P2/P2B y 7P-D/E/F; no aprobación ni modificación de licencias.

## Identidad que ahora sí pudo comprobarse

El conjunto es la **Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2022**, de **Gonzalo Martín Rodríguez, CEUR-CONICET**, handle **11336/149867**, versión **2026 v2**. La ficha también identifica la colaboración de Pablo Ernesto De Grande. La cita sugerida de 2022 y el resumen conservan el título anterior, terminado en 2010; esa diferencia de metadatos no identifica por sí sola otra obra.

La consulta directa actual del repositorio institucional devolvió estos datos:

| Comprobación | Resultado |
|---|---|
| [Ficha persistente](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867) | La interfaz actual entrega una aplicación DSpace; su HTML inicial no contiene la ficha completa |
| [API pública del ítem](https://ri.conicet.gov.ar/server/api/core/items/a6c8ebd2-dca1-46d7-b153-19fbabd3dc4f) | Handle correcto; versión 2026 v2; acceso abierto; **CC BY 2.5 Argentina en `dc.rights.uri` del propio ítem** |
| [Archivo enlazado por su bundle ORIGINAL](https://ri.conicet.gov.ar/server/api/core/bitstreams/1f67c7fe-37d4-45d2-bb5b-6b781d1720d5/content) | `Base_deptos_1869-2022.zip`, 155.302.403 bytes |
| SHA-256 calculado sobre la descarga actual | `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594` |
| Contraste con `data/original/MANIFEST.json` | **Coincidencia exacta**, incluidos los 62 miembros seleccionados del ZIP: 60 componentes de diez SHP y dos notas |
| MD5 calculado / publicado por DSpace | Ambos `26d83a812aee42a1c54071260efd5a68` |

La identidad no depende de una semejanza de nombres o tamaños: se volvió a descargar y se verificaron los bytes y los miembros, sin extraerlos sobre el proyecto. Véase [evidencia reproducible](evidencia/conicet-identidad-licencia-20261026.json). La descarga de consulta queda fuera de Git, en el expediente privado local E9-D.

**Actualización de D22 de E7-P2B:** queda resuelta la incertidumbre sobre la correspondencia entre el ZIP histórico y el actualmente publicado con esa licencia. La representación web rastreada que mostraba una ficha antigua y un RAR no servía para negar ni confirmar esa correspondencia; la API y la descarga actual la resuelven. Esto no es una nueva aprobación editorial ni demuestra la genealogía de todos los bordes.

## Qué permite la licencia y cuál es su límite

El [texto jurídico CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/legalcode), en especial sus apartados 3–5, permite reproducción, distribución y obras derivadas bajo sus condiciones. No es una licencia NC o ND. La declaración proviene del registro específico de este conjunto, no de términos genéricos aplicados a una obra externa.

Redistribuir los originales seleccionados y distribuir GeoJSON adaptados son usos contemplados por esa licencia cuando están dentro de los derechos concedidos. La conversión, simplificación o agrupación **no elimina** los derechos de la obra de origen. Los derivados deben conservar atribución, referencia a la obra y licencia, identificar los cambios y evitar sugerir aval del productor. No puede imponerse sobre el material licenciado una condición incompatible con el permiso recibido. El atlas puede distinguir las licencias de sus textos propios de la de la cartografía.

La licencia no garantiza que el licenciante controle todos los derechos imaginables de terceros. Las notas originales identifican, entre otros antecedentes, cartografía INDEC/IGN, materiales IPUMS, cartografía histórica y servicios de referencia. Eso requiere distinguir **consulta**, copia de geometría e incorporación de otro material protegido. La mera mención de una herramienta o servicio no prueba copia ilegítima; tampoco acredita un permiso de ese tercero. No se obtuvo una genealogía por borde ni un permiso adicional del productor. No se encontró una restricción concreta que permita afirmar que estos diez archivos infringen derechos.

El proyecto utilizó las bases principales de los diez censos, incluidas las variantes 1947/1960 de 2026v2. No utilizó directamente los SHP alternativos IPUMS, las otras bases auxiliares ni INDEC 2022 contenidos en el ZIP. **Esto no prueba ausencia de antecedentes de esas fuentes dentro de la elaboración del productor.** No se propone redistribuir el ZIP mixto completo como asset del atlas.

## Recomendación para conservar la funcionalidad pública

Recomiendo al autor considerar suficiente la declaración específica del productor, ahora vinculada al archivo exacto, **para los materiales que aquella cubre**, documentar ese fundamento y conservar los diez cortes y los derivados identificados. No corresponde inventar que falta una licencia del productor cuando ya existe. Si el autor requiere una confirmación adicional sobre insumos previos, realizar la consulta focal de abajo y registrar su respuesta. Una restricción concreta de terceros que aparezca exige su tratamiento específico; la decisión del autor no la puede dispensar.

Después de esa decisión, una fase autorizada podrá actualizar los estados pendientes de derechos de los derivados —referencia provincial 2010, cinco portadores de atribución y sus usos en estados— contra la evidencia y la resolución adoptada. **E9-D no cambió esos estados ni dio por aprobados esos componentes.** Su liberación tampoco resolvería los veinte derechos de textos propios o las revisiones humanas.

Atribución propuesta para revisión, conservando la cita de origen y la versión realmente usada:

> Cartografía de base: Gonzalo Martín Rodríguez (CEUR-CONICET), conjunto departamental censal, versión 2026 v2, registro 11336/149867, CC BY 2.5 Argentina. Adaptación web 3B del atlas: simplificación, reparaciones y agrupaciones documentadas. Reconstrucciones estadísticas retrospectivas; no acreditan límites políticos de época, control efectivo ni continuidad entre censos. Sin aval institucional del productor al atlas.

La integración deberá enlazar el registro y la licencia. No es un texto ya aprobado ni se insertó en la interfaz.

Las aproximaciones documentadas pueden conservarse cuando su presentación explique su objeto y límites. **D23 sigue siendo una decisión específica:** D.E.21 de 1960/1970 pierde aproximadamente 91,23 % de cobertura y Martín García de 1869/1895/1960 aproximadamente 49,08 %, según 4B, no una medición nueva. Un aviso general no vuelve fiel un triángulo deformado a escala de detalle. Revisar la representación efectiva con el autor, conservar la distinción de códigos/adscripción y el registro nominal de Montecarlo 1947 sin inventarle geometría. Si hace falta detalle por escala o un tratamiento visual, encargarlo como tarea posterior; aquí no se alteró ningún polígono.

Las alternativas legítimas, si apareciera un impedimento real, son obtener el permiso aplicable o elaborar un reemplazo con fuentes y derechos acreditados **y equivalencia histórica validada**. Natural Earth actual, IGN actual u otro año censal no sustituyen por sí solos la reconstrucción de un censo histórico. Una reconstrucción nueva sería trabajo separado, no una solución ya disponible en este expediente.

## Consulta preparada, no enviada

**Destinatario a elegir por el autor:** productor / CEUR-CONICET / repositorio, mediante sus canales institucionales.

**Asunto:** Alcance de reutilización de la base departamental censal 2026 v2 en un atlas público.

**Texto propuesto:**

Estamos preparando un atlas histórico público con diez cortes censales de 1869–2010. Usamos los SHP principales de la versión 2026 v2 del conjunto 11336/149867; el ZIP descargado tiene SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`, coincidente con el archivo actualmente publicado.

El registro declara CC BY 2.5 Argentina. Queremos confirmar si esa declaración comprende la distribución pública de los diez archivos seleccionados y de sus derivados web simplificados y agrupados, con atribución, identificación de cambios y advertencias de aproximación. No redistribuiremos el ZIP completo ni las variantes auxiliares.

Las notas mencionan antecedentes de otras instituciones y servicios. ¿Existe alguna excepción de derechos o condición adicional que afecte específicamente esas geometrías o su distribución adaptada? Si la hay, agradeceremos identificar archivo/material y condición aplicable. También agradeceremos la atribución y referencia de versión que prefieran para estos usos.

El autor decide si enviar esta consulta y cómo resolver D22. No se contactó a ninguna persona ni se atribuyó al productor una respuesta inexistente.

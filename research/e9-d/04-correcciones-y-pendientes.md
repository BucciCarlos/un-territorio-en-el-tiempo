# E9-D — Correcciones efectivas y límites de la evidencia

26 de octubre de 2026. Cambios de metadatos; relatos, fechas, coordenadas, retenciones y registro de aprobaciones intactos.

## Correcciones aplicadas

| Recurso | Corrección | Evidencia y límite |
|---|---|---|
| `6C:S04` | Delimitación CSV; identidad real **Ernesto J. A. Maeder, Manual de Historia Argentina Colonial, Cuadernos Docentes 10, IIGHI-CONICET/UNNE, 2018** | [PDF institucional](https://repositorio.unne.edu.ar/server/api/core/bitstreams/3c6f5426-7f15-4d17-966f-858a7105c71c/content), portada, página legal, índice y pp. 72–73 leídos. El título heredado era otra obra. Se registra reproducción reservada y se mantienen como discrepancias Santiago 1554 y Salta 1580 en ese manual frente a otras fechas del atlas. No se certifica retrospectivamente la lectura anterior ni se adoptan esas fechas. |
| `6C:S06` | Delimitación; título completo, Teresa Michieli, TEFROS 12(2), 25–46, fecha 28-XII-2014 y aviso específico CC BY-NC-SA 4.0 | [Ficha de la revista](https://www2.hum.unrc.edu.ar/ojs/index.php/tefros/article/view/288). Se leyeron ficha, resumen y aviso, no el artículo completo; siguen pendientes los pasajes sobre fechas diarias/traslados que necesiten ese cotejo. |
| `6C:S10` | Delimitación; Gabriela Paula Lupiañez, título completo, Estudios del ISHIR 12(33), 30-VIII-2022, CC BY-NC-ND 4.0 | [Artículo en el portal editorial](https://portal.amelica.org/ameli/journal/422/4223444015/html/), cabecera, sección inicial y aviso. Citar hechos y dar una ficha no otorga permiso para distribuir una adaptación del artículo. No se copiaron texto, figuras ni archivo. |
| `6C:S14` | Delimitación y cautela de fuente conmemorativa escolar | [Colegio San José](https://sanjosesalta.edu.ar/?p=1075), página cotejada. No es acta ni autoridad concluyente sobre todas las fundaciones. Su lenguaje colonial valorativo no se adoptó como perspectiva del atlas. |
| `6D:morales-afro` | Ficha ausente completada: **Gabriel Morales, 27-V-2016, INCIHUSA-CONICET** | [Artículo institucional](https://incihusa.conicet.gov.ar/la-revolucion-de-los-esclavos-mendocinos/) leído: Mendoza 1812, conexiones con Chile/Haití y demandas judiciales de mujeres esclavizadas. Completa las referencias de `ind-02-2`, `ind-09-1`, `ind-09-2`. No se incorpora ilustración, video ni una supuesta nueva lectura del expediente judicial original. |
| Base física | La nota de procedencia remite a los [términos públicos de Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), en lugar de una ruta interna de investigación | Se conserva su declaración de dominio público, detalle de terceros y todos los campos de licencia excepto esa referencia explicativa. No se cambian condiciones, estado, geometrías, rótulos, procesos ni recursos de origen. El antecedente literal permanece en el registro de esta corrección. |

La delimitación de los cuatro CSV públicos utiliza la reconstrucción existente de 6L, cotejada con las fuentes y sin aceptar sus propuestas como aprobaciones. Se preservaron sin cambios las filas válidas, incluidas las correcciones previas S11/S17. El [registro de cambios](evidencia/correcciones-fuentes.json) conserva los tokens heredados y los campos nuevos.

`npm run events` solo cambió `fuentes` y `sourceCatalogsMalformed` de `eventos.json`: mismos 144 acontecimientos, siete hijos, doce lecturas, 26 párrafos, tres símbolos textuales, tres hitos culturales, textos, fechas y relaciones. El catálogo ya reservaba el ID Morales como ausente: siguen siendo 170 IDs de fuente, ahora con esa ficha resuelta.

En las 298 unidades originales desaparecen avisos automáticos de **15 acontecimientos, tres párrafos y la base física**. Las unidades con problemas pasan de **33 a 14**. Esto no acredita toda la historia narrada ni las licencias de reproducción de cada obra citada. En particular, los usos de S04 siguen requiriendo revisión de afirmaciones: “sin ficha desalineada” no significa “fecha histórica validada”.

## Los 21 acontecimientos examinados

[acontecimientos-21-seguimiento.csv](acontecimientos-21-seguimiento.csv) conserva los veintiún IDs y sus problemas antes/después. Quedan seis con bloqueo bibliográfico automático:

| Acontecimientos | Problema restante | Corrección necesaria para conservarlos |
|---|---|---|
| `6C:virreinato-1776` | S21/S22 desalineados y referencias internas de investigación | Recuperar los instrumentos y fuentes públicas que respaldan creación, aplicación y alcance; separar norma, jurisdicción nominal y control. No atribuir una URL pública a FASE6B/FASE5G. |
| `6D:h04-mayo` | S19/S20/S21, informes internos | Citar las fuentes externas realmente utilizadas para cada afirmación. El relato de Mayo no se valida mediante una referencia a la fase anterior del proyecto. |
| `5D:pacto-flores-1859`, `6D:h28-dos-organizaciones`, `6S:T31`, `6S:T34` | `6S:S47` no tiene ficha pública utilizable | S47 es una remisión compuesta al expediente interno 5H. Desagregar por obra/instrumento y uso: Constitución de Buenos Aires de 1854, Pacto de San José de Flores de 1859, reforma de 1860 y demás normas efectivamente pertinentes. Identificar edición, URL pública y localizador de cada una. No convertir una lista de normas en una fuente única ficticia. |

S19–S22 permanecen desalineadas y visibles como problemas. No se aplicó la unión mecánica que podría hacer pasar informes internos como bibliografía pública completa. Se preserva así la evidencia del bloqueo hasta recuperar su trazabilidad externa.

## Cuatro localizaciones: revisión sin coordenadas inventadas

| ID | Hallazgo | Trabajo documental que falta |
|---|---|---|
| `lugar-barco-i` | La auditoría R2 interna no es una fuente pública verificable | Recuperar las fuentes originales de cada hipótesis de ubicación y su certeza; no asignar al primer asentamiento el centro de una localidad moderna. |
| `lugar-barco-ii` | R2 más referencia vaga Levillier/Fortuny | Identificar obra, edición y pasaje que sustentan el vínculo con San Carlos y las alternativas. El nombre de dos autores no cierra una ficha. |
| `lugar-barco-iii` | R2 y grupos de autores sin obra/pasaje enlazados | Recuperar por separado las posiciones sobre las márgenes del Dulce y la referencia atribuida a Castiglione, con localizadores; mantener la controversia mientras falte evidencia. |
| `lugar-santiago-1553` | R2, Doucet e Igareta sin documento público/edición precisa | Localizar los estudios y documentos efectivamente usados para traza, traslados y arqueología; no confundir continuidad urbana, fundación y emplazamiento. |

Se conservaron regiones, referencias modernas, hipótesis y grados de certeza. No se añadieron enlaces solo por coincidir el apellido ni se escogió una margen para quitar un aviso. No se alteraron archivos de lugares o cámara. Las cuatro pueden conservar sus hipótesis aproximadas si están debidamente respaldadas y explicadas; suprimirlas no es la recomendación.

## Componente censal y referencias territoriales

Permanecen **22 detecciones automáticas y 31 campos literales `pending`**: veinte de derechos propios y once de revisión. Las tablas del autor distinguen ese trabajo de D22 (licencia y procedencia del productor) y D23 (representación). No se cambió ningún estado para reducir el contador.

Para atribuciones de 1869, 1895, 1947, 1960 y 1991 deben conservarse las referencias normativas de cada celda/entidad y su intervalo; el hecho de que un portador derive de una cartografía autorizada no prueba su interpretación territorial. Verificar sanción, promulgación, vigencia/aplicación y alcance donde cada norma los documente. Las leyes de provincialización no son mapas medidos y una agrupación de códigos de referencia actual no acredita adscripción histórica de Martín García. Las distinciones existentes entre certeza de existencia, condición y límites siguen vigentes.

Los derechos pendientes de límites de referencia, jurisdicciones y portadores de estados comparten la pregunta documental de D22; la nueva prueba del ZIP ayuda a resolverla, pero no autoriza al agente a escoger la política del autor ni a cambiar las licencias. La matriz de estatus y la base física no tienen avisos automáticos pendientes en este corte, pero siguen sin aprobación humana.

El detalle literal de las catorce unidades con problemas está en [problemas-restantes.json](evidencia/problemas-restantes.json). No se modificó el informe generado `frontend/PUBLICACION-IMPEDIMENTOS.md`, propiedad de la superficie de publicación concurrente; para el estado de este corte usar las evidencias E9-D y recalcular ese informe tras la entrega de Claude.

# Fase 2C — Licencias verificadas y alcance de los permisos

Fecha: 14/10/2026. «Licencia verificada» significa que se leyó una declaración atribuible al productor y se conserva evidencia. No significa que se haya auditado la titularidad de cada línea cartográfica ni que una descarga pública equivalga a permiso.

## 1. CONICET: declaración del dataset y examen de sus archivos

La [ficha completa del dataset](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full) declara `dc.rights.uri = https://creativecommons.org/licenses/by/2.5/ar/`, además de acceso abierto. Se verificó en HTTP 200, no solamente en el pie del repositorio. [Evidencia local](evidencia/conicet-ficha.html).

El [texto legal CC BY 2.5 Argentina](https://creativecommons.org/licenses/by/2.5/ar/legalcode) autoriza reproducción, distribución y obras derivadas con atribución, sin condiciones NC ni ND. Evidencia: [copia del texto](evidencia/cc-by-2.5-ar.html). No se lo renombra como CC BY 4.0, CC0 ni dominio público.

Se inventariaron las 114 entradas del ZIP, los metadatos XML y las notas DOCX. **No se encontró una licencia distinta o una prohibición de adaptación por archivo principal**. Los SHP no incluyen una concesión autónoma: el fundamento para los diez archivos de la reconstrucción es la declaración del **dataset al que pertenecen**. No se deduce la licencia del formato, de `copyrightText` ni de `openAccess`.

| Componente | Qué está verificado | Decisión |
|---|---|---|
| Diez SHP principales, 1869 a 2010 | Pertenencia al dataset y declaración CC BY 2.5 AR; no se detectó excepción específica | Utilizables bajo esa declaración, manteniendo atribución, avisos y limitaciones |
| 1960, secciones de Capital Federal | Mismo paquete y declaración; es alternativa espacial al corte principal | No se incluye para evitar superposición/doble conteo; no es un bloqueo de licencia confirmado |
| 1970/1980 `_IPUMS` | Las notas los vinculan a geografías de IPUMS; no se auditó el permiso aplicable al insumo | Excluidos por prudencia. **No se afirma** que exista una prohibición particular demostrada ni que contengan microdatos personales |
| 2022 `_INDEC` | Las notas v2 lo identifican como capa oficial ajena a la reconstrucción | Excluida; el [metadato oficial de Departamentos](https://geonode.indec.gob.ar/layers/geonode%3Adepartamentos/metadata_detail) muestra `License: Not Specified`. No se transfiere una licencia del sitio/artículo a este archivo |
| Notas v1/v2 | Documentos distribuidos con el dataset, fundamentales para interpretar la obra | Conservación como documentación de investigación; no incorporar datos de contacto al paquete del frontend |

**Reserva de procedencia:** el autor identifica INDEC/IGN, cartografía de IPUMS, Google Earth/World Street Map, Rumsey y otros mapas disponibles online como insumos. También explica que no mantiene un registro detallado de la contribución de cada fuente. No se acreditaron todos sus derechos de adaptación y redistribución. La licencia publicada habilita el uso de los derechos que puede otorgar el licenciante; no sana por sí sola derechos de terceros. Para un atlas censal puede tomarse esa declaración como permiso del productor, conservando esta reserva. Una política que exija trazabilidad jurídica completa por segmento **todavía no está satisfecha**.

No hay evidencia en las notas de que el dataset copie los vectores ANIDA, y esta preparación no leyó ni calcó esas geometrías. La referencia del autor al «Atlas de cartografía histórica del IGN» no equivale a prueba de uso de ANIDA ni a prueba de permiso sobre todos los insumos.

## 2. Atribución exigible y cambios

La [guía del repositorio](https://datosdeinvestigacion.conicet.gov.ar/ayuda/como-reutilizar-y-citar-los-datos-de-investigacion/) y las notas piden citar autor y dataset. Se conserva el título de la cita original aunque el título del catálogo haya sido ampliado:

> Rodríguez, G. M. (2022; versión 2026 v2). Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010. CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 Argentina.

Añadir el enlace a la licencia e indicar los cambios: conversión a GeoJSON UTF-8, IDs por corte/fila, orientación de anillos y tres reparaciones técnicas; sin simplificación ni recorte en el paquete `catalogo-2c.json`. Mantener los avisos existentes, dar crédito razonablemente visible junto a créditos equivalentes y reconocer que es una adaptación. No sugerir aprobación del autor ni oficialidad. No aplicar DRM ni condiciones adicionales que impidan los derechos sobre la obra original. No atribuir al autor validaciones o conclusiones que son del proyecto.

[Texto transportable de atribución](datos/frontend/ATRIBUCION-2c.txt). Cada capa hereda los derechos y avisos del catálogo; un archivo suelto debe viajar con ese catálogo o con una ficha propia equivalente.

## 3. Otras condiciones verificadas

| Fuente y evidencia primaria | Régimen | Modificar / redistribuir | Alcance y condición |
|---|---|---|---|
| [Cliopatria LICENSE del commit congelado](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/5f433377139a6eeaeacbdc894b70f8805b72c8b5/LICENSE.md), [Zenodo](https://zenodo.org/records/13363121) | CC BY 4.0 | Sí, incluidos usos comerciales | Citar Bennett et al. y Seshat/versión, enlazar licencia e indicar selección/cambios. No confundir el ZIP actual con v0.0.1 de Zenodo. Licencia abierta no valida nombres/fronteras argentinas |
| [Natural Earth, términos](https://www.naturalearthdata.com/about/terms-of-use/) | Dominio público declarado para sus datos vectoriales/raster | Sí | Crédito recomendado por el proyecto, sin condición de atribución obligatoria declarada. No cubre otros basemaps ni tiles ajenos |
| [IGN Argentina `tyc1`](https://www.ign.gob.ar/descargas/tyc1.html) | Términos propios, **no CC BY** | Sí, con condiciones | Atribuir IGN, preservar metadatos y fecha; compartir libre y gratuitamente; uso comercial permitido en productos derivados; no desnaturalizar ni sugerir patrocinio. Aplicación a descargas del producto Capas SIG, no licencia sustitutiva de ANIDA |
| [CNIG Buenos Aires 1867](https://www.ign.es/web/catalogo-cartoteca/resources/html/001508.html) y [licencia enlazada](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) | CC BY 4.0, declarada por IGN España para producto/digitalización | Sí | La ficha concreta remite a la licencia. Citar producto, fecha y `ign.es`; para adaptación usar «Obra derivada de», y trasladar reconocimiento a metadatos. Conservar también autoría histórica |
| [LoC, Page 1856](https://www.loc.gov/item/2018588033/) | Declaración de libre uso/reutilización de colección cartográfica salvo aviso particular | Permiso declarado; sin licencia CC asignada | Se leyó ficha indexada sin excepción visible; crédito «Library of Congress, Geography and Map Division». Falta comprobar binario. No afirmar una garantía global fuera de esa declaración |
| [LoC, Parish 1839](https://www.loc.gov/item/62057360/) | Declaración de dominio público de colección/libro | Sí según ficha | Crédito «Library of Congress»; lámina 0073 descargada desde espejo institucional IA y verificada visualmente: Buenos Aires 1767/1825. No trasladar declaración a otros escaneos de Parish |
| [OpenHistoricalMap copyright](https://www.openhistoricalmap.org/copyright) | CC0 por defecto, **excepciones por elemento** | Sí si el elemento concreto es compatible | Revisar `license=*`, origen y contribuyentes de relaciones, vías y nodos; algunos elementos son CC BY/CC BY-SA. No se validó un extracto argentino |
| [CShapes, ETH](https://icr.ethz.ch/data/cshapes/) | CC BY-NC-SA 4.0 | Derivación permitida con NC/SA | **Descartado como alternativa abierta sin restricción comercial**. NC no equivale a ND; podría servir en otro proyecto no comercial bajo SA |

Las evidencias con HTTP, hashes y fallos están en `evidencia/descargas.json` y `evidencia/2c-descargas-alternativas.json`. Hay copias redundantes producidas por trabajo concurrente; el inventario identifica los archivos utilizados por esta evaluación.

## 4. Materiales que no habilitan el paquete

**ANIDA permanece fuera:** la Fase 2A documentó CC BY-NC-ND 4.0 y ausencia de permiso específico para publicar geometrías transformadas. No publicar capas simplificadas, recortadas, convertidas o redigitalizadas desde ANIDA para eludir esa restricción. ND 4.0 distingue adaptar para uso privado de compartir material adaptado; el bloqueo de esta tarea es precisamente la publicación del derivado. No aplicar `tyc1` ni la licencia española del CNIG a ANIDA argentino.

No se verificó una nueva autorización abierta para el Atlas de Cartografía Histórica del IGN, escaneos Rumsey/Commons con derechos contradictorios, Biedma 1909 o mapas históricos provinciales. Antigüedad del original y derechos de la digitalización deben documentarse por separado.

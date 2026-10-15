#!/usr/bin/env python3
"""Crea los cinco informes solo si no existen; preserva escrituras concurrentes."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
v=json.loads((ROOT/'validacion/conicet-2c.json').read_text())
c=json.loads((ROOT/'datos/frontend/catalogo-2c.json').read_text())
rows=[]
for l in v['layers']:
 ids=l['identifier_checks'].get('LINK_',l['identifier_checks'].get('cde',{}))
 issues=[]
 if ids.get('missing_rows'):issues.append(f"{len(ids['missing_rows'])} códigos vacíos")
 if ids.get('duplicates'):issues.append('códigos repetidos: '+', '.join(ids['duplicates']))
 if l['invalid']:issues.append(f"{len(l['invalid'])} anillo inválido")
 n=l['name'];use='principal CC BY declarado'
 if 'IPUMS' in n or 'INDEC' in n:use='tercero: excluido del paquete'
 if 'secc CF' in n:use='alternativa de CABA: excluida para evitar doble conteo'
 rows.append(f"| `{n}` | {l['count']} | {len(l['invalid'])} | {len(l['overlaps'])} | {'; '.join(issues) or 'sin anomalías de ID detectadas'} | {use} |")
TABLE='\n'.join(rows)
DOCS={
'inventario.md':f'''# Fase 2C — Inventario de cartografía abierta

Verificación: 14 de octubre de 2026. Alcance de escritura: este directorio. Se consultaron los antecedentes de Fases 1, 2A y 2B, pero se contrastaron el original de CONICET y alternativas directamente. Sin contacto institucional, despliegue, commit ni push.

## Resultado utilizable

Existe una base vectorial para **diez cortes censales entre 1869 y 2010**, licenciada por el repositorio CONICET bajo CC BY 2.5 Argentina. Permite construir un atlas de **reconstrucciones censales aproximadas**. No acredita fronteras políticas exactas, territorios indígenas ni control efectivo. La declaración de licencia es verificable; la cadena completa de derechos de todos los insumos utilizados por el autor no está documentada por segmento.

## CONICET: identidad, versión y disponibilidad real

- Ficha original: [handle 11336/149867](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full). Copia HTTP 200: [conicet-ficha.html](evidencia/conicet-ficha.html). La versión recuperada en vivo dice **2026 v2** y el título ahora termina en **2022**. La cita y el resumen conservan referencias a 2010; no deben usarse para deducir el contenido del ZIP.
- Autor: **Gonzalo Martín Rodríguez**, CEUR-CONICET; la ficha también lista afiliación a Universidad del Salvador. **Pablo Ernesto De Grande** figura como persona relacionada, no se lo convierte automáticamente en coautor. Publicación original: 2022; recolección declarada: 2021/2026. Las notas v2 dicen mayo de 2026; la cabecera HTTP del archivo indica última modificación el 30/04/2026. Se conservan ambas fechas sin inventar una versión intermedia.
- [Descarga oficial](https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y): HTTP 200, **155.302.403 bytes**. Copia reproducible: [ZIP original](datos/originales/Base_deptos_1869-2022.zip). SHA-256: `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`.
- ZIP: **114 entradas**, 206.199.998 bytes descomprimidos; comprobación CRC completa sin errores. Contiene **14 shapefiles y dos documentos de notas**. El ZIP descargado **no contiene** los cinco shapefiles de provincias/territorios ni el Excel que las notas v1 describen. Tampoco hay shapefiles de radios 1991/2001/2010: el resumen del catálogo y las notas describen materiales que no están necesariamente en este paquete.
- Formatos efectivos: SHP/SHX/DBF/PRJ y auxiliares de índice/metadatos; DOCX para las notas. Polígonos y multipolígonos 2D. Las 14 capas son equivalentes a **WGS84**. Las primeras 13 se identifican como EPSG:4326; la WKT de INDEC 2022 declara 4326 pero usa eje longitud/latitud y PROJ la reconoce como **OGC:CRS84**. Se verificó equivalencia ignorando orden de ejes; en GeoJSON se escribe longitud, latitud.

## Capas: validación directa del original

Los solapamientos son pares con intersección mayor a `1e-12` grados cuadrados, tras reparar en memoria los anillos inválidos solo para poder medir. Son diagnósticos de topología: **no superficies históricas en km² ni prueba de corrupción temática**.

| Archivo | Entidades | Inválidas | Pares que solapan | Identificadores / anomalías | Tratamiento |
|---|---:|---:|---:|---|---|
{TABLE}

Informe completo: [conicet-2c.json](validacion/conicet-2c.json); tablas UTF-8 de todas las capas: `validacion/2c-atributos-*.csv`. Los **diez cortes principales suman 4.771 entidades**. No se eliminó ninguna del paquete de precisión original.

### Atributos y códigos

`PROV_COD`, `DEPTO` y `LINK_` son cadenas: conservar ceros iniciales. En 1947 se agrega `TERR1947`; 1980 conserva también `LINK`, `FIRST_PROV`, `FIRST_DEPT`. INDEC 2022 trae `fid`, `id`, `cpr`, `jur`, `cde`, `fna`, `gna`, `nam`, `fdc`, `sag`.

- 1869/1895: el código de **Islas Malvinas** está vacío.
- 1947: `54422` se comparte entre **Montecarlo y San Pedro**; `06142`, entre **La Plata y Las Conchas**. No corregirlos por adivinación ni hacer joins solo por ese código.
- UTF-8 funciona estrictamente para las primeras 13 DBF; INDEC 2022 requiere CP1252. No hay archivos CPG ni declaración fiable de codificación en la cabecera DBF. La elección se registra y no se hizo una conversión global a CP1252 que produciría mojibake.
- El autor advierte que un mismo código entre censos **no demuestra la misma entidad**; los códigos de provincia se refieren a provincias actuales. El frontend usa IDs propios por versión, corte y fila.

### Geometrías y extensión

**Piedra Blanca** tiene una autointersección de anillo en 1869, 1895 y 1914; los otros registros pasan la validez individual de GEOS. Las reparaciones del paquete se registran en [reparaciones-frontend-2c.json](validacion/reparaciones-frontend-2c.json). La diferencia de área proyectada es 0 o aproximadamente `5,7e-6 m²`, compatible con precisión numérica; esto no certifica exactitud histórica.

Las capas tempranas abarcan aproximadamente longitudes −73,57…−53,64 y latitudes −55,06…−21,78. Desde 1947 la caja llega hasta latitud −90 y longitud −25 por el sector antártico e islas que decidió incorporar el autor. **Caja idéntica no prueba contorno idéntico**, exhaustividad ni soberanía. No se certificaron huecos contra una máscara independiente: costa, islas, reclamos y universo estadístico difieren entre cortes.

## Alternativas y materiales de referencia

| Recurso | Cobertura y tipo | Derechos comprobados | Disponibilidad / decisión |
|---|---|---|---|
| Cliopatria, commit `5f433377139a6eeaeacbdc894b70f8805b72c8b5` | Mundial 3400 a. C.–2024; subconjunto de cuatro entidades argentinas 1811–2024, 29 registros | CC BY 4.0 en LICENSE del mismo commit; Zenodo v0.0.1 coincide en declaración pero es otro artefacto | ZIP de 46.005.176 bytes descargado; subconjunto GeoJSON en `datos/candidatos/`; **revisión histórica pendiente** |
| Natural Earth `ne_50m_admin_0_countries` | Referencia contemporánea a escala 1:50 millones | Datos vectoriales/raster declarados dominio público por el productor | ZIP disponible en `originales/`; 242 entidades, válidas, 242 códigos ADM0_A3 distintos, EPSG:4326; no representa cortes históricos |
| IGN Argentina, Capas SIG | País/provincias actuales; también capas temáticas de censos recientes | Términos específicos `tyc1`, con adaptación permitida y condiciones propias | Catálogo y términos descargados; **no se validó un nuevo vector IGN** en esta fase; no trasladar sus términos a ANIDA |
| CNIG/IGN España, Buenos Aires 1867, T0001508 | Plano original municipal, 1:8.000; JPG sin georreferenciación | CC BY 4.0 en ficha, catálogo de descarga y licencia enlazada | Ficha HTTP 200; catálogo anuncia JPG 83,77 MB. **Binario no descargado ni geometrías extraídas** |
| Library of Congress, Page, cuenca del Plata [1856?] | Mapa original regional; imagen | Ficha afirma libre uso/reutilización salvo aviso particular y da crédito | Ficha indexada localizada; acceso directo de esta ejecución recibió 403. **Disponibilidad del binario no confirmada** |
| Library of Congress, Parish, 1839 | Libro con mapa plegado, fuente primaria | Colección declara dominio público y libre reutilización | Ficha localizada; 403 directo. No confundir con edición 1852; ninguna geometría extraída |

[Alternativas](alternativas.md) explica los candidatos, descartes y búsquedas sin resultado. [Licencias](licencias-verificadas.md) distingue derechos del dataset, de cada archivo y de los insumos.
''',
'licencias-verificadas.md':'''# Fase 2C — Licencias verificadas y alcance de los permisos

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
| [LoC, Parish 1839](https://www.loc.gov/item/62057360/) | Declaración de dominio público de colección/libro | Sí según ficha | Crédito «Library of Congress»; confirmar imagen/hoja antes de digitalizar. No trasladar declaración a otros escaneos de Parish |
| [OpenHistoricalMap copyright](https://www.openhistoricalmap.org/copyright) | CC0 por defecto, **excepciones por elemento** | Sí si el elemento concreto es compatible | Revisar `license=*`, origen y contribuyentes de relaciones, vías y nodos; algunos elementos son CC BY/CC BY-SA. No se validó un extracto argentino |
| [CShapes, ETH](https://icr.ethz.ch/data/cshapes/) | CC BY-NC-SA 4.0 | Derivación permitida con NC/SA | **Descartado como alternativa abierta sin restricción comercial**. NC no equivale a ND; podría servir en otro proyecto no comercial bajo SA |

Las evidencias con HTTP, hashes y fallos están en `evidencia/descargas.json` y `evidencia/2c-descargas-alternativas.json`. Hay copias redundantes producidas por trabajo concurrente; el inventario identifica los archivos utilizados por esta evaluación.

## 4. Materiales que no habilitan el paquete

**ANIDA permanece fuera:** la Fase 2A documentó CC BY-NC-ND 4.0 y ausencia de permiso específico para publicar geometrías transformadas. No publicar capas simplificadas, recortadas, convertidas o redigitalizadas desde ANIDA para eludir esa restricción. ND 4.0 distingue adaptar para uso privado de compartir material adaptado; el bloqueo de esta tarea es precisamente la publicación del derivado. No aplicar `tyc1` ni la licencia española del CNIG a ANIDA argentino.

No se verificó una nueva autorización abierta para el Atlas de Cartografía Histórica del IGN, escaneos Rumsey/Commons con derechos contradictorios, Biedma 1909 o mapas históricos provinciales. Antigüedad del original y derechos de la digitalización deben documentarse por separado.
''',
'alternativas.md':'''# Fase 2C — Alternativas independientes de ANIDA

Investigación al 14/10/2026. Orden de selección: geometrías reutilizables, cobertura útil y significado histórico. No se copió ni redibujó ANIDA. Una licencia del artículo, repositorio o software no se transfiere automáticamente a todos los datos/cartografías adjuntos.

## 1. Cliopatria: vector abierto, candidato histórico condicionado

[Repositorio oficial Seshat](https://github.com/Seshat-Global-History-Databank/cliopatria); commit congelado `5f433377139a6eeaeacbdc894b70f8805b72c8b5`. [Licencia del mismo commit](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/5f433377139a6eeaeacbdc894b70f8805b72c8b5/LICENSE.md): **CC BY 4.0**. El depósito [Zenodo 13363121](https://zenodo.org/records/13363121) confirma CC BY 4.0 para v0.0.1, pero no se usa para afirmar identidad binaria con el commit actual.

Descarga reproducible y subconjunto propios: `datos/originales/cliopatria-5f433377139a6eeaeacbdc894b70f8805b72c8b5.geojson.zip`, `datos/candidatos/cliopatria-argentina.geojson`, [informe](validacion/cliopatria-2c.json). ZIP: **46.005.176 bytes**; miembro `cliopatria_polities_only_v021.geojson`, 172.854.269 bytes, **13.797 registros** globales. El nombre interno sugiere v021, pero el identificador reproducible usado es el commit, no una versión inferida del nombre.

| Nombre original | Registros | Intervalo declarado, extremos inclusivos |
|---|---:|---|
| Río de la Plata | 8 | 1811–1833 |
| Argentine Confederation | 15 | 1834–1929 |
| State of Buenos Aires | 3 | 1853–1860 |
| Argentine Republic | 3 | 1930–2024 |

Los **29 registros seleccionados** tienen geometrías válidas/no vacías, coordenadas dentro del rango geográfico y secuencias sin huecos internos por nombre. No se certificó exhaustividad regional: la selección explícita de estos cuatro nombres **no extrae colonias ni imperios que intersecten Argentina**. La ausencia de una entidad en esta selección tampoco demuestra ausencia histórica.

Atributos: `Name`, `FromYear`, `ToYear`, `Area`, `Type`, `Wikipedia`, `Wikidata`, `SeshatID`, `Components`, `MemberOf`. CRS declarado por la documentación: EPSG:4326; área del productor calculada en EPSG:6933. No existe un ID estable suficiente por nombre; se añadió el índice del registro y el commit. No se modificaron coordenadas.

### Qué se verificó del rigor

Se leyó el [artículo metodológico de Bennett et al., Scientific Data 12:247 (2025)](https://www.nature.com/articles/s41597-025-04516-9.pdf), especialmente método, límites y referencias argentinas. Copias: `evidencia/2c-cliopatria-articulo-nature.pdf` y su texto.

El método parte de imágenes mundiales dibujadas, georreferenciadas y convertidas a polígonos; conserva resolución espacial/temporal desigual. Describe aproximaciones según tratados, ocupación y patrones de asentamiento: **no declara una medida uniforme de control efectivo**. No codifica incertidumbre de fronteras ni disputas de forma suficiente para darles el sentido de límites exactos.

Para Argentina, las referencias 75/76 incluyen una presentación de Slideplayer sobre la campaña al desierto y un artículo de Silvia Ratto sobre el negocio pacífico de indios (1829–1852). Se verificó esa bibliografía, **no se validó contra ambos textos cada segmento del polígono**. El nombre «Argentine Confederation» se extiende hasta 1929 en los datos; no se adopta como denominación histórica normalizada. No corregirlo solo cambiando la etiqueta: habría que revisar identidad, fechas, fuentes y geometría conjuntamente.

**Uso admisible ahora:** estudio/comparación de una reconstrucción global abierta, con identificación de su productor y revisión pendiente. **No incorporado al catálogo principal del frontend**, no sustituto probado de ANIDA ni del territorio efectivamente controlado. Los años inclusivos de Cliopatria no son intervalos de validez de CONICET.

## 2. Originales digitalizados con condiciones explícitas

### CNIG/IGN España: Buenos Aires 1867

[Ficha concreta T0001508](https://www.ign.es/web/catalogo-cartoteca/resources/html/001508.html). Plano del Departamento Topográfico, dibujado por **Carlos Glade**, grabado por **Julio Vigier**, con mención de Saturnino Salas; escala **1:8.000**. Es un original de época, útil para ciudad/municipio, sin cobertura nacional.

La ficha y el [catálogo de descarga](https://centrodedescargas.cnig.es/CentroDescargas/busquedaIdProductor.do?idProductor=T0001508&Serie=CAANT) remiten a CC BY 4.0. El catálogo especifica **JPG sin georreferenciar, 250 ppp**, y anuncia un archivo de **83,77 MB**. Ambos respondieron HTTP 200. No se descargó ese binario: hay flujo interactivo de descarga. No afirmar que la ficha en PDF sea el mapa ni que esté listo en GeoJSON.

[Licencia oficial](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) conservada en `evidencia/2c-cnig-licencia.pdf`. Permite derivados con reconocimiento del producto, fecha y productor, también en metadatos. La autorización de digitalización concreta evita inferir reutilización solo por la antigüedad del papel. Requiere georreferenciación, control del error y revisión del significado de líneas urbanas/catastrales antes de vectorizar.

### Library of Congress: dos fuentes primarias localizadas

- [Thomas J. Page, cuenca del Plata, fecha catalogada [1856?]](https://www.loc.gov/item/2018588033/): expedición 1853–1856, grabado Julius Bien. La colección cartográfica declara libre uso/reutilización salvo aviso particular; crédito Geography and Map Division. Puede apoyar hidrografía y localización, sin convertir el alcance de la expedición en frontera o control.
- [Woodbine Parish, Buenos Ayres and the provinces of the Rio de La Plata, 1839](https://www.loc.gov/item/62057360/): primera edición, con mapa plegado. La colección declara dominio público y libre reutilización. No es el mapa de la segunda edición 1852 que citan otras fuentes.

En ambos casos se verificó la declaración en ficha indexada mediante búsqueda web, pero las solicitudes directas respondieron **403** y no se confirmó la imagen del mapa. Se conserva el fallo en `evidencia/2c-descargas-alternativas.json`. Estado: **fuente con derechos declarados, adquisición/hoja y vectorización pendientes**. No redistribuir un escaneo de otro proveedor usando esta declaración.

## 3. Fuentes contemporáneas para la estrategia C

**Natural Earth**: [dominio público declarado](https://www.naturalearthdata.com/about/terms-of-use/), comprobado en vivo. ZIP 50m admin-0 disponible; 242 geometrías válidas y 242 identificadores ADM0_A3 únicos, EPSG:4326. [Prueba](validacion/naturalearth-2c.json). Referencia mundial esquemática; no fronteras del pasado ni mapa oficial argentino. El tratamiento de disputas y el modelo de soberanía deben explicarse si se dibujan países. Para una base física es preferible una capa de tierra/costa, cuya adquisición y validación específica sería otro paso.

**IGN Argentina Capas SIG**: [catálogo](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG) y [términos `tyc1`](https://www.ign.gob.ar/descargas/tyc1.html) guardados en vivo. Autorizan modificación con condiciones de atribución, preservación de metadatos, distribución gratuita y uso comercial en derivados. No se encontró una nueva serie de fronteras históricas con permiso específico ni se validó un binario IGN actual en esta ejecución. Serviría de referencia contemporánea tras descarga/check propio. No extrapolar a servicios ANIDA.

## 4. Búsquedas en universidades, provincias y archivos

| Ruta investigada | Hallazgo concreto | Qué falta / decisión |
|---|---|---|
| Repositorios universitarios: UNLP/SEDICI | [Políticas](https://sedici.unlp.edu.ar/pages/politicas): cada obra tiene licencia propia; acceso abierto no asegura derivados. Resultados documentales sobre cartografía y SIG | No se confirmó otro dataset argentino histórico vectorial con archivos y licencia de adaptación. No declarar un PDF académico como dataset |
| Provincia de Santa Fe / IDESF | [Geoportal oficial](https://www.santafe.gov.ar/idesf/geoportal/paginas/la-idesf) ofrece límites, departamentos y distritos actuales | No se confirmó serie histórica y permiso específico por archivo. Acceso WFS o carácter oficial no basta |
| Biblioteca Nacional argentina | [Servicios online](https://www.bn.gov.ar/biblioteca/servicios/online): obras digitalizadas de dominio público y acceso libre | Falta ficha y derechos concretos de mapa/escaneo; no se confirmó geometría estructurada |
| Archivos públicos IGN/AGN y mapas de provincias/territorios | Antecedentes de Fase 2A/2B y resultados sobre proyectos de límites 1869 y mapas históricos | Accesibilidad/antigüedad no acredita licencia de los archivos; se mantienen como referencias pendientes |
| Suplementarios académicos | Cliopatria/Zenodo proporciona vector y artículo con método | Es la alternativa global efectivamente adquirida; revisión argentina pendiente |
| OpenHistoricalMap | [Política](https://www.openhistoricalmap.org/copyright): CC0 por defecto, con CC BY/CC BY-SA por elemento | Falta extracto argentino y revisión de `license`, fechas y fuentes en relaciones, vías y nodos; no prometer cobertura |
| ETH CShapes | [Licencia](https://icr.ethz.ch/data/cshapes/): CC BY-NC-SA 4.0; escala mundial desde 1886 | Modificable, pero con NC/SA; descartado para un paquete sin restricción comercial |
| Rumsey/Commons, Biedma, Gallica/BNE/PARES | Antecedentes con restricciones, derechos contradictorios o falta de mapa concreto | No se resolvieron esos derechos en esta fase; no se descargó ni vectorizó para publicar |

Las búsquedas se orientaron a cortes coloniales, Confederación/Estado de Buenos Aires y territorios nacionales. **No encontrar una serie aquí no demuestra que no exista**. No se contactó a instituciones.

## 5. Reconstrucción propia: fuente y licencia por tramo

Una ley o mapa legítimamente reutilizable puede aportar descripciones de límites; no produce por sí solo un polígono validado. Para 1884/1955 se pueden investigar Ley 1532/Ley 14.408 y actos posteriores de la Fase 2B. Es preciso verificar edición/transcripción, lectura normativa, meridianos de origen, hidrografía licenciada y vigencia por fecha.

No se adopta sin revisión la afirmación anterior «todo texto legal carece de derechos»: una compilación, edición, traducción o digitalización puede tener condiciones propias. Evitar copiar mapas con derechos distintos aunque estén insertos en una norma o PDF. La geometría nueva conservará los permisos de sus insumos y no se rotulará como cartografía auténtica de época. Ver [viabilidad](viabilidad.md).
''',
'viabilidad.md':'''# Fase 2C — Viabilidad de representación

Fecha: 14/10/2026. Hay geometrías reutilizables; el significado y la resolución histórica limitan lo que puede contar el atlas.

## Comparación de estrategias

| Estrategia | Alcance acreditado hoy | Rigor exigible | Permisos | Esfuerzo estimado pendiente |
|---|---|---|---|---|
| **A. Polígonos históricos auténticos/reutilizables** | Ninguna serie nacional de fronteras políticas exactas y contemporáneas de cada corte fue confirmada. Sí hay diez cortes CONICET aproximados y 29 registros Cliopatria | Presentarlos como reconstrucciones de cada productor; la validez geométrica no prueba autenticidad histórica | CC BY 2.5 AR para CONICET; CC BY 4.0 para Cliopatria, con reserva sobre linaje de insumos | CONICET: 2–5 días de integración/optimización y revisión editorial; revisión histórica por entidad no incluida. Cliopatria: revisión experta antes de estimar adopción |
| **B. Reconstrucciones propias** | Posibles estudios de cortes 1884/1955 y zonas locales con originales reutilizables como Buenos Aires 1867; no realizadas aquí | Fuente por línea, vigencia normativa, datum/meridiano histórico, control de georreferenciación, alternativas ante límites vagos, revisión historiográfica | Solo desde insumos con derechos compatibles por archivo; atribuir y conservar obligaciones. Original antiguo ≠ escaneo libre | Piloto local o 1–2 jurisdicciones: 1–3 semanas; serie nacional de varios cortes: meses según documentación y revisión |
| **C. Mapa actual + eventos y capas temporales sin fronteras inventadas** | Referencia Natural Earth validada; IGN actual tras validar un archivo. Eventos de la Fase 2B pueden alimentar otra preparación documentada | Distinguir geografía actual de ubicación del evento; coordenada aproximada y fuente. No sombrear el país actual como territorio histórico | Natural Earth dominio público; IGN términos propios; hechos/textos/imagenes deben conservar su procedencia y permiso individual | 3–7 días para piloto con eventos ya contrastados; digitalizar/coordenar fuentes nuevas añade tiempo |

Las estimaciones son de planificación, no horas medidas ni compromiso de entrega. No incluyen despliegue, frontend completo ni asesoría externa. La Fase 2C preparó datos/evidencia, no construyó la app.

## Qué significan los polígonos disponibles

**CONICET** es una reconstrucción retrospectiva para asociar tabulados censales a espacios aproximados. El autor conserva bordes modernos cuando no documentó una modificación significativa, omite cambios pequeños difíciles de reconstruir y admite polígonos trazados artificialmente para no dejar datos sin cartografía. No debe calificarse como mapa oficial histórico. Tiene nombres utilizables, pero los códigos de provincia siguen provincias actuales.

Ejemplos de límites: «Patagonia resto» en 1869 no es demostración de dominio estatal; las unidades «Fronteras» o «Puerto» son aproximaciones; el polígono de Zona Nacional Puerto La Plata de 1960 carece de documentación precisa de límites según v2. `TERR1947` permite examinar agrupaciones del corte censal; disolverlo no convierte el resultado en un límite jurisdiccional validado para todo 1943–1954.

Las notas incorporan Malvinas para cortes tempranos y sector antártico/islas desde 1947 como decisión del autor. Su presencia no prueba población censada, control efectivo ni una frontera internacional resuelta. Deben distinguirse referencias geográficas, reclamos y administración. No inferir que todo espacio pintado estaba censado ni que lo no pintado estaba deshabitado.

**Cliopatria** aporta polígonos políticos aproximados de escala mundial. El método combina tratados, ocupación y asentamientos; no tiene una variable que certifique control efectivo uniforme. Los nombres e intervalos argentinos requieren contraste. Su geometría válida no lo habilita como verdad historiográfica ni como relleno del vacío anterior a 1869.

## Períodos: disponible frente a bloqueo

| Período / cuestión | Qué puede mostrarse con evidencia de esta fase | Qué permanece pendiente |
|---|---|---|
| Precolonial y territorios indígenas | Referencia física contemporánea y, cuando se prepare con fuentes apropiadas, puntos/redes/rutas con incertidumbre | No se confirmó serie poligonal abierta validada de presencia, influencia o control indígena |
| 1782 y período colonial | Eventos/documentos con fuente; mapas primarios que aún se adquieran | No hay polígonos nacionales de intendencias autenticados y listos. Un imperio mundial no reemplaza intendencias |
| 1820–1825, 1825–1852 | Cliopatria permite investigación aproximada desde 1811; Parish 1839 es fuente primaria pendiente de adquirir | No se confirmó serie de provincias soberanas/fronteras de esos períodos |
| 1852–1861 | Tres registros de State of Buenos Aires para 1853–1860 son candidato abierto | No se validaron polígonos contra fuentes argentinas ni cobertura 1852/1861 con ese nombre |
| 1869, 1895, 1914 | Cortes censales aproximados CC BY | No extenderlos a todos los años vecinos ni convertirlos en control efectivo |
| 1884–1943 y cortes administrativos 1900/1943 | Cortes censales 1895/1914; investigación propia desde actos legales | Falta serie auténtica de gobernaciones, Los Andes y cambios de vigencia. El censo no reemplaza Ley 1532 ni actos posteriores |
| 1943–1954 | Corte 1947 y su `TERR1947` con advertencias | No equivale al intervalo completo: falta distinguir cambios 1944/1951/1953/1955 y fechas de aplicación |
| 1955–1990 | Cortes 1960/1970/1980 | No son fronteras de 1955 ni prueban gobiernos provinciales efectivos desde la sanción de leyes |
| 1991/2001/2010 | Cortes departamentales del productor | Comparabilidad estadística requiere tabla de correspondencia validada, que no vino en este ZIP |
| 2022 | Capa oficial incluida en el original, examinada técnicamente | Excluida de la entrega reutilizable por licencia específica no acreditada; no queda habilitada por estar dentro del ZIP |

Los bloqueos son distintos: **ANIDA tiene un bloqueo de permiso para publicar derivados**; CONICET tiene limitaciones de interpretación/linaje; Cliopatria, revisión histórica pendiente; originales LoC, adquisición pendiente; INDEC 2022, permiso específico pendiente. No atribuir todos los vacíos a falta de licencia.

## Recomendación realizable

Construir un **atlas de cortes censales reconstruidos, 1869–2010**, combinado con estrategia C para contexto temporal. Selector de diez fechas discretas, fichas de unidades con fuente y precisión aproximada, comparación visual sin afirmar continuidad automática. Antes de publicar, revisar casos sensibles/ambiguos y mostrar avisos visibles. No calcular cambios de población/área como si los códigos fueran entidades invariantes.

Para un atlas de **fronteras políticas auténticas o control territorial efectivo desde 1782**, la respuesta sigue siendo **no con lo validado hoy**. B puede ampliar el alcance con trabajo propio legítimo; no se inicia un trazado especulativo ni se presenta a CONICET como sustitución temática de ANIDA.

## Calidad técnica y paquete

El paquete `datos/frontend/catalogo-2c.json` contiene diez GeoJSON gzip, 4.771 registros e IDs únicos por corte/fila. Conserva precisión original y todos los atributos. Repara tres anillos de Piedra Blanca y orienta anillos conforme a GeoJSON; sin simplificación, recorte ni eliminación de entidades. **Las geometrías son individualmente válidas**, pero se conservan pequeños solapamientos originales y no se certifica una partición completa sin huecos.

Tamaño: **111.660.769 bytes comprimidos**, 358.118.466 bytes descomprimidos; cada corte, aproximadamente 7,9–12,3 MB gzip. Es una base de preparación verificable, **no un paquete optimizado para cargar entero en el navegador**. Carga por fecha y optimización posterior con bordes compartidos, medición de diferencias y registro de cambios. No simplificar independientemente los polígonos y declarar que forman una cobertura topológica perfecta.

La interfaz debe gestionar las geometrías que alcanzan el polo: Web Mercator no representa latitud −90. Usar encuadres/insets o proyección apta y explicar cualquier tratamiento; no recortar o eliminar silenciosamente el sector antártico ni convertirlo en control efectivo.
''',
'contrato-preliminar.md':'''# Fase 2C — Contrato preliminar del paquete geográfico

Versión de contrato: **0.1**. Fecha: 14/10/2026. Especifica el paquete de precisión original `datos/frontend/catalogo-2c.json`; otros experimentos/muestras existentes en el directorio no se mezclan automáticamente con él.

## 1. Entrada disponible para el frontend

- **Catálogo:** [catalogo-2c.json](datos/frontend/catalogo-2c.json).
- **Diez capas:** `datos/frontend/conicet-{1869,1895,1914,1947,1960,1970,1980,1991,2001,2010}.geojson.gz`.
- **Créditos y aviso:** [ATRIBUCION-2c.txt](datos/frontend/ATRIBUCION-2c.txt).
- **Procedencia original:** `datos/originales/Base_deptos_1869-2022.zip`, ficha y licencia en `evidencia/`.
- **Pruebas:** [validación fuente](validacion/conicet-2c.json), [reparaciones](validacion/reparaciones-frontend-2c.json), `validacion/paquete-frontend-2c.json`.
- **Candidato separado:** `datos/candidatos/cliopatria-argentina.geojson`. No forma parte de la allowlist del catálogo principal; requiere revisión histórica.

El frontend puede recibir únicamente catálogo/capas/créditos. No servir el ZIP mixto, las notas con datos de contacto, `.venv`, evidencia HTTP ni los materiales IPUMS/INDEC como si todo compartiera una única licencia. La copia original completa permanece como material de investigación, **no un bundle homogéneo redistribuible bajo CC BY**.

Cada capa es GeoJSON RFC 7946 UTF-8, **longitud/latitud WGS84**, Polygon o MultiPolygon, comprimido con gzip. No contiene miembro `crs`. Gzip es formato de transporte: si el servidor declara `Content-Encoding: gzip`, el navegador descomprime; si entrega el `.gz` como binario, se debe descomprimir explícitamente o preparar archivos planos antes de integrar. No hacer doble descompresión.

## 2. Modelo de catálogo

El catálogo lleva `schema_version`, `status`, `source_id`, `source_sha256`, `source_url`, `license_id`, `license_url`, `attribution`, `notice`, `historical_validation`, `topology_status`, `excluded_files` y `layers`.

Cada capa declara `id`, `path`, `format`, `bytes`, `uncompressed_bytes`, hashes comprimido/descomprimido, `snapshot_year`, `temporal_mode`, `category`, `features`, `individual_valid_geometries`, `repairs`, `status`, `license_id` y `notice_id`.

- `status = preliminary_research_package`: integración/revisión, sin validación historiográfica de cada entidad.
- `temporal_mode = snapshot`: solo corte censal; no usar el año como inicio de vigencia política.
- `category = census_reconstruction`: categoría explícita de este paquete.
- Fuente/versionado: archivo oficial 2026 v2, hash completo fijado. Cambio de ZIP requiere nueva evaluación, IDs y catálogo; no reemplazarlo silenciosamente.

## 3. Entidades e identificadores

Ejemplo estructural; los valores y geometría reales están en los archivos:

```json
{
  "type": "Feature",
  "id": "conicet-2026v2-1869-0000",
  "properties": {
    "id": "conicet-2026v2-1869-0000",
    "name": "SECCION 01",
    "snapshot_year": 1869,
    "temporal_mode": "snapshot",
    "territorial_category": "census_reconstruction",
    "source_id": "conicet-11336-149867-2026v2",
    "source_layer": "Departamentos_1869",
    "source_row": 0,
    "source_code": "02001",
    "province_reference_code": "02",
    "source_attributes": {"PROV_COD": "02", "DEPTO": "SECCION 01", "LINK_": "02001"},
    "code_status": "unique_within_snapshot",
    "historical_accuracy": "approximate; not_quantified",
    "is_official": false,
    "geometry_repaired": false,
    "historical_review_status": "pending",
    "notice_id": "census-reconstruction-notice"
  },
  "geometry": {"type": "Polygon", "coordinates": []}
}
```

El ejemplo omite las coordenadas; **no es una feature válida para cargar**. `source_row` es índice cero del shapefile. `id` es único dentro de la copia fijada, **no un ID histórico persistente entre censos/versiones**. `source_code` puede ser nulo o repetido; `code_status` distingue `missing`, `duplicate_within_snapshot` y `unique_within_snapshot`. Conservar el código como cadena. `province_reference_code` es referencia a provincia actual según el autor; no mostrarlo como adscripción política original.

`source_attributes` conserva todos los campos DBF, incluido `TERR1947` o los adicionales de 1980. No colapsar Montecarlo/San Pedro ni La Plata/Las Conchas por compartir código en 1947. No completar códigos vacíos con valores inventados.

## 4. Tiempo, interpretación e incertidumbre

Selector principal: diez cortes, sin interpolación geométrica. Si la narrativa selecciona 1884, la app podrá indicar «corte censal disponible: 1895», pero no titular ese polígono «frontera de 1884». No prolongar un corte hasta el siguiente como si se acreditara estabilidad de límites.

Aviso obligatorio del paquete:

> Divisiones censales aproximadas reconstruidas retrospectivamente sobre cartografía moderna. No son cartografía oficial, fronteras políticas ni prueba de control efectivo. Los códigos de provincia remiten a provincias actuales.

Mostrarlo en leyenda/contexto del mapa y accesible desde cada ficha. Marcar aproximaciones conocidas y reparaciones. `not_quantified` no puede convertirse en precisión métrica o confianza numérica arbitraria. Un polígono geográficamente válido puede ser una aproximación deliberada, un reclamo o una asignación estadística.

Para ampliaciones, las categorías deberán distinguir **jurisdicción normativa, entidad política, control efectivo, reclamo, presencia, influencia, reconstrucción censal y referencia actual**. Cada registro tendrá categoría demostrada por su fuente; «territorio» sin definición no basta. No mezclar categorías entre datasets para calcular ganancias/pérdidas territoriales.

Para eventos futuros: `event_id`, título propio, fecha del acto y fecha de efecto separadas si difieren, precisión temporal, categoría, fuente/cita, nivel de verificación; geometría Point/LineString o nula, con fuente de coordenadas y precisión. Un acto referido a una región no recibe una ubicación puntual inventada. Para intervalos usar convención explícita; si se adopta `[inicio, fin)`, convertir los extremos inclusivos de Cliopatria de manera registrada.

No se incluye un dataset de eventos ni correspondencias temporales de entidades en esta fase. Los eventos de la Fase 2B son antecedentes de lectura, no archivos preparados conforme a este contrato.

## 5. Transformaciones y controles

Preparación aplicada: lectura UTF-8 estricta, conversión de SHP a GeoJSON, IDs por corte/fila, orientación de anillos y `make_valid` únicamente para tres registros de Piedra Blanca. Coordenadas a precisión original; todos los registros/atributos presentes; sin recorte/simplificación. La bitácora identifica motivo, entidad, corte, operación, tipo resultante y diferencia de área.

Condiciones de aceptación verificables:

1. Hash del ZIP fijado y de todas las salidas coincidente.
2. Diez capas, **4.771 entidades**, igual cantidad que los SHP principales; ningún registro descartado.
3. IDs propios únicos y atributos originales preservados exactamente.
4. Geometrías no vacías, Polygon/MultiPolygon y válidas; coincidencia exacta con el original después de las únicas operaciones registradas.
5. Coordenadas finitas y dentro del rango geográfico; equivalencia WGS84 demostrada en PRJ.
6. Exclusión del material IPUMS, INDEC 2022 y la alternativa de secciones CABA del catálogo principal.
7. Créditos/licencia/avisos transportados con cada distribución.

No se certifica cobertura sin huecos/solapamientos ni precisión historiográfica por registro. Los pequeños solapamientos originales se conservan y están medidos en el informe; no hacer análisis de superficies como si fueran una partición perfecta. La optimización futura deberá preservar bordes compartidos, cuantificar cambios y mantener auditoría. El paquete pesa 111,7 MB gzip total; cargar por corte, no descargar todas las fechas para iniciar la vista.

## 6. Reproducción

Todos los scripts resuelven rutas desde su propia ubicación. Entorno aislado dentro del directorio autorizado; dependencias fijadas en `scripts/requirements.txt`.

```bash
python3 -m venv research/cartografia-abierta/.venv
research/cartografia-abierta/.venv/bin/python -m pip install --no-cache-dir -r research/cartografia-abierta/scripts/requirements.txt
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/descargar.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/inspeccionar_conicet_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/preparar_frontend_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/verificar_frontend_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/descargar_alternativas_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/preparar_alternativas_2c.py
```

El script de descarga general conserva originales bajo `originales/`; esta ruta de preparación usa `datos/originales/`. Si solo existe la primera copia, copiar **únicamente el ZIP CONICET verificado** a la segunda ruta dentro de este directorio antes de ejecutar los scripts `_2c`. Ambas copias descargadas aquí tienen el mismo SHA-256. No copiar geometrías ANIDA ni sustituir por un espejo anterior de geoAr. Si cambia la descarga, detener la preparación y revisar versión/permisos.

Scripts y datos adicionales producidos en otra sesión concurrente deben validarse con su propio manifiesto; no son parte de esta ruta por tener un nombre parecido. Los informes no afirman permisos sobre otros proyectos ni efectúan publicación.
'''
}
for name,body in DOCS.items():
 path=ROOT/name
 try:
  with path.open('x',encoding='utf-8') as f:f.write(body)
  print('created',name,len(body))
 except FileExistsError:
  audit=ROOT/(Path(name).stem+'-auditoria-2c.md')
  if not audit.exists(): audit.write_text(body)
  print('preserved concurrent file; audit at',audit.name)

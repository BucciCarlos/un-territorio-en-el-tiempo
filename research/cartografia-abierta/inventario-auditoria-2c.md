# Fase 2C — Inventario de cartografía abierta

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
| `Departamentos_1869` | 291 | 1 | 6 | 1 códigos vacíos; 1 anillo inválido | principal CC BY declarado |
| `Departamentos_1895` | 424 | 1 | 5 | 1 códigos vacíos; 1 anillo inválido | principal CC BY declarado |
| `Departamentos_1914` | 454 | 1 | 5 | 1 anillo inválido | principal CC BY declarado |
| `Departamentos_1947_2026v2` | 483 | 0 | 8 | códigos repetidos: 54422, 06142 | principal CC BY declarado |
| `Departamentos_1960_2026v2` | 508 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_1960_secc CF_2026v2` | 20 | 0 | 0 | sin anomalías de ID detectadas | alternativa de CABA: excluida para evitar doble conteo |
| `Departamentos_1970` | 508 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_1970_IPUMS` | 341 | 0 | 6 | 1 códigos vacíos | tercero: excluido del paquete |
| `Departamentos_1980` | 519 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_1980_IPUMS` | 347 | 0 | 5 | sin anomalías de ID detectadas | tercero: excluido del paquete |
| `Departamentos_1991` | 524 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_2001` | 533 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_2010` | 527 | 0 | 8 | sin anomalías de ID detectadas | principal CC BY declarado |
| `Departamentos_2022_INDEC` | 529 | 0 | 0 | sin anomalías de ID detectadas | tercero: excluido del paquete |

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
| Library of Congress, Parish, 1839 | Libro con mapa plegado, fuente primaria | Colección declara dominio público y libre reutilización | Ficha localizada; 403 directo LoC, pero JP2/JPEG de lámina 0073 recuperados vía espejo institucional IA y hashes contrastados; representa Buenos Aires urbano en 1767/1825, no provincias; sin geometría extraída |

[Alternativas](alternativas.md) explica los candidatos, descartes y búsquedas sin resultado. [Licencias](licencias-verificadas.md) distingue derechos del dataset, de cada archivo y de los insumos.

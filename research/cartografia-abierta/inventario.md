# Fase 2C — Inventario y validación

Consulta y descarga: **14 de octubre de 2026**. Alcance de escritura: este directorio. No se contactó a instituciones ni se publicó, desplegó o realizó operaciones de Git. El proyecto no contiene un repositorio Git en esta ruta; la integridad del resto de los archivos se comprueba mediante hashes.

La comprobación final conserva sin cambios los **92 archivos iniciales**. Se observaron archivos nuevos creados durante la ejecución en `data/`, `frontend/` y otros informes de auditoría en esta carpeta. No son escrituras de los comandos de esta fase y no se modificaron ni eliminaron; el registro de alcance distingue esa actividad concurrente de la conservación de archivos iniciales. No se afirma que todo el workspace haya permanecido inmóvil.

## Resultado

Hay un conjunto descargable con permiso declarado para adaptar y redistribuir: **departamentos censales CEUR-CONICET**, diez cortes de 1869 a 2010 y una variante de Capital Federal de 1960. Permite un atlas de reconstrucciones censales aproximadas. **No permite afirmar que estos polígonos sean fronteras políticas históricas exactas ni zonas de control efectivo.** No se construyó ninguna geometría a partir de ANIDA.

La consulta HTTP directa actualiza el antecedente del encargo: la [ficha oficial](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full) muestra **2026 v2** y un ZIP, no el RAR de 2022 que todavía devolvió inicialmente el índice del buscador. La copia local de otra investigación también registraba esta versión; aquí se descargó y verificó nuevamente, sin utilizar sus GeoJSON simplificados.

## 1. CONICET: identidad y disponibilidad real

| Aspecto | Evidencia comprobada |
|---|---|
| Autor/editor | Gonzalo Martín Rodríguez, CEUR-CONICET; editor CONICET. Pablo Ernesto De Grande figura como colaborador relacionado en la ficha. |
| Título vigente | Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2022. La cita original mantiene 1869–2010. |
| Versión | Campo de versión 2026 v2; notas de mayo de 2026. Publicación original 2022, recolección 2021/2026. La fecha antigua `dc.date.updated` no se interpreta como fecha de esta revisión. |
| Licencia declarada | CC BY 2.5 Argentina en `dc.rights.uri`, además del indicador de acceso abierto. No se equipara acceso abierto con permiso de transformación. |
| Descarga | HTTP 200, ZIP real legible; 155.302.403 bytes, 114 miembros, 206.199.998 bytes descomprimidos. |
| Integridad | SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`. |
| Formatos reales | 14 shapefiles y componentes SHP/SHX/DBF/PRJ, índices y XML de ESRI; dos DOCX de notas. No hay rasters ni planilla Excel en esta descarga. |
| Discrepancias documentales | El resumen describe dos sets e incluye radios; las notas v1 mencionan planillas y polígonos provinciales. **No están presentes en este ZIP**. No se afirma haber recuperado esos materiales. |

Original: [ZIP conservado](originales/Base_deptos_1869-2022.zip). Pruebas: [descargas](evidencia/descargas.json), [ficha HTTP](evidencia/conicet-ficha-http.json), [ficha actual](evidencia/conicet-ficha-full.html), [miembros](evidencia/conicet-miembros.json), [auditoría de originales](evidencia/validacion-originales.json).

## 2. Capas reales

Los campos de la serie son `PROV_COD`, `DEPTO`, `LINK_`; 1947 agrega `TERR1947`; 1980 conserva además `LINK`, `FIRST_PROV` y `FIRST_DEPT`. Los códigos se conservan como texto, con ceros iniciales. No se deduce una provincia histórica del código actual.

| SHP: sufijo de `Departamentos_` | Año/categoría | Entidades | Geometrías inválidas originales | Identificación | Selección |
|---|---|---:|---:|---|---|
| 1869 | corte censal | 291 | 1 | un `LINK_` vacío | Sí, reparación trazable |
| 1895 | corte censal | 424 | 1 | un `LINK_` vacío | Sí, reparación trazable |
| 1914 | corte censal | 454 | 1 | códigos únicos | Sí, reparación trazable |
| 1947_2026v2 | corte censal | 483 | 0 | dos códigos repetidos | Sí para visualización; unión estadística por código bloqueada |
| 1960_2026v2 | corte censal, distritos escolares en CF | 508 | 0 | códigos únicos | Sí |
| 1960_secc CF_2026v2 | variante: secciones electorales CF | 20 | 0 | códigos únicos | Sí, auxiliar; no sumar al corte principal |
| 1970 | corte censal | 508 | 0 | códigos únicos | Sí |
| 1970_IPUMS | geografía de muestra | 341 | 0 | un código vacío | Excluida por alcance de derechos sin resolver |
| 1980 | corte censal | 519 | 0 | códigos únicos | Sí |
| 1980_IPUMS | geografía de muestra | 347 | 0 | códigos únicos | Excluida por alcance de derechos sin resolver |
| 1991 | corte censal | 524 | 0 | códigos únicos | Sí |
| 2001 | corte censal | 533 | 0 | códigos únicos | Sí |
| 2010 | corte censal | 527 | 0 | códigos únicos | Sí |
| 2022_INDEC | capa oficial de tercero | 529 | 0 | esquema distinto | Excluida: licencia específica no acreditada |

**CRS:** los trece SHP de la serie/variantes se identifican como EPSG:4326. El PRJ de INDEC declara WGS84 y autoridad 4326, pero `pyproj.to_epsg()` no devuelve código con ese WKT y orden de ejes; se registra esa discrepancia sin reproyectar ni incluirlo en el paquete. GeoJSON preparado: WGS84, longitud/latitud, semántica OGC:CRS84.

**Tipos:** Polygon y MultiPolygon, no puntos. Las primeras tres capas abarcan aproximadamente −73,6…−53,6 de longitud y −55,1…−21,8 de latitud. Desde 1947 se incluyen también sectores antárticos e islas hasta −90 de latitud y −25 de longitud. El contorno actual usado como soporte y las áreas reclamadas no prueban soberanía histórica ni administración efectiva.

**Correcciones y problemas preservados:**

- Piedra Blanca (`10901`) tenía una autointersección de anillo en 1869, 1895 y 1914. `make_valid(method="linework")` produce Polygon válido, distancia de Hausdorff entre bordes igual a cero y variación relativa de área menor a `2e-15`. Las tres modificaciones quedan registradas en el manifiesto. No se usa `buffer(0)` ni se reconstruyen bordes.
- Malvinas tiene código vacío en 1869 y 1895. Se conserva `source_id=null`; no se inventa un código censal.
- En 1947, `54422` corresponde tanto a Montecarlo como a San Pedro, y `06142` a La Plata y Las Conchas. No se deduplican entidades ni se asignan códigos alternativos. El identificador técnico por fila es único, pero **no resuelve una unión con tablas estadísticas**.
- Todas las capas preparadas tienen geometrías individuales válidas. Las diez capas principales conservan entre **5 y 8 pares de solapamientos interiores** superiores al umbral diagnóstico `1e-10 grados²`; la auxiliar CF no tiene pares sobre ese umbral. Son áreas pequeñas: suma por corte entre `4,77e-7` y `6,10e-7 grados²`. No se convierten estas cantidades angulares a superficies físicas ni se eliminan las superposiciones por inferencia.
- No se certificó ausencia de huecos: falta una máscara de cobertura histórica autorizada y pertinente a cada censo. Validez geométrica, partición topológica y exactitud histórica son verificaciones distintas.
- Los DBF CONICET no incluyen CPG y tienen LDID=0; los trece DBF de la serie y variantes pasan decodificación UTF-8 estricta; el tercero INDEC necesita CP1252. Se corrigió una lectura preliminar Latin-1 que producía acentos dañados y se regeneró el paquete. Natural Earth declara UTF-8 mediante CPG.

Pruebas de entrega: [validación del paquete](evidencia/validacion-paquete.json). No hubo simplificación, recorte, disolución ni unión temporal. Los 4.771 registros principales y 20 auxiliares se mantienen.

## 3. Alternativas efectivamente descargadas

| Material | Contenido y fechas | Validación/permiso | Destino |
|---|---|---|---|
| Cliopatria, Zenodo v0.0.1 | 14.945 registros mundiales; selección de 29 intervalos argentinos, 1811–2024 | CC BY 4.0 en metadatos de Zenodo **y LICENSE del ZIP**; MD5 coincide con Zenodo. Selección: 29 geometrías válidas, IDs técnicos únicos, CRS84. | Investigación; fuera del frontend por revisión histórica pendiente |
| IGN, Provincia, descarga WFS ofrecida por Capas SIG | 24 provincias/jurisdicciones actuales; consulta 14/10/2026, sin fecha de vigencia inferida | Términos propios enlazados desde la página de descarga. 24 geometrías OGC válidas; un vértice de Tierra del Fuego tiene latitud `-90.00000001`, fuera de rango geográfico. | Original conservado; no se entrega esta descarga sin normalización documentada y revisión de fecha |
| Natural Earth admin_0, 1:50 millones, v5.1.1 | Referencia actual: ARG, CHL, BRA, URY, PRY, BOL y FLK | Dominio público declarado por el proveedor; 7 geometrías válidas, coordenadas en rango, IDs únicos, WGS84. | Referencia actual del frontend; no límites históricos ni cartografía oficial argentina |
| Parish, libro 1839, ejemplar Library of Congress en Internet Archive | Lámina 0073: plano urbano de Buenos Aires que compara 1767 y 1825 | Procedencia institucional, LCCN 62057360; LoC declara dominio público para el ejemplar y el espejo registra ausencia de restricciones conocidas. JP2 y JPEG descargados, imagen inspeccionada. | Fuente raster para posible reconstrucción **urbana**, no polígonos provinciales/nacionales |

Pruebas: [alternativas](evidencia/validacion-alternativas.json), [descargas adicionales](evidencia/descargas-adicionales.json), [suplemento](evidencia/descargas-alternativas.json), [Parish](evidencia/descargas-parish.json). Las restricciones y los candidatos sin archivos verificados se desarrollan en [alternativas](alternativas.md) y [licencias](licencias-verificadas.md).

## 4. Reproducibilidad

Los scripts solo leen fuentes dentro de este directorio y escriben dentro de él. `descargar.py` consulta URLs públicas sin credenciales; registra errores HTTP, cabeceras, tamaños y hashes, y rechaza cambios del original previamente conservado. Los hashes de los tres ZIP se fijan también en `evidencia/hashes-originales.json`. Una descarga futura con otra versión requiere nueva revisión, no sustituye silenciosamente esta copia.

```sh
python3 -m venv research/cartografia-abierta/.venv
research/cartografia-abierta/.venv/bin/python -m pip install --no-cache-dir -r research/cartografia-abierta/scripts/requirements.txt
python3 research/cartografia-abierta/scripts/descargar.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/inspeccionar.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/preparar.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/validar_alternativas.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/validar_paquete.py
```

Las consultas que respondieron 403/502 se registran como fallos de recuperación; no se confunden con ausencia de licencia o inexistencia del recurso. El ZIP íntegro CONICET es una copia local de investigación: **no se incluye en el paquete público**, por sus componentes de terceros.


## Verificación independiente 2C y paquete recomendado

Se detectó escritura concurrente de esta misma fase. Se preservó este informe y su paquete; la evaluación independiente completa está en [inventario-auditoria-2c.md](inventario-auditoria-2c.md). **Para la ruta de integración documentada en `contrato-preliminar.md`, usar `datos/frontend/catalogo-2c.json` y las diez capas `conicet-AAAA.geojson.gz`.** Sus 4.771 entidades, atributos y geometrías se contrastaron exhaustivamente con el ZIP oficial; [prueba PASS](validacion/paquete-frontend-2c.json).

**Corrección de codificación:** las primeras 13 DBF admiten lectura UTF-8 estricta, incluido `Sección 01` en 1947; Latin-1 produce `SecciÃ³n 01`. INDEC 2022 utiliza CP1252 y sigue excluido. La ausencia de CPG/LDID fiable no autoriza elegir Latin-1 sin validar los bytes. La afirmación/atribución Latin-1 anterior corresponde al otro paquete y no debe aplicarse a esta entrega. No se tocaron sus archivos para evitar sobrescribir trabajo concurrente.

Se añadió también evidencia CNIG/IGN España para Buenos Aires 1867 (CC BY 4.0) y una selección de Cliopatria del commit `5f433377139a6eeaeacbdc894b70f8805b72c8b5`, **distinta de Zenodo v0.0.1**. Las dos versiones contienen 29 registros argentinos en los mismos intervalos examinados; no intercambiar hashes, campos o atribuciones entre ellas. Ver el informe de auditoría y [licencia](licencias-verificadas-auditoria-2c.md).


Actualización de evidencia primaria: se contrastaron el JP2/JPEG de Parish adquirido en el espejo institucional IA, sus hashes, el LCCN y su procedencia LoC, y se inspeccionó visualmente el plano. Representa Buenos Aires **1767/1825**, publicado en 1839; es material raster urbano reutilizable según las declaraciones institucionales, sin CRS/geometrías extraídas. El mapa de Page 1856 y el binario CNIG de 1867 siguen pendientes de adquisición en esta ruta.

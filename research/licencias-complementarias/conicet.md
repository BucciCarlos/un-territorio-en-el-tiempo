# CONICET — Base cartográfica de departamentos para los censos nacionales (1869–2022)

Verificado el 14/10/2026 sobre el recurso oficial y sobre el archivo descargado. No contacté a nadie.
Ficha: https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full (handle http://hdl.handle.net/11336/149867). Copia de la ficha: `muestras/ficha_full.html` y `.txt`.

## 1. Resultado
**Verificado: es utilizable y redistribuible con atribución.** La ficha declara `info:eu-repo/semantics/openAccess` y licencia **Creative Commons Reconocimiento 2.5 Argentina (CC BY 2.5 AR)**, con enlace https://creativecommons.org/licenses/by/2.5/ar/. El pie del repositorio dice lo mismo («Los contenidos del CONICET están licenciados bajo Creative Commons Reconocimiento 2.5 Argentina»). Esto **cierra la duda B1 de la Fase 1** y la pendiente de la Fase 2A.

Con una reserva importante para el uso real: **la licencia cubre el conjunto de datos del autor, pero el paquete trae dentro otros materiales con derechos distintos** (ver §4).

## 2. Qué es y qué no es
| Dato | Valor verificado |
|---|---|
| Título en la ficha | «Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a **2022**» (la cita sugerida y las notas dicen «1869 a 2010»; el nombre del título se amplió porque se agregó la capa INDEC 2022) |
| Autor | Gonzalo Martín Rodríguez (CEUR-CONICET; afiliación secundaria Universidad del Salvador). Colaborador: Pablo Ernesto De Grande |
| Versión | **2026 v2** (notas de «mayo de 2026»); fecha de recolección declarada 2021/2026; publicación original 2022 |
| Cita sugerida (ficha) | «Rodriguez, Gonzalo Martin; (2022): Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010. CONICET. (dataset). http://hdl.handle.net/11336/149867» |
| Archivo | `Base_deptos_1869-2022.zip`, 148,1 MB (155.302.403 bytes). SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594` |
| Formato | Shapefile ESRI (`.shp/.dbf/.prj/.shx/.sbn/.sbx/.shp.xml`), **WGS84 (EPSG:4326)**, polígonos |
| Resumen de la ficha | Cartografía de departamentos para georreferenciar datos censales históricos. «Recuperación y puesta en valor del patrimonio estadístico argentino» |
| **Método (campo «Información de Series»)** | **«Metodología inversa de adelante hacia atrás»**: sobre la cartografía de departamentos más reciente se delimitaron los de 1980, luego los de 1970, 1960… hasta 1869, «con apoyo de diversas cartografías históricas y otras fuentes documentales no cartográficas» |

**Las geometrías históricas son reconstrucciones retrospectivas, no mapas de época.** El propio autor lo dice (notas v1): «No es una cartografía oficial de departamentos, provincias y de su toponimia, ni contemporánea y mucho menos histórica. La utilización de esta cartografía para cualquier otro fin, o las respectivas interpretaciones a las que pudiera dar lugar, son de exclusiva responsabilidad del usuario.»

## 3. Contenido descargado (años efectivos, geometrías, atributos)
Revisé el `.dbf` y la cabecera `.shp` de cada archivo con `scripts/leer_dbf.py` y convertí muestras simplificadas con `scripts/shp2geojson.py` (en `muestras/conicet_simplificado/`, 0,3–0,6 MB cada una, tolerancia 0,01°). Atributos completos de 1869, 1895, 1914 y 1947 en `muestras/conicet_atributos_AAAA.csv`.

| Archivo | Año censal | Filas (.dbf) | Campos | bbox (lon, lat) | Notas |
|---|---|---|---|---|---|
| `Departamentos_1869` | 1869 | 291 | PROV_COD, DEPTO, LINK_ | −73,6…−53,6; −55,1…−21,8 | Solo Malvinas como isla |
| `Departamentos_1895` | 1895 | 424 | idem | idem | |
| `Departamentos_1914` | 1914 | 454 | idem | idem | |
| `Departamentos_1947_2026v2` | 1947 | 483 | + `TERR1947` | −74…−25; −90…−21,8 | Corregido en v2026 (Misiones, San Luis, Tigre). Incluye Antártida e islas |
| `Departamentos_1960_2026v2` | 1960 | 508 | PROV_COD, DEPTO, LINK_ | idem | Corregido en v2026 (Capital Federal en distritos escolares; Zona Nacional Puerto La Plata, polígono **aproximado**) |
| `Departamentos_1960_secc CF_2026v2` | 1960 | 20 | idem | CABA | Secciones de Capital Federal |
| `Departamentos_1970` / `_1980` | 1970 / 1980 | 508 / 519 | idem | idem | |
| `Departamentos_1970_IPUMS`, `_1980_IPUMS` | muestras IPUMS | 341 / 347 | idem | idem | **Ver §4** |
| `Departamentos_1991`, `_2001`, `_2010` | | 524 / 533 / 527 | idem | idem | |
| `Departamentos_2022_INDEC` | 2022 | 529 | fid, id, cpr, jur, cde, fna, gna, nam, fdc, sag | −74…−25; −89,7…−21,8 | **Capa del INDEC, no del autor.** Ver §4 |

**Años efectivos confirmados:** 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010 y 2022 (este último ajeno a la reconstrucción histórica).
**Los diez cortes que informó la Fase 1 coinciden.** La muestra de Fase 1 venía del espejo de geoAr (versión anterior): 1869 tenía 290 entidades y 1895 423, frente a 291 y 424 en el original. **El cambio más relevante es el de 1947**: la v2026 corrige Misiones y San Luis y agrega el partido de Tigre. **Hay que usar el archivo oficial, no el espejo.**

### Corrección a mis informes anteriores
En la Fase 1 afirmé que los nombres de las unidades eran genéricos («SECCION 01», «Circ. 01»). **Era un error de lectura**: esas eran las primeras filas, que corresponden a Capital Federal. Los nombres son **reales para casi todas las unidades**: solo 20 de 291 (1869), 29 de 424 (1895) y 20 de 454 (1914) son genéricos (Sección, Circ., D.E.), todos de la Capital. Ejemplos: Buenos Aires (75 unidades con nombre propio en 1869), Córdoba (22), territorios como «Colonia Chubut», «Resistencia», «Viedma», «Río Gallegos». **Las fichas por unidad son posibles.**

### Qué muestran los polígonos
Revisé una representación de 1869, 1895, 1914 y 1947 (`muestras/preview_conicet_1869_1947.png`):
- **1869:** ocho unidades «territoriales» como polígonos únicos: «Chaco Austral (Chaco)», «Chaco Boreal (Formosa)», «La Pampa», «Misiones», «Colonia Chubut», «Patagonia resto» (código 99), «Tierra del Fuego» e «Islas Malvinas». «Patagonia resto» ocupa toda la Patagonia continental no cubierta por «Colonia Chubut». Hay unidades llamadas «Frontera» o «Fronteras» (Buenos Aires, Mendoza, Santiago del Estero).
- **1895 y 1914:** el sur y el Chaco aparecen subdivididos en departamentos o secciones geométricas (Chaco: 7 y 6 unidades, Río Negro: 7, Chubut: 3 y 4, La Pampa: 14 y 16).
- **1947:** subdivisión mucho más fina (Chubut 20, Santa Cruz 11, La Pampa 22, Neuquén 16), con el campo `TERR1947` que agrupa la **Zona Militar de Comodoro Rivadavia** (código 99: Sarmiento, Alto Río Mayo, Camarones, Comodoro Rivadavia, Pico Truncado, Puerto Deseado, etc., 8 de Chubut y 4 de Santa Cruz). Es un hallazgo útil para la capa 1943–54 del IGN (ver `research/historia/cronologia-verificada.md`).
- Todos están **recortados al contorno actual** (misma bbox). No hay territorio que hoy esté fuera de Argentina.

## 4. Condiciones de reutilización y atribución
**Licencia aplicable al conjunto del autor:** CC BY 2.5 AR. Permite copiar, distribuir, comunicar, **modificar y hacer obras derivadas, incluso comerciales**, con reconocimiento de autoría. Es compatible con el requisito de «datos abiertos» y con ceder transformación a un tercero, siempre que se mantenga la atribución (la cesión no puede quitar la licencia ya otorgada al público).

**Atribución exigida/sugerida:**
> Rodríguez, G. M. (2022; v. 2026v2). *Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010.* CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 AR. [Indicar los cambios realizados: simplificación, recorte, etc.]

**Excepciones dentro del paquete (no cubiertas por la licencia del autor):**
| Componente | Problema | Decisión |
|---|---|---|
| `Departamentos_1970_IPUMS`, `Departamentos_1980_IPUMS` | Derivan de las muestras y geografías de IPUMS (Universidad de Minnesota). Sus condiciones de redistribución no las revisé. | **No usar** |
| `Departamentos_2022_INDEC` | Es la división oficial del INDEC (campo `sag` = INDEC). INDEC declara CC BY-SA 4.0 para su material (Fase 1, verificado en el sitio). La obligación **SA** afecta lo derivado de esa capa. | Usar mejor el contorno del IGN (Capas SIG, términos verificados) o INDEC con su licencia; **no mezclar sin analizar** |
| Muestras «1869 y 1895» del Instituto Gino Germani y datos IPUMS | Las notas dicen que los *datos* están publicados por esas instituciones; la cartografía solo se vincula por código. No se incluyen en el paquete. | No aplica |
| Datos de terceros citados como fuentes (INDEC, IGN, mapas históricos online) | El autor los usó como insumo; no detalla las condiciones. La reconstrucción es una obra derivada propia. | **Riesgo bajo, a mencionar en la metodología** |

Otros puntos:
- El repositorio dice que la reutilización requiere citar; las notas v1 piden la cita «Rodríguez, G. M. (2022)…».
- Tiene un aviso de no oficialidad que debe trasladarse a la app.

## 5. Distinción entre divisiones censales, jurisdicción y control
Estas geometrías son **divisiones administrativas utilizadas para tabular censos**, reconstruidas hacia atrás sobre el mapa actual. **No son:**
- jurisdicciones políticas formales en cada fecha (el autor delimita «artificialmente polígonos aproximados de departamentos, aun cuando estos no existieren en ninguna cartografía», para no dejar datos sin cartografía: ejemplos «Puerto» en 1895 y «Fronteras» en 1869);
- control efectivo (en 1869 «Patagonia resto» y el Chaco son unidades de la estadística estatal sobre territorios donde, según la historiografía, el Estado no tenía control);
- límites reales: «los códigos de provincia refieren a las provincias actuales» y «dos departamentos pueden tener el mismo código en dos censos, pero no necesariamente corresponderán a la misma entidad».

Sirven para **mostrar cómo el Estado dividía y contaba el territorio**, no para mostrar el territorio argentino de cada fecha. Cualquier visualización debe decirlo.

## 6. Evaluación
| Criterio | Resultado |
|---|---|
| ¿Licencia que permite modificar y redistribuir? | **Sí (CC BY 2.5 AR)** |
| ¿Archivos originales disponibles? | **Sí**, 148 MB, descarga directa |
| ¿Geometrías y atributos utilizables? | **Sí**, con nombres reales; uso de ID `LINK_` con cuidado |
| ¿Años coinciden con lo informado? | **Sí**, y la v2026 corrige 1947 y 1960 |
| ¿Es un mapa histórico? | **No**: reconstrucción retrospectiva «de adelante hacia atrás» |
| ¿Cubre antes de 1869? | **No** |
| Riesgo residual | Archivos IPUMS e INDEC dentro del paquete; uso de nombres de provincias actuales en lugar de las jurisdicciones de época; unidades «Frontera» ambiguas |

**Clasificación:** **Publicable con respaldo documental** (los archivos propios del autor: 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010), con atribución, indicación de cambios y el aviso de no oficialidad.

## 7. Reproducir
```
curl -L -o Base_deptos_1869-2022.zip "https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y"
sha256sum Base_deptos_1869-2022.zip   # 5622a1a0…
# extraer en una carpeta nueva y leer con scripts/leer_dbf.py / scripts/shp2geojson.py
```
Eliminé el zip y los archivos extraídos después de la validación para no acumular 500 MB; las muestras y los atributos quedan en `muestras/`.

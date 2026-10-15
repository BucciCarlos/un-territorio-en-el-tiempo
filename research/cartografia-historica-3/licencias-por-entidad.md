# Licencias y procedencia por entidad — Fase 5G

14/10/2026. **No es asesoramiento jurídico.** Regla aplicada: un elemento de OHM **no se considera libre** por estar en OHM; se mira cada etiqueta de licencia y de fuente, y la procedencia declarada de sus vías. No se transformó nada de ANIDA, de Educ.ar, de HGIS ni de los mapas del Atlas UNCPBA.

## 1. Estado de cada fuente usada o consultada en esta fase

| Fuente | Qué se hizo con ella | Licencia / derechos | ¿Entra en una capa candidata? |
|---|---|---|---|
| **OpenHistoricalMap** (Overpass) | Geometría de 6 gobernaciones (1884) y auditoría de 30 relaciones de 1776–1880 | **CC0** por defecto (https://www.openhistoricalmap.org/copyright); sin ninguna etiqueta `license` en las 30 relaciones ni en las 451 vías | **Sí, solo las 6 gobernaciones de 1884** (con las reservas de §2) |
| **Georef** (datos del IGN) | Capa de referencia contemporánea; también para clasificar segmentos (sin copiar geometría a las capas históricas) | **CC BY 4.0** con atribución obligatoria «Servicio Georef – argentina.gob.ar/georef», indicación de modificaciones y cláusula de no tergiversación (https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia) | **Sí, solo la capa de provincias actuales** (separada) |
| **Natural Earth 5.1.1** | Comparación y clasificación de frontera; no se copió geometría a las capas | Dominio público (términos de uso del sitio; no re-leído hoy) | No |
| **Cliopatria v0.2.1** | Comparación de áreas (IoU) con OHM; **no se copió geometría** | **CC BY 4.0** (`LICENSE.md`; la API de GitHub dice «NOASSERTION») | No (solo cifras comparadas, citadas en `ohm-periodos-historicos.md`) |
| **Ley 1532 y otras normas** | Fuente de hechos (límites, fechas) | El texto de una ley no es una obra protegible (no verifiqué el artículo de la Ley 11.723). **Las transcripciones tienen otra situación**: educ.ar tiene «todos los derechos reservados» en el pie; **Wikisource está bajo CC BY-SA 4.0** | Solo se citan frases breves de la ley; **no se copió ninguna transcripción**. Si se publicara el texto, usar el escaneo del *Registro Nacional* |
| **Atlas histórico y geográfico de la Argentina, Siglo XIX** (UNCPBA) | Bibliografía (hechos, páginas) | «© 2026 – UNCPBA»; sin licencia abierta en el PDF (aviso «CC BY 2.5 AR» solo en el sitio de CONICET) | **No.** Citas de hechos y números de página; ninguna figura |
| **HGIS de las Indias** | **No se usó** en esta fase | CC BY-NC-SA 4.0 (metadatos de Dataverse) y `dc:rights` BY-SA 4.0 en el de tratados: contradictorios | No |
| **Educ.ar (colección de mapas)** | **No se usó** | CC BY-NC-SA y «todos los derechos reservados» | No |
| **ANIDA (IGN)** | **No se usó** | CC BY-NC-ND 4.0 | No |
| **Manzano, «El Meridiano X de Buenos Aires»** | Cita de valores (longitudes, fechas de leyes) | Presentación de congreso; derechos del autor | No (solo citas) |
| **Commons (mapas de 5E)** | **No se usaron** | CC0/BY/BY-SA según el archivo (ver 5E) | No |

## 2. Las seis gobernaciones de 1884, componente por componente
Las 450 vías de las seis gobernaciones (`muestras/1884/validacion-1884.json`, campo `procedencia_via`):

| Componente | Vías | Longitud | Procedencia declarada | Estado |
|---|---|---|---|---|
| **Costa** | 374 | 5 283 km | `source=PGS` en 349; «PGS & Bing» y variantes en 25 | **PGS** (Prototype Global Shoreline) es de la National Geospatial-Intelligence Agency de EE. UU., generado a partir de Landsat (OSM wiki). **No encontré licencia explícita**: se presume de dominio público por ser obra de una agencia federal y de imágenes públicas, **sin confirmar**. «Bing»: imagen de Microsoft usada para calcar, con permiso de OSM (no verificado que OHM lo herede) |
| **Ríos** | 13 | 1 620 km | **Sin `source`** (ninguna de estas 13 vías lo declara; los 2 `source=Yahoo` del conjunto pertenecen a Formosa/Chaco, fuera de la capa) | Origen no declarado |
| **Fronteras internacionales (50 vías) y límites provinciales actuales (2)** | 52 | 3 364 km | **Ninguna etiqueta `source`** (las 76 vías sin `source` son los ríos, las fronteras, los límites provinciales y las rectas) | **Origen no declarado.** Coinciden con el contorno y los límites de Georef/IGN dentro de 1 km (§1.1 de `1884-validacion.md`): es posible que **procedan de datos del IGN** (no demostrado; no se descarta que provengan de OpenStreetMap, ODbL) |
| **Paralelos y meridianos** | 11 | 2 574 km | Trazados por el editor | Rectas: resultado de un cálculo, no de un dato copiado |

**Editores:** carga base técnica de 1970 (356 vías, casi todas costa), Mirko Drensek (41), jptolosa (19), tren_sur (16), CharliePlett (8).

**Valoración.**
- **Lo que hace «libre» a esta capa es la declaración CC0 de OHM** (los contribuyentes dedican a dominio público sus aportes). Esa declaración **no garantiza** que el editor tuviera derecho a dedicar datos que haya copiado de un tercero. Para tramos sin fuente declarada, **la procedencia es una incógnita**.
- **Riesgo evaluado: bajo-medio.** Se trata de límites de hecho (una línea de costa o de frontera) que coinciden con los de varias fuentes, y de rectas calculadas. El riesgo mayor sería que 60 vías vinieran del IGN con condiciones («no desnaturalizar»); eso se resuelve con la **atribución** y, de ser posible, **una consulta a los editores de OHM sobre el origen**.
- **Condiciones CompartirIgual:** **ninguno** de los insumos de las capas candidatas es CC BY-SA. Si en algún momento se incorporara un dato de Commons BY-SA (5E) o de Wikisource, aplicaría la obligación de compartir igual **a la capa derivada**.
- **Qué licencia publicar.** La propia capa candidata se declara **CC0 (herencia de OHM)**, con un campo `licencia` que remite a este documento y **un aviso de procedencia incompleta**. Atribución recomendada (no obligatoria): «OpenHistoricalMap contributors» + Ley 1532.
- **Recomendación:** conservar `ohm_version` y `ohm_timestamp` de cada *feature* (ya incluidos) y los hashes de la captura.

## 3. Relaciones de OHM de 1776–1880 (no integrar)
Resumen de procedencia por período (`muestras/ohm/fuentes-por-relacion.csv`). Todas sin etiqueta `license`:

| Relación | Procedencia declarada de las vías | Observaciones de derechos |
|---|---|---|
| Virreinato 2848673, 2860720, 2875952 | 72–78 % de la longitud sin fuente; IBGE 467–693 km; Landsat 1 312–1 639 km; imágenes Yahoo 171–369 km; MINAM (Perú) 53 km; `source:url` a una versión de Wikipedia | **IBGE** (Instituto Brasileiro de Geografia e Estatística) y **MINAM** (Ministerio del Ambiente del Perú) son organismos públicos: **no verifiqué sus términos de reutilización**. Wikipedia: solo enlace, sin copia |
| Provincias Unidas (9) | 72–90 % sin fuente; «líneas del editor» 1 282 km; IBGE, Landsat y Yahoo | Defecto histórico: **rechazado** |
| **Liga Federal 2860700, 2860699** | `source:geometry` = PNG de Commons **CC BY 4.0** («Argentina durante la Primera Guerra Civil Argentina.png») | **Atribución exigida por CC BY 4.0 no cumplida en OHM.** Un dato derivado de una obra CC BY no pasa a CC0. **Bloqueado** |
| Entre Ríos 2848639 | `source:url` = PNG de Commons (declarado dominio público) | Sin respaldo independiente |
| Tucumán 2907173/4 | `source` = artículo de Wikipedia | Ídem |
| Estado de Buenos Aires 2848674, Confederación 2848677, Argentina 2848675/2863121, Buenos Aires 2854261, disputas 2848697, 2863118, 2863119, 2863123 | Casi todo sin fuente; Landsat 182 km; Bing 331 km y Yahoo 163 km en las del Chaco | Rechazadas o candidatas por razones históricas (`ohm-periodos-historicos.md`) |

## 4. Provincias actuales (Georef)
- **Licencia:** CC BY 4.0. **Condiciones:** atribución «Servicio Georef – argentina.gob.ar/georef»; indicar modificaciones (en la capa candidata: provincia 94 reparada y dividida en 5 partes; descarte de 1 167 partes menores que 1 km²); límites de uso de la API; no usar para distorsionar.
- **Procedencia declarada:** IGN (límites provinciales). **Riesgo residual:** la sublicencia del IGN a Georef no consta en un documento que haya leído.
- **CompartirIgual:** no aplica (CC BY).

## 5. Qué se puede publicar y con qué leyenda
| Capa | Licencia propuesta | Leyenda mínima |
|---|---|---|
| Gobernaciones de 1884 (6) | CC0 (herencia de OHM) + aviso de procedencia incompleta | «Gobernaciones definidas por la Ley 1532 (1884). Jurisdicción nominal; no indica ocupación ni control efectivo. Geometría: OpenHistoricalMap contributors (CC0), con límites actuales en costa, ríos y fronteras. Meridianos 5º y 10º y frontera con Chile aproximados.» |
| Provincias actuales | CC BY 4.0 | «Provincias actuales. Fuente: Servicio Georef – argentina.gob.ar/georef (datos del IGN). Modificada: provincia 94 dividida por tipo de territorio.» |

## 6. Pendientes de derechos
1. Preguntar a los editores de OHM por el **origen de las vías sin `source`** de las 6 gobernaciones y cómo se trazaron los meridianos.
2. Confirmar la licencia de **PGS** (NGA) y la herencia de las imágenes **Bing/Yahoo** en OHM.
3. Confirmar con el IGN que **Georef puede sublicenciar** sus límites como CC BY 4.0 (o usar «Capas SIG»).
4. Respuestas a los dos pedidos de `permisos-borradores.md` (UNCPBA/IGEHCS; HGIS).
5. Reportar a OHM la procedencia de la **Liga Federal** (atribución al PNG CC BY 4.0).

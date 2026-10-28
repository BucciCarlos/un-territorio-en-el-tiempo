# Licencias de data/

14/10/2026. **No es asesoramiento jurídico.** Se apoya en `research/licencias-complementarias/conicet.md` (Fase 2B) y en una revisión directa de la ficha y de los archivos en esta fase.

## 1. Fuente publicada
| Campo | Valor |
|---|---|
| Obra | *Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010* (título del archivo: «…1869 a 2022»), versión **2026 v2** |
| Autoría | Gonzalo Martín Rodríguez, CEUR-CONICET (colaboración de Pablo Ernesto De Grande) |
| Registro | https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867 · http://hdl.handle.net/11336/149867 |
| Licencia declarada | **Creative Commons Reconocimiento 2.5 Argentina (CC BY 2.5 AR)**, https://creativecommons.org/licenses/by/2.5/ar/ · `dc.rights: info:eu-repo/semantics/openAccess` |
| Paquete | `Base_deptos_1869-2022.zip`, 155.302.403 bytes, SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594` (verificado en cada descarga por `01_fetch_source.py`) |

## 2. Qué se usa
Solo los **archivos propios del autor** de los diez cortes: `Departamentos_1869`, `_1895`, `_1914`, `_1947_2026v2`, `_1960_2026v2`, `_1970`, `_1980`, `_1991`, `_2001`, `_2010`; y las dos notas de versión (texto). Hashes en `original/MANIFEST.json`.

## 3. Qué NO se usa (no se extrae, no se procesa, no se distribuye)
| Archivo del paquete | Motivo |
|---|---|
| `Departamentos_1970_IPUMS`, `Departamentos_1980_IPUMS` | Derivan de las muestras y geografías de IPUMS (Universidad de Minnesota). Sus condiciones de redistribución **no se verificaron**. Los cortes 1970 y 1980 del autor (sin «IPUMS») son los usados |
| `Departamentos_2022_INDEC` | Capa del INDEC, no del autor. **Pendiente de investigación específica** (ver §6). No se incorpora |
| `Departamentos_1960_secc CF_2026v2` | Subdivisión auxiliar de Capital Federal (secciones); no es un corte propio y no se necesitó |
| `Departamentos_1947_v2026_2.zip` | Copia comprimida del mismo corte de 1947 |
| `.sbn` / `.sbx` | Índices espaciales de ArcGIS, regenerables |

El verificador (`scripts/07_verify.py`) comprueba que `original/` y el árbol publicable **no contienen** archivos con nombre IPUMS, INDEC, ANIDA o «secc CF», y que los JSON/GeoJSON publicables no contienen marcadores ANIDA ni CC BY-NC-ND.
Tampoco se usó ninguna capa ANIDA/IGN restringida (CC BY-NC-ND 4.0).

## 4. Qué exige CC BY 2.5 AR y cómo se cumple
| Obligación | Cumplimiento |
|---|---|
| **Reconocer la autoría** y citar la fuente | Texto de atribución en `sources.json`, `layers.json`, `periods.json`, `viewer-metadata.json` (campo `licencia.atribucion`). **El visor debe mostrarlo** |
| **Indicar los cambios** | Declarados en `provenance.json` («transformaciones») y en las condiciones de la licencia en los metadatos: simplificación (500 m), exclusión de una geometría degenerada, reparaciones, restauración de componentes, redondeo a 4 decimales, orientación de anillos, asignación de identificadores y propiedades derivadas. **E11-F (28/10/2026):** sustitución localizada de la geometría de *Isla Martín García* (`1869-06902`, `1895-02031`, `1960-06153`) por la de la misma base 5B.1, simplificada a 10 m y redondeada a 4 decimales (detalle y script en `research/e11/INFORME-E11-F.md`); la forma de *D.E. 21* (`1960-02021`, `1970-02021`) permanece en las capas pero el visor no la dibuja |
| **Enlace a la licencia** | `https://creativecommons.org/licenses/by/2.5/ar/` en los metadatos |
| **No sugerir aval del autor** | Los metadatos no afirman aval. El aviso de no oficialidad del autor se traslada (advertencia `RECONSTRUCCION_RETROSPECTIVA` y `ESTADISTICA_NO_JURISDICCION`) |
| Trasladar la advertencia del autor | Texto original (notas v1): «No es una cartografía oficial de departamentos, provincias y de su toponimia, ni contemporánea y mucho menos histórica. La utilización de esta cartografía para cualquier otro fin, o las respectivas interpretaciones a las que pudiera dar lugar, son de exclusiva responsabilidad del usuario.» |

**Texto de atribución (versión del visor):**
> Divisiones censales: Rodríguez, G. M. (2022; v. 2026v2). *Base cartográfica de departamentos para los censos nacionales de la República Argentina.* CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 AR. Geometrías simplificadas y recortadas para la web; se indican los cambios en la documentación del proyecto. Reconstrucción retrospectiva del autor: no es cartografía oficial ni de época.

## 5. Licencia de los derivados (propuesta, a decidir por quien edita)
CC BY 2.5 AR no impone compartir igual, así que los derivados pueden publicarse bajo otra licencia siempre que se mantenga la atribución. **Propuesta:** publicar `data/layers/` y los JSON derivados bajo **CC BY 2.5 AR** (misma licencia), para no generar dudas ni obligar a la persona usuaria a distinguir. Los scripts son del proyecto: licencia por definir. Los textos de las advertencias son del proyecto.
Si se presentan al concurso, la cesión del punto 13 de las bases es compatible con esta licencia: ceder derechos de «uso y reproducción» de la **visualización propia** no puede retirar la licencia que el autor de los datos ya otorgó al público.

## 6. Pendientes
1. **INDEC 2022** (`Departamentos_2022_INDEC`): no se incorporó. Ya se sabía (Fase 1) que el sitio del INDEC declara CC BY-SA 4.0 para su material, lo que impondría compartir igual lo derivado. Esta fase **no confirmó** las condiciones específicas de la cartografía censal 2022 (una búsqueda no encontró la página oficial de descarga); además el archivo cita como fuente (`fdc`) direcciones provinciales de estadística, que podrían tener condiciones propias. Habría que verificarlas directamente en el INDEC antes de usarla.
2. **IPUMS**: si se quisieran las muestras de 1970 y 1980, verificar las condiciones de IPUMS.
3. Mapas históricos y fuentes usadas por el autor (INDEC, IGN, mapas disponibles en línea, «World Street Map», Google Earth): el autor no detalla sus condiciones. La reconstrucción es una obra derivada propia, pero esto es un **riesgo residual bajo** a mencionar.
4. Los metadatos `.shp.xml` del autor registran rutas locales de su equipo; se conservan solo en `original/` (no se publican).
5. Confirmar con quien edita que la propuesta de licencia de derivados (§5) es la deseada.

# Licencias de data/

14/10/2026; actualización documental E20: 31/10/2026. Se apoya en `research/licencias-complementarias/conicet.md` (Fase 2B), la evidencia oficial archivada y la decisión expresa del Autor del atlas. Describe el procesamiento servido **3B + corrección focal E11-F**, no el candidato 5B.1 completo.

## 1. Fuente publicada
| Campo | Valor |
|---|---|
| Obra | *Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010* (título del archivo: «…1869 a 2022»), versión **2026 v2** |
| Autoría | Gonzalo Martín Rodríguez, CEUR-CONICET (colaboración de Pablo Ernesto De Grande) |
| Registro | https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867 · http://hdl.handle.net/11336/149867 |
| Licencia declarada | **Creative Commons Reconocimiento 2.5 Argentina (CC BY 2.5 AR)**, https://creativecommons.org/licenses/by/2.5/ar/ · `dc.rights: info:eu-repo/semantics/openAccess` |
| Paquete | `Base_deptos_1869-2022.zip`, 155.302.403 bytes, SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594` (verificado en cada descarga por `01_fetch_source.py`) |

## 2. Qué se usa
Solo los **archivos departamentales publicados por el productor** de los diez cortes: `Departamentos_1869`, `_1895`, `_1914`, `_1947_2026v2`, `_1960_2026v2`, `_1970`, `_1980`, `_1991`, `_2001`, `_2010`; y las dos notas de versión (texto, conservadas en investigación). Hashes de originales en `data/original/MANIFEST.json`, y de los derivados servidos en el `integrity.json` de este baseline y en `frontend/public/data/census/SYNC.json`. No se usa el conjunto de radios censales del Handle 11336/149711. La referencia provincial aproximada deriva del corte 2010; no es cartografía oficial IGN actualizada a 2026.

La versión **2026 v2** está respaldada por la respuesta oficial archivada en `research/auditoria-censal/evidencia/conicet-ficha-actual.html` y sus registros de consulta. Los metadatos web históricos pueden mostrar otra versión; no se les atribuye una confirmación que no contienen.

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
> Gonzalo Martín Rodríguez (2022; versión 2026 v2, según respuesta oficial archivada). *Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2022*. CONICET / CEUR; colaboración de Pablo Ernesto De Grande. http://hdl.handle.net/11336/149867. CC BY 2.5 Argentina. Se utilizan los diez cortes departamentales 1869–2010. Adaptaciones del atlas: procesamiento 3B, simplificación, reparaciones, redondeo, identificadores derivados, corrección focal E11-F y agrupaciones administrativas; sin geometría nueva. Reconstrucción retrospectiva no oficial: no acredita control efectivo ni implica aval del productor.

## 5. Decisión editorial sobre el permiso del productor
El **Autor del atlas**, el **31/10/2026**, acepta expresamente utilizar CC BY 2.5 Argentina para los datos identificados del Handle 11336/149867, con atribución, enlace a la licencia e indicación de modificaciones. La decisión queda registrada en `frontend/content/jurisdicciones.base.json`, con la identificación por rol autorizada expresamente. Los generadores trasladan esa declaración a los derivados y a la ficha de fuente, sin cambiar geometrías.

**Reserva expresa:** no se afirma que todos los derechos de terceros estén verificados. Las notas del productor mencionan insumos anteriores sin acreditar individualmente toda su cadena de derechos. La licencia del conjunto no se extiende automáticamente a esos materiales externos ni a obras meramente citadas. `license.status: verified` identifica el permiso publicado aceptado por el editor, no una autorización por SHP, aprobación histórica, aprobación por hash ni permiso para publicar todo el atlas. Los scripts y textos propios conservan sus condiciones separadas; no se declara aquí la conformidad con todas las condiciones del concurso.

## 6. Pendientes
1. **INDEC 2022** (`Departamentos_2022_INDEC`): no se incorporó. Ya se sabía (Fase 1) que el sitio del INDEC declara CC BY-SA 4.0 para su material, lo que impondría compartir igual lo derivado. Esta fase **no confirmó** las condiciones específicas de la cartografía censal 2022 (una búsqueda no encontró la página oficial de descarga); además el archivo cita como fuente (`fdc`) direcciones provinciales de estadística, que podrían tener condiciones propias. Habría que verificarlas directamente en el INDEC antes de usarla.
2. **IPUMS**: si se quisieran las muestras de 1970 y 1980, verificar las condiciones de IPUMS.
3. Mapas históricos y fuentes usadas por el productor (INDEC, IGN, mapas disponibles en línea, «World Street Map», Google Earth): no está individualmente acreditada toda su cadena de derechos. Se conserva esta reserva; no se califica el riesgo como «bajo» ni se presume una infracción.
4. Los metadatos `.shp.xml` del autor registran rutas locales de su equipo; se conservan solo en `original/` (no se publican).
5. La aceptación del permiso del productor (§5) ya fue expresamente confirmada. Las aprobaciones editoriales y los controles efectivos de publicación siguen siendo decisiones separadas y pendientes.

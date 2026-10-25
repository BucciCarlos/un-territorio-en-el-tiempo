# 7P-D — Componente censal y derechos de la selección mínima

Corte documental: 24-10-2026, rama `integracion-7-i2`, HEAD inicial `7d57de0c89ab52af997ccde6062e225e930e3c20`, árbol limpio. Informe de investigación; ninguna aprobación ni modificación del producto.

**Rectificación verificada en 7P-E:** los diez GeoJSON y dos metadatos copiados del frontend coinciden con `data/derived/fase5b/baseline-3b/`, y difieren de los correspondientes archivos actuales de `data/` (5B.1). El sincronizador en `--check` contra ese baseline reproduce las salidas actuales. Por tanto, las atribuciones al procesamiento 5B.1 de §§2.1–2.2 y la recomendación de describirlo como adaptación incorporada son incorrectas: la aplicación conserva el procesamiento **3B**, con sus reservas de generalización y cuatro decimales. Ver [7P-E: trazabilidad, hashes y pruebas](../fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md). La comprobación anterior de SYNC acreditaba identidad con el registro, pero no demostraba incorporación de 5B.1. En 7P-F se corrigen también esas atribuciones en el cuerpo y en las instrucciones operativas, preservando la historia de la rectificación. No se modificó ningún dato ni aprobación.

## Resultado recuperable

El componente obligatorio contiene 19 archivos y diez reconstrucciones cartográficas censales, sin tabulados de población. Hay evidencia de licencia CC BY 2.5 AR declarada por el depósito CONICET, pero no una genealogía jurídica completa de sus insumos. La salida requiere dos trabajos distintos: preparar metadatos públicos con fuentes y derechos propios determinados, y decidir con evidencia suficiente el uso del dataset y las condiciones del concurso. Este informe no cierra esas decisiones.

La revisión se limita al componente y a las 33 unidades seleccionadas en 7P-C. La matriz, los datos, la aplicación, las fuentes y el ledger permanecen sin cambios. Las secciones siguientes documentan dependencias, soluciones y cuestiones pendientes; no se generan permisos ni hashes nuevos.

## 1. Base, método y alcance

Se leyeron el [plan 7P-C](../fase-7p-c/PLAN-CIERRE-EDITORIAL.md) y las **33 filas** con `alcance_minimo != fuera_del_minimo` de su [matriz](../fase-7p-c/MATRIZ-REVISION.csv). Se consultaron únicamente los contratos y antecedentes pertinentes: [6P, §§3–5](../../frontend/FRONTEND-FASE6P.md), [7P-B, dependencias y paquete obligatorio](../fase-7p-bloqueos/INFORME-7P-B.md), [4B, licencias](../auditoria-censal/licencias.md), [5B.1, procesamiento y derechos](../../data/FASE5B.md) y [licencias/procedencia](../../data/LICENCIAS.md). No se repitió la auditoría de las otras 262 unidades.

La lectura del módulo real `frontend/scripts/lib/publication.mjs` y su comprobador `publicationDependencies.mjs` permite resolver archivos y hashes. El módulo construye su inventario global internamente; se examinaron solo la unidad censal y las 32 restantes seleccionadas, sin nueva evaluación documental del resto. No hubo build, pruebas del producto, sincronización, regeneración de informes ni aprobación sintética.

Las verificaciones externas se limitaron a ficha CONICET, código legal CC BY 2.5 AR y términos IGN. No se descargó el ZIP, no se extrajeron originales y no se contactó a titulares. Una respuesta web, una ficha bibliográfica y una concesión de derechos son evidencias distintas.

## 2. Dependencias censales efectivas

### 2.1 Propiedad editorial y archivos

`component:censos` es **una unidad obligatoria**, con alcances `geografico`, `derechos`, `publicacion`. Contiene **19 archivos completos**, no solo diez mapas. Su lista `deps` está vacía: no exige aprobar otra unidad del ledger para resolver sus archivos actuales. Eso no significa ausencia de dependencias documentales: estas se encuentran dentro del propio componente y se controlan recursivamente.

Todas las rutas de esta tabla son relativas a `frontend/public/data/`.

| Archivos reales | Procedencia y licencia declarada | Estado / defecto concreto |
| --- | --- | --- |
| `geo/censos/1869.geojson`, `1895.geojson`, `1914.geojson`, `1947.geojson`, `1960.geojson`, `1970.geojson`, `1980.geojson`, `1991.geojson`, `2001.geojson`, `2010.geojson` | Diez bases del depósito Rodríguez/CEUR-CONICET, derivadas por 3B, según el cotejo posterior 7P-E. CC BY 2.5 AR declarada por el productor. | Hashes de las diez copias coinciden con SYNC; revisión histórica humana pendiente y procedencia previa parcialmente documentada. No aparece un defecto de fuente o licencia estructurada específico de uno de estos GeoJSON en el control censal actual. |
| `census/viewer-metadata.json` | Copia exacta de `data/viewer-metadata.json`; títulos, referencias, atribución, advertencias y flags por corte. | Hash coincide con SYNC. Texto/adaptación del proyecto y datos del productor deben distinguirse; revisar crédito, significado de flags y avisos en la distribución final. |
| `census/integrity.json` | Copia exacta de `data/integrity.json`; hashes y conteos del paquete procesado, identidad del original. | Hash coincide con SYNC. Es evidencia de integridad, no de autorización; no requiere servir el ZIP ni los SHP originales. |
| `census/SYNC.json` | Registro generado por `frontend/scripts/sync-data.mjs`; 12 copias verbatim, fusiones y exclusiones. Texto propio. | `excluded[6]` contiene `research/cartografia-abierta/**`, detectado como ruta interna no publicable. No es un enlace que deba descargarse ni una fuente histórica. No editar a mano la salida generada. |
| `periods.json` | Fusión de `data/periods.json` y `frontend/content/periods.base.json`: diez cortes + cinco períodos auxiliares. | Cinco períodos con licencia y estados `pending`; referencias internas heredadas en diez períodos. Los diez cortes tienen licencia del dataset, pero no deben trasladarla a textos históricos propios. |
| `layers.json` | Fusión de diez capas de `data/layers.json` y seis ranuras de `frontend/content/layers.base.json`. | Cinco ranuras vacías con licencia pendiente; las seis tienen `validation.status=pending`. La sexta, `referencia-contemporanea`, solo tiene IGN como candidato y carece de geometría. No confundirla con un vector IGN efectivamente importado. |
| `sources.json` | Fusión de `data/sources.json` y `frontend/content/sources.base.json`; cuatro fichas. | CONICET, IGN candidato y dos informes internos. Estos últimos no son fuentes públicas y tienen licencia pendiente. El catálogo entero viaja con el componente, aunque una ficha no sea geométricamente necesaria. |
| `events.json`, `regions.json` | Ambos contienen `[]`. Contenedores propios del contrato base, distintos de los acontecimientos narrativos. | No hay cifras, registros ni geometrías a autorizar dentro de estas listas. No hay un defecto de licencia específico detectado en ellas. Conservar su función contractual; no rellenarlas ni borrarlas para esta tarea. |
| `geo/README.md` | Instrucciones propias de uso/sincronización; no es un dataset de terceros. | Revisar licencia del texto propio dentro de la decisión autoral del paquete y completar la referencia al procesamiento final 5B.1: la guía menciona el origen 3B. No acredita permisos históricos por mencionar qué materiales se excluyen. |

Los insumos `data/provenance.json`, `data/LICENCIAS.md`, `data/FASE5B.md`, `data/original/MANIFEST.json` y evidencias de 4B **respaldan** la revisión, pero no son archivos distribuidos de esta unidad. Los originales, notas DOCX y ZIP no necesitan incorporarse a la aplicación para que la procedencia sea comprobable.

### 2.2 Diez cortes, versiones y cifras realmente presentes

Se comprobaron los hashes de **las 12 copias** declaradas en SYNC —diez GeoJSON y dos metadatos— contra sus bytes actuales. Se leyeron las propiedades de los diez GeoJSON: identificadores, año, nombre, códigos/nombres provinciales actuales, enlace original, tipo de unidad, marco y flags; 1947 incluye además `terr1947`. **No hay población, densidad, tasas ni tablas demográficas.** Los conteos siguientes son entidades cartográficas, no habitantes.

| Año / salida `geo/censos/AAAA.geojson` | Base SHP identificada en la evidencia de origen | Entidades |
| --- | --- | ---: |
| 1869 | `Departamentos_1869.shp` | 291 |
| 1895 | `Departamentos_1895.shp` | 424 |
| 1914 | `Departamentos_1914.shp` | 454 |
| 1947 | `Departamentos_1947_2026v2.shp` | 482 |
| 1960 | `Departamentos_1960_2026v2.shp` | 508 |
| 1970 | `Departamentos_1970.shp` | 508 |
| 1980 | `Departamentos_1980.shp` | 519 |
| 1991 | `Departamentos_1991.shp` | 524 |
| 2001 | `Departamentos_2001.shp` | 533 |
| 2010 | `Departamentos_2010.shp` | 527 |
| **Total** | Diez bases, **10.408.286 bytes** de GeoJSON | **4.770** |

La evidencia existente identifica el ZIP `Base_deptos_1869-2022.zip`, **155.302.403 bytes**, SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`, y 62 componentes seleccionados: 60 archivos de los diez SHP y dos notas de versión. No se volvió a comprobar el ZIP físico ni se reextrajo. La identidad y pertenencia original proceden del cotejo documentado en [4B/procedencia](../auditoria-censal/evidencia/procedencia.json); los hashes actuales de las copias frontend sí se comprobaron aquí.

**Reconstrucción y transformación no son lo mismo:** el productor reconstruyó retrospectivamente divisiones censales sobre cartografía posterior. Corrección 7P-F con evidencia 7P-E: el frontend conserva **3B**, con snap, Visvalingam a 500 m, restauraciones bajo su regla de cobertura y recortes contra vecinos, reparaciones, orientación, cuatro decimales e identificadores derivados. La generalización adaptativa, protección de componentes pequeños y seis decimales pertenecen al candidato **5B.1 de `data/`**, no incorporado a la aplicación. Se conserva la exclusión nominal de Montecarlo 1947 y las advertencias sobre unidades nominales, insulares y antárticas, códigos actuales, IDs no estables y comparación superficial no validada. Las reservas geométricas 4B de 3B no quedan resueltas por disponer de 5B.1 fuera del frontend.

### 2.3 Fuentes efectivas frente a candidatos y antecedentes

- **Fuente geométrica directa:** `conicet-deptos-censales`, única `sourceId` de las diez capas geométricas. Su ficha identifica a Gonzalo Martín Rodríguez, CEUR-CONICET, y la colaboración de Pablo Ernesto De Grande.
- **IGN argentino:** `ign-capas-sig` está en el catálogo, en `actualidad.sourceIds` y como `candidateSourceIds` de `referencia-contemporanea`. Esa ranura tiene `geometry=null`, `dataStatus=no_data` y `sourceIds=[]`. No hay un vector IGN directo adicional entre los diez archivos censales.
- **INDEC/IGN, IPUMS, mapas históricos, Google Earth y World Street Map:** aparecen en las notas de antecedentes del productor según la evidencia 4B. No se acreditó su contribución por borde ni todos sus permisos. No afirmar que fueron entradas independientes del procesamiento del proyecto.
- **Archivos separados IPUMS 1970/1980, INDEC 2022, ANIDA y alternativa de secciones CF 1960:** no son entradas directas de las diez capas según la cadena auditada. La ausencia de esos archivos no prueba ausencia de antecedentes de ese origen dentro de la reconstrucción del productor. La alternativa CF fue excluida por alcance, no por una incompatibilidad jurídica demostrada.
- **Natural Earth y límites actuales:** son otras unidades 6P, ausentes de las 33 propuestas. No resuelven los derechos de censos ni son sustitutos estadísticamente equivalentes. El IGN de Perú citado por `event:6S:T04` es una fuente textual histórica distinta del IGN argentino y no aporta estas geometrías.

## 3. Derechos y procedencia: qué está verificado y qué falta

| Evidencia | Alcance que sí puede sostenerse | Límite y estado |
| --- | --- | --- |
| [Ficha oficial CONICET](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full) y captura HTTP de 4B | El registro del dataset declara CC BY 2.5 AR; la captura de 14-10-2026 identifica versión 2026 v2. Autoría, colaboración y archivo fijado constan en evidencia local. | La respuesta de la herramienta web de esta fase muestra un rastreo antiguo, versión 2022 1.0 y RAR, no confirma el ZIP v2026v2 actual. Un intento con parámetro de consulta no fue accesible; HTTP directo falló por resolución DNS del entorno. **Disponibilidad/identidad remota actual de la versión exacta: pendiente**, sin invalidar la captura y hashes existentes. |
| [CC BY 2.5 AR, código legal](https://creativecommons.org/licenses/by/2.5/ar/legalcode), consultado aquí | Autoriza reproducción, derivados y distribución bajo sus condiciones: crédito, identificación de obra/adaptación y preservación de licencia/avisos. No incorpora NC/ND. | No permite otorgar como propios derechos ajenos ni acredita permisos de los insumos del productor. La licencia contiene límites de garantías; no es una certificación de procedencia. No se migra a CC BY 4.0 ni dominio público por conveniencia. |
| [4B/licencias por componente](../auditoria-censal/evidencia/licencias-por-componente.json) | Inspección documentada de XML y notas de las diez bases. | XML sin concesión autónoma por SHP; notas con menciones de insumos, no permisos completos. **Cadena previa parcialmente documentada**. No demuestra infracción ni saneamiento. |
| [Términos IGN tyc1](https://www.ign.gob.ar/descargas/tyc1.html), consultados aquí | Condiciones explícitas para información descargada de ese sitio: atribución, conservación de metadatos, fecha de originales en derivados, distribución libre/gratuita y condición específica para uso comercial de derivados. | No son una licencia universal de todo recurso IGN, de ANIDA o de un mapa histórico citado por el productor; tampoco alcanzan INDEC ni a un dataset CONICET por compartir organismo estatal. En el paquete actual IGN es candidato, no vector importado. |
| Ficha INDEC específica preservada en 4B | La auditoría encontró `Not Specified`; INDEC 2022 no se incorporó directamente. | No se renovó esta consulta: no hace falta para declarar una entrada que no existe. Si el productor confirma uso material de ese recurso, pedir condiciones del archivo y fecha exactos; no adoptar una licencia general del portal. |
| Textos y metadatos propios | El proyecto identifica equipo/redacción y transformaciones, y puede reunir sus aportaciones para revisión. | **No hay licencia propia definida** para cinco períodos y dos informes. Corresponde al titular humano determinar derechos y condiciones de su aportación, incluida intervención de IA, sin cubrir terceros con una licencia del proyecto. |

No falta necesariamente un «permiso nuevo de CONICET» para cada año: hay una declaración de licencia del conjunto y una cadena técnica individualizada. Falta decidir si su alcance y evidencia satisfacen el uso concreto y la cesión del concurso, y aclarar los antecedentes materiales si se exige mayor trazabilidad. No existe evidencia suficiente para declarar cerrada esa compatibilidad en esta fase.

Se verificó aquí que la captura local `research/auditoria-censal/evidencia/conicet-ficha-actual.html` conserva SHA-256 `02e325cfbeb7c9e0f9536eed28719767f8e1fffaca9fa349a5f236a03ca2c3ce`, igual al registrado en `consultas-licencias.json`, y contiene la referencia a 2026 v2. Es evidencia fechada conservada, no una respuesta HTTP nueva.

### Atribución preparada para revisión humana

La evidencia ya permite **preparar**, sin aprobar ni insertar, una ficha con: Rodríguez, Gonzalo Martín; colaboración de Pablo Ernesto De Grande; título del dataset; publicación 2022 y versión utilizada 2026 v2; handle `http://hdl.handle.net/11336/149867`; CC BY 2.5 AR y enlace a sus términos; transformaciones 3B identificadas por 7P-E para el paquete servido; advertencia de cartografía no oficial, retrospectiva, estadística y sin prueba de jurisdicción/control. Identificar además los cortes efectivamente usados, 1869–2010, para no prometer el corte 2022 por el nombre del ZIP.

Distinguir en esa ficha: **permiso declarado por el productor**, **procedencia previa parcialmente documentada**, **transformaciones del proyecto** y **decisión humana aún pendiente**. Preservar avisos al descargar/exportar si esas acciones existen y en las superficies de fuentes de la versión final. No atribuir a CONICET aval del proyecto ni de su interpretación histórica.

## 4. Descomposición de los 23 mensajes bloqueantes y soluciones

Son **23 mensajes**, no 23 permisos distintos: incluyen detecciones repetidas del mismo defecto por rutas, catálogos y bibliografía. La relación completa es reproducible con el inventario real; aquí se agrupan por causa.

**Vías:** A = completar con evidencia existente; B = obtener documentación adicional; C = sustitución abierta equivalente; D = exclusión opcional justificada; E = decisión humana o consulta jurídica. Todas son propuestas para una tarea posterior, sin ejecutar cambios.

| Problema / recurso afectado | Evidencia y alcance | Solución propuesta | Responsable de la decisión |
| --- | --- | --- | --- |
| Dos informes internos en `sources.json` | `informe-fase1-periodos`, `informe-fase2b-recomendacion`: `kind=internal_report`, URL `research/...`, licencia pendiente; también rechazados por bibliografía. | **A/D/E.** Separar metodología interna de fuente pública. Si se conservan afirmaciones históricas, enlazar cada una al documento público concreto ya identificado que la respalde; si solo describen ausencia de datos o categorías de diseño, tratarlas como metodología propia revisada. Omitir de un futuro paquete público los registros opcionales que no corresponda distribuir, con limpieza coherente de referencias; conservar investigación original. No cambiar `kind` o URL para disfrazar el mismo informe como fuente externa. | Autor/editor; titular de textos propios. Preparación técnica posterior autorizada. |
| Cinco períodos auxiliares en `periods.json` | `precolonial`, `colonizacion-temprana`, `virreinato`, `independencia`, `actualidad`: licencia, `summaryStatus` y validación pendientes. Los dos informes se usan además en `corte-1869`…`corte-1960`. | **A/B/D/E.** Decidir si forman parte del paquete público. Si se mantienen, revisar periodización, afirmaciones de cobertura y fuentes por frase; definir licencia de su texto propio. Si se omiten, preservar diez cortes y sus IDs, revisar referencias bidireccionales y no eliminar escenas narrativas `gp-*` por confundir los sistemas. No trasladar CC BY de geometrías a las frases históricas. | Autor histórico/editorial y titular de aportaciones; implementación posterior. |
| Cinco capas sin geometría ni fuentes | `jurisdicciones-administrativas`, `control-territorial`, `presencia-areas-culturales`, `reclamados-disputados`, `acontecimientos`: `no_data`, `geometry=null`, licencia y validación pendientes. | **D preferida si el autor acepta el alcance censal; A/E si conserva las ranuras.** No exigen inventar un dataset o pedir permiso por una geometría inexistente. Cualquier omisión futura debe retirar enlaces `layerIds`/categorías que anuncian esas capas; preservar las distinciones metodológicas en avisos existentes. Si se mantienen, justificar su presencia, estado verdadero y derechos del texto. No convertirlas en «validadas» sin revisión. | Autor sobre alcance; editor sobre texto; implementación posterior. |
| Sexta capa vacía de referencia y ficha IGN | `referencia-contemporanea` no tiene geometría, sí licencia IGN declarada y validación pendiente; `actualidad` también cita IGN. | **D/E.** No hay permiso geométrico IGN directo que tramitar para el mínimo. Valorar omitir candidato/ranura sin contenido y referencias huérfanas de forma conjunta. Si se conserva una cita textual al proveedor, mantener alcance y condiciones precisos. Si se incorpora un vector en el futuro, esa sería otra tarea y otra verificación. | Autor/editor; no CONICET como supuesto titular de IGN. |
| Ruta de exclusión en `census/SYNC.json` | `excluded[6]=research/cartografia-abierta/**` dispara el marcador. Es registro de exclusión, no un recurso a recuperar. | **A/E.** Diseñar un registro público de procedencia/exclusiones que conserve el significado con identificadores públicos, y mantener el detalle interno íntegro en investigación. La salida procede de `sync-data.mjs`: habrá que preparar su serialización por el generador en una tarea autorizada, sin cambiar el detector ni ocultar una entrada realmente usada. Cambiar solo `content/*.base.json` no resuelve esta constante. | Autor/editor acepta representación documental; implementación del generador posterior. |
| Procedencia previa del dataset | Notas del productor, XML sin permisos individuales y reserva 4B/5B.1. | **B/E.** Consulta consolidada al productor/repositorio sobre archivos exactos y antecedentes materiales; si se mantiene incertidumbre, revisión jurídica de la decisión de uso y de las bases. Aceptar una reserva no equivale a adquirir derechos faltantes. | Productor/repositorio aporta hechos; autor decide alcance con asesoramiento cuando haga falta. |
| Crédito y transformaciones | Para el frontend: `data/derived/fase5b/baseline-3b/provenance.json`, script 3B y diez metadatos censales; distinguir el candidato 5B.1 de `data/`. | **A/E.** Completar ficha pública y avisos con datos ya documentados; aprobar solo lo revisado, con titularidad propia y terceros diferenciados. | Autor/editor y titular de aportaciones. |

**No hay una alternativa C acreditada que reemplace estos diez cortes preservando su significado, versión y comparabilidad.** Sustituirlos por límites IGN actuales, Natural Earth, otra década o la capa INDEC 2022 desvirtuaría la serie. No se recomienda iniciar una búsqueda cartográfica nueva para el plazo del concurso.

**Dos opciones documentales legítimas para preparar después:** conservar los metadatos auxiliares y completar sus fuentes/derechos/estados con evidencia real, o preparar un paquete censal acotado a los diez cortes con sus avisos y excluir únicamente ranuras y referencias sin contenido elegido. Esta segunda opción es una reducción propuesta de metadatos, no una exclusión del componente obligatorio ni una eliminación de los originales. Necesita comprobar el contrato, la coherencia de referencias y la interacción final; aquí no se probó con datos alterados ni ledger ficticio.

El generador actual vuelve a fusionar `*.base.json` con `data/*.json` y vuelve a emitir el registro de exclusiones. Una edición aislada de archivos generados se perdería y no es una solución reproducible. Tampoco se propone reemplazar `pending` por `verified`/`validated` sin sustento ni borrar reservas verdaderas para satisfacer un patrón.

## 5. Relación con las 33 unidades y agrupación de derechos

### 5.1 Dependencias editoriales

Se conservaron exactamente las 33 propuestas: 13 escenas, 18 acontecimientos, un párrafo y censos. **Las 33 listas `deps` están vacías** en el inventario actual. Sin embargo, toda compilación exige `component:censos`, y el modelo usa `division-censal-1869` como referencia cartográfica base. Las otras 32 unidades no derivan sus afirmaciones históricas de los GeoJSON: aprobar censos no acredita independencia, pactos, leyes o periodización.

Las escenas elegidas tienen `periodId=gp-*`, distintos de los 15 registros de `periods.json`; el adaptador censal exige conservar `corte-AAAA`, `division-censal-AAAA`, geometría y fuente por cada corte. Esa separación permite estudiar una reducción de metadatos auxiliares sin cambiar el relato; no demuestra por sí sola que cualquier borrado sea seguro. El validador base también exige consistencia bidireccional período/capa. No se autoriza ninguna exclusión en este informe.

La licencia del dataset no se extiende a los textos de las escenas ni a las obras bibliográficas. A la inversa, resolver derechos de un libro o norma no sana la geometría. Las seis decisiones globales 6I permanecen reconocimientos independientes en cada escena; ninguna aprobación de censos las satisface.

### 5.2 Los 26 pendientes no son 26 solicitudes independientes

**Primer nivel: siete carpetas de revisión que cubren las 26 filas**, sin sustituir decisiones por unidad. Los IDs son los de la matriz, no nuevos IDs editoriales.

| Grupo | Unidades pendientes de derechos, exactamente | Evidencia y acción mínima |
| --- | --- | --- |
| G1 · Texto propio y contexto, **13 escenas** | `scene:s01`, `scene:qc-solis`, `scene:qc-peru`, `scene:qc-gobernaciones`, `scene:qc-intendencias`, `scene:s06`, `scene:s08`, `scene:s10`, `scene:s11`, `scene:qc-antes-censo`, `scene:s14`, `scene:s16`, `scene:s17` | En 6P las citas escena→evento son contexto, no bibliografía propia ni dependencia dura. Revisar autoría/IA y titularidad del texto una vez como dossier; después examinar cada escena y el respaldo de sus frases. La lista contextual de 7P-C incluye acontecimientos no elegidos: no se convierten automáticamente en permisos necesarios para un archivo que no se redistribuirá. |
| G2 · Normas, acuerdos y ediciones, **8 eventos** | `event:5D:ordenanza-intendentes-1782`, `event:5D:pacto-pilar-1820`, `event:5D:acuerdo-san-nicolas-1852`, `event:5D:ley-28-1862`, `event:5D:ley-1532-1884`, `event:5D:ley-14408-1955`, `event:6D:h33-capital`, `event:6S:T07` | Revisar artículos y uso factual propio; separar norma, transcripción, edición y envoltorio. Wikisource declara CC BY-SA en variantes; copias GCBA y ediciones académicas tienen reservas. No redistribuir escaneos o transcripciones por inferir que toda norma es un archivo libre. T07 conserva pendiente de cédula original/aplicación; no es solo licencia. |
| G3 · Pacto Federal y red documental, **1 evento** | `event:6D:h25-pacto-federal` | Una revisión de `6D:pacto-federal`/`6S:S58` (mismo código LEG-018 y URL educ.ar) sirve a varios usos. Se leyeron parcialmente artículos/firmas según 5F; edición declarada Gianello 1978. También viajan fuentes de `record.history` sobre entidades/relaciones: no reducir el análisis a la transcripción principal. |
| G4 · Síntesis arqueológica, **1 evento** | `event:6C:precolonial-diversity` | `6C:S01–S03`: atlas NOA, Flores/Acuto y ficha sobre Río Salado. Licencias no identificadas o relativas a la obra; lecturas parcial/resumen, no mapas autorizados. Revisar alcance regional de síntesis, atribución y uso factual; permiso particular solo si el uso concreto lo requiere. |
| G5 · Actas de independencia, **1 evento** | `event:6D:h17-independencia` | `6D:bcn-actas`, HIS-011, BCN 130: lectura visual documentada de páginas seleccionadas, incluidas declaración y sesión secreta; reutilización prevista como referencia/paráfrasis, sin facsímiles. Revisar edición, frase propia y alcance; no extender permiso del acta a todo el boletín. |
| G6 · Solís, **1 evento** | `event:6R:solis-estuario-1516` | `6R:R14`, HIS-001, publicación institucional Signos santafesinos sobre Sancti Spiritus; licencia no identificada y localizador de sección. Precisar pasaje que respalda Solís antes de firmar; disponibilidad en CONICET no prueba licencia ni correspondencia. |
| G7 · Mayo y catálogo AGN, **1 párrafo** | `paragraph:ind-03:ind-03-1` | `6D:mayo-miembros`, HIS-068, y `6D:agn-nacional`, HIS-106. 5F conserva lectura del cuerpo de noticia y páginas impresas/PDF del catálogo. Distinguir hechos y paráfrasis de imágenes/documentos de terceros. El mismo dossier sirve a s06, pero las dos unidades se revisan por separado. |
| **Total** | **13 + 8 + 1 + 1 + 1 + 1 + 1 = 26** | Ninguna revisión agrupada aprueba un bloque. |

**Segundo nivel: evidencia compartida por obra/edición.** Estas agrupaciones se solapan con la tabla anterior; no se suman como unidades nuevas.

| Documento o problema común | Usos de las 33 donde ahorra trabajo | Resultado que puede reutilizarse / límite |
| --- | --- | --- |
| Ceriani Cernadas/Lavazza 2013, `editorial:ceriani-lavazza-2013`, HIS-022 | Ordenanza 1782 y Ley 1532; escenas qc-intendencias y s14. | Un expediente de edición, pasajes pp.145–146 y derechos de cita/paráfrasis. La ficha declara licencia no verificada; no autoriza figuras ni distribuye su PDF por estar en Dialnet. |
| Ruffini 2012, `editorial:ruffini-2012` | Ley 14408; escenas s16 y s17 por su asociación a esa ficha. | Un expediente para trabajo académico y pp./secciones efectivamente usadas. No prueba las frases de 1951/1990 ni derechos de toda la publicación. |
| Navarro Floria 1999, `editorial:navarro-floria-1999` | Ley 28 y qc-antes-censo. | Revisar una vez condiciones y uso de la interpretación histórica; acceso abierto en Scripta Nova no equivale a licencia de reproducción. |
| Ordenanza / Wikisource: `6S:S20` y `editorial:ordenanza-intendentes-1782`, LEG-029 | Ordenanza, T07 y sus escenas. | Una obra/edición compartida, pero cada afirmación necesita localizador pertinente. Una ordenanza de 1782 no sustituye la cédula de división de 1617. |
| Pilar: `editorial:pacto-pilar-1820` y `6S:S63`, LEG-019 | Evento Pilar/s10 y fuentes vinculadas al Pacto Federal/s11. | Una copia GCBA con varios usos; aprovechar cotejo y hash de 7P-B, sin atribuir licencia abierta al PDF moderno. |
| Acuerdo San Nicolás: `editorial:acuerdo-san-nicolas-1852` y `6S:S55`, HIS-012 | Acuerdo, Constitución y Pacto Federal; s11. | Un expediente de manifestación; conservar reserva sobre edición Legón/Medrano 1953 cuando corresponda. |
| Pacto Federal: `6D:pacto-federal` y `6S:S58`, LEG-018 | Pacto Federal, contexto de Constitución/s11. | Una URL/transcripción; no dos autorizaciones supuestamente independientes por tener dos aliases. |
| BCN, MHN y AGN de 5F | Independencia/s08; Mayo/s06; Pacto Federal/s11 y otros contextos. | Las fichas 5F registran alcance de lectura y `reuse` sin imágenes/mapas/geometrías. No son permisos concedidos por las instituciones. Cada obra/edición necesita evidencia propia; no una autorización global «Museos/AGN». |

Los acontecimientos seleccionados conservan además referencias de `history.entities`, relaciones y otros registros. `compose` mantiene sus `sourceIds`; por tanto una ficha secundaria efectivamente incluida sigue necesitando revisión, aunque no sea la cita destacada de la tarjeta. En las **19 unidades narrativas no escena** seleccionadas hay **45 aliases bibliográficos distintos** según la matriz; no son 45 obras únicas ni 45 permisos obligatorios. Censos agrega cuatro aliases generales, dos de ellos internos. No se amplía aquí la investigación de todas esas obras: la matriz permite localizar cada uso, y los problemas no documentados quedan pendientes.

### 5.3 Las otras seis unidades no son derechos cerrados

Las seis filas rotuladas por 7P-C como «Evidencia suficiente para presentar al autor» siguen dentro de esta revisión: `event:5D:constitucion-1853`, las dos invasiones de 1806/1807, `event:6F:tierra-del-fuego-territorio-1957`, `event:6E:p2009`, `event:6S:T04`.

Ese rótulo expresa disponibilidad para revisar, **no permiso comprobado**. La fuente S28 de 1957 tiene licencia vacía; la Ley 26552 declara reproducción no verificada y uso de referencia/paráfrasis; las noticias de invasiones no acreditan derechos de imágenes/página; T04/IGN Perú tiene extracto indexado y antecedente de fallo SSL, con «no se reutiliza cartografía» como nota de uso, no licencia; Constitución incluye variantes con derechos editoriales pendientes. No se modifica la matriz ni se cuentan esas seis como jurídicamente resueltas. La revisión de derechos debe abarcar también sus usos concretos.

Se mantienen además los límites narrativos señalados en 7P-C: s01 requiere criterio especializado sobre síntesis indígena; s16/s17 contienen afirmaciones de 1951/1990 cuyas fichas están retenidas; no quedan respaldadas por firmar leyes de 1955/2009. Los pendientes puramente históricos no se arreglan pidiendo una licencia.

## 6. Consultas y documentación que realmente hace falta

### Consulta consolidada prioritaria — productor/repositorio CONICET

**El autor puede preparar una única consulta**, sin enviarla desde esta fase, que identifique handle, ZIP/hash, diez bases exactas y uso previsto: diez derivados web, atribución, exposición en concurso y reproducción/transformación ulterior bajo sus bases. Solicitar:

1. Confirmación documental de que CC BY 2.5 AR corresponde al ZIP **v2026v2 identificado**, no solamente a la versión 2022 o a metadatos de la ficha; enlace estable y referencia a cambios de versión. No hace falta volver a pedir diez veces la misma licencia del conjunto.
2. Identificación de insumos de terceros que hayan contribuido materialmente a esas diez capas, en especial INDEC/IGN, IPUMS y fondos cartográficos mencionados, y condiciones/permiso documentado de ese uso y redistribución derivada. No pedir una genealogía ficticia por cada vértice: solicitar la documentación disponible y señalar qué límites no puede aclarar el productor.
3. Atribución y reservas que deban acompañar esos archivos, incluida colaboración y no oficialidad; si hay condiciones distintas por archivo o componente, indicarlas expresamente.

La respuesta del productor aporta hechos y, si tiene facultad, permisos sobre sus derechos; **no concede por sí sola los derechos de un tercero**. Si la respuesta no llega, conservar el expediente existente y someter la decisión de uso con esa incertidumbre al autor/asesor jurídico. Una reserva escrita no sustituye un permiso que resultara necesario.

### Consulta jurídica delimitada — uso y cesión

Con un único expediente del componente, preguntar si la base de derechos acreditada y las reservas permiten el uso concreto previsto y cómo conservar CC BY/atribución frente a los puntos 12–13 del concurso. Diferenciar aportación propia de terceros, prohibición de sublicenciar la obra bajo CC BY y los derechos que los organizadores obtendrían de su licencia original. No presentar como propia una cesión más amplia de lo que se puede conceder. Si la interpretación de las bases queda incierta, el autor puede solicitar aclaración a la organización; no se realizó contacto ni se declara compatible la candidatura.

Para las fuentes narrativas, una **revisión del patrón de uso factual/paráfrasis, citas y archivos realmente redistribuidos** puede evitar consultas redundantes. No se afirma que toda referencia necesite permiso individual ni que toda paráfrasis esté automáticamente autorizada. Si se elige reproducir una tabla, facsímil, mapa o transcripción, precisar ese objeto y obtener condiciones específicas; estas reproducciones no son necesarias para el componente censal actual.

## 7. Orden de resolución y acciones humanas mínimas

1. **Viabilidad de derechos del dataset antes de preparar firmas.** Autor reúne el expediente existente y decide qué aclaración B/E necesita sobre versión exacta, antecedentes y concurso. Si exige cadena íntegra, hoy no está acreditada. No invertir primero en tramitar las 26 filas por separado.
2. **Decidir alcance de los metadatos auxiliares.** Elegir entre conservarlos con respaldo suficiente o proponer su omisión coherente del futuro paquete, manteniendo diez cortes, advertencias, códigos y referencia base. Decisión editorial separada de la aprobación 6P; nada se excluyó aquí.
3. **Preparar documentación pública en tarea autorizada posterior.** Resolver los dos informes internos y sus referencias, derechos de textos propios, cinco períodos, seis ranuras vacías y registro SYNC. Aplicar A/D sin borrar evidencia interna ni modificar cifras/geometrías. Cualquier cambio requerido del generador se limita a producción documental reproducible; nunca al validador. El objetivo es una versión verdadera, no eliminar cadenas de texto para obtener un PASS.
4. **Revisión censal humana única con diez subrevisiones.** Comprobar atribución, transformaciones 3B del paquete servido, no oficialidad, procedencia reservada y significado de cada corte; aceptar o rechazar su uso. Una decisión por componente en el ledger solo después; no diez aprobaciones inventadas ni una firma que oculte la lectura de los cortes.
5. **Revisar los siete grupos de las 26 y también las seis filas restantes.** Aprovechar expedientes compartidos, conservar una decisión por unidad y confirmar los pasajes históricos críticos. No usar como licencia la palabra `verified` de un adaptador o el alojamiento en una institución pública.
6. **Calcular versiones finales con las herramientas existentes.** Tras cualquier preparación posterior, obtener inventario/hashes por `npm run review:report -- --stdout-units`; comprobar dependencias y fuentes. El autor completará, si corresponde, los alcances y reconocimientos de cada ID y la declaración pública. No se autoriza ni se ejecuta ahora.
7. **Compuerta y candidato exacto.** Después de aprobaciones humanas reales: `publish:check`; solo si pasa, compilación pública e inspector en tarea autorizada, revisión de avisos/citas en pantalla y enlaces. `sync:check` tiene fallos heredados documentados en 7-I2; no se ejecutó ni se promete que un simple cambio de metadatos los resuelva. Cualquier incompatibilidad deberá documentarse sin flexibilizar protecciones.

**Criterio de salida hacia aprobación humana:** el autor recibe la versión exacta con identidad de origen fijada, licencia del productor y reservas explícitas, atribución completa, transformaciones documentadas, metadatos públicos sin referencias internas como fuentes ni estados falsos, dudas jurídicas atendidas o una decisión fundada sobre el uso permitido, y diez cortes íntegros. Recién entonces puede decidir si aprueba. La firma no convierte una duda sin resolver en derecho adquirido.

## 8. Riesgos del concurso

Se usa el expediente de bases disponible en [7P-C §7](../fase-7p-c/PLAN-CIERRE-EDITORIAL.md), [PDF](../muestras/bases/bases2026.pdf) y [texto local](../muestras/bases/bases2026.txt). No se volvió a auditar la convocatoria ni el formulario. El plazo de 31-10 es el verificado por 7P-C el 24-10; no se presume hora de cierre.

- **Cesión y derechos de terceros:** la declaración CC BY no acredita todos los antecedentes ni permite al participante conceder derechos que no tiene. Un pronunciamiento técnico no resuelve los puntos 12–13.
- **Datos abiertos y versión:** la ficha web antigua no identifica la versión usada; conservar prueba local fechada y aclaración del productor si hace falta. La cartografía no contiene población: no presentar crecimiento demográfico o expansión estatal a partir del conteo de polígonos.
- **Método:** declarar reconstrucción retrospectiva y transformaciones; conservar exclusión nominal de Montecarlo, incertidumbres y advertencias sobre espacio insular/antártico. No prometer mediciones históricas de superficies ni control territorial.
- **Autoría/IA:** anexo A exige explicar herramientas, etapas y finalidad, junto con intervención humana real. El autor debe evaluar sus textos y visualización final; este informe y un commit firmado con su nombre no acreditan creatividad ni supervisión efectivas.
- **Entrega:** metodología de hasta 200 palabras, URL de app completa, video de hasta un minuto y seudónimo requieren un candidato autorizado. No hay URL pública final ni envío comprobados aquí. Si derechos o evidencia no se resuelven antes del plazo, no hay salida legítima mediante ocultamiento de reservas o relajación de 6P.

## 9. Hashes, referencias y verificación final

- Hash editorial censal **actual, calculado en lectura**: `49cdc41d52bfc354d83dc37f412bb017216f4f4e58e3a9fdbcb0f47573abac03`. Es el de la versión bloqueada, no una futura versión reparada.
- Los hashes de las **33 filas seleccionadas de 7P-C coinciden** con el inventario actual. Las **33 entradas correspondientes del informe antiguo** `frontend/docs/revision/unidades.json` difieren del cálculo vigente. El antecedente de 295 hashes desactualizados permanece documentado en 7P-C; no se reauditaron las otras 262 ni se actualizó ningún hash o informe generado.
- Los IDs técnicos, códigos, aliases y localizadores permanecen iguales. Compartir código de obra no traslada condiciones entre ediciones o usos. La matriz sigue siendo guía, no autorización.
- Ledger intacto, `aprobaciones=[]`, declaración vacía, SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. No se escribió ni un ledger sintético.
- Se comprobaron 19 archivos censales inventariados, las 12 copias SYNC, los diez conteos/propiedades y 33 correspondencias ID/hash. La comprobación de publicación real conserva los cuatro bloqueos: ledger vacío, censos sin aprobar, ninguna escena aprobada y declaración pública vacía. No se reejecutaron cientos de tests ni auditorías históricas.

La única escritura versionada de 7P-D es este informe. Commit documental local en `integracion-7-i2`, autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías; SHA comunicado al entregar para evitar autorreferencia. Se comprueba al cierre que aplicación, datos, fuentes, matriz 7P-C y ledger no difieren del HEAD inicial y que el árbol queda limpio tras el commit. Sin push, despliegue, contacto externo, nueva funcionalidad ni aprobación.

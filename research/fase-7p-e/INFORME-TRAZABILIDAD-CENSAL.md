# 7P-E — Trazabilidad y metadatos verificables de los censos

Fecha: 24-10-2026. Rama `integracion-7-i2`; HEAD inicial `1881463203d9e0ce061095d6699daec76d8745d1`; árbol inicialmente limpio. Ningún archivo del componente ni aprobación fue modificado.

## Resultado principal

**La aplicación utiliza el procesamiento 3B archivado, no el paquete 5B.1 que hoy está en `data/`.** Sus diez GeoJSON y dos metadatos son copias exactas de `data/derived/fase5b/baseline-3b/`; los otros cuatro archivos del componente producidos por el sincronizador se reproducen también desde ese paquete. Los tres auxiliares restantes tienen identidad Git comprobada. Los **19 archivos tienen procedencia técnica local acreditada**; eso no acredita íntegramente derechos de insumos ni una nueva reproducción desde SHP originales.

La comprobación determinista principal fue:

```sh
ATLAS_DATA_DIR="$PWD/data/derived/fase5b/baseline-3b" node frontend/scripts/sync-data.mjs --check
```

Resultado: **PASS, 17 salidas idénticas**, 16 pertenecientes a censos y una al manifiesto general, sin escrituras. Con el `data/` actual, el mismo control **falla con 11 mensajes**, por una cadena restrictiva en fuentes y diez categorías de entrada incompatibles con el sincronizador. No se cambió ninguna aserción ni dato para obtener un resultado positivo.

Esto corrige expresamente la atribución a 5B.1 hecha en 7P-D §§2.1–2.2. Las garantías geométricas, protección de componentes pequeños y seis decimales de 5B.1 **no describen los diez mapas actualmente servidos**. El inventario distingue la versión del productor CONICET, el procesamiento interno 3B y el paquete posterior 5B.1.

[INVENTARIO-CENSAL.csv](INVENTARIO-CENSAL.csv) registra los 19 archivos con hash SHA-256 completo, ruta, función, origen, scripts, versión, licencia declarada, evidencia y dudas. Es documentación de investigación: no es un manifiesto consumido por el producto ni una autorización.

## 1. Alcance y estado inicial

Se leyeron [7P-D](../fase-7p-d/INFORME-CENSOS-Y-DERECHOS.md), [plan 7P-C](../fase-7p-c/PLAN-CIERRE-EDITORIAL.md) y sus 33 filas seleccionadas en la [matriz](../fase-7p-c/MATRIZ-REVISION.csv). Solo se examinaron los archivos censales, sus entradas directas, scripts, manifiestos y antecedentes 3B/4B/5B necesarios para distinguir versiones. No se repitió la investigación de las 295 unidades ni la revisión histórica de las otras 32 seleccionadas.

Los commits posteriores a 7P-D, `52e5cd9` y `1881463`, modifican interfaz y documentación de pantallas, no el contenido censal. Ledger leído: `sin_aprobaciones`, `aprobaciones=[]`, `declaracionPublica=""`; SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. Cero aprobaciones humanas.

Los 19 archivos no son todos «cartográficos»: hay **10 derivados geométricos y 9 auxiliares/metadatos**. No hay ningún SHP original dentro del componente ni cifras de población. Ningún hash del producto se actualizó; los hashes del CSV son resultados de lectura, no sustituciones de los hashes editoriales.

## 2. Inventario y procedencia inmediata demostrada

El propietario 6P se obtiene de `buildInventory(loadReview('frontend/public/data'))`, en `frontend/scripts/lib/publication.mjs`. El componente es obligatorio, tiene 19 archivos, `deps=[]` y requiere alcances `geografico`, `derechos`, `publicacion`. Las dependencias documentales internas se verifican además con `publicationDependencies.mjs`; `deps=[]` no acredita una licencia.

### Diez archivos que componen los cortes

Todos están bajo `frontend/public/data/geo/censos/`. El CSV entrega sus hashes completos. Los prefijos siguientes permiten contrastar versiones; no se usan para aprobar.

| Corte / archivo | Entidades | Bytes actuales | SHA-256 actual, 3B (prefijo) | SHA-256 de `data/layers/` 5B.1 (prefijo) |
| --- | ---: | ---: | --- | --- |
| `1869.geojson` | 291 | 699502 | `0a2ac3caf1cc` | `89bca2631a3d` |
| `1895.geojson` | 424 | 859090 | `a6c733b69373` | `11cce2defb7e` |
| `1914.geojson` | 454 | 889685 | `6ed96d6a9d60` | `0b7e0824a9c6` |
| `1947.geojson` | 482 | 1113274 | `f2eef9141c0c` | `355023b45e5d` |
| `1960.geojson` | 508 | 1130293 | `480b010c77be` | `f1ffb9ca9670` |
| `1970.geojson` | 508 | 1131388 | `282f8c4db063` | `00eefac06f91` |
| `1980.geojson` | 519 | 1140084 | `633812664bf7` | `25d9ec06b7ef` |
| `1991.geojson` | 524 | 1144194 | `00bf79ba2fcd` | `af1982b7ba56` |
| `2001.geojson` | 533 | 1151460 | `b07ce76ed9b5` | `66bd0e86b9af` |
| `2010.geojson` | 527 | 1149316 | `eb26e004b8c3` | `b442816c9b37` |
| **Total** | **4770** | **10408286** | **10/10 coinciden con baseline 3B** | **10/10 difieren del frontend** |

Los nueve auxiliares son `census/SYNC.json`, `census/integrity.json`, `census/viewer-metadata.json`, `layers.json`, `periods.json`, `sources.json`, `events.json`, `regions.json` y `geo/README.md`, todos bajo `frontend/public/data/`.

### Evidencia por grupo de archivos

| Grupo | Archivos / número | Comprobación ejecutada | Alcance de la acreditación |
| --- | --- | --- | --- |
| Copias directas | Diez GeoJSON + `census/viewer-metadata.json` + `census/integrity.json`: **12** | Igualdad byte a byte con la copia `baseline-3b`; hash igual a `baseline-hashes.json` y a `SYNC.copiedVerbatim`. Las doce difieren de las rutas equivalentes del `data/` actual. | Procedencia inmediata y versión interna demostradas. No se repitió la extracción de SHP. |
| Fusiones | `layers.json`, `periods.json`, `sources.json`: **3** | Sus tres insumos de `baseline-3b` coinciden con `SYNC.mergedFrom` y el archivo de hashes; el sincronizador produce las salidas actuales en `--check`. | Transformación determinista de metadatos demostrada con los insumos preservados correctos. |
| Registro generado | `census/SYNC.json`: **1** | Reproducción exacta por el sincronizador con `ATLAS_DATA_DIR` apuntando a baseline. | El registro describe realmente el paquete archivado; su nombre `../data` no prueba que describa el paquete actual. |
| Auxiliares contractuales | `events.json`, `regions.json`, `geo/README.md`: **3** | Bytes iguales a Git `040d689fcf51050c5bd77518f18e5a0645f56639`. Los dos JSON contienen `[]`; no son los eventos narrativos. | Origen versionado conocido; no se inventa un generador. Son documentación/contrato propios, no tres datasets originales con licencia CONICET. |
| **Total** | **19** | Identidad local comprobada | **19/19 con procedencia técnica local; 0 transformaciones SHP→GeoJSON nuevas ejecutadas.** |

Los **19 archivos** son también idénticos a los incorporados en el commit `040d689` (baseline estable post-6P); el historial pertinente de estas rutas llega a ese commit. Ese hecho prueba continuidad Git desde esa incorporación, no la fecha original de descarga ni toda la autoría anterior. No se deduce una cronología de generación de nombres o fechas de modificación del sistema de archivos.

Se verificaron **45/45** hashes del archivo `data/derived/fase5b/baseline-hashes.json` contra la copia archivada. Incluye las capas, metadatos y el script 3B original `scripts/03_build_layers.py`, hash `6d7df8b8fd4706909201f357bc242444d6b99f742b909fb4d046f1471eefd0a9`. Los scripts actuales de `data/scripts/` pertenecen al procesamiento posterior: no deben atribuirse automáticamente a los bytes 3B.

## 3. Cadena hasta el material original y versiones

### Cadena acreditada por evidencia preservada

`registro CONICET 11336/149867 → ZIP identificado por hash → 62 miembros seleccionados registrados en MANIFEST/4B → procesamiento 3B y salidas preservadas por hash → sincronización determinista → 19 archivos actuales`.

Se distinguen dos niveles:

- **Comprobación actual:** bytes y hashes de salidas 3B, metadatos, scripts archivados, registros y copias frontend; reproducción del sincronizador; consistencia entre los diez hashes SHP de `baseline-3b/provenance.json` y `data/original/MANIFEST.json`.
- **Evidencia histórica comprobable, sin repetición del experimento:** [4B/procedencia.json](../auditoria-censal/evidencia/procedencia.json) registra igualdad de los 62 miembros con el ZIP, manifiesto y originales de aquel momento. Los informes y registros no se presentan como nuevos cotejos del ZIP físico.

Identidad del archivo fuente registrado:

- Nombre: `Base_deptos_1869-2022.zip`.
- SHA-256: `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`.
- Tamaño registrado: **155302403 bytes**.
- URL registrada: `https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y`.
- Los 60 componentes de diez bases y dos notas son los seleccionados; no todo el contenido del ZIP ni su corte 2022 entra en la aplicación.

Las bases SHP registradas son `Departamentos_1869`, `_1895`, `_1914`, `_1947_2026v2`, `_1960_2026v2`, `_1970`, `_1980`, `_1991`, `_2001`, `_2010`. Su pertenencia al paquete se apoya en hashes y el cotejo archivado, **no** en que ocho nombres no lleven sufijo de versión. El CSV incluye el hash SHP por corte y deja claro que la ruta original hoy está ausente.

### Disponibilidad local y reproducibilidad geométrica

En `data/original/` está `MANIFEST.json`, pero no `conicet/` con los SHP/DBF ni `_cache/` con el ZIP. No se buscaron o recuperaron originales desde otros proyectos/backups ni se descargaron de nuevo. Por ello no puede repetirse hoy la transformación geométrica completa a partir del original dentro de esta carpeta.

Sí existen dos GeoJSON de la reproducción 4B, 1869 y 1960, en `research/auditoria-censal/reproduccion-3b/layers/`. Ambos son idénticos a los servidos actualmente, y sus hashes coinciden con [reproduccion-3b.json](../auditoria-censal/evidencia/reproduccion-3b.json). Esto verifica la identidad de resultados **preservados** de una reproducción anterior; no equivale a haber ejecutado ahora la transformación ni prueba reproducibilidad nueva de los diez cortes.

### Versiones que se pueden declarar

| Dimensión | Resultado respaldado | Pendiente |
| --- | --- | --- |
| Producto cargado por la app | **Procesamiento interno 3B**, confirmado por igualdad contra baseline y sincronizador. | Decisión sobre la idoneidad de conservar 3B; no se integró 5B.1 en esta tarea. |
| Paquete actual `data/` | **5B.1**, indicado en sus manifiestos y con diez hashes distintos. | No usar sus garantías o métricas para describir la app actual. |
| Dataset del productor | **2026 v2 documentada en la captura HTTP y en la cadena archivada de originales**, publicación bibliográfica 2022. | Correspondencia remota actual del archivo exacto: **versión no verificada** en esta ejecución. |
| Archivo distribuido en la consulta web actual | El resultado recuperado por la herramienta es una ficha rastreada antigua, versión **2022 1.0**, con RAR de 138,7 MB. | No demuestra que ese RAR sea idéntico al ZIP utilizado ni que la ficha actual haya revertido de versión. |

## 4. Verificación externa delimitada

Se consultó solo la [ficha oficial del conjunto CONICET](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full). La respuesta de la herramienta web presenta publicación 2022, autor Gonzalo Martín Rodríguez, colaborador Pablo Ernesto De Grande, handle `11336/149867`, CC BY 2.5 AR, versión 2022 1.0 y un RAR. Es una representación rastreada antigua; no se usa para dar por verificada la descarga exacta de 2026.

Un único intento HTTP directo de solo lectura a la misma ficha, con límite de tiempo y sin descargar dataset, terminó con **conexión reiniciada por el servidor/intermediario** (`Connection reset by peer`). No se hicieron intentos indefinidos ni se sustituyó el archivo original.

La captura conservada `research/auditoria-censal/evidencia/conicet-ficha-actual.html`, cuya consulta registrada es **14-10-2026**, contiene título extendido a 2022, versión **2026 v2**, enlace al ZIP y CC BY 2.5 AR. Su SHA-256 `02e325cfbeb7c9e0f9536eed28719767f8e1fffaca9fa349a5f236a03ca2c3ce` coincide con [consultas-licencias.json](../auditoria-censal/evidencia/consultas-licencias.json). El campo `dc.date.updated` de esa captura conserva **2022-01-10T16:07:22Z**: no interpretarlo como fecha de revisión del ZIP 2026. Fecha bibliográfica, versión declarada y fecha de consulta son datos diferentes.

La lista de nombres y hashes de los 62 miembros se conserva en el manifiesto y 4B. No se presenta como una nueva lista de archivos descargados del portal en esta fase. Si CEUR confirma otra versión, habrá que compararla con el hash fijado antes de decidir cualquier incorporación; no reemplazar automáticamente lo existente.

## 5. Transformaciones: verificadas, documentadas y pendientes

| Operación | Evidencia y resultado | Nivel |
| --- | --- | --- |
| Copia GeoJSON y dos metadatos | Identidad de bytes y SHA-256 entre baseline 3B y frontend; doce comparaciones positivas. | **Verificada ahora.** |
| Fusión de `layers.json` | Diez capas 3B cambian categoría `administrative_jurisdiction` a `census_division_reconstruction`; se añaden seis ranuras base y se recalculan `periodIds`. | **Reproducida ahora** por el sincronizador sin escribir. |
| Fusión de `periods.json` | Diez cortes 3B + cinco períodos base; uniones de `layerIds`, categorías y fuentes, ordenadas según el generador. | **Reproducida ahora** con los insumos archivados exactos. |
| Fusión de `sources.json` y generación SYNC | Fuente del paquete más fichas base; registro determinista de hashes, tamaños, fusiones y exclusiones. | **Reproducida ahora.** No equivale a verificar permisos. |
| Geometría 3B | Script archivado y `baseline-3b/provenance.json`: WGS84/UTF-8 sin reproyección, exclusión de degeneradas, snap, Visvalingam **500 m** con `keep-shapes`, restauración bajo regla de cobertura y recorte contra vecinos, `make_valid`, orientación exterior horaria, **4 decimales**, identificadores y flags derivados. | **Proceso identificado por archivo/hash y documentación**, no nueva ejecución desde SHP. |
| Grid de coordenadas | Inspección decimal exacta de coordenadas de diez GeoJSON: ninguna excede cuatro decimales. | **Verificada ahora** la representación numérica; no certifica precisión histórica/posicional. |
| Resultados de reproducción 1869/1960 | Igualdad con archivos preservados por 4B. | Evidencia histórica conciliada, **sin nueva reproducción geométrica**. |
| Mejoras 5B.1 | Script actual y evidencias 5B.1: intervalos adaptativos, protección de componentes pequeños, seis decimales y otra política topológica. Hashes de sus diez salidas distintos. | **No incorporadas en los GeoJSON de la app.** |

La política de exclusión, reparaciones y nombres debe describirse según los registros efectivos por corte. No convertir «intervalo 500 m» en error máximo garantizado de todos los bordes, ni cuatro decimales en exactitud de unos metros. Los campos provinciales son referencias actuales; el número de polígonos no mide población o expansión de jurisdicción.

**Consecuencia editorial material:** los hallazgos de 4B sobre simplificación 3B —incluidos D.E.21/1960 y Martín García— no pueden darse por resueltos en el frontend usando resultados de 5B.1. [Topología 4B](../auditoria-censal/topologia.md) y [5B](../../data/FASE5B.md) documentan la diferencia. Aquí no se reabrió esa auditoría ni se alteró una geometría; se corrigió la identificación de la versión a la que se aplican sus resultados. Este asunto requiere decisión técnica/editorial separada antes de aprobar el componente real.

## 6. Licencia y atribución propuestas, sin cambios públicos

El fundamento documentado es **CC BY 2.5 Argentina declarada para el dataset en el registro** y preservada con su versión. Eso no concede una licencia autónoma por cada archivo SHP ni demuestra los derechos de todo insumo previo del productor. Los XML y notas fueron examinados en 4B; no se atribuye permiso a mapas de terceros o al material INDEC/IGN/IPUMS por la sola presencia en el depósito.

Los dos informes internos de `sources.json` siguen sin ser fuentes históricas públicas. La ficha IGN corresponde a un candidato/ranura sin geometría, no a otro vector realmente añadido a estos diez cortes. La licencia del dataset tampoco define la licencia de los textos y contenedores propios. La procedencia técnica hoy mejor identificada no cambia estos límites.

**Texto de atribución preparado para que el autor lo revise; no insertado en la app:**

> Cartografía censal: Gonzalo Martín Rodríguez (CEUR-CONICET), con colaboración de Pablo Ernesto De Grande. Base cartográfica de departamentos para los censos nacionales de la República Argentina; publicación 2022, versión 2026 v2 documentada en el expediente de procedencia. Depósito: http://hdl.handle.net/11336/149867. Licencia indicada en el registro: CC BY 2.5 Argentina, https://creativecommons.org/licenses/by/2.5/ar/. Se utilizan diez cortes, 1869–2010, del paquete ZIP identificado por SHA-256 en el inventario. Adaptación web actualmente incorporada: procesamiento 3B, con simplificación topológica, ajustes/restauraciones y recortes documentados, reparaciones, redondeo a cuatro decimales y propiedades derivadas. Reconstrucciones estadísticas retrospectivas, no cartografía oficial, fronteras políticas históricas ni prueba de control efectivo. La correspondencia remota actual de la versión exacta y la cadena completa de derechos de insumos previos permanecen pendientes de aclaración.

El título bibliográfico literal varía entre cita 1869–2010 y título de ficha 1869–2022: conservar ambas manifestaciones documentadas sin atribuir a la app un corte 2022. En una futura ficha pública se puede separar el crédito breve de la ficha técnica con hash del ZIP y operaciones por corte. Ningún texto propuesto sugiere aval de CONICET ni autoriza al participante a ceder derechos de terceros que no tenga.

## 7. Regularizaciones A/B/C y los 23 mensajes

### A — Aplicadas en documentación, verificables ahora

1. Inventario nuevo de **19 rutas/hashes actuales**, con distinción de diez derivados y nueve auxiliares, y fuentes por archivo; cero campos humanos completados por inferencia.
2. Identificación del **procesamiento 3B realmente incorporado**, con enlace al archivo de entrada preservado, hash de script, prueba de sincronización y contraste con 5B.1.
3. Corrección visible en 7P-D de la atribución errónea a 5B.1; se preserva el informe histórico y se remite a estas pruebas. No se rectifica el producto editando sus metadatos silenciosamente.
4. Separación entre título/fecha bibliográfica, versión declarada, observación HTTP histórica y confirmación remota actual pendiente.
5. Atribución propuesta y descripción de adaptaciones congruentes con 3B, sin presentar una licencia propia nueva.

### B — Parcialmente verificables

- Versión del productor: acreditación documental archivada **2026 v2** y pertenencia por hashes registrados; **versión no verificada remotamente ahora** para el archivo exacto.
- Cadena original→GeoJSON: originales identificados por hash, registros 4B y script 3B preservado; no nueva reproducción por ausencia de SHP/ZIP. Hay resultados preservados coincidentes para dos cortes.
- Licencias: declaración del registro documentada; contribución y permisos de insumos previos no completos.
- Metadatos auxiliares: se puede describir qué generan y qué no contienen; no se puede afirmar titularidad humana, licencia propia o respaldo histórico completo sin revisión.

### C — Dependientes de terceros o decisión humana

- Aclaración CEUR sobre ZIP/hash/versiones y documentación de derechos previos materiales; no enviar consultas desde esta fase.
- Decisión sobre el procesamiento 3B que se presenta a aprobación, a la luz de las correcciones 5B.1 que no están incorporadas. Esta fase no autoriza integrarlas ni mantenerlas por defecto.
- Licencia de aportaciones propias, periodización y pertinencia de cinco períodos y seis ranuras vacías; conservación o futura exclusión coherente, sin falsear estados.
- Compatibilidad del uso concreto y cesión del concurso, junto con autoría/IA. Una firma no acredita un permiso faltante.

### Qué mensajes podrían cerrarse y qué sigue abierto

El inventario actual del componente conserva **23 mensajes**, agrupados así. Ninguno se eliminó en esta fase: las restricciones impiden modificar los 19 archivos y los metadatos que expresan derechos pendientes no se pueden «verificar» por cambiar una etiqueta.

| Causa | Mensajes actuales | Qué aporta la evidencia existente | Condición para una futura corrección |
| --- | ---: | --- | --- |
| Dos fuentes internas: tipo, rutas, marcadores, licencias y rechazos bibliográficos | **10** | Identifica origen propio y referencias heredadas. Permite proponer separación de metodología y fuentes públicas; no convierte los informes en evidencia histórica. | Selección/documentación humana; fuente pública por afirmación si se conserva; licencia propia real; actualización coherente por generador. **B/C**, no cierre automático. |
| `layers.json`: marcador y cinco licencias pendientes | **6** | Prueba que las cinco ranuras tienen `geometry=null`, `no_data` y no contienen nuevos polígonos. La sexta ranura IGN también tiene validación pendiente. | Decidir conservación/omisión de ranuras y sus referencias; si conserva, derechos del texto y estados verdaderos. **A técnica + C editorial**. No pedir licencia por una geometría inexistente. |
| `periods.json`: marcador y cinco licencias pendientes | **6** | Prueba que cinco períodos son aportaciones base fusionadas, no parte de los SHP. Identifica enlaces internos también en cortes censales. | Fuentes de periodización, titularidad/licencia propia y alcance humano. **B/C**. CC BY del dataset no cubre automáticamente esos textos. |
| `census/SYNC.json`: ruta interna en lista de exclusiones | **1** | La constante exacta `excluded[6]=research/cartografia-abierta/**` y su generación quedan demostradas. No es una descarga faltante. | **A, propuesta técnica plenamente localizada**: representación pública verificable de exclusiones y evidencia interna preservada. Implica cambiar un archivo protegido en esta tarea: **no se ejecuta**. |
| **Total** | **23** | Causas precisas; no 23 permisos independientes | **23 siguen abiertos en el control real.** |

Por tanto, de los 23 mensajes, **uno tiene una corrección documental de representación directamente localizada y proponible con evidencia actual**; los otros 22 tienen causas localizadas, pero requieren decisiones de contenido/derechos o evidencia adicional antes de determinar la corrección. No se prometen 22 permisos externos: varias decisiones pertenecen al autor y comparten la misma fuente. El nuevo hallazgo 3B/5B.1 es un **riesgo de versión adicional**, no un mensaje añadido artificialmente al validador.

No se editó `SYNC`, `integrity`, los catálogos ni ningún `content/*.base.json`: su contrato alimenta hashes editoriales y, en varios casos, su actualización podría dar por resuelto un derecho o estado pendiente. Las regularizaciones seguras se materializan en este informe, el CSV y la advertencia del informe anterior. No se maquillan `pending`, `verified` o `validated` para obtener un PASS.

## 8. Pasos concretos restantes antes de revisión humana

1. **Revisar primero el hallazgo de versión:** el autor debe saber que aprueba potencialmente 3B y sus reservas, no una versión que ya contenga las correcciones 5B.1. Definir una tarea separada si desea integrar otro procesamiento; preservar trazabilidad y no reemplazar datos bajo este encargo documental.
2. **Preparar el expediente sin esperar respuesta:** usar los 19 hashes, los 45 archivos baseline, las doce copias, la prueba del sincronizador, la captura de ficha y los hashes originales registrados. Con esto ya se puede revisar la identidad técnica local.
3. **Consulta CEUR específica:** solicitar correspondencia del ZIP/hash con versión/licencia declaradas y condiciones de los insumos previos efectivamente usados. Distinguir una confirmación del productor de permisos de titulares ajenos. No pedir diez veces el mismo permiso del conjunto.
4. **Resolver alcance de metadatos:** decidir cinco períodos auxiliares, seis ranuras y referencias; confirmar fuentes históricas y licencia de textos propios. Conservar originales de investigación. No eliminar censos ni inventar un dataset alternativo.
5. **Preparar en tarea autorizada los metadatos públicos verdaderos**, con atribución y reservas de la versión final; comprobar después el generador y sus contratos sin flexibilizarlos. No ejecutar el sincronizador en modo escritura contra el `data/` actual como una solución a este informe.
6. **Actualizar por cálculo y revisión las unidades afectadas solo cuando exista versión final.** Los 33 hashes de 7P-C no se sustituyen aquí. Una variación de archivo o bibliografía cambia el hash censal y exige revisión nueva; una regularización de investigación como esta no cambia el contenido aprobado porque no hay aprobaciones.
7. **Autor revisa diez cortes y la unidad censal agregada**, fuentes, licencia, atribuciones, límites estadísticos y evidencia de derechos. Solo después podría escribir su aprobación individual y los demás requisitos de 6P. Esta fase no concede esa aprobación ni garantiza aptitud para el concurso.

## 9. Validaciones realizadas y resultado de cierre

| Comprobación | Resultado actual |
| --- | --- |
| Rama/HEAD/árbol inicial | Rama y commit conocidos confirmados; limpio. |
| Inventario censal | 19 archivos: diez GeoJSON + nueve auxiliares. Hashes completos en CSV. |
| Baseline archivada | **45/45** archivos coinciden con `baseline-hashes.json`. |
| Copias directas | **12/12** idénticas a baseline, SYNC y hashes registrados; **12/12 distintas** de los archivos equivalentes de `data/` actual. |
| Continuidad Git | **19/19** idénticos a los blobs del baseline `040d689`. |
| Transformación determinista de sincronización contra baseline real | **PASS, salida 0**, 17 salidas iguales (16 del componente + manifiesto general). |
| `node frontend/scripts/sync-data.mjs --check` contra `data/` actual | **FAIL, salida 1**, 11 mensajes: marcador restrictivo de fuentes y diez categorías inesperadas. No se editó el control. |
| Resultados de reproducción 4B conservados | **2/2** archivos (1869/1960) idénticos al frontend; no nueva reproducción desde SHP. |
| SHP declarados en provenance 3B frente a MANIFEST | **10/10** hashes consistentes; originales físicos ausentes, sin cotejo directo nuevo. |
| Grid decimal de diez GeoJSON | Ninguna coordenada no entera excede cuatro decimales, comprobado con `Decimal`, sin redondear ni reescribir datos. |
| Bibliografía, `node frontend/scripts/check-bibliography.mjs` | **PASS, salida 0**; 201 identidades, 195 códigos, 256 aliases, cero errores de integridad. Advertencias documentales permanecen; no es autorización. |
| Contrato editorial focalizado | Misma unidad censal, 19 archivos y 23 problemas; hash calculado vigente, sin modificar el contrato. |
| `node frontend/scripts/publish.mjs check` | **Bloqueado, salida 1**: registro vacío, censos sin aprobar, ninguna escena aprobada y declaración vacía. |
| Estado de los 33 hashes seleccionados | Se comparan en lectura con la matriz: no se regeneran ni sustituyen. |
| Ledger | Sin cambios, cero aprobaciones; conserva SHA-256 inicial. |

Hash editorial censal calculado en lectura: `49cdc41d52bfc354d83dc37f412bb017216f4f4e58e3a9fdbcb0f47573abac03`, igual al de la matriz 7P-C. Los 33 hashes seleccionados coinciden; no se modificó ninguno. Para repetir la integridad del inventario sin escribir:

```sh
python3 - <<'PY'
import csv, hashlib
from pathlib import Path
with open('research/fase-7p-e/INVENTARIO-CENSAL.csv', encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))
assert len(rows) == 19 and len({r['ruta_real'] for r in rows}) == 19
for r in rows:
    p = Path(r['ruta_real'])
    assert hashlib.sha256(p.read_bytes()).hexdigest() == r['sha256_actual']
    assert p.stat().st_size == int(r['bytes_actuales'])
print('19 archivos coinciden con el inventario 7P-E')
PY
```

Además de esos bloqueos formales, siguen abiertos el desfase de procesamiento 3B/5B.1 para la revisión editorial, el límite de reproducibilidad nueva por ausencia de originales y las dudas de derechos previos/cesión y confirmación remota del archivo exacto. No se confunden con un fallo de integridad de los bytes actuales: estos sí están identificados.

Los únicos cambios son el informe y CSV de 7P-E, más la advertencia correctiva en 7P-D. Sin modificaciones de aplicación, geometrías, cifras, fuentes, catálogos, validadores, matriz 7P-C, hashes editoriales ni ledger. Sin E2E, build, descargas de dataset, worktrees, aprobaciones sintéticas, push, merge o despliegue. Commit local con autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías; SHA informado al entregar. Se verifica árbol limpio tras el commit.

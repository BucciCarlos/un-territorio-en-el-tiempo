# 7P-F — Regularización documental efectiva del componente censal

Fecha: 24-10-2026. Rama `integracion-7-i2`; HEAD inicial `36fb06558262735a81bb051ed264fd47be9c321c`; árbol inicialmente limpio.

**Resultado:** se corrigieron instrucciones operativas y atribuciones técnicas en cuatro documentos existentes, sin tocar el paquete censal. La comprobación documentada contra el baseline 3B pasa con **17 salidas idénticas**. Los mensajes editoriales permanecen **23 → 23**: todos proceden de los 19 archivos cuya modificación está prohibida en esta fase. **Cero mensajes eliminados, cero derechos concedidos y cero aprobaciones.** Las correcciones documentales resuelven inconsistencias reales, pero no se contabilizan como derechos resueltos ni como reducción de la compuerta.

## 1. Estado inicial y consecuencias del contrato

Se consultaron [7P-D](../fase-7p-d/INFORME-CENSOS-Y-DERECHOS.md), [7P-E](../fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md), su [inventario](../fase-7p-e/INVENTARIO-CENSAL.csv) y el [plan 7P-C](../fase-7p-c/PLAN-CIERRE-EDITORIAL.md). Se usaron los resultados de procedencia ya comprobados; no se reconstruyó el inventario ni se volvió a investigar el conjunto CONICET.

La verificación inicial confirmó:

- **19/19 archivos** con los SHA-256 del inventario 7P-E; paquete activo **3B**.
- **23 mensajes** de `buildInventory(loadReview(...)).byId.get('component:censos').problems`.
- **33/33 hashes editoriales** seleccionados en 7P-C coincidentes con el inventario actual.
- Ledger `frontend/content/aprobaciones.json`: cero aprobaciones y declaración pública vacía; SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.

Antes de editar se revisó el contrato real: `publication.mjs` incluye `periods.json`, `layers.json`, `events.json`, `regions.json`, `sources.json`, `census/*`, `geo/censos/*` y `geo/README.md` dentro de la unidad censal. `publicationDependencies.mjs` resuelve referencias y licencias; el hash de la unidad incluye sus archivos y bibliografía. Una corrección en `SYNC.json` o un catálogo cambiaría el hash censal. Alterar `content/*.base.json` cambiaría entradas del generador y exigiría evaluar la salida; no resolvería por sí solo un derecho pendiente.

Por ello **no se modificó ninguno de esos archivos ni sus entradas base**, ni los validadores, ni los manifiestos de revisión. Las correcciones aplicadas están en documentación fuera del contenido 6P. La inspección posterior confirma que no cambian los hashes editoriales.

## 2. Causas raíz y comparación de los 23 mensajes

Se asignan IDs de seguimiento **7PF-B01…B23** al orden de los mensajes reales. No son nuevas unidades editoriales ni códigos del validador. La tabla conserva el mensaje exacto, su causa, evidencia, posibilidad de corrección bajo este encargo y acción restante.

Clases solicitadas:

- **A:** metadatos internos incompletos. Incluye licencias propias indefinidas y estados pendientes en plantillas; no es falta de un dato geométrico.
- **B:** referencias o atribuciones incorrectas. Los informes internos se usan como fuente pública, o aparecen rutas internas en citas.
- **C:** desfase documental 3B/5B.1. Se corrigió en los documentos del §3; **no genera un mensaje propio entre estos 23**.
- **D:** licencia/procedencia externa sin evidencia completa. Sigue pendiente según 7P-E; **no está cuantificada por estos 23 mensajes**. No presentar la ausencia de una alerta adicional como acreditación jurídica.
- **E:** revisión humana necesaria. Condición transversal, indicada junto a A/B cuando corresponde; la falta de aprobaciones y declaración figura además en `publish:check`, no como otros mensajes censales.
- **F:** otras causas comprobadas. Una ruta de investigación en una lista de exclusiones del registro SYNC; no es un documento que falte descargar.

### Mensajes individuales, antes y después

| ID | Mensaje / archivo afectado | Causa | Evidencia disponible | ¿Corregible ahora? | Acción necesaria | Después |
| --- | --- | --- | --- | --- | --- | --- |
| 7PF-B01 | `sources.json:informe-fase1-periodos: informe interno no sustituye una fuente pública` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B02 | `sources.json:informe-fase1-periodos: ruta interna no publicable: research/periodos-candidatos.md` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B03 | `sources.json:informe-fase2b-recomendacion: informe interno no sustituye una fuente pública` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B04 | `sources.json:informe-fase2b-recomendacion: ruta interna no publicable: research/historia/recomendacion-fase2b.md` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B05 | `census/SYNC.json: marcador de contenido de revisión /research\/\|ampliacion-concurso\|6O-fuentes/` | F | SYNC.excluded[6], constante de sync-data.mjs; reproducción 7P-E. | No: SYNC pertenece a los 19 protegidos. | Preparar en tarea autorizada una representación pública de exclusiones fiel, conservando evidencia interna; no quitar el detector. | Persiste, idéntico |
| 7PF-B06 | `layers.json: marcador de contenido de revisión /"pending"/` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B07 | `layers.json[10].license: licencia pendiente o incompleta` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B08 | `layers.json[11].license: licencia pendiente o incompleta` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B09 | `layers.json[12].license: licencia pendiente o incompleta` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B10 | `layers.json[13].license: licencia pendiente o incompleta` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B11 | `layers.json[14].license: licencia pendiente o incompleta` | A + E | layers[10…14]: geometry=null, no_data, licencia pending; sexta ranura también tiene validación pending. | No: archivo protegido y decisión editorial pendiente. | Decidir conservación u omisión coherente de ranuras; si conserva, definir derechos de texto y estados verdaderos. No asignar licencia por una geometría inexistente. | Persiste, idéntico |
| 7PF-B12 | `periods.json: marcador de contenido de revisión /"pending"/` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B13 | `periods.json[0].license: licencia pendiente o incompleta` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B14 | `periods.json[1].license: licencia pendiente o incompleta` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B15 | `periods.json[2].license: licencia pendiente o incompleta` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B16 | `periods.json[3].license: licencia pendiente o incompleta` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B17 | `periods.json[14].license: licencia pendiente o incompleta` | A + E | periods[0…3,14]: textos propios y periodización pendientes; cinco períodos auxiliares. | No: archivo protegido; falta decisión de autoría/licencia y respaldo. | Revisar periodización y fuentes por afirmación; decidir alcance y licencia propia, sin trasladar CC BY del dataset a todo el texto. | Persiste, idéntico |
| 7PF-B18 | `sources.json: marcador de contenido de revisión /"pending"/` | A + E | Dos informes propios con licencia pending; no hay concesión de publicación definida. | No: catálogo protegido y titularidad/alcance pendientes. | Decidir licencia de aportaciones propias y tratamiento de metodología; no cambiar pending a verified sin evidencia. | Persiste, idéntico |
| 7PF-B19 | `sources.json: marcador de contenido de revisión /research\/\|ampliacion-concurso\|6O-fuentes/` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B20 | `sources.json[0].license: licencia pendiente o incompleta` | A + E | Dos informes propios con licencia pending; no hay concesión de publicación definida. | No: catálogo protegido y titularidad/alcance pendientes. | Decidir licencia de aportaciones propias y tratamiento de metodología; no cambiar pending a verified sin evidencia. | Persiste, idéntico |
| 7PF-B21 | `sources.json[1].license: licencia pendiente o incompleta` | A + E | Dos informes propios con licencia pending; no hay concesión de publicación definida. | No: catálogo protegido y titularidad/alcance pendientes. | Decidir licencia de aportaciones propias y tratamiento de metodología; no cambiar pending a verified sin evidencia. | Persiste, idéntico |
| 7PF-B22 | `Fuente interna no publicable: general:informe-fase1-periodos` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |
| 7PF-B23 | `Fuente interna no publicable: general:informe-fase2b-recomendacion` | B + E | Fichas internal_report y URL research/...; bibliografía pública rechaza las mismas referencias. | No: catálogo protegido y uso como fuente no resuelto. | Separar evidencia metodológica interna de fuentes históricas públicas; respaldar cada afirmación conservada o decidir su exclusión en tarea autorizada. | Persiste, idéntico |

### Resumen antes/después, sin confundir detecciones con permisos

| Causa efectiva | Antes | Después | Bloqueos del validador resueltos |
| --- | ---: | ---: | ---: |
| Dos fuentes internas: tipo/rutas, marcadores, licencias y rechazo bibliográfico (A/B/E) | 10 | 10 | 0 |
| Capas: marcador y cinco licencias pendientes (A/E) | 6 | 6 | 0 |
| Períodos: marcador y cinco licencias pendientes (A/E) | 6 | 6 | 0 |
| SYNC: ruta interna en lista de exclusiones (F) | 1 | 1 | 0 |
| **Total** | **23** | **23** | **0** |

Se comparó la lista literal al inicio y al cierre: mismo orden y contenido. No son 23 autorizaciones externas distintas. Los diez mensajes de fuentes incluyen detecciones superpuestas de dos registros; las capas vacías no incorporan diez datasets nuevos. Reducir mensajes mediante borrar una reserva o cambiar un estado no resolvería sus causas.

## 3. Correcciones documentales efectivamente aplicadas

| Documento modificado | Antes | Después aplicado y verificable | Evidencia utilizada / efecto |
| --- | --- | --- | --- |
| `frontend/README.md`, comandos y estructura | `npm run sync` y su comprobación se describían como operación del paquete 3B en `../data`, aunque ese directorio contiene 5B.1. | La instrucción para verificar el paquete activo identifica `ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" npm run sync:check` desde `frontend/`; distingue entradas y modo de solo lectura. Se aclara que no debe usarse el modo escritura para migrar. | Variable y `--check` ya existen en `sync-data.mjs`; se ejecutó el comando exacto corregido: salida 0, 17 salidas coincidentes. No se cambió su valor predeterminado ni su implementación. |
| `frontend/README.md`, estado de capas | Decía que la diferencia de vértices era coherente con 3B pero que no se había medido la causa exacta. | Se documenta la identificación exacta de los diez GeoJSON y dos metadatos con baseline 3B, la reproducción de fusiones/SYNC y el proceso archivado. Se explicita que seis decimales y simplificación adaptativa de 5B.1 no describen esos bytes. | 7P-E, hashes y sincronizador. No se atribuye una nueva medición o regeneración SHP. |
| `data/README.md`, alcance y originales | «Originales intactos» y tabla «copia de origen» podían leerse como disponibilidad física actual. | Distingue el candidato 5B.1, el frontend 3B y los hashes distintos; precisa que existe el manifiesto, pero faltan SHP/DBF y ZIP físico en esta carpeta. | Disponibilidad documentada en 7P-E y comprobación de rutas, sin buscar ni recuperar material de otros proyectos. |
| `data/README.md`, reproducción y `--fetch` | Las instrucciones no explicitaban que faltan originales ni que la regeneración escribe; el manifiesto presente podía confundirse con originales disponibles. | Se explicitan los prerrequisitos, los efectos de escritura y el caso manifiesto presente/originales ausentes: `--fetch` no lo resuelve automáticamente. Se preserva la necesidad de cotejar hashes y no borrar el manifiesto para forzar una descarga. | `run_all.sh` rechaza `--fetch` si existe MANIFEST y genera salidas; `01_fetch_source.py` verifica el ZIP y extrae archivos. Ninguno se ejecutó. |
| `data/LICENCIAS.md`, alcance documental | No distinguía explícitamente al lector qué procesamiento estaba servido por el frontend. | Encabeza su alcance como expediente del candidato 5B.1 y remite a 7P-E para el procesamiento 3B servido. | No se cambia la licencia, la atribución original, el permiso del productor ni las reservas jurídicas. Se corrige el ámbito de aplicación de la descripción técnica. |
| `research/fase-7p-d/INFORME-CENSOS-Y-DERECHOS.md`, cuerpo y procedimiento | Persistían atribuciones a 5B.1 en tabla de recursos, párrafo de transformaciones, atribución propuesta, evidencia de crédito y secuencia de revisión, pese a la advertencia añadida en 7P-E. | Se sustituyen esas atribuciones técnicas por el proceso 3B y su provenance/script archivados. Se distinguen las mejoras 5B.1 no incorporadas y se mantiene la historia de la rectificación. | Corrección concreta de contenido documental incorrecto. No se redacta ni inserta atribución pública nueva, no se modifica ninguna cita de la aplicación ni se otorga un permiso. |

Estos cambios están fuera de los archivos que `buildInventory` carga como contenido, componentes o bibliografía. **Ninguno altera un hash editorial**. No se actualizan las planillas de 7P-C/7P-E ni el informe generado de revisión. La documentación funcionalmente segura se corrigió en su lugar; no se dejó únicamente como propuesta en el informe nuevo.

La revisión de referencias se limitó a estos documentos operativos y al informe 7P-D: no se reescribieron paquetes históricos archivados ni se afirma haber normalizado cada informe del repositorio. Las menciones correctas de 5B.1 que describen el candidato se conservan.

## 4. Desfase 3B / 5B.1 y recomendación para el concurso

### Diferencias pertinentes ya documentadas

| Dimensión | 3B servido actualmente | 5B.1 en `data/`, no integrado |
| --- | --- | --- |
| Generalización | Visvalingam a 500 m con `keep-shapes`; restauraciones bajo su regla de cobertura y recortes contra vecinos. | Intervalos adaptativos, protección de componentes pequeños y procesamiento conjunto con otra política topológica. |
| Exportación | Cuatro decimales, reparaciones y orientación documentadas. | Seis decimales, reparaciones/reagrupación y métricas diferentes. |
| Identidad | Diez GeoJSON y dos metadatos iguales al baseline 3B. | Los doce equivalentes difieren; las garantías de este paquete no se transfieren al frontend. |
| Casos pequeños | 4B documenta deformaciones importantes. | 5B registra correcciones de esos casos en sus propias salidas, no en la app actual. |
| Reproducción disponible | Sincronización y metadatos reproducibles ahora; resultados geométricos antiguos preservados. | Evidencia histórica de regeneración; no nueva ejecución aquí. |

Ejemplos decisivos de los informes existentes: [4B/topología](../auditoria-censal/topologia.md) registra D.E.21/1960 con área aproximada **0,728 → 0,064 km²**, pérdida neta **91,23 %**, y Martín García/1960 **1,816 → 0,925 km²**, pérdida **49,08 %**. [5B §3](../../data/FASE5B.md) documenta que sus resultados posteriores conservan mucho mejor esas formas. Son métricas de fases anteriores, no mediciones recalculadas aquí; 7P-E enlazó los hashes de la salida 3B a la que se aplican.

Estas diferencias sí afectan las geometrías que el navegador **podría cargar en una futura compilación pública aprobada con el paquete actual**. Hoy no hay publicación autorizada; «servido» se refiere a la vista de revisión. El mapa censal se usa también como referencia base, por lo que omitir un punto de cámara no equivale a demostrar ausencia de todo efecto cartográfico. No se cuantificó en esta fase el impacto visual de cada defecto a la escala del recorrido mínimo.

**Recomendación:** no recomiendo mantener 3B como versión final lista para el concurso con la evidencia actual. Es una base local identificada y conservable, pero tiene hallazgos geométricos conocidos y la reproducción SHP→GeoJSON completa no puede repetirse ahora por ausencia de originales. Si el autor pretende sostener 3B, necesita una revisión especializada explícita de esas incidencias y del uso visual final; la reproducibilidad de SYNC no basta para defender su idoneidad. Si las deformaciones son inaceptables, corresponde solicitar por separado una integración y validación controlada de otro procesamiento, sin presumir que 5B.1 está aprobado o que resuelve derechos previos. **No se ejecutó migración ni se inició otra fase.**

### Qué es reproducible y qué falta de la versión remota

El comando corregido reproduce **17 salidas** del sincronizador contra los insumos 3B preservados —16 del componente más el manifiesto general—. No reproduce desde SHP originales. La identificación documental del dataset 2026 v2 se apoya en captura HTTP y cadena de hashes archivadas; la correspondencia remota actual del ZIP exacto sigue **no verificada**. El resultado web antiguo 2022/RAR y el fallo HTTP de 7P-E no son una confirmación de versión actual ni de una respuesta de CEUR.

Falta confirmación o evidencia adicional que vincule el ZIP SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594` con el archivo/versionado actualmente publicado y sus condiciones. No hace falta volver a investigar todos los cortes para identificar esa pregunta. No se descargó ni contactó a nadie en 7P-F.

## 5. Derechos: distinciones que permanecen

| Cuestión | Evidencia disponible | Resultado de 7P-F |
| --- | --- | --- |
| Licencia de la ficha CONICET | Captura archivada con declaración CC BY 2.5 AR. | Se conserva su alcance declarado, sin nueva concesión ni conclusión jurídica global. |
| Correspondencia con archivos concretos | ZIP/manifiesto/cotejo 4B archivados; salidas 3B por hash y sincronización verificable. | Correspondencia técnica local documentada; no implica prueba actual de permisos de cada insumo. |
| Condiciones anteriores al depósito | Notas con antecedentes INDEC/IGN, IPUMS, cartografía histórica y otros insumos; genealogía jurídica incompleta. | Pendiente de aclaración y evaluación humana. No se infiere que estén autorizados ni que exista infracción. |
| Atribución | Autor, colaboración, handle, versión y transformaciones registradas. | Se corrige qué transformaciones describen el frontend; no se escribe una atribución nueva dentro de los 19 archivos. |
| Aportaciones propias | Textos, ranuras y metodología con licencias todavía indefinidas. | El autor/titular debe decidir alcance y licencia; no se aplica CC BY del dataset al texto por inferencia. |
| Consulta CEUR y cesión del concurso | No se incorporó ninguna respuesta o autorización nueva. | Una consulta prevista o eventualmente enviada no se considera permiso recibido. El autor debe evaluar el uso concreto y la cesión con evidencia suficiente o asesoramiento cuando corresponda. |

No se usó una revisión documental como sustituto de aprobación histórica, jurídica o autoral. Las obligaciones de atribución y conservación de avisos permanecen; corregir el nombre de un procesamiento no sanea derechos externos.

## 6. Validación posterior acotada

- Comando corregido de `frontend/README.md`, ejecutado desde `frontend/`: **PASS, salida 0; 17 salidas exactas** contra baseline 3B. No se escribieron salidas.
- `node frontend/scripts/sync-data.mjs --check` contra su `data/` predeterminado: **FAIL, salida 1**, mismo marcador restrictivo en fuentes y diez categorías inesperadas. Se registra el fallo, sin alterar el sincronizador ni recomendar su modo escritura.
- `buildInventory` y `publicationDependencies`: **23 problemas censales idénticos**, con 19 archivos y el mismo contrato. No se añade un requisito para simular un cierre ni se elimina una comprobación.
- **19/19 SHA-256** iguales al inventario 7P-E, antes y después. No se reescribieron cifras, geometrías, cortes ni los nueve auxiliares.
- **33/33 hashes editoriales** seleccionados siguen coincidiendo con la matriz 7P-C. Hash censal: `49cdc41d52bfc354d83dc37f412bb017216f4f4e58e3a9fdbcb0f47573abac03`.
- Bibliografía: `node frontend/scripts/check-bibliography.mjs`, **PASS, salida 0**, 201 identidades, 195 códigos y 256 aliases, cero errores de integridad. Persisten sus advertencias; no confundir sus 23 entradas con advertencias con estos 23 mensajes censales.
- `node frontend/scripts/publish.mjs check`: **bloqueado, salida 1**; ledger vacío, censos sin aprobar, ninguna escena aprobada y declaración pública vacía.
- Ledger: cero aprobaciones y SHA-256 inicial conservado. No se generó un ledger sintético.
- `git diff --check`, enlaces nuevos y alcance de cambios comprobados. No se ejecutó TypeScript, tests ni E2E: los cambios son Markdown no consumido por la app o por el hash editorial.

## 7. Decisiones humanas y próximo paso concreto

**Primero, decidir la idoneidad de 3B para la presentación**, con los ejemplos geométricos anteriores y el recorrido mínimo, sin asumir que las mejoras 5B.1 ya llegaron al frontend. Es una decisión previa a firmar la unidad censal actual; no se convierte en permiso por mantener la aplicación funcional.

Después corresponde una decisión acotada del autor sobre qué períodos y ranuras auxiliares conservar, qué textos propios puede licenciar y qué fuentes públicas respaldan las afirmaciones. De ahí puede salir una tarea autorizada de regularización de los metadatos que hoy permanecen protegidos, con cambios de hash calculados y nueva revisión. La representación pública de exclusiones de SYNC es técnicamente localizable, pero también necesita autorización para modificar ese archivo; no se disfraza como fuente externa ni se quita su reserva para pasar un patrón.

La aclaración CEUR sobre versión exacta y antecedentes de derechos, y la evaluación del uso/cesión del concurso, siguen pendientes. Se puede preparar esa consulta consolidada con la evidencia existente sin tratarla como autorización ni abrir una investigación indefinida.

**No hay una firma pendiente que, por sí sola, cierre los 23 problemas de contenido.** El siguiente paso no es rellenar el ledger: es resolver la decisión de procesamiento y el alcance de los metadatos, junto con los derechos que resulten necesarios. Hasta que eso ocurra, se conserva el bloqueo real.

Entrega local: los cuatro documentos corregidos y este informe, commit en `integracion-7-i2` con autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías. SHA comunicado al entregar para evitar autorreferencia. Sin push, merge, despliegue, nuevos worktrees ni fases adicionales. Se comprueba árbol limpio tras el commit.

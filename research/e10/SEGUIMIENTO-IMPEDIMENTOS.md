# E10 — Seguimiento de impedimentos concretos

No es una auditoría nueva. Se parte de los 14 problemas originales de E9-D y de las seis retenciones, con el contenido actual. Las correcciones estructurales no sustituyen decisiones humanas.

## Correcciones objetivas aplicadas

- Cuatro filas S19–S22 de `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`: delimitación correcta de localizadores con comas, fecha de consulta, condición interna, atribución y observaciones; sin inventar autoría, fecha de obra, fuente pública o licencia. Registro antes/después: `evidencia/correcciones-fuentes.json`.
- `frontend/scripts/build-events.mjs`: conserva `kind:internal_report` antes de retirar una ruta relativa. Impide que una fila reparada pierda su clasificación y parezca bibliografía pública.
- `frontend/public/data/narrative/eventos.json`: solo cambian cuatro fichas de fuente y la lista de filas desalineadas. Mismos acontecimientos, textos, fechas, actores, relaciones y reservas.
- `frontend/public/data/estados/tiempos.json`: regenerado por el procedimiento existente; solo cambia la huella de eventos. Semántica temporal idéntica.
- Inspector local: lista permitida incluye los ocho archivos territoriales que ya existen; el filtro distingue dos campos documentales de licencias de obras citadas sin ocultar marcadores en relatos, assets u otros campos. La compuerta pública no cambió.
- Informes de revisión: resumen por los doce tipos, inclusión explícita de epílogo/fichas y explicaciones actualizadas de fuentes y alcance territorial. No declara que el mínimo técnico equivalga al atlas completo.

## Los 14 impedimentos editoriales que siguen abiertos

### event:5D:pacto-flores-1859

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6S-jurisdicciones-historicas/fuentes-y-documentos.csv`.

**Estado:** abierto. S47 remite a varios documentos del paquete interno 5H; falta desagregar las obras e instrumentos y sus usos. No se fabricó una ficha única ni se retiró una dependencia.

**Problemas exactos actuales:**

- fuente ausente del catálogo: 6S:S47
- Ficha bibliográfica ausente o desalineada: 6S:S47

### event:6C:virreinato-1776

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`.

**Estado:** abierto. Estructura reparada; las referencias siguen siendo informes internos. Falta evidencia pública por afirmación, no otra corrección de CSV.

**Problemas exactos actuales:**

- Fuente interna no publicable: 6C:S21
- Fuente interna no publicable: 6C:S22

### event:6D:h04-mayo

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`.

**Estado:** abierto. Estructura reparada; las referencias siguen siendo informes internos. Falta evidencia pública por afirmación, no otra corrección de CSV.

**Problemas exactos actuales:**

- Fuente interna no publicable: 6C:S19
- Fuente interna no publicable: 6C:S20
- Fuente interna no publicable: 6C:S21

### event:6D:h28-dos-organizaciones

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6S-jurisdicciones-historicas/fuentes-y-documentos.csv`.

**Estado:** abierto. S47 remite a varios documentos del paquete interno 5H; falta desagregar las obras e instrumentos y sus usos. No se fabricó una ficha única ni se retiró una dependencia.

**Problemas exactos actuales:**

- fuente ausente del catálogo: 6S:S47
- Ficha bibliográfica ausente o desalineada: 6S:S47

### event:6S:T31

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6S-jurisdicciones-historicas/fuentes-y-documentos.csv`.

**Estado:** abierto. S47 remite a varios documentos del paquete interno 5H; falta desagregar las obras e instrumentos y sus usos. No se fabricó una ficha única ni se retiró una dependencia.

**Problemas exactos actuales:**

- fuente ausente del catálogo: 6S:S47
- Ficha bibliográfica ausente o desalineada: 6S:S47

### event:6S:T34

**Archivo(s):** `frontend/public/data/narrative/eventos.json`, `research/ampliacion-concurso/6S-jurisdicciones-historicas/fuentes-y-documentos.csv`.

**Estado:** abierto. S47 remite a varios documentos del paquete interno 5H; falta desagregar las obras e instrumentos y sus usos. No se fabricó una ficha única ni se retiró una dependencia.

**Problemas exactos actuales:**

- fuente ausente del catálogo: 6S:S47
- Ficha bibliográfica ausente o desalineada: 6S:S47

### place:lugar-barco-i

**Archivo(s):** `frontend/content/localizaciones.base.json`, `frontend/public/data/localizaciones/catalogo.json`.

**Estado:** abierto. No se acreditaron obra, edición, pasaje y vínculo con cada hipótesis. Los apellidos y el informe R2 interno no bastan; se conserva la controversia y no se inventa emplazamiento.

**Problemas exactos actuales:**

- cita una fuente interna («r2-auditoria»: Auditoría geohistórica R2 de Ciudad del Barco (Argon 4). Sol…): no es verificable públicamente; hay que citar la fuente pública o su ficha bibliográfica
- Fuente interna no publicable: lugares:r2-auditoria

### place:lugar-barco-ii

**Archivo(s):** `frontend/content/localizaciones.base.json`, `frontend/public/data/localizaciones/catalogo.json`.

**Estado:** abierto. No se acreditaron obra, edición, pasaje y vínculo con cada hipótesis. Los apellidos y el informe R2 interno no bastan; se conserva la controversia y no se inventa emplazamiento.

**Problemas exactos actuales:**

- fuente de localización sin documento público o ficha bibliográfica enlazada: levillier-fortuny
- cita una fuente interna («r2-auditoria»: Auditoría geohistórica R2 de Ciudad del Barco (Argon 4). Sol…): no es verificable públicamente; hay que citar la fuente pública o su ficha bibliográfica
- Fuente interna no publicable: lugares:r2-auditoria

### place:lugar-barco-iii

**Archivo(s):** `frontend/content/localizaciones.base.json`, `frontend/public/data/localizaciones/catalogo.json`.

**Estado:** abierto. No se acreditaron obra, edición, pasaje y vínculo con cada hipótesis. Los apellidos y el informe R2 interno no bastan; se conserva la controversia y no se inventa emplazamiento.

**Problemas exactos actuales:**

- fuente de localización sin documento público o ficha bibliográfica enlazada: autores-margen-dulce
- fuente de localización sin documento público o ficha bibliográfica enlazada: castiglione
- cita una fuente interna («r2-auditoria»: Auditoría geohistórica R2 de Ciudad del Barco (Argon 4). Sol…): no es verificable públicamente; hay que citar la fuente pública o su ficha bibliográfica
- Fuente interna no publicable: lugares:r2-auditoria

### place:lugar-santiago-1553

**Archivo(s):** `frontend/content/localizaciones.base.json`, `frontend/public/data/localizaciones/catalogo.json`.

**Estado:** abierto. No se acreditaron obra, edición, pasaje y vínculo con cada hipótesis. Los apellidos y el informe R2 interno no bastan; se conserva la controversia y no se inventa emplazamiento.

**Problemas exactos actuales:**

- fuente de localización sin documento público o ficha bibliográfica enlazada: doucet
- fuente de localización sin documento público o ficha bibliográfica enlazada: igareta
- cita una fuente interna («r2-auditoria»: Auditoría geohistórica R2 de Ciudad del Barco (Argon 4). Sol…): no es verificable públicamente; hay que citar la fuente pública o su ficha bibliográfica
- Fuente interna no publicable: lugares:r2-auditoria

### component:censos

**Archivo(s):** `frontend/public/data/census/SYNC.json`, `frontend/public/data/census/integrity.json`, `frontend/public/data/census/viewer-metadata.json`, `frontend/public/data/events.json`, `frontend/public/data/geo/README.md`, `frontend/public/data/geo/censos/1869.geojson`, `frontend/public/data/geo/censos/1895.geojson`, `frontend/public/data/geo/censos/1914.geojson`, `frontend/public/data/geo/censos/1947.geojson`, `frontend/public/data/geo/censos/1960.geojson`, `frontend/public/data/geo/censos/1970.geojson`, `frontend/public/data/geo/censos/1980.geojson`, `frontend/public/data/geo/censos/1991.geojson`, `frontend/public/data/geo/censos/2001.geojson`, `frontend/public/data/geo/censos/2010.geojson`, `frontend/public/data/layers.json`, `frontend/public/data/periods.json`, `frontend/public/data/regions.json`, `frontend/public/data/sources.json`.

**Estado:** abierto. Requiere decisión humana sobre derechos/revisión y su traslado acreditado a los insumos. No se cambiaron estados pending por conveniencia.

**Problemas exactos actuales:**

- layers.json: marcador de contenido de revisión /"pending"/
- layers.json[10].license: licencia pendiente o incompleta
- layers.json[11].license: licencia pendiente o incompleta
- layers.json[12].license: licencia pendiente o incompleta
- layers.json[13].license: licencia pendiente o incompleta
- layers.json[14].license: licencia pendiente o incompleta
- periods.json: marcador de contenido de revisión /"pending"/
- periods.json[0].license: licencia pendiente o incompleta
- periods.json[1].license: licencia pendiente o incompleta
- periods.json[2].license: licencia pendiente o incompleta
- periods.json[3].license: licencia pendiente o incompleta
- periods.json[4].license: licencia pendiente o incompleta
- periods.json[5].license: licencia pendiente o incompleta
- periods.json[6].license: licencia pendiente o incompleta
- periods.json[7].license: licencia pendiente o incompleta
- periods.json[8].license: licencia pendiente o incompleta
- periods.json[9].license: licencia pendiente o incompleta
- periods.json[10].license: licencia pendiente o incompleta
- periods.json[11].license: licencia pendiente o incompleta
- periods.json[12].license: licencia pendiente o incompleta
- periods.json[13].license: licencia pendiente o incompleta
- periods.json[14].license: licencia pendiente o incompleta

### component:limites-actuales

**Archivo(s):** `frontend/public/data/geo/referencia/limites-provinciales-actuales.json`.

**Estado:** abierto. Requiere decisión humana sobre derechos/revisión y su traslado acreditado a los insumos. No se cambiaron estados pending por conveniencia.

**Problemas exactos actuales:**

- geo/referencia/limites-provinciales-actuales.json: marcador de contenido de revisión /"pending"/
- geo/referencia/limites-provinciales-actuales.json.license: licencia pendiente o incompleta

### component:jurisdicciones

**Archivo(s):** `frontend/public/data/geo/jurisdicciones/1869.json`, `frontend/public/data/geo/jurisdicciones/1895.json`, `frontend/public/data/geo/jurisdicciones/1947.json`, `frontend/public/data/geo/jurisdicciones/1960.json`, `frontend/public/data/geo/jurisdicciones/1991.json`.

**Estado:** abierto. Requiere decisión humana sobre derechos/revisión y su traslado acreditado a los insumos. No se cambiaron estados pending por conveniencia.

**Problemas exactos actuales:**

- geo/jurisdicciones/1869.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1869.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1895.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1895.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1947.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1947.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1960.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1960.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1991.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1991.json.license: licencia pendiente o incompleta

### component:estados

**Archivo(s):** `frontend/public/data/estados/estados.json`, `frontend/public/data/estados/tiempos.json`.

**Estado:** abierto. Requiere decisión humana sobre derechos/revisión y su traslado acreditado a los insumos. No se cambiaron estados pending por conveniencia.

**Problemas exactos actuales:**

- estados/estados.json: marcador de contenido de revisión /"pending"/
- estados/estados.json.portadores.atribucion-1869.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1895.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1947.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1960.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1991.license: licencia pendiente o incompleta

## Ocho fallos técnicos conocidos

Reproducción inicial: tres suites, 90 casos, 82 correctos y ocho fallos (log conservado). Resultado final: 26 suites, 945/945 correctas.

| Grupo | Corrección | Protección conservada |
|---|---|---|
| Cuatro estados-tiempos | Regeneración de huella y actualización del hash de eventos revisado | Comparación semántica, fechas, reglas, cobertura, rechazo de mutaciones y no escritura de `--check` |
| Un data-integrity NC | Excepción limitada a términos de licencia en `licencia`/`cautela` de citas identificadas con declaración de no reproducción | Nuevo negativo: marcadores en relatos, assets, fuente sin esa condición, IPUMS y otros archivos se siguen detectando |
| Dos fase6j anteriores a E9-D | S04/Morales reparadas en la realidad; caso de fuente desalineada inyectado en memoria | UI sigue avisando de una ficha dañada; informes internos y S47 siguen bloqueando |
| Un fase6j de peticiones | Espera el contorno contemporáneo 2010 realmente usado, mediante fetch desde disco y espera explícita | Ninguna petición a investigación, Georef, 1884 o imágenes; no se añade red externa |

## Cambios de hash editorial

Solo cambian los hashes de `event:6C:virreinato-1776` y `event:6D:h04-mayo`, por sus fichas bibliográficas reparadas y clasificadas. Ambos siguen bloqueados. Delta exacto: [hashes-afectados.json](evidencia/hashes-afectados.json). La huella del archivo de tiempos cambia como trazabilidad de insumo; no equivale a cambiar una fecha ni a aprobar el componente.

## Exclusiones y alcance

Las seis retenciones continúan vigentes y requieren las decisiones D06–D11 del documento principal. No se encontró ninguna dependiente exclusivamente de un fallo técnico que autorizara levantarla sin decisión expresa. En las leyes 14.037 y 23.775 el acceso a textos oficiales ya estaba resuelto por E9-D: resta preparar/revisar la versión y autorizar el cambio de retención.

Se conservan 54 escenas, 144 acontecimientos originales, siete hijos, diez censos, 65 hitos de navegación, cuatro fichas E8-I y epílogo. B16 explicita una unidad sin asociación a capítulo, sin añadir una nueva colocación. Cero aprobaciones y declaración pública vacía.

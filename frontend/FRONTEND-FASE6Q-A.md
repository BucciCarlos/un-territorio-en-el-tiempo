# Fase 6Q-A — Base segura y arquitectura temporal

Fecha: 15 de octubre de 2026. **6Q-A solamente; detenerse aquí y esperar revisión del autor.** No se implementaron 6Q-B/C/D, no se sustituyeron los visores, no se integró contenido nuevo al paquete del navegador y no se publicaron recursos. Los módulos nuevos son una base comprobable, todavía desconectada de `App`.

## 1. Git y preservación de las investigaciones

| Referencia | Estado verificado |
|---|---|
| Directorio original | `/home/bucci/Proyectos/contarcondatos2`, rama `main` |
| HEAD inicial | `37ff67cd508e26c6b3fd03938f4d2adf964c10b6` |
| Únicos pendientes iniciales | Carpetas 6R y 6S sin versionar; ningún cambio de frontend |
| Commit 6R | `8a9d94740b56648cb077cbfe2206e9eab825d722` — 11 archivos, exclusivamente 6R |
| Commit 6S | `62db0941bb79c23028db1c8eaa1b3a228c66ae8b` — 20 archivos, exclusivamente 6S |
| HEAD de partida de 6Q | `62db0941bb79c23028db1c8eaa1b3a228c66ae8b` |
| Rama / worktree experimental | `fase-6q` / `/home/bucci/Proyectos/contarcondatos2-6q` |

Los informes finales, sus validadores y las tablas estaban presentes. Varias sesiones de herramientas seguían abiertas en el proyecto; no se detectaron descriptores sobre 6R/6S. Se fijaron las huellas de los 65 archivos iniciales, se compararon después de la inspección y de la reproducción: ningún contenido cambió. Esto acredita estabilidad durante la observación; no permite afirmar que los procesos ajenos hayan terminado internamente.

**Incidencia de derechos resuelta antes de versionar:** Git habría incluido PNG, HTML, OCR y otras copias de consulta de 6S que no estaban cubiertas por las exclusiones generales de PDF/XLSX. Se detuvo el staging amplio y se agregó exclusivamente en 6S un `.gitignore` que excluye `evidencias/*`, excepto los dos registros propios de adquisición. `VERSIONADO.md` documenta el motivo y la recuperación. Se preservaron URL, tamaños y SHA-256 en los manifiestos; no se borró ninguna copia local ni se forzó ningún archivo ignorado. Los CSV de 6S conservan CRLF emitido por Python; el chequeo de espacios se ejecutó reconociendo CR al final de línea, sin cambiar datos ni validadores.

Antes de ambos commits se revisaron los nombres preparados y su alcance exclusivo. No hubo commits posteriores en `main`, ni push, merge o despliegues. El frontend original permaneció sin modificaciones.

## 2. Investigación revisada y validación de la base

- **6R:** 30 acontecimientos, 8 emplazamientos, 5 relaciones, 8 expediciones y 36 entradas bibliográficas. `validar-6r.py` pasó. Cuatro estados Barco I → II → III → Santiago sin coordenadas defendibles; un punto arqueológico candidato de Sancti Spiritus con datum sin cerrar. El nombre del GeoJSON no lo convierte en geometría aprobada.
- **6S:** `construir_csv.py` reprodujo los seis CSV sin diferencia de contenido. `validar.py` pasó con 63 fuentes, 48 entidades, 37 acontecimientos, 31 relaciones, 15 ventanas y 15 candidatos: 0 A, 6 B, 7 C, 2 D. Pasaron cuatro pruebas negativas y consultas de fechas; la consulta de 1814-10-08 distingue norma diaria, entidades de contexto y ausencia de geometrías. Cero polígonos aprobados.
- **6G:** mantiene escenas maestras, hilo anidado de Malvinas, asociaciones y equivalencias; no se vuelve a sumar un mismo acontecimiento por aparecer en distintos paquetes.
- **6I:** cámara y precisión separadas del sitio del hecho; sus puntos no permiten automáticamente marcadores. No heredar un ancla de escena a sus acontecimientos.
- **6K/6L:** correcciones y exclusiones independientes por unidad; s13 y las demás exclusiones no se rehabilitan. Grupo A no significa aprobación; padre aprobado no aprueba hijos.
- **6N/6O y 6P:** sin nueva secuencia de fronteras ni manchas indígenas respaldadas; Colton sólo documental, Aguadita sin ubicación, 1884 excluida y derechos por ejemplar. Prevalece el guard efectivo de 6P.

La validación completa de 6S se ejecutó en el original, con sus 38 evidencias locales. **En un checkout sin las copias excluidas, ese validador falla por ausencia de documentos.** No se rebajó su exigencia ni se ejecutó allí para sobrescribir el manifiesto con un inventario incompleto. Ver `research/ampliacion-concurso/6S-jurisdicciones-historicas/VERSIONADO.md`: recuperar/cotejar los binarios y derivados antes de repetirlo. Los CSV y `consultar_fecha.py` sí quedan disponibles en el worktree sin esas descargas.

## 3. Diagnóstico de los dos visores

| Área | Implementación actual | Consecuencia para 6Q |
|---|---|---|
| Selección de experiencia | `src/App.tsx`, `Atlas`: devuelve alternativamente `Story` o `CensusAtlas` | Desmonta componente, SVG y cámara al cambiar de modo |
| Historia | `story/Story.tsx`, `StoryMap.tsx`, `Rail`, `Hud`, `Drawer` | Posee índice, foco, cajón, preferencias, estado cultural y hash `#h=…[&e=…]` |
| Censo | `CensusAtlas` en `App`, `MapCanvas`, `Timeline`, `Panel`, `atlasReducer` | Posee período, unidades, recorrido guiado/libre, foco y hash `#p=…` separados |
| Motor | Ambos: React 18, SVG, `d3-geo`, `d3-selection`, `d3-zoom` | No hace falta introducir Leaflet, MapLibre ni cambiar de proyección |
| Cámara histórica | `story/camera.ts`, `frames.ts`, `StoryMap` | Vuelos, encuadres, márgenes, cámara libre, teclado y movimiento reducido reutilizables |
| Cámara censal | `MapCanvas`, `map/projection.ts` | Zoom, ajuste a unidades y conservación relativa de vista; hay que expresar sus solicitudes con la cámara común |
| Geometrías | `GeometryStore`, `useLayerGeometries`, validadores y `prepareForD3` | Carga diferida, abortos, rechazo de respuestas obsoletas y LRU de cortes listos ya existen |
| Estadística | `domain/census.ts`, selectores, leyenda y fichas de unidades | Mantener flags, advertencias, identificadores propios de cada corte y rótulos de reconstrucción |
| Historia sin polígonos | `buildScenes`, eventos, fuentes, recursos y anclas 6I | Ya hay lectura documental; no exige llenar el mapa con un polígono |
| Malvinas | Escenas y pasos en el capítulo 7, `highlightMalvinas`, avisos de guerra y salto | Mantener hilo, pausa, avisos y foco; el resaltado no adjudica soberanía |
| Cultura | `champions.ts`, `Champions.tsx`, estado de lectura del cajón | Tres estrellas en pantalla, progresivas por lectura, independientes de zoom y geografía |
| Límites actuales | Referencia provincial aparte; `provincesUser` conserva elección | Hoy `buildScenes` los propone encendidos en cap-6. El nuevo propietario deberá usar su estado común inicialmente falso en lugar de reactivar ese valor al cambiar de escena |
| Publicación | Inventario, hashes y selección 6P; validadores en carga y compilación | El visor futuro consume el paquete filtrado, sin descargar el universo de revisión y ocultarlo después |

Los comentarios antiguos de `story/layers.ts` todavía describen desaparición de manchas; el comportamiento y los validadores actuales de 6P la prohíben. Para esta arquitectura se siguió el código efectivo y sus tests, sin limpiar archivos ajenos a la fase.

## 4. Decisión para una sola instancia cartográfica

El enfoque de menor riesgo es conservar **D3/SVG y la cámara de `StoryMap`**, y extraer/reutilizar el trazado e interacción censales de `MapCanvas`. La integración se hará en 6Q-B, sin montar un SVG censal dentro de otro SVG ni conservar dos mapas ocultos.

```text
Propietario persistente del atlas
  ├─ TemporalState + TimelineEntry seleccionada
  ├─ adaptadores de escenas, acontecimientos y cortes
  ├─ proveedores de capas → plan con procedencia y vigencia
  ├─ GeometryStore único → validación → prepareForD3
  ├─ una superficie SVG / una proyección / un d3-zoom / una cámara
  │    ├─ contexto de referencia
  │    ├─ capas históricas utilizables para la fecha
  │    ├─ puntos y rutas individualmente respaldados
  │    ├─ grupo censal interactivo del corte elegido
  │    └─ referencia actual independiente y opcional
  └─ paneles, fuentes, leyendas y lectura cultural
```

No poner una `key` de escena, año o modo en el propietario del mapa. Mantener el `GeometryStore` y el controlador de cámara por encima de los paneles que cambien. La selección temporal actualiza capas y narración. **Entrar en un censo conserva la transformación; enfocar una unidad o pedir un encuadre son comandos explícitos.** Una navegación guiada histórica puede solicitar un vuelo existente; el cambio de experiencia por sí solo no resetea zoom/cámara.

Reutilizar `camera.fitBounds`, `focusTransform`, márgenes medidos y movimiento reducido. Si cambia el tamaño o la composición, conservar la vista usando `toView/fromView` con una proyección estable; un `{k,x,y}` aislado no basta si se cambia de proyección. Trasladar selección/hover de unidades, tooltip, fichas y sus accesos por teclado a grupos del mismo SVG, manteniendo los IDs del corte; no suponer continuidad de una unidad entre censos.

Malvinas conserva su hilo y sus pasos sensibles, acceso directo y leyenda jurídica. Campeones conserva lectura, histéresis, índice y estrellas del panel; no se transforma en marcadores ni se enciende por elegir un año posterior a 1978. La cultura sigue siendo opcional. La referencia actual comienza apagada y su elección no depende de activar ninguna capa indígena o jurisdiccional.

Rendimiento: pedir sólo el contexto y las capas necesarias del plan; conservar el límite LRU y los abortos de `GeometryStore`, cachear paths por geometría/proyección y usar transformaciones para zoom. Cada respuesta debe corresponder a la revisión y a su ID, nunca a «la última descarga terminada». Al faltar geometría, retirar el grupo histórico anterior: conservar cámara/contexto no significa mantener una frontera de otra fecha.

Móvil/accesibilidad: reutilizar medición de insets y hoja inferior; un único título/descripcion accesible del mapa, navegación temporal por teclado, anuncio al cambiar de selección, foco que vuelve al control que abrió la ficha, listado de unidades alternativo, fuentes/leyendas legibles y sin depender sólo de color. Probar solapamiento de estrellas, chips, controles y cajón en anchos existentes. La reestructuración visual de esos controles queda fuera de 6Q-A.

## 5. Modelo implementado

Todos los archivos nuevos están en `frontend/src/temporal/`; no tienen efectos laterales, peticiones de red ni imports desde `App`.

| Archivo | Responsabilidad |
|---|---|
| `model.ts` | Acontecimiento, entidad territorial, asiento, relación, fuente, geometría, precisión, publicación, capas y entradas temporales discriminadas |
| `time.ts` | Fechas parciales, límites de incertidumbre, intervalos inclusivos, orden y consulta `outside/possible/within/unknown` |
| `adapters.ts` | Lectura de escenas efectivas, acontecimientos existentes y metadatos de los diez cortes; orden temporal técnico |
| `state.ts` | Selección común y revisión, cámara, última escena, unidad, referencia actual y lectura cultural persistentes |
| `validate.ts` | IDs y referencias, tiempos, fuentes, restricciones de representación, continuidad sin operaciones espaciales, separación de capas y rechazo de aprobaciones nuevas |
| `layers.ts` | Consulta y plan puro de revisión; contrato asíncrono cancelable `LayerProvider`, sin cargador nuevo |
| `tests/temporal.test.ts` | Pruebas positivas, negativas, datos reales y conservación de estado |

`TemporalDate` conserva etiqueta y precisión. Un año da un rango posible enero–diciembre, nunca una afirmación sobre el 1 de enero. `parseDate` acepta formatos estructurados; rechaza días inválidos y frases. Un adaptador narrativo conserva una frase incierta como `unknown`, sin extraerle un año por expresión regular. Se admiten años negativos documentales, sin año cero; se convierten a numeración astronómica para calcular bisiestos. Esto es una convención computacional proléptica, no una conversión de calendarios históricos: una datación que requiera otra convención debe conservar su reserva.

`TemporalEvidence` separa **fecha del acontecimiento, fecha jurídica, efecto, intervalo de escena, etapa de entidad, intervalo de relación, referencia censal, vigencia geométrica y fecha documental**. Un límite vacío es desconocido: sólo `openStart/openEnd` explícitos lo convierten en intervalo abierto. El campo `basis` exige explicar el respaldo del intervalo.

`Representation` permite `none` con motivo/documentos, región contextual, punto histórico o geometría verificada. Las dos entidades distinguen territorio y asiento; los asientos pueden compartir un grupo de continuidad sin compartir coordenada. Una relación conserva tipo de origen, descripción, continuidad del origen y referencias; permite ciclos institucionales y un acontecimiento no identificado (`null`) sin fabricar uno. `spatialOperation` sólo acepta `none`.

Las entradas de la cronología distinguen escena, acontecimiento, censo y cultura. Los diez censos conservan su año de referencia y la ruta original, fuentes/licencia y lista de advertencias; **su geometría no recibe vigencia política**. Los adaptadores no leen geometrías ni convierten anclas de cámara en representación del acontecimiento.

Los intervalos de escena no se deducen de `dateLine`: `adaptScene` acepta un intervalo estructurado explícito o conserva tiempo desconocido. En 6Q-B deben declararse y revisar las correspondencias desde 6G/6L y las ventanas 6S; no tomar fechas de chips como límites de toda la escena. `orderTimeline` ordena por inicio posible y conserva empates: es una utilidad técnica, no sustituye la secuencia pedagógica de `buildScenes`, el anidamiento ni los avisos de Malvinas. Las entradas sin fecha quedan explícitamente sin ordenar por una fecha supuesta.

## 6. Contratos geográficos y publicación

Hay ocho interfaces independientes: `HistoricalBoundaryLayer`, `NominalJurisdictionLayer`, `DocumentedControlLayer`, `IndigenousPresenceLayer`, `SettlementsLayer`, `ExpeditionsRelocationsLayer`, `CensusDivisionsLayer` y `CurrentReferenceLayer`. Cada una declara evidencia y localizador, licencia, fechas, precisión/datum/error conocido o `null`, qué representa y qué no, geometrías, registros asociados y disponibilidad para publicación. La referencia censal es obligatoria en su interfaz específica.

`GeometryRecord` separa recurso de registro histórico, tipo geométrico, rol, calidad, vigencia e interpretación. Una geometría censal sólo sirve a una capa censal. Una región contextual sólo se muestra como contexto advertido; no es un polígono de frontera. Un punto histórico necesita comprobación específica; un candidato no se vuelve utilizable por contener números. La validez temporal de la geometría se comprueba por separado de la escena o la norma.

`planLayers` selecciona únicamente el censo elegido. En las capas históricas exige estar **dentro con certeza** de la vigencia, no una mera intersección posible con un año incierto. Si faltan geometría/certeza, produce `narrative-only` con su explicación. Los límites actuales dependen sólo de la elección independiente. La consulta incluye revisión para que el consumidor descarte respuestas atrasadas; la implementación de carga y dibujo queda para 6Q-B.

**Los adaptadores producen `pending` o `excluded`, siempre `publicable=false`.** El modelo de trabajo de 6Q-A no crea estados aprobados ni un segundo registro: conserva IDs de unidad 6P para la conexión posterior. El plan de revisión devuelve vacío para modo público. Para usar esta arquitectura con una compilación pública en una etapa posterior, el proveedor debe consumir exclusivamente el paquete compuesto y verificado por 6P; no cambiar el flag local para habilitarlo. La revisión técnica de la geometría, la licencia y la aprobación humana siguen siendo decisiones distintas.

No se tocaron `content/aprobaciones.json`, inventario, hashes, filtros, Vite, validadores previos ni archivos de `public/data`. No se copió ninguna investigación nueva a `public/`. Las manchas de diseño, los excluidos y los recursos insuficientes siguen bajo las restricciones de 6P.

## 7. Integración prevista de 6R y 6S

Los CSV se consumirán en una etapa autorizada, conservando los IDs de origen con espacio de nombres (`6R:…`, `6S:…`); una fuente `S01` de distintos paquetes nunca es la misma por coincidencia de nombre. No hay importación automática ni deduplicación histórica por similitud de título.

| Insumo | Mapeo previsto al contrato |
|---|---|
| 6R `cronologia-fundaciones.csv` | `id/type/start/end/precision` → evento y tiempo; `source_ids/source_passage/uncertainty` → evidencia/reservas. No evaluar la cadena `false` como booleano verdadero |
| 6R `emplazamientos-historicos.csv` | `settlement_id/phase` → asiento con etapa; `modern_reference` sólo contextual; `lat/lon` vacíos → `representation:none` |
| 6R `relaciones-y-traslados.csv` | extremos → relación; `date`, `kind`, `itinerary_documented`, reservas → fechas/tipo de origen/descripción; sin trayecto geométrico |
| 6R `expediciones-documentadas.csv` | período, actores, región y resultado → hechos/narración con fuentes; no convertir `origin/region` en ruta |
| 6R fuentes y GeoJSON | fuentes y licencia por uso; Sancti Spiritus permanece candidato, no `historical-point` verificado mientras falte datum y decisión humana |
| 6S `entidades-historicas.csv` | `id/tipo/nombre_historico` → entidad; creación/transformación → etapa documentada, no extinción inferida; autoridad/sede/controversias → síntesis y límites |
| 6S `cronologia-jurisdicciones.csv` | fecha jurídica/histórica → campo correspondiente según tipo; no llenar `effectiveDate` si no está documentada; geometría vacía sigue vacía |
| 6S `transformaciones-territoriales.csv` | `acontecimiento_id`, extremos, `tipo_relacion`, `origen_continua` → relación y continuidad; `operacion_geometrica=ninguna` se conserva |
| 6S `matriz-temporal-capas.csv` | ventanas inclusivas de selección narrativa, no padrón exhaustivo de entidades ni vigencia geométrica |
| 6S candidatos y fuentes | catálogo documental, fecha de producción separada de período representado, localizador y derechos; **ninguno se registra como geometría verificada** |

Prioridades narrativas sin investigación nueva: secuencia de asientos 1550–1553; exploraciones como acontecimientos sin itinerario; Tucumán/Charcas y virreinatos; ordenanza 1782 frente a revisión 1783; separaciones 1813–1814; autonomías y dependencias; BA/Confederación y organización nacional. La presencia indígena documentada mantiene su intervalo propio y no desaparece por crear una jurisdicción colonial. Donde la evidencia sea sólo textual, conservar texto y documento. ER 1862 y decreto 1814 siguen como futuros pilotos de reconstrucción, con derechos, topónimos, segmentos y validación pendientes.

## 8. Geometrías faltantes

Ausencia de geometría es un estado válido, no un error que deba rellenarse. Una ficha puede llevar fecha, fuentes, relaciones, documentos y reservas sin mapa político. Un nombre regional no produce un polígono y la distancia entre dos ciudades no produce coordenadas. El encuadre orienta, sin convertirse en ubicación histórica.

Los tests usan cuatro asientos sintéticos sin coordenadas y tres traslados para demostrar el contrato; no publican ni importan los cuatro estados de 6R. El único GeoJSON candidato de esa investigación permanece en investigación, y los 15 candidatos de 6S no se añaden al mapa. No se generaron puntos, polígonos, rutas ni interpolaciones para completar transiciones.

## 9. Archivos y verificación

Cambios de 6Q-A: los seis módulos `src/temporal/{model,time,adapters,state,validate,layers}.ts`, `tests/temporal.test.ts` y este informe. Ningún componente antiguo fue modificado ni eliminado. No hay nuevas dependencias ni cambios de lockfile. Se copió localmente `node_modules` existente al worktree (ignorado) para evitar instalaciones/red.

Entorno: Node **18.19.1**, TypeScript y Vitest del lockfile existente; Google Chrome headless del equipo. El sandbox de comandos no pudo iniciar por `bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`; se ejecutaron las operaciones locales autorizadas fuera de ese sandbox. Esto no es un fallo del proyecto.

| Comprobación | Resultado |
|---|---|
| TypeScript estricto (`npm run typecheck`) | OK |
| Tests nuevos (`npm test -- tests/temporal.test.ts`) | **47/47** |
| Suite completa / build / inspector (`npm run verify`) | **426 tests / 15 archivos**, build de revisión e inspector OK |
| Comparación con `frontend/dist` previo del original | 39/39 archivos idénticos byte a byte, rutas y SHA-256 incluidos |
| `events:check`, `narrative:check`, `corrections:check`, `resources:check`, `provincias:check`, `editorial:check` | OK, sin regenerar paquetes |
| E2E 6P | **30/30**, incluidas compilación pública sintética aislada y pruebas negativas de fugas |
| E2E 6M | **110/110** |
| E2E Campeones | **34/34** |
| E2E censal 4A / 5A | **35/35** / **46/46** |
| Registro real `publish:check` | **BLOQUEADO**, código **1**, cero aprobaciones; faltan componente censal, escena y declaración pública |
| SHA-256 de aprobaciones antes/después | `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`, sin cambios |
| `sync:check` adicional | **FALLO PREEXISTENTE**, reproducido con la misma salida en main original y worktree: marcador restringido en sources y categoría inesperada de los diez cortes |

El fallo de sincronización no se ocultó ni se corrigió fuera de alcance. Los paquetes que efectivamente consume el frontend pasan los tests de integridad y el inspector de distribución; no se debe ejecutar `sync` para regenerarlos a ciegas. La suite existente emite advertencias React sobre actualizaciones de `StoryMap` sin `act`; no afectan el resultado y no se tocaron esos tests. Los E2E comprueban Chrome headless, no Safari/Firefox ni dispositivos físicos.

Los logs y JSON de esta ejecución se dejaron en `/tmp/6qa-*`; son evidencia local temporal, no material necesario para reconstruir el checkout. Los scripts y pruebas versionados permiten repetir las verificaciones.

## 10. Riesgos y límites para 6Q-B

1. **Vida del mapa y cámara:** extraer grupos SVG sin duplicar `d3-zoom` ni cambiar de proyección; no aplicar automáticamente un encuadre censal al entrar. Probar que el mismo nodo SVG sobrevive historia → censo → historia.
2. **Fechas y guion:** completar intervalos estructurados desde evidencia ya disponible, preservando incertidumbre, secuencia 6G/6L y los pasos sensibles de Malvinas. No convertir fechas visibles en vigencias políticas.
3. **Referencia actual:** el antiguo default de cap-6 no debe sobreescribir `currentReferenceEnabled=false`; compartir la preferencia sin encender otras capas.
4. **Publicación:** los adaptadores 6Q-A son de revisión. La futura conexión pública debe resolver dependencias y unidades sólo con el compositor 6P; contenido nuevo necesita inventario y revisión humana propios, no heredar aprobaciones.
5. **Documentos y geometrías:** faltan evidencias descargadas en un checkout nuevo por diseño de derechos; ninguna ausencia habilita sustitución geométrica. La reconstrucción de 6S y el datum de Sancti Spiritus siguen pendientes.
6. **Censos:** respetar advertencias, componente insular, IDs no estables, selección y tooltip accesibles, caché/abortos y flags de aproximación. Resolver en su propia tarea la deuda de `sync:check` antes de regenerar el paquete de origen.
7. **Móvil y cultura:** preservar márgenes y lectura progresiva de estrellas; distinguir cambio del año principal de la posición de lectura cultural. Mantener gates de guerra y foco de retorno.

## 11. Commit local de 6Q-A

El commit de esta entrega se identifica sin ambigüedad en la rama con:

```sh
git log -1 --format='%H %s' fase-6q -- frontend/src/temporal/model.ts
```

Ese hash se comunica también en el cierre de la sesión. Se usa una referencia reproducible aquí porque un commit no puede contener literalmente su propio SHA-1 final. La base de la rama y los dos commits de investigación sí están fijados arriba. El commit se crea sólo tras cerrar las verificaciones y revisar los ocho archivos de esta fase; no se añade contenido de investigación nuevamente ni archivos temporales.

## 12. Continuación en otra sesión

```sh
cd /home/bucci/Proyectos/contarcondatos2-6q
git branch --show-current       # fase-6q
git status --short              # limpio al cierre
git log -4 --oneline
cd frontend
npm run typecheck
npm test -- tests/temporal.test.ts
npm run verify
npm run publish:check           # código 1 esperado mientras no apruebe el autor
```

Si no existen dependencias locales, reinstalarlas desde el lockfile con `npm ci`; la copia local no se versiona. Para revisar interfaz: `node scripts/serve-dist.mjs 4391` y abrir `http://localhost:4391/`. Para repetir E2E: `BASE_URL=http://localhost:4391/ npm run e2e:fase6p` (y `e2e:fase6m`, `e2e:campeones`, `e2e`, `e2e:fase5a`). Reportes opcionales con `REPORT_JSON=/tmp/...`.

Leer primero este informe, los seis módulos, `FRONTEND-FASE6P.md` y los contratos de consumo de 6I/6S. El siguiente paso técnico propuesto es conservar la superficie histórica montada y adaptar un grupo censal a su cámara, con un E2E de identidad de SVG y conservación de estado; **sólo después de revisión y autorización de 6Q-B**. No hay ninguna implementación de ese paso en esta entrega.

# E19-F6C — Optimización focalizada y cierre de rendimiento

Trabajo del 30–31 de octubre de 2026. Repositorio canónico `/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05`.

**Dictamen: optimizaciones focalizadas y validación funcional completadas. Lista para revisión del autor; consolidación estable condicionada a resolver o aceptar la reserva de memoria y el límite de comparabilidad con E18. No se declara E19 estable ni cumplido integralmente el presupuesto del 10 %.**

## 1. Preservación anterior a las optimizaciones

Se verificaron rama `rescate/e19-interrumpido-20261030`, HEAD de recuperación `40a2915fbff9a76e4cf393c0ba7ffc08745d0c81`, tag E18 y su commit pelado `601705a7e7a24a34ec0a49009b99a9c7c41a357b`, un solo worktree y espacio suficiente (22 GB disponibles). Los agentes anteriores estaban completados. La comprobación posterior con visibilidad del host encontró un servidor de desarrollo preexistente, conservado y no usado en los ensayos; no había descriptores de escritura abiertos en el repositorio. Los hashes congelados permiten contrastar también cambios efectivos, no solo procesos.

Estado inicial: 28 archivos rastreados modificados y 656 nuevos (684 rutas; 109046879 bytes), incluidas 170 PNG originales y 428 JPEG posteriores de F6B. Ningún archivo inicial se eliminó.

Respaldo externo nuevo: `/home/bucci/respaldos/E19-F6C-preopt-20261030-231704`, **536395554 bytes**. Incluye `HEAD.tar` (árbol rastreado del checkpoint anterior), `cambios.tar` (las 684 rutas modificadas/nuevas), parche binario, estado Git, manifiesto de rutas/tamaños/SHA-256 y `SHA256SUMS`. Se leyeron y verificaron 684/684 miembros del archivo de cambios. Se contrastaron E19-P, E19-VR y FORMATO dentro de HEAD.tar. Restauración no destructiva de Story, prueba F6A, informe F6B, matriz anual y una captura original en `/tmp/e19-f6c-restauracion-d0hs4e8s`: hashes y permisos correctos. Los respaldos anteriores permanecen intactos.

Solo después se creó el commit local autorizado:

`6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b` — `checkpoint(e19): preservar F6A y F6B antes de optimizar rendimiento`.

Se revisaron e incorporaron 101 rutas explícitas: código, pruebas, matrices, informes, scripts/resultados reproducibles y 15 capturas representativas de la entrega F6B. Escaneo de patrones identificables de claves privadas/tokens: sin coincidencias. No se incluyeron transcripciones, dependencias, cachés, compilaciones ni las 170 capturas originales. Permanecieron 583 capturas fuera del commit (170 originales +413 JPEG posteriores); todas quedaron también en el respaldo. La operación no pretendió limpiar el árbol. No se hizo tag estable, push, merge ni despliegue.

Evidencia: [preservation.json](evidencia/f6c/preservation.json), [integridad.json](evidencia/f6c/integridad.json), [procesos.json](evidencia/f6c/procesos.json).

## 2. Regresiones reproducidas y costo medido

Se conservaron las mediciones F6B (+29,0 % DOM y +11,2 % memoria en atribuciones; +12,7 % tiempo en traslados). Se reutilizaron sus builds E18/F6B e instrumento, con el mismo Chrome, máquina, parámetros de resolución/movimiento reducido, contextos limpios y cachés controladas. El control posterior de cámara distingue la comparabilidad plena F6B/optimizado de las diferencias funcionales y de márgenes frente a E18 (sección 4). Los ensayos principales no se solaparon con pruebas, builds, capturas o perfiles CPU propios.

Primera reproducción F6C, diez contextos independientes por versión/escenario y doce cambios por contexto: atribuciones 25,4→30,3 ms p95 DOM (+19,3 %); memoria 13,37→14,86 MiB (+11,2 %). Traslados 21,9→25,0 ms (+14,2 %), con intervalo bootstrap descriptivo de diferencia aproximadamente −3,0 % a +21,8 %. El tamaño del efecto temporal fluctúa; no se adopta un resultado aislado favorable.

Perfiles CPU separados: 40 transiciones por versión/caso afectado. Se observaron costo de layout (`getBoundingClientRect`), resolución parcial/copias y preparación de trazados. El perfil apuntó también a renderizados repetidos de la regla. Sus tiempos y heap con profiler no certifican el presupuesto.

La carga funcional no es idéntica entre E18 y E19: en s14 E18 no dibuja atribución y E19 conserva tres grupos parciales. En el perfil de ese caso había 875→1010 nodos DOM; en traslados 874→948. E19 también integra más registros y evidencia indígena por fecha. Esto se declara sin sustituir el escenario original. Los 18 archivos de geometría comparados son idénticos; entre F6B y optimizado son idénticos todos los datos y el CSS.

Fuentes: [reproduccion.json](evidencia/f6c/reproduccion.json), [reproduccion-resumen.json](evidencia/f6c/reproduccion-resumen.json), [perfiles.json](evidencia/f6c/perfiles.json) y perfiles CPU adyacentes. El bootstrap remuestrea contextos completos, no trata doce cambios del mismo contexto como doce réplicas independientes.

## 3. Dos correcciones mínimas comprobadas

### Identidad del conjunto dibujable

`s14` y `s15` consultan el mismo intervalo y dibujan los mismos grupos. Cada resolución parcial producía un objeto nuevo, del que se obtenía un Set nuevo. Esto invalidaba los trazados en StoryMap y la comparación de límites actuales aun con igual contenido.

`Story.tsx` obtiene una clave canónica del conjunto ordenado y conserva el Set mientras sus miembros sean iguales. La consulta temporal sigue resolviéndose; no se almacena un resultado por año. Un documento o proyección diferente sigue invalidando sus trazados. Se distinguen `null` (legado completo) y conjunto vacío (ningún grupo). Fecha, avisos, supresiones y sustitución de sedes conservan sus entradas actuales.

Regresión reproducida antes de corregir: se construían 2 trazados en vez de 1 al pasar s14→s15. Corregida: reutilización, cambio 1874, supresión 1982, cambio de portador 1895 y regreso al estado original pasan como pruebas ordinarias.

La comparación intermedia completa se conserva: atribuciones E18/F6B/primera corrección 23,6/29,4/28,0 ms. La primera corrección mejoró el caso pero no cumplió sola el objetivo (+18,6 % frente a E18).

### Renderizados redundantes de la regla

Los cambios de cámara/disposición de Story volvían a renderizar Rail sin modificar sus entradas, selección o callback. También ocurría al cambiar solo el año dentro de una escena. La prueba anterior a la corrección registró 390→455 llamadas al glifo: 65 renderizados adicionales para la misma regla.

`Rail.tsx` envuelve el forwardRef existente en `memo`, con comparación normal de props de React. No se reemplaza ningún evento, ref ni estado interno. Al cambiar entradas, selección o callback se actualiza; el cambio de año que deja esas props iguales no reconstruye la regla. La prueba verifica también clic y actualización de aria-checked en la nueva selección.

Ambas regresiones se comprobaron fallando antes y pasando después, sin `it.fails`. No se alteraron expectativas históricas para obtener verde.

## 4. Comparación definitiva y variabilidad

La serie definitiva comprende **192 contextos independientes y 2304 transiciones**: escritorio, diez repeticiones por escenario/versión; cada móvil, seis repeticiones de atribuciones y traslados por versión. Cada contexto realiza doce cambios. Orden rotativo/invertido; Chrome 156.0.8078.79 en la misma máquina, DPR 1, movimiento reducido y caché de red desactivada. Los móviles son emulados en la misma máquina; no son mediciones de teléfonos físicos.

Los siguientes valores son p95 observados. Heap en MiB tras doble GC. Las cifras E18 se conservan como comparación de versiones completas con sus diferencias funcionales y de márgenes.

| Resolución / escenario | DOM E18 (ms) | DOM F6B (ms) | DOM optimizado (ms) | Δ frente E18 | Heap E18 / F6B / optimizado (MiB) | Δ heap frente E18 |
|---|---:|---:|---:|---:|---:|---:|
| 1366×850 / ciudades | 24,7 | 24,0 | 19,9 | -19,4 % | 13,17 / 13,64 / 13,61 | +3,3 % |
| 1366×850 / atribucion | 23,2 | 29,4 | 25,0 | +7,8 % | 13,36 / 14,86 / 14,92 | +11,6 % |
| 1366×850 / censo | 168,6 | 175,9 | 150,8 | -10,6 % | 23,81 / 24,48 / 24,45 | +2,7 % |
| 1366×850 / traslados | 21,1 | 22,3 | 19,3 | -8,5 % | 13,20 / 13,74 / 13,69 | +3,8 % |
| 360×640 / atribucion | 33,2 | 38,7 | 31,2 | -6,0 % | 13,51 / 14,96 / 14,81 | +9,6 % |
| 360×640 / traslados | 19,1 | 20,6 | 16,8 | -12,0 % | 13,34 / 13,87 / 13,81 | +3,5 % |
| 390×844 / atribucion | 35,5 | 39,0 | 33,3 | -6,2 % | 13,51 / 14,99 / 14,92 | +10,4 % |
| 390×844 / traslados | 17,1 | 20,0 | 17,7 | +3,5 % | 13,35 / 13,87 / 13,83 | +3,6 % |

Los ocho controles temporales definitivos quedan dentro del objetivo por su estimación puntual. En escritorio, el primer cuadro que confirma la identidad temporal (E18/F6B/optimizado) fue: ciudades 24,7/24,0/19,9 ms; atribuciones 23,2/28,4/25,0 ms; censo 62,8/66,2/64,0 ms; traslados 21,1/22,3/19,3 ms. El asentamiento DOM es distinto de pintura GPU o rasterización; no se afirma haber medido esas métricas.

En atribuciones de escritorio, el tiempo medio de JavaScript baja 15,54→12,17 ms por cambio (−21,7 % frente a F6B); en traslados 10,30→8,33 ms (−19,1 %). Las mejoras corresponden a representaciones y encuadres idénticos entre F6B y optimizado.

**Variabilidad y límite del presupuesto:** el bootstrap por contextos sitúa la diferencia de p95 DOM optimizado/E18 en atribuciones de escritorio aproximadamente entre +3,3 % y +11,6 % (intervalo descriptivo del 95 %). Su estimación puntual +7,8 % cumple, pero no garantiza un techo estadístico estricto del 10 %. Los intervalos de atribuciones móviles quedan por debajo de cero; traslados 390×844 llega aproximadamente a +9,7 %. Los p95 de heap se basan solo en diez o seis muestras y coinciden con sus máximos: no tienen precisión de una muestra masiva. Los valores crudos y p95 por repetición se conservan, sin seleccionar la ronda más favorable.

**Comparabilidad de cámaras:** el control posterior compara las mismas selecciones iniciales, destino y regreso en tres resoluciones. F6B/optimizado: 18 estados observados idénticos en consulta, cámara, márgenes, transformación, grupos, ciudades y vínculos. E18 difiere por márgenes de la interfaz ya corregidos en F6B: por ejemplo, reserva inferior de 130→156 px en escritorio, y cambios móviles por HUD/dock/reserva de créditos. No se alteró la cámara para favorecer cifras. Por ello los cocientes E18/E19 no aíslan un costo cartográfico con encuadre idéntico; las mejoras causales F6B→optimizado sí se miden con ese control. No se certifica cumplimiento integral del presupuesto 10 % como comparación estrictamente equivalente con E18.

Evidencias: [rendimiento-resumen.json](evidencia/f6c/rendimiento-resumen.json), los tres `comparacion-final-*.json`, [comparabilidad.json](evidencia/f6c/comparabilidad.json), [entorno-final.json](evidencia/f6c/entorno-final.json) y [mediciones-runs.json](evidencia/f6c/mediciones-runs.json).

## 5. Memoria y recursos

La memoria de atribuciones permanece fuera del objetivo en escritorio: **14,918 frente a 13,363 MiB, +11,6 %** (≈1,55 MiB adicionales). En 390×844: 14,919 frente a 13,513 MiB, +10,4 %. En 360×640 queda en +9,6 %. La optimización no se presenta como una reducción estructural de memoria: el máximo de escritorio aumentó unos 0,058 MiB frente a F6B (≈0,4 %), mientras los máximos móviles bajaron ligeramente. No se creó una caché acumulativa por año o proyección.

Se realizaron controles separados que no sustituyen los p95 originales:

1. **Carga residente, cinco contextos por versión.** Medianas del mismo s14 antes/después de visitar censo 1869 y regresar: E18 12,428→16,050 MiB; F6B 14,262→16,613; optimizado 13,895→16,603. La brecha E18/optimizado baja de 1,467 a 0,553 MiB al igualar la carga del censo: explica aproximadamente 0,914 MiB por recursos que E19 necesita ya en s14. No se elimina esa atribución para reducir heap.
2. **Snapshots locales tras doce cambios, sin incluirlos en el repositorio.** En E18 no hay documento de atribución activo en s14; en optimizado hay **una sola copia**, no dos. Los subgrafos propios de `features` y `arcos` suman aproximadamente 776120 bytes (0,74 MiB). Asentamientos +organizaciones pasan de 65212 a 143436 bytes de subgrafos propios; estados de 119064 a 184368. Son tamaños aproximados de propiedades/elementos, no dominadores ni memoria retenida exclusiva; pueden incluir referencias compartidas y no incluyen RAM nativa SVG. Respaldan el costo de las geometrías activas y del catálogo ampliado, sin atribuir falsamente todo el resto a un único componente. Los volcados están en `/tmp/e19-f6c/`, permisos 0600; solo sus resúmenes y hashes viajan como evidencia.
3. **Ciclos ordinarios:**120 cambios por versión y escenario, GC cada 24. La cantidad de elementos DOM se conserva. El heap crece también en E18; no se usa este ensayo para afirmar una meseta.
4. **Control del historial y de la automatización:** un solo `evaluate` ejecuta 48 cambios de calentamiento y 144 medidos por caso, con GC a intervalos. Con historial sustituido: E18 +338,4 KiB; optimizado +391,6 KiB. Acumulando navegación: E18 +661,9 KiB; optimizado +646,6 KiB. Nodos, documentos y listeners permanecen constantes (E18: 1398/2/249; E19: 1564/2/251). No aparece crecimiento desproporcionado propio de E19; **tampoco se obtuvo una meseta total ni se identificó completamente el crecimiento residual compartido**. Este resultado no prueba ausencia universal de fugas.

La navegación anual solicita una sola vez cada uno de ocho recursos geométricos (tres referencias y cinco portadores), sin repetición de URL. En los escenarios principales ciudades/atribuciones/traslados no hay solicitudes posteriores a la carga; censo agrega los mismos dos recursos (uno JSON) en las tres versiones. No se observó duplicación nueva de documentos o suscripciones.

**Recomendación de memoria:** conservar la cobertura y someter a aceptación explícita la excepción cuantificada (escritorio +11,6 %; móvil 390 +10,4 %), apoyada en el costo funcional observado. No se autoriza esa excepción automáticamente. Si el 10 % es obligatorio sin excepción, sigue pendiente un encargo focal de asignaciones/dominadores y estructuras JSON/SVG, con controles de igual carga y encuadre; el crecimiento residual compartido merece seguimiento si se exige estabilidad absoluta. No se propone recortar geometrías, ocultar entidades o sustituir el benchmark original por uno favorable.

Evidencias: `memoria-carga-final.json`, `ciclos-final.json`, `memoria-control-final.json`, `heap-resumen.json` y `heap-documentos.json` en la carpeta F6C. La métrica principal es heap JavaScript tras doble GC; no RAM total del navegador, GPU o RSS.

## 6. Regresión funcional definitiva

- Vitest: 84 archivos, 2054 casos; **2043 aprobados, 11 omitidos, 0 fallos**. Archivo [vitest-final-dos-correcciones.json](evidencia/f6c/vitest-final-dos-correcciones.json).
- Se conservan las 11 omisiones documentadas F6B: 9 por limitaciones históricas/espaciales y 2 por verificaciones editoriales que corresponden a otras suites. No hay it.fails/test.fails. Las dos regresiones nuevas son ordinarias.
- Typecheck: 0. Compilación ordinaria final: 0, salida nueva `/tmp/e19-f6c/optimizado-final-dist`. Advertencia heredada de chunk>500kB, sin cambiar umbrales.
- Quince checks/sync/matriz/inventario: 0. `publish.mjs check --json`: 1 esperado por aprobaciones ausentes; no se cambia el validador. [checks-final.json](evidencia/f6c/checks-final.json).
- Publicación sintética final: 0, scanLeaks=[], seis retenciones rechazadas, registro real idéntico antes/después. Salida nueva `/tmp/e19-f6c/public-synthetic-final`. Solo el fixture temporal contiene autorizaciones ficticias; no contaminan el registro real.
- Matriz programática 1516–2026: 511 años, correcta con`--check`; no se regenera ni se confunde con 511 capturas.

## 7. Experiencia visual y navegación

Dos series de 30 capturas (diez casos × tres resoluciones) comprueban SantaFe1651/1661, Ibatín 1684/1685/1686, atribuciones 1874/1880/1884, censo 1895 y 1982. La segunda corresponde a ambas correcciones. Resoluciones 1366×850,360×640 y 390×844. Rótulos superpuestos 0, controles tapados 0, desbordamiento horizontal 0; contraste mínimo registrado 17,32. Se conservan cinco avisos de intersección de cajas contenedoras en móvil 390 que ya existían en la primera serie; no equivalen a controles tapados. No se hicieron cambios estéticos.

28/30 JPEG finales son idénticos en bytes a la primera serie. Se inspeccionaron las dos imágenes de escritorio distintas y muestras móviles; no se retiraron representaciones. Los JSON permiten contrastar consultas, grupos, ciudades, sedes y vínculos, separados del número visible por cámara.

Navegación final real en tres resoluciones: avance/retroceso, límites actuales on/off, selección censal, pasos de Malvinas y FC/IN/BT del paquete sintético correctos. Cero errores JS, HTTP o filtraciones detectadas. [interaccion-final/navegacion-publica.json](evidencia/f6c/interaccion-final/navegacion-publica.json).

El diagnóstico de navegación secuencial hace 64 transiciones por versión (65 estados contando el inicial), sin errores. La navegación anual real verifica 511 estados: 1516 inicial y 510 transiciones hasta 2026; p95 de primer cuadro 15,8 ms y asentamiento 18,0 ms en esa única pasada. Son diagnósticos separados, no diez repeticiones por año ni 511 inspecciones visuales. Cuatro ráfagas con 8 ms entre cambios verifican regreso a 1874/1869, supresión de 1982 y cambio a 1890/portador 1895, sin estados anteriores retenidos. Resultado:`diagnosticos-final.json`.

## 8. Integridad, alcance y riesgos

Los 303 IDs de E18 se contrastaron con el inventariador conservado de E18; el inventariador actual reconoce 304 con el componente territorial nuevo. Los 304 hashes editoriales coinciden con F6B. Seis retenciones vigentes, cero aprobaciones. Las 170 capturas originales conservan sus hashes/rutas. Especificaciones, narrativa, epílogo, datos, generadores, derechos y validadores públicos permanecen intactos.

Cambios de aplicación: solo`frontend/src/story/Story.tsx` y `frontend/src/story/Rail.tsx`, ocho líneas añadidas y cinco reemplazadas respecto del checkpoint. Prueba nueva:`frontend/tests/e19-f6c-rendimiento.test.tsx`. Se agregan informe/evidencias F6C y se actualizarán las conclusiones de rendimiento del informe E19-I sin reemplazar la evidencia F6B.

La memoización espacial depende del contenido del conjunto; la geometría depende además del documento y proyección. Rail depende de sus props y mantiene sus actualizaciones internas. No se introducen promesas nuevas, suscripciones nuevas, cachés por años ni retención ilimitada de consultas. Las pruebas incluyen cambios de fecha, supresión, portador y selección. El alcance observado de las mediciones no prueba ausencia universal de fugas o carreras.

Los SHA-256 de fuentes congeladas y el manifiesto final identifican los cambios y las evidencias. Los hashes editoriales no cambian. La integridad del respaldo externo se releyó al cierre: los cinco archivos de SHA256SUMS correctos. No se borró ni movió ninguna captura original.

## 9. Reproducción

Servir los builds aislados con`frontend/scripts/serve-dist.mjs`: E18 conservado en 4361, F6Bconservado en 4381, intermedio en 4383, definitivo en 4385. Los sintéticos usaron 4384y4386. No utilizar servidores de otros proyectos. Los scripts no preparan esos builds automáticamente.

Con fuentes congeladas y sin pruebas/builds/capturas/perfiles propios simultáneos:

```
python3 research/e19/evidencia/f6c/medir-todo.py
python3 research/e19/evidencia/f6c/resumir.py /tmp/e19-f6c/comparacion-final-desktop.json /tmp/e19-f6c/comparacion-final-mob360.json /tmp/e19-f6c/comparacion-final-mob390.json
```

Comandos de validación, desde frontend:

```
npm run typecheck
node node_modules/vitest/vitest.mjs run --maxWorkers=4 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6c/vitest-final-dos-correcciones.json
npm run build -- --outDir /tmp/e19-f6c/optimizado-final-dist
```

Usar siempre carpetas nuevas para reconstruir salidas; las líneas anteriores identifican las usadas en esta ejecución. Checks completos y comandos exactos: checks-final.json. Ensayo sintético, desde raíz:`node research/e19/evidencia/f6b/publicacion-sintetica.mjs --out <carpeta nueva bajo /tmp>`.

## 10. Dictamen y continuación

**GO para revisión de las dos correcciones y sus evidencias. Consolidación estable condicionada; no se declara E19 estable.** No quedan defectos funcionales demostrados causados por estas optimizaciones. Las estimaciones temporales cumplen el objetivo en los controles ensayados; la comparación causal F6B/optimizado mantiene datos y cámara. Persisten la reserva de memoria en escritorio y 390×844, el límite estadístico de atribuciones de escritorio y la falta de equivalencia exacta de encuadre/cobertura con E18.

Recomiendo conservar ambas correcciones, revisar la excepción de memoria con el autor y, si no se acepta, continuar únicamente el perfil de asignaciones indicado. No hace falta reimplementar E19. La publicación real sigue bloqueada por derechos/aprobaciones; ninguna retención se levanta. La revisión editorial prevista para E20 permanece separada y no se inicia aquí.

El único commit de esta tarea es el checkpoint previo autorizado. Las optimizaciones, prueba e informes nuevos permanecen sin commit. No hubo tag estable, push, merge ni despliegue. Los servidores propios se cierran al terminar; el servidor preexistente y los respaldos anteriores quedan intactos.

## 11. Archivos, hashes y estado de entrega

Rama final `rescate/e19-interrumpido-20261030`; HEAD permanece en el checkpoint previo `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`. Índice vacío. Tras generar el manifiesto quedan tres archivos rastreados modificados y 751sin seguimiento (incluidas las 583capturas que quedaron fuera del checkpoint). No es un árbol limpio.

| Archivo de aplicación/prueba | SHA-256 del checkpoint previo | SHA-256 final |
|---|---|---|
| `frontend/src/story/Story.tsx` | `d9377cc75a5a4aaa880d08a57c8086e587227a53684642c22c9b3a776eea25e4` | `969781d826dba568e2a1ea8ed493afdd210897796f5f8399faa469d18100c2ee` |
| `frontend/src/story/Rail.tsx` | `148092339e26c8048b666248fd2b842a53853d4089b8e8bc65589909b34ae697` | `c0f3a89dcb536c99b19a2cecbe26032934a96d18a61d99bc654e81b2edad3efc` |
| `frontend/tests/e19-f6c-rendimiento.test.tsx` | nuevo | `7520eadd391c69198cdc8f0c565a46329fb8694f5826036d00d3080b31328c5a` |

El manifiesto [archivos-sha256.json](evidencia/f6c/archivos-sha256.json) enumera las rutas F6C, tamaños, hashes anteriores/finales y todas las capturas originales verificadas. Excluye su propia huella para evitar autorreferencia. Los nuevos informes/evidencias son `AGENTE-F6C.md`, la ampliación de conclusiones en `INFORME-E19-I.md` y la carpeta `evidencia/f6c/`; no se modifican los manifiestos históricos F6B.

Se cerraron únicamente las seis instancias propias de los puertos 4361/4381/4383/4384/4385/4386. El servidor de desarrollo preexistente permanece intacto. Los volcados de heap temporales no se incorporan al repositorio. El respaldo externo conserva su integridad y las fuentes medidas coinciden con sus hashes congelados.

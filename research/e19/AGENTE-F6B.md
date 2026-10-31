# E19-F6B — Integraciones, validación visual y cierre técnico

Fecha local de trabajo: 30 de octubre de 2026 (las evidencias posteriores a medianoche UTC llevan 31-X). Repositorio canónico `un-territorio-en-el-tiempo-escritorio-05`.

**Dictamen: Integraciones y validación funcional terminadas; cierre técnico de rendimiento pendiente. No se declara E19 estable.**

## 1. Partida y conservación

Rama `rescate/e19-interrumpido-20261030`; HEAD `40a2915fbff9a76e4cf393c0ba7ffc08745d0c81`, sin mover. Tag E18 `e18-estable-20261029` y commit `601705a7e7a24a34ec0a49009b99a9c7c41a357b` intactos. F6A estaba sin commit: 14 archivos rastreados modificados y dos nuevos, además de las 170 capturas originales. No se deshizo ese trabajo.

Se tomó inventario SHA-256 inicial de archivos rastreados y nuevos. Las 170 capturas originales conservan rutas y bytes. No se editaron E19-P, E19-VR, contrato, propuestas originales, datos históricos, narrativa, epílogo, aprobaciones ni retenciones. El respaldo E19-S quedó intacto. No hubo commit, push, merge, despliegue ni reactivación de Claude.

Se reutilizaron las especificaciones y decisiones ya integradas. Tres tareas independientes cubrieron F1, F5 y matriz/omisiones; los bloques compartidos de Story tuvieron propiedad separada y coordinación explícita.

## 2. F1: evidencia indígena y consulta común

`sitesForConsulta` y `evidenciaEnConsulta` sustituyen la activación del visor por `sitesForScene`. Este último se conserva como API heredada para no borrar código innecesario; ya no determina la activación temporal del visor. La misma ConsultaTemporal resuelve escenas, acontecimiento seleccionado, censo y consulta directa. La escena puede destacar documentación sin extender su vigencia.

- Los períodos CE verificados se comparan con la consulta; los extremos abiertos o no verificados no reciben fechas inventadas.
- BP no se convierte a años CE. Se mantiene como índice documental de «Antes»/exploración, sin afirmar duración de un pueblo.
- Las fichas con períodos solo en prosa siguen siendo contexto documental seleccionado: se rotulan como tal y no activan geometrías ni una continuidad inferida.
- Se conserva el interruptor del usuario al navegar; se retiran foco/exploración incompatibles con la nueva consulta.
- Registros sin punto, comunidades actuales y coordenadas protegidas no se convierten en marcas aunque aparezca accidentalmente una referencia en su estructura.
- INAI agregado utiliza su observación estructurada de **2024-02-23**, no todo 2024 ni 2026. La comunidad mantiene únicamente su precisión anual catalogada.

De los 13 registros indígenas, tres tienen referencias CE activables (Tilcara y dos misiones); seis siguen solo explorables sin período verificado; cuatro no llevan punto (Arroyo Seco 2, Quilmes histórico, comunidad y agregado INAI). Salir de la cobertura significa ausencia de evidencia consultable en esa fecha, no desaparición de un pueblo.

14 regresiones nuevas incluyen los 511 años y cuatro casos de UI. Focal F1: 106/106; focal final de interfaz: 43/43. Pruebas heredadas que exigían desactivar toda la capa al salir de «Antes» se ajustaron con evidencia, no para eludir fallos.

## 3. F4: correcciones demostradas y representaciones

1. Se consume la clasificación explícita BT/IN/AC por evento/ancla. IN usa el glifo institucional existente; AC conserva marcador neutral. No se infiere un combate del título. Cuando coincide ciudad y batalla sigue la insignia desplazada sobre la ciudad sustentada. La clase patrimonial de un ancla no convierte un congreso en una visita a un monumento.
2. Una expedición en foco ya no elude el veto de acontecimientos futuros. Se conserva el esquema entre nombres documentados, fuera de la métrica cartográfica, sin itinerario ni coordenadas nuevas.
3. El rectángulo reservado al rótulo de foco ahora parte del ascenso real del texto SVG: la versión anterior empezaba en su línea base y permitía superposición con Santiago del Estero junto al foco Tucumán.
4. Se elevan a 11 px los rótulos institucionales y urbanos compactos afectados por ilegibilidad. El presupuesto sigue en 12/6 rótulos: no se borran entidades del plan.
5. El acceso indígena se separa del zoom mediante una disposición específica para ventanas altas/bajas. La prueba real del interruptor detectó la diferencia entre 360×640 y 390×844; ambas se verificaron después.
6. El recuadro FC queda limitado al espacio de mapa disponible, desplazable y enfocable por teclado. Así no pisa el encabezado narrativo en 360×640 y conserva toda la advertencia.

7. Se reprodujo un defecto de clic real en los pasos de Malvinas: `li::before` interceptaba el centro de nueve botones. Su conector ahora usa `pointer-events:none`. La prueba pareada pasó de no navegar a seleccionar el primer paso, sin retirar la línea.

8. Se reserva una franja inferior de48px en escritorio para el botón de créditos de44px. El ensayo pareado detectó un hito cubierto antes del cambio y ninguno después, sin reducir el área táctil.

Permanecen CI/EF, fases de traslado de Santa Fe/Ibatín, SE pequeñas sin área, VI/RE esquemáticas, AT parcial/retrospectiva, referencia RF contemporánea, localizaciones patrimoniales/regionales y fichas TX. No se incorporan nuevas geometrías, halos geográficos, fronteras étnicas ni trayectorias ficticias.

## 4. Cobertura exacta de 303 unidades

La [matriz exhaustiva](evidencia/f6b/cobertura-303.md), también en JSON, conserva las 303 filas originales, sus propuestas, evidencia de código/datos, precisión y pendientes. No son 303 objetos geográficos ni 303 inspecciones visuales individuales.

| Clasificación de E19-VR | Unidades |
|---|---:|
|implementada|175|
|implementada_parcialmente|7|
|no_necesaria_como_objeto_espacial|100|
|restringida_editorialmente|10|
|pendiente_por_metadatos|10|
|pendiente_por_evidencia_historica_o_espacial|1|


Las siete parciales son Salta (alternativa 1580 no modelada, reserva textual conservada) y seis propuestas de gobernaciones/intendencias con SE/VI y fichas existentes pero sin diagrama adicional específico. Estos diagramas son alternativas, no fronteras faltantes. Diez pendientes de metadatos incluyen cinco lugares sin período verificado y cinco propuestas de iconografía institucional sin dato clasificatorio integrado; tienen acceso documental/contexto, sin inventar el nuevo metadato. Quilmes antiguo continúa sin georreferencia independiente. Las diez filas restringidas incluyen las seis retenciones y restricciones patrimoniales/documentales adicionales: no equivalen a diez retenciones.

## 5. F5: infraestructura pública y exclusiones

Se añadió proyección completa de `acontecimientosVisuales` y `expediciones`: el visual exige evento, ancla y procedencia; la expedición exige **todos** sus eventos y procedencia. Un faltante excluye el registro entero, sin truncar fechas, expedición o ámbito. Los validadores no se relajaron. La inspección independiente vuelve a calcular la proyección y rechaza reinserciones o hashes viejos.

El informe antiguo decía 49 excluidos; el árbol recuperado tiene **55**: 20 asentamientos, 24 organizaciones y 11 vínculos. Una red omitida es derivada. Ahora se individualizan además 21 visuales y cinco expediciones: **81 exclusiones** en 130 registros evaluados. No significa 26 fallos nuevos: antes esos campos completos carecían de proyección y ahora se evalúan con las mismas compuertas. Sus procedencias a propuestas aún no tienen unidad aprobable, por lo que siguen fuera.

El [inventario individual](evidencia/f6b/publicacion-inventario.md) y su JSON separan preparación técnica, aprobación pendiente, derechos de dependencias, restricciones históricas y exclusión intencional. Los campos de revisión no viajan. Georef/propuestas no se convierten automáticamente en derechos ni en dependencias aprobadas. Los cuatro componentes con problemas de licencias/derechos previos siguen bloqueados.

Ensayo público sintético: build final e inspector correctos (`publicacion-sintetica-final-resultado.json` y log asociado), `scanLeaks=[]`, fixture v2 con FC Solís, IN Mayo y BT Tucumán sobre ciudad. El primer fixture no autorizaba el asentamiento y por ello no mostraba ciudad: se completaron **solo sus dependencias sintéticas** (incluido el traslado completo), sin alterar catálogos o aprobaciones reales. Navegador en tres resoluciones: navegación/censo/límites actuales y los tres tipos públicos correctos; ningún error de página ni petición a recursos privados retenidos en el registro correspondiente. La verificación de bytes/índices/relaciones se apoya además en scanLeaks y suite de publicación. El paquete real permanece legítimamente bloqueado, con cero aprobaciones.

## 6. Validación visual real

Chrome headless real, escritorio 1366×850, emulación táctil de móviles 360×640 y 390×844. Builds review aislados en /tmp; ninguna copia antigua ni servidor de otro proyecto fue modificado. Scripts y JSON se conservan en `evidencia/f6b/`.

- Primera pasada: **43 casos × 3 = 129 capturas** en `visual/`, observación de composición y tipos.
- Segunda pasada: **43 × 3 = 129** en `visual-anual-final/`, con años explícitos en consultas históricas, no el ancla inicial de una escena. Los censos conservan su operativo documentado. Esta pasada precede a los últimos ajustes exclusivamente de disposición móvil.
- Regresiones de disposición: `visual-entrega/`, cinco casos × tres resoluciones sobre el build final; `interaccion-actual/` conserva los clics/teclas, censo, límites y público sintético finales.
- Se inspeccionaron visualmente las series mediante hojas de contacto y ampliaciones de los casos de foco, traslado, atribución, Solís, sedes y móvil. No se declara una lectura manual de cada rótulo de las 303 unidades ni 511 revisiones visuales.

Los casos comprenden 1516; 1527/1530; 1550–1553; 1573; 1651/1661; 1684–1686; 1776; 1782–1784; 1810/1812/1816; 1820; 1834; 1852/1859/1862; 1869/1874/1878/1880/1884; 1895/1914; 1947/1951/1957/1960; 1982/1983; 1990/1995/2026, red de Santiago y evidencia de 1700. La selección de batalla y los censos tienen capturas propias. El epílogo no se editó.

Observaciones: la silueta RF distingue el territorio actual del contexto sudamericano sin afirmarlo como extensión histórica; los puntos sustentados continúan si entran en la cámara/zona libre; las divisiones persisten por grupo cuando corresponde y su ausencia lleva motivo. Los esquemas FC no son rutas. SE son aros pequeños, no territorios. Las ciudades bajo acontecimientos permanecen. Se priorizan rótulos y no se usan sus cantidades visibles como inventario semántico.

El instrumento heredado generaba avisos por cajas globales que incluyen espacio vacío y elementos recortados en contenedores desplazables. Las muestras de entrega tienen0 controles tapados, 0 rótulos superpuestos y0 desbordes; persiste el aviso de caja global en390px sin intercepción real del control, comprobada por clic. La decoración de pasos sí era un defecto real y se corrigió mediante el ensayo pareado descrito. Se conservan esos avisos y los resultados iniciales: no se presentan como ceros. El ensayo final mejora el hit-test por recortes/opacidad y clasifica los botones parcialmente recortados del riel. La navegación por clic real y los casos ampliados separan falsas alarmas de defectos. Los cambios del ensayo no modifican expectativas históricas.

## 6 bis. Defecto real descubierto por el benchmark anual

El barrido inicial falló en 1863: el navegador emitía popstate y hashchange para un cambio de hash. El primer listener leía fecha, pero navigate(push=false) reescribía la URL sin ella; el segundo evento leía null y restauraba el ancla 1884 de s14. Las pruebas anteriores enviaban solo hashchange y no podían reproducirlo. Se añadieron dos regresiones con ambos órdenes: 8 casos pasaban y los dos nuevos fallaban antes del cambio. La corrección preserva fecha en navegación externa de revisión, mientras los clics manuales siguen abandonando la consulta directa y el modo público no la habilita. Después pasan las regresiones, el navegador recorre511 años y se repite la suite completa. Las80 mediciones principales anteriores se conservan: no usan fecha= y no se invalidan por esta corrección específica. El diagnóstico anual tiene salida final separada.

## 7. Consultas programáticas y omisiones

**511/511 años 1516–2026** reproducibles mediante matriz anual `--check`; se conserva el resultado F6A (132 años con atribución, uno dentro del catálogo sin ella por supresión 1982,378 fuera, 90 con transiciones, 480 con ciudades, 31 sin ciudad/sede/atribución). El indicador no cuenta esquemas narrativos. El nuevo barrido indígena añade los 511 años sin convertir cobertura de evidencia en continuidad de pueblos.

De las 15 omisiones iniciales, cuatro obsoletas se convierten en comprobaciones ordinarias: control/supresión 1982; declaraciones 1989/1990 como TX; consulta 2013 y reservas de ambas posiciones; agenda 2024 e INAI fechado. Persisten **11**: nueve por evidencia/representación no integrada y dos por restricciones cuya comprobación reside en pruebas públicas. Cada una está en [omisiones-15.md](evidencia/f6b/omisiones-15.md). No hay omisiones técnicas encubiertas ni `it.fails`/`test.fails`.

## 8. Resultados ejecutados sobre E19 actual

- Vitest completo: **83 archivos; 2052 casos; 2041 aprobados, 0 fallidos, 11 omitidos**.
- Subconjunto E19 final:18 archivos, 358 casos; 347 aprobados, 11 omitidos, 0 fallos.
- Regresiones finales de UI: 43/43; regresiones finales de visor/esquemas más consulta anual: 26/26. Typecheck correcto, también incluido en el build final.
- F5 focal: 31/31; fixture v2 build + inspector sin fugas.
- Checks y sync: tabla siguiente; sync usa `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`.
- Compilación ordinaria final: correcta, salida `/tmp/e19-f6b/e19-entrega-final`, conservando dist previo. Aviso de chunk >500 kB también presente en E18; no se silencia.
- Se ejecutó la suite completa tras cada corrección funcional, incluida la secuencia doble de eventos, y después de ajustar su expectativa estática de clase. Los últimos cambios exclusivamente CSS se recompilaron y se probaron con hit-test/clic real. No se atribuye a jsdom una inspección visual.

| Comando (desde frontend) | Resultado |
|---|---|
| `node scripts/build-editorial.mjs --check` | Correcto |
| `node scripts/build-narrative.mjs --check` | Correcto |
| `node scripts/build-events.mjs --check` | Correcto |
| `node scripts/build-resources.mjs --check` | Correcto |
| `node scripts/build-provincial-reference.mjs --check` | Correcto |
| `node scripts/build-places.mjs --check` | Correcto |
| `node scripts/build-jurisdicciones.mjs --check` | Correcto |
| `node scripts/build-estados.mjs --check` | Correcto |
| `node scripts/build-estados-tiempos.mjs --check` | Correcto |
| `node scripts/build-territorios-historicos.mjs --check` | Correcto |
| `node scripts/sync-data.mjs --check` | Correcto |
| `node ../research/e19/evidencia/integrar-aplicabilidad.mjs --check` | Correcto |
| `node ../research/e19/evidencia/integrar-territorios.mjs --check` | Correcto |
| `node node_modules/vite-node/vite-node.mjs ../research/e19/evidencia/matriz-anual.ts -- --check` | Correcto |
| `node ../research/e19/evidencia/f6b/publicacion-inventario.mjs --check` | Correcto |
| `node scripts/publish.mjs check --json` | Bloqueo editorial esperado (1) |


La segunda suite completa tuvo un único fallo en una comprobación estática que exigía className="sx-dock" exacto; el nuevo modificador de disposición la hizo obsoleta. Se admite explícitamente solo ese modificador, conservando las guardas public/sitesDock y todas las comprobaciones de aislamiento. Se repitió la suite completa.

Las invocaciones fallidas desde el directorio raíz sin package.json se corrigieron ejecutando desde frontend; no son fallos del producto. Los fallos iniciales del ensayo visual y del primer fixture se documentaron y reprodujeron antes de los ajustes. No se ejecutó una compilación pública real saltando compuertas.

### Comandos principales de cierre

Desde `frontend/`: `npm run typecheck`; `node node_modules/vitest/vitest.mjs run --maxWorkers=4 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6b/suite-definitiva.json`; `npm run build -- --outDir /tmp/e19-f6b/e19-entrega-final`.

Desde la raíz: `node research/e19/evidencia/f6b/publicacion-sintetica.mjs --out /tmp/e19-f6b/public-synthetic-final`; `PERF_PRINCIPAL=1 PERF_CONTINUAR=research/e19/evidencia/f6b/perf-e18-e19-final.json node research/e19/evidencia/f6b/perf.mjs 10 research/e19/evidencia/f6b/perf-e18-e19-entrega.json`. Los diagnósticos conservados no se cuentan como nuevas repeticiones. Los JSON de pruebas, checks y publicación contienen los resultados correspondientes.

## 9. Rendimiento E18 frente a E19

Chrome `Chrome/156.0.8078.79`, misma máquina y resolución `1366×850`, builds optimizados review, contextos nuevos, caché HTTP desactivada y orden alternado. E18 se extrae con git archive al directorio temporal sin checkout ni cambiar refs. Las 18 geometrías comparadas son idénticas por bytes; los metadatos/contratos son los propios de cada versión. Las otras pruebas y capturas finalizaron antes del benchmark.

**10 repeticiones de cada uno de los cuatro escenarios por versión, 12 cambios por repetición.** Recorrido global, animación y barrido anual son diagnósticos separados de una repetición, no se presentan como diez. El script F6 original se aprovechó con espera de quietud 120 ms igual en ambas versiones y salidas separadas.

`tId` mide el primer frame con selección nueva; `tQuiet` mide el último cambio DOM antes de 120 ms sin mutaciones, sin sumar esa espera. No es una marca interna de commit de React ni una medición exclusiva de GPU. Se registran CPU de tareas, script, layout, nodos y listeners; memoria es heap JS después de doble GC. No se confunde con RSS total del navegador. El criterio se aplica por escenario, no a un promedio global. Atribución no tiene igual trabajo espacial: E18 dejaba s14 sin atribución y E19 conserva una representación parcial. En la repetición final ciudades y censo cumplen; traslados registra+12,7 % temporal y memoria dentro del objetivo. La primera ronda de traslados dio +2,2 %, por lo que no se oculta su variabilidad ni se afirma cumplimiento estable. El costo adicional de atribución se mantiene explícito y no se declara cumplido su presupuesto. No se detectó duplicación ni fuga que justificara una optimización F0 especulativa.

| Escenario | p95 asentamiento DOM E18 / E19 (ms) | Diferencia | p95 memoria E18 / E19 (MiB) | Diferencia | Objetivo 10 % |
|---|---:|---:|---:|---:|---|
| ciudades | 26.80 / 26.10 | -2.6% | 13.16 / 13.65 | +3.7% | Sí |
| atribucion | 26.90 / 34.70 | +29.0% | 13.37 / 14.87 | +11.2% | No |
| censo | 190.60 / 190.50 | -0.1% | 23.82 / 24.48 | +2.8% | Sí |
| traslados | 22.90 / 25.80 | +12.7% | 13.20 / 13.74 | +4.1% | No |


Barrido E19: 511 estados incluidos el inicial; p95 cambio 15.90 ms y asentamiento DOM 19.00 ms. Geometrías duplicadas en sus solicitudes: `{}`. E18 no tiene consulta anual equivalente; este diagnóstico no se usa para fabricar una comparación 511-a-511.

Ver datos crudos `perf-e18-e19-entrega.json` (80 mediciones principales repetidas sobre la entrega más diagnósticos anteriores identificados), resumen y entorno en evidencia/f6b. El objetivo se considera NO cumplido; el análisis de la regresión y el pendiente de cierre constan en rendimiento-analisis.md.

## 10. Identidades y hashes

303 originales preservados + `component:territorios-historicos` =304. Seis retenciones sin modificación, cero aprobaciones. Ningún hash de las 303 unidades originales cambió en F6B. La unidad territorial pasa de `a6e20209f92b148d1b80e62057e6b6eb1fc3d608e0977639d4fce9031d8a505d` a `00d5a496a0018af9bdf11134dfde6805f6df1140912ad44555adf8452380a609` por su infraestructura/proyección; una aprobación con hash antiguo se rechaza. Los bytes históricos de historicos.json no cambiaron.

| Archivo F6B | SHA-256 al comenzar F6B | SHA-256 final |
|---|---|---|
| `frontend/scripts/lib/estadosPublico.mjs` | `34445387feff0796c74cc6601f61f9f189eb74cc88fb21bcc9273bb336ea508a` | `559a816378d43781a7dad3bbdde63bedb6e93dde9f2f94d565ac277e7aef2780` |
| `frontend/scripts/lib/publicationDependencies.mjs` | `4676e74963e95c324b1f3c23bada6ce612ae71de29819301b3c2741bbed11bab` | `309e6d381519e9bb35f3113b8ddb08147783a9831b30dab00f72b55d673138c9` |
| `frontend/src/domain/indigenous.ts` | `d696c8b095a6ee55c6727cfb32cd63a69bb5409f2210e3baaf2f7335e74b8348` | `3372a7533c10fcd0f62e8dea15e2d47972220e3961ad002f96fe51aa007d9048` |
| `frontend/src/story/IndigenousInfo.tsx` | `2b5dfe529ae11172063be4f331a735e7193d9c80144a917eb10d50082540a1df` | `86090e0f4e4cbbf35025398d154b9a74f5ab145c82f403dcb793c1750cce5b43` |
| `frontend/src/story/IndigenousSites.tsx` | `89b8a6c7013f5136c8b894bb9d9f772bc89b24f23bd382a3e7757a64edb01990` | `57ef0cded03fd1fc76a7acddcf5e762623c5d6488378b4eedb94cc6912137530` |
| `frontend/src/story/Story.tsx` | `93404b1e2f603472c31fbb058c28631945f1547f5258e8b57aa0ede65cb09dbb` | `d9377cc75a5a4aaa880d08a57c8086e587227a53684642c22c9b3a776eea25e4` |
| `frontend/src/story/StoryMap.tsx` | `70acc25061c062299c8507c3067bdaa9473a8436c2d61cb4a253029e127b0103` | `ba657e53c7a51c9fd6b71710d51e25eae77d301c207b3b487d51140138b67171` |
| `frontend/src/story/mapa/EsquemaDireccion.tsx` | `732f3bbf69ff8428a9817fe45d56817143609e489946cf711de6fde428faccb2` | `f915f7c0677035ab1940dfdf582c20b8c45acd14d4cc6daf9dc027a0a9174daa` |
| `frontend/src/styles/mapa-historico.css` | `9f5a0c12f7170eff99dc06b2b920e285fa32c032aedec94142037daf98b212e6` | `edab98c9d37b608d1c7f5aad7195dec5f776e315423f82b76624044bee5abee5` |
| `frontend/tests/e19-historia-1914-2026.test.ts` | `c055aea5ac4b30ada9f9fa7ada8397a17d5585a8ab8302a91189ec997c156d9a` | `d5fa4673d1018dd0d15f2c621fc5c0a98888b790f619ea8610f64ddcc7a21d74` |
| `frontend/tests/e19-publico-territorios.test.ts` | `9e2479d144cee98f3c0bab681944c63638e7208c9b5e7918a27e09d2ee41c6d0` | `4c7cdeab6cf7cc0215a234b1df4631fec3929aa26193e0dbd3649cc882130240` |
| `frontend/tests/e19-visor.test.tsx` | `0b5ecd04174bfa8a0734d93a3570fcb13985eecf6e69ae6dfb9b553ae3e1ad5c` | `9dee4b5437cab52b385385d4b7d6365135efd6000ffccba1a7d8c2062f1f9e23` |
| `frontend/tests/fase7td.test.tsx` | `a90af42592af1631bfc886796733b0862301ca2ec981b4260e2336c009f7c752` | `595e70d5d7d2675344fe0de466801a043504c42ae98c6846c057ec87a34a6a96` |
| `frontend/tests/publicacion.test.tsx` | `059011638cd1e30b0c606699139f068e84e1fd796eda5bb1bc118bb2f02b5078` | `25bc9c542c78ff951ec84fac5f2c3ca47300d5b9aa9d37dcdfd0f9b881712b92` |
| `frontend/tests/e19-f6b-esquemas.test.ts` | nuevo | `76d34e5d2380f82fdb3b6802acb2ad2b6e9320f91aa3f25a741a95ae55d75016` |
| `frontend/tests/e19-f6b-indigenas.test.tsx` | nuevo | `e7ab3d0efb64bc91ddc0ec509d7629844ccf61ac72c74f38ed27fa8deb440f97` |
| `frontend/tests/e19-f6b-publicacion.test.ts` | nuevo | `21f10cbc315ed902c829833d402980546843751ec8af3a732c4d2116e89ecf9e` |


El inventario `evidencia/f6b/hashes-desde-e18.json` añade la comparación global contra E18 (incluido lo conservado en el checkpoint y las evidencias; no atribuye autoría). El manifiesto `evidencia/f6b/archivos-sha256.json` registra también todos los documentos y evidencias nuevos/modificados de F6B. Los cambios F6A heredados se distinguen mediante el inventario inicial y su informe; no se atribuyen a esta fase.

## 11. Pendientes, estabilidad y continuación

Integraciones y validación funcional terminadas; cierre técnico de rendimiento pendiente. No se declara E19 estable.

Son limitaciones legítimas: sedes sin cobertura suficiente (p. ej. Jujuy después de 1943), alternativa de Salta, diagramas opcionales, sitios sin metadatos verificables, Quilmes sin punto independiente, coberturas administrativas fuera de 1862–1994, formas no habilitadas (1914), fronteras coloniales no reconstruidas y registros públicos sin procedencia/derechos/aprobación. No se inventó dato para cerrarlas.

Para revisión del autor: recorrer los enlaces y las muestras móviles, decidir si las alternativas documentales actuales son suficientes, revisar las restricciones y aceptar el rendimiento con su alcance medido. Para E19 estable falta esa revisión y, si el objetivo de rendimiento no pasó, su resolución expresa. La publicación real exige un trámite editorial separado.

E20 editorial (no ejecutado): integrar procedencias aprobables por ID/hash de propuestas y referencias, resolver licencias y derechos pendientes, revisar advertencias/alternativas y otorgar o rechazar aprobaciones por unidad. No levantar retenciones por inferencia ni publicar la fixture sintética. Antes de un commit futuro autorizado conviene preservar de nuevo F6A/F6B; el checkpoint E19-S no contiene estas fases.

El árbol queda deliberadamente modificado y con archivos nuevos/capturas; no se declara limpio. No se hizo commit, push, merge ni despliegue. Servidores intermedios propios cerrados; al terminar se cierran solo los servidores de esta tarea.

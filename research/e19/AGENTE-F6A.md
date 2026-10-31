# E19-F6A — Recuperación de validación y corrección de defectos temporales

Fecha: 2026-10-30. Repositorio: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05`.
Rama: `rescate/e19-interrumpido-20261030`. HEAD conservado: `40a2915fbff9a76e4cf393c0ba7ffc08745d0c81`.
Base E18: `601705a7e7a24a34ec0a49009b99a9c7c41a357b`, tag `e18-estable-20261029` intacto.
Respaldo E19-S existente: `/home/bucci/respaldos/E19-S-20261030-134642`, sin modificar.

## 1. Alcance y línea base actual

F6A corrige tres defectos temporales comprobados y el ensayo de equivalencia de navegación. No reimplementa F0–F5, no agrega fuentes ni geometrías y no modifica narrativa, epílogo, especificaciones, aprobaciones ni retenciones. Implementación integrada por un agente; dos inspecciones independientes fueron READ-ONLY.

Se verificaron rama/HEAD y las 170 capturas sin seguimiento antes de empezar. Runtime: Node v18.19.1, npm 9.2.0. Se inspeccionaron los scripts antes de ejecutarlos: los checks usan `--check`; las pruebas de publicación escriben y eliminan únicamente fixtures en directorios temporales. Los logs de esta ejecución están en `/tmp/e19-f6a/`.

- Typecheck inicial: código 2; `tests/e19-f6-navegacion.test.tsx:94`, TS6133 por variable `id` sin usar.
- Suite E19 inicial bajo aislamiento: 315 pruebas, 297 aprobadas, 3 fallidas y 15 omitidas; dos fallos de navegación y uno de subproceso de publicación (`EPERM`/salida vacía).
- Suite completa inicial con subprocesos habilitados: **79 archivos; 2009 pruebas: 1992 aprobadas, 2 fallidas, 15 omitidas**. Solo fallaron avance/retroceso y orden aleatorio en el ensayo F6 de navegación. La prueba de publicación pasó en este entorno.
- Checks iniciales de estados, tiempos, jurisdicciones, territorios, sync y matriz anual: correctos. La matriz previa coincidía para 511 años.
- Los tres `it.fails` iniciales ocultaban defectos como resultados aprobados. Se convirtieron a `it` y se ejecutaron antes de corregir código: **35 casos, 32 aprobados y 3 fallidos**, correspondientes exactamente a sedes, 1960 y 1982.

## 2. Defectos reproducidos y causas

| Caso | Causa comprobada | Esperado documental |
|---|---|---|
| Inicio de sedes (D-F6-3) | `sedesPorFases` solo marcaba transición por fin dentro de la consulta | Antes del inicio: ausente; inicio dentro del intervalo: transición; después: vigente. Conservar precisión e incertidumbre |
| Observación 1960 (D-F6-2) | Inclusión en `fechaCorte`/`observadaEn` bastaba para declarar observación exacta aunque `fechaVerificada:false`; el año también funcionaba como aplicabilidad automática | El año sigue siendo 1960; sin operativo verificado, solo referencia condicionada con aplicabilidad sustentada |
| Consulta directa 1982 (D-F6-4) | `consultarTemporal` directo omitía la ventana `tiempos.guerra1982` que ya rige las entradas de escenas | Suprimir el marco censal uniforme si la consulta solapa 2-IV…14-VI; mantener condiciones nominales/reclamación y controles por separado |
| Navegación F6 | `snap()` inventariaba SVG después de filtrar cámara, zoom y obstáculos; la muestra omitía el epílogo | Comparar el plan semántico previo al layout para la misma selección/consulta; incluir 65 entradas |

## 3. Correcciones realizadas

- **Sedes:** una línea en `domain/territorios.ts` reconoce las fases de inicio y ambos extremos, además del fin. No cambian las fechas ni la clasificación de sede posible/proyectada.
- **1960:** `observacionVerificada` exige el indicador documental en ambos contratos. Portador, grupos y tramos dejan de adquirir precisión ficticia. En parcial-v1, un año no verificado no constituye por sí solo un tramo de aplicabilidad: se usan los tramos declarados existentes. No se cambian fechas ni datos generados públicos.
- **1982:** el adaptador directo aplica el mismo solape inclusivo de la ventana existente que las escenas. Se añade al tipo TypeScript el campo opcional `guerra1982`, que ya existía en JSON y en su proyección pública. Los días 2-IV y 14-VI quedan incluidos; 1-IV, 15-VI y 1983 no se suprimen por esa ventana.
- **Lectura del control:** el panel muestra los extremos documentados. Un control válido solo en parte del período no se llama automáticamente «fecha límite incierta». No se altera la condición nominal, la reclamación ni la evidencia de administración efectiva.
- **Navegación:** un mock parcial de ambas exportaciones de StoryMap observa las props y delega al componente real. Captura el `CapasHistoricas` completo antes del layout y compara además atribución, énfasis y leyenda. Espera la carga territorial e incorpora el epílogo solo como entrada de navegación; no modifica su contenido.
- **Matriz:** registra supresión cartográfica, sedes en transición y extremos de control ya integrados. Solo se regenera `research/e19/evidencia/matriz-anual.json`.

No se encontró un defecto de estado semántico de navegación que exigiera modificar la aplicación. El ensayo original confundía visibilidad con pertenencia al plan. Se preserva el comportamiento de cámara existente.

## 4. Expectativas y límites del ensayo

Se añadieron anclas independientes para evitar que dos recorridos igualmente vacíos pasen: Sancti Spíritu presente en s02, Santa Fe actual en s05, ausencia de Sancti Spíritu y Santa Fe la Vieja activos en 1776, epílogo sin fecha ni ciudades.

Las regresiones nuevas usan fechas y restricciones ya integradas: Virreinato (1776-08-01), Jujuy (1834-11-18), Cuyo (1813-11-29), Estado de Buenos Aires (solo precisión anual 1852), la falta de fecha verificada del operativo 1960 y los extremos 1982-04-02/1982-06-14. Una fixture en memoria comprueba inicio anual posible sin convertirlo en un día; no modifica el catálogo real.

La supresión anual de 1982 expuso una expectativa demasiado amplia del ensayo de sedes: la vigencia de Jujuy hasta 1994 no documenta la vigencia de su sede después del cambio `C-1943-decreto-9375` (cotas 1943-09-21…1943-09-30). En 1982, al no haber atribución que la sustituya, el código ya informa `sede_no_sustentada_en_la_fecha`. La prueba ahora verifica esa ausencia concreta. No se inventa una nueva fase de sede; queda pendiente de F1.

1983 no contiene una transición de control integrada: se verifica la administración británica registrada y no se utiliza `6E:p1983` retenido para fabricar una transición.

El ensayo de navegación certifica el plan entregado al mapa, no el recorte visual ni el rendimiento de `memo`. Conserva las comprobaciones DOM asíncronas del portador. No se añadieron atributos de instrumentación a la aplicación.

## 5. Pruebas modificadas y estado de it.fails

- `e19-f6-anual.test.ts`: los tres casos invertidos pasan a pruebas ordinarias. Se eliminan las excepciones de 1960, se contempla la supresión documentada de 1982 y la ausencia explicada de la sede de Jujuy.
- `e19-f6-navegacion.test.tsx`: 65 entradas; plan completo anterior al layout, anclas documentales y comparaciones de navegación/asincronía. Se elimina la variable sin usar.
- `e19-f6a-regresiones.test.tsx`: **17 casos nuevos** sobre inicio de sedes, fechas aproximadas, ambos contratos de 1960, aplicabilidad sin operativo verificado, límites de 1982, controles y presentación de sus fechas.
- `estados-resolver.test.ts`, `e4-atlas.test.tsx` y `publico-e7p3.test.tsx`: 1960 pasa a referencia condicionada. Los censos con fechas verificadas conservan sus expectativas de observación exacta.
- `e19-historia-1601-1775.test.ts` #1 y `e19-historia-1776-1809.test.ts` #2: ahora exigen sede en transición durante 1617 y 1776 respectivamente. Las propuestas originales exigían explícitamente transición desde el 16-XII-1617 y tramos antes/después del 1-VIII-1776; las expectativas anteriores de sede uniforme eran incompatibles con ellas.

**Cero `it.fails` y cero `test.fails` en frontend/tests al cierre.** Las 15 omisiones históricas heredadas permanecen explícitas; corresponden a representaciones/propuestas no integradas, fichas y verificaciones de publicación externas al ensayo histórico por tramo. No se presentan como funcionalidades verificadas por ese ensayo. Parte del caso de control de 1982 antes omitido allí ahora tiene cobertura específica en F6A.

## 6. Validación temporal anual

La matriz contiene **511/511 años**, sin elegir un día representativo. `--check` confirma que el archivo coincide con el motor actual.

| Resultado | Años |
|---|---:|
| Con atribución parcial | 132 |
| Dentro del catálogo, sin atribución (1982) | 1 |
| Fuera del catálogo administrativo | 378 |
| Con transiciones internas registradas | 90 |
| Con ciudades | 480 |
| Sin ciudades, sedes ni atribución | 31 |

La diferencia 133→132 años con atribución responde a la supresión de 1982, no a una pérdida accidental de cobertura. Las 90 consultas con transiciones incorporan también inicios de sedes y extremos de control que la matriz anterior no contabilizaba. Los 31 años sin estas marcas conservan motivos de ausencia; el indicador no cuenta esquemas narrativos como el de Solís.

En 1982 se registran los extremos 2-IV y 14-VI de los tres controles documentados (Reino Unido / Argentina / Reino Unido), con su ámbito y certeza originales, sin colorearlos como soberanía ni extender su ámbito a todo el conjunto antártico-insular. En 1983 no se inventa una transición.

Las pruebas anuales verifican continuidad urbana sustentada, traslados, sedes, ausencias, representaciones parciales, clases de precisión, extremos desconocidos, fechas de estado separadas de narrativa y ausencia de asentamientos futuros. **Son verificaciones programáticas. No se realizaron 511 inspecciones visuales ni nuevas capturas durante F6A.**

## 7. Resultados finales

- Suite completa final: **80 archivos; 2026 pruebas: 2011 aprobadas, 0 fallidas, 15 omitidas**.
- Subconjunto E19 dentro de esa ejecución: **15 archivos, 332 pruebas; 317 aprobadas, 0 fallidas, 15 omitidas**.
- Typecheck final: correcto (código 0).
- Regresiones focales temporales: 52/52. Ensayo de UI E4: 26/26.
- Checks finales de estados, tiempos, jurisdicciones, territorios, dos integraciones y matriz: correctos.
- Sync: correcto, 17 archivos, usando expresamente el baseline 3B.
- Publicación real: bloqueo esperado, código 1. No se aprueba ninguna unidad.
- Las pruebas sintéticas de composición/publicación y las defensas de la suite completa pasan; no equivalen a aprobación real ni a un nuevo recorrido E2E de navegador.

Los errores transitorios de esta ejecución también quedaron registrados: bloqueo EPERM de un subproceso bajo aislamiento; invocaciones de runner con directorio raíz equivocado, repetidas correctamente desde frontend; una unión de tipos incompleta al formatear extremos, corregida antes del typecheck final; expectativas de 1982/Jujuy revisadas con motivos documentales y una comparación texto/número del nuevo observador de navegación. La primera suite completa posterior a las correcciones tuvo 2026 casos: 2008 aprobados, tres fallidos y 15 omitidos. Los tres fallos eran precisamente las expectativas históricas/publicadas de 1617, 1776 y 1960 corregidas con la evidencia indicada. Se repitieron sus archivos y la suite completa final. No se cambiaron datos para conseguir resultados verdes.

## 8. Comandos y resultados reproducibles

Todos los comandos de la tabla se ejecutan desde `frontend/`. El runner solo conserva stdout/stderr, duración y código de salida en `/tmp/e19-f6a/`. `--maxWorkers=2 --minWorkers=1` limita concurrencia; el reporte JSON no cuenta suites anidadas como archivos.

| Ejecución | Comando | Código | Duración (s) |
|---|---|---:|---:|
| baseline-typecheck | `npm run typecheck` | 2 | 12.78 |
| baseline-e19 | `node node_modules/vitest/vitest.mjs run tests/e19-*.test.* --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/baseline-e19.json` | 1 | 86.63 |
| baseline-full | `node node_modules/vitest/vitest.mjs run --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/baseline-full.json` | 1 | 364.84 |
| reproduced-temporal | `node node_modules/vitest/vitest.mjs run tests/e19-f6-anual.test.ts --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/reproduced-temporal.json` | 1 | 3.21 |
| focal-temporal | `node node_modules/vitest/vitest.mjs run tests/e19-f6-anual.test.ts tests/e19-f6a-regresiones.test.tsx tests/e19-motor.test.ts tests/estados-resolver.test.ts --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/focal-temporal.json` | 1 | 6.51 |
| corrected-typecheck | `npm run typecheck` | 2 | 12.09 |
| focal-temporal-v2 | `node node_modules/vitest/vitest.mjs run tests/e19-f6-anual.test.ts tests/e19-f6a-regresiones.test.tsx --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/focal-temporal-v2.json` | 0 | 3.62 |
| focal-navegacion | `node node_modules/vitest/vitest.mjs run tests/e19-f6-navegacion.test.tsx --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/focal-navegacion.json` | 1 | 126.22 |
| focal-ui | `node node_modules/vitest/vitest.mjs run tests/e4-atlas.test.tsx --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/focal-ui.json` | 0 | 25.17 |
| final-typecheck | `npm run typecheck` | 0 | 12.18 |
| final-full | `node node_modules/vitest/vitest.mjs run --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/final-full.json` | 1 | 394.48 |
| focal-expectativas | `node node_modules/vitest/vitest.mjs run tests/e19-historia-1601-1775.test.ts tests/e19-historia-1776-1809.test.ts tests/publico-e7p3.test.tsx --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/focal-expectativas.json` | 0 | 29.27 |
| final-full-v2 | `node node_modules/vitest/vitest.mjs run --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-f6a/final-full-v2.json` | 0 | 388.23 |
| final-estados | `node scripts/build-estados.mjs --check` | 0 | 0.21 |
| final-tiempos | `node scripts/build-estados-tiempos.mjs --check` | 0 | 0.17 |
| final-jurisdicciones | `node scripts/build-jurisdicciones.mjs --check` | 0 | 2.79 |
| final-territorios | `node scripts/build-territorios-historicos.mjs --check` | 0 | 0.17 |
| final-sync | `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b node scripts/sync-data.mjs --check` | 0 | 0.61 |
| final-integrar-aplicabilidad | `node ../research/e19/evidencia/integrar-aplicabilidad.mjs --check` | 0 | 0.12 |
| final-integrar-territorios | `node ../research/e19/evidencia/integrar-territorios.mjs --check` | 0 | 0.15 |
| final-anual | `node node_modules/vite-node/vite-node.mjs ../research/e19/evidencia/matriz-anual.ts -- --check` | 0 | 1.46 |
| final-publicacion | `node scripts/publish.mjs check --json` | 1 | 0.72 |

La regeneración autorizada fue únicamente `node node_modules/vite-node/vite-node.mjs ../research/e19/evidencia/matriz-anual.ts`; luego se ejecutó `-- --check`. No se ejecutaron builds sobre dist ni se reiniciaron servidores.

## 9. Identidades, retenciones y hashes editoriales

Comparación en memoria con el inventario capturado al inicio de F6A:

- **303 IDs originales + component:territorios-historicos = 304 unidades**; ninguna unidad perdida ni nueva en esta fase.
- **Cero hashes editoriales modificados** respecto del checkpoint.
- **Seis retenciones sin cambios**, todas denegadas: `scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `event:ret:ley-947-1878`, `event:ret:ley-14037-1951`, `event:ret:ley-23775-1990`.
- **Cero aprobaciones**; `content/aprobaciones.json` idéntico al inicio. Los controles de publicación no se modificaron.
- Bases históricas, geometrías, catálogos protegidos, narrativa, epílogo, especificaciones E19-P/E19-VR/CONTRATO/FORMATO y capturas originales permanecen idénticos por SHA-256.

- `component:estados`: `34b98fc793867629be3398bd505c55d79842d300f09053086c6cf8f98ac67134` (sin cambio).
- `component:territorios-historicos`: `a6e20209f92b148d1b80e62057e6b6eb1fc3d608e0977639d4fce9031d8a505d` (sin cambio).

## 10. Archivos modificados y SHA-256

Los hashes anteriores corresponden al checkpoint; «nuevo» indica archivo añadido. El propio informe no se incluye en su tabla para evitar una huella autorreferencial.

| Archivo | SHA-256 anterior | SHA-256 actual |
|---|---|---|
| `frontend/src/domain/territorios.ts` | `fc70b178f7a10a15e5d00e0268d0e28d09782c367a17b52351ed3fc4bc1f3238` | `55cf199f492d2a86021b97fd5c87e4a6bfa4435fc559047973f1b0a1e8a71cce` |
| `frontend/src/story/EstadoTerritorial.tsx` | `ec5717c63b5faa29bb7c7837dec3b7924d78ff88d766df629d8d654ece8c011b` | `fdd3957f645e58576b4c07e47cb352993637591f56fd51ef2490024d67a4b727` |
| `frontend/src/temporal/estadoAtlas.ts` | `562e653ee881c68cf60690446882a0adc9878c6d8b9df5891e5918fe2af703c6` | `fbd3ca885de05878a6c4e76cd9be85bc5d5c4bc8f7b6e688cb1a71c487bd71a2` |
| `frontend/src/temporal/estados/resolver.ts` | `9752e897a47a1383f5e444f8d8d723fb04292302e8f1d58208d41576540d65cc` | `26e1c65df96e8173ddfd5e76875ea5da97d0aafa8f040693086cb9e13eac670e` |
| `frontend/src/temporal/estados/types.ts` | `3ca04575c69c820fd315b35a2cf4d87038950a4fac741b77b7f126be3d34d8f4` | `2959fd3bedd5afebb1f6d69305169cd068be8c6ca6531300863b6946d0ea0aff` |
| `frontend/tests/e19-f6-anual.test.ts` | `1f846c79d990f46b0b9792082c58f049a874971ff998e84e29b78b068b8ab1a0` | `aaddc1ba94bf5d15e930feac5afbc92e0f62e51c993571529103fd540cc808fe` |
| `frontend/tests/e19-f6-navegacion.test.tsx` | `3348746116ddfe937aad4e20566f55edcbb2e0b04e9d6adcc71ab2e4ceb0a7bc` | `240e6f3a65eaf6efa5e3016118e9723b49ceffb531ca497ab96f28076543d914` |
| `frontend/tests/e19-historia-1601-1775.test.ts` | `9d4f75ab982967bf297b3d20e133b7cc28663b24ceacce208f204512d88a0b0c` | `93c6ca487e98881de5fb1d7933e13a1c895bfc425cb36a99a4ee00c934742101` |
| `frontend/tests/e19-historia-1776-1809.test.ts` | `1716990af91c42021ba185423f36cb55cb0e2200dd0b773ebf3619fa9affe734` | `14ce4fd949e11282240bd71c6cd8a63bfa6f4e4122598f182d5a22bd8032acef` |
| `frontend/tests/e4-atlas.test.tsx` | `3c48abab0860841ea88d770411ebabbc45b5ebd62033827894021d776265bb15` | `14049c5072191e31f0036f6fcad6e1d64221c6f33bc1ded298a95959fc104f18` |
| `frontend/tests/estados-resolver.test.ts` | `a26f085eae45eb793aeea03422bc1872df4839a0ce669f00cb32964d2b2709e1` | `fea247782d20e7c5849b37b38ffebfdc2ee4592016baf57d7008196d7579f716` |
| `frontend/tests/publico-e7p3.test.tsx` | `7229a63917e4532204ff8dbabf2d404b01b5b08d92f0b64625226a105b204848` | `c3c7fbc145fad3f52c04ebc305a1a4b287d4b77cd71c8ea54533c47db2fc7ccd` |
| `research/e19/evidencia/matriz-anual.json` | `8f87e420f1ab40446126c6b641d738dc73d7ce72c8a561bd6ffccd3849841639` | `63b033808249a52168b518fbf36928bcb1a875abc56451c1e3b9b3c779f2b4a3` |
| `research/e19/evidencia/matriz-anual.ts` | `25fbcfe77f6bf7b16be81d7d3d51a32d0232a10e40547ce11b2f41f07fbdcca5` | `6cb084c37d36d299354fe720baf8868294748640addf1b61dac86bce51f00c79` |
| `frontend/tests/e19-f6a-regresiones.test.tsx` | `nuevo` | `9a8225ccc094e200d54ddeee61426fe0f1159a8c39765295d0957389e6df8615` |

Además se añade `research/e19/AGENTE-F6A.md` (este informe). Total: 14 archivos rastreados modificados y dos nuevos. Las 170 capturas sin seguimiento conservan sus hashes y rutas; no se borraron, movieron ni incorporaron a Git.

## 11. Pendientes y limitaciones

- F1: las fases de sede todavía incompletas (incluida Jujuy después de 1943) y la adaptación indígena no se amplían en esta tarea.
- F4/F6: falta aceptación visual real de transiciones y legibilidad; estas ejecuciones no certifican todos los encuadres ni densidades.
- F5: siguen pendientes procedencias/proyecciones públicas y decisiones editoriales/derechos ya documentadas; los campos excluidos no se publican por inferencia.
- F6: faltan rendimiento comparable E18/E19, memoria y cierre visual; no se ejecutó perf.mjs ni se declara el presupuesto de regresión cumplido.
- Persisten las 15 omisiones históricas con sus motivos y el aviso previo `E-tierra-del-fuego-3b` sin tramo cierto. No se alteró su evidencia.
- La clasificación nominal no equivale a control ni frontera. La matriz sigue explicando la ausencia administrativa fuera de 1862–1994, sin ampliar el catálogo.

## 12. Recomendación para el cierre de E19

Continuar desde este árbol: revisar las fases y proyecciones pendientes de F1/F5 mediante las decisiones existentes, ejecutar la aceptación visual F4/F6 sobre los casos de transición y medir rendimiento con condiciones comparables. Después realizar el cierre técnico/editorial correspondiente y emitir el informe E19-I. No reiniciar F0–F5 ni la investigación general.

## 13. Estado final

**F6A resuelta; E19 no se declara completo.** Sin commit, push, merge, despliegue, reactivación de Claude ni modificaciones de aprobaciones, retenciones o respaldos. HEAD continúa en el checkpoint de recuperación. El árbol conserva las modificaciones F6A y las 170 capturas sin seguimiento; no está limpio.

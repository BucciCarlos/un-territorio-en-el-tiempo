# 7F-B1 — Estabilización de interfaz y regresiones E2E

Fecha: 18 de octubre de 2026. Estabilización técnica verificada; sin aceptación editorial ni publicación.

## Base y alcance

Rama `fase-7fb-estabilizacion`, worktree independiente
`/home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-estabilizacion`, creado desde
`4dc915c4d1854394fef2c7b472740dc3c75f37b4`.
Se consultó el grafo 0.9.69 de ese mismo checkpoint, sin regenerarlo, y se contrastaron
`buildBibliography`, `SourceList`, `RefSources`, `Citation`, `BibliographyProvider`,
`buildInventory`, `componentDependencies` y el validador público con el código real.
Leídos el informe de pausa, el informe 7F-A (incluidos los 989 bloques JSON procesados
localmente), FRONTEND-FASE7F-B y los contratos editoriales 6P/7P-B.

No se editan identidades, catálogos, procedencias, metadatos bibliográficos, licencias,
acontecimientos, geometrías ni validadores editoriales. Los ocho casos de identidad y
las catorce manifestaciones quedan para la auditoría documental paralela.

## 1. Fallos iniciales reproducidos y causas

1. **Retorno táctil, 390 px:** el E2E original termina con 23 comprobaciones positivas y
   un timeout de 30 s esperando foco en la cita tras tocar fuera de la tarjeta. Una traza
   `pointerdown`/`focusin`/`focusout` muestra tarjeta → cita → `main#map-region`, con
   `inert=false` al final. El cierre desmontaba el fondo en pointerdown sin cancelar
   los eventos compatibles de ratón del gesto táctil: el mapa podía tomar el foco.
2. **Atrás del navegador:** sobre el WIP inmutable, abrir una cita y volver deja
   `#h=s14`, biblioteca cerrada, `document.activeElement=BODY`. El listener de historial
   cambiaba el estado abierto pero omitía la restauración que sí hacía el botón Cerrar.
3. **Campeones, accesibilidad:** 34/35; falla axe `region[moderate]` sobre el tooltip
   bibliográfico (`#\\:r9\\:`). El portal se montaba directamente en `body`, fuera de
   cualquier landmark. El foco de teclado y su outline pasan: el fallo histórico de
   outline no se reprodujo en esta máquina.
4. **Espera censal de 7A:** el helper compartido de navegación esperaba el ID censal en
   el HUD de escenas históricas. Los censos usan `data-period` y su estado temporal;
   cada corte agotaba una espera de 8 s antes de continuar por catch. No era una espera
   necesaria de renderizado ni evidencia de lentitud de aplicación.

La evidencia inicial y las comprobaciones posteriores están en `evidencias/`.
`7a-before.json` es una corrida exploratoria: el servidor 4188 fue reconstruido durante
esa batería. Se conserva como diagnóstico, **no** se usa como comparación de rendimiento
antes/después. La comparación controlada usa el build WIP inmutable servido en 4189.

## 2. Cambios aplicados

- Cancelar el gesto predeterminado y su propagación al cerrar desde el fondo de ambos
  overlays. No se añaden demoras ni reintentos.
- Compartir la restauración de scroll/foco entre cierre explícito y retorno por
  historial; usar el acceso general si el elemento de origen ya no existe en el DOM.
- Alojar el tooltip en un `aside` complementario con nombre accesible, conservando
  `role=tooltip`, `aria-describedby`, contenido textual y posicionamiento del portal.
- Añadir regresiones unitarias de gesto exterior y Atrás. Ampliar el E2E con Tab real,
  Atrás/Adelante, cierre/acción táctiles reales y axe con el tooltip visible.
- Registrar versión de Chrome, etapa, crash de página, separación de frames,
  desconexión del navegador y exit code, para diagnosticar futuros incidentes CDP.
- Corregir el predicado censal del E2E 7A. Conservar timeouts y criterios de aceptación.
- Permitir indicar el SHA real de referencia en la medición comparativa y comprobar
  que el zoom efectivamente aumentó y se obtuvieron fotogramas. Umbrales intactos.

El contrato del autor se conserva: **en escritorio un clic en el código abre la
entrada exacta; no hay otro botón. En móvil el primer toque abre la tarjeta y «Ver
fuente completa» abre la entrada.**

## 3. Diagnóstico de «Navigating frame was detached»

La evidencia histórica termina en `FrameManager.#onClientDisconnect`, no en una
excepción React. En un control determinista sin la aplicación, un documento HTML local
con una imagen pendiente y una desconexión CDP reproduce **el mismo mensaje y la misma
cadena de LifecycleWatcher → FrameManager → onClientDisconnect**. El navegador propio
se reconectó y cerró después; no se detuvo ningún proceso ajeno.

Se distinguen tres condiciones controladas: cerrar Chrome antes de confirmar el
primer documento produce `net::ERR_ABORTED`; desconectar CDP antes de esa confirmación
produce `TargetCloseError`; desconectarlo después, con un recurso aún pendiente,
produce `Navigating frame was detached`. La firma depende del momento del ciclo de
navegación y no requiere desmontar componentes de la app.

Esto acredita una causa de infraestructura compatible con la traza histórica, **no
identifica quién interrumpió aquella conexión**. No hay logs suficientes para atribuir
el incidente original a un crash, límite de recursos, cierre externo o reinicio de
Chrome. No se lo clasifica como un defecto de aplicación ni se oculta con retries.

En las tres corridas nuevas del E2E de aplicación se observaron cero separaciones
inesperadas: la inicial terminó antes por el defecto de foco; la intermedia completó
58/58 y la final 60/60. Las dos instrumentadas solo registran la desconexión esperada
al cerrar el navegador (exit 0), sin crash ni errores JavaScript. Los controles
inducidos se conservan aparte y no se cuentan como fallos de la aplicación.

## 4. Accesibilidad y revisión visual

Comprobados en Chrome real headless: hover textual sin botones ni URL, retirada del
cursor, Escape sin cerrar el contexto histórico, Tab/Enter y foco visible, entrada
exacta resaltada y dentro del viewport, recorrido de desplegables/enlaces, cierre con
Escape/botón/fondo, Atrás/Adelante, retorno de foco/scroll/hash y ausencia de navegación
histórica por flechas dentro de la biblioteca.

A 390×844 y 320×640 se usan toques reales para abrir la tarjeta, cerrarla y activar
«Ver fuente completa», además de ratón en dispositivo híbrido. Sin desbordamiento;
la tarjeta queda separada del borde inferior y la ficha completa sigue siendo vertical.
Se inspeccionaron capturas de tarjeta de 320 px y biblioteca de escritorio. Las capturas
permanecen en `/tmp/7fb-b1-final-shots/`, fuera de Git.

Axe pasa en siete estados bibliográficos: tooltip de escritorio, biblioteca de
escritorio, tarjetas y bibliotecas de ambos tamaños móviles, y compilación pública
sintética móvil. Campeones pasa 35/35, incluidos axe y foco de teclado. El tooltip
mantiene su relación `aria-describedby` y el diálogo `aria-modal`, nombre accesible,
confinamiento de teclado y fondo inerte. No se afirma una prueba manual con NVDA,
VoiceOver, Safari, Firefox ni hardware táctil real.

## 5. Rendimiento y regresiones de mapa

Se inspeccionaron los límites de render: `buildBibliography` está memorizado por
`data/geoBase` y los trazados de referencia/base física se calculan por datos/proyección.
El zoom tiene estado en StoryMap. No se identificó en esta reproducción un cálculo
bibliográfico nuevo en cada fotograma que justificara una optimización de aplicación;
no se cambió el renderizador, la cronología, el encuadre ni la cartografía.

La comparación formal usa el build WIP inmutable de 4189 y el build final de 4188,
mismo Chrome, dimensiones y CPU ×4 donde corresponde, tres rondas alternadas por
versión/escenario y medianas. No se ejecutan otras baterías de esta tarea durante las
muestras. Se conserva cada muestra, no solo su mediana. El test ahora falla si no
amplió realmente el mapa o si no obtuvo fotogramas. Los límites absolutos y relativos
originales permanecen iguales.

7A pasa 46/46; Barco 59/59; lugares indígenas 65/65. Las tres verificaciones de fluidez
que fallaban en reportes de la otra PC pasan aquí: 7A escritorio 21,8 vs 21,7 ms;
Barco III 21,7 vs 20,5 ms (46 fps); lugares 24,1 vs 24,3 ms (41,4 fps). No se puede
reconstruir la carga ni las características de la otra máquina: se clasifican como
fallos históricos no reproducidos en este entorno, sin afirmar una causa definitiva.

Los E2E de mapa cubren el mismo SVG entre modos, costa/base azul y ríos, censos,
Malvinas, Barco I–III/Santiago, fichas de lugares y ausencia de puntos patrimoniales
retenidos, controles, leyenda, límites actuales y dependencias de publicación. Sus
baterías se ejecutaron tras los arreglos de foco y antes del cambio semántico del
landmark; este último se validó nuevamente en 7F-B/Campeones, sin tocar código de mapa.

### Comparación controlada contra el WIP obligatorio

Medianas de tres muestras por versión; tiempos en milisegundos. Los porcentajes son
fotogramas de más de 50 ms. Los 18 registros completos están en `evidencias/performance.json`.

| Escenario | Media WIP → B1 | p95 WIP → B1 | Largos WIP → B1 | Control existente |
| --- | --- | --- | --- | --- |
| Escritorio, lugares | 25,49 → 25,83 | 50,10 → 66,60 | 5,57 % → 5,18 % | Pasa |
| Escritorio, Barco | 22,27 → 21,98 | 66,60 → 66,70 | 7,24 % → 7,08 % | Pasa |
| Móvil, lugares, CPU ×4 | 16,67 → 16,67 | 16,70 → 16,80 | 0 % → 0 % | Pasa |

El p95 de lugares varía entre 50/50,1/66,7 ms en WIP y 66,6/50/116,7 ms en B1.
Una de las tres muestras actuales alcanza media 28,95 ms; no se descarta ni se oculta.
La mediana p95 aumenta 16,5 ms, dentro del margen previo de 16,7 ms, con media casi
igual. Tres rondas no permiten atribuir causalidad a ese escalón: queda como riesgo de
variabilidad al probar otro hardware. El E2E absoluto de lugares pasó a 41,4 fps.
No se afirma una mejora universal ni ausencia de jank en todas las muestras.

## 6. Pruebas realizadas y resultados finales

Entorno: Node v18.19.1, npm 9.2.0, Chrome/155.0.8059.84, Vitest 2.1.9. Dependencias
instaladas con `npm ci --no-audit --no-fund` desde el lockfile, sin modificar versiones.
Baterías secuenciales; una única ejecución completa de unitarios.

| Verificación | Resultado |
| --- | --- |
| Unitarios focalizados, iniciales → finales | 30/30 → 32/32 |
| Unitarios completos finales | **663/663, 24 archivos**, 274,04 s |
| Comparación con el rescate previo | 661 + 2 regresiones nuevas de foco = 663; comprobadas aquí |
| E2E 7F-B final | **60/60**, incluyendo siete estados axe y publicación sintética real |
| E2E Campeones final | **35/35**, antes 34/35 por región del tooltip |
| E2E 7A | **46/46** |
| E2E 7B-1 (Barco) | **59/59** |
| E2E 7B-2 (lugares indígenas) | **65/65** |
| E2E cronología | **41/41** |
| E2E 6Q-D (controles/jerarquía) | **141/141** |
| E2E 6Q-C (mapa azul) | **54/54** |
| E2E 6Q (censos y modos) | **52/52** |
| Comparación de rendimiento, 18 muestras | Tres escenarios pasan, con variabilidad documentada |
| `npm run typecheck` | Exit 0 |
| `node scripts/check-bibliography.mjs` | Exit 0, `integrityErrors=[]`, pendientes documentales intactos |
| `npm run build` | Exit 0, vista local de revisión |
| `npm run inspect:dist` | Exit 0, 41 archivos y hashes/conteos correctos |
| Inspector público en fixtures aislados | Exit 0 en los E2E positivos |
| `npm run publish:check`, ledger real | **Exit 1 esperado: BLOQUEADO**, ninguna aprobación |

No quedan fallos nuevos conocidos en estas baterías. Los límites y pendientes de las
secciones siguientes siguen vigentes; esto no declara terminada ni aprobada toda 7F-B.
Los JSON completos, resúmenes de comandos, procedencia y hashes están en `evidencias/`.
Los logs auxiliares completos de la sesión permanecen en `/tmp/7fb-b1-*.log`.



## 7. Pendientes y límites de esta entrega

- Permanecen los ocho casos de identidad y catorce manifestaciones documentales; no se
  resuelven ni se editan sus licencias o significado. Tampoco se completan campos por
  inferencia. El comprobador sigue mostrando 201 identidades, 193 códigos, 27 entradas
  con advertencias y cero errores de integridad estructural.
- No se identifica la causa externa exacta de la desconexión histórica. Si reaparece,
  revisar `stage`, `lifecycle`, `page-crash`, `browser-disconnected` y exit code del
  JSON nuevo; el control local explica la firma, no reconstruye aquella sesión.
- Hay variabilidad de rendimiento documentada, especialmente un p95 de lugares de
  116,7 ms en una muestra. La comparación pasa por el criterio de medianas ya vigente;
  otro hardware o carga requiere nueva medición comparable, conservando umbrales.
- La suite completa conserva advertencias React `act(...)` y CSS `NaN` observadas en
  el rescate previo. No se cambian cálculos cartográficos ni se realiza limpieza ajena
  a los defectos reproducidos. El build conserva el aviso de chunk JS mayor de 500 kB.
- No se vuelven a auditar aquí las incidencias históricas de `sync:check` ni E2E 6M,
  ni se declaran cerradas. No se ejecuta otra fase.

## 8. Regresiones y riesgos de integración

La cronología I–VI, censos y Malvinas como hitos internos, mapa/base azul, Barco,
lugares indígenas, controles, leyenda y composición pública se mantienen bajo las
baterías identificadas en la tabla final. No se reemplazan los umbrales para convertir
fallos en positivos. Los informes iniciales siguen disponibles sin reescribirlos.

La rama parte directamente del WIP, no de main ni de una integración posterior.
La auditoría documental paralela no se modificó ni se incorporó. Si sus cambios alteran
metadatos, identidades, códigos o licencias, deben recalcularse hashes e inventario 6P
y repetirse las verificaciones relevantes al integrar; los positivos sintéticos no
otorgan aprobación real. Pueden requerir conciliación los tests que fijan conteos
bibliográficos. No se hizo esa integración.

## 9. Ledger y preservación

`frontend/content/aprobaciones.json` conserva exactamente los bytes de la base y SHA-256:
`d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.
Lista de aprobaciones y declaración pública vacías. `publish:check` debe salir con
código 1; los positivos públicos usan exclusivamente copias temporales con aprobaciones
sintéticas. No se modifica ningún validador para obtener positivos.

No se cambian `main` (`6e0a6b6af736f05aa1979b6d1424b006a5ba727e`),
`integracion-7-i1` (`05bb89162d1a1bee2113232da5332ba3980db958`) ni
`fase-7f-bibliografia` (`4dc915c4d1854394fef2c7b472740dc3c75f37b4`).
El worktree original conserva `fase-7b2-integracion`, HEAD
`90e17644efaebf5ce13abd77e697b4aadb4570f1`. No hubo push, merge, rebase ni despliegue.
Solo se crea el commit local solicitado, autor y committer
`BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías de IA.

## 10. Comandos para inspección visual y repetición

Desde una terminal propia, después de terminar esta entrega (los servidores de prueba
se cierran al finalizar):

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-estabilizacion/frontend
npm run build
node scripts/serve-dist.mjs 4188
```

Abrir `http://127.0.0.1:4188/#h=s14`, Contexto → Fuentes. En PC, pasar el cursor y
hacer clic en el código; volver con botón, Escape o Atrás. En DevTools usar 390×844 y
320×640 con emulación táctil: primer toque → tarjeta → «Ver fuente completa». Revisar
`#h=qc-barco-ii`, `#h=s01`, `#h=malvinas-03` y `#p=corte-1895` para mapa/cronología.

Con ese servidor ya iniciado, en otra terminal:

```sh
BASE_URL=http://127.0.0.1:4188/ \
  SHOTS_DIR=/tmp/7fb-b1-inspeccion \
  REPORT_JSON=/tmp/7fb-b1-inspeccion.json node scripts/e2e-fase7fb.mjs
npm run typecheck
node scripts/check-bibliography.mjs
npm test -- --maxWorkers=1 --minWorkers=1
npm run inspect:dist
npm run publish:check  # código 1 esperado con el ledger real vacío
```

Para repetir la comparación mientras exista la copia temporal inmutable, servir en
otra terminal `node scripts/serve-dist.mjs 4189 /tmp/7fb-b1-baseline/dist` y ejecutar,
sin otras baterías simultáneas:

```sh
REFERENCE_URL=http://127.0.0.1:4189/ \
  REFERENCE_COMMIT=4dc915c4d1854394fef2c7b472740dc3c75f37b4 \
  BASE_URL=http://127.0.0.1:4188/ \
  REPORT_JSON=/tmp/7fb-b1-rendimiento.json node scripts/performance-fase7fb.mjs
```

La copia en `/tmp` es auxiliar y puede desaparecer tras limpieza del sistema; no es
parte del commit. `evidencias/bundle-provenance.json` conserva la procedencia y los
hashes de los builds usados. `tested-source-sha256.json` identifica los bytes probados.
El grafo técnico original permanece sobre 4dc915c; no se regeneró para esta rama.

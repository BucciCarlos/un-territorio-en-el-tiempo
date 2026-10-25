# Fase 7T-E — Optimización del mapa base y unificación visual

## Resultado

**La base física conserva el mismo azul en las ocho fechas revisadas; se retiraron de la historia el relleno nacional dominante, el halo y la trama diagonal decorativa.** La cartografía política sigue visible en investigación local, con sus fechas, fuentes, incertidumbre y estado NO APROBADA. No se ocultaron todas las geometrías para obtener fluidez.

En el ensayo local de arrastre, 1782 pasó de **145,9 a 18,2 ms por cuadro** de mediana y 1867 de **33,4 a 20,2 ms**. El trazado problemático pasó de **752.496 a 24.360 caracteres** y de **2.533 a 17 subtrazados**. No se modificó ningún archivo cartográfico original.

Rama inicial `integracion-7-i2`, HEAD `2883bc2e8240644c68d7fa1a8b61bb1d4bb91e55`, árbol limpio. Se revisó la integración de Campeones. Durante la intervención se incorporó su ajuste independiente `b2523a9` (alto del panel y cabecera): se conservó íntegro. Los cambios de esta tarea no incluyen `Story.tsx`, `Champions.tsx`, su CSS ni sus tests específicos.

La ruta de este informe ya estaba ocupada por el informe de Campeones: su contenido, incluida la actualización concurrente, se preservó completo en [INFORME-CAMPEONES.md](INFORME-CAMPEONES.md). Sus capturas permanecen intactas.

## 1. Origen exacto de las diferencias

| Elemento | Archivo y activación anterior | Diagnóstico |
|---|---|---|
| Red blanca austral de 1782 | `map/TerritorialLayer.tsx`, geometría externa `ign-local-18`, OBJECTID **1**, «Intendencia de Buenos Aires»; referencia seleccionada por el proveedor temporal | No era malla departamental ni una nueva capa de ríos. Era el contorno nominal IGN, con miles de componentes costeros/insulares pequeños, dibujados todos con el mismo trazo claro discontinuo. Aparecía también en 1820 al conservarse la referencia anterior de 1782. |
| Geografía física | `story/StoryMap.tsx`, `base`: tierra, lagos y tres escalones de ríos Natural Earth | Se mantiene. Los escalones de ríos dependen del zoom; las costas y el agua no son límites políticos de época. |
| Relleno y borde dominante | `StoryMap.tsx`, `.sx-ref__land`, `.sx-ref__halo` | Contorno de referencia contemporánea derivado de la base censal fundida. El tono `normal` de capítulos tardíos activaba relleno, borde intenso y halo; no era una geometría histórica de 1867. |
| Diagonales | `sx-hatch` y dos paths `data-ref="hatch"` | Textura decorativa activada por ese mismo tono; **no constituía la advertencia editorial IGN**. Se retira de la historia y se conserva únicamente en el modo autónomo de Campeones, cuya presentación no se cambió. |
| Marco censal | `sx-census-frame` | Referencia de extensión del corte, distinta de departamentos y de organización política. Se mantiene tenue y no se duplica cuando está activa la referencia actual opcional. |
| Malla estadística | `map/CensusLayer.tsx` | Ya estaba oculta desde 7T-D. No se revirtió esa decisión: siguen las áreas de consulta transparentes y el resalte individual elegido. |

La escena `s13` de 1867–1881 continúa excluida editorialmente: no se habilitó su cartografía ni su contenido. No debe confundirse su falta de geometría política con el ajuste visual de esta fase.

## 2. Causa y medición de rendimiento

Antes, cada evento de zoom/arrastre actualizaba `StoryMap`, y `TerritorialLayer` volvía a ejecutar `geoPath` y el cálculo del centroide sobre las mismas geometrías. En 1782 son cinco entidades SVG; una sola contiene los miles de componentes que originaban la saturación. El problema principal era **complejidad del trazado y reprocesamiento por cuadro**, no una explosión del número de nodos DOM.

Protocolo reproducible: Chrome headless local, Vite permanente 5199, escritorio **1440×900**, movimiento reducido, misma vista general, 60 movimientos de arrastre sincronizados con `requestAnimationFrame`; se descartan los cinco primeros intervalos y se comparan 55. La ejecución final se hizo sin tests paralelos. Se guardaron metadatos, longitudes y conteos, no los strings SVG ni coordenadas. Se comprobó además zoom real con rueda.

| Estado | Elementos SVG antes → después | Mediana ms antes → después | P95 ms antes → después | Intervalos >33,4 ms, de 55 |
|---|---:|---:|---:|---:|
| 1617 | 88 → 88 | 16,7 → 16,7 | 17,6 → 29,6 | 0 → 0 |
| 1782 | 106 → 106 | **145,9 → 18,2** | **163,7 → 28,2** | **55 → 0** |
| 1867 | 51 → 48 | **33,4 → 20,2** | 44,6 → 33,4 | 25 → 2 |

En 1782 la mediana del intervalo disminuyó aproximadamente **87,5 %**. El P95 de 1617 aumentó aunque su mediana quedó estable: estos datos son un ensayo local aproximado, no garantía de FPS en otros equipos ni de mejora de todas las métricas. Una medición intermedia coincidió con tests intensivos y no se utilizó como comparación final. [MEDICIONES-MAPA.json](MEDICIONES-MAPA.json) conserva la medición inicial y la final.

## 3. Corrección estructural del dibujo

Nuevo helper **`map/territorialDisplay.ts`**, usado solo para dibujar:

- Generalización Douglas–Peucker con distancia medida en la proyección base: **1 px** de tolerancia. Conserva vértices de origen, cierre y al menos cuatro posiciones por anillo; no agrega límites nuevos.
- En multipolígonos omite componentes menores de **6 px de extensión o 36 px²** en esa proyección. Conserva siempre el componente mayor de cada entidad, incluso si toda la entidad es pequeña. Las cinco jurisdicciones siguen presentes: no hay filtrado por nombre, año o identificador IGN.
- No escribe la versión simplificada en datos, fuentes, cachés de publicación o archivos externos. No modifica el FeatureCollection recibido ni el paquete original.
- El dibujo permanece estable durante el gesto. Sus paths y centroides se memorizan por geometrías y proyección; el zoom transforma el grupo SVG y ajusta los rótulos, sin reconstruirlos por cuadro. Un cambio de proyección al redimensionar sí recalcula el dibujo.

El contorno de Buenos Aires de 1782 conserva **17 componentes legibles** en esta vista, frente a 2.533 originales. La reducción de su string SVG ronda **96,8 %**. El detalle costero que no explica una división política queda respaldado visualmente por la geografía física tenue. No se afirma que esa generalización reproduzca todos los canales o sirva para medir fronteras. La leyenda añade: **«Dibujo generalizado; detalle costero menor omitido. No sirve para medir límites.»**

Los límites nominales de investigación pasan a azul grisáceo, trazo de 0,9 px y opacidad 0,55 para referencias no respaldadas como vigencia; conservan discontinuidad. La categoría de frontera histórica principal mantiene 1,8 px; no se reclasificaron referencias como fronteras verificadas para ganar contraste. La selección temporal no cambió.

## 4. Base uniforme y referencias separadas

`styles/mapBase.css`, importado por `StoryMap`, contiene las reglas específicas de esta intervención. Su especificidad evita que el tono narrativo heredado cambie la base en capítulos tardíos. Se corrigió una precedencia detectada por la comprobación de color real del navegador; no se modificó su aserción para aceptar dos colores.

- **Base física:** mismo relleno `#112536`, costas discretas, lagos y ríos originales. No cambia con el año o el tono del capítulo. El fondo atmosférico narrativo existente no se rediseñó.
- **Contorno actual:** sin relleno ni trazo por defecto en las escenas ordinarias; sus formas siguen disponibles para composición y para las manchas indígenas existentes. Al activar «Límites actuales» se muestra una referencia discontinua y tenue, sin textura ni relleno. La leyenda mantiene su identificación contemporánea.
- **Censos:** marco estadístico discreto, sin nuevo relleno nacional. Al activar la referencia actual no se pinta además el marco duplicado. Las unidades menores permanecen invisibles salvo consulta/resalte individual.
- **Política histórica:** se dibuja por encima, independiente de activar censos; mantiene títulos, fechas y fuentes en la leyenda. La forma de 1852 que aparece en consultas posteriores sigue rotulada como referencia anterior, no como frontera vigente de 1884 o la actualidad.
- **Campeones:** se reconoce la clave de modo `campeones` que ya entrega `Story`; conserva su presentación del país, estrellas, panel, lectura y cámara. Las nuevas reglas de base excluyen expresamente ese modo. No se tocaron sus componentes ni sus controles.

Las manchas indígenas, máscaras, controles «Antes», catálogo, cronología, Malvinas y atribuciones no se alteraron. Quitar la textura decorativa no quitó el estado NO APROBADA ni ninguna reserva histórica o de derechos.

## 5. Verificación visual y capturas

[Script reproducible](../../frontend/scripts/e2e-mapa-7te.mjs), desde `frontend`:

```sh
PHASE=antes SHOTS_DIR=/tmp/territorio-7te node scripts/e2e-mapa-7te.mjs
PHASE=despues SHOTS_DIR=/tmp/territorio-7te node scripts/e2e-mapa-7te.mjs
```

Para una nueva comparación «antes», ejecutar la primera orden sobre la versión anterior al ajuste; las capturas y mediciones originales de esta sesión ya están preservadas. El script no inicia, detiene ni reemplaza servidores. Rechaza guardar capturas dentro del repositorio.

Fechas comprobadas por enlace directo: **1617, 1782, 1820, 1852, 1867, 1884, censo 1914 y escena contemporánea s20**; 1852 y 1884 utilizan el inspector de investigación existente donde corresponde, identificado en la leyenda y sin refecha del relato. También se comprobó navegación real hacia atrás de 1782 a 1617, zoom, referencia actual opcional, entrada/salida de Campeones, controles y sombras de «Antes», y acceso al hilo Malvinas. **32/32 verificaciones correctas**, cero errores JavaScript. En móvil **390×844**, jurisdicciones y avisos presentes y sin desborde horizontal.

Capturas antes/después inspeccionadas en escritorio y móvil. Permanecen fuera de Git por contener cartografía IGN pendiente de derechos:

```text
/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e-mapa/
  antes-1617.png       despues-1617.png
  antes-1782.png       despues-1782.png
  antes-1867.png       despues-1867.png
  antes-movil.png      despues-movil.png
  antes.json          despues.json
```

Sus SHA-256 figuran en `MEDICIONES-MAPA.json`. Las capturas antiguas de Campeones del repositorio no se reemplazaron con imágenes del piloto IGN.

## 6. Pruebas y aislamiento

| Comprobación | Resultado |
|---|---|
| TypeScript | Correcto. |
| Diez suites focalizadas | **124 casos comprobados**: primera ejecución 123 correctos y uno impedido por `spawnSync node EPERM`; repetición únicamente de ese caso con permiso de subproceso: correcto. No era una aserción fallida de producto. |
| Tests nuevos `mapa7te.test.tsx` | 3/3: conservación de entidad/componente mayor, cierre e inmutabilidad; reutilización de trazados y centroides en zoom; reconstrucción al cambiar proyección. Solo fixtures sintéticos. |
| Regresión territorial | B1 11, B2 5, B3 3 y preview 2, correctos. Tras el ajuste final, se revalidaron los tres tests nuevos, B2/B3 y el caso visual afectado de 6M. |
| Regresión directamente relacionada | 7A, 7D-M1, 7T-D y 7T-E Campeones incluidas en las diez suites. Los ocho tests de Campeones se repitieron correctos tras su commit concurrente. |
| Navegador | 32/32; fechas, arrastre, rueda, vuelta atrás, límites opcionales, reservas, móvil, Antes, Malvinas y Campeones. |
| Build público técnico aislado | Sin filtraciones de endpoint, inspector, ruta privada o IDs IGN; las dos rutas de investigación devuelven HTML de fallback sin geometrías. |
| Datos, motor y ledger | Sin diferencias en `frontend/public`, `frontend/content`, `src/temporal` o fuentes originales. |

El test previo de 6M que exigía un estilo distinto por capítulo se adaptó al comportamiento solicitado: conservar el tono narrativo, pero no encender relleno/trama/contorno actual al avanzar de época. Ahora exige referencia no enfatizada y ausencia de trama en la escena tardía. No se cambiaron validadores ni condiciones de aprobación.

Se observaron avisos React sobre `act()` y un valor `NaN` de posición en jsdom en las suites existentes; no hubo errores JavaScript en la comprobación real del navegador. No se amplió esta tarea a corregir su infraestructura.

[AISLAMIENTO-PUBLICO.json](AISLAMIENTO-PUBLICO.json) registra la compilación técnica con staging vacío, cinco archivos de HTML/JS/CSS/fuentes y cero GeoJSON. **No es una entrega editorial aprobada.** El preview efímero de prueba se cerró; el servidor permanente **5199** no se detuvo, reemplazó ni reinició.

## 7. Integridad y problemas pendientes

El payload externo activo mantiene SHA-256 **`437278156a6f77664c5c575af3e118878336eee37d7afd23a314e3bc9bc1a783`**, idéntico al registrado por 7T-B3. No se editaron geometrías IGN, censales o físicas. Tampoco se modificó el motor de selección temporal.

Ledger: cero aprobaciones; SHA-256 **`d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`**, intacto. No se actualizaron hashes editoriales ni se concedieron derechos por inferencia.

Pendientes que este ajuste no resuelve:

- Licencia de redistribución de los vectores IGN, cronología exacta de sus bordes y cobertura histórica incompleta. Los controles públicos siguen cerrados.
- El dibujo generalizado es de consulta visual, no una herramienta de medición. Al aumentar mucho el zoom no reaparece automáticamente todo el detalle costero descartado; se conserva en la fuente original para revisión documental.
- Queda geografía costera tenue de Natural Earth: no se pretende borrar fiordos o canales del mapa físico, sino evitar que miles de contornos del overlay nominal los conviertan en una red blanca dominante.
- Los censos conservan sus nodos transparentes de consulta, porque el usuario pidió preservar su funcionamiento. No se emprendió una optimización general del frontend.

Los cambios se limitan al dibujo territorial, presentación del mapa base, pruebas relacionadas y evidencia. No hubo push, merge, despliegue, nuevas aprobaciones, worktrees o investigación histórica adicional. La fase termina con el commit local de esta intervención.

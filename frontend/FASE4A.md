# Fase 4A — Integración funcional de los diez cortes censales

14/10/2026. Continuación de la Fase 3A. Escritura solo en `frontend/`. Se leyó `data/` y `research/`; no se modificó nada fuera de `frontend/`. Sin commits, push ni despliegue. **No se integraron los acontecimientos de la Fase 4C** (hay archivos suyos en `research/contenido-editorial/`; no se leyeron ni se usaron).

## Resumen

Los diez cortes del paquete 3B (1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010; 4.770 unidades) se ven en el atlas existente: se eligen en la línea de tiempo, se dibujan con sus geometrías reales, se pueden seleccionar por mapa o por una lista accesible, y cada unidad muestra sus atributos, su fuente y su licencia, con las advertencias del paquete. Los cuatro períodos anteriores a 1869 y «Hoy» siguen como en 3A (narrativos, sin geometrías). **Nada se marca como validado**: los cortes quedan `in_review` / `pending_validation` hasta una revisión histórica humana, y el validador impide elevarlos sin que esa revisión quede registrada.

Verificación: TypeScript estricto sin errores · **177 tests** pasan · build · inspección de `dist/` superada · **35/35 comprobaciones en Chrome real** (incluye cambio rápido de período, fallo de red, hit-test de 527 unidades y teclado).

## 1. Archivos modificados

**Nuevos**

| Archivo | Para qué |
|---|---|
| `scripts/sync-data.mjs` | Sincronización reproducible `../data` → `public/data`; verifica sha256, tamaños y conteos; `--check` no escribe |
| `scripts/inspect-dist.mjs` | Inspector del contenido publicable (`dist/`) |
| `scripts/serve-dist.mjs` | Servidor estático con gzip, para medir como un hosting real |
| `scripts/e2e-browser.mjs` | Prueba en Chrome real y mediciones (puppeteer-core) |
| `content/{periods,layers,sources,manifest}.base.json` | Narrativa 3A, entrada de la sincronización |
| `src/domain/census.ts` | Contratos de los cortes censales (propiedades de unidad, advertencias, metadatos) |
| `src/data/geometryStore.ts` | Carga diferida con caché LRU, aborto y descarte de respuestas obsoletas |
| `src/map/prepare.ts` | Orientación de anillos y densificado de aristas (reemplaza el contenido de `rewind.ts`) |
| `src/components/CensusInfo.tsx`, `UnitsPanel.tsx` | Advertencias, ficha de unidad, lista/búsqueda de unidades |
| `public/data/geo/censos/{año}.geojson` (10), `public/data/census/{viewer-metadata,integrity,SYNC}.json` | Datos publicados (copia verificada) |
| `tests/geometry.test.ts`, `tests/geometryStore.test.ts` | Tests de geometría real y de carga |
| `docs/capturas/*.png`, `docs/medicion-e2e.json` | Capturas y mediciones |

**Modificados**

`package.json` (+scripts, +`puppeteer-core` dev), `vite.config.ts` (sin sourcemaps en producción), `src/domain/{types,validate,visualContract}.ts`, `src/data/loader.ts`, `src/state/{atlasReducer,hooks,selectors}.ts`, `src/map/{MapCanvas,projection,rewind}.ts`, `src/components/{Timeline,Panel,LayerCard,SvgDefs,CategoryGlyph}.tsx`, `src/App.tsx`, `src/styles/{app,tokens}.css`, `public/data/{manifest,periods,layers,sources}.json` (ahora **generados**; `events.json` y `regions.json` siguen a mano y vacíos), `public/data/geo/README.md`, `tests/{app,contract,data-integrity,state,helpers}`, `tests/fixtures/synthetic.ts`, `README.md`. `tests/rewind.test.ts` se absorbió en `geometry.test.ts`.

## 2. Cortes integrados

Diez, con el número de unidades declarado en `viewer-metadata.json` y comprobado contra el archivo (en el visor, en los tests y en el navegador):

| Corte | Unidades | Marco insular/antártico en el corte | Particularidades que el visor declara |
|---|---|---|---|
| 1869 | 291 | Islas Malvinas | «Fronteras» aproximada según el autor; unidades nominales muy extensas; Malvinas sin código (id derivado) |
| 1895 | 424 | Islas Malvinas | «San Bernardo?» (nombre incierto); Malvinas sin código |
| 1914 | 454 | Islas Malvinas | Dos «Graneros» (Tucumán) con ids distintos |
| 1947 | 482 | Sector Antártico e Islas del Atlántico Sur (una sola unidad) | **Montecarlo excluida** (geometría degenerada); `LINK_ 54422` repetido con San Pedro; `TERR1947` |
| 1960 | 508 | ídem | «Zona Nacional Puerto La Plata» aproximada |
| 1970 | 508 | ídem | — |
| 1980 | 519 | Islas del Atlántico Sur; Sector Antártico | — |
| 1991 | 524 | ídem | — |
| 2001 | 533 | ídem | — |
| 2010 | 527 | ídem | — |

Total: 4.770 unidades. Cada corte tiene 1–2 unidades con geometría reparada tras la simplificación (marcadas en su ficha: «Villarino/Frontera (costa)» en todos; «Libertad», Chaco, de 1960 a 2010).

**Navegación.** La línea de tiempo tiene ahora 15 paradas en tres grupos separados por una ruptura de la línea: *Períodos generales · sin cartografía verificada* (4, bordes discontinuos), *Cortes censales · reconstrucciones retrospectivas* (10, fondo propio, línea punteada, marcas en rombo) y *Hoy*. El pie aclara que los cortes son fechas de relevamiento y no una cronología cartográfica continua; los lectores de pantalla oyen «período general, sin cartografía verificada». **El período inicial pasó a ser el primero con cartografía (1869)**, antes era el primero de la lista; `#p=` sigue funcionando.

## 3. Tamaños de los activos públicos

| Activo | Sin comprimir | gzip |
|---|---|---|
| 1869 / 1895 / 1914 | 683 / 839 / 869 KiB | 172 / 204 / 211 KiB |
| 1947 / 1960 / 1970 | 1087 / 1104 / 1105 KiB | 276 / 280 / 280 KiB |
| 1980 / 1991 / 2001 / 2010 | 1113 / 1117 / 1124 / 1122 KiB | 282 / 283 / 285 / 285 KiB |
| **Diez GeoJSON** | **10.164 KiB** | **≈ 2.557 KiB** |
| Metadatos (`viewer-metadata`, `integrity`, `SYNC`, periods, layers, sources, manifest) | ≈ 105 KiB | — |
| JS + CSS + HTML | 273 + 17 + 1 KiB | 90 + 4 + 1 KiB |
| **`dist/` completo (23 archivos)** | **10.560 KiB** | — |

(gzip: tamaños transferidos medidos en el navegador, p. ej. 1869 = 175.804 B y 2010 = 291.497 B.) El inspector confirma que `dist/` no contiene nada fuera de esta lista.

## 4. Cambios en los contratos

- **`HistoricalCategory` + `census_division_reconstruction`** (6 categorías). Las divisiones censales **no** se clasifican como `administrative_jurisdiction`; la ranura de jurisdicción formal sigue vacía. Contrato visual propio (cuadrícula fina, trazo 0,9, símbolo «cuadrado dividido»), leyenda con su nota: *«No es jurisdicción formal, control efectivo, frontera de época ni territorio indígena»*.
- **`AtlasData.census`** (`CensusViewerMetadata`): catálogo de advertencias, rótulo corto, limitaciones técnicas y fuente/licencia por corte. `AtlasManifest.files.census` indica dónde está. Nuevos tipos en `domain/census.ts` solo con campos que existen en los archivos (sin superficie, control, ocupación ni cambio).
- **Validador** (`validateAtlasData`): una capa censal debe tener `derivation: retrospective_reconstruction` e incertidumbre `retrospective_reconstruction`; **no puede pasar a «validado» sin `reviewedBy` y `reviewedOn`**; cada corte debe tener rótulo, atribución, fuente existente y las advertencias esenciales (reconstrucción, no jurisdicción, no control, no territorio indígena, contorno actual, simplificación). Nuevo `validateCensusFeatures`: cada unidad con nombre, `prov_cod`, `marco` y `flags` del vocabulario, y **rechaza** propiedades `area`, `superficie`, `control`, `ocupacion`, `cambio`. El conteo de unidades debe coincidir con los metadatos.
- **Carga**: `loadLayerGeometry` recibe `AbortSignal`; errores tipados con `kind: 'aborted'`. `FetchLike` acepta `init`.
- **Estado**: `selectedUnitId`, `focus` (pedido de encuadre con `nonce`), acciones `selectUnit` y `showUnitPanel`; cambiar de período limpia la selección (los ids no son estables entre cortes). Nueva pestaña `units`.
- **Mapa**: proyección cónica conforme (ver §7), márgenes por tamaño de pantalla (`mapPadding`), `focusRequest`, «Ver todo».

## 5. Rendimiento observado

Chrome headless (render por software, sin GPU) sirviendo `dist/` con gzip en `localhost`. Orientativo: dependen de la máquina. Script y datos crudos: `npm run e2e`, `docs/medicion-e2e.json`.

| Medición | Escritorio (1440×900) | Móvil emulado (390×844, CPU ×4, red 1,6 Mbps / 150 ms) |
|---|---|---|
| Carga inicial → 1869 dibujado | **≈ 215–240 ms** | **≈ 2,6 s** (≈ 280–300 KiB transferidos) |
| Cambio a otro corte (sin caché) → dibujado | **≈ 95–130 ms** (los diez) | 1,4 s (1895) · 1,8 s (1947, 2010): dominado por la red |
| Memoria JS tras cargar 1869 | ≈ 14 MB (≈ 1.040 nodos DOM) | ≈ 14 MB |
| Memoria tras recorrer los diez cortes | pico 42–112 MB sin recolectar (varía entre corridas) · **≈ 23–29 MB tras GC** · ≈ 1.470 nodos | ≈ 57 MB al final de la sesión |
| Zoom (rueda ×25), arrastre (40 pasos) y alejar (×25) en 2010 | 60 fps, ningún fotograma > 50 ms; hilo principal ocupado ≈ 10 % | 60 fps, ningún fotograma > 50 ms; hilo principal ocupado ≈ 16 % |

Cómo se logra: GeoJSON cargado por corte y solo al elegirlo; caché LRU de 3 cortes + el visible (comprobado: tras visitar los diez quedan ≤ 3 listos); trazados SVG calculados una vez por (geometría, proyección) y **no** en cada paso de zoom; selección por un único manejador delegado (sin 500 manejadores); `vector-effect: non-scaling-stroke`. Preparar un corte (orientar + densificar) cuesta ≈ 5–10 ms; generar los ≈ 750 KiB de trazado, ≈ 50 ms (Node).

**Límites de la medición**: el modo headless fija `requestAnimationFrame` en 60 Hz y no mide el costo de rasterizado de una GPU/CPU real; «60 fps» significa que el hilo principal no se bloqueó, no que un celular de gama baja sea igual de fluido. No se probó un dispositivo físico. Cada corte son ≈ 290–530 `<path>` (≈ 750 KiB de trazado): sin problemas en esta medición, pero un teléfono antiguo con el panel y el mapa abiertos conviene probarlo.

## 6. Tests ejecutados

`npm run verify` (typecheck + tests + build + inspección): **177 tests en 6 archivos, todos pasan, sin advertencias.**

| Archivo | Tests | Qué cubre |
|---|---|---|
| `data-integrity` | 19 | Paquete publicable sin errores; 10 cortes y 10 períodos snapshot; períodos previos a 1869 narrativos y sin geometrías; reconstrucciones ≠ jurisdicción; **nada validado**; cada GeoJSON contra el contrato y los metadatos; ids únicos en la serie (4.770); ausencia de campos de superficie/control; casos de borde (Montecarlo, Malvinas, código 99, Graneros ×2, «?»); hashes de `SYNC.json` = archivos = `integrity.json` 3B; contenido publicable = solo lo autorizado; sin ANIDA / NC-ND / IPUMS / INDEC 2022 / sintéticos; atribución CC BY 2.5 AR |
| `geometry` | 72 | **Polígonos reales de los diez cortes**: orientación horaria conservada e idempotente, ninguna unidad cubre un hemisferio, área esférica total coherente (no un complemento), id/propiedades intactos; densificado; Sector Antártico (al polo) finito; trazados válidos de todas las unidades; el continente cabe y ocupa > 80 % del encuadre; márgenes móviles; «Ver todo»; **un punto interior de cada unidad pertenece a esa unidad y a ninguna otra** (1869, 1947, 2010) |
| `geometryStore` | 8 | Solo se pide lo necesario; **respuesta tardía descartada**; cambios rápidos; caché acotada; error no cacheado y reintento; conteo que no coincide; propiedad `area_km2` rechazada; StrictMode |
| `app` | 43 | Períodos narrativos, línea de tiempo (grupos, teclado en 15 paradas), carga diferida y estado «cargando», **los diez cortes dibujados con su número exacto**, id ↔ trazado, advertencias esenciales, estados de capa, Montecarlo y encuadre antártico, selección por mapa y por lista (búsqueda sin acentos, provincia, teclado), ficha sin superficies, cambio de corte limpia la selección, **carrera 1895→1914**, error + «Reintentar», archivo corrupto, errores del paquete (red, ANIDA, validado sin revisión, sin advertencia esencial, JSON), pestañas, leyenda, hoja móvil, capas no censales sintéticas |
| `contract` | 23 | Reglas del validador incl. las censales y «validado sin revisión humana» |
| `state` | 12 | Reducer (selección, foco, limpieza), selectores, búsqueda de unidades |

**En navegador real (35/35)**: los diez cortes renderizan el número exacto de unidades sin trazados inválidos y con una sola capa; **hit-test de las 527 unidades de 2010** (se amplía cada una y `elementFromPoint` en un punto interior devuelve esa unidad: 527/527, 0 equivocadas); clic de ratón y toque seleccionan la unidad pulsada y el resalte coincide con su área; cambio rápido 1895→1914→1947→1914 con 1895 demorada 1,5 s: queda solo 1914; fallo de red → error con «Reintentar» → recuperación; teclado en la línea de tiempo, búsqueda → Tab → Enter; 1947: continente dentro del encuadre y aviso del sector antártico; «Ver todo» muestra el sector completo; móvil: sin errores de consola, sin scroll horizontal, objetivos táctiles ≥ 44 px, hoja abierta deja 226 px de mapa. Inspección de `dist/`: superada; con un archivo prohibido inyectado, falla (probado).

## 7. Problemas geométricos detectados

1. **Orientación.** Los 10 archivos traen anillos exteriores horarios (convención de d3, como declara el contrato 3B); la preparación lo verifica y es idempotente. Con la convención RFC 7946 (antihoraria) cada unidad se dibujaría como el complemento de la esfera: ya lo cubrían los tests de 3A; ahora se comprueba con las 4.770 unidades reales.
2. **Aristas largas.** Hay pocas aristas > 1° (6 en 1869; 13 en 2010; la mayor, 35°, en el sector antártico). d3 las uniría por círculo máximo y las curvaría hasta varios grados hacia el polo, mientras que la fuente las define sobre paralelos/meridianos. `prepare.ts` las subdivide linealmente en lon/lat (+6 vértices en 1869, +59 en 2010). Solo afecta al dibujo; el GeoJSON publicado no cambia.
3. **Sector Antártico: Mercator no sirve.** Llega a lat −90°, que Mercator no puede representar (en una prueba previa con la unidad real el sector salía casi el doble de alto que en cónica). Se cambió a **cónica conforme** (meridiano central −64°, paralelos −30° y −55°): el polo es un punto finito y la unidad se proyecta completa (comprobado en 1947–2010).
4. **Encuadre.** Se encuadra una caja fija sobre el continente y las Malvinas; el sector antártico y las islas del Atlántico Sur quedan **fuera de vista pero no ocultos**: un aviso persistente los nombra y «Ver todo» (⤢) encuadra el conjunto completo. El continente conserva > 80 % del alto del mapa en los diez cortes. En 1869–1914 no hay aviso (solo Malvinas, que cabe). En pantallas angostas se reserva margen superior para que los rótulos no tapen geometrías.
5. **Unidades menores de 2 px al zoom inicial.** ≈ 29–30 unidades (Capital Federal y partidos del Gran Buenos Aires) no son seleccionables con precisión al encuadre inicial: hay que acercar o usar la lista (que además las encuadra). A zoom ampliado, 527/527 se seleccionan correctamente. El primer intento de hit-test al zoom inicial «falló» por esto y por apuntar a bordes de unidades vecinas; lo que se midió era la resolución, no un error de correspondencia.
6. **Montecarlo (Misiones, 1947).** Sin geometría en la fuente (excluida en 3B). El visor lo dice en la pestaña Unidades. Ojo: su `LINK_ 54422` lo comparte **San Pedro**, y el id `1947-54422` corresponde a San Pedro; el visor no asume ninguna relación entre ambas.
7. **Entidades sin código o ambiguas.** Malvinas (1869, 1895): sin `LINK_`, id derivado, se muestra «Sin código en la fuente». Código `99` («Patagonia resto» 1869, `TERR1947` 99 en 1947): se muestra «sin provincia actual · convención del autor». Dos «Graneros» en 1914: se distinguen por id y `LINK_`.
8. **Relleno de las unidades.** El contrato visual de la categoría define una trama de cuadrícula (la leyenda la usa), pero en el mapa las ≈ 290–530 unidades de un corte se dibujan con relleno plano tenue y trazo fino. Fue una decisión de legibilidad y costo; **no se comparó por medición contra el patrón SVG**.

## 8. Incidencias pendientes

1. **Revisión humana y auditoría 4B** pendientes. Hasta entonces todo sigue «en revisión»; la interfaz lo dice en la cabecera, el panel, la capa y el manifiesto. No se declara aprobada ninguna cartografía.
2. **El zoom/desplazamiento persiste al cambiar de corte** (útil para comparar un mismo lugar a lo largo del tiempo, como en 3A). Si se acerca a una unidad y se cambia de corte, el nuevo corte aparece acercado; «Encuadre inicial» (⌂) restablece. Decisión de producto a confirmar.
3. **Rendimiento solo medido en Chrome headless** sin GPU. Falta un dispositivo móvil real, Firefox y Safari.
4. **Hoja móvil abierta:** el mapa baja a ≈ 226 px y el país se ve pequeño (se oculta la tarjeta flotante para no duplicar la ficha). Funciona, pero la experiencia móvil de lectura + mapa simultáneos es mejorable.
5. **Accesibilidad:** probada con roles ARIA, teclado y Chrome; **sin lector de pantalla real**. Los trazados no son enfocables uno a uno (a propósito: 500 paradas de tabulación); la alternativa completa es la lista de unidades.
6. **Textos que vienen del paquete tal cual:** la nota «Fase 3B: validación técnica automatizada (data/scripts); falta revisión histórica humana» (jerga interna) y los nombres sin acento («Sector Antartico»). Conviene reformularlos en origen, no en el visor.
7. **Licencia/atribución:** se muestra la atribución CC BY 2.5 AR en una franja bajo el mapa, en cada ficha y en la pestaña Fuentes, con la lista de cambios (simplificación, recorte, ids, orientación…). Falta que quien edita confirme la licencia de los derivados (`data/LICENCIAS.md` §5) y revise el texto.
8. **Dependencias de desarrollo:** `npm audit` marca 13 avisos (2 críticos, 8 altos), **todos en herramientas de desarrollo**; en producción: 0. Seis venían de vite/vitest (se corrigen con Node ≥ 20; este entorno tiene 18.19, no se tocó) y siete se sumaron con `puppeteer-core` (cadena de descarga de navegadores/proxy que el script no usa). Si molesta, `puppeteer-core` y `npm run e2e` pueden retirarse sin afectar al resto.
9. **Sin prefetch** del corte contiguo; cada corte nuevo paga la descarga (≈ 175–290 KiB gzip).
10. **Referencia contemporánea del IGN** (período «Hoy»): sigue sin archivo, como en 3A. Las correspondencias entre cortes (`data/derived/`) y los originales no se integraron (no estaban en la lista autorizada).
11. **Los cortes 1970–2010 son casi idénticos en tamaño y estructura**: el visor no compara cortes ni calcula cambios (no se pidió, y 3B advierte que no se valide ninguna comparación de superficie).

## 9. Capturas (`docs/capturas/`)

| Archivo | Muestra |
|---|---|
| `escritorio-1869-unidad.png` | Corte 1869 con «Patagonia resto» seleccionada en el mapa, rótulo obligatorio, advertencias, atribución y la línea de tiempo por grupos |
| `escritorio-1947-encuadre.png` | 1947: aviso de unidades fuera de encuadre, Montecarlo sin geometría, pestaña Unidades |
| `escritorio-1947-ver-todo.png` | 1947 tras «Ver todo»: sector antártico/insular completo con la proyección cónica |
| `escritorio-2010-capas.png` | 2010, pestaña Capas: estado «Cartografía pendiente de validación», «En revisión», advertencias |
| `escritorio-2010-oscuro.png` | Modo oscuro, pestaña Unidades |
| `escritorio-error-de-carga.png` | Fallo de red en 1895: error con «Reintentar», nada dibujado |
| `movil-1869.png`, `movil-1947.png` | Móvil (390×844): mapa libre de rótulos sobre geometrías, atribución, controles |
| `movil-1869-unidad.png`, `movil-1869-ficha.png` | Selección por toque y hoja con la ficha de atributos |

## 10. Cómo probar localmente

```bash
cd frontend
npm install
npm run sync:check        # (opcional) public/data coincide con ../data
npm run dev               # http://localhost:5173  → abre en el corte 1869
# o, con el build:
npm run build && npm run serve:dist     # http://localhost:4173 (con gzip)
```

Pruebas sugeridas a mano:
1. Línea de tiempo con flechas ←/→, Inicio/Fin; observar los tres grupos y la ruptura entre ellos.
2. Elegir 1947 → aviso «Fuera del encuadre inicial…» → **Ver todo**; luego ⌂.
3. Hacer clic/tocar una unidad → tarjeta en el mapa → «Ver atributos».
4. Pestaña **Unidades**: buscar «malvinas» (1869), «54422» (1947: San Pedro; y ver el aviso de Montecarlo), «graneros» (1914); filtrar por provincia; operar solo con teclado.
5. Pestaña **Capas** → leyenda y advertencias; pestaña **Fuentes** → atribución completa.
6. Probar fallos: en las herramientas de desarrollo del navegador, bloquear `1895.geojson`, elegir 1895, «Reintentar».
7. Verificación completa: `npm run verify` (typecheck + 177 tests + build + inspección). En navegador real: con el servidor de `serve:dist` activo, `npm run e2e` (usa `/usr/bin/google-chrome`; `CHROME_PATH` para otro).
8. Mostrar que la sincronización es reproducible: `npm run sync && npm run sync:check`.

Para elevar un corte a «validado» **no basta cambiar un campo**: el validador exige `reviewedBy` y `reviewedOn`. Eso debe hacerlo la revisión humana, después de la auditoría 4B.

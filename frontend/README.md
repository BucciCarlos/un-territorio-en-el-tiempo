# Un territorio en el tiempo — cómo se formó la Argentina

Atlas histórico interactivo: un mapa que cambia al recorrer una línea de tiempo, con panel contextual, capas separadas por naturaleza histórica y procedencia consultable de cada dato.

> **Estado: en desarrollo.** Los cortes censales 1869–2010 están integrados en su versión derivada y simplificada (paquete 3B), pendientes de revisión histórica humana. Hay una vista local de revisión (`npm run build`) y una compilación pública (`npm run build:public`) que permanece **bloqueada** hasta que el autor apruebe unidades en `content/aprobaciones.json`. Todo el contenido es provisional y `publicable=false`.
> **No es un atlas históricamente completo.** Los cortes son reconstrucciones censales retrospectivas, simplificadas para la web; no son fronteras de época, no prueban control efectivo y no representan territorios indígenas. No hay cartografía de períodos anteriores a 1869: esos períodos muestran «Cartografía pendiente de validación». Nada está marcado como «validado».

> **Base integrada candidata 7-I1:** [informe de integración y revisión local](FRONTEND-FASE7-I1.md). Incluye 7A, 7B-1, 7B-2, cronología continua y protecciones 7P-B; pendiente de aprobación visual del autor.

## Comandos

Requiere Node ≥ 18.

```bash
npm install
npm run dev         # servidor de desarrollo
npm run typecheck   # TypeScript estricto
npm test            # Vitest (contratos, integridad de datos, estado, interacción)
npm run build       # typecheck + build estático en dist/
npm run verify      # typecheck + test + build
npm run preview     # sirve dist/
ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" npm run sync:check # verifica el paquete 3B activo sin escribir
npm run inspect:dist  # inspecciona dist/: solo contenido autorizado, hashes y conteos
npm run serve:dist  # sirve dist/ con gzip en :4173 (para medir como un hosting real)
npm run e2e         # regresión de la Fase 4A en Chrome real (requiere serve:dist; ver «Verificación en navegador»)
npm run e2e:fase5a  # experiencia 5A (modo divisiones censales): portada, recorrido, responsive, movimiento reducido, axe y capturas
npm run build:public # COMPILACIÓN PÚBLICA: solo con aprobaciones del autor (content/aprobaciones.json); sin ellas se BLOQUEA y explica qué falta
npm run publish:check # evalúa el registro de aprobaciones y dice qué se aprobó y qué falta (sale con código 1 si está bloqueada)
npm run review:report # genera docs/revision/ (informe de revisión humana, planilla y hashes por unidad)
npm run inspect:public # inspecciona dist-public/ (lo publicado debe ser EXACTAMENTE lo aprobado)
npm run resources     # regenera public/data/recursos (6O: facsímil de Colton 1855 y ficha de Aguadita) desde research/ (solo lectura); resources:check verifica
npm run e2e:fase6p    # Fase 6P: bloqueo de la compilación pública, compilación pública sintética real, vista de revisión (Colton, Aguadita, prototipo)
npm run e2e:fase6m  # Fase 6M (incluye lo de 6J): presencia indígena difusa, ciudades, «Mostrar límites actuales», correcciones 6L, 30 escenas con acontecimientos, cámara 6I, símbolos, Malvinas, censos guiado/libre, móvil, axe, capturas
npm run corrections # regenera public/data/narrative/correcciones.json desde 6L (solo lectura); corrections:check verifica
npm run events      # regenera public/data/narrative/eventos.json desde 6C–6F (solo lectura); events:check verifica
npm run narrative   # regenera public/data/narrative (6G estructura + 6I destinos de cámara) desde research/ (solo lectura); narrative:check verifica
npm run provincias  # regenera los límites provinciales actuales de referencia desde la base censal 2010; provincias:check verifica
npm run geobase:check  # base geográfica física de Sudamérica (7A, Natural Earth): contrato, procedencia y registro; regenerar con scripts/geo-base/build_base_fisica.py (ver FRONTEND-FASE7A.md)
npm run e2e:fase7a  # E2E de la base geográfica continua (escenas, rendimiento, móvil, compilación pública sintética)
npm run lugares     # regenera public/data/localizaciones fusionando dos fuentes de edición: content/localizaciones.base.json (7B-1: Ciudad del Barco y Santiago) y content/localizaciones-indigenas.base.json (7B-2: lugares indígenas documentados); lugares:check verifica
npm run e2e:fase7b1  # E2E de Ciudad del Barco sobre el mapa único (encuadres regionales, vuelo, interacciones, móvil, compilación pública sintética)
npm run e2e:fase7b2  # E2E de los lugares indígenas documentados sobre el mapa único (activación por escena, exploración, agrupación, ficha, localizar y volver, móvil, compilación pública sintética)
npm run e2e:cronologia  # E2E de la cronología inferior continua (capítulos I–VI, tramos de censos y Malvinas, años y nombres completos, móvil)
npm run editorial   # regenera public/data/editorial desde research/contenido-editorial (4C, solo lectura); editorial:check verifica
```

`npm run verify` = typecheck + tests + build + inspección de `dist/`.

El build es estático (`base: './'`): se puede alojar en cualquier subruta. No hay backend.

## Stack

React 18 · TypeScript · Vite · D3 (`d3-geo`, `d3-zoom`, `d3-selection`, solo módulos sueltos) · SVG · JSON/GeoJSON estáticos. Sin librerías de mapas ni de estado. Bundle: ~300 kB JS (~99 kB gzip) + 2 fuentes woff2 (47 kB). `axe-core` y `puppeteer-core` son dependencias de desarrollo. `puppeteer-core` es dependencia de desarrollo (solo para `npm run e2e`; usa el Chrome del sistema, `CHROME_PATH`).

## Estructura

```
content/                narrativa 3A (períodos, ranuras de capas, fuentes, manifiesto): entrada de la sincronización
scripts/sync-data.mjs  sincronizador con ATLAS_DATA_DIR; baseline-3b reproduce los censos activos
scripts/inspect-dist.mjs · serve-dist.mjs · e2e-browser.mjs · e2e-fase5a.mjs · e2e-fase6a.mjs
public/data/           datos estáticos publicados (GENERADOS por sync, salvo events.json y regions.json)
  manifest.json        declaración de completitud + índice de archivos
  periods.json         15 períodos: 4 generales, 10 cortes censales, «actualidad»
  layers.json          10 capas censales + ranuras por categoría + referencia contemporánea
  events.json          acontecimientos            ← vacío a propósito (Fase 4C)
  regions.json         unidades territoriales      ← vacío (las unidades viven en las propiedades del GeoJSON)
  sources.json         fuentes, evidencia y licencias
  geo/censos/          los 10 GeoJSON: versión derivada y simplificada del paquete 3B (no es copia de data/layers; ver «Estado de las capas»)
  census/              viewer-metadata.json (advertencias), integrity.json y SYNC.json (trazabilidad)
src/domain/
  types.ts              contratos TypeScript
  visualContract.ts     contrato de visualización (categoría → trama, trazo, símbolo)
  validate.ts           verificación de integridad (corre al cargar y en los tests)
src/data/loader.ts      carga + verificación; errores tipados (red / JSON / integridad)
src/state/              reducer, selectores, hooks
src/data/geometryStore.ts  carga diferida con caché LRU, aborto y descarte de respuestas obsoletas
src/map/                proyección cónica conforme, MapCanvas (SVG + zoom + selección), prepare.ts (orientación y densificado)
src/components/         línea de tiempo (grupos), panel, capas, unidades, acontecimientos, fuentes, leyenda
src/story/              Fases 6A/6H: Story (escena), StoryMap + camera (cámara virtual), frames (encuadres), scenes, outline (contorno), Hud, Rail, Drawer, Cover
tests/                  contratos, integridad, estado, interacción; fixtures sintéticos aislados
docs/capturas/          capturas de la interfaz (sin datos históricos)
```

## Fase 6P: revisión local vs. compilación pública

`npm run build` genera la **vista local de revisión** (todo el contenido provisional, rotulado como tal). La **compilación pública** (`npm run build:public`) incluye exclusivamente las unidades que el autor aprobó una por una en `content/aprobaciones.json`, sobre su versión exacta (SHA-256); mientras no haya aprobaciones se **bloquea** y explica qué falta. Ver `FRONTEND-FASE6P.md`. Los recursos de 6O (Colton 1855, Aguadita) están solo en la vista de revisión.

## Fase 6M: jerarquía cartográfica e integración visual de la historia temprana

Presencia indígena como ilustración difusa (sin polígonos), ciudades de referencia, contorno actual tenue, interruptor independiente «Mostrar límites actuales», correcciones editoriales de 6L (25 escenas completas, 4 pendientes, s13 excluida, 16 chips) y guiado/libre rediseñado. Ver `FRONTEND-FASE6M.md`. Datos nuevos: `public/data/narrative/{areas-originarias,correcciones}.json` (`correcciones.json` se genera con `npm run corrections`; `areas-originarias.json` es de autoría del frontend y está marcada ilustrativa y en revisión). Todo es provisional y `publicable=false`.

## Fase 6J: acontecimientos 6C–6F, símbolos y capa cultural

Ver `FRONTEND-FASE6J.md` (qué quedó integrado, pendientes, decisiones humanas, pruebas). Todo es provisional y `publicable=false`.

## Fase 6H: 6G y 6I integradas

Capítulos y escenas de 6G (7 capítulos, 20 escenas, 10 pasos de Malvinas), destinos de cámara candidatos de 6I, límites provinciales ACTUALES de referencia (historia y censos) y recorrido guiado como modo principal. Ver `FRONTEND-FASE6H.md`. Datos: `public/data/narrative/{story,camara}.json` y `public/data/geo/referencia/limites-provinciales-actuales.json` (generados; no editar a mano).

## Experiencia histórica inmersiva (Fase 6A)

La aplicación abre en una **portada** y recorre **18 escenas** (7 grandes períodos, 10 hitos y el hilo de Malvinas) sobre un mapa a pantalla completa con **cámara virtual**; fecha, acontecimiento y síntesis se leen sobre la escena y el contexto ampliado, las fuentes y los límites viven en un cajón. Las divisiones censales son una experiencia secundaria. Ver `FRONTEND-FASE6A.md` (decisiones, relación hito ↔ cartografía ↔ cámara, pruebas, riesgos). Código: `src/story/`, estilos `src/styles/story.css`. Todo el contenido sigue **provisional y en revisión**.

## La historia como protagonista (Fase 5D)

La aplicación abre en la **historia territorial** (7 grandes períodos, 10 hitos documentados provisionales y el hilo de Malvinas, pendiente de fuentes). Las **divisiones censales 1869–2010** son un modo complementario («Explorar divisiones censales»). El contenido editorial viene de 4C, está **en revisión y sin validar**; los acontecimientos condicionados y excluidos no se muestran. Ver `FASE5D.md`. Datos: `public/data/editorial/*` (generado por `npm run editorial`; **no** se sincronizó `data/` porque la Fase 5B lo está modificando).

## Experiencia visual (Fase 5A)

Página única: escenario fijo con el mapa a pantalla completa + recorrido por desplazamiento + cajón/hoja de detalle. Ver `FASE5A.md` (decisiones, capturas en `docs/capturas-fase5a/`, mediciones y pendientes). Código: `src/narrative/` (recorrido y ranura editorial 4C, vacía), `src/map/composition.ts` (medidas compartidas por CSS y encuadre), `src/styles/{tokens,stage,narrative}.css`. La dirección artística está **pendiente de aprobación del participante**. Tipografía: Cormorant Garamond (SIL OFL 1.1, autoalojada).

## Contratos de datos (`src/domain/types.ts`)

| Contrato | Qué es |
|---|---|
| `HistoricalPeriod` | Lapso, corte (p. ej. un censo) o presente. Resumen `null` hasta que exista texto validado. Declara `coverageNote`: qué evidencia cartográfica hay, no qué pasó. |
| `HistoricalLayer` | Capa de **una** categoría. Declara qué representa y qué **no**, su origen (`derivation`), estado de datos, geometría opcional, fuentes incorporadas y fuentes *candidatas* (en evaluación). |
| `HistoricalRegion` | Unidad con nombre dentro de una capa (feature de GeoJSON). Hereda la categoría de su capa; no puede mezclarla. |
| `HistoricalEvent` | Acontecimiento con fecha del acto, fecha de efecto opcional y ubicación `documented` o `unlocated`. Sin ubicación documentada **no se dibuja**. |
| `SourceReference` | Fuente con `EvidenceLevel`, licencia, nota de alcance. |
| `EvidenceLevel` | `primary_document` (A) · `academic` (B) · `secondary` (C) · `institutional` (D) · `unverified`. Solo A y B son publicables. |

Todo registro conserva **período, categoría, fuente, licencia, incertidumbre y estado de validación** (`Provenance`).

Las seis categorías (`census_division_reconstruction`, `administrative_jurisdiction`, `territorial_control`, `cultural_presence`, `claimed_or_disputed`, `point_event`) son capas separadas. **No existe una propiedad única «territorio»**; un test lo comprueba. Las divisiones censales usan su propia categoría: **no se clasifican como jurisdicción administrativa**.

Incertidumbre (`Uncertainty`): nivel + tipos (`approximate_boundary`, `imprecise_period`, `conflicting_sources`, `retrospective_reconstruction`, `nominal_not_effective`) + nota. Cada tipo tiene leyenda y codificación visual.

## Contrato de visualización

Cada categoría se distingue por **color + trama + trazo + símbolo**, nunca solo por color (ver `visualContract.ts`):

| Categoría | Trama | Trazo |
|---|---|---|
| División censal reconstruida | cuadrícula fina (relleno tenue por unidad) | continuo fino |
| Jurisdicción administrativa | relleno liso tenue | continuo |
| Control territorial | rayado diagonal | continuo grueso |
| Presencia/áreas culturales | puntos | punteado |
| Reclamado/disputado | rayado cruzado | raya-punto |
| Acontecimiento | rombo | — |

Modificadores de incertidumbre: halo difuso (límites aproximados), opacidad reducida y rótulo «nominal» (jurisdicción sin control efectivo), rótulo «reconstrucción» (retrospectiva), círculo discontinuo alrededor del marcador (ubicación aproximada), borde discontinuo en la línea de tiempo (fechas aproximadas).

La **referencia geográfica contemporánea** es una capa propia, apagada por defecto, con el rótulo «no es una frontera histórica». El encuadre inicial del mapa es una caja de latitud/longitud (`FRAMING_BOX`); es solo una cámara y no se dibuja.

## Datos de los cortes censales (Fase 4A)

Origen activo comprobado: `../data/derived/fase5b/baseline-3b` (procesamiento 3B): `layers/{año}.geojson`, `layers.json`, `periods.json`, `sources.json`, `viewer-metadata.json`, `integrity.json`. La lista cerrada está en `scripts/sync-data.mjs`; sus entradas se leen sin modificarlas. El directorio `../data` contiene 5B.1 y no es la copia que reproduce los archivos servidos. Ver [trazabilidad 7P-E](../research/fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md).

```bash
ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" npm run sync:check
# Desde frontend/: verifica hashes, tamaños, conteos y salidas generadas; no escribe.
```

El valor predeterminado del sincronizador sigue siendo `../data`; su comprobación falla con el paquete actual. No ejecutar `npm run sync` en modo escritura ni usarlo para migrar a 5B.1 sin una tarea autorizada de integración. La comprobación contra baseline acredita reproducibilidad técnica, no derechos ni aprobación editorial.

**Estado de las capas publicadas (comprobado con hashes y conteos):**

- `public/data/geo/censos/*.geojson` **no son copias de `../data/layers/`**. Coinciden con el paquete 3B registrado en `census/integrity.json`. Por ejemplo, 1869: 699 502 bytes, SHA-256 `0a2ac3ca…`, 124 272 vértices.
- `../data/layers/` contiene el candidato 5B.1 (1869: 3 362 932 bytes, SHA-256 `89bca263…`, 551 372 vértices). `data/FASE5B.md` indica que todavía no debe sincronizarse.
- Los diez GeoJSON y dos metadatos son copias exactas del baseline 3B preservado; las fusiones y SYNC se reproducen con el comando anterior. El script 3B archivado documenta snap, Visvalingam a 500 m, restauraciones/recortes, reparaciones y cuatro decimales. Las garantías de simplificación adaptativa y seis decimales de 5B.1 no corresponden a esta salida. Los hallazgos 4B sobre unidades pequeñas siguen pendientes de decisión editorial para el procesamiento servido.
- `npm run sync:check` falla hoy al validar el paquete `../data`: `sources.json` contiene un marcador de material restringido y las capas tienen una categoría de origen no esperada. Es un fallo preexistente; no se corrigió en esta revisión.

Transformaciones (registradas en `public/data/census/SYNC.json`): la categoría de las capas pasa de `administrative_jurisdiction` a `census_division_reconstruction`; los períodos se fusionan por `id` con la narrativa 3A (`content/*.base.json`); `conicet-deptos-censales` pasa de «candidata» a «incorporada». `validation`/`dataStatus` se conservan (`in_review` / `pending_validation`); el script **rechaza** un paquete que llegue marcado «validado».

Para elevar un corte a «validado» se necesita revisión histórica humana registrada (`reviewedBy` y `reviewedOn`): el validador lo exige.

Carga: cada corte se descarga solo al seleccionarlo, con caché LRU de 3 cortes además del visible, aborto de las peticiones que ya no se necesitan y descarte de respuestas obsoletas.

Verificación en navegador: `npm run build && npm run serve:dist &` y luego `npm run e2e` (variables: `BASE_URL`, `CHROME_PATH`, `SHOTS_DIR`, `REPORT_JSON`).

## Cómo incorporar datos (cuando los investigadores los validen)

1. **Fuente**: agregar a `sources.json` con `evidence`, licencia **verificada** (con URL de su texto) y nota de alcance.
2. **Geometría**: poner el GeoJSON (WGS84, `properties.id` único por feature) en `public/data/geo/`. Simplificar y declarar los cambios si la licencia lo pide. Si es referencia contemporánea, indicar `dataDate` y atribución.
3. **Capa**: en `layers.json`, completar `geometry`, `derivation`, `dataStatus`, `sourceIds` (pasar de `candidateSourceIds` a `sourceIds`), licencia e incertidumbre.
4. **Regiones**: un `HistoricalRegion` por feature, con fuente, si la capa se declara validada.
5. **Acontecimientos**: en `events.json`, con fecha del acto, fuente y —si hay— ubicación con su propia fuente. Si no hay ubicación documentada, `location: { status: "unlocated", reason }`.
6. **Períodos**: completar `summary` (y `summaryStatus`) solo con texto respaldado por fuentes; ajustar `layerIds`.
7. `npm test`. El validador rechaza, entre otras cosas: registros sin fuente/licencia/período/incertidumbre; «validado» sin evidencia A/B o sin licencia verificada; fuentes restringidas; datos sintéticos; GeoJSON fuera de contrato; atlas declarado «completo» con capas sin validar.

## Reglas de datos de este frontend

- **No** se usan capas ANIDA restringidas (CC BY-NC-ND), ni IPUMS, ni la capa INDEC 2022, ni los originales voluminosos. El validador, los tests y `inspect:dist` bloquean esos patrones.
- **No** se muestran superficies ni se comparan áreas entre cortes: los GeoJSON están simplificados y no sirven para medir.
- **No** se infiere continuidad de una entidad por su nombre: los ids no son estables entre cortes.
- **No** se inventan polígonos, fechas ni ubicaciones; no se generan visualizaciones históricas con IA.
- Los datos sintéticos existen **solo** en `tests/fixtures/` (marcados `synthetic`), para probar el camino «con datos». El validador los rechaza en un paquete publicable.
- Cartografía actual solo con permisos comprobados y rotulada «referencia contemporánea».

## Accesibilidad y móvil

- Línea de tiempo: grupo de opciones con foco itinerante; flechas, Inicio/Fin, botones anterior/siguiente; pista con desplazamiento táctil; objetivos ≥ 44 px. Períodos generales y cortes censales van en grupos separados, con ruptura de la línea.
- Unidades censales: además del clic o toque en el mapa, la pestaña **Unidades** ofrece búsqueda sin acentos, filtro por provincia actual y lista operable con teclado, con ficha de atributos.
- Mapa: enfocable, descripción textual dinámica (`aria-label`), flechas para desplazar, `+`/`−` para zoom, `0` para restablecer, botones equivalentes; marcadores operables con Enter/Espacio.
- Alternativa no cartográfica: toda la información del mapa también está en el panel (capas, hechos, fuentes).
- Panel con pestañas ARIA; en móvil es una hoja inferior colapsable.
- Contraste: texto ≥ 4,5:1 y marcas gráficas esenciales ≥ 3:1 (calculado, claro y oscuro). Modo oscuro por preferencia del sistema.
- `prefers-reduced-motion` respetado (CSS y desplazamiento de la línea de tiempo). El mapa no tiene animaciones propias.

## Limitaciones conocidas

Ver `FASE4A.md` (y `FASE3A.md` para la arquitectura inicial).

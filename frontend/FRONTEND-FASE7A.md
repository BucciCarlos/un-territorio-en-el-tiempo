# Fase 7A — Base geográfica continua

15 de octubre de 2026. Implementación exclusiva de **7A**, lista para revisión visual local. No se tocó el motor temporal, no se separaron mapas, no hubo push, merge ni despliegue, y **no se aprobó ni se promovió nada a publicable**. Se detiene aquí: no se resolvieron fronteras históricas ni las ubicaciones pendientes de Ciudad del Barco, y no se esperó ni se implementó ninguna conclusión de Argon.

## Base comprobada y alcance

Trabajo en `/home/bucci/Proyectos/un-territorio-en-el-tiempo`, rama nueva **`fase-7a-base`**, creada desde `87ebb32` (cierre de 6Q-D, cabeza de `fase-6q`) con el árbol limpio. Se verificaron los últimos commits de 6Q-D (`13658ae` implementación, `87ebb32` informe), el mapa persistente (`App → Story → StoryMap`: un SVG, una proyección cónica conforme, un `d3-zoom`, una cámara) y las restricciones editoriales de 6P (registro de aprobaciones vacío, `publish:check` bloqueado). No se modificó `main`, ni `research/`, ni el `data/` de la raíz, ni se hizo ningún merge. Autor y committer: **BucciCarlos <carlosmatiasbucci@gmail.com>**, sin coautorías. Sin dependencias nuevas (`package.json` solo suma tres scripts).

**Problema resuelto.** Antes de 1869 el mapa solo mostraba el contorno actual de la Argentina: el territorio dibujado ocupaba ~6 % de la pantalla en la vista general y el resto era fondo. Ahora hay costa, territorio, ríos, lagos y el entorno sudamericano en todas las escenas (≥ 17 % de la pantalla, 2,9 veces más), siempre dentro del mismo mapa y debajo de todo lo histórico.

## 1. Capas integradas

Un único archivo, `public/data/geo/base/base-fisica-sudamerica.json` (394 KiB; **120 KiB comprimido**), cargado una sola vez y aparte (igual que los límites provinciales): su ausencia o un formato inválido no impide leer la historia ni dibujar el contorno.

| Capa | Contenido | Tamaño | Cuándo se ve |
|---|---|---|---|
| Tierra | 247 anillos (continente, islas grandes y 24 islas menores del extremo sur), 13 043 vértices | — | Siempre, tenue; la Argentina queda más clara por su contorno propio |
| Lagos | 31 polígonos de lagos naturales (25 con nombre): Titicaca, Mar Chiquita, Argentino, Viedma, Buenos Aires/General Carrera, Nahuel Huapi, Merín, etc. | — | Siempre |
| Ríos | 103 ejes (7 845 vértices) en tres escalones de importancia de Natural Earth | a: 49 (rango ≤ 4) · b: 14 (5–6) · c: 40 (7–9) | a siempre; b con zoom ≥ 1,25; c con zoom ≥ 2,6 (la vista general ronda 0,85) |
| Rótulos físicos | 5 puntos: Los Andes, Patagonia, Pampa, Gran Chaco, Altiplano | — | Banda de zoom 0,8–3,2; nunca con un corte censal, nunca con las manchas, y se omiten si chocan con marcadores, rótulos de ciudad, anillo o controles |

**No hay** fronteras políticas (ni países ni provincias), ni embalses, ni polígonos de regiones físicas, ni océano como polígono (el mar es el fondo oscuro), ni batimetría, glaciares o relieve ráster: no eran estrictamente necesarios para orientar.

## 2. Procedencia y licencias (6P)

Fuente única: **Natural Earth** (dominio público declarado por el proveedor). Términos: <https://www.naturalearthdata.com/about/terms-of-use/> (verificados el 15 de octubre de 2026). Se investigaron las páginas [10m físicos](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) y [50m físicos](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) y se eligió **1:10 millones** para las costas y los ríos de la Argentina (los 1:50 millones no tienen islas menores ni el detalle de la costa patagónica; no se descargó ningún 50m ni ningún conjunto completo).

| Capa | Recurso (descarga oficial) | Versión | SHA-256 del `.zip` |
|---|---|---|---|
| Tierra | [`ne_10m_land`](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip) · [ficha](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) | 5.1.1 | `e547d749…a922dc` |
| Tierra | [`ne_10m_minor_islands`](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_minor_islands.zip) · [ficha](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-minor-islands/) | 4.1.0 | `47c0b3ce…284db2` |
| Ríos | [`ne_10m_rivers_lake_centerlines`](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_rivers_lake_centerlines.zip) · [ficha](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/) | 5.0.0 | `ded71b01…c5433b38` |
| Lagos | [`ne_10m_lakes`](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip) · [ficha](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/) | 5.0.0 | `0803a06f…722a` |
| Rótulos | [`ne_10m_geography_regions_polys`](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_geography_regions_polys.zip) · [ficha](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-physical-labels/) | 5.0.0 | `cb7b9db2…8682` |

Los hashes completos (también los del `.shp`), las URL, la fecha de descarga (2026-10-15), el uso y la cautela de cada recurso están en **`content/base-geografica.fuentes.json`** (el registro de procedencia) y viajan dentro del propio archivo de datos (`fuentes`, `licencia`, `proceso`, `alcance`, `atribucion`, `warning`). Se descargaron dos veces (la segunda, desde cero, con el generador): ambas coinciden con los hashes fijados.

- **Licencia.** Dominio público; modificación y redistribución permitidas; acreditar es opcional y se hace igual (pie del mapa, leyenda y cajón «Mapa y límites»). Los mismos términos registran permisos de terceros concedidos a Natural Earth «para crear un mapa base del mundo» (The Washington Post, EC-JRC solo Europa, XNR solo Norteamérica, International Mapping Associates para husos horarios): ningún recurso usado es de Europa, Norteamérica ni husos; el aporte de The Washington Post no se detalla por capa. El repositorio ya había aceptado la declaración de Natural Earth para `admin_0` en 6N. **Ver decisión humana n.º 1.**
- **Proceso de transformación** (`scripts/geo-base/build_base_fisica.py`, determinista, verifica cada SHA-256 y se detiene si no coincide): recorte a la ventana 82°O–33°O × 58°S–13°N; descarte de islas oceánicas del Atlántico central y de las Georgias; simplificación (tierra 0,008°, lagos y ríos 0,004°); islas de menos de 40 km² descartadas salvo las 24 menores del extremo sur; **embalses descartados** (obras posteriores a la época del relato); coordenadas a 3 decimales (≈ 110 m); de las regiones físicas solo el punto de rótulo, **no el polígono** (el proveedor advierte que sus límites son aproximados).
- **Alcance geográfico.** Sudamérica continental y sus islas próximas; zona de detalle 76°O–50°O × 57°S–20°S (red fluvial completa hasta rango 9).
- **Estado editorial.** `en_revision_local`. Es una unidad nueva de 6P, **`component:base-geografica`** (alcances `geografico`, `derechos`, `publicacion`), **sin aprobar**. `content/aprobaciones.json` no se tocó (SHA-256 `d2d5317f…cec591`, sin cambios). El informe de revisión se regeneró: **278 unidades** (277 + el componente), **0 aprobadas**.
- **Inspeccionado y descartado:** `ne_10m_geography_regions_points` (solo islas y cabos): se descargó para mirarlo; no se usa ni se incorpora.

## 3. Cambios cartográficos

**Orden de dibujo** (todo dentro del mismo `<g>` transformado, salvo lo que ya vivía en pantalla):

1. Retícula de siempre.
2. **Base: tierra** (`data-testid=story-geobase`, `data-base-role=physical_base`).
3. Contorno actual de la Argentina (sin cambios: relleno, trazo, islas, trama).
4. **Base: agua** (lagos y ríos, `story-geobase-water`), por encima del relleno del contorno para que los ríos se vean dentro del país y por debajo de lo que sigue.
5. Manchas del esquema provisional, límites provinciales opcionales, resaltado de Malvinas (sin cambios).
6. Capa censal y su marco (sin cambios): cubren la base, que sigue visible fuera de la Argentina.
7. En pantalla, sobre todo el mundo dibujado: rótulos de mar, **rótulos físicos de la base**, ciudades y su rótulo, anillo, rótulo de Malvinas, localizaciones.

**Identidad visual.** Fondo oscuro; tierra `#112536` (`#16303f` en las escenas modernas) apenas más clara que el mar, con trazo parchment al 26 %; lagos como el agua; ríos finos de gris azulado (1,2 / 0,9 / 0,7 px y 62 / 52 / 42 % de opacidad por escalón); rótulos en cursiva display al 24 %. Ningún control nuevo: la base no tiene interruptor, no capta puntero ni foco, no se anuncia a lectores de pantalla (`aria-hidden`, sin `title`) y no tiene animación ni transición propia. En la leyenda hay una fila nueva y breve («Costa y ríos actuales», con su descripción completa al desplegar; se oculta en móvil), en el pie «base física: Natural Earth (dominio público), simplificada» y en «Mapa y límites» una sección con la advertencia, la licencia y los cinco recursos con su versión, enlace y cautela.

**Lo que no se cambió.** El contorno de la Argentina (de la base censal CC BY 2.5 AR), su tratamiento tenue o normal, las manchas, los límites provinciales (siguen apagados por defecto), las ciudades de referencia, Malvinas (resaltado, rótulo propio y pasos, sin color de soberanía), Campeones, los diez cortes censales y el motor temporal. La proyección y el encuadre general son los mismos.

**Decisiones de contención.**
- *Sin fronteras políticas.* Ni las de países vecinos ni las de territorios disputados: ninguna divisoria política se dibuja desde la base, y las provincias actuales siguen siendo la capa independiente y opcional de siempre. Un test y el inspector rechazan campos administrativos en la base. **Ver decisión humana n.º 2.**
- *Malvinas y Georgias.* La base dibuja las islas Malvinas como tierra neutra (no nombra ni colorea ningún territorio); las Georgias del Sur, las Sandwich y las islas oceánicas del Atlántico central quedan **fuera**, de modo que sigue siendo cierto lo que ya dice la escena regional del Atlántico Sur («no hay geometría confiable de esos archipiélagos en el mapa de referencia»).
- *Geografía actual, no histórica.* La advertencia (en el archivo, la leyenda, el pie y el cajón) dice que no afirma que costas, ríos o lagos ocuparan esa posición en ninguna época. Los lagos se muestran con su trazo actual aunque variaran con el clima. Los ríos no se rotulan (Natural Earth agrupa el Paraguay con el Paraná en un mismo rasgo, de modo que sus nombres no son fiables por tramo); solo sigue el rótulo «Río de la Plata».
- *Rótulos físicos.* Cinco nombres actuales de regiones (no los de ningún pueblo ni época), ubicados dentro del polígono de Natural Earth y de una ventana sobre la Argentina; «Los Andes» se rota a lo largo de la cordillera.

## 4. Limitaciones de escala

- Escala de origen 1:10 millones, simplificada a ≈ 0,9 km (tierra) y ≈ 0,4 km (ríos y lagos): sirve para orientarse y para encuadres regionales; **no para medir ni para encuadres de ciudad**. Con el zoom máximo (160×) la costa se ve poligonal.
- La costa de la base no coincide exactamente con el contorno de la base censal (otra fuente y otra simplificación): a zoom alto pueden verse franjas de unos kilómetros entre ambas.
- Natural Earth anota que la **precisión de la costa es dudosa para el sur de Chile**; los fiordos se simplifican y las islas de menos de 40 km² se descartan.
- Los ejes de ríos están suavizados a mano (World Data Bank 2); no hay deltas ni brazos, y el Río de la Plata es el hueco entre las tierras. Ningún curso, costa ni lago debe leerse como el de una época.
- La ventana termina en 82°O, 33°O, 58°S y 13°N: al alejar al zoom mínimo (0,35) se ve un corte recto en el norte (Colombia, Venezuela y Panamá). La Antártida y las islas del Pacífico lejanas no están.
- Las regiones físicas son aproximadas y sin límites; ningún rótulo se dibuja con un corte censal.

## 5. Arquitectura para futuras localizaciones (sin datos)

`src/domain/places.ts` define y valida el contrato; `src/story/PlacesLayer.tsx` lo dibuja; el catálogo (`manifest.files.places`) **no existe** y **no se inventó ninguna ubicación**. Una localización tiene una o varias **hipótesis** de clase `sitio_verificado`, `coordenada_propuesta`, `region_aproximada` o `emplazamiento_desconocido`, cada una con estado (`verificada`, `propuesta`, `en_disputa`, `descartada`), razonamiento, fuentes (cita, URL, **licencia**, qué aportan), incertidumbre en metros y estado de revisión.

Reglas que hace cumplir `validatePlaces` (y el cargador de la vista de revisión, que no muestra los datos si fallan): ninguna hipótesis sin fuente ni licencia; una coordenada propuesta declara su incertidumbre y no puede figurar «verificada»; un sitio verificado lleva coordenada, fuente con URL y una persona que lo verificó y revisó el autor; una región se describe con palabras y no lleva punto; un emplazamiento desconocido no lleva coordenadas y explica por qué; solo una hipótesis puede estar «verificada» y, si la hay, las demás figuran «descartada»; el catálogo se declara `publicable: false`.

**Dibujo por clase** (nunca por un dato libre): rombo relleno para un sitio verificado, anillo discontinuo para una coordenada propuesta (punteado si está en disputa) y, **solo si la fuente declara el radio**, un círculo de incertidumbre; región y desconocido no se dibujan (se listarán en el cajón); las descartadas no se dibujan. Todas las hipótesis de un lugar se ven a la vez. La capa es decorativa (`aria-hidden`) y solo existe en la vista local de revisión.

**Publicación.** La compilación pública rechaza cualquier catálogo de localizaciones (`pub-places`) y `localizaciones/catalogo.json` está en `NEVER_PUBLIC_FILES`: hasta que se defina su unidad de aprobación en 6P (alcances, hash por lugar), ningún registro puede incluirlo. Los resultados de Argon 4 sobre Ciudad del Barco y los pueblos originarios entrarán en una fase posterior, **tras la revisión del autor**, como datos de este contrato.

## 6. Publicación y derechos (6P intacto)

- Sin aprobar `component:base-geografica`, el archivo **no viaja** a la compilación pública, el manifiesto no declara `geoBase`, el mapa no lo pide y funciona como antes (`data-geobase=absent`). Aprobada por el autor (en una prueba sintética, en una carpeta temporal), viaja **idéntica** (mismo hash), el manifiesto la declara y el inspector público confirma que lo publicado es exactamente lo aprobado.
- Una aprobación sobre una versión anterior del archivo deja de valer; aprobar los otros componentes o una escena no aprueba la base.
- No se desbloqueó la publicación ni se mostró nada incompleto como terminado: `publish:check` sigue **BLOQUEADO** (registro vacío; faltan componente base, escena y declaración).
- Los materiales restringidos siguen fuera: el inspector y el test de integridad (`anida`, `nc-nd`, `ipums`, `indec_2022`) pasan con el archivo nuevo.

## 7. Rendimiento y accesibilidad

Medición en Chrome headless con render por software (`docs/medicion-fase7a.json`), zoom con rueda, arrastre y alejamiento sobre `#h=s05`, comparada **con y sin base** en el mismo entorno:

| Escenario | Con base | Sin base |
|---|---|---|
| Carga inicial (escritorio) | 885 ms hasta mapa listo; la base se pide 1 vez (394 KiB, 120 KiB comprimida) | — |
| Escritorio, historia, zoom + arrastre | media **21,9 ms**/fotograma (45,7 fps), p95 66,7 ms, 20 de 245 fotogramas > 50 ms | media 21,0 ms, p95 50,1 ms, 12 de 233 |
| Escritorio, corte censal 2010 (527 unidades) | media 17,4 ms (57,5 fps), p95 16,8 ms, 0 > 50 ms | media 17,7 ms, p95 33,2 ms |
| 390 px, CPU ×4, botones + táctil | 60 fps, p95 16,8 ms, 0 largos | 60 fps, p95 16,7 ms |
| 390 px, CPU ×4, rueda + arrastre | 60 fps, p95 16,8 ms, 0 largos | 60 fps, p95 16,7 ms |
| Memoria / nodos DOM (390 px) | 19,6 MB de heap · 1 501 nodos | — |

**Lectura honesta.** En el escritorio con render por software la base suma ≈ 1 ms por fotograma (≈ 5 %) y ≈ 8 fotogramas largos más por interacción de 5 s; ya sin base ese entorno tiene un p95 de 50 ms. Se probaron ocho variantes en el mismo entorno (sin trazo en la tierra, sin lagos, sin tierra, sin ríos, antialiasing desactivado, trazos a escala del zoom, sin `vector-effect: non-scaling-stroke`, geometría con la mitad de vértices): el costo extra viene sobre todo de los **ríos** (ocultarlos quita ≈ 6 de los ≈ 9 fotogramas largos de más); la tierra, los lagos, el trazo y el antialiasing no cambian lo medible; quitar `non-scaling-stroke` empeora (p95 100 ms) y con la mitad de vértices la mejora fue mínima (20 → 18 fotogramas largos). No se redujo la geometría para no perder legibilidad. En pantallas chicas y en los censos no hay diferencia medible. En una GPU real el costo esperado es menor, pero **no se midió fuera de este entorno**.

Accesibilidad y movimiento reducido: la base no es focalizable, no se anuncia, no tiene movimiento propio (verificado con y sin `prefers-reduced-motion`), no capta el puntero (en una cuadrícula de 23 × 13 puntos de la pantalla ninguno responde a la base) y no altera los contrastes de texto ni de controles: **axe** de 6Q-D (Barco, Malvinas, móvil con ficha) sigue pasando. Sin errores de consola, de red ni de página en ninguno de los recorridos (54 escenas, 10 cortes, móvil 390 y 320, compilaciones públicas).

## 8. Capturas (locales, regeneradas con `npm run e2e:fase7a`; ignoradas por Git conforme a las reglas existentes)

Escritorio 1440×900: [precolonial](docs/capturas-fase7a/01-precolonial-escritorio.png) · [1776](docs/capturas-fase7a/02-1776-escritorio.png) · [Barco/Santiago](docs/capturas-fase7a/03-barco-santiago-escritorio.png) · [leyenda completa](docs/capturas-fase7a/04-leyenda-completa.png) · [procedencia en el cajón](docs/capturas-fase7a/05-procedencia-cajon.png) · [límites actuales encendidos](docs/capturas-fase7a/06-limites-actuales-encendidos.png) · [censo 1869](docs/capturas-fase7a/07-censo-1869.png) · [censo 2010](docs/capturas-fase7a/08-censo-2010.png) · [Malvinas](docs/capturas-fase7a/09-malvinas-03.png) · [Campeones](docs/capturas-fase7a/10-campeones.png) · [zoom con ríos](docs/capturas-fase7a/15-zoom-rios.png) · [zoom mínimo, toda Sudamérica](docs/capturas-fase7a/17-zoom-minimo-sudamerica.png) · [compilación pública sintética con la base aprobada](docs/capturas-fase7a/16-publica-con-base-aprobada-sintetica.png).

Móvil: [1776 a 390 px](docs/capturas-fase7a/11-movil-1776.png) · [precolonial](docs/capturas-fase7a/12-movil-precolonial.png) · [1776 a 320 px](docs/capturas-fase7a/11-movil-320-1776.png) · [precolonial a 320 px](docs/capturas-fase7a/12-movil-320-precolonial.png) · [censo 1869](docs/capturas-fase7a/13-movil-censo-1869.png) · [Malvinas](docs/capturas-fase7a/14-movil-malvinas.png).

## 9. Pruebas

| Verificación | Resultado |
|---|---|
| TypeScript | OK |
| Unitarias (`npm run verify`) | **493/493 en 19 archivos** (453 previas + 40 nuevas de `tests/fase7a.test.tsx`) |
| Build de revisión e inspector (`verify`) | OK («Inspección superada»; el inspector ahora valida la base) |
| `geobase:check` (nuevo, sin red) | OK: contrato, procedencia = registro, conteos, sin embalses ni territorios nombrados |
| E2E 7A nuevo (`e2e:fase7a`) | **45/45** |
| E2E integrado histórico/censal/Malvinas/cámara (`e2e`) | **52/52** |
| E2E 6Q-C (`e2e:fase6qc`) | **51/51** |
| E2E 6Q-D (`e2e:fase6qd`) | **140/140** |
| E2E Campeones (`e2e:campeones`) | **34/34** |
| E2E 6P (`e2e:fase6p`) | **30/30** |
| Total E2E | **352/352** |
| `events/narrative/corrections/provincias/resources/editorial:check` | Todos coinciden, sin regenerar |
| `review:report` | 278 unidades, **cero aprobaciones** |
| `publish:check` real | **BLOQUEADO**, código 1 (registro vacío) |
| SHA-256 `content/aprobaciones.json` | `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591` (sin cambios) |
| `research/` y `data/` de la raíz | Sin cambios |

Los 8 puntos pedidos, dónde se prueban:

1. **Base visible sin censos:** 6 escenas en jsdom y **las 54 en el navegador** (cobertura medida punto por punto: 23 escenas en vista general pasan de ≈ 6 % a ≥ 17 % de la pantalla con territorio dibujado), más el degradado si la base falla o es inválida.
2. **Sin mapas adicionales:** un solo SVG, el mismo nodo en las 54 escenas y de historia → censo → historia; un solo `makeProjection`/`d3zoom`, sin librerías cartográficas ni dependencias nuevas.
3. **Sin límites políticos por error:** provincias apagadas por defecto en las 54 escenas, ninguna línea dentro de la base, sin campos administrativos ni embalses, y al encender el interruptor la base no cambia.
4. **Capas censales:** 291 unidades en 1869 y los diez cortes; orden base → contorno → unidades → marco; GeoJSON y sus hashes de 3B intactos.
5. **Prioridad de marcadores:** orden de dibujo, base sin puntero ni foco, manchas alcanzables con el puntero, cámara que sigue al acontecimiento, rótulos físicos sin choques con marcadores en las 54 escenas.
6. **Malvinas y Campeones:** resaltado y rótulo propios, diez pasos con la base, sin «Falkland» en pantalla, Campeones independiente del mapa.
7. **Trazabilidad:** registro = archivo (fuente, URL, versión, SHA-256, licencia, proceso, alcance, estado editorial), generador que se detiene ante otro hash, versiones esperadas, embalses descartados.
8. **Restricciones editoriales:** registro sin tocar, unidad sin aprobar, sin viajar si no se aprueba, viaja idéntica si se aprueba, aprobación caduca si cambia el archivo, localizaciones rechazadas en lo público; compilaciones públicas reales (con y sin la base) en `e2e:fase7a`.

**Contratos anteriores actualizados a propósito** (no relajados): la lista de archivos del paquete (`data-integrity`) suma la base; el inventario de 6P cuenta 3 componentes y 278 unidades; y `fase6h` («lo único que se dibuja como trazado es referencia») admite ahora los trazados de `.sx-base`. Para no tocar `fase6m` («lo único con rol de capa es la referencia actual»), la base usa `data-base-role` y no `data-layer-role`. El inspector de `dist/` admite el archivo nuevo y lo valida.

### `sync:check` — incidencia histórica, informada por separado

Sigue fallando **exactamente como en 6Q-D** (el marcador de material restringido de `sources.json` de origen y la categoría `census_division_reconstruction` de los diez cortes). No se ejecutó `sync`, no se modificó `data/` ni se relajó ningún validador. Aparte: `e2e:fase6m` (script histórico de 5A/6M, fuera de la batería vigente) falla 4 afirmaciones (30 escenas; límites encendidos por defecto en el cap. 6), **las mismas que en `87ebb32`**, comprobado con una copia limpia de ese commit; son contratos anteriores a 6Q y no tienen relación con la base.

## 10. Archivos modificados

Nuevos: `content/base-geografica.fuentes.json` · `public/data/geo/base/base-fisica-sudamerica.json` · `scripts/geo-base/{build_base_fisica.py,requirements.txt}` · `scripts/check-geo-base.mjs` · `scripts/e2e-fase7a.mjs` · `src/domain/geoBase.ts` · `src/domain/places.ts` · `src/story/PlacesLayer.tsx` · `tests/fase7a.test.tsx` · `docs/medicion-fase7a.json` · `FRONTEND-FASE7A.md`.

Modificados: `src/story/StoryMap.tsx` (capas de la base, rótulos físicos y disposición de ciudades extraída antes del JSX para evitar choques) · `src/story/Story.tsx` (carga de la base, leyenda, pie, localizaciones) · `src/story/Drawer.tsx` (procedencia en «Mapa y límites») · `src/styles/story.css` · `src/data/loader.ts` y `src/domain/{types,validatePublic}.ts` (catálogo opcional de localizaciones; su rechazo en lo público) · `scripts/lib/publication.mjs` (componente `base-geografica`, `geoBase` en el manifiesto, localizaciones nunca públicas) · `scripts/inspect-dist.mjs` · `content/manifest.base.json` y `public/data/manifest.json` (`geoBase`) · `package.json` (`e2e:fase7a`, `geobase:check`) · `README.md` · `docs/revision/*` (informe regenerado) · `tests/{data-integrity,fase6h,publicacion}.test.*`.

## 11. Decisiones humanas pendientes

1. **Aceptar la licencia de Natural Earth** tal como la declara (dominio público; con los permisos de terceros que el proveedor menciona para su mapa base, entre ellos The Washington Post sin detalle por capa). Ya se aceptó para `admin_0` en 6N; esta fase la extiende a seis recursos físicos. Aprobar o no `component:base-geografica` es del autor.
2. **Fronteras políticas actuales opcionales de países vecinos.** No se agregaron (exigen una política para Hielos Continentales, Beagle, Antártida y el resto de lo disputado). Si se quieren, decidir fuente (p. ej. `admin_0` de Natural Earth, «de facto»), tratamiento de lo disputado y si van tras el mismo interruptor «Mostrar límites actuales».
3. **Georgias del Sur y Sandwich del Sur** quedan fuera de la base para respetar lo ya documentado; incluirlas como tierra neutra exige corregir la nota de la escena regional del Atlántico Sur.
4. **Rótulos físicos:** confirmar los cinco nombres y su ubicación (en particular «Pampa», nombrada por Natural Earth «Región pampeana», y «Los Andes»), o pedir que no haya ninguno.
5. **Costo de los ríos:** aceptar ≈ 1 ms por fotograma en el render por software (concentrado en los ríos) o, si se prefiere, mostrar solo los escalones a y b y reservar el c para zoom alto con mayor umbral; la geometría más gruesa casi no ayuda.
6. **Paleta:** el mar sigue tomando el fondo cálido del escenario (existente) y la tierra es azul; confirmar que esa inversión de la convención «agua azul» es la deseada.
7. **Localizaciones:** definir la unidad de aprobación 6P para lugares (alcances, hash por lugar) y revisar las conclusiones de Argon 4 antes de incorporar datos al contrato de §5.

## 12. Cómo ejecutar la revisión local

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
git branch --show-current            # fase-7a-base
npm run dev -- --host 127.0.0.1
# o la compilación exacta:
npm run build && node scripts/serve-dist.mjs 4394
# http://localhost:4394/#h=s01            (precolonial: la base debajo de las manchas)
# http://localhost:4394/#h=s05            (1776: costa, ríos, rótulos físicos y ciudades)
# http://localhost:4394/#h=qc-santiago    (Barco → Santiago; sin pines ni rutas)
# http://localhost:4394/#h=malvinas-03    (Malvinas sobre la base)
# http://localhost:4394/#p=corte-1869     (la base debajo del corte censal)
# Acercar con los controles: los ríos menores aparecen al pasar de zoom ≈ 1,25 y ≈ 2,6; al alejar al mínimo se ve toda Sudamérica.

npm run geobase:check                # coherencia de la base y su procedencia (sin red)
npm run e2e:fase7a                   # con BASE_URL=http://localhost:4394/ ; SHOTS_DIR y REPORT_JSON opcionales
# Regeneración completa desde Natural Earth (descarga, verifica los SHA-256 y compara con lo versionado):
python3 -m venv /tmp/venv && /tmp/venv/bin/pip install -r scripts/geo-base/requirements.txt
/tmp/venv/bin/python -I scripts/geo-base/build_base_fisica.py --download /tmp/ne-descargas --check
```

# Fase 7B-1 — Ciudad del Barco sobre el mapa único

16 de octubre de 2026. Implementación exclusiva de **7B-1**, lista para revisión visual local. No se tocó el motor temporal, no se abrió otro mapa, no hubo push, merge ni despliegue, **no se aprobó nada** y no se inició 7B-2 ni 7C.

## Base comprobada y alcance

Trabajo en `/home/bucci/Proyectos/un-territorio-en-el-tiempo`, rama nueva **`fase-7b-barco`**, creada desde `fase-7a-base` (que contiene `6e86070`, el commit de 7A; ambas derivan de `fase-6q` en `87ebb32`), con el árbol limpio. Se leyeron 7A y 6Q-B/C/D, los contratos de localización de 7A y las reglas de publicación de 6P. No se modificó `main`, ni `research/`, ni el `data/` de la raíz. Autor y committer: **BucciCarlos <carlosmatiasbucci@gmail.com>**, sin coautorías. Sin dependencias nuevas.

**El informe R2 completo de Argon no estaba disponible** en el equipo (se buscó en el repositorio y en el sistema). Se trabajó solo con las conclusiones reproducidas en el encargo, contrastadas con las dos fuentes enlazadas (Wikipedia y edisalta) y con fuentes geográficas oficiales; **no se reconstruyó de memoria ninguna coordenada ni se transcribió la posición de ningún autor**.

**Resultado.** Al elegir Ciudad del Barco I, II, III o Santiago del Estero, la cámara vuela dentro del mismo SVG hasta la región documentada de cada estado, sobre la geografía física de 7A, con la ficha de región, las referencias de HOY rotuladas «actual» y las fichas tenues de los otros estados. No hay ningún pin histórico, ruta, flecha ni polígono.

## 1. Elementos geográficos integrados

| Elemento | Qué es | Dónde se ve |
|---|---|---|
| **Encuadre regional** | Centro y radio del catálogo; la cámara vuela allí (`FrameSpec` de la escena, sin anillo) | Las cuatro escenas |
| **Ficha de región** | Texto anclado al encuadre: «Piedemonte tucumano», «Valle Calchaquí», «Entorno del río Dulce», «Santiago del Estero y el río Dulce», con «AAAA · región documentada · sin límites medidos» | Estado actual, destacada |
| **Fichas tenues** | «El Barco II · 1551», etc.: los otros estados de la secuencia, de texto y en gris; dan continuidad sin trazar recorrido | Si caben en la vista y no pisan nada |
| **Referencias de hoy** | Círculos huecos con rótulo «Nombre · actual» (12 en total, ver §3) | Estado correspondiente |
| **Cauce actual del Dulce** | Tramo de la base de 7A resaltado, **discontinuo** y rotulado «Río Dulce · cauce actual» | Solo Barco III y Santiago |
| **Cajón «Localización de esta escena»** | Hipótesis con estado, precisión, advertencia, licencia y fuentes enlazadas; referencias aparte; lo pendiente de verificar | Enlace «Localización: fuentes e incertidumbres» en el HUD → «Mapa y límites» |
| **Leyenda** | Filas «Región documentada (ayuda de navegación, sin límites ni sitio histórico)» y «Referencia actual (localidad de hoy: no es el sitio histórico)» | Solo en pantallas anchas |

La base física de 7A (Natural Earth) sigue debajo de todo, con el mismo `d` del trazado en los cuatro estados y durante los vuelos. El orden de dibujo no cambió: las fichas y marcadores viven fuera del grupo transformado, encima de todo el mundo dibujado.

## 2. Escenas y encuadres

| Estado | Escena | Región (ayuda de navegación) | Centro, radio | Zoom (vista general ≈ 0,85) |
|---|---|---|---|---|
| El Barco I — Piedemonte tucumano | `s03` | Piedemonte del sur de Tucumán: valle de Gualán; entorno de Monteros, Ibatín y Concepción; cuencas de los ríos Pueblo Viejo, Gastona y Marapa | [−65,45; −27,10], 1,25° | 11,6× |
| El Barco II — Valle Calchaquí | `qc-barco-ii` | Valle Calchaquí (Salta), valle de Quiriquiri, corredor entre San Carlos y Angastaco | [−66,00; −26,00], 1,10° | 13,1× |
| El Barco III — Entorno del río Dulce | `qc-barco-iii` | Cuenca del Dulce, entorno de Santiago del Estero y La Banda | [−64,40; −27,70], 1,10° | 13,2× |
| Santiago del Estero — Continuidad histórica y desplazamientos del emplazamiento | `qc-santiago` | Entorno de la actual Santiago y el Dulce | [−64,26; −27,77], 0,70° | 20,8× |

Cada encuadre declara que **«es una ayuda de navegación: no es un perímetro histórico medido ni indica dónde estuvo el asentamiento»** (en la nota del HUD, en el cajón y en el contrato: el validador lo exige). No se dibuja ningún área de enfoque.

**Continuidad.** La transición es el vuelo de la cámara (en la prueba: 24 muestras en vuelo del Barco I al II, con el zoom bajando de 11,6 a 11,0 y subiendo a 13,1, la base y las fichas dibujadas todo el tiempo) más las fichas tenues de los demás estados, que aparecen en el encuadre si caben (en el estado I se ven II, III y Santiago). Con movimiento reducido la cámara salta. **No hay ninguna línea, flecha ni vector entre estados**; el «desplazamiento corto» de 1553 es una hipótesis textual sin dirección ni distancia.

**Interacciones comprobadas en navegador real:** secuencia de cuatro estados, cronología, «Siguiente/Anterior», retroceso, selección manual del acontecimiento (la cámara permanece en la región y «Volver a la escena» lo restablece), zoom con rueda y arrastre (la cámara queda libre), «Volver al encuadre» (mismo zoom y misma posición de las referencias, Δ 0,00 px), «Vista general» y luego otra vez el encuadre, recarga del enlace, móvil.

**Sin choques:** la disposición de rótulos (`src/story/placesLayout.ts`, función pura probada) evita controles, leyenda, ciudades y entre sí; un marcador sin sitio para su rótulo no se dibuja, y en pantallas angostas la ficha se parte en dos líneas, se reduce al título o se omite antes de pisar el texto.

## 3. Fuentes, evidencia y derechos

**Referencias de hoy verificadas el 2026-10-16** (todas llevan «No es el emplazamiento…» como advertencia y precisión de «localidad de hoy»):

| Referencia | Coordenada | Fuente | Licencia | Contraste |
|---|---|---|---|---|
| Monteros, Concepción, San Miguel de Tucumán | centroides de localidad | [Servicio Georef](https://apis.datos.gob.ar/georef/api/localidades) (INDEC, ids 90070030, 90021050, 90084010) | CC BY 4.0 | — |
| San Carlos, Angastaco, Cafayate | ídem | Georef (66154040, 66154010, 66021010) | CC BY 4.0 | — |
| Santiago del Estero, La Banda, Termas de Río Hondo | ídem | Georef (86049110, 86035090, 86147130) | CC BY 4.0 | La de Santiago coincide con el centroide ya usado por 6I |
| **Plaza Libertad** (centro urbano histórico consolidado) | centro de la plaza | [OpenStreetMap way 87650908](https://www.openstreetmap.org/way/87650908) | ODbL 1.0 | **a 3,1 m** del centroide oficial de Georef |
| **Ibatín (yacimiento actual)** | coordenada del yacimiento | [Wikidata Q23843980](https://www.wikidata.org/wiki/Q23843980) | CC0 | **a 362 m** del Museo Arqueológico a Cielo Abierto Ibatín de OSM (nodo 13078335754) |

Ibatín se rotula «Ibatín (yacimiento actual)» y su advertencia dice que **lo identificado allí es San Miguel de Tucumán (1565–1685), no El Barco I**. San Carlos y Santiago son centros urbanos de hoy, no solares coloniales.

**Fuentes históricas** (se citan y se enlazan; no se reproducen; el catálogo trae el texto de licencia de cada una): [Wikipedia, «Ciudad de El Barco»](https://es.wikipedia.org/wiki/Ciudad_de_El_Barco) (CC BY-SA; **fuente secundaria colaborativa**), [edisalta, «Fundaciones de la Ciudad del Barco»](https://www.edisalta.ar/barco.htm) (sin licencia declarada), Igareta, Doucet, Castiglione, Levillier/Fortuny y los autores de la controversia sobre la margen (Gargaro, Palacio, Christensen, Castiglione): estos últimos **solo por lo que dice R2; sus fichas bibliográficas quedan pendientes**. Natural Earth (7A) para el cauce actual. Georef, OSM y Wikidata se agregaron a la atribución del pie.

**Contraste entre fuentes (hallazgos que quedaron registrados como incertidumbre, no resueltos):**
- Barco I: Wikipedia habla de la confluencia de los ríos Los Reales y de la Horqueta (Pueblo Viejo), en la transición montaña–llano; edisalta, de «40 km al sureste» de San Miguel de Tucumán. **No coinciden entre sí** y no fijan un punto.
- Barco II: Wikipedia dice «entre Quilmes y Santa María»; edisalta, «en el actual pueblo de San Carlos». Por eso el encuadre es un **corredor**, no un punto.
- Barco III: ambas coinciden en el Dulce y en que **nunca se hallaron sus restos**; edisalta afirma la margen derecha; Wikipedia recoge la occidental y los cambios de cauce.
- Santiago 1553: Wikipedia, «un cuarto de legua hacia el noroeste»; edisalta, «más al norte»: ambas sobre un asiento de partida que no está ubicado.

## 4. Hipótesis excluidas

No se incorporan, ni como punto ni como radio ni como texto de coordenadas:

- Las **coordenadas anónimas de Wikipedia** de los tres asientos (27°13′S 65°35′O para el Barco I; 25°53′36″S 65°55′44″O para el Barco II, que coincide con el centroide de San Carlos de hoy; y la de 27°47′47″S 64°13′58″O que la misma reseña atribuye a Palacio para el Barco III). Una prueba verifica que **ninguna hipótesis del catálogo trae coordenadas** y que ningún punto del catálogo queda a menos de 400 m de ellas salvo la localidad actual que la comparte.
- Las **coordenadas calculadas por Argon R1 y retiradas en R2** (Barco III y solar fundacional de Santiago): no se conocen aquí y el catálogo lo declara en la advertencia.
- **El Barco I sobre Ibatín como ubicación confirmada.** Se registra como hipótesis en disputa **sin punto** (la «teoría del triple asiento» y su variante), con la aclaración arqueológica de 1565.
- Elegir una de las hipótesis sobre la margen del Dulce; usar el cauce actual como recorrido de 1552; el «traslado corto» de 1553 como vector; la ubicación de la plaza del Barco III que menciona Wikipedia (sin coordenada verificable).
- Hidrografía de los ríos Pueblo Viejo, Gastona y Marapa: la base de 7A no los trae y la hidrografía oficial del IGN no se incorporó (licencia por confirmar). Quedan en el texto de la región.

## 5. Contratos de localización utilizados

`src/domain/places.ts` (contrato de 7A, evolucionado a **`schemaVersion` 2**) y los datos en **`content/localizaciones.base.json`** → `public/data/localizaciones/catalogo.json` (`npm run lugares`, `lugares:check`, `scripts/build-places.mjs`); el manifiesto declara `files.places`. Ningún componente trae coordenadas de estos lugares (una prueba lo comprueba sobre el código).

Cada registro, **hipótesis** o **referencia contemporánea**, lleva: ID · nombre · intervalo temporal · clase · fuentes (con qué aportan) · evidencia · precisión · advertencia · licencia · estado editorial. Los lugares suman encuadre (centro, radio, título, subtítulo, nota de ayuda de navegación, río resaltado opcional), secuencia, escenas y lo pendiente.

| Clase | Uso en 7B-1 | Dibujo |
|---|---|---|
| Región aproximada documentada | Cada estado (4) | Ficha de texto; nunca punto ni polígono |
| Hipótesis contrapuestas (`en_disputa`) | Ibatín compartido (I), Levillier/Fortuny (II, `propuesta`), controversia y margen derecha (III), desplazamiento corto (IV) | No se dibujan; van al cajón |
| Emplazamiento desconocido | Los cuatro solares | No se dibuja; se declara |
| Referencia contemporánea | 12 localidades de hoy | Círculo hueco «· actual» |
| Sitio verificado / coordenada propuesta | **Sin uso**: no hay evidencia | El contrato las admite con fuente, licencia, incertidumbre y persona que verifique |

Reglas nuevas del validador: referencia con intervalo «actual» y advertencia «No es el…»; centro y coordenadas dentro de Sudamérica (atrapa longitud y latitud intercambiadas, un error que ocurrió y se corrigió durante esta fase); encuadre declarado ayuda de navegación; `documentada` solo para regiones; distancia de contraste coherente con las coordenadas.

## 6. Publicación y derechos (6P intacto)

- **Todo comienza sin aprobar.** El registro real sigue vacío (SHA-256 `d2d5317f…cec591`, sin cambios) y `publish:check` sigue **BLOQUEADO**.
- **Nueva unidad de 6P `place:<id>`** (cuatro; el inventario pasa a **282 unidades, 0 aprobadas**): alcances `geografico`, `historico`, `derechos`, `publicacion`; **depende de su escena**; exige reconocer `estado:en_disputa` y `pendiente:revision`; su hash cubre el lugar completo con sus fuentes resueltas. **Ver decisión humana n.º 1.**
- **Hoy ningún lugar es aprobable:** cada uno cita la auditoría interna R2 como fuente, y 6P trata una fuente verificable solo localmente como un problema pendiente del contenido, igual que una ruta interna del repositorio. Hasta que el autor reemplace esas citas por las fichas públicas, el sistema rechaza la aprobación.
- **Sin aprobar el lugar, una escena aprobada viaja sin encuadre regional**: ni catálogo, ni manifiesto, ni texto de los lugares en ningún archivo; el mapa queda en la vista general. Comprobado con una compilación pública **real** (`publish build` con aprobaciones sintéticas en una carpeta temporal) y su inspector.
- **Aprobado** (prueba sintética con la fuente R2 sustituida): viaja **solo ese lugar**, con las fuentes resueltas, `editorialState: aprobada`, sin las notas internas de revisión, con su registro de aprobación; la escena vecina sin lugar aprobado queda en la vista general y no revela al otro. La aprobación caduca si cambia el contenido y no entra si su escena no está aprobada.
- La segunda barrera (`validatePublicBundle`) valida el catálogo público y rechaza cualquier resto de revisión. `scanLeaks` detecta ids y títulos de lugares no aprobados; los ids llevan el prefijo `lugar-` (un id equivalente a una clave de evento fue una colisión real que el detector atrapó).
- Material restringido: nada de ANIDA/IPUMS/INDEC 2022; no se usaron imágenes generadas por IA; Wikipedia y edisalta solo se citan.

## 7. Capturas (locales, regeneradas con `npm run e2e:fase7b1`; ignoradas por Git conforme a las reglas existentes)

Escritorio 1440×900: [Barco I](docs/capturas-fase7b1/01-s03-escritorio.png) · [Barco II](docs/capturas-fase7b1/02-qc-barco-ii-escritorio.png) · [Barco III](docs/capturas-fase7b1/03-qc-barco-iii-escritorio.png) · [Santiago](docs/capturas-fase7b1/04-qc-santiago-escritorio.png) · [continuidad: fichas de los otros estados](docs/capturas-fase7b1/05-continuidad-estado-I.png) · [zoom manual sobre el Barco III](docs/capturas-fase7b1/06-barco-iii-zoom-manual.png) · [cajón de fuentes e incertidumbres](docs/capturas-fase7b1/07-cajon-fuentes-barco-i.png).

Móvil: [Barco II a 390 px](docs/capturas-fase7b1/08-movil-390-barco-ii.png) · [Barco III a 390 px](docs/capturas-fase7b1/09-movil-390-barco-iii.png) · [Barco II a 320 px](docs/capturas-fase7b1/08-movil-320-barco-ii.png) · [Barco III a 320 px](docs/capturas-fase7b1/09-movil-320-barco-iii.png). Mediciones: `docs/medicion-fase7b1.json`.

## 8. Resultados de pruebas

| Verificación | Resultado |
|---|---|
| TypeScript | OK |
| Unitarias (`npm run verify`) | **538/538 en 20 archivos** (493 previas − 7 de contrato de 7A que pasaron a la suite nueva + 52 de `tests/fase7b1.test.tsx`) |
| Build de revisión e inspector (`verify`) | OK («Inspección superada»; el inspector ahora valida el catálogo de localizaciones) |
| E2E 7B-1 nuevo (`e2e:fase7b1`) | **58/58** |
| E2E integrado (`e2e`) | **52/52** |
| E2E 6Q-C (`e2e:fase6qc`) | **51/51** (un contrato actualizado, ver abajo) |
| E2E 6Q-D (`e2e:fase6qd`) | **140/140** |
| E2E 7A (`e2e:fase7a`) | **45/45** |
| E2E Campeones / 6P | **34/34 · 30/30** |
| Total E2E | **410/410** |
| `events/narrative/corrections/provincias/resources/editorial/lugares:check`, `geobase:check` | Todos coinciden |
| `review:report` | 282 unidades, **cero aprobaciones** |
| `publish:check` real | **BLOQUEADO**, código 1 |
| `research/` y `data/` de la raíz | Sin cambios |

Los 12 puntos pedidos: 1–4 **encuadre regional de cada estado** (unitaria sobre `buildScenes` y E2E en Chrome: foco, zoom 11,6/13,1/13,2/20,8, ficha, referencias en el orden norte→sur correcto, sin anillo); 5 **sin pines falsamente precisos** (ninguna hipótesis con coordenadas, solo referencias de hoy, sin `.sx-city` del Barco ni de Santiago); 6 **sin rutas** (ni `line`, `polyline`, `marker`, `path` ni clases de ruta en el SVG ni en el código de la capa); 7 **histórico vs. contemporáneo** (leyenda, rótulos «· actual», advertencias, cajón con listas separadas); 8 **persistencia de Natural Earth** (mismo trazado en los cuatro estados y durante el vuelo); 9 **restauración del encuadre** (exacta); 10 **diez censos, Malvinas y Campeones** (suites vigentes más pruebas propias); 11 **exclusión pública** (sin lugar aprobado no viaja nada; aprobado, solo ese); 12 **móvil** (390 y 320 px: sin scroll horizontal, controles dentro, ficha y rótulos sin pisar texto, enlace a fuentes, axe).

**Rendimiento** (render por software, zoom con rueda y arrastre sobre el Barco III): media 22,5 ms (44 fps), p95 66,8 ms, 17 de 228 fotogramas > 50 ms, frente a 21,0 ms / 50 ms / 8 de 213 en una escena sin fichas (s05); en un teléfono de 390 px con CPU ×4, 60 fps y p95 16,8 ms. El costo extra de la disposición es de ≈ 1–2 ms por fotograma; la ficha se coloca de forma perezosa (solo se explora la franja libre si las posiciones preferidas no caben). Las mediciones fluctúan entre corridas (una dio 25 ms); no se midió fuera de este entorno.

**Contratos anteriores actualizados a propósito** (no relajados): `e2e-fase6qc` («ningún pin, ruta ni geometría inventada») exigía `frame === 'overview'` para los cuatro estados; ahora exige `focus`, solo referencias de hoy y ninguna ruta; `e2e-fase7a` («solo las ciudades de referencia») admite desde ahora referencias de hoy rotuladas «actual»; `data-integrity` suma `localizaciones/catalogo.json`; las pruebas de contrato de localizaciones de 7A (sin datos) pasaron a la suite de 7B-1 con el contrato v2. `fase6qd` (sin `settlement-*` del Barco, sin anillo) sigue intacto: las referencias usan `.sx-place`, no `.sx-city`.

### `sync:check` — incidencia histórica, informada por separado

Sigue fallando **exactamente como en 6Q-D y 7A** (marcador de material restringido de `sources.json` de origen y categoría `census_division_reconstruction` de los diez cortes). No se ejecutó `sync`, no se modificó `data/` ni se relajó ningún validador. Aparte, `e2e:fase6m` (script histórico fuera de la batería) sigue con sus 4 fallos preexistentes en `87ebb32`.

## 9. Archivos modificados

Nuevos: `content/localizaciones.base.json` · `public/data/localizaciones/catalogo.json` · `scripts/build-places.mjs` · `scripts/e2e-fase7b1.mjs` · `src/story/placesLayout.ts` · `tests/fase7b1.test.tsx` · `docs/medicion-fase7b1.json` · `FRONTEND-FASE7B-1.md`.

Modificados: `src/domain/places.ts` (contrato v2: referencias, intervalo, evidencia, precisión, advertencia, licencia, estado editorial, encuadre, secuencia, fuentes en catálogo; validación pública) · `src/story/{PlacesLayer.tsx,StoryMap.tsx,Story.tsx,Drawer.tsx,Hud.tsx,scenes.ts}` · `src/styles/story.css` · `src/domain/validatePublic.ts` · `scripts/lib/publication.{mjs,d.mts}` (unidad `place`) · `scripts/{inspect-dist,review-report}.mjs` · `scripts/e2e-fase6qc.mjs` y `scripts/e2e-fase7a.mjs` (contratos) · `content/manifest.base.json` y `public/data/manifest.json` (`places`) · `package.json` (tres scripts) · `README.md` · `docs/revision/*` (informe regenerado) · `tests/{data-integrity,fase7a}.test.*`.

## 10. Comandos de revisión local

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
git branch --show-current            # fase-7b-barco
npm run dev -- --host 127.0.0.1
# o la compilación exacta:
npm run build && node scripts/serve-dist.mjs 4394
# http://localhost:4394/#h=s03            (Barco I — Piedemonte tucumano)
# http://localhost:4394/#h=qc-barco-ii    (Barco II — Valle Calchaquí)
# http://localhost:4394/#h=qc-barco-iii   (Barco III — Entorno del río Dulce)
# http://localhost:4394/#h=qc-santiago    (Santiago del Estero)
# Usá la secuencia «Estado n de 4» para ver el vuelo de la cámara; «Localización: fuentes e incertidumbres» abre el cajón;
# con «Mostrar límites actuales» se ven las provincias de hoy (apagadas por defecto).

npm run lugares:check                # el catálogo coincide con content/localizaciones.base.json
BASE_URL=http://localhost:4394/ SHOTS_DIR=docs/capturas-fase7b1 npm run e2e:fase7b1
npm run review:report                # docs/revision/index.html: sección «Localizaciones históricas»
```

## 11. Decisiones humanas pendientes

1. **Unidad de aprobación de lugares.** 7A dejó esta decisión abierta; aquí se implementó una (`place:<id>`, con dependencia de su escena y reconocimientos de lo disputado y lo pendiente) porque, sin ella, la geografía del Barco no podría publicarse nunca y no habría forma de probar «solo lo aprobado viaja». Es revisable o reemplazable.
2. **Fuentes públicas para aprobar.** Hoy cada lugar cita la auditoría R2 (interna) y no es aprobable. Hay que reemplazarla por las fichas bibliográficas públicas (Levillier, Fortuny, Gargaro, Palacio, Christensen, Castiglione, Igareta, Doucet) o decidir que R2 sea citable.
3. **Informe R2 completo.** Falta para transcribir la posición de cada autor sobre la margen del Dulce y para confirmar la formulación de cada hipótesis. Nada se infirió.
4. **Ibatín.** Se muestra como referencia actual y arqueológica (Wikidata contrastada con OSM a 362 m). Confirmar si se prefiere otra fuente (p. ej. un registro oficial de patrimonio) o no mostrarla.
5. **Plaza Libertad** proviene de OSM (ODbL, contrastada a 3 m con Georef): confirmar que una fuente colaborativa contrastada basta o pedir una oficial del IGN.
6. **Hidrografía.** Pueblo Viejo, Gastona, Marapa (Barco I) y el Calchaquí (Barco II) no se dibujan: pedir datos oficiales del IGN si su licencia lo permite.
7. **Radios y centros** de los cuatro encuadres (1,25°, 1,10°, 1,10° y 0,70°) son decisión editorial de presentación: ajustar en `content/localizaciones.base.json` y `npm run lugares`.
8. **Escena s03** conserva su reconocimiento pendiente `6I:REV-s03` (la decisión humana sobre su cámara): el nuevo encuadre regional no lo resuelve, aunque cambia lo que la cámara hace.
9. **A 320×640** la franja de mapa que deja el texto de la secuencia es de pocas decenas de píxeles (diseño de 6Q-D): ahí la ficha y los rótulos se omiten antes que pisar el texto. Decidir si se quiere más mapa en ese tamaño.
10. **Sitios verificados y coordenadas propuestas:** el sistema las admite, pero no hay evidencia; ninguna se cargó.

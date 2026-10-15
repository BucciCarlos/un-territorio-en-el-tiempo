# Fase 6Q-D — Refinamiento visual y experiencia cartográfica

15 de octubre de 2026. Implementación exclusiva de **6Q-D**, lista para revisión visual local. No se tocó el motor temporal, no se separaron mapas, no hubo push, merge ni despliegue, y **no se aprobó ni se promovió nada a publicable**. Se detiene aquí: no se inició ninguna revisión editorial de publicación.

## Base comprobada y alcance

Trabajo en `/home/bucci/Proyectos/un-territorio-en-el-tiempo`, rama `fase-6q`, desde `d25ae21` (cierre de 6Q-C), árbol inicial limpio. Se leyeron 6Q-A/B/C, el código del visor y capturas de línea base. No se modificó `main`, ni `research/`, ni el `data/` de la raíz, ni los repositorios antiguos, ni se restauraron materiales retirados por derechos. Autor y committer: **BucciCarlos <carlosmatiasbucci@gmail.com>**, sin coautorías.

Se conserva `App → Story → StoryMap`: un SVG, una proyección, un `d3-zoom` y una cámara. No hay dependencias nuevas (`package.json` solo suma el script `e2e:fase6qd`).

## 1. Qué cambió visualmente

- El mapa pasa a primer plano: desaparece el recuadro grande de controles, la leyenda se reduce a dos líneas y las manchas ya no desbordan al océano.
- Los controles flotantes quedan **sobre** la atmósfera (viñeta y grano) y el texto: se quitó el `z-index` propio de `.sx-map`; el SVG sigue bajo la atmósfera, pero controles, fichas y tarjetas ya no se oscurecen ni quedan bajo el HUD.
- El texto de cada escena se reordena por jerarquía, el año grande baja de `17vh` a `13vh` y los textos largos se desvanecen al final cuando se desplazan.
- Se conservan fondo oscuro, colores por período, tipografía editorial y movimientos de cámara.

## 2. Nueva disposición de controles

Columna vertical junto al borde derecho (`position: absolute; right: var(--pad)` bajo la barra superior), sin recuadro común. Orden, de arriba abajo:

1. «Campeones del mundo» (casilla/interruptor, `data-testid=champions-toggle`, ahora en la columna en escritorio).
2. «Mostrar límites actuales» (interruptor, mismo estado persistente).
3. Acercar · 4. Alejar · 5. Vista general · 6. Volver al encuadre (botones circulares de 44 px con ícono; el rótulo aparece a su izquierda al pasar el cursor o enfocar con teclado; cada uno conserva `aria-label`).
7. «Explorar sin narración» (acción secundaria de texto; **no estaba en el orden pedido**, pero es una función existente de 6Q-B y se conserva sin duplicarla).

Los dos interruptores son píldoras pequeñas sin borde y con un fondo translúcido solo para legibilidad. Se retira «Prototipo: manchas» (ver §3). Con el cajón abierto la columna, la leyenda y la franja de evidencia se desplazan a su izquierda. La cámara compone a la izquierda de la columna (`insets.right` mide el ancho real de la columna). En alturas ≤ 700 px la columna y la franja se compactan (botones de 40 px) para no cruzarse con la leyenda.

**Leyenda compacta:** una a dos líneas con lo indispensable (contorno actual, presencia indígena, ciudades, jurisdicciones de época: no dibujadas). «Leyenda completa» (`aria-expanded`/`aria-controls`) despliega la explicación completa. Las atribuciones del pie (autor, licencia, «atribución completa y cambios») no se tocaron.

**Móvil:** una única fila de íconos de 40 px (Límites con rótulo corto, +, −, vista general, encuadre y exploración); «Campeones» vuelve a la barra superior. Ver §11.

## 3. Comportamiento de la escena precolonial

- En la **vista local de revisión**, las manchas aparecen solas al entrar a `s01`. No hay interruptor (se eliminó el botón y su prueba E2E de «arranca apagado»).
- La activación sale del **régimen documentado** del paquete: en `public/data/narrative/areas-originarias.json` el régimen de `s01` pasó de `defaultOn: false` a `true` y su nota se actualizó (se muestra automáticamente, sin interruptor, se retira al salir y no se reactiva sobre escenas posteriores). Es el único cambio de datos; el paquete sigue `publicable: false`, `publicationApproved: false`, sin geometrías, excluido de toda compilación pública, y `validateNarrativeAreas` no se relajó. No altera hashes ni el informe de revisión (`review:report` regenerado: sin diferencias).
- Al salir de `s01` se retiran las manchas, la insignia y su fila de leyenda; en las otras 53 escenas el esquema no está disponible. Al volver a `s01` reaparecen solas.
- **Nada «desaparece» por una jurisdicción colonial:** las escenas posteriores muestran en la leyenda «Presencia indígena: sin áreas validadas», y el despliegue aclara que su ausencia en el mapa no significa que no existiera ni que desapareciera con las ciudades o jurisdicciones coloniales.
- **Versión pública:** no hay manchas, ni esquema, ni franja de evidencia, ni tarjetas (todo tras guardas estáticas `__BUILD_MODE__ !== 'public'`). La «presentación inicial documentada» sin geometrías especulativas es la propia leyenda («sin áreas validadas», con su aclaración) junto con el texto de `s01`. El inspector público y el E2E 6P buscan ahora también «Esquema visual provisional», «Sin validación territorial» y «no es un área del mapa» en el bundle (se **endureció**, no se relajó).

## 4. Tratamiento de las manchas difusas

- Núcleos suaves con caída en cinco paradas hasta cero (sin borde), `BLOB_SPREAD` de 1,7 a 1,2, paleta sobria de cuatro tonos (ocre, terracota apagada, salvia, azul pizarra) y **opacidad uniforme**: se ignora el campo `w` de intensidad para que el color no pueda leerse como población o influencia.
- Se eliminó el `mix-blend-mode: screen` (resplandor) y **los rótulos de región** sobre las manchas («Chaco», «Patagonia», etc.): asignar a una mancha el nombre de una región es asociarla a una ubicación que no está verificada.
- **Decisión de contención geográfica.** Se evaluaron las dos opciones.
  - *Preferida (contexto sudamericano tenue):* **no se adoptó.** El repositorio no contiene geometría sudamericana validada ni con licencia resuelta (solo informes de términos de Natural Earth y los contornos argentinos de la base censal); incorporarla exige datos nuevos, licencia, inventario/hash de 6P y una decisión humana, fuera del alcance «sin dependencias ni datos nuevos» de esta fase. Además, 6Q-C ya había fijado que no se agregaba una costa continental.
  - *Alternativa (máscara visual):* **adoptada como recurso de composición**. El borde del degradado se difumina hacia el contorno actual del mapa para que no flote en el océano. **No significa que la presencia indígena terminara en las fronteras actuales**, y así se dice en tres lugares: el código (`areasRaster.ts`), la tarjeta del esquema provisional y la leyenda. Como el difuminado cae gradualmente (no hay corte duro), no se dibuja una frontera nacional como límite indígena.
- **Rendimiento:** una máscara SVG sobre un grupo transformado costaba cuadros al hacer zoom (p95 ≈ 50 ms en Chrome headless con render por software, frente a 16,8 ms). Se resolvió precalculando **una vez por tamaño de mapa** una imagen con las manchas ya enmascaradas (`src/story/areasRaster.ts`) que luego solo se transforma: p95 = 16,8 ms, igual que sin manchas. Si no hay canvas (jsdom) se usa el dibujo vectorial con máscara SVG de respaldo; sin `ctx.filter` (p. ej. Safari) el borde se suaviza con trazos anchos. No hay animaciones permanentes nuevas.

## 5. Interacción con información indígena documentada

Un solo componente (`src/story/IndigenousInfo.tsx`) para puntero, teclado y tacto:

- **Esquema provisional (manchas):** todas comparten una única explicación general («Esquema visual provisional · Sin validación territorial»: no indica pueblo, extensión ni época; el color solo separa zonas; la intensidad no mide población; queda fuera de lo público). **No se atribuye nombre ni ubicación.** Pasar el cursor por una mancha muestra la tarjeta; tocarla la fija; Escape o «Cerrar» la cierran; la insignia «Esquema visual provisional» de la franja inferior derecha ofrece lo mismo con teclado (`aria-expanded`, `aria-controls`, foco visible).
- **Evidencia documentada:** `evidenceCardsFor` construye las fichas **solo con lo que ya existe en los paquetes**: presencia con fuente de los acontecimientos (`history.presence`) y fichas de evidencia de 6O. Resultado real: **dos fichas** — *Aguadita* (escena `s01`; 6O-O08, Sprovieri y Rampa; sin identidad étnica atribuida; sin ubicación; la superficie de 15 ha no se convierte en radio) y *Aónikenk* (escena `qc-san-julian`, 6R:R13; contacto de 1520, regional textual, «no inicio ni fin de la presencia», relato mediado). Cada ficha muestra nombre, región, período, precisión, descripción, **reserva metodológica** y fuente enlazada. Ninguna se ubica en el mapa ni agrega marcadores.
- Una prueba comprueba que **solo esas dos escenas** tienen fichas, que cada texto procede literalmente de los paquetes y que ninguna ficha contiene coordenadas. Las mismas fichas están en la pestaña «Mapa y límites» del contexto (alternativa accesible para móvil y lectores de pantalla).
- Solo en revisión: no se promueven a publicables ni se tocó `content/aprobaciones.json`. No hay fichas para otras regiones porque las investigaciones no las respaldan (6O: ningún conjunto nacional validado; Tacuil/Gualfín/Compuel solo orientan una investigación futura).

## 6. Ciudad del Barco

- Un **indicador de proceso** compartido por los cuatro estados (`ProcessSteps`): «Un mismo proceso en 4 estados · Estado n de 4», una línea tipográfica con un punto por estado, fechas 1550–1553, nombre corto y `aria-current="step"`. Los estados pasados se rellenan, el actual se destaca y el progreso avanza con una transición suave.
- El componente **permanece montado** entre estados (la transición se anima en vez de reiniciarse) y el mapa es el mismo SVG. La relación «de → a» (traslado, fecha, continuidad) aparece en la tarjeta de transformación compacta.
- Las fechas y fuentes siguen accesibles (cada punto tiene fecha y título en su `aria-label`; fuentes y reservas en el cajón).
- **Sin pines, rutas, flechas ni polígonos:** el indicador no dibuja nada en el mapa; una prueba verifica que ninguno de los cuatro estados agrega `polyline`, `marker`, anillo o ciudades con nombres del Barco/Santiago, y que el código del indicador no contiene elementos SVG.

## 7. Etapa colonial: expediciones y fundaciones

- Marcadores: círculo = **ciudad actual usada como referencia**; rombo dorado = **emplazamiento histórico identificado** (clase `emplazamiento_comprobado`); la leyenda lo explica solo cuando aparece uno.
- Fechas legibles (año en tipografía monoespaciada y dorada, separado del nombre) y rótulos **sin superposición**: cada rótulo prueba cuatro posiciones alrededor del marcador y se omite si choca con otro rótulo o marcador. Las zonas ocupadas por la interfaz (controles, evidencia y leyenda) se pasan al mapa como obstáculos, de modo que no se dibujan marcadores ni rótulos debajo.
- Aparición progresiva: los marcadores de la escena entran con una escala suave y los anteriores permanecen (se desactiva con movimiento reducido).
- No se agregó ninguna ruta ni geometría. La relación Santiago ↔ fundaciones posteriores sigue siendo institucional y regional, tal como la dejó 6Q-C.

## 8. Jerarquía narrativa

Orden por escena: fecha o intervalo → título → idea dominante (síntesis) → **un acontecimiento principal** (la primera ficha, con marca lateral) y dos más a la vista → **«+N más»** abre el resto → información secundaria (transformación, lugar) → enlaces y «**Fuentes y reservas**» al final.

- Antes se mostraban hasta seis fichas compitiendo; ahora tres, con divulgación progresiva. No se eliminó información.
- La tarjeta de cambio administrativo muestra fecha, tipo y «de → a»; la continuidad y las reservas quedan en un desplegable («Continuidad y reservas») y completas en la pestaña de evidencia.
- Las advertencias que afectan la lectura («Pendiente…», reserva de lugar) siguen junto a su afirmación; no se volvieron a fragmentar los textos con bloques de citas.
- El botón «Contexto, fuentes y límites» pasó a «Fuentes y reservas», todo en una sola fila de navegación.

## 9. Jurisdicciones y censos

- **Jurisdicciones:** sin polígonos nuevos ni límites actuales como sustituto; la mejora es la tarjeta de transformación (de → a, fecha, tipo, continuidad, reservas). Los conceptos siguen separados en la leyenda y el cajón.
- **Censos:** se agregó un **contorno de referencia** claro sobre las unidades (`data-testid=census-frame`, trazo 1,6 px), los límites actuales opcionales se dibujan más gruesos (1,9 px, dorados) y las unidades quedan en trazo fino y tenue (0,3 px, gris azulado translúcido, relleno al 88 %). No se modificó ningún valor, fuente ni metodología; no se inventó población ni densidad. Los diez cortes y las 4770 unidades se conservan y el mismo SVG sobrevive historia → censo → historia.

## 10. Malvinas y Campeones

- **Malvinas:** un indicador de diez pasos («Paso n de 10 · fecha») con el paso actual identificado y nombrado, que se puede recorrer por puntos o por «paso anterior/siguiente»; los enlaces dejaron de ocupar una línea cada uno. Se conservan el aviso del paso de guerra (también al llegar por el indicador) y la opción de saltar, los encuadres, el resaltado y las reservas. Sin ningún efecto decorativo.
- **Campeones:** se preservan la casilla/interruptor (misma semántica), las tres estrellas SVG, la progresión 1978/1986/2022, el encendido acumulativo por scroll, el apagado al retroceder, la selección manual de año, el movimiento reducido y la independencia de la cronología. Solo cambió la ubicación del interruptor (columna en escritorio, barra superior en móvil) y el centrado de las estrellas, que ahora mide el ancho de la columna. Se actualizaron dos afirmaciones de `e2e-campeones.mjs` (interruptor sin borde con fondo mínimo; centrado respecto de la columna).

## 11. Adaptaciones móviles y tamaños intermedios

- Fila única de íconos de 40 px bajo la cabecera (cabe en 320 px); «Campeones» en la barra superior; ningún control tapa el texto.
- La franja de evidencia ocupa una sola línea (rótulos cortos); las tarjetas y la del esquema se abren como hoja fija de ancho completo (no se salen de la pantalla ni quedan bajo el HUD); el toque fija y Escape/«Cerrar» cierran.
- El indicador del Barco usa rótulos cortos («4 estados») y cabe a 320 px; el de Malvinas se ajusta al ancho.
- Verificado 390×844, 320×640, 768×1024, 900×600, 1100×700, 1280×720, 1366×768, 1024×768 y 1440×900: **sin scroll horizontal**, controles dentro de pantalla y sin tapar texto, leyenda ni evidencia. Ningún marcador de escena ni anillo queda bajo controles, leyenda, franja o texto en las 54 escenas a 1440×900.
- No se ocultó información importante: lo largo se pliega con divulgación progresiva, no se elimina.

## 12. Resultados de pruebas

| Verificación | Resultado |
|---|---|
| TypeScript | OK |
| Unitarias (`npm run verify`) | **453/453 en 18 archivos** (427 previas + 25 nuevas + 1 pública) |
| Build de revisión e inspector (`verify`) | OK («Inspección superada») |
| E2E 6Q-D nuevo (`e2e:fase6qd`) | **140/140** |
| E2E integrado histórico/censal/Malvinas/cámara (`e2e`) | **52/52** |
| E2E 6Q-C (`e2e:fase6qc`) | **51/51** |
| E2E Campeones | **34/34** |
| E2E 6P (compilación pública sintética, fugas y manipulaciones) | **30/30** |
| Total E2E | **307/307** |
| `events/narrative/corrections/provincias/resources/editorial:check` | Todos coinciden, sin regenerar |
| `review:report` | 277 unidades, **cero aprobaciones**; sin diferencias en `docs/revision/` |
| `publish:check` real | **BLOQUEADO**, código 1 (registro vacío; faltan componente base, escena y declaración) |
| SHA-256 `content/aprobaciones.json` | `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591` (sin cambios) |
| `research/` y `data/` de la raíz | Sin cambios |

Pruebas focalizadas añadidas (`tests/fase6qd.test.tsx` y E2E): activación automática solo en revisión y solo en `s01` (54 escenas); ausencia de manchas, esquema, franja y textos en la compilación pública; eliminación del interruptor; fichas con fuente, solo dos, sin coordenadas y derivadas de los paquetes; ausencia de nombres de pueblos y regiones en las manchas y en su tarjeta; orden, nombres accesibles, tamaño y desplazamiento de la columna de controles; sin solapamiento con marcadores en todas las escenas; instancia cartográfica única (identidad del nodo SVG); diez censos; Barco y Malvinas sin rutas ni pines; Malvinas y Campeones sin regresiones; filtro público de 6P conservado y reforzado; axe en Barco, Malvinas y móvil con ficha abierta.

**Contratos de pruebas anteriores actualizados a propósito** (no relajados): el tope de acontecimientos visibles (6 → 3), el rótulo y la ubicación del interruptor de Campeones, el contrato «el prototipo arranca apagado y se enciende a mano» (reemplazado por activación automática sin interruptor), la leyenda (ahora declara «presencia indígena»), la guarda de compilación del código y las afirmaciones de la compilación pública. El E2E de 6P cambió su verificación del prototipo (de «apagado con interruptor» a «automático sin interruptor», dividida en dos comprobaciones) y sumó necesidades al bundle público.

**`sync:check` — fallo preexistente, informado por separado y sin tocarlo:** sigue fallando por el marcador de material restringido de `sources.json` de origen y por la categoría `census_division_reconstruction` de los diez cortes. No se ejecutó `sync`, no se modificó `data/` ni se relajó ningún validador.

## 13. Capturas y comandos de revisión

Capturas locales regenerables (ignoradas por Git conforme a las reglas existentes; no se forzó su versionado):

- [Precolonial con manchas](docs/capturas-fase6qd/01-precolonial-manchas.png), [hover](docs/capturas-fase6qd/02-manchas-hover.png), [ficha Aguadita](docs/capturas-fase6qd/03-ficha-evidencia.png), [ficha Aónikenk](docs/capturas-fase6qd/04-ficha-aonikenk.png).
- [Controles escritorio](docs/capturas-fase6qd/05-controles-escritorio.png), [con cajón](docs/capturas-fase6qd/06-controles-con-cajon.png), [Campeones en la columna](docs/capturas-fase6qd/07-campeones-columna.png), [leyenda completa](docs/capturas-fase6qd/08-leyenda-completa.png).
- [Fundaciones coloniales](docs/capturas-fase6qd/09-fundaciones-coloniales.png), [Barco II](docs/capturas-fase6qd/10-barco-ii.png), [Santiago](docs/capturas-fase6qd/11-santiago.png), [Malvinas](docs/capturas-fase6qd/12-malvinas.png), [transformación administrativa](docs/capturas-fase6qd/13-transformacion-administrativa.png), [censo 1869](docs/capturas-fase6qd/14-censo-1869-jerarquia.png).
- Móvil: [precolonial](docs/capturas-fase6qd/15-movil-hs01.png), [Barco](docs/capturas-fase6qd/15-movil-hs03.png), [Malvinas](docs/capturas-fase6qd/15-movil-hmalvinas-03.png), [censo](docs/capturas-fase6qd/15-movil-pcorte-1869.png), [Barco a 320](docs/capturas-fase6qd/16-movil-320-barco.png), [tarjeta del esquema](docs/capturas-fase6qd/17-movil-tooltip-esquema.png), [ficha de evidencia](docs/capturas-fase6qd/18-movil-ficha-evidencia.png); intermedios [768×1024](docs/capturas-fase6qd/19-intermedio-768x1024.png) y [1100×700](docs/capturas-fase6qd/19-intermedio-1100x700.png).
- Regresión de historia, censos y Malvinas: [docs/capturas-fase6qd-regresion/](docs/capturas-fase6qd-regresion/).
- Mediciones versionadas: `docs/medicion-fase6qd*.json`.

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
git branch --show-current            # fase-6q
npm run dev -- --host 127.0.0.1
# o la compilación exacta:
npm run build && node scripts/serve-dist.mjs 4394
# http://localhost:4394/#h=s01            (esquema provisional automático, evidencia Aguadita)
# http://localhost:4394/#h=qc-san-julian  (evidencia Aónikenk)
# http://localhost:4394/#h=s03            (Barco I; luego qc-barco-ii, qc-barco-iii, qc-santiago)
# http://localhost:4394/#h=s05            (marcadores coloniales y transformación)
# http://localhost:4394/#h=malvinas-03    (paso 3 de 10)
# http://localhost:4394/#p=corte-1869     (jerarquía de líneas censales)
```

```sh
npm run verify
BASE_URL=http://localhost:4394/ SHOTS_DIR=docs/capturas-fase6qd REPORT_JSON=docs/medicion-fase6qd.json npm run e2e:fase6qd
BASE_URL=http://localhost:4394/ npm run e2e && npm run e2e:fase6qc && npm run e2e:campeones && npm run e2e:fase6p
npm run events:check && npm run narrative:check && npm run corrections:check
npm run provincias:check && npm run resources:check && npm run editorial:check
npm run publish:check   # código 1 esperado hasta aprobación humana
npm run sync:check      # fallo preexistente descrito arriba
```

Para revisar a mano: entrar a `#h=s01` y pasar el cursor, enfocar con Tab o tocar las manchas y la ficha «Aguadita»; recorrer el Barco por los puntos; abrir el cajón para comprobar que la columna se desplaza; probar «Leyenda completa»; repetir en móvil y con movimiento reducido.

## 14. Archivos modificados

- **Nuevos:** `src/story/IndigenousInfo.tsx` (fichas, tarjeta del esquema y franja), `src/story/areasRaster.ts` (imagen precalculada del esquema), `tests/fase6qd.test.tsx`, `scripts/e2e-fase6qd.mjs`, `docs/medicion-fase6qd*.json` (cinco) y este informe.
- **Interfaz:** `src/story/StoryMap.tsx` (columna de controles, manchas sin rótulos con imagen o máscara de respaldo, tarjeta flotante, marcadores y rótulos con obstáculos), `src/story/Story.tsx` (activación automática, `controlsExtra`, leyenda compacta, franja, obstáculos y márgenes), `src/story/Hud.tsx` (jerarquía, indicadores de proceso y de Malvinas), `src/story/HistoricalEvidence.tsx` (transformación compacta), `src/story/Drawer.tsx` (fichas en «Mapa y límites»), `src/map/CensusLayer.tsx` (trazo tenue), `src/styles/story.css`.
- **Datos de revisión:** `public/data/narrative/areas-originarias.json` (régimen de `s01`: `defaultOn: true` y su nota; solo en la vista de revisión).
- **Pruebas y scripts:** `tests/{campeones,fase6j,fase6m,publicacion}.test.tsx`, `scripts/e2e-campeones.mjs`, `scripts/e2e-publicacion.mjs`, `scripts/inspect-public.mjs` (necesidades añadidas, más estricto) y `package.json` (script `e2e:fase6qd`).
- No se tocaron `scripts/lib/publication.mjs`, validadores, `content/`, inventario, hashes, lockfile, `research/` ni `data/`.

## 15. Commit local

Implementación y evidencia: **`13658ae6c5088e4430000733661a70256f38b506`** — `feat: refinar la experiencia visual y cartográfica en fase 6Q-D`. Este informe se añade en un segundo commit documental (se obtiene con `git log -1 --format='%H %s' -- frontend/FRONTEND-FASE6Q-D.md`) para poder citar literalmente el hash de la implementación. Ambos viven solo en `fase-6q`; sin push, merge ni despliegue.

## 16. Limitaciones y decisiones humanas pendientes

1. **Contexto sudamericano:** si el autor quiere la «opción preferida», hace falta decidir y aprobar una base continental (fuente, licencia, inventario 6P) y una revisión histórica; hasta entonces el esquema se contiene con la máscara de composición. Conviene confirmar que esa máscara no transmite una lectura territorial indeseada, o prescindir de contención.
2. **Esquema provisional:** sus centros y tamaños siguen siendo decisiones de diseño sin evidencia; la revisión histórica, arqueológica y de las comunidades pertinentes sigue **pendiente**. No existe ficha por pueblo ni por región: solo Aguadita y Aónikenk están respaldadas.
3. **Interruptores sin borde:** «Campeones» y «límites actuales» quedaron como píldoras pequeñas sin borde, para conservar la discreción; si el autor las prefiere con borde o sin fondo, es un ajuste de CSS.
4. **«Explorar sin narración»** se conservó fuera del orden pedido; el autor puede decidir moverlo o fusionarlo con «Vista general».
5. **Jerarquía:** el acontecimiento «principal» es el primero que ofrece el paquete de la escena; no hay un campo editorial que lo declare. Si se quiere elegirlo a mano, hace falta un dato nuevo y una decisión editorial.
6. **Navegadores y dispositivos:** se probó solo Chrome headless (Node 22.23.3). No se verificaron Safari, Firefox ni dispositivos físicos; el respaldo de la imagen del esquema sin `ctx.filter` (Safari) está implementado pero no probado.
7. **Pruebas de fases previas:** `e2e-fase6m.mjs` y `e2e-fase5a.mjs` son antecedentes que ya no representan el contrato (orden de 30 escenas, límites encendidos en el capítulo 6, interruptor del prototipo); 6Q-B ya advertía de ello. No se modificaron y no forman parte de la verificación vigente.
8. **Sin cambio editorial:** no hay aprobaciones nuevas, ninguna escena bloqueada se rehabilitó, las geometrías no verificadas siguen fuera de lo público y los reconocimientos de fuentes y derechos no se tocaron. Las decisiones históricas, de derechos y de publicación siguen siendo del autor.

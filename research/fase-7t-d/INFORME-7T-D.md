# INFORME 7T-D — Refinamiento cartográfico y experiencia histórica

**Rama:** `integracion-7-i2` · **HEAD de partida:** `db45cca` (árbol limpio).
**Alcance:** presentación e interacción. No se tocaron geometrías (históricas, IGN ni censales), archivos de datos, `content/aprobaciones.json`, validadores de publicación, bibliografía, fechas ni textos factuales. El servidor del usuario en `127.0.0.1:5199` se reutilizó sin reiniciarlo; las pruebas que necesitaron una compilación usaron el puerto 4198 y solo se detuvo ese proceso.

## 1. Resumen de cambios

| # | Pedido | Resultado |
|---|---|---|
| 2 | Retirar subdivisiones menores | La malla de unidades censales **ya no se dibuja** en ningún corte. Se conserva el contorno del país, el territorio histórico (motor) y, opcional, los límites actuales. |
| 3 | Controles de «Antes» | Entran apagados, se reinician al entrar y al salir por cualquier vía, y no pasan a otras épocas. |
| 4 | Panel de lugares solo en «Antes» | Chip y panel existen únicamente en el capítulo 1. En los demás capítulos no ocupan lugar. |
| 5 | Regiones indígenas | Inspeccionadas: son un prototipo sin respaldo; **no se les asignó ningún pueblo**. Se agregó una remisión a las fichas con fuente. |
| 6 | Mensajes de revisión | Se retiró la repetición por escena del estado por defecto; se conserva todo lo demás. |
| 7 | «Explorar divisiones censales» | Botón retirado; los cortes siguen por la cronología y la portada. |
| 8 | Iconografía | Piloto con tres símbolos (bandera, monumento, espadas); espadas listas pero sin uso por falta de datos tipados. |

## 2. Subdivisiones ocultadas (bloque 2)

**Inspección.** Lo que dibuja el mapa y su clasificación:

| Línea | Clase | Decisión |
|---|---|---|
| Contorno del país actual (`sx-ref`) y censal (`census-frame`) | Referencia | **Se conserva** |
| Cartografía territorial IGN del motor (intendencias 1782, referencia 1820–25, Estado de Buenos Aires y Confederación 1852) | Grandes divisiones políticas históricas | **Se conserva** (verificado: 1782, 1820–25 y 1852 son unidades mayores; ninguna departamental) |
| Límites provinciales actuales (opcionales, apagados por defecto) | Referencia actual | **Se conserva**, con su rótulo «Divisiones actuales / no son las de la época» |
| Unidades censales (291 en 1869 … 527 en 2010: departamentos, partidos y similares) | Subdivisión estadística menor | **No se dibuja** |

**Qué cambió exactamente.**
- Las unidades censales dejaron de tener relleno y trazo (`fill: transparent`, `stroke: none`). No se borra ningún dato ni se modifica la geometría original.
- Las áreas siguen en el DOM como **puntos de consulta**: una unidad se ve únicamente mientras se la señala con el puntero (relleno azul y filo dorado) o si se la selecciona; la selección conserva el resaltado de una sola unidad. Es la única línea censal que aparece, a pedido.
- Se retiraron de la estación censal la casilla «Mostrar divisiones estadísticas», el selector «Colorear por» y la leyenda de colores, porque solo gobernaban esa malla. El texto de la estación explica que las unidades se consultan en «Unidades y fuentes» y el mapa no las dibuja. El enlace «Encuadrar todo el corte, incluidas las islas» se conserva.
- Los límites provinciales actuales siguen apagados por defecto; no se interpretan como históricos.

**Líneas de origen dudoso:** ninguna. Las unidades censales y los límites actuales tienen origen declarado; las capas históricas son jurisdicciones de nivel provincial o mayor.

## 3. Controles de «Antes» (bloque 3)

«Antes» = capítulo 1 (escena `s01`). El estado ahora se deriva de la escena actual:
- Entra con **«Mostrar los lugares en el mapa»** y **«Explorar todos»** apagados (antes la capa entraba encendida).
- Dentro de «Antes» cada uno se activa y desactiva por su cuenta. «Explorar todos» ya no queda bloqueado cuando la capa está apagada: al encenderlo enciende también la capa que lo muestra. Apagar la capa apaga la exploración.
- Al salir por cualquier vía (Siguiente, cronología, enlace directo, historial, corte censal) ambas opciones se apagan, y desaparecen el panel, los marcadores y la ficha/foco de lugar abiertos. Al volver (incluso con «Atrás») comienzan apagadas.
- Verificado en navegador a 1440, 390 y 320 px (ver §10).

## 4. Panel «Lugares indígenas documentados» (bloque 4)

- Chip y panel solo en «Antes», en escritorio y móvil. Antes, en móvil, el chip solo aparecía si la escena tenía lugares activos; ahora siempre está en «Antes».
- En los demás capítulos no se renderiza nada de ese panel: no queda un hueco. La franja de pueblos originarios solo aparece si trae otra cosa (esquema provisional o evidencia documentada).
- **Consecuencia que conviene decidir:** los marcadores de lugares con período verificado (por ejemplo, las misiones jesuíticas del siglo XVII–XVIII y Pucará de Tilcara) ya no aparecen en las escenas posteriores. Antes se dibujaban en las escenas que coincidían con su período. Se respetó la instrucción de retirar «los marcadores y elementos exclusivos de esas opciones». Los datos y registros del catálogo no se tocaron; si se prefiere conservar las misiones en el capítulo colonial, hace falta una decisión separada.
- Lo que se **conserva** en otros capítulos: acontecimientos indígenas documentados, fichas de evidencia (p. ej. Aónikenk en San Julián) y la ficha de Aguadita.

## 5. Regiones indígenas: evidencia disponible (bloque 5)

**Qué son las manchas coloreadas.** Provienen de `areas-originarias.json`: estado `ilustracion_aproximada_en_revision`, `publicable: false`, `kind: illustrative_diffuse_areas`. El propio archivo declara que son «manchas difusas dibujadas como ilustración sin localización documental», que **no** provienen de una fuente cartográfica, que centros y tamaños son una decisión de diseño sin evidencia y que no representan la presencia de ningún pueblo en ninguna fecha. Solo existen en la vista local de revisión y únicamente en `s01`. No están vinculadas a pueblos concretos ni tienen fuentes.

**Decisión:** no se les atribuye pueblo ni región. Se evaluó rotularlas con el nombre geográfico de su zona («Chaco», «Noroeste andino»…) y se descartó: el nombre de la región viene del mismo diseño sin respaldo y sugeriría una ubicación que no hay (el E2E de 6Q-D también protege que la explicación sea «sin pueblo ni región»). Tampoco se muestran los pueblos «orientativos» que el archivo trae en el campo `detail`.

**Qué se mejoró.**
- La explicación general (clic, toque o botón «Esquema provisional») ahora remite a las fichas con fuente: «consultá la Evidencia documentada y los Lugares indígenas documentados: ninguna mancha se asocia a un pueblo».
- Sin cambios en el tratamiento difuso (sin bordes), que no simula certeza. Siguen fuera de la compilación pública.
- Accesibilidad: el clic/toque abre una ficha fijable (se cierra con «Cerrar» o Escape); el botón del dock permite leer la misma explicación por teclado. Las manchas son decorativas (`aria-hidden`).

**Información que sí existe y qué campos pudo completarse.**

| Registro | Campos disponibles |
|---|---|
| Ficha de evidencia «Aónikenk» (San Julián, 1520) | pueblo, evidencia, región («Bahía de San Julián»), período, precisión, reserva metodológica y fuente |
| Ficha «Aguadita» (valle Calchaquí, Salta) | título, región, período, descripción, límites, precisión sin ubicación, fuente |
| 13 lugares del catálogo (sitios arqueológicos, misiones, asentamiento histórico, registros INAI) | denominación, categoría, período con escala, ubicación y precisión, reserva, limitaciones, fuentes y estado editorial |

Las fichas muestran solo esos campos. **No existen** en los paquetes campos estructurados de lengua o familia lingüística, tipo de asentamiento o movilidad, ni economía y subsistencia por pueblo; no se inventaron. (Tampoco se introdujo ninguna dicotomía nómada/sedentario.)

**Pendiente de investigación (NotebookLM + revisión humana).**
1. Por cada pueblo que se quiera nombrar: autodenominación, familia lingüística y fuente lingüística.
2. Formas de asentamiento y movilidad, con fuente arqueológica o etnohistórica y período.
3. Economía y subsistencia documentadas (agricultura, caza, recolección, pastoreo) por región y época.
4. Una base cartográfica con observaciones (lugar, intervalo, fuente, incertidumbre) y revisión especializada y de las comunidades pertinentes antes de cualquier área.
5. Fecha y alcance de cada ficha existente («período propio por verificar» de varios sitios Qhapaq Ñan).

## 6. Mensajes de revisión (bloque 6)

| Mensaje | Clase | Decisión |
|---|---|---|
| «Vista local de revisión · contenido provisional» (barra superior) | C (declaración de estado, protegida por `e2e-publicacion`) | **Se conserva**, una sola vez |
| «Propuesta en revisión · no aprobada» repetido en el HUD de cada escena | A (redundante con la barra) | **Retirado**; el dato `scene.badge` se conserva |
| «Borrador pendiente · no aprobada» y «Excluida de la propuesta · no aprobada» (HUD) | B/C (estado específico de la escena) | **Se conservan** |
| Portada: «nada está aprobado para publicar» | C | Se conserva |
| «Cartografía territorial · NO APROBADA · revisión local», con fecha, vigencia no acreditada y limitaciones (geometrías IGN de investigación) | C | **Se conserva sin cambios** |
| Esquema provisional / evidencia con reserva / avisos de reconstrucción censal | B/C | Se conservan |

No se cambió ningún estado de aprobación.

## 7. Botón «Explorar divisiones censales» (bloque 7)

**Qué activaba:** solo navegaba al primer corte censal (`#p=corte-1869`). No traía datos propios. Con la malla retirada, su nombre prometía algo que ya no se dibuja.
**Decisión:** retirado de la barra superior. Los censos siguen accesibles por (a) los hitos «◷ Censos» de la cronología, y (b) el enlace de la portada, renombrado «Ver los cortes censales». Los datos, hitos, advertencias, fuentes y tabla de unidades de cada corte no cambiaron.

## 8. Iconografía de acontecimientos (bloque 8)

**Clasificación real.** Los marcadores del mapa son referencias de lugar (`referencia_contextual`, `emplazamiento_comprobado`, `region_aproximada`). El tipo del acontecimiento (`history.kind`) existe solo en parte: fundación y traslado, pacto, transición política, separación institucional, organización constitucional, jurisdicción, reforma administrativa… **Ningún acontecimiento está tipado como batalla o combate** (hechos como Pavón, Maipú, San Lorenzo, las invasiones británicas o Darwin–Pradera del Ganso no tienen tipo militar registrado).

**Piloto (hasta tres símbolos, solo para los acontecimientos de la escena en curso):**

| Símbolo | Regla | Aparece hoy |
|---|---|---|
| Bandera | `history.kind` ∈ pacto, transición política, separación institucional, organización constitucional, reincorporación pactada, jurisdicción, reforma administrativa, plan legal, declaración jurídica | Sí (p. ej. Pacto Federal en Santa Fe) |
| Monumento | ubicación de clase `emplazamiento_comprobado` | Sí (Casa Histórica de Tucumán, Santa Fe la Vieja) |
| Espadas cruzadas | `history.kind` ∈ batalla, combate, enfrentamiento armado | **No**: no hay datos tipados; no se asignó nada por el título |

Marcador de 19 px con halo oscuro, trazo crema y sin animación propia; sin etiquetas permanentes; los de escenas anteriores conservan el punto simple. Cada símbolo trae un `<title>` descriptivo (aviso al pasar el cursor); el grupo de marcadores sigue oculto a lectores de pantalla, porque el contenido de cada acontecimiento ya está en el HUD y en el cajón (no se introduce información nueva). Los lugares indígenas conservan su triángulo y cuadrado. Malvinas y sus casos especiales no se tocaron.
**Resultado en móvil:** legible a 390 px (captura `icono-monumento-390.jpg`); no se necesitó alternativa. **Pendiente:** clasificar por revisión humana qué acontecimientos son batallas para que las espadas aparezcan.

## 9. Archivos modificados

| Archivo | Cambio |
|---|---|
| `src/story/Story.tsx` | `inAntes`; estados efectivos derivados; sin casilla/indicador/botón censal; ficha de unidades |
| `src/story/IndigenousSites.tsx` | «Explorar todos» ya no depende de la capa |
| `src/map/CensusLayer.tsx` | unidades sin relleno ni trazo; visibles solo al señalarlas |
| `src/story/CensusView.tsx` | HUD y cajón censal sin los controles de la malla |
| `src/story/Cover.tsx` | enlace «Ver los cortes censales» |
| `src/story/Hud.tsx` | etiqueta de revisión solo para estados B/C |
| `src/story/IndigenousInfo.tsx`, `src/story/StoryMap.tsx` | puntero a fichas con fuente; símbolos de acontecimientos |
| `src/story/EventIcons.tsx` (nuevo), `src/story/layers.ts`, `src/styles/story.css` | iconografía piloto |

## 10. Pruebas

**Navegador real** (servidor 5199 del usuario; 1440×900, 390×844, 320×640): 37/37 verificaciones: panel presente en «Antes» y ausente fuera; entrada con ambas opciones apagadas; cada opción se enciende y apaga sola; salir por Siguiente o cronología oculta panel y marcadores; «Atrás» regresa a «Antes» con todo apagado; la evidencia indígena de San Julián se conserva; sin scroll horizontal; sin errores de consola.
**Motor territorial** (`e2e:fase7tb3` contra el 5199): 12/12; el censo conserva las fronteras históricas.

**Automáticas**
- `npx tsc --noEmit`: sin errores.
- Suite completa: **33 archivos, 739 pruebas, todas verdes** (19 nuevas en `fase7td.test.tsx`).
- E2E sobre compilación servida en el puerto 4198: `cronologia` 41/41, `fase6qd` 141/141, `fase7b1` 59/59, `fase7a` 46/46, `fase7b2` 66/66.
- Aislamiento: `check-territorial-isolation.mjs` → `leaks: []`; la compilación pública no incorpora material IGN (la prueba `fase7pb`, que hace una compilación pública real en copia temporal, pasa).
- No se ejecutaron: `e2e:integracion` (necesita un servidor del commit `90e1764` y escribe en `docs/`) y `e2e:fase6m` (4 fallos heredados conocidos desde 7D-M1; además usa el botón retirado).

**Aserciones y scripts que se modificaron, y por qué (cada una refleja una decisión del usuario, no esconde una regresión):**

| Archivo | Cambio |
|---|---|
| `tests/app.test.tsx` | Dos pruebas de la casilla «Mostrar divisiones estadísticas» y del selector «Colorear por» → ahora verifican que no existen y que la malla no se dibuja. |
| `tests/fase6h.test.tsx` | `census-switch` ya no existe (se verifica `cover-censos`); la etiqueta de revisión por defecto no se repite en el HUD (se verifica la declaración global); el chequeo de «solo trazados de referencia» admite los símbolos del piloto de iconos. |
| `tests/fase7b2.test.tsx` | «Antes» entra con la capa apagada; «Explorar todos» ya no se bloquea; fuera de «Antes» no hay panel. |
| `scripts/e2e-fase7b2.mjs` | Enciende la capa donde las secciones prueban marcadores; el recorrido de 64 estaciones ahora exige que no haya marcadores fuera de «Antes». |
| `scripts/e2e-fase6qd.mjs` | El control de solapamientos mide también el símbolo (`.sx-evicon__bg`) además del punto. |
| `tests/fase7pb.test.ts`, `scripts/testing/publication-fixture.mjs` | **Reparación de un fallo heredado de 7T-B1:** las copias temporales para compilar en modo público no incluían `territorialPreviewPlugin.ts` y fallaban con «Could not resolve ./territorialPreviewPlugin». No debilita ninguna validación. |

## 11. Riesgos y pendientes

1. **Misiones y otros lugares indígenas en capítulos posteriores** ya no se dibujan (ver §4). Decisión del autor si quiere conservarlos de otra forma.
2. **Consulta de unidades censales:** al no verse la malla, el descubrimiento depende del puntero (hover) y de «Unidades y fuentes»; en móvil el toque selecciona y resalta la unidad. Falta una ayuda visual que lo indique si se la considera necesaria.
3. **Espadas sin datos:** requieren clasificación humana de acontecimientos.
4. **Fichas indígenas** limitadas a lo documentado (ver §5); falta la investigación listada.
5. **Panel a 320 px:** el desplegable de lugares llega hasta la leyenda inferior (comportamiento previo); se desplaza internamente.
6. El censo conserva la referencia histórica «Cartografía de 1852» por el motor territorial, con su reserva; no se toca.
7. `e2e:fase6m` y `e2e:integracion` quedan por actualizar en una fase propia.

## 12. Capturas

`research/fase-7t-d/capturas/` (JPEG pequeños; los PNG de trabajo están fuera del repositorio):
`censo-1914-escritorio-antes-despues`, `censo-1914-movil-antes-despues`, `antes-lugares-1440`, `antes-lugares-390`, `antes-panel-320`, `san-julian-sin-panel-1440`, `mancha-ficha-1440`, `icono-bandera-1440`, `icono-monumento-390`.

## 13. Revisión humana

En `http://127.0.0.1:5199`:
1. `#h=s01`: abrir «Lugares indígenas documentados» → ambos interruptores apagados; encender «Explorar todos»; pasar a «Siguiente» y volver con «Atrás».
2. `#h=qc-san-julian`: no hay panel de lugares; sí la evidencia «Aónikenk».
3. `#h=s01`: tocar una mancha → explicación general y remisión a las fichas.
4. `#p=corte-1914`: sin malla; pasar el cursor sobre el mapa para ver una unidad; «Unidades y fuentes» para los datos; «Mostrar límites actuales» sigue apagado.
5. `#h=s11` (bandera en Santa Fe) y `#h=s08` (monumento en la Casa Histórica).
6. En 390×844 y 320×640, repetir 1 y 5.

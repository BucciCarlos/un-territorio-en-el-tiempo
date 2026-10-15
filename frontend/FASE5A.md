# Fase 5A — Transformación visual a atlas histórico inmersivo

Estado: **técnicamente completada; dirección artística PENDIENTE de aprobación del participante.**
Nada se publicó, no hubo commits ni push. `data/` y `research/` no se modificaron. No se integró el paquete editorial de 4C ni acontecimientos. Nada se marca «validado»: la revisión histórica humana y la auditoría 4B siguen pendientes.

## 1. Decisiones de dirección artística

- **Concepto:** un atlas nocturno. El mapa es el lienzo de toda la pantalla (azul noche → petróleo, retícula en oro envejecido) y las unidades censales se dibujan como pergamino con trazo de tinta, como una lámina iluminada.
- **Color con intención (no decorativo):** pergamino = unidades censales del paquete · oro = selección, corte activo y foco · verde cartográfico apagado = unidades insulares/antárticas y períodos solo narrativos · óxido = incertidumbre (polígono aproximado según el autor, contorno punteado) y advertencias. El panel de detalle es pergamino claro con tinta oscura: «anotaciones claras» sobre la superficie oscura.
- **Tipografía:** Cormorant Garamond (display, autoalojada, 2 estilos, 47 kB) + sistema sans para lectura + monoespaciada para coordenadas y rótulos.
- **Detalles cartográficos:** retícula con coordenadas, nomenclatura de mares (Océano Pacífico / Atlántico Sur: nomenclatura geográfica, no dato histórico), lectura de coordenadas del cursor, numeral gigante del período como marca de agua detrás del mapa. No hay brújulas, sellos ni elementos que imiten evidencia histórica.
- **Evitado:** tarjetas idénticas, tablas, fondos recargados, animaciones permanentes (solo fundidos breves al cambiar de corte o de paso).
- **Sin cambios en datos ni geometrías:** el mapa sigue usando las geometrías sincronizadas del paquete. No se interpola, no se deforma, no se inventa nada.

## 2. Estructura de página única

1. **Portada / escenario fijo** (`position: sticky`): mapa a pantalla completa, título, período elegido, invitación («Empezar el recorrido»), advertencia visible («Leer las advertencias de este corte» + rótulo corto obligatorio) y la **regla temporal** al pie. Abre en el corte 1869, con cartografía real.
2. **Recorrido por desplazamiento** (sin scroll-jacking: el desplazamiento es el nativo y solo se escucha, con un listener pasivo). El mapa permanece como referencia; cada paso activo fija el período del mapa:
   - *Cómo leer este mapa* (las cuatro negaciones esenciales, con el texto del catálogo de advertencias del paquete).
   - *I · Diez cortes censales* (un paso por corte: cifra de unidades, diferencia con el corte anterior con aviso de que no mide territorio, y las advertencias **específicas** de ese corte).
   - *II · Lo que todavía no tiene mapa* (los 4 períodos generales y «Hoy»: por qué no hay cartografía, con el mapa vacío y declarado).
   - *III · Cómo revisar este atlas* (estado de revisión, fuente y licencia) y créditos.
3. **Exploración libre**, siempre disponible: regla temporal (clic, teclado, ‹ ›), mapa (arrastrar, Ctrl + rueda, botones +/−/⌂/⤢), búsqueda de unidades (pestaña Unidades), fuentes, advertencias y cambio de escala.
4. **Detalle contextual**: cajón a la derecha en escritorio (cerrado por defecto, el mapa se desliza para no quedar tapado) y hoja inferior en móvil/tableta táctil, que se apoya *debajo* del mapa sin cubrirlo.

Preparada para 4C: `src/narrative/editorial.ts` define el contrato (`EditorialBeat`) y la ranura `APPROVED_EDITORIAL_BEATS`, **vacía**; `buildNarrative` inserta piezas en el paso de su período (probado con una pieza de prueba). Los pasos sin mapa muestran «Relato histórico: pendiente de redacción y aprobación».

## 3. Cambios visuales y de interacción

- **Regla temporal** nueva: los cortes censales (fechas exactas) van a escala de año con rombos dorados; los períodos generales (fechas aproximadas) son anillos equiespaciados con línea punteada y una ruptura marcada entre grupos; «Hoy» aparte. Distingue sin ambigüedad «con mapa» de «solo narrativo» y no sugiere una cronología cartográfica continua.
- **Transiciones:** fundido entre dos cortes documentados (el anterior se desvanece mientras entra el nuevo). No hay interpolación de fronteras ni deformación. Con `prefers-reduced-motion` no hay fundido, ni transiciones, ni desplazamiento suave.
- **Rueda del ratón:** ahora desplaza la página; el zoom por rueda requiere **Ctrl/⌘** (o el pellizco del trackpad). Es un cambio respecto de 4A, necesario para que el mapa no secuestre el desplazamiento del recorrido.
- **Regla ↔ recorrido:** dentro del recorrido, elegir un año en la regla lleva la página hasta su paso (el seguimiento se suspende durante el salto para no cargar cortes intermedios).
- **Selección:** relleno dorado con halo; ficha de la unidad sobre el mapa en pergamino; con el cajón abierto la ficha se muestra en el cajón.
- **Incertidumbre visible en el mapa:** unidades con `poligono_aproximado_segun_autor` se dibujan con contorno punteado óxido y relleno más tenue (dato real del paquete).
- **Móvil:** composición propia (mapa fijo arriba + recorrido debajo + hoja inferior). En ancho < 420 px se ocultan los botones ‹ › (se usa la regla con el dedo) para dar lugar al rótulo obligatorio en la regla; el chip del rótulo queda disponible para lectores de pantalla. Atajo «Saltar a la línea de tiempo» para teclado.
- Se conservaron todas las funciones de 4A (unidades, capas, fuentes, advertencias, carga diferida, respuestas tardías, errores y reintento, teclado, lista accesible).

## 4. Capturas (`docs/capturas-fase5a/`)

| Requerida | Archivo |
|---|---|
| 1. Primera pantalla escritorio | `01-escritorio-primera-pantalla.png` |
| 2. Unidad seleccionada | `02-escritorio-unidad-seleccionada.png` |
| 3. Línea temporal y cambio de período | `03-escritorio-linea-temporal-1947.png` |
| 4. Recorrido, sección intermedia | `04-escritorio-recorrido-1914.png` |
| 5. Primera pantalla móvil | `06-movil-primera-pantalla.png` |
| 6. Panel contextual móvil | `07-movil-panel-contextual.png` |

Extras: `05-escritorio-periodo-sin-mapa`, `09-escritorio-creditos`, `10-movil-recorrido-1947`, `11-movil-texto-ampliado`, `12-movil-320`, `13-tableta-768-puntero-fino`, `14-tableta-768-tactil`, `15-escritorio-1024`. Las capturas son del navegador real (Chrome headless), generadas por `npm run e2e:fase5a`.

## 5. Verificación

- `npm run verify`: TypeScript estricto sin errores · **189 tests** en 7 archivos (los 177 anteriores + 12 nuevos: composición, seguimiento de pasos, geometría de la regla, construcción del recorrido, ranura editorial, página única) sin advertencias · build · `inspect:dist` superado (25 archivos; se permitió `.woff2`; sigue sin IPUMS, INDEC 2022, ANIDA ni originales; nada «validado»).
- `npm run e2e` (regresión 4A en Chrome real): **35/35** (`docs/medicion-fase5a-regresion.json`). Hallazgo corregido: los rótulos de retícula/mares interceptaban clics sobre unidades (ahora `pointer-events: none`).
- `npm run e2e:fase5a`: **48/48** (`docs/medicion-fase5a.json`): portada, recorrido (la rueda desplaza la página y no el zoom; Ctrl + rueda hace zoom; los diez pasos activan su corte con el escenario fijo), regla ↔ recorrido, período sin mapa, créditos, selección y cajón, carga de los diez cortes desde la regla (una petición por corte), **movimiento reducido**, **responsive 320/390/768/1024/1440** (sin desborde, objetivos táctiles ≥ 44 px, país dentro del ancho), **texto ampliado** (base 24 y 32 px), y **axe-core sin violaciones** en 6 estados (escritorio: portada, paso de corte, paso sin mapa, cajón con ficha; móvil: portada y hoja con ficha).

### Rendimiento (Chrome headless sin GPU, orientativo) frente a 4A

| | 4A | 5A |
|---|---|---|
| JS | 273 kB (≈90 gz) | 300 kB (≈99 gz); + 47 kB de fuentes |
| Carga inicial escritorio (hasta 1869 dibujado) | ≈213 ms | ≈277 ms |
| Cambio de corte (escritorio) | 93–126 ms | 97–158 ms |
| Memoria tras diez cortes y GC | 28,6 MB | 29,1 MB |
| Zoom/arrastre escritorio | 60 fps, hilo 10 % | 60 fps, hilo 9 % |
| Carga móvil (CPU ×4, 1,6 Mbps) | ≈2,6 s | ≈2,9 s |
| Corte en móvil | 1,4–1,8 s | 1,4–1,9 s |
| Fluidez móvil | 60 fps, hilo 16 % | 59 fps, hilo 26 % (1 fotograma de 50 ms) |
| Nodos DOM (inicial) | 1042 | 1804 |

Sin regresiones graves. Lo más notorio: +26 kB de JS, +64 ms de carga inicial en escritorio (fuentes y más DOM) y más trabajo del hilo principal en móvil (el recorrido y la regla). No se agregaron librerías de efectos (solo `@fontsource/cormorant-garamond` como fuente autoalojada; `axe-core` es de desarrollo).

## 6. Autocrítica (pregunta por pregunta)

- **¿Impacta la primera pantalla?** Sí en escritorio: título grande, mapa a sangre con retícula y coordenadas, regla temporal dorada visible. En móvil impacta menos (título pequeño, país de ≈290 px de alto en 390×844 y de ≈170 px en 320×640).
- **¿El mapa domina?** El lienzo es el 100 % de la primera pantalla y el país ocupa ≈70 % del alto en 1440×900. Pero el país es alto y angosto: ocupa ≈15 % del área de pantalla. **El criterio «65–75 % del espacio» se cumple con esta lectura (lienzo y alto), no como área poblada de polígonos.**
- **¿Atlas o dashboard?** Se siente como atlas/lámina editorial en escritorio. El cajón de detalle y las fichas conservan densidad informativa de panel por rigor científico (se mantuvo todo); es la parte más «de herramienta».
- **¿La línea temporal invita a experimentar?** Sí por su expresividad (escala real, rombos, brillo del corte activo), pero no hay arrastre continuo («scrub») ni vista previa al pasar el cursor; es clic/teclado/‹ ›.
- **¿El recorrido genera continuidad?** Sí en escritorio (mismo escenario, fundidos, regla sincronizada). Limitación: con solo evidencia cartográfica, el relato es sobrio; el contenido editorial real (4C) es lo que le dará narrativa histórica.
- **¿Claridad y rigor?** Se mantienen advertencias visibles (rótulo corto + botón de advertencias + pasos con advertencias específicas), atribución en la franja inferior y el estado «en revisión» en toda la página.
- **¿Móvil?** Funcional y sin desborde, pero el mapa es chico en teléfonos bajos y el rótulo obligatorio vive en la regla (no sobre el mapa).

## 7. Limitaciones y decisiones abiertas

1. **Aprobación creativa pendiente** (paleta, tipografía, marca de agua, nomenclatura de mares, composición móvil).
2. El texto del recorrido es **redacción propia descriptiva del atlas** más textos del paquete tal cual (incluidos «Sector Antartico» sin acento y la mención a la «Fase 3B» que vienen del paquete). No afirma hechos históricos.
3. **El recorrido cambia el período del mapa al desplazarse**, lo que pisa una elección hecha antes en la regla (decisión de diseño a confirmar). El zoom persiste entre cortes (decisión heredada de 4A, a confirmar).
4. Orden del recorrido: primero la evidencia (cortes 1869–2010) y luego «lo que no tiene mapa» (períodos anteriores y «Hoy»), distinto del orden cronológico de la regla; es deliberado (por evidencia) pero debe validarse.
5. **Escritorio = puntero fino**: tabletas y pantallas táctiles usan la composición apilada. La detección se probó forzando el tipo de puntero en Chrome headless; falta probar en equipos reales (incluida una laptop táctil), Firefox y Safari. No se probó con lector de pantalla real (axe automático no sustituye esa prueba; sobre fondos con degradado axe no puede calcular algunos contrastes: se verificaron los pares de color de los tokens, no cada píxel).
6. Rendimiento medido solo en Chrome headless sin GPU. El filtro de brillo de la unidad seleccionada y los fundidos no se midieron en una GPU real.
7. La rueda requiere Ctrl para el zoom (indicado en pantalla); quienes esperen zoom con rueda lo notarán.
8. Sin lectura por pasos para tecnologías de asistencia más allá de `aria-current="step"` y encabezados h2/h3; el recorrido no tiene navegación por teclado propia (se recorre con la página y los botones de acción).
9. Siguen vigentes los pendientes de 4A: licencia de derivados a confirmar, 13 avisos de `npm audit` en herramientas de desarrollo (ninguno en producción), referencia IGN para «Hoy» sin archivo, correspondencias `data/derived/` no integradas.

## 8. Pendientes de revisión humana

- Aprobación de la dirección artística y de los textos del recorrido.
- Revisión histórica humana y auditoría 4B de la cartografía (nada está validado).
- Integración posterior del paquete editorial 4C (cuando se apruebe) en la ranura prevista.
- Prueba con dispositivos reales, otros navegadores y lector de pantalla.

## 9. Cómo reproducir

```
npm run build && npm run serve:dist &      # :4173
npm run e2e                                # regresión 4A
SHOTS_DIR=docs/capturas-fase5a REPORT_JSON=docs/medicion-fase5a.json npm run e2e:fase5a
```

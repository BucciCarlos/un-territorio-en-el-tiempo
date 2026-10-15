# Fase 6A — Experiencia histórica inmersiva

Estado: **funcional y verificada técnicamente; todo el contenido histórico sigue PROVISIONAL y EN REVISIÓN; la dirección artística y los textos de portada necesitan la revisión del autor.** No se declara listo para el concurso.

Escribí solo en `frontend/` (y este informe). No toqué `research/`, `data/` ni los paquetes de las otras instancias (hoy escriben 6B–6G en `research/`). No importé capas de 5G ni acontecimientos de 5H; no sincronicé `data/`; no desplegué, publiqué, envié correos ni cambié estados de fuentes o aprobaciones.

## 1. Resumen ejecutivo

La aplicación abre en una **portada** y recorre **18 escenas** (7 grandes períodos de 5D, 10 hitos documentados y el hilo de Malvinas) sobre un **mapa a pantalla completa con cámara virtual**. En cada escena se lee de inmediato la fecha, el acontecimiento y una síntesis breve; el contexto ampliado, las fuentes, los límites y la atribución viven en un **cajón** que se abre a pedido. Se avanza a mano (botones, línea de tiempo, teclado); no hay reproducción automática. Las divisiones censales 1869–2010 son una experiencia secundaria y diferenciada.

Lo que **no** hay, a propósito: ninguna frontera histórica, ruta, marcador de sitio ni capa histórica. Lo único dibujado es el **contorno actual de referencia** (silueta) y la retícula. Con el contenido seguro que existe hoy, la fuerza visual viene de la tipografía, la jerarquía de fechas, el color por etapa, el ritmo de movimiento y la cámara.

## 2. Cambios realizados

### Experiencia (nuevo `src/story/`)

| Archivo | Rol |
|---|---|
| `Story.tsx` | Escena: estado (portada = −1, escenas 0–17), navegación, hash `#h=<escena>`, teclado, foco, medidas de la interfaz que alimentan a la cámara |
| `StoryMap.tsx` | Mapa SVG + cámara: vuelo, arrastre/rueda/pinza (d3-zoom), controles, anillo de enfoque, rótulos |
| `camera.ts` | Matemática pura de la cámara: encuadre sobre la «zona libre», zoom suave de van Wijk–Nuij, duración acotada |
| `frames.ts` | Encuadres por parada (presentación, no dato) y su resolución contra la capa de referencia |
| `scenes.ts` | 18 escenas a partir del paquete editorial 5D: qué se lee primero, lugar documentado o motivo de su ausencia |
| `outline.ts` | Contorno exterior de la capa de referencia (descarta las divisiones interiores; ver §4) |
| `Hud.tsx` · `Rail.tsx` · `Drawer.tsx` · `Cover.tsx` | Texto de la escena · línea de tiempo integrada · cajón de contexto · portada |
| `styles/story.css` | Todo el diseño visual de la experiencia |

`App.tsx` pasó a ser un selector: **historia** (`Story`) o **divisiones censales** (`CensusAtlas`, el atlas 5A sin cambios de comportamiento). Se reutilizó sin cambios de lógica el contenido de ficha de 5D (`HistoryPanel`: ficha, fechas con estado, fuentes con localizador, incertidumbre, «qué no permite concluir», revisión pendiente) dentro del cajón. Se eliminó código de 5D que dejó de usarse (`HistoryTimeline`, `history/narrative.ts`, rótulos de silueta en `MapCanvas`, CSS asociado y `e2e-fase5d.mjs`, cuyo objetivo —la interfaz anterior— ya no existe).

### Decisiones de diseño implementadas

- **Historia primero.** La portada es el título, una invitación de dos frases y un botón; el mapa ya está detrás. No hay dashboard: ningún panel permanente, sin contadores ni filtros.
- **Mapa protagonista.** El mapa ocupa el 100 % de la ventana; el texto es una columna sobre un velo (no una caja) y ocupa ~17 % en la portada y ~31 % del ancho en escena (1920×1080: país = 75 % del alto). El cajón no tapa la escena: la cámara se recompone hacia la zona que queda libre.
- **Jerarquía de fechas.** Año en Cormorant Garamond a hasta ~12 rem (rango en cursiva para los períodos, p. ej. «1810–1825»), fecha completa del acto en cursiva color de etapa, título, síntesis. Al pasar de un hito a otro el año «corre» (solo presentación; se apaga con movimiento reducido).
- **Color con significado de ritmo, no de cartografía.** Cada gran período tiene una atmósfera (`--tone`: salvia, ocre, acero, oro, peltre, malva, pergamino) que tiñe el resplandor, la fecha, el contorno y el avance en la línea de tiempo. Ningún color dibuja una frontera.
- **Línea de tiempo integrada.** 7 segmentos (etapas) + hilo, con los hitos como rombos dentro de su etapa; la barra de cada segmento se llena con el avance. El espaciado **no** representa duración (cada segmento crece con la cantidad de hitos). Todo es botón con nombre accesible completo.
- **Movimiento.** Vuelo suave entre encuadres (0,9–2,4 s, alejar–cruzar–acercar), entrada escalonada del texto, anillo que aparece al llegar. No bloquea: cualquier pulsación redirige el vuelo en curso.
- **Textura.** Retícula, trama de grabado de tamaño fijo en pantalla, grano muy suave, filete cartográfico, resplandor por etapa. Sin imágenes: nada generado con IA.
- **Texto de portada/etiquetas** (voseo, igual que el resto del proyecto) es redacción de interfaz, no historia: no afirma hechos.

## 3. Relación entre acontecimientos, cartografía y movimientos de cámara

Un **encuadre** es solo una decisión de cámara. No es geometría, no se dibuja y no afirma nada histórico.

Ninguna de las 18 paradas de 5D trae coordenadas (`ubicacion.estado = no_ubicable_en_punto`, `cartographicRelation = none`). Por eso:

1. **Con lugar documentado en la ficha y coincidencia en la base de referencia** (5 escenas): la cámara se centra en la(s) unidad(es) de la base censal de 1869 que **coinciden por nombre** con ese lugar y acerca a una ventana regional. Se dibuja un **anillo punteado de tamaño fijo en pantalla** rotulado «encuadre aproximado» (no un marcador, no un área). El texto de la escena y la pestaña «Mapa y límites» explican la inferencia y sus límites.
2. **Sin lugar respaldado** (11 escenas: normas de alcance nacional, lugar de firma ignorado, expedición en España): la cámara muestra la vista general y la escena dice por qué («Sin localización en el mapa. …», con el motivo textual de 5D). No se improvisa un lugar.
3. **Períodos:** vista general (son agrupaciones narrativas).

| Escena | Cámara | Respaldo del encuadre |
|---|---|---|
| gp-1 … gp-7 (7 etapas) | vista general | agrupaciones narrativas; sin cartografía verificada |
| Ordenanza de Intendentes 1782 | vista general | «El Pardo (España)»: fuera del mapa; norma regional |
| **Tratado del Pilar 1820** | **regional, ±2,1°** | «Capilla del Pilar (Buenos Aires)» ↔ unidad «Pilar», prov. actual Buenos Aires (1 coincidencia) |
| Cuadrilátero 1822 · Ley fundamental 1825 | vista general | lugar no documentado |
| **Acuerdo de San Nicolás 1852** | **regional, ±2,1°** | «San Nicolás de los Arroyos (provincia de Buenos Aires)» ↔ unidad «San Nicolas», Buenos Aires |
| **Constitución 1853** | **regional, ±6°** | «Santa Fe» ↔ las 4 unidades que la base asigna a la provincia actual de Santa Fe (la ficha no precisa más) |
| **Pacto de San José de Flores 1859** | **regional, ±1,7°** | «San José de Flores» ↔ unidad «San Jose de Flores» (nombre exacto; la ficha no indica provincia) |
| Ley 28 (1862) · Ley 1532 (1884) · Ley 14.408 (1955) | vista general | normas de alcance nacional/varios territorios |
| **Hilo Islas Malvinas** | **ajusta la caja de la unidad «Islas Malvinas»** | criterio del autor de la base (se declara «no es un reconocimiento internacional ni una conclusión del atlas»); sin fechas ni hechos |

Controles: **Vista general** (siempre), **Volver al encuadre** (habilitado si la cámara se movió a mano o se pidió la vista general), `+`/`−`, arrastre, rueda, pinza, teclado (`0` vuelve al encuadre). Estados observables: `data-camera` = `flying | framed | free`, `data-frame` = `overview | focus | unresolved`, `data-zoom`.

**Extensión prevista:** `FrameSpec` es un tipo unión (`overview | reference-units`). Cuando exista una geometría aprobada con relación documentada hito↔capa (5D `CartographicRelation.documented`) bastará un tercer tipo; el resto de la cámara no cambia.

## 4. Rigor cartográfico

- Solo se dibuja la **capa de referencia** (`division-censal-1869`, rol `contemporary_reference`) como **contorno exterior** más la retícula. Nada de provincias actuales como si fueran divisiones de la época, nada de fronteras ni rutas.
- La leyenda siempre visible separa lo dibujado de lo que no existe: «**Contorno actual de referencia.** No es una frontera de la época» y «**Capas históricas: ninguna verificada todavía.**» (ranura reservada para las capas provisionales futuras, que deberán distinguirse de la referencia).
- **Contorno exterior (`outline.ts`).** Las unidades comparten sus lados exactamente; un lado de una sola unidad es borde exterior. Se descartan los compartidos: se obtiene el mismo contorno sin divisiones interiores y con ~4× menos vértices (7.487 de ~31.000), lo que bajó el costo de cada cuadro de ~230 ms a ~30 ms (Chrome sin GPU). No se calcula ni se inventa geometría; una prueba verifica que todo vértice del contorno pertenece a alguna unidad de la base. **Atribución:** «geometrías simplificadas **y fundidas** para la web» + CC BY 2.5 AR (Rodríguez, CEUR-CONICET), visible siempre y completa en «Mapa y límites».
- Solo se descarga `geo/censos/1869.geojson` al abrir (verificado con peticiones de red); nada de `research/`, 5G ni 5H.
- Malvinas: la unidad se resalta con el color de foco (dorado) y su rótulo; se usa el mismo color de enfoque que en el resto de la experiencia, sin banderas ni codificación de soberanía.

## 5. Accesibilidad y movimiento

- Teclado: `← →` navegan; `Inicio`/`Fin`/`RePág`/`AvPág` saltan; `Esc` cierra el cajón y devuelve el foco; con el mapa enfocado **con el teclado** las flechas mueven la cámara (tras un clic o arrastre con el puntero vuelven a navegar). Enlaces de salto «Saltar al mapa» y «Saltar a la línea de tiempo». Pestañas del cajón con flechas.
- Un solo `h1`; regiones nombradas; mapa con alternativa textual (`aria-label` que declara «solo para orientarse; no muestra fronteras de la época»); anuncio `aria-live` de cada escena; el año grande es decorativo (`aria-hidden`), la fecha se lee en texto; título del documento por escena.
- `prefers-reduced-motion` (CSS y JS): la cámara **salta** (nunca vuela), el año no corre, sin entradas ni pulsos; la información no depende de la animación.
- Objetivos táctiles ≥ 44 px (botones de navegación) y ningún botón menor de 40×40 en los siete tamaños probados; texto ampliado (base 24 y 32 px) sin desborde y con la navegación a la vista.
- Si el texto no cabe, se desplaza **dentro** de la escena y solo entonces se vuelve enfocable (regla axe `scrollable-region-focusable`).

## 6. Dependencias pendientes de la fase de integración

(Resultan de leer 5G, 5H y los paquetes 6B/6G que escribieron las otras instancias; yo no los modifiqué ni los consumí.)

1. **Adaptador de contenido.** Hoy `scenes.ts → buildScenes(EditorialData)` es el único punto que traduce paquete → escena. 6B (14 acontecimientos + 1 retenido) y 6G (`cronologia-maestra.json`: 20 escenas, Malvinas con 10 subescenas) deben entrar por un adaptador que lleve el `NarrativeSceneReview`, conserve el sobre de revisión y los gates (`pending`, `not_approved`, `cartographicRelation: none`) y conserve la precisión temporal original (sin convertir año/intervalo en día). El constructor de 5D (`build-editorial.mjs`) sigue exigiendo 10 sólidos/5 condicionados.
2. **Estados de evidencia geográfica** (`sin_evidencia / lugar_nombrado / geometria_candidata / geometria_aprobada`, 6G): hoy la cámara solo conoce «vista general» y «unidades de referencia». Falta el tipo de encuadre por geometría aprobada y por coordenada verificada (con fuente, licencia y precisión). Los GeoJSON de 6C/6D están vacíos y los de 6E son candidatos no publicables: no se usaron.
3. **Capas históricas.** El código de dibujo de capas por categoría existe en el modo censal (`MapCanvas`) pero no en `StoryMap`. Para 1884 (6 de 9 gobernaciones, jurisdicción nominal; 6B recomienda **no** activarla todavía) y Georef (contemporánea, CC BY 4.0) hay que decidir: aprobación humana, leyenda persistente, escala, atribución y aviso de modificación; ranura ya reservada en la leyenda.
4. **Relato de los períodos VI y VII** (5D los deja «pendientes») y los cuatro acontecimientos adicionales de 5H (alzamiento diaguita, Leyes 947, 14.037, 23.775): requieren los gates de revisión indígena, jurídica y editorial antes de mostrarse. La prueba «ningún condicionado en pantalla» deberá actualizarse con la lista real.
5. **Malvinas ampliada (6E)**, **hitos culturales** (capa opcional apagada, 6F) y cualquier recurso visual: derechos por componente; esta fase no incorpora ninguno.
6. **Datos.** `npm run sync:check` falla hoy (los archivos de `data/layers/*` cambiaron por 5B; ya fallaba en 5D). No sincronicé. Al sincronizar: `sync`, `editorial:check`, tests, inspector y los tres e2e.

## 7. Pruebas ejecutadas y resultados

Última ejecución en este árbol de trabajo.

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` (estricto, `noUnusedLocals`) | **OK** |
| `npx vitest run` | **237 tests en 9 archivos, todos pasan** (antes 201: se retiraron 10 de la interfaz anterior; se agregaron 46 en `tests/fase6a.test.tsx`) |
| `npm run build` | OK · JS 355,6 kB (116,7 gz; 5D: 327/106,6) · CSS 63,6 kB (14,1 gz) · 2 fuentes woff2 |
| `npm run inspect:dist` | superada (31 archivos; solo contenido autorizado; nada «validado») |
| `npm run editorial:check` | `public/data/editorial` coincide con 4C (10 sólidos, 5 condicionados retenidos) |
| **`npm run e2e:fase6a` (Chrome real)** | **63/63** |
| Regresión 4A en Chrome real (`npm run e2e`, modo censal) | **35/35** |
| Regresión 5A en Chrome real (`npm run e2e:fase5a`, modo censal) | **46/46** |

**Pruebas unitarias nuevas** (`tests/fase6a.test.tsx`), por tema:
- *Cámara*: encuadre dentro de la zona libre y centrado; `toView/fromView` inversas; el zoom suave parte y llega exacto y se aleja en saltos largos; duración acotada y easing monótono; el anillo/centro de un encuadre cae en el centro de la zona libre; la cámara acerca.
- *Cambios de período y navegación*: 18 escenas en orden (7 + 10 + hilo, no empieza en 1869); «Siguiente/Anterior» recorren y se deshabilitan en los extremos; clic en la línea de tiempo cambia etapa, atmósfera, marca activa y avance; entrar a un hito desde su etapa; `←/→/Inicio/Fin`; hash `#h=` y `hashchange`; anuncio a lectores de pantalla; avance rápido no bloquea.
- *Cámara en la escena*: lugar respaldado → acerca con anillo; sin lugar → vuelve a la vista general y retira el anillo; **vuelo animado** pasa por zoom intermedio; **movimiento reducido** nunca pasa por `flying`; mover a mano → «Volver al encuadre»/«Vista general»/`0`; las 18 escenas: solo 5 se encuadran.
- *Ausencia de geometrías inventadas*: ningún encuadre lleva coordenadas/rutas/geometría; cada encuadre se resuelve contra unidades reales (coincidencia exacta y sin tildes); un lugar sin coincidencia **no** se improvisa; el único `path` del mapa es retícula o contorno de referencia; sin capas, marcadores ni unidades censales; el anillo es un círculo; solo se pide `1869.geojson`; ningún texto de condicionados de 5H en ninguna escena; el contorno exterior cierra todos sus anillos y no crea vértices.
- *Accesibilidad*: **axe-core sin violaciones** en portada, escena, escena con cajón y versión angosta; un solo `h1`; regiones y `aria-label` del mapa; nombres accesibles de cada marca; el cajón se abre con foco, se cierra con `Esc` y devuelve el foco; pestañas con flechas.

**Verificaciones en navegador real** (`scripts/e2e-fase6a.mjs`): portada (mapa 100 % de la ventana, país 75 % del alto); recorrido de las 18 escenas con botones; vuelo del Pilar con muestreo por cuadro (53 cuadros, 1,76 s, intervalo máximo 67 ms ≈ 30 cuadros/s en Chrome **sin GPU**); anillo en la zona libre; recuperación de vista general; arrastre y rueda; períodos; Malvinas sin fechas; cajón y recomposición de cámara; movimiento reducido (sin vuelo ni animaciones activas); **responsive 320×568, 390×844, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080** (sin desborde, navegación a la vista, texto sin tapar la línea temporal, anillo visible, objetivos ≥ 40 px); texto ampliado 24/32 px; orden de tabulación; **axe con contraste activado** en portada, período, hito con anillo, Malvinas, cajón y móvil; censos complementarios (291 unidades de 1869, ida y vuelta). Mediciones y resultados: `docs/medicion-fase6a.json` (+ `…-regresion-4A.json`, `…-regresion-5A.json`).

## 8. Problemas o riesgos remanentes

- **Los encuadres son una inferencia por nombre** entre el lugar documentado por la ficha y la base censal de 1869 (Pilar, San Nicolás, Flores) o su provincia actual (Santa Fe). Está declarada al lector, pero **requiere la aprobación del autor** y desaparecerá cuando haya coordenadas verificadas. El caso más débil es Flores (la ficha no indica la provincia; el nombre coincide exactamente con una unidad).
- **El mapa es austero por honestidad**: sin capas históricas aprobadas solo hay silueta. La narración visual descansa en tipografía, color, ritmo y cámara; la revisión del autor debe juzgar si alcanza o si conviene priorizar integrar la capa de 1884 (hoy no recomendada por 6B).
- **Defecto de 5D, contenido**: el relato de la etapa IV (`gp-4`) sale truncado de `build-editorial.mjs` («1) y acuerdan…», fragmento duplicado del de gp-3; 5H ya lo corrigió en su origen). La interfaz lo detecta (un párrafo que no empieza como oración) y muestra «relato pendiente». No toqué el generador ni 4C.
- **Rueda del ratón:** ahora acerca/aleja (la escena no es una página que se desplace). En trackpads puede activarse sin querer; es una decisión de UX a confirmar.
- **Navegadores:** probado en Chrome (headless, sin GPU). Sin probar en Safari/Firefox/móviles reales ni con lector de pantalla (axe no lo sustituye). Se usan `@property`, `color-mix`, `overflow: clip` y `dvh` (con degradación: sin `@property` el cambio de atmósfera es instantáneo).
- **Rendimiento:** medido sin GPU; con GPU debería ser mejor. El trazo ancho del resplandor solo se dibuja en la vista general (era lo más caro). La trama de grabado se contrarresta con el zoom (re-render por cuadro del patrón).
- **Textos de interfaz** (portada, «Contexto, fuentes y límites», leyenda) son míos y pendientes de revisión editorial; «Historia visual · Contar con Datos 2026» en la portada asume el nombre del concurso.
- **Código de 5D sin uso** que queda: el paso `hito` de `Narrative.tsx` (modo censal no lo usa).
- **No hay git** en este repositorio: no pude trabajar en una rama. Ver §10.

## 9. Comandos exactos

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm install                       # solo si falta node_modules
npm run dev                       # desarrollo → http://localhost:5173/
npm run typecheck && npm test     # tipos + 237 tests
npm run build && npm run inspect:dist
node scripts/serve-dist.mjs 4291 &            # sirve dist/ (el 4173 puede estar ocupado por otro proyecto)
BASE_URL=http://localhost:4291/ SHOTS_DIR=docs/capturas-fase6a REPORT_JSON=docs/medicion-fase6a.json npm run e2e:fase6a
BASE_URL=http://localhost:4291/ npm run e2e && BASE_URL=http://localhost:4291/ npm run e2e:fase5a   # regresión censal
```

Enlaces de revisión rápida: portada `/` · hito con cámara `/#h=pacto-pilar-1820` · hito sin lugar `/#h=ley-28-1862` · etapa `/#h=gp-3` · Malvinas `/#h=malvinas` · censos `/#p=corte-1869`.

## 10. Capturas y revisión visual

`docs/capturas-fase6a/` (generadas por `e2e:fase6a` en Chrome real): `01` portada 1920 · `02` Tratado del Pilar (cámara regional + anillo) · `03` Pacto de Flores · `04` Malvinas · `05` contexto abierto · `06` «Mapa y límites» · `07` móvil 320 y 390 · `08` tableta 768 · `09` portátil 1366×768 · `10` móvil con hoja de contexto · `11` censos complementarios.

Para revisarlo a mano: abrir la portada, **Comenzar el recorrido** y avanzar con `→`; mirar cómo vuela la cámara en 1820 (acerca) y 1822 (vuelve a la vista general); abrir **Contexto, fuentes y límites** y la pestaña **Mapa y límites**; probar con `prefers-reduced-motion` (los saltos son instantáneos) y a 390 px de ancho.

## 11. Estado de la rama / commit

Este repositorio **no es un repositorio git** (no hay rama ni commit; no se creó ninguno ni se hizo `git init`). Para no mezclar con trabajo concurrente trabajé solo en `frontend/` y guardé una **copia de respaldo del estado de 5D** (sin `node_modules`, `dist` ni `docs`) en el directorio temporal de la sesión: `/tmp/claude-1000/-home-bucci-Proyectos-contarcondatos2/a880a35f-c609-4fb9-8a82-de3544ef7283/scratchpad/frontend-5D-backup.tar.gz` (es temporal: copiarla si se quiere conservar).

Archivos tocados respecto de 5D — **nuevos:** `src/story/*` (11 archivos), `src/styles/story.css`, `tests/fase6a.test.tsx`, `scripts/e2e-fase6a.mjs`, `docs/capturas-fase6a/`, `docs/medicion-fase6a*.json`, este informe. **Modificados:** `src/App.tsx`, `src/components/{ModeBar,HistoryPanel}.tsx` (etiqueta «lectura texto completo»), `src/map/MapCanvas.tsx` (se quitó el modo silueta), `src/main.tsx`, `src/styles/{stage,narrative}.css` (CSS sin uso), `tests/{app,fase5a,editorial}.test.ts(x)` (se retiraron las pruebas de la interfaz anterior), `index.html`, `package.json` (versión 0.5.0-fase6a, script `e2e:fase6a`), `README.md`. **Eliminados:** `src/components/HistoryTimeline.tsx`, `src/history/narrative.ts`, `scripts/e2e-fase5d.mjs`.

## 12. Decisiones que necesito del autor

1. ¿Se aprueba el **encuadre regional por coincidencia de nombre** (con anillo rotulado «encuadre aproximado») hasta tener coordenadas verificadas, o se prefiere vista general fija en todas las escenas?
2. Paleta por etapa y tono de portada (¿más sobrio, más cálido?). Textos de portada y etiquetas.
3. ¿La rueda del ratón debe acercar siempre (como ahora) o solo con Ctrl?
4. ¿Se integra la capa de 1884 (con aviso permanente) o se mantiene fuera del producto, como recomienda 6B?
5. ¿Se agrega un modo de reproducción opcional (no automático por defecto)? No se pidió y no se implementó.

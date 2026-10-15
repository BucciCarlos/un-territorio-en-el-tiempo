# Fase 6M — Integración histórica visual y jerarquía cartográfica

> **Reclasificación en 6P:** las «manchas de pueblos originarios» descritas aquí son un **prototipo interno de diseño sin respaldo documental**: solo existen en la vista local de revisión, apagadas por defecto y únicamente en s01, y quedan excluidas de toda compilación pública. Ninguna escena las retira ni atenúa por la aparición de ciudades o jurisdicciones coloniales (la presencia colonial no es prueba de desaparición de ningún pueblo). Ver `FRONTEND-FASE6P.md`.

Estado: **funcional, verificada técnicamente e integrada localmente para que el autor la inspeccione.** Todo el contenido sigue **provisional, en revisión y `publicable=false`**. Esta fase **no es una autorización de publicación** y **no se declara el proyecto listo para el concurso**. Trabajé solo en `frontend/`: no toqué `research/` ni `data/`, no hice commits, push ni despliegue, no cambié ningún `publicable` ni estado de aprobación, no relajé ningún validador (se **agregaron** validadores nuevos), no usé imágenes ni inventé coordenadas, fronteras ni rutas.

## 1. Cómo abrir y revisar

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm run build && node scripts/serve-dist.mjs 4292
# abrir http://localhost:4292/
```

(El 4173 lo usa otro proyecto y el 4291 un servidor de desarrollo ajeno a `dist`; `npm run dev` también sirve en http://localhost:5173/.)

**Qué mirar primero (en este orden):**

| # | Enlace | Qué comprobar |
|---|---|---|
| 1 | `/#h=s01` | La etapa inicial ya no está vacía: **manchas difusas** de presencia indígena, rotuladas, con leyenda «ilustración, sin límites». Contorno actual tenue. Límites actuales ocultos. Aviso «Pendiente» (s01 es una de las 4 escenas pendientes de 6L). |
| 2 | `/#h=s01` → «Mostrar límites actuales» | Aparecen líneas finas, punteadas y tenues rotuladas «divisiones actuales»; apagarlas las quita sin tocar las manchas. Avanzar con «Siguiente»: la elección se conserva. |
| 3 | `/#h=s04` | Red de **ciudades fundadas** (año incluido, acumuladas desde s02), vista de conjunto sin anillo; las manchas de las zonas con ciudades están ocultas y las de Chaco, pampa, Patagonia y Tierra del Fuego quedan tenues. |
| 4 | `/#h=s02`, `/#h=s03`, `/#h=s05` | Avance de las fundaciones; s05 trae «Pueblos originarios» apagado (capa opcional) y aviso de borrador. |
| 5 | `/#h=s13` | Escena excluida por 6L: título y fecha con aviso, sin desarrollo ni chips; la navegación continúa. |
| 6 | `/#h=s16` | Capítulo 6: los límites actuales vienen encendidos (se está contando el paso de territorios a provincias). |
| 7 | `/#h=malvinas-01` … `malvinas-10`, `malvinas-06` | Bloque de Malvinas con sus reservas, aviso de guerra y vista regional. |
| 8 | Botón «Explorar divisiones censales» (barra superior, ahora discreto) | Provincias gruesas y oscuras / unidades finas y grises; «Explorar sin texto» retira el recorrido. |
| 9 | Teléfono (o 390×844 en el navegador) en `/#h=s01` y `/#h=s04` | Interruptores en una fila, más mapa. |

## 2. Resumen ejecutivo

**Qué cambió.** La historia territorial pesa más que los censos: el contorno actual y los límites actuales dejan de dominar las escenas tempranas; la etapa precolombina tiene una representación visual; las fundaciones muestran ciudades y su avance; los censos pasan a ser un acceso secundario con mejor jerarquía gráfica; el guiado/libre se rediseñó; y se integraron las correcciones editoriales de 6L.

**Qué integré de 6L** (solo lectura de `6L-correcciones-publicacion`, generado por `npm run corrections` → `public/data/narrative/correcciones.json`):

- **25 escenas** con propuesta textual acotada completa (grupo A): título, fecha, lead, ampliación, «qué comprender», protagonistas y notas de mapa reemplazan a los de 6G (p. ej. s04 pasa a «1561–1593», s10 a «1820–1825; antecedente de 1815», malvinas-01 a «ley nacional 26552 describe una composición provincial»). Se rotulan «Texto corregido (6L) · en revisión».
- **4 pendientes** (s01, s05, s15, s18): muestran el borrador de 6L **con aviso visible** («Pendiente. Texto provisional: falta revisión especializada · Qué falta»), insignia «Borrador pendiente · no aprobada», marca punteada en la línea de tiempo y el motivo de 6L en el cajón.
- **s13 excluida**: se conserva el título y la fecha, con aviso; **no se muestra desarrollo ni acontecimientos** (6L no redactó sustitución y no se inventa).
- **16 intervenciones sobre chips**: fecha/síntesis/reserva propuestas aplicadas (p. ej. Sancti Spíritu «1527» + síntesis, Sheffield «ataque ≠ hundimiento», Ley 1532 «sanción 1-X, promulgación 16-X», Res. 3160, DL 2191, Ley 14408); la ficha muestra «Corrección propuesta por 6L (en revisión, no aprobada)» y conserva el texto anterior. Los 3 chips del grupo C (`6D:h32-conquista`, `6E:p1983`, `ret:ley-947-1878`) quedan **fuera**; los retenidos que siguen (`ley-14037`, `ley-23775`) no se promueven.
- Nada se aprobó: `publicable=false`, `publicationApproved=false`, todos los gates siguen «pendiente / no aprobada».
- Sustitución declarada (como en 6J): el test de integridad de datos prohíbe la secuencia «anida» en lo publicado y **no se relajó**; por eso una palabra de 6L, «anidado» (subescenas), se publica como «subordinado», y toda mención de la fuente cartográfica restringida como «una fuente cartográfica de licencia restringida». Ambas están en `scripts/build-corrections.mjs` (`REDACT`).

**Qué cambió en la lógica visual histórica.** Cuatro categorías **independientes**, cada una con su leyenda y su interruptor propio:

| Categoría | Qué se dibuja | Control |
|---|---|---|
| Presencia indígena | **Ilustración** de manchas difusas (elipses con degradado radial: núcleo intenso, borde que se desvanece, espacios intermedios sin cubrir). Nunca polígonos ni líneas. | «Pueblos originarios» |
| Jurisdicción colonial / división de época | **Nada**: no hay geometría verificada y autorizada (ver §3). La leyenda lo dice en todas las escenas. | — |
| Ciudades | Puntos en la ubicación de la **ciudad actual** (destinos 6I), con año en las fundaciones y acumulación s02→s05. | — |
| Referencia actual | Contorno del país (siempre, **tenue y punteado** en los capítulos 1–4) y divisiones provinciales (oculta por defecto salvo capítulo 6). | «Mostrar límites actuales» |

## 3. Lo que NO se pudo hacer, y por qué (léase antes de evaluar)

El pedido 1.3 quería que, en las escenas coloniales y republicanas tempranas, **las fronteras o jurisdicciones históricas tuvieran protagonismo «cuando existan en los insumos ya integrados»**. Revisé todos los insumos (6C–6I, 6K, 6L, `public/data`, `research/`): **no existe ninguna geometría de virreinatos, gobernaciones, intendencias ni provincias de época** con respaldo y licencia (6I solo trae 36 **puntos**; la única capa candidata, gobernaciones de 1884, está excluida por decisión del autor; las divisiones censales 1869–2010 son reconstrucciones retrospectivas y no se usan como fronteras de época). Por la regla cartográfica del complemento («si no hay una capa histórica verificable, no inventar límites ni presentar las provincias actuales como sustituto») **no dibujé ninguna frontera histórica**. Lo que hice en su lugar:

- El protagonismo visual lo toman las **ciudades, su año y su avance** y la **presencia indígena**; el contorno y los límites actuales quedaron en segundo plano.
- La leyenda dice en todas las escenas: «Jurisdicciones de época: sin geometría verificada; no se dibujan» y el cajón «Mapa y límites» explica por qué.
- La lógica de capas ya separa las categorías: cuando llegue una capa de jurisdicciones respaldada podrá dibujarse como categoría propia sin tocar las demás.

**Conclusión honesta:** el criterio de éxito «las fronteras históricas se sienten protagonistas» **no se puede cumplir** con los insumos actuales; requiere una decisión y un insumo del autor (§7, decisión 1).

## 4. Pueblos originarios (decisión de representación)

- **Qué es.** `public/data/narrative/areas-originarias.json`: 9 zonas, 20 lóbulos (centro, semi-ejes en grados, rotación, intensidad), nombres colectivos orientativos («Noroeste andino», «Chaco», «Patagonia»…) con ejemplos «p. ej. diaguita-calchaquíes, guaraníes, huarpes, tehuelches, selk'nam…».
- **Documentado como ilustración, no cartografía.** Es de **autoría del frontend**, no proviene de una fuente cartográfica (6C advierte que «no hay mapa de pueblos» ni consulta indígena); se declara así en el propio archivo, en la leyenda, en el cajón y en este informe. Revisión histórica, editorial y **consulta indígena: pendientes**. `publicable=false`, `publicationApproved=false`.
- **Imprecisión deliberada y verificada:** ningún lóbulo puede ser menor de 0,8° (precisión artificial); el render extiende el halo 1,7× más allá del semi-eje y el borde se desvanece; el validador (`validateNarrativeAreas`), el inspector de `dist` y el test de integridad rechazan polígonos, líneas, geometrías, lóbulos pequeños, estados aprobados y regiones desconocidas.
- **Regla 1.2 (no superponer categorías incompatibles).** Cada escena tiene un régimen en los datos (revisable): s01 todo pleno; s02 todo tenue (un fuerte de expedición no es jurisdicción); s03 se ocultan las zonas donde se fundan las ciudades; s04 se ocultan noroeste, Cuyo, sierras, litoral y llanura santiagueña (zonas con red de ciudades) y se conservan **tenues** Chaco, pampa, Patagonia y Tierra del Fuego; s05–s12 quedan como capa **opcional apagada** y solo fuera de las zonas organizadas; desde s13 el control no se ofrece. Una prueba automática exige que **ninguna mancha visible cubra una ciudad de la escena**.
- Las transiciones de opacidad respetan «movimiento reducido».

## 5. Complemento del autor: «Mostrar límites actuales»

Implementado tal como se pidió:

1. Interruptor **«Mostrar límites actuales»** entre los controles del mapa (`role="switch"`, `aria-checked`, ícono de encendido además del color).
2. **Ocultos por defecto** en las escenas históricas (solo vienen encendidos en el capítulo 6, donde se cuenta el paso de territorios a provincias; la persona puede apagarlos).
3. Al activarlos: líneas **finas (0,8 px), punteadas y tenues**, con leyenda «Divisiones actuales (referencia): nunca las de la época».
4. Al desactivarlos desaparecen por completo (línea, rótulos y leyenda) y **se conservan** manchas, ciudades, contorno y demás elementos históricos.
5. **Independiente** de «Pueblos originarios»: son dos controles distintos; hay pruebas de que encender/apagar uno no cambia nada de lo otro.
6. **La elección se conserva** entre escenas (adelante y atrás). La experiencia censal conserva su configuración propia.
7. **Teclado** (Espacio y Enter, foco visible, objetivo ≥ 44 px), **lector de pantalla** (rol switch, nombre accesible completo «Mostrar límites actuales» aunque en móvil la etiqueta visible sea «Límites actuales») y **táctil** (≥ 40 px en móvil, probado con toque).
- Si falla la descarga de la referencia provincial, el interruptor queda deshabilitado y las capas históricas siguen.

## 6. Otras decisiones tomadas

**Guiado vs libre (decisión: simplificar, guiado principal, libre discreto pero que se NOTA).** Antes «libre» solo atenuaba el texto. Ahora: el **guiado** es el único modo con texto; **«Explorar sin texto»** (enlace chico) **retira el recorrido por completo** (sin portada ni pasos: queda el mapa a pantalla completa con la regla de cortes) y el único regreso es el botón principal «Volver al recorrido guiado». Se mantiene porque aporta una diferencia funcional y visual real (mapa libre vs lectura guiada); si el autor lo considera prescindible se puede quitar sin tocar nada más (§7, decisión 4).

**Censos con jerarquía gráfica.** Provincias actuales: línea de 2,2 px, tinta oscura, opaca; unidades internas: 0,3 px en gris claro (#bdbaae) → relación 7:1, rotulada («líneas finas grises = unidades del corte»). En la historia, la entrada a los censos y la capa cultural pasan a accesos secundarios (texto chico, sin relleno).

**Vista de conjunto en las fundaciones.** s03–s05 encuadran el conjunto de ciudades de referencia (la regla de 6I para el «encuadre conjunto»); el rectángulo de la vista no se dibuja ni es geometría. Con menos de tres ciudades (s02) se conserva el destino de 6I; al enfocar un chip, la cámara sigue yendo a su destino 6I (el sitio comprobado de Santa Fe la Vieja se ve al enfocar su chip).

**Malvinas.** Se conserva el bloque completo: aviso de guerra con «Saltar», vista regional de malvinas-10 con su nota («Georgias y Sandwich quedan fuera del encuadre; no hay geometría confiable»), reservas y estados. Mejora visual sin afirmaciones nuevas: contorno de referencia normal (no tenue) y los lugares actuales de 6I (Puerto Soledad, Darwin, Stanley…) se marcan con puntos rotulados «ubicación actual, no el sitio histórico». Sin capa indígena ni jurisdicciones en este capítulo. Ningún hecho pasó a aprobado.

**Móvil.** Interruptores en una sola fila bajo la barra con etiqueta corta («Pueblos», «Límites actuales»), la cámara compone bajo ellos (≥ 20 % del alto libre entre controles y texto), leyenda de dos líneas, sin desborde a 320, 360, 390 y 768 px.

## 7. Decisiones humanas pendientes

1. **Fronteras/jurisdicciones de época (bloqueante para el criterio de éxito):** ¿qué fuente de geometría respaldada y con licencia se aprueba (mapas digitalizados de virreinato, gobernaciones, intendencias)? Sin ella no habrá protagonismo de fronteras históricas. La capa provisional de 1884 sigue excluida.
2. **Pueblos originarios:** (a) ¿se acepta la ilustración difusa o se prefiere dejar la etapa solo con texto hasta consultar? (b) lista de zonas, nombres colectivos y ubicación/tamaño de las manchas — requieren revisión de especialistas y **consulta con organizaciones de los pueblos**; (c) régimen de s05–s12 (capa opcional en zonas «no colonizadas»: decisión de diseño que necesita revisión histórica); (d) si se muestran los nombres colectivos o solo regiones.
3. **Referencias actuales:** ¿límites actuales encendidos por defecto en el capítulo 6 o también ocultos allí? ¿Contorno tenue o apagado en los capítulos 1–4?
4. **Guiado/libre:** ¿se conserva «Explorar sin texto» o se elimina?
5. **Malvinas:** revisión jurídica/histórica de la vista regional y de los puntos de lugar actuales; las 36 decisiones de 6I siguen abiertas.
6. **6L:** resolver las 4 pendientes (s01 perspectivas indígenas, s05 instrumentos virreinales, s15 tratado/demarcación, s18 Lexington) y s13; decidir qué chips/párrafos/símbolos entran (6L: «la selección pública parte vacía»); la sustitución «anidado→subordinado».
7. **Ciudades:** ¿se muestran las ciudades actuales como referencia (con el aviso «no el sitio histórico») o se prefiere otro tratamiento? Sancti Spíritu sigue con Gaboto como referencia; Ibatín y El Barco, sin punto.

## 8. Aspectos visuales que necesitan revisión del autor

- Intensidad, color y tamaño de las manchas (¿demasiado «brillantes»? ¿suficiente espacio entre ellas?) y si el nombre sobre cada mancha ayuda o sobra.
- En escritorio, **el panel de controles y la leyenda tapan la esquina inferior derecha del mapa** (en s04, Gaboto queda detrás): hay que decidir si se reubica o se compacta más.
- Los rótulos de las provincias actuales se ocultan cuando hay manchas con rótulo o ≥ 3 ciudades (para no pisarse).
- El contorno tenue (punteado) en los capítulos 1–4: ¿es demasiado débil para orientarse?
- Los años de las ciudades (1553, 1561…) son los de las fundaciones de 6C; con las reservas de 6L (p. ej. Tucumán/Ibatín sin punto) pueden leerse como más precisos de lo que son.
- Marca de «pendiente» en la línea de tiempo (rombo punteado + año subrayado): sutil.

## 9. Verificación

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` (estricto) | OK |
| `npx vitest run` | **302 tests en 12 archivos, todos pasan** (32 nuevos en `tests/fase6m.test.tsx`: validadores con pruebas negativas, regla de no superposición, interruptor y su independencia/persistencia/teclado, correcciones 6L, ciudades, guiado/libre, móvil, axe ancho y angosto) |
| `npm run verify` (tipos + tests + build + inspector) | OK · inspector superado (37 archivos autorizados, incluidas las dos nuevas capas con sus chequeos) |
| `corrections:check`, `events:check`, `narrative:check`, `provincias:check`, `editorial:check` | coinciden con sus fuentes |
| `npm run e2e:fase6m` (Chrome real, `dist`) | **110/110**; capturas en `docs/capturas-fase6m/`, medición en `docs/medicion-fase6m.json` (incluye móviles 360/390/320/768, axe con contraste, movimiento reducido, vuelo de cámara) |
| Regresión censal 4A (`npm run e2e`) | **35/35** |
| Regresión censal 5A (`npm run e2e:fase5a`) | **46/46** |

Limitaciones de la verificación: solo Chrome headless con puntero emulado; **no** se probó en Safari, Firefox, dispositivos táctiles reales ni con lector de pantalla real.

## 10. Archivos

**Nuevos:** `public/data/narrative/areas-originarias.json`, `public/data/narrative/correcciones.json` (generado), `scripts/build-corrections.mjs`, `scripts/e2e-fase6m.mjs` (reemplaza a `e2e-fase6j.mjs`), `src/domain/narrativeAreas.ts`, `src/domain/narrativeCorrections.ts`, `src/story/layers.ts`, `tests/fase6m.test.tsx`, `FRONTEND-FASE6M.md`, `docs/capturas-fase6m/`, `docs/medicion-fase6m.json`.

**Modificados:** `content/manifest.base.json` y `public/data/manifest.json` (rutas nuevas y texto de alcance), `package.json` (0.8.0-fase6m; scripts `corrections`, `corrections:check`, `e2e:fase6m`), `README.md`, `FRONTEND-FASE6J.md` (nota), `scripts/inspect-dist.mjs`, `src/App.tsx`, `src/components/ModeBar.tsx`, `src/data/loader.ts`, `src/domain/{types,validateNarrative}.ts`, `src/story/{Drawer,EventViews,Hud,Rail,scenes,StoryMap,Story}.ts(x)`, `src/styles/{stage,story}.css`, `tests/{data-integrity,fase6h,fase6j}.test.ts(x)`, `tests/helpers.ts`.

## 11. Qué falta para una publicación autorizada

Todo lo de 6J (aprobaciones humanas editorial/histórica/indígena/jurídica/de derechos, 36 decisiones de 6I, defectos de 6C, Georef y 1884, licencia/cesión, permisos de imágenes, pruebas en dispositivos y navegadores reales), más: la decisión sobre fronteras de época (§7.1), la revisión y consulta indígena de la ilustración (§7.2), las 4 escenas pendientes y s13 de 6L, la selección pública de unidades que 6L deja vacía (hoy **todo el contenido en revisión sigue descargable por el navegador**: el contrato de selección de 6L no está instalado y una etiqueta «en revisión» no equivale a estar fuera del paquete público).

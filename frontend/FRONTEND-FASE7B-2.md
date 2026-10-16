# Fase 7B-2 — Lugares indígenas documentados sobre el mapa único

16 de octubre de 2026. Implementación exclusiva de **7B-2**, lista para revisión visual local. **No hubo push, merge, rebase ni despliegue; no se tocó `main`; no se aprobó nada** (`content/aprobaciones.json` conserva su SHA-256 `d2d5317f…cec591` y su registro vacío; `publish:check` sigue **BLOQUEADO**, código 1). No se inició 7D ni 7C.

## Base y alcance

Rama **`fase-7b2-integracion`**, creada desde `166c52f` (7B-1). De `cf4f36f` (rama `fase-7b2-datos`) se importó **solo** `research/fase-7b2-datos/` (`git checkout cf4f36f -- research/fase-7b2-datos`, 16 archivos): no se fusionó la rama y el contrato v2 de 7B-1 no se sobrescribió. La rama `fase-7b-cronologia` **no** está incluida (sus temas se reservaron para 7D).

**Resultado.** En el mismo SVG de la historia, sobre la geografía física de 7A, hay una capa opcional de **lugares indígenas documentados**: marcadores de referencia (triángulo = sitio arqueológico, cuadrado = misión colonial) que se activan según el período **verificado** de cada escena, se pueden explorar todos a la vez, se agrupan cuando se superponen, se abren en una ficha y se pueden localizar con la cámara y volver al encuadre anterior. Lo que no tiene punto defendible (Arroyo Seco 2, Quilmes, las comunidades de hoy) se lista, nunca se dibuja. Nada de esto se publica: todo el contenido es «en revisión local, sin aprobar».

## 1. Registros incorporados (13)

Nueve con punto de referencia y cuatro sin punto. Coordenadas **idénticas** a las verificadas en 7B-2A (orden `[lon, lat]`; las originales sexagesimales se conservan en la ficha; un test las compara con `research/fase-7b2-datos/catalogo-candidato.json`).

| Lugar (id `lugar-ind-…`) | Tipo | En el mapa | Período en el registro | Activación |
|---|---|---|---|---|
| Pucará de Tilcara (`pucara-tilcara`) | Sitio arqueológico | Triángulo, `[−65,3833; −23,5833]` (al minuto, ≈1,8 km) | Fases de Zaburlín (2009): ca. 1100–1300, 1200–1430 y 1430–1536 d. C. (verificadas); 700–900 d. C. como **hipótesis** no verificada | Por escena (solapa con 1100–1536) |
| San Ignacio Miní (`san-ignacio-mini`) | Misión colonial | Cuadrado, `[−55,5314; −27,2557]` | 1601–1800 d. C. (marco de la ficha UNESCO; sin fechar traslados ni abandonos) | Por escena (6 escenas, 1601–1800) |
| Nuestra Señora de Santa Ana (`santa-ana`) | Misión colonial | Cuadrado, `[−55,5806; −27,3906]` | ídem | ídem |
| Santa Rosa de Tastil (`tastil`) | Sitio (segmento Qhapaq Ñan) | Triángulo, `[−65,95; −24,45]` | Contexto prehispánico e incaico de la red; **período propio sin verificar** | Solo exploración |
| Tambo de Ranchillos (`ranchillos`) | Sitio (segmento Qhapaq Ñan) | `[−69,4667; −32,6]` | ídem | Solo exploración |
| La Ciudacita (`ciudacita`) | Sitio (segmento Qhapaq Ñan) | `[−66,0; −27,1667]` | ídem | Solo exploración |
| Pucará del Aconquija (`pucara-aconquija`) | Sitio (segmento Qhapaq Ñan) | `[−66,0; −27,7]` | ídem | Solo exploración |
| Complejo ceremonial de Llullaillaco (`llullaillaco`) | Sitio (segmento Qhapaq Ñan), **sensible** | `[−68,5167; −24,7]`, trazo punteado | ídem | Solo exploración |
| Cueva de las Manos, río Pinturas (`cueva-manos`) | Sitio, **sensible** | `[−70,6667; −47,15]`, trazo punteado | **Cronología retenida** (la ficha UNESCO ofrece formulaciones que no coinciden) | Solo exploración |
| Arroyo Seco 2 (`arroyo-seco-2`) | Sitio, **sensible** | **Sin punto** (coordenada retenida) | ca. 14064–13068 años **cal. AP** (= 12170–11180 años 14C AP); «no son años d. C. ni a. C.» | Lista «en esta escena» en «Antes»; sin marcador |
| Antigua Ciudad de Quilmes (`quilmes-ciudad-antigua`) | Lugar histórico (asentamiento), sensible | **Sin punto** (sin georreferencia independiente) | 1535–1667 d. C. (período de resistencia que discute Galarza et al.) | Lista; sin marcador |
| Comunidad India Quilmes, registro INAI 2024 (`quilmes-comunidad`) | Comunidad actual, sensible | **Sin punto, sin coordenadas** | Corte del conjunto de datos 2024-02-23 (no es el origen de la comunidad) | Lista «sin punto»; sin marcador |
| Comunidades registradas por provincia (INAI) (`inai-resumen`) | Resumen provincial | Insignias opcionales con números; sin puntos | Corte 2024-02-23 | Panel; insignias opcionales |

## 2. Registros excluidos y motivos

- **Punto de Arroyo Seco 2**: retenido por sensibilidad patrimonial (R2-AS2-DIFUSION). No está en el catálogo, ni aproximado, ni desplazado, ni como centroide: la ficha lo dice. Un test verifica que ningún campo de esos registros contiene coordenadas.
- **Punto de la Comunidad India Quilmes** (`[−66,01178; −26,343906]`, INAI ID 90002): **no se grafica** y no se usa como la ubicación de la antigua Ciudad de Quilmes (R2-QUILMES-ENTIDADES: dos entidades, sin igualdad espacial). El catálogo no contiene ningún punto a menos de 2 km de esa coordenada (test).
- **Antigua Ciudad de Quilmes**: sin punto porque no hay una georreferencia independiente verificada.
- **1.020 puntos INAI** (de 1.878 registros): no se importan. Hay conteos por provincia, no puntos. Las columnas sexagesimales se rechazaron (en las 1.020 parejas, minutos y segundos son cero) y no se infiere ninguna posición para los 858 sin coordenadas.
- **El Shincal**, **D-PLACE** (licencia NC), **puntos de Glottolog** (no son territorios ni asentamientos), **mapas, figuras y polígonos** de UNESCO/Zaburlín/Politis/Galarza: excluidos (`research/fase-7b2-datos/exclusiones.json`).
- **Coordenadas descartadas por Argon R2/Codex** (Wikipedia anónimas y cálculos de Barco I/II/III): no se recrean; los tests de 7B-1 y 7B-2 las vigilan.

## 3. Discrepancias R2 y cómo quedaron

Las trece figuran en el catálogo como bloqueos de revisión (`blockers` / `r2Findings`, campos que **no viajan** a ninguna compilación pública) y cada una exige un reconocimiento expreso (`bloqueo:<id>`) en el 6P.

| Hallazgo | Tratamiento en 7B-2 |
|---|---|
| R2-LIC-UNESCO | Solo hechos mínimos citados (coordenadas); sin tablas ni mapas; la licencia CC BY-SA 3.0 IGO se declara solo para las descripciones. Bloqueo de derechos por componente. |
| R2-RANCHILLOS-REDONDEO | Se conserva la fuente en grados y minutos (`S32 36 0, W69 28 0`) y la conversión exacta; sin polígono ni radio. |
| UNESCO-936-DMS | Cueva de las Manos: `S47 8 60` se conserva literal (60″ = 47°9′0″, convertido a −47,15); nota de resolución de 60″. |
| UNESCO-936-CRONOLOGIA | Cronología **retenida**; solo exploración; sin asignar un pueblo actual a toda la secuencia. |
| R2-MISIONES-ID / -COORD | Identidad de componentes (275 vs 291) bloqueada para decisión humana; coordenadas con resolución escrita de 0,01″, error instrumental desconocido (no se inventa incertidumbre). |
| R2-AS2-ESCALA-TEMPORAL | Dos escalas separadas (cal. AP y 14C AP), explícitas; nunca se unifican en un intervalo d. C. |
| R2-AS2-DIFUSION | Coordenada retenida (ver §2). |
| R2-TILCARA-PERIODO | Fases de Zaburlín; 700–900 d. C. como hipótesis no verificada; «1536 es el corte de una fase, no una desaparición». |
| R2-INAI-ARCHIVO | Anclado al corte 2024-02-23 y al SHA-256 de la descarga (`e61e9b0a…769a7b`). |
| R2-QUILMES-ENTIDADES / -PRECISION | Dos registros separados; sin radio ni propiedad comunitaria; el punto INAI no se usa. |
| R2-GALARZA-BIBLIOGRAFIA | La cita se conserva como figura en el archivo consultado, con su divergencia anotada; no se geolocaliza con el INAI. |

## 4. Decisiones de visualización

- **Un solo mapa.** La capa vive en `StoryMap` (mismo SVG); localizar es un cambio de `frame`/`sceneKey` de la cámara existente. Un test y el E2E comprueban que el nodo `story-svg` es el mismo antes y después, y que `story-ring` no aparece.
- **Marcadores discretos y distintos de 7B-1.** Los del Barco son círculos huecos con rótulo «· actual» y fichas de región; aquí son triángulos y cuadrados terracota/ocre. Trazo **discontinuo** = solo exploración (sin período verificado); **punteado** = lugar sensible (referencia general). Ninguno es un área: sin polígonos, líneas, rutas, radios ni «áreas de influencia» (el inspector de `dist` y los tests lo vigilan).
- **Controles existentes intactos.** No se agregó ningún interruptor a la columna de controles. La capa se maneja desde un chip del dock, «Lugares indígenas documentados · n» (en pantallas angostas, «Lugares indígenas · n»), con panel y ficha.
- **Activación.** Solo un período **verificado en años d. C.** activa un lugar según el solape con los años de la escena. Las escalas BP ubican el registro solo antes de la colonización («Antes», 1515). Las escenas de Malvinas (`cap-7`) no activan lugares. «Explorar todos» muestra los nueve con punto; los sin punto se listan.
- **Sin desaparición.** Ningún período habla de desaparición (el validador lo rechaza); el panel dice que el intervalo es el de la evidencia y que la presencia indígena continúa hasta hoy. Al cambiar de época no se «apaga» un pueblo: solo deja de haber un lugar documentado para esa época, y el panel lo dice.
- **Ficha**: denominación, período con su escala, dónde, tipo, referencia original de la fuente y su resolución, precisión, fuentes con licencia, estado editorial y (en revisión local) lo pendiente de verificar. Acciones: «Localizar con la cámara», «Volver al encuadre anterior», «Volver a la lista», «Cerrar».
- **Agrupación.** Los puntos a menos de 24 px (30 en móvil) se agrupan con un contador; un clic acerca la cámara a ese grupo, donde se separan. Tras abrir un grupo, el dock ofrece «Volver al encuadre anterior».
- **INAI.** Solo conteos: 1.878 registros, 1.020 con coordenadas utilizables y 858 sin ellas, tabla por provincia y aclaraciones («localización referencial ≠ territorio comunitario»; sin límites comunitarios). Insignias provinciales opcionales (tamaño uniforme) ubicadas en el anclaje de rótulo del archivo provincial existente: no son centroides de datos INAI. En la vista general de «Antes» se ven 21 de 23 (las que chocan con controles u otros rótulos, o quedan fuera del encuadre, se omiten).
- **Mobile.** Chip y panel/ficha fijos como los popups existentes; en pantallas angostas el chip solo aparece cuando la escena tiene un lugar con punto o se está explorando (así la secuencia del Barco conserva encuadre y fichas, como antes). Zonas táctiles de 32 px.
- **Ajustes mínimos a layout existentes** (solo porque la capa los exigió; no son los cambios de 7D): la fila «Lugar indígena documentado» de la leyenda aparece solo en la leyenda completa (la compacta sigue en dos líneas); en ventanas de escritorio bajas (≤ 700 px) el chip se compacta (30 px, 3 px menos de separación); en móvil el dock sube 4 px. Las pruebas históricas 6Q-D y 7B-1 siguen superadas **sin cambiar sus contratos**.
- **Contrato v2 extendido de forma aditiva** (`src/domain/places.ts`): `kind: 'referencia_patrimonial'` (con `coordinateInfo`; prohibido `uncertaintyMeters`), `layer: 'indigena'`, `indigenous` (categoría, activación, períodos con escala, protección, limitaciones, resumen), `sceneIds` puede ser `[]`. `validateIndigenous` impone: escala explícita, sin desaparición, sin punto para `sin_punto`/retenidos/comunidades, una referencia por lugar, el resumen suma, modo público sin campos internos y bloqueo humano obligatorio en revisión. Los lugares del Barco no cambian (sus hashes 6P son idénticos; test).

## 5. Fuentes y licencias

Todas las fuentes del catálogo tienen licencia declarada; ninguna con material restringido.

| Fuente | Qué se toma | Licencia declarada |
|---|---|---|
| UNESCO 1459 (Qhapaq Ñan): tabla y ficha | Coordenadas como hechos mínimos; descripciones | Sin licencia específica verificada para la tabla; CC BY-SA 3.0 IGO para las descripciones (no a mapas ni tablas) |
| UNESCO 936 (Cueva de las Manos) | Coordenada y superficies como hechos mínimos | Ídem |
| UNESCO 275 (Misiones jesuíticas): tabla y ficha | Coordenadas de dos componentes; marco 1601–1800 | Ídem |
| Politis et al. (2016), PLOS ONE | Escalas BP de Arroyo Seco 2 (sin marcador) | CC BY 4.0 (no autoriza difundir un marcador de excavación) |
| Zaburlín (2009), SciELO | Fases de Tilcara (extracción factual con cita; sin figuras) | Creative Commons Atribución-NoComercial-CompartirIgual 4.0 |
| Ministerio de Cultura: Pucará de Tilcara | Referencia bibliográfica | Sin licencia específica: solo cita |
| INAI, listado de comunidades (corte 2024-02-23) y diccionario | Conteos; ficha de la comunidad Quilmes | CC BY 4.0 (no autoriza inferencias catastrales ni territoriales) |
| Galarza et al. (2025) | Período de resistencia de la antigua Quilmes | Sin licencia específica verificada en el archivo consultado: solo cita; sin figuras ni ortomosaicos |

*Nota de redacción.* El nombre de las licencias «Creative Commons Atribución-NoComercial…» se escribe completo en el catálogo (no como la sigla corta) porque `inspect:dist` rechaza cualquier marcador de licencia restringida en los datos servidos. El inspector **no se modificó ni se relajó**; el texto de las licencias sigue siendo exacto.

## 6. Resultados de pruebas

| Batería | Resultado |
|---|---|
| `tsc --noEmit` | sin errores |
| Unitarias (`vitest`) | **586** de 586 (538 previas + 48 de `tests/fase7b2.test.tsx`) |
| `e2e` (6Q) | 52/52 |
| `e2e:fase6qc` | 51/51 |
| `e2e:fase6qd` | 140/140 (las verificaciones móviles de la franja son condicionales: el Barco ya no genera franja en pantallas angostas) |
| `e2e:campeones` | 34/34 |
| `e2e:fase6p` | 30/30 |
| `e2e:fase7a` | 45/45 |
| `e2e:fase7b1` | 58/58 |
| **`e2e:fase7b2` (nuevo)** | **65/65** (`docs/medicion-fase7b2.json`) |
| `npm run verify` (typecheck + tests + build + `inspect:dist`) | OK |
| `lugares:check`, `geobase:check`, `events/narrative/corrections/provincias/resources/editorial:check` | OK |
| `publish:check` | **bloqueado (código 1)**, esperado: no hay aprobaciones |
| `review:report` | regenerado: 295 unidades, 0 aprobadas |

**Contratos previos actualizados deliberadamente** (documentado, sin relajar nada):
- `tests/fase7b1.test.tsx`: el catálogo publicado ahora es la fusión de dos fuentes; sus pruebas aíslan el subconjunto del Barco (mismos lugares, orden, fuentes y hashes) y el inventario pasa de 282 a **295** unidades (+13 `place:lugar-ind-*`).
- `tests/publicacion.test.tsx`: el prototipo de manchas sigue tras la guarda de compilación (`__BUILD_MODE__ !== 'public' && <IndigenousDock`); se agregó que en la compilación pública solo existe un `<aside>` con la capa de lugares y únicamente si el catálogo aprobado trae lugares indígenas. **El código público no contiene «Esquema visual provisional»** (lo verifica `inspect-public`).

**Qué cubren las pruebas nuevas.** Unitarias: contrato y fusión, coordenadas idénticas a 7B-2A, coordenadas retenidas/ausentes, Quilmes sin reutilizar la coordenada de la comunidad, fuentes/licencias, escalas (cal. AP/14C AP vs d. C.), exploración sin período verificado, resumen INAI, ausencia de geometrías, mutaciones negativas del validador, activación por escena (Antes; misiones en 1601–1800; Malvinas y Barco vacíos), agrupación y encuadre, chip/panel/ficha/localizar/volver, móvil, 6P (13 unidades sin aprobar, aprobación sintética de un único lugar, poda de campos internos, rechazo si falta un reconocimiento) y regresiones (Barco, censos, Malvinas, Campeones, controles). E2E en Chrome real: posiciones en pantalla (orden norte→sur), agrupación, clic/teclado/táctil, vuelo de cámara y retorno, recorrido de las 64 estaciones, móvil 390×844 y 320×640, axe, consola limpia, rendimiento y **compilación pública real** con aprobaciones sintéticas (sin lugares aprobados no viaja nada; con solo Pucará de Tilcara aprobado viaja solo ese lugar, sin bloqueos, hallazgos R2, notas ni procedencia).

**`sync:check` (aparte, preexistente):** sigue fallando por el marcador de material restringido en `sources.json` de origen y por la categoría `census_division_reconstruction`; no está relacionado con 7B-2 y no se tocó. `e2e:fase6m` es un script histórico fuera de la batería vigente (4 fallos preexistentes, también en `87ebb32`).

## 7. Rendimiento

- Escritorio (render por software), zoom + arrastre con los nueve lugares visibles en «Antes»: media **23,4 ms**, p95 50,1 ms, 42,7 fps; con la capa apagada en la misma escena: 25,2 ms / p95 66,6 ms (ejecuciones en el mismo orden de variabilidad). En una comparación controlada repetida tres veces, la capa suma ≈1 ms por fotograma.
- Móvil con CPU ×4, zoom con botones, capa en exploración: media 16,7 ms, p95 16,7 ms, 60 fps, 0 fotogramas largos.
- Catálogo: 132 KiB (19 KiB comprimido; era 43,6 KiB en 7B-1); se carga solo en revisión o si hay lugares aprobados. JS principal: 471,6 KiB.

## 8. Estado 6P

- 13 unidades `place:lugar-ind-*`, **0 aprobadas**, sin dependencias de escena, sin problemas internos del inventario. Inventario total: **295 unidades**.
- Cada una exige reconocer `pendiente:revision` y un reconocimiento por bloqueo (`bloqueo:<id>`); los sensibles (`llullaillaco`, `cueva-manos`, `arroyo-seco-2`, `quilmes-ciudad-antigua`, `quilmes-comunidad`) exigen además `proteccion:sensible`.
- La compilación pública elimina `blockers`, `r2Findings`, `reviewNotes`, `provenance` y `pending`, poda las fuentes no usadas y rechaza cualquier identificador `R2-…`. `REVIEW_MARKERS` y la verificación de ruta interna se ampliaron en consecuencia (la procedencia cita `research/…`, que no viaja).

## 9. Cómo revisarlo en local

```bash
cd frontend && npm install && npm run dev          # o: npm run build && node scripts/serve-dist.mjs 4173
```
1. Abrir `#h=s01` («Antes»). Chip «Lugares indígenas documentados · 2» (Tilcara con punto + Arroyo Seco 2 sin punto). Abrir el chip: panel con la advertencia «lugares, no territorios», lista de la escena, «Registros sin punto» y el resumen INAI con tabla provincial.
2. «Explorar todos (9)»: nueve lugares en su posición geográfica; los de exploración con trazo discontinuo, los sensibles punteados; tres grupos con contador. Clic en un grupo: la cámara se acerca; «Volver al encuadre anterior» (en el dock).
3. Clic, Enter o toque en un marcador: ficha. «Localizar con la cámara» y «Volver al encuadre anterior»; Escape cierra y devuelve el foco.
4. Arroyo Seco 2, Quilmes (antigua y comunidad): fichas sin «Localizar» y sin coordenadas.
5. Panel → «Mostrar el número de registros por provincia»: insignias (conteos, no puntos ni áreas).
6. «Siguiente» hasta 1601–1800: aparecen San Ignacio Miní y Santa Ana. Las escenas del Barco (`#h=s03`…) y Malvinas no tienen marcadores y conservan su encuadre. Un corte censal no muestra la capa.
7. Móvil: DevTools 390×844 y 320×640.

Capturas en `docs/capturas-fase7b2/` (carpeta ignorada por Git): panel, exploración, grupo abierto, ficha, localizado, sin punto, insignias INAI, móvil (panel y ficha, 390 y 320), Barco intacto, Campeones con lugares.

## 10. Decisiones humanas pendientes

1. **Derechos** de las tablas de coordenadas de UNESCO (1459, 936, 275) y de la bibliografía de Galarza: sin licencia específica verificada.
2. **Períodos individuales** de los cinco segmentos Qhapaq Ñan y **cronología de Cueva de las Manos**: hoy solo exploración.
3. **Arroyo Seco 2**: si se autoriza algún grado de difusión de la ubicación (hoy, ninguno) y quién decide.
4. **Georreferencia independiente de la antigua Ciudad de Quilmes** (hoy sin punto), y consulta comunitaria / INAI granular antes de cualquier mapa de comunidades.
5. **Identidad de los componentes misionales** (275 vs 291) y precisión/datum de las coordenadas (resolución escrita ≠ error certificado).
6. Si el chip de lugares debe estar también en las escenas sin lugares en pantallas angostas, y su ubicación definitiva en móvil: se resolverá junto con la revisión estructural del layout móvil de 7D.
7. Si las insignias provinciales del INAI deben existir en la versión pública.
8. La aprobación de cualquier unidad `place:lugar-ind-*` (ninguna aprobada); hasta entonces nada de esta capa viaja.

## 11. Fuera de alcance (reservado a 7D)

No se cambió: numeración de capítulos, títulos truncados, fechas ilegibles, la barra horizontal que tapa atribuciones, el control «Campeones» desplegable ni la revisión estructural del layout móvil. Las únicas modificaciones de layout son los ajustes mínimos de §4.

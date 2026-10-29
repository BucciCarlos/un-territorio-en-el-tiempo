# E18 · Agente M — cartografía histórica, capas temporales y persistencia

Fecha: 2026-10-29. Sin commits, sin aprobaciones, sin tocar retenciones (s13, h32, p1983, tres leyes) ni unidades (303). `aprobaciones.json`, `publication.mjs`, `publish.mjs`, `scanLeaks`, `inspect-*`, `story.css`, datos narrativos/editoriales y sus generadores: **sin cambios** (solo lectura). Servidor propio en el 4321, cerrado al terminar; el 5199 no se tocó.

## 1. Diagnóstico: por qué la Argentina solo se veía desde ~1862

- La silueta existía (capa de referencia `CURRENT_REFERENCE_LAYER_ID`, contorno de la base 2010) pero **7T-E la había apagado**: `src/styles/mapBase.css` fija `.sx-ref .sx-ref__land { fill: none; stroke: none; }` salvo con «Mostrar límites actuales».
- Lo único que distinguía el territorio era el **relleno gris azulado de la atribución censal** (`AttributionLayer`). Esa capa solo se dibuja cuando el resolutor de estados encuentra un portador aplicable, y el catálogo `estados/estados.json` tiene `alcance.desde = 1862-01-01`. Antes de 1862 (y en escenas posteriores con «fecha incierta», p. ej. s14 o s16) no había nada.
- **Corrección en la lógica**: la silueta es ahora una capa propia (capa 1), dibujada siempre dentro del grupo de referencia, antes del contorno y bajo costa y ríos. Es independiente del interruptor de límites, del tono de escena y de los estados. No hay ninguna excepción por escena. Solo el modo temático «Campeones» la omite, porque conserva su estilo previo.

## 2. Arquitectura de capas (de abajo hacia arriba)

| # | Capa | Dónde | Regla |
|---|---|---|---|
| 1 | Referencia geográfica: silueta del territorio argentino actual (solo tinte, **sin trazo**), costa y ríos de hoy | `StoryMap.tsx` (`.sx-silueta`, `data-testid="ref-silhouette"`) + `mapa-historico.css` | Siempre. «Mostrar límites actuales» sigue gobernando solo el contorno punteado y las divisiones de hoy; apagado, no queda ninguna provincia actual trazada. |
| 2 | Organizaciones de época | Grado A: `AttributionLayer`, existente, sin cambios. Grado C: `src/map/HistoricalLayers.tsx` (`.sx-horgs`) | A: lo decide el resolutor de estados (desde 1862). C: sede documentada, con halo discontinuo cobre y rótulo en versalitas, **solo en su vigencia** y solo antes de 1862. Si hay atribución dibujada, las sedes ceden su lugar. |
| 3 | Asentamientos persistentes | `HistoricalLayers` (`.sx-hcities`) | Visibles desde la fundación o primera referencia. Un traslado o abandono retira el asiento anterior; durante el intervalo del cambio, el asiento queda atenuado (`transicion`). |
| 4 | Acontecimientos de la escena | `.sx-settlements`, existente | Encima. Si un acontecimiento cae sobre una ciudad persistente, la ciudad queda debajo, sin rótulo duplicado (`data-under-event`): la batalla no la reemplaza. |
| 5 | Vínculos esquemáticos | `HistoricalLayers` (`.sx-hlinks`) | Arco cuadrático sin itinerario, solo con dos extremos con punto registrado. Se dibuja en la escena cuyos acontecimientos lo registran, o en la ventana de su red. Nunca antes de su fecha. |

- **Funciones puras de vigencia**: `capasEnFecha(doc, rango, contexto)` en `src/domain/territorios.ts`.
- **Rango de años**: lo calcula `rangoDeSeleccion` (`src/story/mapa/contexto.ts`) a partir de la escena, el acontecimiento en foco, el corte censal o el epílogo.
- **Consecuencia**: el resultado depende solo de la selección. Avanzar, retroceder, saltar, cambiar de capítulo, entrar o salir de un corte censal y recorrer el hilo de Malvinas dan el mismo mapa para la misma selección.
- **Precolonial** (s01, «Antes…»): sin fecha. No se dibuja nada de época; quedan la silueta y la capa indígena existente, que no se tocó.

### Reglas de vigencia

**Asentamientos.** Cada ubicación tiene `desde` y `hasta`, y cada fecha cita un campo de `eventos.json` que el generador comprueba.
- Si `desde > fin del rango`, no se dibuja.
- Si `hasta < inicio del rango`, no se dibuja. Excepción: dentro de su secuencia del catálogo (Barco → Santiago) aparece como `antecedente` atenuado.
- Si `hasta` cae dentro del rango, aparece como `transicion`, atenuado («trasladada 1551», «abandonada 1529»).
- El lugar que ya dibuja la capa de localizaciones en la escena (hipótesis y debate de 1553) no se duplica.

**Organizaciones.** La regla `documentada` usa inicio y fin registrados. La regla `continua` se aplica a provincias que siguen existiendo. La regla `solo_con_referencia` se aplica cuando falta inicio o fin, o cuando la sede es incierta, y la entidad solo se muestra si un acontecimiento de la escena la nombra; así no se extiende nada por inferencia. Además:
- `sustituye`: el Estado de Buenos Aires reemplaza a la Provincia solo si cubre el inicio del rango.
- Desde 1862, o con atribución dibujada, las sedes ceden su lugar al grado A.

**Vínculos.** No se dibujan si son futuros. Se dibujan si (a) la escena registra su acontecimiento y la fecha cae en el rango, o (b) la red está en su ventana; en ese caso aparecen atenuados si no son de la escena. Los vínculos entre organizaciones exigen que ambas estén en el mapa.

**Densidad.** Los marcadores nunca se borran por falta de lugar. Los rótulos se colocan por prioridad (organizaciones de rango alto, luego ciudades de prioridad 1, provincias y resto) sin pisar controles, texto de escena, marcadores ni rótulos de capas de mayor prioridad. En móvil se aplican tope de rótulos y halo más chico, y los halos cercanos se achican. En un corte censal, la capa no lleva rótulos.

## 3. Datos y trazabilidad

**Base editable**: `frontend/content/territorios-historicos.base.json`. No contiene coordenadas ni fechas propias. Cada punto remite a `camara.json` o a `localizaciones/catalogo.json`. Cada año remite a un campo de `eventos.json` (`start`, `relacion:…`, `expedicion:…:outcome`, `conexion:…`).

**Generador**: `frontend/scripts/build-territorios-historicos.mjs` (+ `.d.mts`) produce `public/data/territorios/historicos.json`. Scripts: `npm run territorios` y `npm run territorios:check`. Rechaza:
- un año que no coincida con el campo citado;
- un punto inexistente, o una región usada como ciudad;
- una sede que no coincida con la registrada;
- una entidad 6S sin decisión (completitud: las 47 entidades están representadas o explicadas);
- extremos que no coincidan con la relación, o una relación con operación espacial;
- polígonos o itinerarios.

**Contrato**: `frontend/src/domain/territorios.ts` (`validateTerritorios`). Rechaza:
- geometrías sin fuente de delimitación;
- aproximaciones (B o C) con `exacta ≠ false`, y grados o representaciones incompatibles;
- `area_aproximada` sin descripción documental;
- puntos sin procedencia registrada o fuera de ámbito;
- vínculos con itinerario;
- recursos sin vigencia, fuente, certeza o advertencia.

El visor descarta un documento inválido y vuelve al comportamiento anterior.

### Recursos espaciales nuevos

| Recurso | Grado | Representación | Evidencia (copiada por el generador) |
|---|---|---|---|
| Silueta Argentina actual | — (referencia) | tinte | capa de referencia 2010 existente (`component:censos`) |
| 14 asentamientos con punto: Sancti Spíritu 1527–1529 (abandono), Santiago 1553, Mendoza 1561, San Juan 1562, San Miguel (Ibatín 1565–1685 → La Toma 1685), Córdoba 1573, Santa Fe (Cayastá 1573–1660 → actual 1651), Buenos Aires 1580, Salta 1582, Corrientes 1588, Jujuy 1593; Barco I/II/III (1550/51/52) | C (punto de referencia); B para los Barco (etiqueta regional, sitio desconocido) | punto pequeño; ◇ si es emplazamiento comprobado (Santa Fe la Vieja); Barco solo rótulo | fecha: `history.start` del acontecimiento; fin: relación de traslado (`originContinues:false`) o resultado de la expedición (Sancti Spíritu, «abandono en 1529»); punto: Georef/OSM/Wikidata según `camara.json`/catálogo, con licencia |
| 2 asentamientos sin punto: Buenos Aires 1536 y La Rioja 1591 | — | no se dibujan; se nombran en «Leyenda completa» | sin punto registrado (no se inventa) |
| 23 organizaciones con sede: Gobernación del Tucumán (sede inicial, solo con referencia), Gob. del Río de la Plata 1617–1782, Cuyo bajo Chile (solo con referencia), Virreinato del Río de la Plata (solo con referencia), intendencias de BA, Córdoba y Salta, intendencias proyectadas de Mendoza y Tucumán (1782–1783, halo punteado «proyectada»), Gob. Int. de Cuyo 1813–1820, provincias de Corrientes, Salta, Tucumán (1814–1821), Santa Fe, BA, Córdoba, Mendoza, San Juan, Santiago, Tucumán, Jujuy, República del Tucumán 1820–1821, Estado de BA 1852–1860 | C | etiqueta en sede + halo; **sin límites** | `history.entities[]` (sede, inicio, fin, `sourceIds`, limitaciones) |
| 24 organizaciones sin ubicar (Perú, Chile, Asunción, Potosí, Charcas, La Paz, Cochabamba, Santa Cruz, gobiernos especiales, Entre Ríos, San Luis, La Rioja, Catamarca, Confederación, Entre Ríos federalizada, categoría jurídica de 1862, concesiones de 1534) | C | nombradas en la leyenda completa cuando están vigentes o las nombra la escena | sede sin punto registrado / sin sede |
| Red de ciudades del Tucumán (Santiago «Madre de Ciudades») → Ibatín 1565, Córdoba 1573, Salta 1582, Jujuy 1593 (La Rioja 1591 sin punto) | C | punteado sin punta, ventana 1565–1593 | `history.connections` (`direct:false`, `expeditionOrigin:null`, nota «no acredita que la expedición partiera de Santiago»), copiada como advertencia |
| Traslados Santa Fe la Vieja → Santa Fe (1651–1660) e Ibatín → La Toma (1685) | C | arco continuo con punta, «sin itinerario» | `history.relations` 6R |
| 8 separaciones o dependencias: Cuyo→VRP 1776, Córdoba→Cuyo 1813, BA→Corrientes 1814, Salta→Tucumán 1814, BA→Santa Fe 1815, Cuyo→San Juan 1820, Tucumán→Santiago 1820, Salta→Jujuy 1834 | C | arco discontinuo con punta entre sedes | relaciones 6S |
| Barco I→II→III→Santiago | — | **no se dibujan** (extremos regionales, sitios desconocidos; decisión 7B-1 «ni rutas ni flechas») | la secuencia se lee en el indicador existente y en rótulos atenuados |

**Grado B en área**: no se creó ninguna. No hay descripción documental de la extensión de ninguna entidad que lo justifique. Las regiones del Barco tienen descripción documental, pero su radio es una ayuda de navegación, de modo que se rotulan sin área.

**Grado A**: la atribución censal y los estados existentes, sin cambios.

## 4. Leyenda (contextual)

- **Fila nueva y permanente**: «**Territorio argentino actual** — referencia geográfica, no frontera de la época» (`legend-silueta`; en móvil ocupa dos líneas para no truncarse).
- **Filas `legend-h-*`, solo si la categoría está presente**: organización de época, organización proyectada, ciudad existente en la fecha, asiento trasladado o abandonado, asiento regional, vínculo de red, traslado, y separación o cambio de dependencia.
- **«Leyenda completa»**: agrega la nota de la red y la lista «Sin ubicar en el mapa».
- **«Jurisdicciones de época»**: ahora dice «límites no dibujados… solo se indica la sede documentada» cuando hay sedes.
- **Estilos**: ninguna sede ni vínculo usa la línea blanca continua de la atribución reconstruida (A). Se usan halo cobre discontinuo, punteado pálido y discontinuo verde agua.

## 5. Períodos con y sin representación

| Período | Qué se ve |
|---|---|
| Precolonial (s01) | silueta + capa indígena existente; nada político (correcto) |
| 1516–1549 (exploraciones, concesiones, Perú) | silueta; Sancti Spíritu 1527–1529. **Sin organizaciones ubicables**: Perú, Chile, Río de la Plata y Paraguay, y concesiones, todas con sede sin punto, se nombran en la leyenda completa |
| 1550–1553 (Barco/Santiago) | rótulos regionales atenuados en la secuencia; Santiago lo dibuja la capa de localizaciones (debate de 1553 intacto) |
| 1561–1700 | ciudades persistentes, red del Tucumán (1565–1593), traslados de Santa Fe e Ibatín; Gob. del Río de la Plata desde 1617 |
| 1776–1815 | virreinato (donde se lo nombra), intendencias y planes, provincias de la Revolución con sus separaciones |
| 1820–1861 | provincias autónomas en sus sedes; Estado de BA 1852–1860. **Parcial**: Entre Ríos, San Luis, La Rioja, Catamarca y la Confederación no tienen sede ubicable (se nombran, no se dibujan) |
| 1862–1994 | grado A existente (estados y atribución) cuando el resolutor lo admite; ciudades persistentes siempre. En fechas inciertas (s14, s16): silueta + ciudades, sin mapa político (decisión del resolutor) |
| Malvinas | silueta (incluye islas como referencia geográfica); sin organizaciones ni vínculos |

## 6. Capturas antes y después

`research/e18/evidencia/capturas-mapa/{antes,despues}-<escena>-{desk,mob}.png` (1366×850 y 390×844), con `antes-informe.json` y `despues-informe.json` (elementos detectados por escena) y el script `capturar.mjs`.
- **Escenas capturadas**: s01, s02, s03, qc-santiago, s04, qc-cordoba, qc-red-norte, s05, s06, s07, qc-autonomias, s11, qc-estados, corte-1869, s14, s16, malvinas-07, s19.
- **Antes**:
  - ninguna escena tenía silueta;
  - s04/s05 arrastraban Gaboto (Sancti Spíritu) y Santa Fe la Vieja;
  - s06 y posteriores no conservaban las ciudades fundadas.

## 7. Pruebas

- **Nuevas**:
  - `tests/e18-mapa-territorios.test.ts` (15): generador equivalente a `--check`, contrato, rechazos del generador y del validador, y las reglas de vigencia sobre todas las escenas y cortes reales (sin futuros, persistencia, Barco, traslados, red, organizaciones, cesión a A, Malvinas, independencia del orden).
  - `tests/e18-mapa-ui.test.tsx` (8): silueta desde s01 e independiente del interruptor; presente en colonia, censo, siglo XX y Malvinas; avance y retroceso; batalla encima; halos sin polígonos y leyenda contextual; corte censal; Barco sin trayectos; respaldo sin el archivo.
- **Existentes cambiadas a propósito**:
  - `fase6m` (3 aserciones: s04 tiene 2 marcadores de escena en vez de 3; Sancti Spíritu ya no persiste y Santiago persiste en la capa histórica; la prueba de independencia del interruptor incluye `.sx-hcity`);
  - `fase7a` (orden de dibujo verificado con la capa histórica en s05 y los marcadores de escena en s04; los rótulos físicos tampoco pisan `.sx-hcity`);
  - `data-integrity` (lista de archivos: `territorios/historicos.json`).
- **Resultados** (`--max-workers=2 --min-workers=1`): e18-mapa ×2, fase6m, fase7a, fase6qd, fase7te, mapa7te, norte7te2, fase7td, e17-ui-*, e17-public-texts, uxm1, atribucion, campeones, epilogo-e8e, fase7ds1/2, fase7dm1, app, e4-atlas, fase7tb1–3, fase7tc, e8i, publico-e7p3, publicacion, fase7b2, cronologia, e5-docref, fase6a, fase5a, fase7fb, rail-themes, data-integrity, fase7pb y fase6qc pasan.
- **Fallos ajenos** (datos o pruebas que modifican otros agentes en paralelo):
  - `fase6h` ×2: `story.json` no coincide con 6G; «Salinas Grandes/Diaguita»;
  - `fase6j` «Fuentes del cajón»: 5 fuentes en vez de 3;
  - `fase7b1` «place:lugar-barco-ii» (aserción E18-H).
- **`typecheck`**: limpio en lo mío. Falla solo `tests/e18-historia-actores.test.ts` (de otro agente: `ACTORES_6S`, `VIGENCIA_AUTORIDADES` aún no exportados por `history.mjs`).

## 8. Publicación

- `public/data/territorios/historicos.json` **no pertenece a ningún componente** de `publication.mjs`, así que no viaja a la compilación pública.
- El visor público solo lo pediría si el manifiesto declarara `files.territorios`.
- **En la edición pública hoy**: silueta (sale de `component:censos`), sí; capas 2, 3 y 5, no (se conserva el comportamiento anterior de ciudades).
- **Para publicarlas** (pendiente; no lo hice porque no me corresponde): agregar en `publication.mjs` un componente `component:territorios-historicos` (`match: rel.startsWith('territorios/')`, derechos: «elaboración del proyecto; puntos Georef CC BY 4.0, OSM ODbL, Wikidata CC0 según cada registro») y declarar `files.territorios` en el manifiesto compuesto.
- **Dependencia**: depende de que se aprueben los puntos y acontecimientos que cita. Si un acontecimiento no aprobado no viaja, la capa no debería mostrar lo que deriva de él; esa proyección pública queda por diseñar.

## 9. Riesgos y pendientes

1. **Puntos**: las ciudades son puntos de la ciudad actual (referencia contemporánea), no sitios fundacionales. Así lo dicen la clase, la leyenda y la advertencia.
2. **Buenos Aires**: usa el punto de la ciudad actual de `camara.json` aunque el acontecimiento de 1580 no tenga destino de cámara. Es la misma semántica que el resto («ubicación actual»), pero conviene que el autor lo confirme.
3. **Huecos de puntos**: faltan La Rioja, Catamarca, San Luis, Paraná, Concepción del Uruguay, Asunción, Potosí, Lima y Santiago de Chile. Sin ellos quedan incompletas 1820–1861 y la red del Tucumán (La Rioja). Solución: agregar puntos con procedencia en el gazetteer 6I (`camara.json`) o en el catálogo, no en este archivo.
4. **Fechas de fin no registradas**: Virreinato, Cuyo bajo Chile y la sede de la Gobernación del Tucumán solo se muestran donde la escena las nombra. Si el autor documenta fechas de extinción o de traslado de sede, basta con cambiar su regla en la base.
5. **Cámara**: `withSettlementFrames` (`scenes.ts`, no es mío) sigue encuadrando con la lista acumulada antigua, que incluye Gaboto. Afecta solo al encuadre, no al dibujo.
6. **Otros agentes**:
   - `Drawer.tsx` («Mapa y notas») sigue diciendo que no se dibujan jurisdicciones; convendría mencionar las sedes sin límites;
   - `story.css`: nada que cambiar (todo vive en `mapa-historico.css`).
7. **Móvil**: el mapa libre en 390×844 es pequeño (problema previo, E17 §5). Con muchas sedes (1820s), solo se rotulan dos organizaciones y cinco ciudades; los halos se achican. La fila de la silueta ocupa dos líneas.
8. **Proyección pública** de la capa: pendiente (§8).

## 10. Archivos

- **Nuevos**:
  - `frontend/content/territorios-historicos.base.json`;
  - `frontend/scripts/build-territorios-historicos.mjs` y `.d.mts`;
  - `frontend/public/data/territorios/historicos.json`;
  - `frontend/src/domain/territorios.ts`;
  - `frontend/src/map/historicalLayout.ts` y `frontend/src/map/HistoricalLayers.tsx`;
  - `frontend/src/story/mapa/{contexto.ts, useTerritorios.ts, LeyendaHistorica.tsx}`;
  - `frontend/src/styles/mapa-historico.css`;
  - `frontend/tests/e18-mapa-territorios.test.ts` y `frontend/tests/e18-mapa-ui.test.tsx`;
  - `research/e18/evidencia/capturas-mapa/*`;
  - este informe.
- **Modificados**:
  - `frontend/src/story/StoryMap.tsx`: silueta, prop `historical`, composición y orden;
  - `frontend/src/story/Story.tsx`: carga, rango y contexto, ciudades de escena, leyenda y descripción accesible;
  - `frontend/package.json`: scripts `territorios` y `territorios:check`, solo agregados;
  - `frontend/tests/{fase6m.test.tsx, fase7a.test.tsx, data-integrity.test.ts}`.

# E19-I · Tanda 1 · Integrador técnico — F0 + F2 (+ base de F4)

Fecha: 2026-10-29. Base: `601705a` (`e18-estable-20261029`), rama `integracion-7-i2`. **Sin commits, push, despliegue, ramas, worktrees ni operaciones destructivas de Git.** `content/aprobaciones.json` intacto (cero aprobaciones). Las seis retenciones (`scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `event:ret:ley-947-1878`, `ret:ley-14037-1951`, `ret:ley-23775-1990`) siguen rechazadas: no se tocó ningún dato narrativo, editorial, bibliográfico ni de publicación (`publication.mjs`, `publish.mjs`, `inspect-*`, `scanLeaks` sin cambios). Servidores 5230 y 5199 sin tocar (siguen activos); instancias propias en 4341 (E19) y 4342 (copia de `HEAD` para E18) cerradas al terminar. **Aviso:** 5230 sirve este mismo árbol de trabajo con recarga en caliente, de modo que durante E19 ya no muestra E18; la comparación E18 se hizo con una exportación `git archive HEAD` en el directorio temporal de la sesión (sin worktree). Las propuestas históricas de `research/e19/propuestas/` **no** se integraron (quedan para la tanda siguiente); `E19-P`, `E19-VR` y `FORMATO.md` sin modificar.

Contrato completo: [`CONTRATO-E19.md`](CONTRATO-E19.md).

## 1. Resumen

1. **F0 — consulta temporal común** (`temporal/consulta.ts`): una sola `ConsultaTemporal` por pantalla (fecha estructurada + semántica `dia`/`incertidumbre`/`periodo`/`operativo`, origen, supresión, énfasis narrativo separado y clave temporal completa); consulta directa por año/mes/día/período; extremos tipados (`documentado`, `continuidad_documentada`, `desconocido`, `fuera_del_alcance_verificado`, `transformacion`) con `evaluarVigencia`; motivos explícitos de ausencia; códigos visuales E19-VR con capa, afirmación, no-afirmación y requisito.
2. **F2 — motor por entidad**: contrato parcial versionado `parcial-v1` en el resolutor (siete condiciones declaradas y comprobadas; `proxyParcial:true` sigue prohibido; versión desconocida ⇒ error). Una entidad incierta o sin geometría ya no invalida a las demás; un solo portador por consulta (sin mosaicos); líneas compartidas solo entre grupos dibujados. El modo legado `marco_completo` se reproduce sin cambios.
3. **Aplicabilidad espacial por grupo** independiente del tramo del estado (`cotas-por-cambios-v1`): política declarada en `jurisdicciones.base.json`, calculada por el generador a partir del operativo censal, de los cambios documentados propios **y de las entidades vecinas** (líneas compartidas del portador), de otras observaciones y del alcance; con restricciones documentales (p. ej. `chaco-limite-sur`).
4. **Visor**: atribución, ciudades, sedes y conexiones consultan la **misma** fecha; sedes sustituidas solo por la atribución de su propia entidad (fin del corte global de 1862); acontecimientos posteriores a la fecha consultada no se muestran como ocurridos; consulta directa de revisión `#h=…&fecha=AAAA[-MM[-DD]]`; descarte de respuestas antiguas comprobado.
5. **Base de F4**: orden de capas 0–6 con los rótulos históricos en un grupo propio encima de los acontecimientos; sedes como aro pequeño fijo (7,5 px escritorio / 6 px móvil, sin relleno); insignia BT desplazada en pantalla sobre ciudades; esquema FC fuera de la métrica del mapa; leyenda contextual con prioridades P0/P1/P2 y resumen de la atribución parcial.
6. **Matriz anual 511/511** reproducible (`evidencia/matriz-anual.ts` → `matriz-anual.json`, con `--check`).

## 2. Cambios por archivo

### Contrato y motor (`frontend/src/temporal/`)
| Archivo | Cambio |
|---|---|
| `consulta.ts` (nuevo) | Contrato F0: `ConsultaTemporal`, `consultaDeSeleccion`, `consultaDirecta`, `consultaPorAnio`, `parseConsultaDirecta`, `rangoNarrativo`, `Extremo`, `evaluarVigencia`, `MotivoAusencia`, `CODIGOS_VISUALES`, `ORDEN_DE_CAPAS`. |
| `estados/types.ts` | `AplicabilidadCat`, `CotaAplicabilidad`; `opciones.contrato`; `ContratoParcialId`, `CondicionParcial`, `MotivoParcial`, `TramoAplicable`, `GrupoParcial`, `EntidadParcial`, `DecisionParcial`; `ResultadoEstado.parcial?`; clase `ContratoParcialDesconocido`. |
| `estados/catalogo.ts` | Valida `aplicabilidad` (versión, observación = operativo, referencia ⊇ observación, motivo si no hay referencia). |
| `estados/resolver.ts` | `CONDICIONES_PARCIAL_V1`, `elegirParcial` (por entidad, tramos internos, un portador, motivos), rechazo de contratos desconocidos; legado intacto. |
| `estados/index.ts` | Exporta `CONDICIONES_PARCIAL_V1` y `ContratoParcialDesconocido`. |
| `estadoAtlas.ts` | `PoliticaEstado`, `VistaParcial` (grupos, grupos conocidos, entidades con motivo y texto, resumen), `consultarTemporal` (consulta común o directa); `consultarEntrada/Seleccion` conservan la política legada por defecto. |
| `useEstadoAtlas.ts` | Construye la consulta común (también sin catálogo), resuelve con `parcial-v1`, deriva el resultado de `consulta.clave`, ignora documentos de otro origen/archivo; expone `consulta` y `tiempos`. |

### Capa E18 y visor
| Archivo | Cambio |
|---|---|
| `domain/territorios.ts` | `capasEnConsulta(doc, fechaISO, ctx)`: vigencia con la precisión de las fechas citadas (`cotasDeFechaCitada`), extremos tipados (`extremosDeUbicacion`: traslado = transformación, abandono = terminación, sin fin = continuidad **sin clasificar**), sedes acotadas por cambios documentados de su entidad, cesión por entidad (`ctx.representacion`), fuera del alcance verificado tras 1994, `ausencias` con motivo, categoría de leyenda `continuidad_sin_clasificar`. `capasEnFecha` (años) queda como envoltorio legado. |
| `story/mapa/contexto.ts` | `fechaDeConsulta`, `inicioDeAcontecimiento`, `acontecimientosFuturos`; `contextoDeEscena` excluye acontecimientos futuros y recibe la representación por entidad; `rangoDeSeleccion` es solo énfasis. |
| `story/mapa/clasificacionVisual.ts` (nuevo) | BT **por ID** (`ACONTECIMIENTOS_BT`, seis acontecimientos con su fila E19-VR como fundamento): `eventos.json` no clasifica ninguna batalla (`history.kind` vacío). |
| `story/mapa/EsquemaDireccion.tsx` (nuevo) | FC: esquema origen → región **por ID** (`EXPEDICIONES_CON_ESQUEMA`, clasificación E19-VR §5), con reserva del origen y «dirección general, no itinerario». |
| `story/mapa/LeyendaHistorica.tsx` | Prioridades P0/P1/P2 (`data-prioridad`), fila de continuidad sin clasificar, «Sede de organización: aro de tamaño fijo…». |
| `story/Story.tsx` | Consulta directa de revisión (`&fecha=`; ausente en público), consulta común para todas las capas, `attributionGroups` (contrato parcial; grupos sin estado solo en observación exacta), límites actuales agregados con los arcos dibujados, representación por entidad para las sedes, acontecimientos futuros fuera del mapa, **sin ciudades heredadas sin vigencia** (caso 1776), FC, filas de leyenda (consulta directa, atribución por jurisdicción, faltantes con motivo), `data-consulta` en la raíz. |
| `story/StoryMap.tsx` | Grupos parciales en la atribución y sus rótulos; marcas históricas debajo de los acontecimientos y rótulos históricos encima (capa 6); insignia BT desplazada con guía cuando la batalla cae sobre una ciudad vigente. |
| `map/attributionPaths.ts` | `arcosDibujables`; `buildAttributionPaths(doc, project, grupos)` filtra rellenos y líneas. |
| `map/AttributionLayer.tsx` | `data-contrato`, `data-grupos`. |
| `map/HistoricalLayers.tsx` | `part: marcas | rotulos | todo`; `data-codigo="SE"`, `data-continuidad`, `data-vigencia`. |
| `map/historicalLayout.ts` | `HALO_R` 15→7,5 px, `HALO_R_COMPACT` 9→6 px, mínimo 4 px. |
| `styles/mapa-historico.css` | Aro de sede sin relleno; guía de insignia BT; estilos FC; leyenda parcial. |

### Datos y generadores
| Archivo | Cambio |
|---|---|
| `content/jurisdicciones.base.json` | `aplicabilidadEspacial` (política `cotas-por-cambios-v1`, criterios, «no acredita», tres restricciones documentales). No altera ninguna geometría ni regla (`jurisdicciones:check` idéntico). |
| `scripts/lib/jurisdicciones.mjs` | Validación estructural de `aplicabilidadEspacial` (cortes, reglas, limitación declarada por la propia regla, motivo). |
| `scripts/lib/estados.mjs` (+ `.d.mts`) | `adyacenciasDe`, `aplicabilidadDeGrupo`; cada geometría publica `aplicabilidad`. `usoComoReferencia.ventana` legado sin cambios. |
| `scripts/build-estados.mjs` | Lee la vecindad de grupos de `public/data/geo/jurisdicciones/<corte>.json` (solo lectura). |
| `content/territorios-historicos.base.json` | `entidadEstados` en 14 organizaciones (10 con sede, 4 sin ubicar): enlace explícito provincia 6S ↔ entidad del catálogo. |
| `scripts/build-territorios-historicos.mjs` | Valida `entidadEstados` contra el catálogo y publica `catalogo.cambios` (cambios documentados que afectan a la entidad), `vigenteAlCierre`, `alcance`. |
| `public/data/estados/estados.json`, `estados/tiempos.json`, `territorios/historicos.json` | Regenerados **solo** con `npm run estados`, `estados:tiempos` (cambia `inputsSha256` de la base de jurisdicciones) y `territorios`. |

### Pruebas
Nuevas: `tests/e19-consulta.test.ts` (13), `tests/e19-motor.test.ts` (18), `tests/e19-territorios.test.ts` (14), `tests/e19-visor.test.tsx` (7).

Cambiadas **a propósito** (documentado en cada una; ninguna expectativa relajada para tapar un error):
| Archivo | Motivo |
|---|---|
| `estados.test.ts`, `estados-tiempos.test.ts` | El generador recibe además la vecindad de grupos (`adyacencias`), como `build-estados.mjs`. |
| `e4-atlas.test.tsx` (7 casos) | s12, s14, s15, s16 y el corte 1914 ya no quedan en blanco: dibujan solo lo aplicable; las aserciones verifican con invariantes **derivados del catálogo** que ninguna entidad en transición se dibuja. «Respuesta tardía» ahora verifica que el 1869 retenido nunca aparece (s14 usa 1895). La prueba de límites actuales «sin geometría» pasa a `malvinas-07` (supresión vigente). |
| `publico-e7p3.test.tsx` (3 aserciones) | Paridad pública: s14 parcial con 1895; 1914 usa la referencia condicionada de 1895. |
| `e18-mapa-ui.test.tsx` (1) | Sin capas históricas ya no se acumulan ciudades de escenas anteriores (caso 1776) y s04 muestra solo lo ocurrido al 2-III-1561. |
| `fase6m.test.tsx` (3 aserciones) | s04: 1 marcador de escena (Mendoza); San Juan 1562 no se muestra como ocurrido. |
| `uxm1.test.tsx` (1) | s14: solo se rotulan jurisdicciones dibujadas; nunca territorios en transición. |
| `fase6h.test.tsx` (2) | s16 con atribución parcial: la elección de límites actuales sigue siendo explícita; en s12 se admiten trazados de la atribución retrospectiva (AT) y los límites actuales agregados. |
| `e5-docref.test.tsx` (1) | El tono «normal» sin geometría se comprueba en `malvinas-07`. |

## 3. Piloto D · 1869–1895 (motor), antes → después

Expectativas tomadas de E19-P (tabla del diagnóstico) y de los datos (cambios del catálogo y líneas compartidas), verificadas en `e19-motor.test.ts`:

| Consulta | E18 (marco completo) | E19 (`parcial-v1`) |
|---|---|---|
| 15–17/09/1869 (corte) | 1869 observación, 22 grupos | Igual: 22 grupos, observación exacta |
| 1874 (año) | Sin portador: un Chaco incompatible invalidaba todo | 1869 referencia condicionada, **16/24**; Chaco sin forma (Ley 576, continuidad no acreditada) y sus vecinas de 1869 (Santa Fe, Santiago, Salta, Corrientes, Formosa) sin forma, por sede o texto |
| 1878 (año) | Sin portador | 11/24; Patagonia **posible** con tramo aplicable 1-I…8-X-1878 (Ley 954 dentro del año); Buenos Aires, Mendoza, La Pampa, Chubut con tramo hasta 8-X |
| Enero de 1880 | Sin portador (Chaco + Patagonia-2 sin geometría) | 11/24; Patagonia `estado_sin_geometria`; Chaco y vecinas sin forma; Córdoba, Tucumán, Catamarca, San Juan, Jujuy, La Rioja, San Luis, Entre Ríos, Misiones, TdF y Malvinas/Antártida conservan 1869 |
| 20/09/1880 (capitalización) | Estado posible, sin dibujo | 9/24; Ciudad de Buenos Aires **posible** (cesión sin fecha; cota superior 1895); Buenos Aires y sus vecinas sin forma (Ley 1029 propia/vecina) |
| 1–16/10/1884 (s14) | Sin portador | 1895 referencia condicionada, 6/27 (Catamarca, Jujuy, La Rioja, San Juan, Tucumán, Antártida/islas); los ocho territorios de la Ley 1532 **posibles** |
| 10/05/1895 (corte) | 1895 observación | 26/26 observación exacta (+ Martín García, sin estado, solo en la observación) |
| 1895 (año) | — | 18/26; Capital y Buenos Aires con tramos desde 10-V-1895 |

Separación pedida: **continuidad administrativa** (estados del catálogo, sin cambio), **atribución censal retrospectiva** (grupos con `aplicabilidad`, `noAcredita: frontera_historica`) y **delimitación documentada** (ninguna: no se creó geometría). Que 20 de 22 grupos pasaran las condiciones temporales no se usó como validación: con la regla de vecindad solo 11 se sostienen en enero de 1880.

## 4. Pilotos A, B, C, E y caso 1776

| Piloto | Antes (E18) | Después (E19) |
|---|---|---|
| A · Sancti Spíritu | s02: vigente; 1529/1530 sin consulta anual | 1526 ausente (futuro); 1527 inicio (mes citado 1527-05); 1528 cierta; 1529 transición (abandono); 1530 ausente con `terminado_antes_de_la_consulta` |
| B · Santa Fe | Rango 1651–1660 de la escena: ambas ubicaciones | Una identidad; 1650 solo Cayastá; 1651–1660 dos ubicaciones (vieja en transición); 1661 solo la actual; arco TR solo con el énfasis del traslado y dentro de su intervalo |
| B · Ibatín/La Toma | Escena 1685 | 1684 solo Ibatín; 1685 ambas (Ibatín en transición), sin día inventado; 1686 solo La Toma |
| C · 1812 | s07 usaba 1810–1815: con foco en Tucumán se veía también el marcador de Salta (batalla de 1813); ningún glifo de batalla (sin clasificación en los datos) | s07 consulta 1812: San Lorenzo, Salta, sello e himno (1813) no se muestran como ocurridos; con foco en Tucumán (24-IX-1812) la ciudad persiste debajo (`bajoAcontecimiento`) y el glifo BT (clasificado por ID) es una insignia desplazada con guía: no ubica el campo de batalla |
| E · Solís 1516 | Encuadre sin explicación | Esquema FC «Atlántico → Estuario del Río de Solís/Plata · dirección general, no itinerario · salida por verificar» fuera de la métrica; ninguna ciudad colonial; Núñez del Prado y Aguirre sin flecha (no clasificados por E19-VR) |

Hallazgo adicional sobre E18 (corregido por la consulta común): s03 (fecha de estado 1550) mostraba ciudades hasta 1660 y s04 (2-III-1561) mostraba Córdoba, Salta, Jujuy o Buenos Aires, porque la capa de ciudades usaba el rango narrativo y no la fecha de estado.

**Caso 1776 — diagnóstico.** La captura pública de E18-S mostraba Gaboto (Sancti Spíritu) y Santa Fe la Vieja porque la compilación pública no lleva `territorios/historicos.json` y el visor caía al comportamiento anterior: `settlementsFor` (`story/layers.ts`) acumula los destinos de **todos** los acontecimientos de fundación anteriores como ciudades «earlier», sin vigencia. En revisión no ocurría (la capa E18 ya filtraba). **Corrección:** sin capa histórica no se muestran ciudades heredadas (un marcador de fundación sin vigencia verificable no es una ciudad activa) y se conservan los acontecimientos ya ocurridos de la escena; con la capa, s05 consulta 1-VIII-1776: sin Sancti Spíritu ni Santa Fe la Vieja (ausencias con motivo `terminado_antes_de_la_consulta`), Santa Fe en su ubicación actual. La semántica de vigencia se corrigió además en el dominio: un fin no registrado es **continuidad sin clasificar**, nunca «hasta hoy». Pendiente fuera de mi propiedad: el encuadre de cámara `withSettlementFrames` (`story/scenes.ts`) sigue usando la lista acumulada.

## 5. Matriz anual inicial

`research/e19/evidencia/matriz-anual.ts` (desde `frontend/`: `npx vite-node ../research/e19/evidencia/matriz-anual.ts [-- --check]`) escribe `matriz-anual.json`: para cada año 1516–2026, la consulta (período), el resultado administrativo (portador, entidades con atribución y sin ella con motivo y tramos), las transiciones del catálogo que tocan el año y las de ubicaciones, ciudades (estado, vigencia, continuidad, clase), sedes, conexiones, sin ubicar y ausencias agrupadas por motivo.

| Resumen (511 años) | Años |
|---|---:|
| Con atribución parcial aplicable | 133 (todo 1862–1994) |
| Fuera del catálogo administrativo | 378 |
| Con transiciones internas registradas | 61 |
| Con ciudades | 480 |
| Sin ninguna representación espacial (con motivo) | 31 (1516–1526 y 1530–1549) |

Lectura: E18 dibujaba un marco completo en 48 años; E19 da a cada año 1862–1994 una representación por entidad con motivos para lo faltante. Fuera de 1862–1994 la ausencia administrativa es explícita (`fuera_del_alcance_verificado`); las ciudades posteriores a su fundación figuran con continuidad sin clasificar.

## 6. Capturas

`research/e19/evidencia/capturas-tanda1/` (script `capturar.mjs`, informes `e19-informe.json` y `e18-informe.json`): 20 casos E19 (pilotos A–E y 1776, con consultas directas `&fecha=`) y 11 casos E18 (solo enlaces de escena: E18 no tiene consulta directa), cada uno en 1366×850, 390×844 y 360×640 (93 imágenes). Cero errores de página y cero desbordes horizontales en ambos.

| Caso (escritorio) | E18 (`HEAD`) | E19 |
|---|---|---|
| 1880 capitalización (`h33-capital`) | Sin atribución, sin sedes | 1869 referencia condicionada, 9 grupos; sede de Buenos Aires en transición |
| 1884 (s14) | Sin atribución, sin sedes | 1895 referencia condicionada, 6 grupos; 7 sedes (provincias sin forma aplicable) |
| 1874 / 1878 / enero 1880 (consulta directa) | — | 16 / 11 / 11 grupos de 1869; 4 / 6 / 6 sedes |
| 1869 y 1895 (cortes) | 22 / 27 grupos | Iguales (observación exacta) |
| 1812, foco Tucumán | Marcadores Tucumán **y Salta (1813)** | Solo Tucumán, con insignia BT; ciudad debajo |
| 1776 (s05) | 5 sedes (incluía intendencias de 1782–1783 por el rango narrativo) | 3 sedes vigentes al 1-VIII-1776 (Gobernación del Río de la Plata, Virreinato, Cuyo), sin Gaboto ni Santa Fe la Vieja |
| 1516 (Solís) | Encuadre sin explicación | Esquema FC fuera del mapa |

Observaciones: el mapa móvil de 390×844 y 360×640 sigue siendo pequeño (problema previo E17/E18): en 1874 la mayoría de las sedes queda fuera del encuadre de s14; el anillo de foco preexistente alrededor de la ciudad enfocada (1812) es grande y conviene reducirlo en F4. Con `&fecha=1530` el marcador del acontecimiento de 1527 (Gaboto) sigue como énfasis de la escena s02, mientras la capa de ciudades ya no muestra Sancti Spíritu: diferencia legítima de énfasis, documentada.

## 7. Pruebas y controles

| Control | Resultado |
|---|---|
| `npm run typecheck` | 0 errores |
| Archivos de prueba (lista explícita por tandas de 12, `--max-workers=2`) | **69/69 archivos, 1745/1745 pruebas** (1693 de E18 + 52 `e19-*`); tras el último cambio (BT) se repitieron typecheck y los 11 archivos afectados (203/203) |
| `estados:check`, `estados:tiempos:check`, `jurisdicciones:check`, `territorios:check` | Correctos |
| `sync:check` (`ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`) | Correcto (17 archivos) |
| Matriz anual `--check` | Correcta (511 años) |

No ejecuté `publish:check` ni inspectores (no toqué publicación).

## 8. Hashes editoriales

303/303 IDs iguales. **Una** unidad cambia de hash: `component:estados` `701f46ba9c67… → f90af78352a3…` (nuevo campo `aplicabilidad` en `estados.json` y nuevo `inputsSha256` de la base de jurisdicciones en `tiempos.json`). `story.json`, `eventos.json`, `camara.json` y `scenes.ts` **sin cambios**: las huellas protegidas de `estados-tiempos.test.ts` no requieren actualización. `component:jurisdicciones` sin cambios (geometrías idénticas). `territorios/historicos.json` no es unidad editorial.

## 9. Pendientes y necesidades de los especialistas

1. **Continuidad urbana** (H1/H2): clasificar el fin de las 10 ciudades con `continuidad_documentada` (fuente + fecha de constatación) o `terminacion`; hoy figuran como «continuidad sin clasificar». Puntos de La Rioja, Catamarca, San Luis, Paraná, Concepción del Uruguay, Asunción, Potosí, Lima y Santiago de Chile.
2. **Sedes** (H3/H4): fechas de sede por fase (Gobernación del Tucumán y traslado a Salta; virreinato; Confederación; capital bonaerense tras 1880, hoy solo «en transición» por la Ley 1029).
3. **Aplicabilidad geométrica** (H5/H6 y especialista de jurisdicciones): fuentes de **continuidad geométrica** de límites para ampliar referencias (`ampliar_hasta`, contrato previsto, no implementado) y cambios de límite interprovinciales no catalogados (la regla actual solo ve cambios de estatus del catálogo). Validar Santa Fe/Chaco 1872–1884, Puna 1899–1900, Capital 1887.
4. **Chaco, Patagonia y capitalización**: siguen como faltantes/incertidumbres documentadas: Chaco territorio (1872) y Patagonia (1878) sin geometría propia; fecha efectiva de la cesión de 1880.
5. **Después de 1994**: el catálogo administrativo termina en 1994; ampliar estados (H6) o mantener el vacío explicado.
6. **Fuera de mi propiedad**: `story/scenes.ts › withSettlementFrames` (encuadre con la lista acumulada antigua); `story/layers.ts › settlementsFor` (sigue acumulando; el visor ya lo filtra); clasificación `history.kind` de batallas en los datos narrativos (hoy la suple `ACONTECIMIENTOS_BT`); componente público de capas históricas (F5) — la corrección pública de 1776 está cubierta por prueba, no por una compilación pública real; `Drawer.tsx` («Mapa y notas»).
7. **F4 pendiente**: anillo de foco preexistente demasiado grande; densidad y tamaño del mapa en móvil; leyenda completa por prioridad en un panel.
8. **Integración siguiente**: propuestas `1516-1600`, `1601-1775`, `1862-1913`, `1914-2026` ya entregadas (no integradas en esta tanda), H3/H4 en curso; traducirlas al formato §8 del contrato.

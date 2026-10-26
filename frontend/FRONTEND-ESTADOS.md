# Catálogo de estados históricos (R2-C · E1)

Base de datos y validadores para que la cronología consulte, más adelante (E2), el estado político-administrativo de una fecha. **No resuelve fechas ni dibuja nada**: no hay resolutor, no se tocó el mapa ni las 54 escenas.

## Archivos

| Archivo | Rol |
|---|---|
| `content/estados.base.json` | Fuente editable: entidades, cambios, estados, relaciones y conflictos. |
| `content/jurisdicciones.base.json` | Fuente ÚNICA de normas, limitaciones y observaciones por corte (B1). El catálogo las referencia; no tiene un segundo catálogo de normas. |
| `scripts/lib/estados.mjs` | Funciones puras: fechas, validadores y generación del documento. |
| `scripts/build-estados.mjs` | `npm run estados` genera; `npm run estados:check` valida y verifica que lo publicado coincide. |
| `public/data/estados/estados.json` | Documento generado (`component:estados`). **Bloqueado para publicación.** |
| `tests/estados.test.ts` | Contrato, validadores, casos negativos y compuerta. |

## Contrato

- **Entidad** (`tiposEntidad`): `jurisdiccion`, `lugar`, `region_presencia`, `capa_tematica`. Un solo catálogo admite también estados sin geometría, lugares documentados y capas temáticas; no hay motores paralelos.
- **Cambio**: fecha, norma(s), tipo (`creacion`, `extincion`, `estatus`, `extension`, `nominal`), efecto geométrico (`ninguno_declarado`, `extension_declarada`, `no_evaluado`) y, para cada entidad cuya condición cambia, la continuidad geométrica declarada (`declarada_por_norma`, `no_acreditada`, `ninguna`). Un cambio de condición **no** implica un cambio de geometría y la continuidad administrativa **no** implica una continuidad geométrica.
- **Fecha**: `dia`, `mes`, `anio`, `intervalo` (con `candidatas`), `anterior_a`, `posterior_a`, `sin_dato`, siempre con certeza. Una fecha en conflicto abierto es un intervalo con candidatas, nunca un día artificial.
- **Estado**: entidad, condición, vigencia (`desde`/`hasta` = un cambio, o apertura declarada), certeza de **existencia**, **condición** y **límites**, fuentes con localizador, organización (creada por ley / organizada), control efectivo (`no_evaluado` o evidencias con fuentes) y derechos.
- **Geometría** (derivada, no escrita a mano): cada regla de la tabla de atribuciones que cae con certeza dentro de un estado se enlaza como `observacion` en la fecha del censo, con una `ventana` de referencia condicionada: el tramo cierto del estado. La ventana global de una pantalla la calcula E2 intersectando las ventanas de todas las entidades visibles. Nunca es una frontera acreditada.
- **Conflictos**: contradicciones documentadas (fechas, extensión, nombre, norma), con versiones y fuentes; no se corrigen en silencio.

## Qué validan los controles

Intervalos incompatibles; cadenas de estados sin hueco, solape ni creación o extinción sin respaldo; cambios de estatus sin norma; fuentes ausentes o insuficientes (la certeza no supera lo que permiten las fuentes y un estado no es más cierto que su observación más débil); fechas legales contradictorias; uso anacrónico de condiciones, entidades y nombres; geometrías censales usadas como fronteras; referencias no publicables; continuidad geométrica asumida; coherencia con cada regla de la tabla de B1; fuentes de control que existan en los acontecimientos; retenciones editoriales.

## Publicación

El documento declara la licencia pendiente del insumo censal en `portadores` y lleva `derechos.publicable:false`: la compuerta lo rechaza por ambos motivos. Nada se aprueba sin una decisión humana y el registro de aprobaciones no se modifica.

# Fechas estructuradas de la cronología (R2-C · E3)

Registro verificable de la **fecha de consulta** de cada entrada de la cronología, para que el resolutor (E2) elija el estado político-administrativo sin interpretar textos como «1880–1884» ni usar el comienzo de un intervalo. **No resuelve estados, no toca el visor ni la narrativa.**

| Archivo | Rol |
|---|---|
| `content/estados-tiempos.base.json` | Fuente editable: una entrada por escena, corte censal, acontecimiento, hito cultural y epílogo. |
| `scripts/lib/estadosTiempos.mjs` (+ `.d.mts`) | Validador, generación y lista de revisión humana. |
| `scripts/build-estados-tiempos.mjs` | `npm run estados:tiempos` genera; `estados:tiempos:check` valida y compara; `--revision` imprime la lista para revisión humana (`--todas` incluye el nivel bajo). |
| `public/data/estados/tiempos.json` | Documento generado (`role: state_dates`), parte del componente `estados` (**bloqueado**). |
| `tests/estados-tiempos.test.ts` | Cobertura, criterios, intervalos, retenciones, 1982, epílogo, narrativa intacta y compatibilidad con E1. |

## Contrato (H0)

Clave = identificador de la entrada: `scene:<id>`, `event:<clave>` (también los 3 hitos culturales: incompatibilidad con H0, que decía `cultural:…`, porque el adaptador de la cronología ya los identifica como `event:<clave>`), `census:corte-AAAA`, `epilogo:malvinas-2026`.

- `modo: 'estado'` → `fechaDeEstado` (`dia|mes|anio|intervalo`, con `certeza` y, en intervalos, `semantica:'incertidumbre'`: *el estado debe valer en todo el rango*), `criterio`, `fuente`, `justificacion`, `geometria: 'permitida'|'suprimida'` (+ `motivoSuprimida`).
- `modo: 'sin_estado'` → `motivo` (`prehispanico_sin_politica`, `escena_documental_sin_efecto_territorial`, `capa_cultural`, `epilogo_editorial`); sin fecha ni geometría.
- Criterios: `dia_del_acontecimiento`, `fecha_de_norma`, `corte_censal`, `inicio_de_la_escena`, `fin_de_la_escena`, `lectura_representativa` (exige motivo de revisión).
- Campos aditivos opcionales (E2 puede ignorarlos): `fechaNarrativa.desde/hasta`, `conflicto` (id del catálogo), `retenido`, `concepto`, `marcador`.
- La fecha de consulta nunca se infiere de `date.display`, de `dateLine` ni del orden de las escenas; cada una es un dato editorial con su fuente. Las escenas conservan su intervalo narrativo; los acontecimientos tienen su fecha propia sin alterar la histórica de la escena.
- Cobertura actual: 212 entradas = 54 escenas + 10 cortes + 144 acontecimientos + 3 hitos culturales + 1 epílogo; 204 con estado, 8 sin estado, 19 con geometría suprimida (guerra de 1982, ventana derivada del catálogo: 1982-04-02 → 1982-06-14), 5 lecturas representativas, 3 acontecimientos retenidos, 5 con conflicto de fechas.
- `inputsSha256` registra story, eventos, cámara, metadata de censos, tabla de atribuciones y catálogo: si la narrativa cambia, `estados:tiempos:check` falla hasta revisar las fechas.

## Campo `plano` en el catálogo

Cada condición del vocabulario de `estados.base.json` declara `plano` (ver «H1-FIX» más abajo para la semántica definitiva). Se valida y llega a `estados.json`.

## Epílogo 2026 y el cierre de Malvinas (decisión editorial pendiente)

El epílogo «El recorrido continúa» es una entrada `sin_estado / epilogo_editorial` con rótulo 2026: no crea ni hereda un estado territorial ni geometría.

`malvinas-10` contiene `6E:p2026-ar` (2026-01-03) y `6E:p2026-uk` (2026-09-15). El deseo editorial es que el último hito histórico de Malvinas sea 2025 y que 2026 quede para el epílogo. Con el contrato actual un rótulo 2025 en `malvinas-10` **no es coherente**: lo rechazan dos reglas (el año no pertenece a la escena, que solo cubre 2026, y es anterior a sus acontecimientos). Se conserva la fecha válida (2026) y no se tocó `story.json` ni `eventos.json`. Alternativas para decidir:

1. **Dejar `malvinas-10` en 2026** y el epílogo como hito aparte (recomendado; sin cambios).
2. **Mover los dos acontecimientos de 2026 al epílogo**: cambia la pertenencia de acontecimientos a escenas (`eventos.json`), no sus fechas; E4/revisión editorial.
3. **Rotular 2025** reescribiendo la `dateLine` de la escena («2025–2026») y re-aprobando su unidad: requiere cambios en `story.json`/correcciones y, en el registro de E3, que el intervalo narrativo incluya 2025 y que el marcador reconozca (`reconoceEventosPosteriores`) los acontecimientos de 2026.

El rótulo del riel proviene hoy de `shortYear(dateLine)` en `Rail.tsx`; E4 tendría que leer el `marcador` de este documento.

## Revisión humana

`npm run estados:tiempos -- --revision` (o `node scripts/build-estados-tiempos.mjs --revision`) lista las lecturas representativas y decisiones editoriales (nivel alto: s07, s12, s13, s14, s15, s16) y los saltos de orden narrativo (informados, no corregidos). Consecuencia conocida: con fechas inciertas (Ley 1532, CABA 1880, fin de la Zona Militar) hay escenas sin marco completo; E2 devolverá ausencia, no un estado inventado.

# H1-FIX · corrección semántica y temporal previa a E4

Tras la auditoría H1 (E2 + E3). No cambia entidades, estados, fuentes, certezas, cambios ni el alcance de E1; no toca la narrativa ni la geometría.

## 1. Planos: qué afirma una condición

| `plano` | Significa | Condiciones |
|---|---|---|
| `jurisdiccion_nominal` | Organización político-administrativa por norma (provincia, territorio nacional, capital, gobernación…). Es lo que la norma establece, no control. | provincia, territorio_nacional, capital_federal, ciudad_autonoma, zona_militar, espacio_atribuido_por_norma, gobernacion, virreinato, intendencia, provincia_autonoma |
| `nacional_sin_organizacion` (**nuevo**) | Una norma declara el espacio nacional sin organizarlo (Ley 28, 1862). **No es** jurisdicción organizada, **no es** una reclamación frente a otro Estado y **no** acredita control. | espacio_nacional_sin_organizar |
| `reclamacion` | Pretensión de soberanía frente a otro Estado. | espacio_reclamado (Antártida e islas) |
| `organizacion_interna` | Parte de otra entidad. | parte_de_otra_entidad |
| `sin_atribucion` | Sin atribución estatal o sin datos de organización. | sin_atribucion, sin_organizacion_estatal, asentamiento, presencia_documentada, tematica |

El **control efectivo** no es un plano de la condición: se registra aparte, como evidencia con fuentes (`control`), y estos siete estados lo dejan `no_evaluado`. La categoría `territorio_reclamado` de la tabla B1 («Espacio reclamado o sin organización») no se reinterpreta ni se usa para inferir el plano.

Siete casos examinados (todos con fuente constitutiva `ley-28-1862`, ficha oficial, certeza baja, control `no_evaluado`; ninguna fuente documenta una pretensión frente a un tercero): `E-chaco-1` (hasta Ley 576, 1872), `E-formosa-1`, `E-misiones-1`, `E-la-pampa-1`, `E-tierra-del-fuego-1`, `E-chubut-1` (hasta Ley 1532, 1884) y `E-patagonia-1` (hasta Ley 954, 1878). Pasan de `reclamacion` a `nacional_sin_organizacion`. Las únicas condiciones `reclamacion` son las de la Antártida e islas del Atlántico Sur. El validador rechaza ambas confusiones.

**Para E2 (Codex)** — el contrato H0 §7 se amplía con un plano, y el fallback `POR_DEFECTO` deja de ser válido:
- `Plano` suma `'nacional_sin_organizacion'`; `catalogo.ts`: lista `planos` y `espacio_nacional_sin_organizar → 'nacional_sin_organizacion'`.
- `EntidadEnFecha.planos` suma `nacionalSinOrganizacion: boolean` (`reclamacion` ya no es verdadero para estos siete). La ficha y la leyenda no deben llamarlos «reclamados» ni «administrados».
- Sin ese ajuste `estados-resolver.test.ts` no carga («Condición sin plano H0»). El parche verificado (95/95 pruebas de E2 y `tsc` sin errores sobre una copia) está en el informe H1-FIX.

## 2. Duración narrativa frente a incertidumbre

Un intervalo de `fechaDeEstado` expresa **solo** que no se sabe qué día es, y declara su causa en `incertidumbre.causa`: `conflicto_documental` (exige `conflicto` del catálogo), `transcripcion_discrepante`, `fecha_no_verificada`, `operativo_censal` (estas dos últimas, solo cortes censales). Una duración (batalla, ocupación, guerra) se conserva aparte —`duracion` del acontecimiento, `intervaloNarrativo` de la escena— y la consulta apunta a un día documentado:

- Nuevo criterio `inicio_del_acontecimiento` (exige `duracion` = la que declara el acontecimiento; consulta su primer día). Aplicado a la ocupación de 1806 (25-06), la defensa de 1807 (05-07), Georgias del Sur (03-04-1982), Goose Green (28-05-1982), el tramo final de la guerra (11-06-1982) y la consulta de 2013 (10-03). Las fechas históricas de `eventos.json` no cambian.
- `malvinas-07` (`inicio_de_la_escena`): 1982-04-03, alta; respaldado por su primer acontecimiento fechado (Georgias, 3 de abril). La guerra completa sigue siendo su intervalo narrativo. Geometría suprimida (sin cambios).
- Intervalos que se mantienen, con su causa: Ley 1532 (s14, s15, evento), Ley 14.408, `ret:ley-947-1878` (4 o 5), censo 1960 (no verificado) y los intervalos de censo 1869/1947 y `qc-antes-censo`, que vienen de la tabla de atribuciones (H0 los admite).
- El validador rechaza: un intervalo sin causa; un intervalo que copia el intervalo narrativo o la `duracion`; un intervalo con criterio de punto (`inicio_*`/`fin_*`); `dia_del_acontecimiento` para un acontecimiento cuya fecha es un rango; una justificación que describe una duración como incertidumbre.
- E2: `CriterioFecha` suma `'inicio_del_acontecimiento'` y las entradas pueden traer `incertidumbre` y `duracion` (opcionales, solo informativas; el resolutor no necesita leerlas).

## 3. Cierre del alcance (1994)

Causa: `tramoDeEstado` (E1) trataba el cierre del alcance como un cambio y calculaba «día anterior a la primera fecha posible de fin», con lo que los 25 estados vigentes al cierre terminaban el 30-12-1994 (y 114 fechas derivadas, incluidas las ventanas de referencia). El cierre no es un cambio: el estado vale hasta el último día del alcance, **inclusive**. Cerrar con un cambio sigue terminando el día anterior. No se amplió ningún estado ni el alcance. Excepción documentada: `E-ciudad-de-buenos-aires-3` (art. 129) puede empezar hasta el 10-01-1995, así que su tramo cierto queda vacío.

# R2-C / E4 · integración del motor temporal en el atlas

Una única consulta decide el estado territorial de cada selección; mapa, atribución, leyenda, HUD y paneles consumen ese mismo resultado. No hay un segundo motor ni excepciones por escena.

## Arquitectura

| Capa | Archivo | Rol |
|---|---|---|
| Adaptador puro (E4-A) | `src/temporal/estadoAtlas.ts` | `entradaDeSeleccion` → `consultaDeEntrada` (E3) → `resolverEstado` (E2, catálogo E1) → `VistaEstado` (fecha legible, naturaleza del dibujo, entidades por plano, control aparte, fuentes no restringidas, texto «sin dibujo»). Sin E/S ni React; el resultado depende solo de (selección, documentos). |
| Carga | `src/temporal/useEstadoAtlas.ts` | Pide `estados/estados.json` y `estados/tiempos.json` una sola vez (caché por origen y función de red), indexa y deriva la vista de la selección actual. Apagado (sin red) fuera de la vista de revisión: la compilación pública no lo consulta. |
| Portador | `src/story/useAttribution.ts` | Descarga el portador elegido por el resolutor (`marco.portador.archivo`) con caché por URL y descarta respuestas tardías: nunca devuelve un documento de otro año. |
| Mapa | `StoryMap.tsx`, `map/AttributionLayer.tsx` | La atribución ya no depende de mostrar un censo: se dibuja el portador del resolutor con `data-uso` (`observacion_exacta` / `referencia_condicionada`) y `data-fecha-consulta`. Sin interpolar, sin proxy parcial, misma generalización B2-v2. |
| Presentación | `story/EstadoTerritorial.tsx`, `Hud.tsx`, `Drawer.tsx`, `CensusView.tsx`, `AttributionPanel.tsx`, `Story.tsx` | Línea del HUD (fecha consultada + naturaleza del dibujo), filas de la leyenda existente y sección en «Mapa y límites» / panel del censo. Sin paneles permanentes nuevos. |

Identificadores: los de E3 (`scene:`, `event:` —también los hitos culturales—, `census:corte-`, `epilogo:`). El acontecimiento seleccionado usa SU fecha; solo si no tuviera registro propio heredaría de su escena (nunca de la anterior).

## Qué se ve en cada caso

- **Censo directo / escena con marco** (`observacion_exacta`): se dibuja la reconstrucción del corte; fecha consultada y fecha del censo en leyenda y panel.
- **Referencia condicionada** (`referencia_condicionada`, p. ej. 1970/1980 con el censo de 1960, `malvinas-09`): se dibuja y se rotula como referencia, con ambas fechas («no es una geometría exacta de esa fecha»); el panel del censo se titula «Referencia del censo de 1960 para la fecha consultada (1970)».
- **Estado documentado sin geometría aplicable** (s12, s14, s15, s16, 1914): no se dibuja nada y se explica el motivo; permanecen base física, contorno actual y localizaciones; el estado y las fuentes siguen en el panel.
- **Fecha incierta**: el intervalo se muestra como «fecha incierta» (nunca se elige un día). El levantamiento de un censo (operativo de varios días) se muestra como duración, no como incertidumbre.
- **Sin estado** (s01, s09, malvinas-01, hitos culturales, epílogo): sin línea de estado, sin leyenda de estado, sin geometría, sin herencia.
- **Fuera de alcance** (2001, 2010, antes de 1862): leyenda con el motivo; no se extrapola.
- **1982** (19 entradas): estado y evidencia de control por separado; geometría suprimida con el motivo de E3.
- **Límites actuales**: siguen siendo una comparación secundaria. Con marco histórico se agregan solo las líneas actuales que no repiten una histórica («· hoy»); sin marco, son solo referencia.
- **Cartografía territorial local de investigación** (piloto 7T): ver «E4-D».

## Seguridad

La compilación pública no pide ni resuelve el catálogo (`enabled: __BUILD_MODE__ !== 'public' && review`) y el resolutor, además, devuelve vacío con `compilacion:'publica'`. Las fuentes restringidas o retenidas no llegan a la vista; los avisos internos (retención editorial, entrada editorial) no se muestran. No se tocó el registro de aprobaciones, la compuerta ni los scripts de publicación.

## Pendientes conocidos (siguiente bloque UX)

- El piloto 7T conserva su estructura (referencias IGN de 1782, 1820–1825 y 1852 sin vigencia documentada); ver «E4-D» para qué se muestra y qué se pospone.
- La lista de entidades del panel es larga en fechas con más de 20 entidades (queda plegada).
- El epílogo 2026 se consume correctamente como `sin_estado`, pero no es navegable: activarlo exige tocar Rail y la estructura narrativa (decisión editorial pendiente sobre 2025/2026).

# E4-D · aplicabilidad de las capas históricas

**Capas que pueden coincidir y qué las habilita**

| Capa | Se dibuja cuando | Depende de |
|---|---|---|
| Motor E1/E2/E3 + atribución B1/B2 | el resolutor devuelve `marco.aplicable` (marco completo, observación en la fecha del censo o referencia dentro de su ventana) | la fecha estructurada de la entrada; nunca de la escena anterior |
| Piloto territorial 7T (solo `vite` con `TERRITORIAL_PREVIEW_FILE`, vista local) | el plan es `supported` (vigencia geométrica documentada) o `documentary-reference` (el año de la consulta es el año del propio documento) | `src/temporal/territory.ts`; `applicableDrawings` |
| Límites actuales | el interruptor está encendido; con marco histórico solo se agregan las líneas que no repiten una histórica | el interruptor |

**Causa de la superposición.** El piloto marca como `allowEarlierReference` sus snapshots (1782, 1820–1825 y 1852; todos `referenceOnly`, sin vigencia geométrica). El proveedor 7T-B1 (anterior al motor temporal) hace que una referencia anterior persista hasta la siguiente de su serie: en el piloto real 139 de 230 selecciones recibían una referencia `earlier-reference` (1852 durante 1869, 1970…). Esa persistencia solo dice «existe un documento anterior que nadie reemplazó»; no acredita nada para la fecha consultada.

**Política.** Una capa histórica se muestra solo si hay respaldo para la fecha consultada: `supported` o `documentary-reference`. `earlier-reference` no se dibuja automáticamente. No se inventó ninguna vigencia; los archivos, fuentes y geometrías del piloto no se tocaron y el proveedor sigue planificando la referencia anterior (para una consulta documental explícita futura). La advertencia «no acredita vigencia jurídica ni control efectivo» se conserva donde la capa se muestra. Con el piloto real la única selección que dibuja es `qc-intendencias` (1782, referencia documental del año); no hay ninguna entrada con fecha de 1852. No coincide con el portador del resolutor en ninguna selección (1782 queda fuera del alcance 1862–1994).

**Prueba `fase7tb1`.** La aserción «la capa territorial se dibuja sobre un censo real de 1869 aunque su corte sea de 1820» nacía antes del motor temporal y trataba una referencia anterior como vigente. Se reemplazó por tres comprobaciones de comportamiento (el censo de 1869 no la dibuja; la de 1782 sí, con su advertencia; navegación no cronológica) y `tests/territorial-aplicabilidad.test.ts` (1852 aplica solo en 1852; ningún año de 1853 a 1994; independiente del orden). La precedencia visual entre capas se conserva (el contrato de orden de `TerritorialLayer` no cambió), pero no sustituye al control por fecha.

**`malvinas-09`.** Fecha estructurada: 1989-10-19 (primer hecho de la escena, `6E:p1989`, certeza media). Cae dentro de la ventana de los 25 grupos del portador de 1960 (hasta el 25-04-1990, víspera de la Ley 23.775). Se identifica como referencia condicionada (el censo de 1960 tiene fecha no verificada), nunca como frontera acreditada. Las islas figuran como jurisdicción nominal (`espacio_atribuido_por_norma`, sin reclamación) y la administración del Reino Unido desde 1982-06-14 es evidencia de control aparte. Las entradas de 1982 siguen con geometría suprimida. Los avisos de resolución provisional y de creación por ley solo se muestran cuando la consulta toca algo incierto, y sin repetirse.

# UX-M1 · rótulos, leyenda y móvil

- **Prioridad de rótulos** (cada nivel se coloca antes que los siguientes; uno que chocaría se descarta, nunca se encima): 1) entidades del estado histórico aplicable a la fecha; 2) lugares documentados; 3) referencias 7T aplicables a la fecha (reservan su lugar con `territorialLabelPoints`); 4) nombres actuales «· hoy», siempre últimos y solo con el interruptor. Dentro de un nivel gana el de mayor tamaño en pantalla. No hay rótulos si no hay geometría aplicable (sin portador no hay rótulos de época; las referencias anteriores no se dibujan). No se inventan topónimos: los nombres son los del catálogo, sin abreviaturas nuevas.
- **Pantallas compactas:** el umbral de tamaño baja de 80 a 34 px y se limita el número por nivel (9 históricos, 6 actuales); fuente de 9 px. Escritorio sin cambios.
- **Leyenda móvil:** las muestras de color/trazo vuelven a verse (antes `display: none`); el estado consultado puede ocupar dos líneas; las categorías de la atribución van en una línea de chips; la fecha usa la forma corta («del 1 al 16 de octubre de 1884»).
- **Táctil:** enlaces y botones de la escena con área mínima de 40 px solo en `pointer: coarse`.

# E5-A · primera ampliación visible de la evolución territorial

- **Por qué parecía poco cambiante.** (1) Solo 3 de las 54 escenas tienen marco aplicable (E2 no interpola); antes de 1862 no hay geometría del motor y el piloto 7T mostraba como máximo cinco rectángulos tenues en 1782. (2) Las categorías de la atribución (provincia, territorio, sin organización) se parecían demasiado en el azul de base. (3) El contorno actual conservaba un trazo claro y opaco incluso en los censos. Es una limitación de datos en (1) y de estilo en (2) y (3).
- **Estilo.** Más separación entre categorías (azul provincias, ocre territorios, malva jurisdicción especial, gris sin organización); con un estado histórico a la vista el contorno actual pasa a tono tenue (el interruptor «Mostrar límites actuales» sigue disponible).
- **Consulta documental explícita («Referencias de época», solo revisión local).** Tres documentos IGN ya adquiridos para 7T: 1782 (5 intendencias), 1820–1825 (6 provincias) y 1852 (dos organizaciones nominales). Se eligen a pedido, se rotulan como referencia («no frontera vigente ni control»), se dibujan con relleno suave por unidad, encuadran la vista general, retiran la reconstrucción censal mientras están a la vista y se descartan al cambiar de selección. No cambian la fecha del relato ni el estado que informa el HUD. La persistencia automática de referencias anteriores sigue desactivada (E4-D).
- **Derechos.** Los vectores IGN/ANIDA no tienen licencia de redistribución acreditada: permanecen en el archivo local externo (`TERRITORIAL_PREVIEW_FILE`), solo en `vite` de desarrollo, fuera del repositorio y de cualquier compilación pública.

# E7-P3 · ruta pública definitiva

**Qué viaja.** El catálogo de estados y las fechas de estado viajan en su PROYECCIÓN pública (`scripts/lib/estadosPublico.mjs`, pura y determinista), nunca como documento de revisión. `loadReview` la calcula una vez, de modo que inventario, hash de aprobación, composición y verificación ven los mismos bytes. La proyección quita las marcas de revisión (`derechos`, `principios`, `revision`, `retenido`, hashes internos), las normas, los títulos y las claves de los hechos con retención editorial (ids neutros `C-ret-N`, `lim-ret-N`) y las entradas de fechas retenidas; **no cambia fechas, certezas, vigencias ni cantidad de estados** (prueba de paridad sobre las 209 entradas que viajan) y **no esconde el bloqueo de derechos**: la licencia pendiente del insumo censal se conserva, de modo que `component:estados` solo se podrá aprobar cuando el autor la resuelva en la fuente (`geometria.fuente.license` de `content/jurisdicciones.base.json`; mismo bloqueo que `component:jurisdicciones`). Si la proyección no puede garantizarse (rastro de lo retenido, clave contaminada) falla cerrada: se conservan los bytes de revisión y la compuerta los rechaza.

**Qué hace el visor.** El manifiesto público declara `files.estados` solo si el componente aprobado trae ambos documentos; sin eso el visor no pide ni resuelve estados y conserva el comportamiento previo. El adaptador restituye en memoria la constante `derechos` que exige E2 (no certifica nada) y consulta con el resolutor sobre la proyección; un documento sin proyectar en una compilación pública conserva la respuesta vacía de E2. El portador solo se dibuja si su archivo viaja (`component:jurisdicciones` aprobado); si no, el estado se informa sin dibujarlo y la leyenda lo dice. Los controles y recursos de investigación (consulta documental «Referencias de época», piloto 7T, IGN/ANIDA) no existen en el bundle público.

**Verificación.** `scanLeaks` exige que los dos archivos sean proyecciones, que viajen juntos y que coincidan con el hash aprobado. `npm run publish:impedimentos` genera `PUBLICACION-IMPEDIMENTOS.md` con los impedimentos individuales (solo lectura).

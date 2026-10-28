# E13-T — Saneamiento de pruebas y preparación del expediente editorial

> Actualizado por [INFORME-E13-TC.md](INFORME-E13-TC.md): H-1 aplicado, timeout y expectativa del HUD resueltos, mecanismo de revisiones implementado (el generador ya no aborta: declara «pendiente de nueva revisión»).

Fecha: 2026-10-28. Ejecutado por Claude Sonnet 5.5 (el prompt nombraba a Codex GPT-6.1 Sol; el autor pidió hacerlo aquí con la configuración actual).
Sin cambios cartográficos, sin aprobaciones, sin retenciones levantadas, sin commit/push/despliegue. `content/aprobaciones.json` intacto
(`estado: sin_aprobaciones`, 0 aprobaciones, `declaracionPublica` vacía; sha256 `d2d5317f…cec591` antes y después). Servidores 5199, 5206, 5210 y 5211 siguen activos.

## 1. Causa y solución de cada fallo de prueba

| Prueba | Causa verificada | Tipo | Solución |
|---|---|---|---|
| `tests/publicacion.test.tsx` (la suite entera no se recolectaba: `TypeError: Cannot read properties of null (reading 'files')`) | El conjunto sintético incluye `component:limites-actuales`. Su archivo `geo/referencia/limites-provinciales-actuales.json` trae una licencia real `pending` (CC BY 2.5 AR declarada, correspondencia 3B pendiente). La compuerta lo rechazaba con razón: «marcador de contenido de revisión /"pending"/ … licencia pendiente o incompleta». `evaluate` daba `ok:false`, `build()` devolvía `null` y `out!.files` explotaba al cargar el módulo. El fixture sintético (`scripts/testing/publication-fixture.mjs`) neutraliza `pending` solo en `sources/layers/periods/census/geo/base`, y no en `geo/referencia/`. | Defecto del fixture de pruebas (no de la compuerta) | `scripts/testing/publication-fixture.mjs`: se agregó `|| path.startsWith('geo/referencia/')` a la lista de archivos que el fixture reescribe **en memoria o en la carpeta temporal**. Los datos reales siguen `pending` y la compuerta real sigue rechazando ese componente (ver §6). |
| `tests/app.test.tsx` › «sólo carga el contexto y el corte solicitado» | Expectativa vieja: esperaba `[1869, 1914]`. El «contexto» que carga hoy la aplicación es el contorno contemporáneo de referencia `geo/censos/2010.geojson` (base 2010). Lo afirman, y pasan, `fase6j` (líneas 415-417) y `fase6h` (586-591), más `src/history/model.ts:47` (`CURRENT_REFERENCE_LAYER_ID = 'division-censal-2010'`). Registro de red real de `#p=corte-1914`: `…/geo/censos/2010.geojson`, `…/geo/censos/1914.geojson`. | Expectativa obsoleta, comportamiento aceptado | `toEqual(['geo/censos/1914.geojson','geo/censos/2010.geojson'])`: sigue siendo igualdad exacta de dos archivos; nunca otro corte. |
| `tests/fase6m.test.tsx` › «la leyenda declara las categorías distintas…» | La leyenda vigente dice «Contorno actual (referencia aproximada, base 2010): no es frontera de época» (`Story.tsx:642`); la prueba buscaba `contorno actual \(referencia\)`. El texto de base 2010 coincide con `Drawer.tsx:203,221` y con la advertencia del archivo de referencia. | Expectativa obsoleta | Expresión regular más estricta: `/contorno actual \(referencia aproximada, base 2010\)/i`. |

Al poder cargar por primera vez la suite de publicación aparecieron tres expectativas que llevaban tiempo ocultas por el fallo anterior:

| Prueba | Causa | Solución |
|---|---|---|
| «54 escenas, 144 acontecimientos … y 3 componentes» | `COMPONENTS` define hoy seis (R2-B1/E1 sumaron `jurisdicciones`, `matriz-estatus`, `estados`, `base-geografica`; comentarios en `publication.mjs:71-110`). | Se afirma la lista exacta de los seis ids (más estricta que el conteo `3`). |
| «un acontecimiento con una ficha de fuente desalineada (6K/6L)…» | E9-D corrigió la identidad de la ficha `6C:S04` (`cautela: «Identidad corregida…»`): 0 fichas `malformed` en el catálogo, por lo que `event:6C:sancti-spiritu-1527` ya no tiene problemas. Persisten 6 acontecimientos con problemas, entre ellos `event:5D:pacto-flores-1859` (ficha ausente `6S:S47`). | Mismo comportamiento verificado sobre `pacto-flores-1859`: problema `ausente o desalineada: 6S:S47`, rechazado con «problema pendiente…»; umbral `≥ 6`. |
| «propiedad: 40 subconjuntos aleatorios…» | **Defecto real**, abierto: ver H-1 abajo. | **No se corrigió** (decisión del autor). |

### H-1 — Defecto real encontrado: relación compartida entre acontecimientos (sin corregir)
`narrative/eventos.json` guarda, dentro de `6C:santa-fe-1573` y `6C:tucuman-ibatín-1565`, un registro de relación (`history.relations[0].id`) cuyo id coincide con el de otro acontecimiento: `6R:santa-fe-old-to-current` y `6R:ibatín-to-la-toma-1685`.
Si el autor aprueba el 6C y no el 6R, la compilación publica el id y el registro de relación del acontecimiento no aprobado, y `scanLeaks` lo detecta: `narrative/eventos.json: aparece «"6R:ibatín-to-la-toma-1685"» de la unidad no aprobada` (subconjunto 6 de la semilla 20261020; reproducible).
La compuerta funciona (detectó la fuga); lo que falta es que el inventario declare la dependencia.
**Propuesta** (`propuestas/inventario-dependencia-relaciones-eventos.patch`, *no aplicada*): en `buildInventory`, `u.deps.push('event:<relación>')` cuando la relación comparte id con otro acontecimiento. Es más restrictiva, no relaja nada, y en una copia descartable hace pasar la suite de publicación completa (51/51).
**Por qué no se aplicó:** cambia qué debe aprobar el autor (el 6C pasaría a requerir su gemelo 6R) y modifica la columna `depende_de` de `docs/revision/unidades.*` y de los inventarios de E10; los hashes de las unidades no cambian (las dependencias no entran en `sha256`). El prompt prohíbe alterar el contrato de publicación para hacer pasar una prueba.

## 2. Estado final de las suites

Suite completa (`vitest run`, 53 archivos, 1480 pruebas): **1478 pasan, 2 fallan**.

| Falla | Naturaleza |
|---|---|
| `publicacion.test.tsx` › propiedad de 40 subconjuntos | H-1, defecto real abierto (la prueba conserva todas sus aserciones). |
| `app.test.tsx` › «abre portada, enlace histórico o estación censal…» | Falló solo en la corrida completa por superar los 5 s por defecto (5,5 s) bajo carga; `app.test.tsx` aislado pasó 3 de 3 veces (23/23). Misma clase que el desfase de `fase7td` de E11-F. No se modificó. |

Antes de E13-T: `publicacion.test.tsx` no se recolectaba, y además fallaban `app.test` y `fase6m.test`. Ahora: `app.test` 23/23, `fase6m.test` 100 %, `publicacion.test.tsx` 50/51.

Comprobaciones (bash, `ATLAS_DATA_DIR=…/baseline-3b` donde corresponde), todas con código 0: `typecheck`, `sync:check` (17 archivos), `provincias:check`, `jurisdicciones:check`, `estados:check`, `estados:tiempos:check`, `geobase:check`, `events:check`, `editorial:check`, `narrative:check`, `resources:check`, `corrections:check`, `lugares:check`; `node research/e10/generar-expediente.mjs --check` (303 unidades, 16 bloques).
- `publish:check`: código 1, **BLOQUEADA** como corresponde (0 aprobaciones, `component:censos`, al menos una escena y `declaracionPublica`).
- `integracion:check` (`check-integration-7-i1.mjs`): falla por el entorno, no por el contenido: ejecuta `git rev-parse cf4f36f^{commit}` y esta copia de trabajo no conserva ese historial. Tampoco es una regresión de este trabajo.
- Comprobación sintética real de publicación (`node scripts/e2e-publicacion.mjs`, sin `SHOTS_DIR` ni `REPORT_JSON`): **29 de 30**. Pasan A (el registro real bloquea `check`/`build`/`vite --mode public`) y todo B (se compila de verdad un bundle público sintético en carpeta temporal, el inspector público lo acepta y rechaza las manipulaciones; el registro real no cambia). Falla una verificación de C: espera una insignia «no aprobada» en `#h=s11`, pero `Hud.tsx` solo la muestra para escenas con corrección 6L grupo B/C y `fase7td` afirma su ausencia en las demás: expectativa obsoleta del script manual (no es parte de la suite). No se modificó.

## 3. Los cuatro textos censales (para revisión del autor)

Fuente de la comparación: el **texto anterior** es el que conserva la evidencia histórica de E9-D (`research/e9-d/evidencia/textos-propios-examinados.json`, reproduce su hash); el **texto nuevo** es el de `frontend/public/data/periods.json` (insumo `frontend/content/censos-resumenes.base.json`). Un tercer origen, el árbol de la línea base E11 (3B), coincide con E9-D. Reproducible y verificable:
`node research/e13/preparar-textos-e11f.mjs [--check]` → `evidencia/textos-e11f-para-revision.json`.
Solo cambió el campo `summary` en cada uno. `title`, `shortLabel` y `coverageNote` son idénticos a los de E9-D. Control: el texto de 1914 mantiene su hash `3e7a3d31…`.

**Esto no es una aprobación.** La confirmación del autor sobre la procedencia de los veinte textos de D03 no se aplicó al contenido nuevo. Cada registro conserva `license.status: pending`, `validation.status: in_review` y `summaryStatus: drafted`.

Campos que no cambian (los cuatro): `title` «Corte censal AAAA», `shortLabel` «AAAA» y
`coverageNote`: «Hay una capa de N divisiones censales reconstruidas retrospectivamente (CEUR-CONICET, CC BY 2.5 AR) para este corte. Se muestra rotulada como división estadística, no como jurisdicción ni control efectivo. Falta la revisión histórica humana.» (N = 291, 424, 508 y 508).

### 3.1 Corte censal 1869 (`corte-1869`, ficha D05)
- **Hash textual anterior:** `dc0f578348281caeb333af9af2714ac328a050dc4d1557aaf329237db1b45ebd`
- **Hash textual actual:** `becec499f66f72fe7a4d9ef1385824d7234d8c0a61f1bd95ba4b1dc85011afaa`
- **Texto anterior (`summary`):** El corte reúne 291 unidades cartográficas reconstruidas para tabular el censo de 1869; incluye 20 secciones de Capital Federal. Conserva unidades nominales como «Patagonia resto» y registros insulares con identificadores derivados: no prueban ocupación estatal ni límites políticos de ese año. La adaptación 3B mantiene una deformación importante de Martín García, pendiente de solución de representación; estos polígonos no se ofrecen como base para medir superficies ni como territorios indígenas.
- **Texto nuevo (`summary`):** El corte reúne 291 unidades cartográficas reconstruidas para tabular el censo de 1869; incluye 20 secciones de Capital Federal. Conserva unidades nominales como «Patagonia resto» y registros insulares con identificadores derivados: no prueban ocupación estatal ni límites políticos de ese año. La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1 (aproximada a la precisión del resto del corte); estos polígonos no se ofrecen como base para medir superficies ni como territorios indígenas.
- **Diferencia:** se retira «La adaptación 3B mantiene una deformación importante de Martín García, pendiente de solución de representación» y se incorpora «La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1 (aproximada a la precisión del resto del corte)». El resto de la oración y del texto, idéntico.
- **Relación con E11-F:** Martín García (`1869-06902`): Opción A, geometría 5B.1 simplificada a 10 m y a 4 decimales (86 posiciones; área −0,39 %).
- **Advertencias:** se conservan «no prueban ocupación estatal ni límites políticos», «no se ofrecen como base para medir superficies ni como territorios indígenas» y la nota de cobertura. Se modifica solo la mención a la deformación. Se reconoce de forma expresa una aproximación («aproximada a la precisión del resto del corte»).

### 3.2 Corte censal 1895 (`corte-1895`, ficha D06)
- **Hash textual anterior:** `c5a6f46dec538077f777aff4871ad13d80a1f096bcea7ad41a1fc597a1d13492`
- **Hash textual actual:** `4c22c04af338c1dd707b6c0d71edd87c6e0c29a5ba02431000de105b0e1f1540`
- **Texto anterior:** Se representan 424 unidades del corte de 1895. El código provincial 02 reúne 29 secciones y el registro «Martin Garcia»: esa codificación de la fuente no acredita que la isla perteneciera a Capital Federal. Se conserva también el nombre incierto «San Bernardo?» señalado por el productor. Martín García mantiene una deformación de la adaptación 3B. Nombres, códigos y formas requieren revisión por caso; no acreditan jurisdicción histórica ni permiten comparar superficies como una partición exacta.
- **Texto nuevo:** Se representan 424 unidades del corte de 1895. El código provincial 02 reúne 29 secciones y el registro «Martin Garcia»: esa codificación de la fuente no acredita que la isla perteneciera a Capital Federal. Se conserva también el nombre incierto «San Bernardo?» señalado por el productor. La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1. Nombres, códigos y formas requieren revisión por caso; no acreditan jurisdicción histórica ni permiten comparar superficies como una partición exacta.
- **Diferencia:** «Martín García mantiene una deformación de la adaptación 3B.» → «La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1.»
- **Relación con E11-F:** Martín García (`1895-02031`), Opción A.
- **Advertencias:** se conservan la advertencia de que el código 02 no acredita pertenencia a Capital Federal, el nombre incierto «San Bernardo?» y la de no comparar superficies como partición exacta. Esta versión no repite la precisión de aproximación que sí figura en 1869 (el autor puede decidir si la unifica).

### 3.3 Corte censal 1960 (`corte-1960`, ficha D09)
- **Hash textual anterior:** `ed5535ff8239d705c24e01a4a1afe072c034c02dc06a1d2bc546d2c2aa751b26`
- **Hash textual actual:** `e72d2ab6cba304b31f665c08537d0b4e2c5fd9a2478e5b1837a9389570bff1bb`
- **Texto anterior:** El corte representa 508 unidades y utiliza 21 distritos escolares para Capital Federal, según el archivo principal 2026v2 del productor; no incorpora la alternativa de secciones electorales del mismo depósito. D.E.21 y Martín García conservan deformaciones graves de la adaptación 3B y requieren una solución de representación antes de publicarse. La división estadística es retrospectiva: no establece fronteras políticas de 1960 ni autoriza mediciones de superficie o extrapolaciones a otros años.
- **Texto nuevo:** El corte representa 508 unidades y utiliza 21 distritos escolares para Capital Federal, según el archivo principal 2026v2 del productor; no incorpora la alternativa de secciones electorales del mismo depósito. D.E.21 y Martín García reciben un tratamiento distinto: Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1; D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera). La división estadística es retrospectiva: no establece fronteras políticas de 1960 ni autoriza mediciones de superficie o extrapolaciones a otros años.
- **Diferencia:** se reemplaza «conservan deformaciones graves de la adaptación 3B y requieren una solución de representación antes de publicarse» por el tratamiento distinto de cada unidad (Martín García corregida; D.E.21 sin forma dibujada, con aviso en la interfaz y aclaración de que no implica inexistencia).
- **Relación con E11-F:** Martín García (`1960-06153`), Opción A; D.E. 21 (`1960-02021`), Opción B (`geometriaOmitida` en `viewer-metadata.json`).
- **Advertencias:** se conserva «La división estadística es retrospectiva: no establece fronteras políticas de 1960…». Se elimina «antes de publicarse», que ya no describe un impedimento. Se agrega la salvedad «no significa que el distrito no existiera».

### 3.4 Corte censal 1970 (`corte-1970`, ficha D10)
- **Hash textual anterior:** `cd47365d74148e45f16dc58729197da39247b82eb9df7a3b7e4722e38579b328`
- **Hash textual actual:** `cc55c4ad70ac4230f3a960080b29cd60514869733abfedddbad2af06167260f0`
- **Texto anterior:** Se incluyen 508 unidades de la base principal de 1970 y 21 distritos escolares de Capital Federal. El archivo utilizado es Departamentos_1970, no las bases alternativas excluidas que identifica el registro de procedencia; esa selección no acredita por sí sola todos los derechos de los insumos previos del productor. D.E.21 mantiene la deformación detectada en 3B. La coincidencia de número de unidades con 1960 no demuestra que sus límites, identidades o situación administrativa sean los mismos.
- **Texto nuevo:** Se incluyen 508 unidades de la base principal de 1970 y 21 distritos escolares de Capital Federal. El archivo utilizado es Departamentos_1970, no las bases alternativas excluidas que identifica el registro de procedencia; esa selección no acredita por sí sola todos los derechos de los insumos previos del productor. D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera). La coincidencia de número de unidades con 1960 no demuestra que sus límites, identidades o situación administrativa sean los mismos.
- **Diferencia:** «D.E.21 mantiene la deformación detectada en 3B.» → «D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera).»
- **Relación con E11-F:** D.E. 21 (`1970-02021`), Opción B.
- **Advertencias:** se conservan la reserva sobre derechos de los insumos previos, la identificación de `Departamentos_1970` y la de no equiparar con 1960. Se agrega la salvedad de inexistencia.

Observación para el autor: los cuatro textos usan «D.E.21» sin espacio, y la interfaz usa «D.E. 21». Es una diferencia de estilo ya existente en 1980 y 1991; no se unificó.

## 4. Diagnóstico del expediente E10

**Qué ocurre.** `research/e10/generar-expediente.mjs` compara el hash de cada uno de los veinte objetos textuales con el que fijó E9-D (`textos-propios-examinados.json`, único consumidor de ese archivo). Si no coincide lanza `Cambió el aporte textual <id>`.
- Cuatro hashes ya no coinciden (los de §3), de modo que la generación completa **siempre** aborta en `corte-1869`.
- El script escribe `inventario-bloques.json`, `BLOQUES-DE-REVISION.md`, `decisiones-bloques.csv`, `bloques/*` e `inventario-unidades-completo.json` **antes** de validar los veinte textos. El aborto deja un expediente a medias: inventario nuevo (B08 con hashes nuevos de `component:censos` y `component:jurisdicciones`), pero `APORTES-Y-REVISIONES-CENSALES.md` y `evidencia/estado-editorial.json` quedan en la versión anterior.
- Esos dos archivos pendientes describen, por tanto, los textos históricos de E9-D. Es coherente como evidencia histórica pero no refleja el estado vigente.
- `--check` pasa porque solo compara el inventario de bloques.

**Estado actual de «pendiente de nueva revisión».** El contrato no tiene una representación explícita: el generador solo conoce «coincide» o «error». Lo que sí existe, y se conserva, es el estado de cada registro en los datos: `license.status: pending`, `validation.status: in_review`, `summaryStatus: drafted`. Por eso no se creó ningún estado nuevo ni se tocó el archivo histórico de E9-D.

**Procedimiento correcto (sin sustituir hashes ni editar E9-D):** un archivo **aditivo** de revisiones posteriores, con encadenamiento al hash histórico y decisión nominal del autor. Se implementó como propuesta y se probó en una copia descartable (`propuestas/generar-expediente-revisiones-posteriores.patch`, *no aplicada*):

| Escenario (copia descartable) | Resultado |
|---|---|
| Sin archivo de revisión | `Cambió el aporte textual corte-1869`; **no se escribe nada** (pre-vuelo) |
| Plantilla con `decisionAutor` vacía | mismo error; no se escribe nada |
| Hash manipulado en la revisión | mismo error |
| Revisión con hashes encadenados y decisión completa (simulada solo en la copia) | genera 16 bloques / 303 unidades; `--check` pasa; `APORTES…md` rotula 4 aportes como «Texto revisado tras E11-F… la evidencia E9-D no se modificó» |

El archivo de decisión exige: `reemplazaA.sha256ObjetoTextual` = hash de E9-D, `sha256ObjetoTextual` = hash vigente, `camposTextuales` que reproducen ese hash y `decisionAutor.{persona,fecha,texto}` completos. La plantilla `evidencia/textos-revisados-e11f.PLANTILLA.json` tiene la decisión en `null` y un nombre distinto al que lee el generador, de modo que **no puede aceptarse por accidente**.

## 5. Secuencia para actualizar la evidencia después de la autorización del autor

0. **Congelar los textos.** El autor lee §3. Si cambia una palabra, se edita `frontend/content/censos-resumenes.base.json` y se regenera `periods.json` con el flujo habitual; después se repite el paso 1. Cambiar el texto también cambia el hash de `component:censos`.
1. `node research/e13/preparar-textos-e11f.mjs` (regenera la plantilla con los hashes vigentes) y luego `--check`.
2. El autor completa, en una copia de la plantilla guardada como `research/e13/evidencia/textos-revisados-e11f.json`, `decisionAutor.persona`, `fecha` y `texto` de cada uno de los cuatro. Ninguna herramienta debe rellenarlos.
3. Aplicar la propuesta del generador: `patch -p1 < research/e13/propuestas/generar-expediente-revisiones-posteriores.patch` (hace `--dry-run` limpio hoy).
4. `node research/e10/generar-expediente.mjs` (generación completa) y después `… --check`. Deben cambiar únicamente `APORTES-Y-REVISIONES-CENSALES.md` y `evidencia/estado-editorial.json`; se verifica con `diff`.
5. No modificar `research/e9-d/evidencia/textos-propios-examinados.json` ni `derechos-propios-20.csv`.
6. Recién entonces, el autor registra sus aprobaciones en `content/aprobaciones.json`, sobre los hashes vigentes de `docs/revision/unidades.csv` (`component:censos` y `component:jurisdicciones` ya cambiaron; ver E11-F §hashes).
   - Los estados `license.status` y `validation.status` de los veinte textos solo se actualizan si el autor lo decide y en la medida que el contrato lo admita (D03 pide «reflejar solo el estado que el contrato admita y lo efectivamente revisado»). Esos campos no entran en el hash textual (que cubre `title`, `shortLabel`, `summary`, `coverageNote`), pero sí en el de `component:censos`.

## 6. Impedimentos restantes para una compilación pública verificable

1. **Cero aprobaciones.** Faltan `component:censos`, al menos una escena y `declaracionPublica`.
2. **`component:censos` no es aprobable con los datos reales:** 22 problemas: `layers.json` (5 registros) y `periods.json` (15 registros) con `license.status: pending`, más el marcador `"pending"`. Es decir, los veinte aportes textuales de D03 y las licencias de capa siguen pendientes de decisión del autor.
3. **Cadena de derechos de los componentes derivados de las bases 3B.** Con licencia/marcador `pending` en los datos reales: `component:jurisdicciones` (10 problemas, cinco cortes), `component:estados` (6 problemas) y `component:limites-actuales` (2). Mientras `component:censos` no pase, tampoco lo hacen los componentes que dependen de él. `component:matriz-estatus` y `component:base-geografica` no tienen problemas.
4. **Seis retenciones sin levantar:** `scene:s13`, `event:ret:ley-947-1878`, `ley-14037-1951`, `ley-23775-1990`, `event:6D:h32-conquista`, `event:6E:p1983` (E12-RC trabaja sobre ellas; no se tocó).
5. **Diez unidades con problemas técnicos distintos de las retenciones:** seis acontecimientos (`5D:pacto-flores-1859`, `6C:virreinato-1776`, `6D:h04-mayo`, `6D:h28-dos-organizaciones`, `6S:T31`, `6S:T34`: fuentes internas no publicables o ficha `6S:S47` ausente) y cuatro lugares (`lugar-barco-i/ii/iii`, `lugar-santiago-1553`). Quedan 283 de 303 unidades técnicamente aprobables.
6. **H-1** (§1): decidir si se aplica la dependencia entre acontecimientos; hasta entonces la prueba de propiedad queda en rojo y la aprobación aislada de `6C:santa-fe-1573` o `6C:tucuman-ibatín-1565` publicaría un id no aprobado.
7. **Expediente E10 a medias** (§4), hasta aplicar la secuencia de §5.
8. **Revisión humana pendiente** de `component:censos`, `component:jurisdicciones` y los cuatro textos de §3 (hashes nuevos tras E11-F).
9. **Entorno:** `integracion:check` requiere el historial git de la copia previa; fuera de alcance. Prueba manual `e2e-publicacion.mjs` (verificación C) con expectativa obsoleta de la insignia.

## Archivos

Modificados: `frontend/tests/app.test.tsx`, `frontend/tests/fase6m.test.tsx`, `frontend/tests/publicacion.test.tsx`, `frontend/scripts/testing/publication-fixture.mjs`.
Creados en `research/e13/`: `INFORME-E13-T.md`, `preparar-textos-e11f.mjs`, `evidencia/textos-e11f-para-revision.json`, `evidencia/textos-revisados-e11f.PLANTILLA.json`, `propuestas/generar-expediente-revisiones-posteriores.patch`, `propuestas/inventario-dependencia-relaciones-eventos.patch`.
No modificados: geometrías, datos, textos, `content/aprobaciones.json`, `research/e9-d/*`, `research/e10/*`, la compuerta (`publication.mjs`) ni el generador.

**Estado final: PRUEBAS Y EXPEDIENTE PREPARADOS / BLOQUEO TÉCNICO IDENTIFICADO.**

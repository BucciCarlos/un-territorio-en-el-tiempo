# E13-TC — Cierre de defectos técnicos y preparación de aprobaciones

Fecha: 2026-10-28. Ejecutado por Claude Sonnet 5.5 a pedido del autor (el prompt nombraba a Codex GPT-6.1 Sol). Parte de [INFORME-E13-T.md](INFORME-E13-T.md).
Sin cambios cartográficos, sin aprobaciones, sin retenciones levantadas, sin tocar D05–D11, sin commit/push/despliegue. `content/aprobaciones.json` intacto
(`sin_aprobaciones`, 0, `declaracionPublica` vacía; md5 `fd03b872…` antes y después). Servidores 5199, 5206, 5210 y 5211 activos.

## 1. H-1: solución y alcance de las dependencias

**Referencias exactas** (todo `narrative/eventos.json`; no hay otras, ni fuera de `events`, salvo `sceneEvents` propios de los 6R):

| Anfitrión | Campo anidado | Acontecimiento 6R nombrado |
|---|---|---|
| `event:6C:santa-fe-1573` | `history.relations[0].id` | `6R:santa-fe-old-to-current` («La mudanza gradual de Santa Fe») |
| `event:6C:tucuman-ibatín-1565` | `history.relations[0].id` | `6R:ibatín-to-la-toma-1685` («Traslado de San Miguel: Ibatín y La Toma») |

Ambos 6R son unidades legítimas (`documentado_con_reservas`, no retenidos, escenas `qc-santa-fe-traslado` y `qc-ibatin-traslado`) y comparten con el 6C el mismo registro de relación. Por eso se prefirió la **dependencia explícita** (la relación histórica se conserva).

**Corrección** (`frontend/scripts/lib/publication.mjs`, parche de E13-T aplicado sin cambios; verificado que mantiene las garantías): en `buildInventory`, un acontecimiento cuyo `history.relations[].id` coincide con la clave de **otro** acontecimiento agrega `event:<id>` a `deps`.
- Una unidad no puede publicar el id ni el registro de otra no aprobada: sin el gemelo, `evaluate` deja sin efecto la aprobación del 6C (`Aprobación sin efecto … depende de …`) y la compilación se bloquea.
- Nadie se aprueba por inferencia: aprobar el 6R no arrastra al 6C ni al revés.
- `scanLeaks` no se tocó y sigue detectando la fuga (prueba nueva lo demuestra quitando el gemelo de la evaluación).
- `publish:check` y sus requisitos no cambian; solo se exige una aprobación explícita más cuando el autor apruebe uno de los dos 6C.

**Pruebas:** nueva «H-1…» en `publicacion.test.tsx` (ambas parejas: dependencia exacta, sin gemelo → sin efecto, gemelo solo → no arrastra, ambos → compila, relación conservada, sin fugas, fuga detectada si falta el gemelo). La propiedad de 40 subconjuntos pasa. Verificación adicional fuera de la suite: 6 semillas × 40 conjuntos (155 compilables, 11 con un 6C afectado): 0 fugas.

**Efectos sobre hashes y requisitos:**
- `sha256` de las 303 unidades: **ninguno cambia** (las dependencias no entran en el hash).
- Dependencias que cambian: solo `event:6C:santa-fe-1573 → [event:6R:santa-fe-old-to-current]` y `event:6C:tucuman-ibatín-1565 → [event:6R:ibatín-to-la-toma-1685]`.
- Hash del bloque **B02** («Fundar, trasladar, organizar»): `61ae2c7e0ae2ca45d956683ccece7a498f0bef9a6ae23703e0ea66791735ec71` → `b93f311c96b733508c378d944a37b9df74a2f75997b25c26c8719b18dfd484ec`. Los demás bloques no cambian.
- Regenerados: `frontend/docs/revision/unidades.{csv,json}` (columna `depende_de`) y los archivos de E10 listados en §8.

## 2. Resultado de la suite completa
`vitest run`: **1481 de 1481** en dos corridas consecutivas (53 archivos). `typecheck` 0. Comprobaciones con código 0: `provincias`, `jurisdicciones`, `estados`, `estados:tiempos`, `geobase`, `events`, `editorial`, `narrative`, `resources`, `corrections`, `lugares` (`:check`), `sync:check`, `generar-expediente --check`. `publish:check`: código 1, BLOQUEADA, como debe. `integracion:check` sigue sin poder ejecutarse (necesita el historial git `cf4f36f`, ausente en esta copia).

**Timeout de `app.test.tsx` — causa medida, no arbitraria.** «abre portada, enlace histórico o estación censal…» monta la aplicación completa tres veces con datos reales. Sola: 2,04–2,22 s (3 de 3). Con los 53 archivos en paralelo: 4,73 y 5,12 s en dos corridas (y 5,5 s en E13-T), frente a un límite por defecto de 5 s. En la misma corrida `fase7td` «salir por la cronología…» tardó 5,19 s y falló (ya había fallado así en E11-F). No es un defecto funcional ni de datos: es saturación de CPU. Se fijó un límite explícito de 20 s **solo en esas dos pruebas**, con el comentario de la medición; no se cambió el límite global y las aserciones no se tocaron. Con el cambio: 1481/1481 en dos corridas completas.

## 3. Publicación sintética
- `publicacion.test.tsx`: 52/52.
- `scripts/e2e-publicacion.mjs` (bundle público real en carpeta temporal, Chrome, `BASE_URL=http://127.0.0.1:5206/`): **31 de 31**. Registro real: `check`, `build` y `vite --mode public` bloquean; registro sintético: se compila y el inspector público acepta, y rechaza las tres manipulaciones. Registro real intacto.
- **HUD:** el comportamiento vigente es intencional (7T-D, `Hud.tsx:259`; afirmado por `fase7td` y `fase6m`): la declaración general «Vista local de revisión · contenido provisional» aparece una vez en la barra superior y la insignia específica solo en escenas con borrador pendiente o excluidas (6L grupo B/C). La expectativa del script («cada escena rotulada como no aprobada», probada en `s11`) estaba obsoleta. Ahora verifica que `s11` no repite insignia y que `s05` (grupo B) muestra «BORRADOR PENDIENTE · NO APROBADA».

## 4. Cuatro textos censales actuales y hashes (para revisión del autor)
Texto anterior = el de la evidencia E9-D (reproduce su hash); texto nuevo = `periods.json` vigente. **No están aprobados**: siguen `license.status: pending`, `validation.status: in_review`. La confirmación de procedencia de D03 no se tomó como aprobación del contenido nuevo. Detalle completo y reproducible: `node research/e13/preparar-textos-e11f.mjs [--check]` → `evidencia/textos-e11f-para-revision.json`. Texto anterior completo de cada uno: ver E13-T §3.

### corte-1869 (ficha D05) — Relación con E11-F: Martín García `1869-06902`, opción A: geometría 5B.1 simplificada (86 posiciones, área −0,39 %)
- Hash anterior (E9-D): `dc0f578348281caeb333af9af2714ac328a050dc4d1557aaf329237db1b45ebd`
- Hash actual: `becec499f66f72fe7a4d9ef1385824d7234d8c0a61f1bd95ba4b1dc85011afaa`
- Campos modificados: `summary` (`title` «Corte censal 1869», `shortLabel` «1869» y `coverageNote` no cambian).
- **Texto nuevo completo (`summary`):** El corte reúne 291 unidades cartográficas reconstruidas para tabular el censo de 1869; incluye 20 secciones de Capital Federal. Conserva unidades nominales como «Patagonia resto» y registros insulares con identificadores derivados: no prueban ocupación estatal ni límites políticos de ese año. La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1 (aproximada a la precisión del resto del corte); estos polígonos no se ofrecen como base para medir superficies ni como territorios indígenas.
- **Retirado:** «La adaptación 3B mantiene una deformación importante de Martín García, pendiente de solución de representación; estos polígonos no se ofrecen como base para medir superficies ni como territorios indígenas.»
- **Incorporado:** «La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1 (aproximada a la precisión del resto del corte); estos polígonos no se ofrecen como base para medir superficies ni como territorios indígenas.»

### corte-1895 (ficha D06) — Relación con E11-F: Martín García `1895-02031`, opción A
- Hash anterior (E9-D): `c5a6f46dec538077f777aff4871ad13d80a1f096bcea7ad41a1fc597a1d13492`
- Hash actual: `4c22c04af338c1dd707b6c0d71edd87c6e0c29a5ba02431000de105b0e1f1540`
- Campos modificados: `summary` (`title` «Corte censal 1895», `shortLabel` «1895» y `coverageNote` no cambian).
- **Texto nuevo completo (`summary`):** Se representan 424 unidades del corte de 1895. El código provincial 02 reúne 29 secciones y el registro «Martin Garcia»: esa codificación de la fuente no acredita que la isla perteneciera a Capital Federal. Se conserva también el nombre incierto «San Bernardo?» señalado por el productor. La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1. Nombres, códigos y formas requieren revisión por caso; no acreditan jurisdicción histórica ni permiten comparar superficies como una partición exacta.
- **Retirado:** «Martín García mantiene una deformación de la adaptación 3B.»
- **Incorporado:** «La isla Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1.»

### corte-1960 (ficha D09) — Relación con E11-F: Martín García `1960-06153` (A) y D.E. 21 `1960-02021` (B), opción A + B: D.E. 21 sin forma dibujada, con registro y aviso
- Hash anterior (E9-D): `ed5535ff8239d705c24e01a4a1afe072c034c02dc06a1d2bc546d2c2aa751b26`
- Hash actual: `e72d2ab6cba304b31f665c08537d0b4e2c5fd9a2478e5b1837a9389570bff1bb`
- Campos modificados: `summary` (`title` «Corte censal 1960», `shortLabel` «1960» y `coverageNote` no cambian).
- **Texto nuevo completo (`summary`):** El corte representa 508 unidades y utiliza 21 distritos escolares para Capital Federal, según el archivo principal 2026v2 del productor; no incorpora la alternativa de secciones electorales del mismo depósito. D.E.21 y Martín García reciben un tratamiento distinto: Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1; D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera). La división estadística es retrospectiva: no establece fronteras políticas de 1960 ni autoriza mediciones de superficie o extrapolaciones a otros años.
- **Retirado:** «D.E.21 y Martín García conservan deformaciones graves de la adaptación 3B y requieren una solución de representación antes de publicarse.»
- **Incorporado:** «D.E.21 y Martín García reciben un tratamiento distinto: Martín García se dibuja con una geometría corregida localmente a partir de la base 5B.1; D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera).»

### corte-1970 (ficha D10) — Relación con E11-F: D.E. 21 `1970-02021`, opción B: sin forma dibujada, con registro y aviso
- Hash anterior (E9-D): `cd47365d74148e45f16dc58729197da39247b82eb9df7a3b7e4722e38579b328`
- Hash actual: `cc55c4ad70ac4230f3a960080b29cd60514869733abfedddbad2af06167260f0`
- Campos modificados: `summary` (`title` «Corte censal 1970», `shortLabel` «1970» y `coverageNote` no cambian).
- **Texto nuevo completo (`summary`):** Se incluyen 508 unidades de la base principal de 1970 y 21 distritos escolares de Capital Federal. El archivo utilizado es Departamentos_1970, no las bases alternativas excluidas que identifica el registro de procedencia; esa selección no acredita por sí sola todos los derechos de los insumos previos del productor. D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera). La coincidencia de número de unidades con 1960 no demuestra que sus límites, identidades o situación administrativa sean los mismos.
- **Retirado:** «D.E.21 mantiene la deformación detectada en 3B.»
- **Incorporado:** «D.E.21 conserva su registro, pero el mapa no dibuja su forma, porque la adaptación 3B la deformó gravemente (se informa en la interfaz; no significa que el distrito no existiera).»

## 5. Mecanismo y procedimiento para actualizar la evidencia
**Mecanismo implementado** (`research/e10/generar-expediente.mjs`, a partir del parche de E13-T). `textos-propios-examinados.json` (E9-D) no se modifica nunca. Cada uno de los 20 aportes se clasifica en:
- `vigente`: su hash coincide con E9-D.
- `revisado`: existe una revisión posterior **válida**.
- `pendiente`: cambió y no hay revisión válida. El expediente lo declara «PENDIENTE DE NUEVA REVISIÓN DEL AUTOR» (en `APORTES-Y-REVISIONES-CENSALES.md` y en `estado-editorial.json › aportesTextuales`) y no hereda ninguna aceptación.

Una revisión es válida solo si (`research/e13/evidencia/textos-revisados-e11f.json`): `id` de la unidad; `reemplazaA.sha256ObjetoTextual` = hash histórico E9-D; `sha256ObjetoTextual` = hash vigente y coincide con `camposTextuales`; y `decisionAutor` con `persona`, `fecha`, `texto` y `decision` = `acepto-nueva-version`. La validación se hace **antes de escribir** nada. `--estricto` hace fallar la generación mientras quede algún aporte pendiente (para ejecutarlo justo antes de registrar aprobaciones). Probado en copia descartable: plantilla vacía → 4 pendientes; decisión con otro valor → pendiente; hash manipulado → pendiente; revisión completa simulada → 0 pendientes y `--estricto` pasa.

**Estado real hoy:** no existe `textos-revisados-e11f.json` (solo `…PLANTILLA.json`, con la decisión en `null` y nombre que el generador no lee). `estado-editorial.json`: `revisadosTrasE9D: []`, 4 pendientes. No se ejecutó el paso de aceptación ni se registró ninguna decisión.

**Secuencia cuando el autor apruebe:**
1. Congelar los textos de §4. Si cambia una palabra: editar `frontend/content/censos-resumenes.base.json`, regenerar (`npm run sync`/flujo habitual) y repetir desde el paso 2 (cambian los hashes de los textos y de `component:censos`).
2. `node research/e13/preparar-textos-e11f.mjs` y luego `--check` (actualiza la plantilla con los hashes vigentes).
3. El autor copia la plantilla a `research/e13/evidencia/textos-revisados-e11f.json` y completa de su puño `persona`, `fecha`, `texto` y `decision: "acepto-nueva-version"` en cada texto que acepte (los no aceptados quedan sin completar y siguen pendientes).
4. `node research/e10/generar-expediente.mjs` y luego `--check`. Verificar con `diff` que solo cambian `APORTES-Y-REVISIONES-CENSALES.md` y `evidencia/estado-editorial.json`, y que `aportesTextuales.pendientesDeNuevaRevision` quedó vacío.
5. `node research/e10/generar-expediente.mjs --estricto` (debe pasar). No tocar `research/e9-d/*`.
6. Recién entonces el autor registra sus aprobaciones sobre los hashes vigentes de `docs/revision/unidades.csv`.

## 6. Derechos pendientes: clasificación individual
Diagnóstico reproducible y de solo lectura: `node research/e13/diagnosticar-derechos.mjs [--check]` → `evidencia/derechos-pendientes.json` (40 incidencias del validador real: 22 de `component:censos` y 18 de los derivados). **No se cambió ningún estado de licencia ni de validación.**

| Clase | Incidencias | Detalle | Decisión humana que falta |
|---|---|---|---|
| **A. Textos de síntesis elaborados para el proyecto (cortes)** | 10 `license` en `periods.json`: `corte-1869 … corte-2010` | «Texto de síntesis del proyecto — derechos pendientes de ratificación del autor». No cubren la geometría (esa tiene licencia y expediente propios). | Modalidad de derechos de cada texto, atribución, personas, excepciones y fecha (E10-D03; la procedencia ya está confirmada, la licencia/modalidad no consta). Los de 1869, 1895, 1960 y 1970, además, la aprobación de su versión nueva (§4). |
| **B. Textos de períodos auxiliares** | 5 `license` en `periods.json`: `precolonial`, `colonizacion-temprana`, `virreinato`, `independencia`, `actualidad` | «Texto del proyecto — licencia por definir»; además `validation.status: pending` | Igual que A, y la revisión de registro (E10-D04). |
| **C. Ranuras auxiliares sin geometría** | 5 `license` en `layers.json`: `jurisdicciones-administrativas`, `control-territorial`, `presencia-areas-culturales`, `reclamados-disputados`, `acontecimientos` | Texto de la ranura (`dataStatus: no_data`). El propio registro aclara que **no hay cartografía de terceros por conseguir**. Además `validation.status: pending`. | Ratificar los derechos del texto de la ranura (E10-D03) y revisión de registro (D04). |
| **D. Cartografía CONICET (CC BY 2.5 AR) derivada por el atlas** | 11 `license`: `component:limites-actuales` (1), `component:jurisdicciones` (5 cortes), portadores `atribucion-1869/1895/1947/1960/1991` de `component:estados` (5) | Dicen «CC BY 2.5 AR declarada en el registro; correspondencia con los archivos 3B … pendiente(s)». **Incoherencia a notar:** las capas `division-censal-*` (misma base) ya están `verified` con «CC BY 2.5 AR»; los derivados siguen `pending`. Origen: `scripts/build-provincial-reference.mjs:78` y `frontend/content/jurisdicciones.base.json` (los portadores de estados copian la licencia de jurisdicciones; `estados.base.json` no tiene `pending`). | E10-D01 dice que, tras aceptar fundamento y atribución, el autor debe **autorizar la actualización de esos campos**. Se informa que D01 fue confirmado, pero no consta esa autorización expresa de actualización; falta también fijar el texto de atribución y su encaje con la cesión del concurso. Las reservas de terceros (INDEC/IGN/IPUMS) se conservan. |
| **E. Materiales de terceros con derechos efectivamente pendientes** | **0** en estos cuatro componentes | Fuera de ellos: 10 unidades con problemas de fuentes (fuentes internas `6C:S21/S22/S19/S20`, ficha `6S:S47` ausente, 4 lugares) y las fichas de símbolos de E8-I (p. ej. fotografía CC BY-SA 3.0, E10-D14). No se tocaron. | Las de E10-D05 (diez unidades) y E10-D12–D15. |
| **F. Marcadores del validador** | 9: `layers.json`, `periods.json`, `limites…json`, 5 archivos de jurisdicciones y `estados.json` | El regex `/"pending"/` se interpreta correctamente: marca cualquier valor `"pending"`. **Pero no depende solo de licencias:** hay **11 `validation.status: pending`** (5 ranuras y `referencia-contemporanea` en `layers.json`, con licencia IGN ya `verified`, y los 5 períodos auxiliares). Resolver las 20 licencias de `component:censos` **no basta**: los dos marcadores de censos solo caen cuando se resuelven también esos 11 estados de validación (las once revisiones de E10-D04). | Las once revisiones de D04. El contrato admite `pending`, `in_review` y `validated`; `sync-data.mjs:104-108` rechaza `validated` desde el origen; el único estado admisible sin elevar es `in_review`, que ya usan los diez cortes. |

**Modificación mínima preparada (NO aplicada):**
1. D01 → cambiar a `verified` (con `name` «CC BY 2.5 AR», `url` y atribución del autor) la licencia de los 11 derivados de la clase D, en `scripts/build-provincial-reference.mjs:78` y `frontend/content/jurisdicciones.base.json`, y regenerar (`npm run provincias`, `jurisdicciones`, `estados`). Cambiarán `component:limites-actuales`, `component:jurisdicciones` y `component:estados`.
2. D03/D04 → clases A, B y C: fijar `license` de 20 registros en `censos-resumenes.base.json`, `periods.base.json` y `layers.base.json`, y mover a `in_review` (con `reviewedBy` y fecha) los 11 estados de validación, solo si el autor lo decide y con la modalidad que elija; regenerar con `npm run sync`. Cambiará `component:censos`.
3. Nada de esto debe hacerse hasta recibir la decisión expresa; no se inventó ninguna licencia ni se declaró algo `verified`.

## 7. Impedimentos que siguen (sin cambios)
0 aprobaciones y `declaracionPublica` vacía; clases A–D y F (40 incidencias); seis retenciones (E12-RC); diez unidades con problemas de fuentes; D06–D11 sin integrar; aprobación de los cuatro textos nuevos y de `component:censos`/`component:jurisdicciones` (hashes nuevos desde E11-F).

## 8. Archivos modificados y hashes editoriales afectados
**Código y pruebas:** `frontend/scripts/lib/publication.mjs` (dependencia H-1; sha256 `c6bb57e8…f402` → `ca43b7d4…a5`), `frontend/tests/publicacion.test.tsx` (prueba H-1 y ajustes de E13-T), `frontend/tests/app.test.tsx` y `frontend/tests/fase7td.test.tsx` (límite explícito de 20 s en una prueba cada uno), `frontend/scripts/e2e-publicacion.mjs` (expectativa del HUD), `frontend/scripts/testing/publication-fixture.mjs` (E13-T).
**Expediente E10:** `research/e10/generar-expediente.mjs` (mecanismo de revisiones), y regenerados `APORTES-Y-REVISIONES-CENSALES.md`, `BLOQUES-DE-REVISION.md`, `bloques/B02.md`, `decisiones-bloques.csv`, `inventario-bloques.json`, `evidencia/estado-editorial.json`, `evidencia/inventario-unidades-completo.json`.
**Revisión:** `frontend/docs/revision/unidades.csv` y `unidades.json`.
**E13:** `research/e13/INFORME-E13-TC.md`, `diagnosticar-derechos.mjs`, `evidencia/derechos-pendientes.json`, `preparar-textos-e11f.mjs` y la plantilla (campo `decision`), `propuestas/*.patch` (ambos aplicados).
**Hashes editoriales:** sha256 de las 303 unidades: sin cambios en E13-TC. Cambian solo `depende_de` de dos eventos y el hash del bloque B02 (§1). Los de `component:censos` y `component:jurisdicciones` (E11-F) siguen vigentes: `cd3dc3d9…`, `62e07e6b…`.
**No modificados:** cartografía E11-F, datos y textos, `content/aprobaciones.json`, `research/e9-d/*`, retenciones, D05–D11.

**Estado: DEFECTOS TÉCNICOS CERRADOS / INTEGRACIÓN EDITORIAL PREPARADA SIN APROBACIONES.**

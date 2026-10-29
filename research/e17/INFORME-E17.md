# E17 — Implementación integral autónoma y preparación de producción

Fecha: 2026-10-29. Agente principal: Claude Opus 5.5 (integración, derechos, contenido verificable, QA y verificación). Subagentes: A y B (Sonnet).
**Sin commits, push, merge ni despliegue. Sin aprobaciones. Las seis retenciones siguen intactas. 303 unidades conservadas.** `content/aprobaciones.json` sin cambios (md5 `fd03b872…`, `sin_aprobaciones`). El servidor 5199 no se tocó; los servidores propios (4301 y 4311) se cerraron.

> Documento interno de proceso: no forma parte del contenido público. Se comprobó que `research/` no llega al paquete compilado (0 coincidencias de `research/e1x` en el build).

## 0. Hallazgo bloqueante: los informes E16 no están en el disco

Ninguno de los informes E16 (B1–B3, C, D1–D4, V) existe en el repositorio ni en el equipo. Los busqué en `research/`, en todo el sistema de archivos y en Descargas, por nombre y por las cadenas «E16-D1», «E16-V», etc. El encargo dice que están en `research/e10` y carpetas posteriores; no es así.

Todo lo que requiere sus **textos exactos** quedó bloqueado; no se reconstruyó ni se inventó ningún texto (§8). Sí se implementó lo que el propio encargo define de forma inequívoca o lo que se puede reproducir en el repositorio:
- los defectos P1/P2 de la interfaz;
- actores, bandera y ANIDA;
- la licencia de los textos propios;
- la asociación `p1983` ↔ `s20`.

## 1. Estado inicial y respaldo

- **Rama y HEAD:** `integracion-7-i2`, `0b2f96b9f139f5fc8d7d04ae6de9f0ca63e9a0c6`, coinciden con lo conocido.
- **Árbol de partida:** 53 entradas sin commit (E15-I y anteriores) en `evidencia/estado-git-inicial.txt`. Espacio libre: 24 GB.
- **E15-I presente:** `research/e12`, `e14`, `e15` y `contenido-editorial/fichas-retenidas.review.json`.
- **Respaldo:** `/home/bucci/respaldos/e17-20261029-004441/` (permisos 700/600, fuera del repositorio). Contiene:
  - `arbol-completo.tar.gz`, sin `node_modules` ni `dist`, con `.git`;
  - `cambios-rastreados.patch`, `modificados.tar.gz` y `no-rastreados.tar.gz`;
  - `HEAD.txt`, `status.txt` y `SHA256SUMS`.
- **Recuperación verificada:** extraído en un directorio temporal, `git status` resultó idéntico, el parche se regenera byte a byte y `diff -r` solo difiere en la caché `.git/index`. El directorio temporal se eliminó después.
- **Línea base:** `evidencia/unidades-inicial.json`, con 303 unidades, 303 ids únicos y el hash de cada una.
- **Operaciones no usadas:** `git reset`, `clean`, `stash` y `checkout`. La única reversión fue `git apply -R` de un parche **propio** sobre dos archivos que no tenían cambios previos (§4).

## 2. Subagentes y responsabilidades

La matriz de propiedad exclusiva está en [`MATRIZ-RESPONSABILIDADES.md`](MATRIZ-RESPONSABILIDADES.md).

- **A (Sonnet), interfaz y producción.** Informe: [`AGENTE-A.md`](AGENTE-A.md). Capturas «antes» y «después» en `evidencia/capturas-ui/`.
- **B (Sonnet), generadores y controles.** Informe: [`AGENTE-B.md`](AGENTE-B.md).
- **Agente principal:**
  - derechos;
  - asociación `p1983` ↔ `s20`;
  - restauración de la cita de la UNSE;
  - mensaje de fuente inexistente e identificadores técnicos en `src/bibliography/Bibliography.tsx`, propuestos por A fuera de su ámbito;
  - QA cruzada de los diffs de A y B (incluida la línea de `compose` que B tocó; ver §11);
  - integración, regeneración y verificación.

No se usaron worktrees ni ramas. No hubo dos escritores sobre un mismo archivo.

## 3. Archivos modificados por ámbito

Los archivos marcados con * ya tenían cambios sin commit de E15-I y se volvieron a modificar.

- **Interfaz (A):** `frontend/src/story/{scenes.ts, Story.tsx, Cover.tsx, Hud.tsx, Drawer.tsx, EventViews.tsx, Resources.tsx, Champions.tsx, IndigenousSites.tsx, StoryMap.tsx}`, `src/components/HistoryPanel.tsx` y `src/styles/story.css`.
  - Nuevos: `scripts/check-public-texts.{mjs,d.mts}`.
- **Bibliografía (agente principal):** `src/bibliography/Bibliography.tsx`.
- **Generadores y controles (B):**
  - `scripts/lib/history.mjs`;
  - `scripts/lib/publication.mjs`* (sección de símbolos y una línea de `compose`);
  - `src/bibliography/catalog.{mjs,d.mts}`;
  - `scripts/inspect-dist.mjs` y `scripts/sync-data.mjs`;
  - `scripts/lib/{estados,estadosTiempos,jurisdicciones}.mjs`;
  - nuevos: `scripts/lib/restricted-terms.{mjs,d.mts}` y `scripts/lib/history.d.mts`.
- **Derechos (agente principal):** `content/{periods,layers,censos-resumenes}.base.json`.
  - Derivados: `public/data/{periods,layers}.json` y `public/data/census/SYNC.json`.
- **Contenido (agente principal):**
  - `research/ampliacion-concurso/6G-direccion-narrativa/{cronologia-maestra.json*, matriz-consolidacion.csv}`;
  - `frontend/content/localizaciones.base.json`*.
- **Derivados regenerados con sus generadores:**
  - `public/data/narrative/{story,eventos}.json`*, `estados/tiempos.json`* y `localizaciones/catalogo.json`*;
  - `docs/revision/*`*, `PUBLICACION-IMPEDIMENTOS.md`*;
  - `research/e10/*`: bloques B02–B05, B07, B08, B10 y B12, inventarios y `APORTES-Y-REVISIONES-CENSALES.md`.
- **Pruebas nuevas (100 en total):**
  - `e17-ui-review` (11), `e17-ui-public` (2) y `e17-public-texts` (13);
  - `e17-b-actores` (4), `e17-b-simbolos-fuentes` (7) y `e17-b-terminos-restringidos` (63).
- **Pruebas actualizadas** (todas fijaban el estado anterior; ninguna se debilitó):
  - `fase6h`: la portada dice «6 capítulos…», con «Escena k de 41»;
  - `fase6m`: `s13` sin síntesis narrativa;
  - `fase6j`: 9 agregados por fecha;
  - `fase7fb`: el texto del mensaje de fuente inexistente;
  - `censos-e7p2`: CC BY 4.0 en los textos, sin trasladar la licencia geométrica;
  - `censos-e7p2` y `fase7pb`: el componente sigue rechazado, ahora por las revisiones pendientes;
  - `estados-tiempos`: huellas protegidas de `story.json`, `eventos.json` y `scenes.ts`;
  - `data-integrity` y `fase7b2`: el nuevo detector.
- **Scripts de esta fase:** `research/e17/aplicar-derechos.mjs` y `research/e17/aplicar-p1983-s20.py`, ambos idempotentes y con verificación.

## 4. Decisiones editoriales aplicadas

| Decisión | Aplicado | Detalle |
|---|---|---|
| E16-D4: asociar `p1983` a `s20`, sin duplicar con `malvinas-08`, conservando la retención | **Sí** | `eventRefs` de `s20` y fila de la matriz 6G con título y fuentes de E15. Sale de `malvinas-08` (agregados por fecha: 10 → 9). Sigue `condicionado` y excluido (6L grupo C). |
| E16-D3: mantener 1878 como referencia cartográfica de `s13` | **Sí, sin cambios** | Ya estaba así: estado 1878. No se movió. |
| Textos propios: CC BY 4.0, responsable Carlos Matías Bucci, asistencia de IA, exclusión de terceros | **Sí** | 25 registros: 10 períodos, 5 ranuras de capa y 10 resúmenes censales. Las 20 incidencias de licencia «texto del proyecto» de E13-TC quedan resueltas. La licencia lleva atribución, URL y las tres condiciones. No se tocó ninguna licencia de terceros. |
| Atribución de la base censal de G. M. Rodríguez (clase D, 11 registros) | **No: bloqueado** | El contrato de jurisdicciones exige `decision {por, fecha}` del autor para declarar `verified`, y la fecha de la decisión E16-C no consta en ningún documento. Se aplicó y se **revirtió** (parche propio) para no inventarla. |
| Corregir la propagación de autoridades a actores (E16-D2) | **Sí** | 27 acontecimientos 6S dejan de heredar `history.entities[].authority` (lista en `AGENTE-B.md`). Las autoridades se conservan en las entidades. Ninguna otra lista cambió. |
| Las 12 listas de actores de E16-D2 | **Bloqueado** | Faltan las listas. Además hay 27 registros afectados frente a 12 listas: falta saber cuáles reciben lista. |
| Redacciones E16-D1 (El Barco I–III y Santiago 1553) | **Bloqueado** | Falta el texto. Se conservan las de E15-I; solo se restauró la URL y la cita reales de la UNSE, que E15 había rodeado por el falso positivo ANIDA. |
| E16-D2: fundaciones, fechas, autonomías e identidades bibliográficas | **Bloqueado** | Falta el texto. |
| E16-D3: leyes 947, 14.037 y 23.775; atribuciones de `h32`; localizadores de T31/T34; Ley 14.408 ↔ decreto-ley de 1957 | **Bloqueado** | Falta el texto. Las leyes conservan la ficha propuesta de E15 bajo retención. |
| E16-D4: textos de 1973, 1831, 1833 y 1982; formulación multicausal de 1983 | **Parcial** | La formulación multicausal de 1983 ya era la de E15. Las otras cuatro: falta el texto. |
| B16: Ordenanza de Intendentes 1782/1783 | **Bloqueado** | Falta el texto aprobado. |
| Declaración pública aprobada en E16 | **Bloqueado** | Solo existe la propuesta de E10-D18. No se insertó nada en `declaracionPublica`. |
| Conservar los 4 resúmenes censales, las 4 fichas D12–D15, las 67 unidades de B09/B11/B13/B14 y el epílogo | **Sí** | Sus hashes no cambiaron, salvo `component:censos` por la licencia (§6). |

## 5. Correcciones visuales y funcionales (E16-V)

A reprodujo todos los defectos con capturas y medidas antes de corregirlos. El detalle está en `AGENTE-A.md`.

**P1**
- **Portada:** completa o desplazable con los accesos fijos al pie, en 390×844, 360×640, 820×1180 y 740×360. En pantallas apaisadas bajas el texto va a la izquierda y el mapa a la derecha.
- **Accesos visibles** en móvil.
- **Insignias de estado de revisión visibles en móvil:** antes `display:none` las ocultaba.
- **`s13`:** sin párrafo narrativo. El aviso aparece como nota rotulada «Revisión», sin jerga («Excluida. No se muestra su desarrollo…»), y el motivo va en «Información de revisión» del cajón. La retención no cambió.

**P2**
- **Capítulos:** seis cronológicos y un recorrido temático de Malvinas. «Escena k de 41» sigue el orden cronológico real; el hilo usa «Paso k de 10».
- **Navegación:** se conservan la cronológica global y la propia de Malvinas.
- **Contadores:** se calculan sobre las escenas presentes; sin hilo de Malvinas no hay botón de Malvinas.
- **Fuente inexistente:** mensaje comprensible, con énfasis visual.
- **Áreas táctiles:** ninguna por debajo de 44×44 en las medidas tomadas.
- **Rótulos de Malvinas en móvil:** sin solapamiento.
- **`s01` en pantalla baja:** sin solapamiento.

**Producción**
- Todos los textos de revisión (fases 5D/6x, «Vista local de revisión», «bloqueo editorial», «nada está aprobado», insignias, «Qué falta…», «Período 5D» → «Etapa histórica n») quedan tras `__BUILD_MODE__ !== 'public'`.
- En la edición pública se ocultan además los alias técnicos de la bibliografía.
- `scripts/check-public-texts.mjs` compila el modo público en una carpeta temporal y escanea frases internas, sin falsos positivos sobre advertencias históricas.
- Quedan como cadenas no mostradas los mensajes de validadores (§11).

## 6. Inventario y hashes

- **Inventario:** 303 → 303 unidades, 303 ids únicos, ninguna alta ni baja. Distribución por tipo idéntica: 54 escenas, 144 acontecimientos, 7 hijos, 3 símbolos, 3 hitos culturales, 26 párrafos, 36 puntos, 2 recursos, 17 lugares, 1 epílogo, 4 fichas de símbolo y 6 componentes.
- **Estados técnicos sin cambios:** 270 aprobables con reconocimientos, 21 aprobables, 6 excluidas y 6 con problemas.
- **Hashes que cambian: 32**, todos justificados. Antes, después y motivo en `evidencia/hashes-cambiados.json`:
  - 27 `event:6S:T*`: actores;
  - `event:6E:p1983`: asociación a `s20`;
  - `symbol:bandera-nacional`: recorrido bibliográfico con 6F:S02;
  - `place:lugar-barco-iii` y `place:lugar-santiago-1553`: URL y cita reales de la UNSE;
  - `component:censos`: licencias CC BY 4.0 de los textos propios.
- **Hashes sin cambio:** los cambios de interfaz no tocan contenido hasheado. `scene:s20` no cambia porque el chip de `p1983` sigue excluido.

## 7. Pruebas y controles

| Comprobación | Resultado |
|---|---|
| Suite completa (`npx vitest run --max-workers=4 --min-workers=1`) | **59/59 archivos, 1581/1581**, 156 s |
| `typecheck` | 0 |
| `provincias`, `jurisdicciones`, `estados`, `estados:tiempos`, `geobase`, `events`, `editorial`, `narrative`, `resources`, `corrections`, `lugares` `:check` | todos 0 |
| `sync:check` (`ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`) | 0 |
| `research/e10/generar-expediente.mjs --check` | 0 |
| `check-bibliography.mjs` | 0 errores (232 identidades, 288 alias) |
| Compilación ordinaria (`vite build`, a un directorio propio) | OK |
| `e2e-publicacion.mjs` (compilaciones públicas reales en carpeta temporal, registro sintético) | **31/31** |
| `check-public-texts` sobre compilación pública temporal | sin frases internas |
| `publish:check` | **BLOQUEADA (código 1), como corresponde** |

Nota: `--maxWorkers=3` falla en esta versión de vitest; usar `--max-workers=N --min-workers=1`.

## 8. Fallos y pendientes

- **Faltan los informes E16.** Todos los textos de D1–D4, B16, las 12 listas de actores y la declaración pública: ver §4.
- **Clase D (CONICET).** Falta registrar `decision {por, fecha}` documentada del autor para las 11 licencias.
- **Once revisiones `validation: pending`** (5 ranuras de capa, `referencia-contemporanea` y 5 períodos auxiliares). No se asignó revisor, fecha ni `validated`. Cada una necesita que el autor diga que revisó ese registro, con su nombre y fecha; entonces pasaría a `in_review`/`validated` con `reviewedBy`.
- **Cuatro aportes textuales censales** (1869, 1895, 1960 y 1970) siguen «pendientes de nueva revisión»: falta `research/e13/evidencia/textos-revisados-e11f.json` con la firma del autor. `generar-expediente --estricto` fallará hasta entonces.
- **Barco II y III:** faltan fichas públicas verificables de Fortuny, Christensen y Castiglione.
- **Datos con jerga interna** (los ve solo la revisión o la UI los recorta): `map.evidence` «…según 6I» en `correcciones.json`; instrucciones de redacción en `expand`/`comprehension` crudos de `story.json`; `manifest.statement`; el motivo de `s13`. Conviene corregirlos en sus fuentes (6L, 6G) con el texto aprobado.
- **Matriz 6G:** siguen referencias internas (`5c-provincializaciones`) en las filas de `h36` y `h40`, fuera de las unidades intervenidas.

## 9. Retenciones conservadas

`scene:s13`, `event:6D:h32-conquista` y `event:6E:p1983` (grupo C de 6L), y `event:ret:ley-947-1878`, `event:ret:ley-14037-1951` y `event:ret:ley-23775-1990`. Las seis siguen `denied`, con `excluida_sin_remedio`.

## 10. Lo que todavía bloquea la publicación

- 0 aprobaciones y `declaracionPublica` vacía.
- Falta aprobar `component:censos` y al menos una escena.
- **Derechos:** 20 incidencias, frente a 40 al empezar (`evidencia/derechos-pendientes-e17.json`):
  - 11 licencias CONICET de clase D;
  - 9 marcadores ligados a las 11 revisiones pendientes;
  - E13 no se alteró.
- Seis retenciones.
- Barco II y III, con problemas de fuente.
- Reconocimientos expresos en `PUBLICACION-IMPEDIMENTOS.md`: precisión y datum, derechos por componente, R2-LIC-UNESCO, períodos individuales, protección de sitios sensibles…
- **Fotografías:**
  - Macha: CC BY-SA 3.0, Nsimean; réplica de los Andes: CC BY 2.5, ALE!. Créditos conservados. La exclusión de terceros en la licencia CC BY 4.0 evita el conflicto con ShareAlike.
  - `buenos-aires-1997` tiene una restricción vigente («superseded-on-commons»): la regla pública la rechazaría si se aprobara. Hay que decidir si se reemplaza por la ficha nueva de Commons.

## 11. Riesgos y efectos secundarios

- **Actores 6S vacíos.** Los 27 acontecimientos 6S ya no muestran «Actores mencionados» hasta recibir sus listas. Es preferible a atribuir actos a autoridades anacrónicas (p. ej. «Carlos I»), pero es una pérdida visible.
- **`compose`.** B cambió una línea (`publication.mjs`) para que el paquete público lleve la ficha de 6F:S02 que el símbolo ya cita; sin eso, la composición abortaba. Revisada: no relaja ninguna compuerta.
- **Detector ANIDA.** Atrapa variantes codificadas y como identificador, y ya no marca «Humanidades» ni «anidado». Límite: el verbo «anida» suelto se marcaría. `src/domain/validate.ts` conserva el detector antiguo, más estricto y con falsos positivos posibles.
- **Composición «de costado».** En pantallas de ≤ 480 px de alto oculta «Seguir leyendo»: el texto se desplaza en su columna.
- **Cadenas en el bundle público.** Siguen las de validadores (`not_approved`, «compilación pública»), no mostradas.

## 12. Próximas acciones concretas

1. Aportar los informes E16 (B1–B3, C, D1–D4, V) con sus textos finales. Con ellos se aplican, sin investigar de nuevo: D1, D2 (incluidas las 12 listas, indicando qué acontecimientos 6S las reciben), D3, D4 (1973, 1831, 1833, 1982), B16 y la declaración pública.
2. Registrar la fecha de la decisión CONICET (D01/E16-C) para pasar las 11 licencias de clase D a `verified`. `aplicar-derechos.mjs` documenta el punto exacto.
3. Que el autor firme, registro por registro, las 11 revisiones y los 4 textos censales.
4. Aportar las fichas de Fortuny, Christensen y Castiglione.
5. Corregir en sus fuentes (6L/6G) los datos con jerga interna (§8).
6. Solo después: aprobaciones por hash en `aprobaciones.json`, declaración pública, `publish:check` y `build:public` autorizado.

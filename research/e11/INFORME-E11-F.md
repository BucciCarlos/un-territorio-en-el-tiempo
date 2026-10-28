# E11-F — Corrección cartográfica focalizada y cierre técnico de D02

Fecha: 28 de octubre de 2026. Decisión del autor: se conserva **3B** como base para Contar con Datos 2026; no se vuelve a intentar sustituirla por 5B.1. Alcance: las cinco apariciones de D.E. 21 (1960, 1970) e Isla Martín García (1869, 1895, 1960). Sin commits, push, despliegues ni cambios en `content/aprobaciones.json`. Servidores 5199, 5206, 5210 y 5211 intactos.

## Alternativa seleccionada

Es **mixta**, porque la evidencia difiere por unidad:

| Unidad | Alternativa | Motivo |
|---|---|---|
| Isla Martín García (`1869-06902`, `1895-02031`, `1960-06153`) | **A — sustitución localizada** | Es una isla sin vecinos en la capa (ninguna unidad a menos de 0,02°). La geometría 5B.1 no solapa ni deja huecos y su coste incremental es mínimo. |
| D.E. 21 (`1960-02021`, `1970-02021`) | **B — no dibujar la forma, conservar el registro** | Sustituirla por la geometría 5B.1 la solaparía con distritos vecinos de 3B: los D.E. 05 y 06 de 3B ya cubren ≈ 0,52 + 0,13 km² de sus 0,716 km² reales. Resolverlo exigiría modificar otras unidades, que el alcance prohíbe. Recortarla contra los vecinos devuelve el triángulo actual. |

## Resultados topológicos

- Martín García 5B.1 → 3B: se simplifica a 10 m y se redondea a 4 decimales (precisión de 3B): **86 posiciones** (antes 4). Área 1,809 km² frente a 1,816 km² del insumo (**−0,39 %**; 3B daba 0,925 km², −49 %). Hausdorff 12,9 m; diferencia simétrica 1,04 %. Válida; **cero solapes y cero vecinos**.
- Carriers administrativos regenerados (`geo/jurisdicciones/{1869,1895,1960}.json`): cambia **un solo grupo por corte** (Buenos Aires en 1869 y 1960; Isla Martín García en 1895), con diferencia de 0,865 km² = exactamente el área añadida. Resto de grupos, normas y atribuciones, byte a byte idénticos. Controles del generador sin cambios (1960: huecos 0, cruces 1, anidados 1; igual que antes).
- Pendientes heredados que **no** son de E11-F: el cruce La Rioja–San Juan (≈ 7.168 m²) y el grupo `1960-chaco` con geometría inválida ya existían en 3B.
- D.E. 21: sin cambios de geometría ni de carriers. Su forma sigue en `geo/censos/{1960,1970}.geojson` pero el visor no la dibuja ni la resalta; el nodo DOM de la unidad se conserva (508 por corte) sin trazado.

## Archivos modificados

- **Datos 3B (paquete operativo)**: `data/derived/fase5b/baseline-3b/layers/{1869,1895,1960}.geojson`, `viewer-metadata.json` (bytes, contador de unidades con diferencia > 5 %, nuevo campo opcional `limitacionesTecnicas.geometriaOmitida` en 1960 y 1970), `integrity.json`, `LICENCIAS.md` (cambios declarados). Script reproducible: `research/e11/reproducir/aplicar-correccion-e11f.py` (entorno shapely 2.1.2 / GEOS 3.13.1; solo escribe con `--apply`). `provenance.json` y `baseline-hashes.json` **no** se tocan: siguen registrando 3B original.
- **Sincronizados / regenerados**: `public/data/geo/censos/{1869,1895,1960}.geojson`, `public/data/census/{integrity,SYNC,viewer-metadata}.json`, `public/data/periods.json`, `public/data/geo/jurisdicciones/{1869,1895,1960}.json`, `public/data/estados/tiempos.json`.
- **Contenido**: `content/censos-resumenes.base.json` (hashes y texto de los cortes 1869, 1895, 1960, 1970).
- **Código**: `src/domain/census.ts` (tipo y `omittedGeometryIds`), `src/map/CensusLayer.tsx`, `src/story/Story.tsx`, `src/story/StoryMap.tsx`, `src/components/CensusInfo.tsx`, `src/components/UnitsPanel.tsx`. `MapCanvas.tsx` queda sin tocar: ningún módulo lo importa.
- **Documentación**: `README.md` (limitación visible), `research/e10/DECISIONES-FINALES-AUTOR.md` (tratamiento técnico de E10-D02), este informe. Regenerados por su mecanismo: `frontend/docs/revision/*`, `frontend/PUBLICACION-IMPEDIMENTOS.md`, y parcialmente `research/e10/` (ver pendientes).
- **Interfaz**: la unidad omitida sale en el listado como «forma no dibujada», su ficha muestra un aviso, y un recuadro «Unidades cuya forma no se dibuja en el mapa» aclara que el registro se conserva y que no significa que el distrito ni su población no existieran. La cámara no vuela hacia una unidad omitida.

## Rendimiento (misma metodología y umbrales que E11)

Referencia = el comparador 3B de E11 (puerto 5210); candidato = esta compilación, en loopback con gzip 9, Chrome 156 headless, rondas alternadas. Primera medición de móvil con n = 5 mostró cortes lentos incluso en cortes sin datos modificados (1947, 1991): era una **regresión propia**, porque el conjunto de unidades omitidas se recreaba en cada render y recalculaba los trazados. Se corrigió con identidad estable (`useMemo` y conjunto vacío compartido) y se **repitió**; los datos finales son los siguientes.

| Condición | Resultado frente a 3B |
|---|---|
| Escritorio 1440, local y 20 Mbit/s (n = 5) | Inicio 460 → 460 ms y 1463 → 1452 ms; cambios de corte p95 dentro de ±5 %; heap 26,5 → 26,6 MiB. **0 fallos de umbral.** |
| Móvil 390 ×4 CPU, local y 20 Mbit/s (n = 10) | Inicio 1766 → 1694 y 2488 → 2534 ms; medianas de cambio de corte equivalentes (por ejemplo 1960: 693 → 719 y 784 → 781 ms). **0 fallos de umbral.** |
| Transferencia | +4.869 bytes sin comprimir (+0,05 %) y +1.149 gzip (+0,04 %) entre las diez capas. |

Para comparar: el candidato 5B.1 de E11 fallaba 24/24 comparaciones de cambio de corte. JS de la compilación: 596,18 kB (595,25 kB en E11).

Datos crudos: no se copiaron al repositorio; viven en el espacio de trabajo temporal de la sesión.

## Pruebas

- `tsc --noEmit`: pasa. `sync:check` (con `ATLAS_DATA_DIR` = paquete 3B), `provincias:check`, `jurisdicciones:check`, `estados:check`, `estados:tiempos:check`, `geobase:check`, `events:check`: pasan. `publish:check`: **bloqueado**, como se espera (cero aprobaciones).
- Suite completa: **1427 / 1429**. Los 2 fallos y el fallo a nivel de archivo de `tests/publicacion.test.tsx` (`build()` devuelve `null`) son **preexistentes**: se reprodujeron idénticos sobre una copia del árbol sin los cambios de E11-F. Son `app.test.tsx › sólo carga el contexto y el corte solicitado`, `fase6m.test.tsx › la leyenda declara las categorías…` y esa suite de publicación. Un cuarto fallo (`fase7td`, tiempo de espera de 5 s) apareció solo bajo la carga de la suite completa y pasa en aislamiento (19/19). No se modificó ninguna prueba. Dos fallos propios iniciales se resolvieron sin tocar las pruebas: se conservó la frase «D.E.21 y Martín García» del resumen de 1960 y el nodo DOM de la unidad omitida, de modo que sigan siendo 508 unidades.
- Inspección visual con Chrome headless, 1440 y 390 px, 3B frente a E11-F: **64/64** (diez cortes con su número exacto de unidades y sin desborde; Martín García dibujada en sus tres cortes; D.E. 21 omitida con aviso, sin forma resaltada y sin desborde; sin errores JS).
- Verificación 5B.1 previa de E11 (9.585 controles y 567 verificaciones) no se repite: esta corrección no modifica 5B.1.

## Hashes afectados

| Capa | Antes | Después |
|---|---|---|
| `layers/1869.geojson` | `0a2ac3caf1cc7cb3d337376d043156ece4aebe4597e6ac86fb60fff380ccd693` | `1eb350e6ed6b9f03a7c2dfc375d401c9f6c4f465c617a484f6bafcd91c225031` |
| `layers/1895.geojson` | `a6c733b6937348a1c029897c5faa0f61e11b6c149267a93f977ce076e0c83053` | `7f3f9446253207b051151e68223a1eba643311308b41298c34516b588747bc3e` |
| `layers/1960.geojson` | `480b010c77bee84025d8bb85ae08630f1d126c6efb48579456aaa6e4846904bb` | `766c2abdb7c11d19508859972dff63420304489ab0f3281db8c5038a8164da97` |

Las otras siete capas, `viewer-metadata` de los cortes no mencionados y los demás archivos del paquete conservan sus bytes (las entradas de `integrity.json` se actualizaron para las tres capas y para el propio `viewer-metadata.json`).

| Unidad editorial | Antes | Después |
|---|---|---|
| `component:censos` | `7ebc7821d3aa4afef7db1c42caf8b2e1ec17ed364d4fe839b81af878fdfb1970` | `cd3dc3d953c60f6ad4dc84477245f570e7e3d90d2eda2e68f1009d89bdb85e4c` |
| `component:jurisdicciones` | `7aed751c19164109cf7f4dcdfb43e9b6c9d2a070a915fe8e321c12723adfb881` | `62e07e6b2a9181a3893c40de5c0851369eb2bebf4e91dffa685b1a79d2787ed3` |

Sin cambio: los otros **301** hashes del inventario (303 unidades), entre ellos `component:matriz-estatus`, `component:limites-actuales`, `component:estados` y `component:base-geografica`, escenas, acontecimientos, símbolos y epílogo. Cambiaron además cuatro aportes textuales (los resúmenes de los cortes 1869, 1895, 1960 y 1970 en `periods.json`).

## Restricciones que siguen vigentes

- D01 se mantiene como criterio aceptado (CC BY 2.5 Argentina, atribución completa, reservas de terceros); la atribución no cambia porque 5B.1 es la misma base del mismo productor. Los cambios se declaran en `baseline-3b/LICENCIAS.md`.
- Los cortes siguen siendo reconstrucciones retrospectivas, sin fronteras de época ni control efectivo. Las geometrías no sirven para medir superficies.
- No se levantó ninguna retención ni se registró ninguna aprobación.

## Qué debe revisarse antes de aprobar

1. **`component:censos` y `component:jurisdicciones`** (nuevos hashes): relectura geográfica y de derechos; en particular la sustitución de las tres geometrías de Martín García y el aviso de la forma no dibujada.
2. **Cuatro aportes textuales** (cortes 1869, 1895, 1960 y 1970) de E10-D03: las declaraciones de titularidad y la revisión E10-D04 deben hacerse sobre el texto nuevo.
3. **Expediente E10**: `research/e10/generar-expediente.mjs` se detiene en «Cambió el aporte textual corte-1869» porque `research/e9-d/evidencia/textos-propios-examinados.json` registra los hashes anteriores de esos cuatro textos. Es la protección prevista; **no se alteró esa evidencia**. Quedó regenerado hasta ese punto (`inventario-bloques.json`, `BLOQUES-DE-REVISION.md`, `decisiones-bloques.csv`, bloques, `inventario-unidades-completo.json`; B08 con nuevo hash de bloque) y **sin regenerar** `APORTES-Y-REVISIONES-CENSALES.md` y `evidencia/estado-editorial.json`. `--check` pasa (303 unidades, 16 bloques). Falta, por decisión del autor, actualizar esa evidencia y volver a correr el generador completo.

## Pendientes que realmente impiden publicar

Sin cambios respecto de E10/E11: cero aprobaciones en `content/aprobaciones.json` (incluidas `component:censos`, al menos una escena y la `declaracionPublica`), las seis retenciones y los impedimentos editoriales y de derechos documentados en `PUBLICACION-IMPEDIMENTOS.md`. La suite de composición pública (`tests/publicacion.test.tsx`) falla por una causa preexistente que conviene diagnosticar antes de la compilación pública, porque no se pudo ejecutar su cobertura de composición.

**D02 — CERRADA TÉCNICAMENTE / REQUIERE DECISIÓN ADICIONAL.** (Cerrada técnicamente: tratamiento aplicado y medido. Decisión adicional del autor: aceptar esta representación y rehacer las revisiones del punto «Qué debe revisarse».)

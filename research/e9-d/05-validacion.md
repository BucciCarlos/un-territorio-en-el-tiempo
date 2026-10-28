# E9-D — Verificaciones y límites

26 de octubre de 2026. Son controles de esta entrega documental, no una auditoría general nueva ni la aceptación de E8-I.

| Control | Resultado |
|---|---|
| `npm run typecheck` | Correcto; repetido después del último cambio TypeScript de pruebas |
| `tests/fuentes-e9d.test.ts` | **5/5**: identidad real de S04 y conflictos conservados; autoría y restricciones S06/S10; referencia Morales; defectos internos pendientes; procedencia de base física |
| `tests/censos-e7p2.test.ts` | **9/9**: derechos propios pendientes, inmutabilidad de geometría y precondiciones censales |
| `tests/fase7a.test.tsx` | **33/33**: base física y convivencia con mapas/cortes; avisos React `act(...)` en la salida, sin fallos |
| `tests/fase7fb.test.tsx` | **38/38** después de actualizar expectativas; bibliografía, hashes y negativos de publicación con fixtures sintéticos en memoria |
| `npm run events:check` | Correcto: salida determinista de los insumos de investigación |
| `npm run geobase:check` | Correcto: contrato y procedencia coherentes; 247 anillos, 31 lagos, 103 ríos, cinco rótulos y cinco recursos |
| `ATLAS_DATA_DIR=/home/bucci/Proyectos/un-territorio-en-el-tiempo-migracion-04/data/derived/fase5b/baseline-3b npm run sync:check` | Correcto, **17 archivos** verificados contra el origen correcto |
| `npm run publish:check` | **Código 1 esperado: bloqueado**. Registro vacío, componente censal no aprobado y declaración pública vacía; las seis exclusiones siguen vigentes |
| Preservación de artefactos | Doce copias 3B idénticas a baseline, base física idéntica salvo nota de referencia, relatos/fechas/eventos/relaciones intactos, registro de aprobaciones sin cambios |
| Diferencias y espacios en blanco | Revisión acotada a archivos propios; sin cambios funcionales ni escrituras sobre los archivos de Claude |

Total de pruebas focales válidas al cierre: **85** (5 + 9 + 33 + 38). Las otras suites del proyecto no se presentan como ejecutadas en E9-D.

La primera corrida conjunta produjo 80 aciertos y cinco fallos de expectativas. No se ocultaron cambiando datos históricos ni validadores:

- Tres expectativas dependían de que siguieran incompletas las fichas que E9-D corrigió: S06, Morales y S04. Se actualizaron y se añadieron defectos simulados en memoria para seguir probando el rechazo de fuentes ausentes o desalineadas.
- Una esperaba 298 unidades totales: el trabajo paralelo agregó epílogo y cuatro fichas visuales. La prueba conserva el conteo de las 298 unidades anteriores, separando los dos tipos nuevos; no certifica la integración nueva por ese mero conteo.
- Una esperaba 201 obras / 195 códigos / 256 aliases / seis identidades pendientes, cifras anteriores a E7-P2B. Se comprobó con el catálogo **previo a E9-D** que ya eran 203 / 193 / 258 / diez. Las cuatro fuentes públicas auxiliares sustituyeron a dos informes internos. Se actualizó la expectativa, sin inventar códigos ni modificar las identidades.

El catálogo bibliográfico distingue identidad pendiente de código y ficha ausente: Morales ya tiene ficha, aunque su código definitivo y los de las cuatro fuentes auxiliares no se asignaron aquí. No debe confundirse ese estado de catálogo con una declaración de derechos o un nuevo fallo de fuente inexistente.

La investigación remota produjo una descarga actual de 155.302.403 bytes, SHA-256 coincidente y **62/62 miembros** del manifiesto original verificados por lectura en memoria del ZIP. No se extrajo sobre el repositorio. Las respuestas de la API, la descarga y la consulta bibliográfica PDF se conservan fuera de Git en:

`/home/bucci/.local/share/un-territorio-en-el-tiempo-migracion-04/e9-d/consulta-20261026/`

Las consultas web a otras fuentes se identifican como representaciones rastreadas, no como descargas locales de sus originales. La evidencia pública focal está en [consultas-focales.json](evidencia/consultas-focales.json). Para Fontana se verificó la ficha/resumen, pero no se obtuvo lectura íntegra desde el DOI. Para Ley 947 se obtuvo el registro oficial de sanción, no su texto completo.

La compuerta se consultó sin crear un candidato público. Los fixtures sintéticos de pruebas verifican aislamiento y denegación por defecto; no son aprobaciones reales ni una propuesta editorial recortada. No se ejecutó `build:public`, despliegue o aprobación alguna. No se abrió, detuvo ni reinició el servidor 5199. No se hizo aceptación visual de la entrega concurrente de Claude.

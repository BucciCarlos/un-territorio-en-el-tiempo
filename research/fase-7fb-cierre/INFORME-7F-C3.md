# 7F-C3 — sincronización del retorno bibliográfico

**Resultado: listo técnicamente para revisión visual humana.** C2-01 corregido; los tres retornos que fallaban pasan. No representa aceptación editorial ni autorización de publicación.

## Base y causa demostrada

Rama `fase-7fb-cierre`, HEAD inicial `8ae5c10d48b555f0f29733109603538c277623e5`, Git inicialmente limpio. Se leyó íntegramente `INFORME-7F-C2.md`. Se consultó la evidencia Graphify guardada en `evidencias/grafo-bibliografia.txt`; el grafo ejecutable no está disponible y no se reconstruyó. El flujo se verificó directamente en `Bibliography.tsx` y `Story.tsx`.

Se ejecutaron primero únicamente los tres retornos (1440×900, 390×844 y 320×640). Fallaron en las tres resoluciones. La primera instrumentación no pudo leer el reducer por los nombres minificados; se corrigió el lector diagnóstico y se repitieron solo esos tres casos antes de tocar la aplicación. La segunda traza registró la selección React real además del DOM:

| Paso observado | Fragmento | Selección React | Escena renderizada |
| --- | --- | --- | --- |
| Entrada directa | `#h=s16` | s16 | s16 |
| Apertura LEG-001, `pushState` | `#h=s16&fuente=LEG-001` | s16 | s16 |
| Cambio de obra y escena, `popstate`/`hashchange` | `#h=s14&fuente=HIS-118` | s14 | s14 |
| Cierre: Escape o botón táctil, `replaceState` | `#h=s16` | **s14** | **s14** |
| Mismo cierre después de la corrección | `#h=s16` | **s16** | **s16** |

La traza registra el estado anterior al commit React durante los eventos y el estado final tras un frame. Antes del arreglo, después de `replaceState` no llegaba ningún evento de navegación. `Story` escucha `hashchange` y `popstate` para resolver la URL y despachar al reducer; por eso conservaba s14. No se observó un efecto que revirtiera una selección correcta: faltaba la notificación del retorno.

## Corrección y archivos

- `frontend/src/bibliography/Bibliography.tsx`: el helper de restauración conserva `replaceState` y emite un único `HashChangeEvent` con `oldURL`/`newURL` si cambió la URL. La escena procesa el fragmento mediante su listener existente; no se añade historial ni otro estado. Se conserva el destino de retorno original y la limpieza del contexto bibliográfico.
- `frontend/tests/fase7fb.test.tsx`: regresión de notificación, URL anterior/nueva, longitud de historial y foco. Falló antes del arreglo (cero eventos) y pasa después.
- `research/fase-7fb-cierre/verificar-retorno.mjs`: reproducción de los tres casos; con `HISTORY=1` verifica Atrás/Adelante, dos escenas/dos obras, foco y enlaces directos. La lectura de hooks React es instrumentación del test, sin cambios de producto.
- Este informe y `evidencias/7fc3-retorno.json`: resultados y trazas antes/después.

No se modificó `Story` ni sus reglas de navegación. No se añadieron temporizadores, recargas de aplicación, estados duplicados ni nuevas entradas para forzar la sincronización. Las aperturas directas se prueban en páginas nuevas. La consulta ampliada no necesitó ejecutar su recarga de aislamiento de fallos.

## Pruebas ejecutadas en C3

| Control | Resultado |
| --- | --- |
| Tres regresiones C2-01 antes/después | 0/3 → **3/3** |
| Nueva unitaria específica antes del arreglo | Fallo esperado: 0 eventos frente a 1 |
| `npm test -- tests/fase7fb.test.tsx --maxWorkers=1 --minWorkers=1` | **38/38**, 11,22 s; incluye las 37 anteriores y la nueva regresión |
| `verificar-fichas.mjs` sin modificar aserciones | **37/37**, cero errores de página; incluye axe en tres resoluciones |
| `HISTORY=1 node research/fase-7fb-cierre/verificar-retorno.mjs` | **18/18**, cero errores de página |
| Prefijo existente de escritorio hasta el retorno, conservado en `/tmp/7fc2-e2e-retorno.mjs` | **18/18**: hover, ratón, Tab/Enter, Escape, enlaces, foco y retorno |
| `npm run build` (incluye `tsc --noEmit`) | PASS; aviso conocido de chunk >500 kB, sin elevar límites |
| `node scripts/check-bibliography.mjs` | PASS, cero errores; 201 identidades, 195 códigos, 256 aliases |
| `git diff --check` y sintaxis del nuevo script | PASS |

Secuencia confirmada: Atrás recupera s16/LEG-001; Adelante recupera s14/HIS-118; el cierre vuelve a s16 en URL, reducer y DOM. Atrás/Adelante después del cierre mantienen la escena correcta. La entrada directa `#h=s16` y la entrada `#h=s14&fuente=HIS-118` funcionan; abrir/cerrar la fuente conserva su escena. No aparecen localizadores de otra obra. El foco regresa a la cita conectada o al acceso bibliográfico cuando la cita original se desmontó. Ratón, teclado y toque emulado pasan; lector de pantalla y dispositivo táctil reales quedan para revisión humana.

Reproducción local, con el servidor de revisión activo:

```sh
REPORT_JSON=/tmp/7fc3-retorno.json node research/fase-7fb-cierre/verificar-retorno.mjs
HISTORY=1 REPORT_JSON=/tmp/7fc3-historial.json node research/fase-7fb-cierre/verificar-retorno.mjs
BASE_URL=http://127.0.0.1:4190/ SHOTS_DIR=/tmp/7fc3-fichas REPORT_JSON=/tmp/7fc3-fichas.json node research/fase-7fb-cierre/verificar-fichas.mjs
```

No se ejecutaron los 583 E2E ni el benchmark. Los resultados completos y de rendimiento de C2 siguen siendo antecedentes, no mediciones nuevas de C3.

## Seguridad, pendientes y entrega

Ledger `frontend/content/aprobaciones.json` intacto, cero aprobaciones, SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. Fuentes, licencias, validadores editoriales, geometrías, cronología, censos y lugares indígenas sin cambios. I01/M02 y los 14 casos B/C/D continúan pendientes; publicación bloqueada por las condiciones editoriales existentes. El fallo heredado de `sync:check` no se investigó ni se volvió a ejecutar.

Bundle corregido disponible en **http://127.0.0.1:4190/#h=s16**, HTTP 200 comprobado. Se conserva la guía visual de C2; ahora su recorrido de retorno pasa. La aceptación visual corresponde al autor.

Commit local en esta rama, con autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías; identificado por `git log -1`, padre `8ae5c10`. Git limpio al terminar. Sin push, merge, despliegue ni cambios en otras ramas/worktrees.

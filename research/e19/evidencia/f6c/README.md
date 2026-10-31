# Evidencias de rendimiento F6C

El checkpoint preoptimización es `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`. El respaldo externo y la restauración se describen en `preservation.json`. Los JSON y capturas F6B se conservan como evidencia anterior; sus manifiestos no certifican los bytes nuevos de F6C.

## Instrumento y comparabilidad

`instrumento.mjs` reutiliza la medición F6B: primera trama con identidad temporal correcta (`tId`), última mutación del cuerpo (`tQuiet=max(tId,ultimaMutacion-inicio)`), espera de silencio de 120 ms que **no se suma** al resultado. La memoria principal es JSHeapUsedSize tras doble GC; no representa RAM total del navegador, GPU ni RSS. No hay perfiles CPU activos durante el benchmark principal.

`comparar.mjs <reps> <salida>` ejecuta contextos nuevos, cuatro escenarios originales, orden rotativo/invertido por repetición, caché de red desactivada, Chrome headless, DPR1 y movimiento reducido. Cada contexto realiza doce transiciones. Los estados semánticos se recogen después del tiempo y del heap. `PERF_BASES` parametriza las direcciones; los puertos por defecto son 4361(E18),4381(F6B),4385(optimizado definitivo; 4383 conserva el intermedio). `PERF_WIDTH`/`PERF_HEIGHT` seleccionan resolución; en móvil se activa emulación táctil. `PERF_SCENARIOS=atribucion,traslados` limita expresamente los controles móviles a los dos escenarios del encargo.

`resumir.py <json...>` calcula p95 agregado, p95 por contexto, mediana/IQR y un intervalo bootstrap descriptivo por bloques de contexto (2000 remuestreos, semilla fija). Los doce cambios de un contexto no se tratan como doce réplicas independientes. El intervalo no garantiza equivalencia ni sustituye el objetivo del 10 %.

Los datos/versiones E18 y E19 tienen coberturas funcionales distintas. Esto se declara junto a las cifras originales, que no se sustituyen por controles más favorables. Los datos, CSS y geometrías de F6B/optimizado sí son idénticos; `entorno-final.json` registra los hashes definitivos; `entorno.json` conserva los intermedios.

## Diagnósticos separados

- `perfil.mjs` y `*.cpuprofile`: perfil CPU anterior a la corrección, 40 transiciones por versión/escenario afectado. Sus tiempos/heap con profiler no se usan para certificar el presupuesto.
- `ciclos.mjs <salida>`: 120 transiciones por caso, memoria tras GC cada 24 cambios. Sirve para buscar crecimiento acumulativo observable; no demuestra ausencia universal de fugas.
- `memoria-carga.mjs <salida>`: mismo s14 antes/después de cargar censo 1869 y volver. Control causal de recursos residentes; no reemplaza el benchmark original ni aprueba su presupuesto.
- `diagnosticos.mjs <salida>`: navegación secuencial, recorrido anual y ráfagas de fechas; una repetición separada de los contextos principales.
- `navegar.mjs <salida>`: instrumento F6B con puertos 4385/4386; comprueba navegación, límites y paquete sintético en tres resoluciones.
- Capturas: se reutiliza `../f6b/capturar.mjs` con `ATLAS_VISUAL_BASE=http://127.0.0.1:4385/`. Las carpetas `visual/` y `visual-final/` conservan dos series de 30 capturas nuevas; las 170 originales permanecen intactas en sus rutas anteriores.

Las pruebas sintéticas usan una copia temporal y autorizaciones ficticias exclusivas del ensayo. No autorizan publicación real. El informe definitivo es `../../AGENTE-F6C.md`: 2043 pruebas aprobadas/11 omitidas/0 fallos; memoria de atribuciones por encima del objetivo en escritorio y móvil 390. No se declara E19 estable.

## Entrega definitiva

- `comparacion-final-desktop.json`, `comparacion-final-mob360.json`, `comparacion-final-mob390.json`: 192 contextos definitivos y 2304 transiciones. `rendimiento-resumen.json`: p95, variabilidad e intervalos por bloques. `comparacion-desktop.json` e `intermedia-resumen.json` conservan la primera optimización; no se mezclan con los resultados definitivos.
- `comparabilidad.json`: 18 estados observados por versión; F6B y optimizado conservan cámara, márgenes, grupos, ciudades y vínculos. E18 tiene márgenes distintos: sus cocientes son de versiones completas, no un ensayo cartográfico de igual encuadre.
- `memoria-control.mjs`: 144 cambios después de 48de calentamiento, con un solo evaluate, variantes de historial append/replace; nodos/documentos/listeners constantes, crecimiento residual compartido con E18. No demuestra ausencia universal de fugas.
- `heap-documentos.mjs` y `analizar-heap.py`: snapshots diagnósticos temporales de E18/optimizado y subgrafos JSON propios. `heap-resumen.json` conserva únicamente tamaños aproximados, copias por rol y hashes de los volcados, sin publicar los snapshots completos. No calcula dominadores ni retención exclusiva.
- `diagnosticos-final.json`: 64 transiciones secuenciales por versión, 511 estados anuales y cuatro ráfagas. Es una pasada separada, no diez repeticiones por año ni 511 inspecciones visuales.
- `vitest-final-dos-correcciones.json`, `checks-final.json`, `typecheck-final-run.json`, `build-final-run.json`, `public-synthetic-final-result.json`: validación definitiva. Los archivos anteriores se conservan como ejecuciones intermedias identificadas.
- `integridad.json`, `fuentes-congeladas.json` y `archivos-sha256.json`: identidades, retenciones, fuentes medidas y manifiesto final. Los manifiestos F6B se preservan con sus hashes históricos.

`medir-todo.py` ejecuta secuencialmente escritorio, móviles, ciclos, carga y diagnóstico anual. Los controles adicionales se ejecutaron después, también por separado:

```
node research/e19/evidencia/f6c/memoria-control.mjs /tmp/e19-f6c/memoria-control-final.json
node research/e19/evidencia/f6c/heap-documentos.mjs
python3 research/e19/evidencia/f6c/analizar-heap.py /tmp/e19-f6c/e18-final.heapsnapshot /tmp/e19-f6c/optimizado-final.heapsnapshot
node research/e19/evidencia/f6c/comparabilidad.mjs
```

Usar rutas nuevas para reproducir salidas. La carpeta de medición temporal y las copias E18/F6B deben prepararse conforme al informe; `integridad.mjs` usa el inventariador de E18 conservado en `/tmp/e19-f6b/e18/frontend/scripts/lib/publication.mjs` para contrastar los 303 IDs originales.

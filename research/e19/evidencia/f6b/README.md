# Evidencias E19-F6B

Los informes principales son `../../AGENTE-F6B.md` y `../../INFORME-E19-I.md`. Ningún ensayo sintético autoriza publicación real.

## Código, datos y pruebas

- `cobertura-303.{json,md}`: matriz exhaustiva original, evidencia y límites por unidad. `cobertura-303.py` la reconstruye desde datos/manual; `inventario-actual.json` conserva IDs/hashes de la inspección.
- `omisiones-15.{json,md}`: resolución individual de las 15 omisiones originales; `omisiones.py` contrasta con el checkpoint de recuperación.
- `publicacion-inventario.{mjs,json,md}`: 55 exclusiones heredadas, 81 actuales al individualizar visuales/expediciones, y dependencias de cada registro. `node publicacion-inventario.mjs --check` no escribe.
- `publicacion-sintetica.mjs`: construye exclusivamente en una carpeta nueva de `/tmp`; resultados inicial/v2/final conservados. No editar el registro de aprobaciones real.
- `identidades.json`, `checks.json`, `vitest-final.json`, `pruebas-resumen.json`: verificaciones actuales. Las ejecuciones intermedias se distinguen en AGENTE-F6B.

## Navegador

`capturar.mjs <carpeta nueva> puntos [filtro]` usa `ATLAS_VISUAL_BASE` y Chrome real. Reutiliza F6 y añade años explícitos, recortes de controles desplazables/opacidad y separación del padding de créditos. Las cajas globales pueden incluir espacio vacío: un aviso no sustituye el clic real.

- `visual/`: primera serie de 43 controles × tres resoluciones; no todo nombre anual equivalía al período anual.
- `visual-anual-final/`: 43 × tres con consulta anual explícita en las escenas; censos en su operativo. Antes de los últimos ajustes de disposición.
- `visual-final-ajustes/`, `visual-cierre/`, `visual-validada/`, `visual-definitiva/`: regresiones intermedias conservadas.
- `visual-entrega/`: regresiones de cinco tipos sobre la entrega final, incluidos pasos y créditos.
- `navegar.mjs` y `interaccion-actual/`: clics/teclas reales, censo, límites actuales, pasos de Malvinas y tres tipos públicos sintéticos, en tres resoluciones. Las carpetas anteriores incluyen ensayos fallidos y sus capturas; no se borraron ni se presentan como certificados finales.
- `pasos-causa.json`, `creditos-causa.json`: experimentos pareados que reprodujeron interceptores reales y comprobaron la corrección mínima.

## Rendimiento

`perf.mjs` aprovecha el instrumento F6: E18 en4361 y entrega en4381, misma resolución1366×850, Chrome headless, contextos nuevos, caché desactivada, orden alternado, memoria tras doble GC. Cualquier reproducción debe preparar ambos builds en directorios nuevos, servirlos en esos puertos propios y mantener otras pruebas/capturas finalizadas.

- `perf-e18-e19.json`: primera comparación80corridas completa; diagnóstico anual interrumpido por el defecto de dobleevento.
- `perf-e18-e19-final.json`: esas80corridas preservadas y diagnóstico anual corregido de511estados.
- `perf-e18-e19-entrega.json`: repetición principal sobre la entrega final; diagnósticos anteriores identificados, sin presentarlos como nuevas repeticiones.
- `rendimiento-resumen.json`, `rendimiento-analisis.md`, `entorno.json`: resultados, comparabilidad y límites. El caso atribución añade trabajo espacial que E18 no realizaba; no se oculta su costo.

Reproducción principal: `node research/e19/evidencia/f6b/perf.mjs 10 /tmp/medicion-nueva.json`. El modo `PERF_PRINCIPAL=1` limita la ejecución a los cuatro escenarios comparativos; `PERF_CONTINUAR=<json previo>` puede conservar los diagnósticos separados. La variable no convierte una medición anterior en una ejecución nueva.

El manifiesto `archivos-sha256.json` identifica los bytes entregados y los cambios respecto del inicio de F6B. No incluye su propia huella para evitar autorreferencia. Las170capturas originales están fuera de esta carpeta y permanecen intactas.

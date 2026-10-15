# Base segura de investigación para 6Q

Los CSV, scripts, síntesis propias, resultados y manifiestos se versionan. Las copias de terceros en `evidencias/` se conservan solo localmente: PNG derivados, PDF, OCR, HTML, catálogo y metadatos descargados no son assets con permiso de redistribución cerrado. Se versionan únicamente los dos registros propios de adquisición de esa carpeta (URL, estado y hashes). No se fuerza ninguna exclusión del `.gitignore` raíz.

Antes del commit se ejecutaron `construir_csv.py`, `validar.py` y la consulta de 1814-10-08 con las evidencias completas del directorio original. La reproducción no alteró ningún contenido. El resultado OK es de esa copia completa, no de un checkout sin descargas.

`validar.py` requiere copias locales documentales y las comprueba estrictamente: un checkout nuevo sin ellas falla por archivos ausentes. No se ha relajado ese control. Para repetirlo en otra copia, recuperar los archivos por los registros de adquisición y las referencias de fuentes, cotejar cada tamaño y SHA-256 con `manifest-evidencias.json` y ejecutar los comandos de `VALIDACIONES.md`. Algunas evidencias son derivados locales (OCR/PNG): preservarlas desde la copia original y cotejar sus hashes; no son descargas nuevas garantizadas. No ejecutar el validador incompleto sobre el manifiesto de referencia si se desea preservarlo: escribe el manifiesto y el resultado.

La ausencia de estas copias no impide consultar los seis CSV, las relaciones ni las ventanas mediante `consultar_fecha.py`; tampoco concede aprobación ni habilita geometrías. Todo permanece `publicable=false`.

Se detectó y se detuvo el staging amplio previsto al comprobar que Git habría incluido imágenes y textos de terceros. Se sustituyó por exclusiones locales a esta investigación y staging explícito. Hubo varias sesiones de herramientas abiertas en el proyecto, sin descriptores detectados sobre 6R/6S; dos comparaciones de SHA-256 antes de escribir esta nota no detectaron modificaciones concurrentes. Eso es evidencia de estabilidad durante la inspección, no certificación del estado interno de sesiones ajenas.

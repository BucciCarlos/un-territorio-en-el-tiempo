# Paquete censal — candidato corregido Fase 5B

Diez cortes de **1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010**, con **4.770 entidades**, derivados exclusivamente de los diez archivos seleccionados del depósito CONICET. Los hashes de los originales están preservados; esta carpeta conserva `original/MANIFEST.json`, pero no los SHP/DBF ni el ZIP físico. Corrección geométrica y evidencia reproducible en [FASE5B.md](FASE5B.md).

Son **divisiones estadísticas reconstruidas retrospectivamente**, no control efectivo, fronteras de época, territorios indígenas, provincias históricas exactas ni prueba de incorporación territorial. La licencia publicada por el productor no acredita toda la cadena de derechos previa; ver [LICENCIAS.md](LICENCIAS.md).

**Integración posterior y publicación condicionadas.** Mantener `in_review` / `pending_validation`; falta revisión histórica humana, decisión editorial sobre procedencia y QA del frontend. Esta fase no sincroniza activos ni despliega.

**Alcance vigente del paquete:** `data/` contiene el candidato 5B.1; la aplicación sigue sirviendo el procesamiento 3B preservado en `derived/fase5b/baseline-3b/`. Los diez GeoJSON y dos metadatos de ambos paquetes tienen hashes diferentes. [7P-E](../research/fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md) acredita la correspondencia exacta del frontend con 3B; no se sincronizó 5B.1.

## Contenido

| Ruta | Uso |
|---|---|
| `layers/*.geojson` | Diez capas corregidas; seis decimales, polígonos válidos, anillos exteriores horarios |
| `periods.json`, `layers.json`, `sources.json`, `viewer-metadata.json` | Metadatos compatibles con el contrato actual; categoría `census_division_reconstruction` |
| `provenance.json`, `integrity.json` | Cadena técnica, reservas de derechos, política, conteos, tamaños y hashes |
| `derived/validation/` | Métricas finales por entidad, componentes, intersecciones y comprobaciones |
| `derived/fase5b/` | Comparación 3B/5B, causas, regresiones, segunda regeneración, respaldo y control de alcance |
| `derived/correspondences/` | Relaciones geométricas sobre los originales; no cambios jurídicos |
| `original/` | Manifiesto de origen preservado; SHP/DBF y ZIP físicos ausentes en esta carpeta |
| `scripts/` | Procesamiento y pruebas; no cargar en el frontend |

**No publicar el directorio `data/` completo.** La lista exacta de incorporación posterior está en `FASE5B.md`; excluir originales, ZIP mixto, respaldos, experimentos, métricas de investigación y dependencias.

## Reproducción

La reproducción completa requiere los originales físicos exactos y el entorno descrito abajo. Actualmente los originales están ausentes: **no se puede repetir aquí SHP→GeoJSON con solo el manifiesto**. Las evidencias de reproducción de 5B.1 son resultados históricos conservados. No ejecutar las órdenes siguientes como una comprobación de solo lectura: generan o reescriben salidas del candidato.

Desde la raíz del proyecto, una vez restaurados/verificados los originales y con autorización para regenerar:

```sh
bash data/scripts/run_all.sh --reproduce
```

El flujo es offline, lee los originales existentes y nunca ejecuta la descarga por defecto. Reinspecciona, genera capas, correspondencias, metadatos, integridad, hoja de contacto, verificaciones y regresiones; `--reproduce` añade una segunda regeneración aislada de los diez cortes y compara hashes/métricas. Si falta el entorno, prepararlo dentro de `data/` con Python 3.12 y `requirements.txt`, y `npm ci --prefix data` (mapshaper fijado a 0.6.104). No hay instalaciones globales.

`--fetch` verifica el ZIP fijado y extrae la allowlist cuando falta `original/MANIFEST.json`. La situación actual —manifiesto presente y originales físicos ausentes— no se resuelve automáticamente con esa opción. Cualquier recuperación o descarga requiere una tarea autorizada que preserve el manifiesto y contraste los hashes; no borrarlo para forzar una descarga. Las pruebas no requieren fuentes nuevas cuando los originales exactos están disponibles.

Comprobaciones separadas:

```sh
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/07_verify.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/08_check_all.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/09_reproducibility.py
```

[Contrato](CONTRATO-DATOS.md) · [Validación](VALIDACION.md) · [Informe actual](FASE5B.md). `FASE3B.md` queda como antecedente rectificado, no como aprobación vigente.

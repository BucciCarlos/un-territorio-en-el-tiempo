# Paquete censal — candidato corregido Fase 5B

Diez cortes de **1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010**, con **4.770 entidades**, derivados exclusivamente de los diez archivos seleccionados del depósito CONICET. Originales intactos. Corrección geométrica y evidencia reproducible en [FASE5B.md](FASE5B.md).

Son **divisiones estadísticas reconstruidas retrospectivamente**, no control efectivo, fronteras de época, territorios indígenas, provincias históricas exactas ni prueba de incorporación territorial. La licencia publicada por el productor no acredita toda la cadena de derechos previa; ver [LICENCIAS.md](LICENCIAS.md).

**Integración posterior y publicación condicionadas.** Mantener `in_review` / `pending_validation`; falta revisión histórica humana, decisión editorial sobre procedencia y QA del frontend. Esta fase no sincroniza activos ni despliega.

## Contenido

| Ruta | Uso |
|---|---|
| `layers/*.geojson` | Diez capas corregidas; seis decimales, polígonos válidos, anillos exteriores horarios |
| `periods.json`, `layers.json`, `sources.json`, `viewer-metadata.json` | Metadatos compatibles con el contrato actual; categoría `census_division_reconstruction` |
| `provenance.json`, `integrity.json` | Cadena técnica, reservas de derechos, política, conteos, tamaños y hashes |
| `derived/validation/` | Métricas finales por entidad, componentes, intersecciones y comprobaciones |
| `derived/fase5b/` | Comparación 3B/5B, causas, regresiones, segunda regeneración, respaldo y control de alcance |
| `derived/correspondences/` | Relaciones geométricas sobre los originales; no cambios jurídicos |
| `original/` | Copia de origen y manifiesto, sin modificar ni publicar |
| `scripts/` | Procesamiento y pruebas; no cargar en el frontend |

**No publicar el directorio `data/` completo.** La lista exacta de incorporación posterior está en `FASE5B.md`; excluir originales, ZIP mixto, respaldos, experimentos, métricas de investigación y dependencias.

## Reproducción

Desde la raíz del proyecto, con el entorno ya preparado:

```sh
bash data/scripts/run_all.sh --reproduce
```

El flujo es offline, lee los originales existentes y nunca ejecuta la descarga por defecto. Reinspecciona, genera capas, correspondencias, metadatos, integridad, hoja de contacto, verificaciones y regresiones; `--reproduce` añade una segunda regeneración aislada de los diez cortes y compara hashes/métricas. Si falta el entorno, prepararlo dentro de `data/` con Python 3.12 y `requirements.txt`, y `npm ci --prefix data` (mapshaper fijado a 0.6.104). No hay instalaciones globales.

`--fetch` se reserva para una copia nueva sin `original/MANIFEST.json`; verifica el ZIP y extrae la allowlist. No usarlo para reemplazar originales existentes. Las pruebas no requieren descargar ni incorporar fuentes nuevas.

Comprobaciones separadas:

```sh
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/07_verify.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/08_check_all.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/09_reproducibility.py
```

[Contrato](CONTRATO-DATOS.md) · [Validación](VALIDACION.md) · [Informe actual](FASE5B.md). `FASE3B.md` queda como antecedente rectificado, no como aprobación vigente.

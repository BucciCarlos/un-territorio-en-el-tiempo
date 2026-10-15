# data/ — cartografía censal histórica (CONICET), lista para integrar

Datos web de los **diez cortes censales** de la base cartográfica de CEUR-CONICET (Rodríguez, v. 2026 v2, **CC BY 2.5 AR**), validados y documentados. Fase 3B.

> **Qué son estos datos:** divisiones censales (departamentos y equivalentes) **reconstruidas retrospectivamente** sobre el mapa actual.
> **Qué NO son:** control efectivo del Estado, territorios indígenas, fronteras de época, provincias históricas exactas ni, por sí solos, evidencia de incorporación territorial.

## Contenido

| Ruta | Qué es |
|---|---|
| `layers/{año}.geojson` | **Datos publicables.** Una capa por corte (1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010). ≈ 0,7–1,1 MB cada una (≈ 170–280 KB con gzip) |
| `periods.json` | Los 10 cortes con la forma de `HistoricalPeriod` (contrato de Fase 3A), listos para fusionar por `id` (`corte-AAAA`) |
| `layers.json` | Una capa por corte con la forma de `HistoricalLayer` (contrato 3A). `geometry.href` = `geo/censos/{año}.geojson` |
| `sources.json` | `SourceReference[]` (contrato 3A). Un solo `id`: `conicet-deptos-censales` |
| `viewer-metadata.json` | Lo que el visor puede mostrar: tipo de división, fuente, licencia, limitaciones y catálogo de advertencias de interpretación |
| `provenance.json` | Procedencia técnica: hash del zip y de cada original, parámetros, herramientas, archivos no usados a propósito |
| `integrity.json` | Conteos, tamaños (crudo y gzip) y SHA-256 de cada archivo publicable |
| `derived/correspondences/` | Correspondencias **geométricas** entre cortes consecutivos (subdivisiones, fusiones). Ver el aviso en `CONTRATO-DATOS.md` |
| `derived/validation/` | Un informe por capa (`layer_AAAA.json`), `verification_report.json` y `contact_sheet.png` |
| `derived/inspection/` | Inspección de cada shapefile original |
| `original/` | **Datos originales, sin modificar** (solo los 10 cortes autorizados y las notas del autor) + `MANIFEST.json` con sus hashes |
| `scripts/` | Procesamiento reproducible (ver abajo) |
| `CONTRATO-DATOS.md` · `LICENCIAS.md` · `VALIDACION.md` · `FASE3B.md` | Contrato, licencias, validación, informe de fase |

`original/` (136 MB) no se publica; es la copia de trabajo para reproducir. Lo publicable son `layers/` y los JSON de la raíz.

## Reproducir

```
bash data/scripts/run_all.sh
```
Necesita Python 3.12 y Node 18 (se instalan localmente en `data/.venv` y `data/node_modules`; no hay instalaciones globales) y red solo en el primer paso (descarga del zip oficial, 148 MB, con verificación de SHA-256). Pasos:

| Script | Hace |
|---|---|
| `01_fetch_source.py` | Descarga, verifica y extrae **solo** los 10 cortes autorizados. No extrae IPUMS, INDEC 2022 ni las secciones de Capital Federal |
| `02_inspect_original.py` | Inspecciona geometrías y atributos del original |
| `03_build_layers.py` | Genera las capas (simplificación topológica, validación, informes) |
| `04_correspondences.py` | Correspondencias geométricas entre cortes |
| `05_build_metadata.py` | `periods/layers/sources/viewer-metadata/provenance.json` |
| `06_integrity.py` | `integrity.json` |
| `07_verify.py` | **500 verificaciones**; termina con código 1 si falla alguna |

El resultado es determinista: reejecutar da capas con el mismo hash.

## Uso mínimo

```js
const periods = await (await fetch('data/periods.json')).json();
const layer   = await (await fetch('data/layers/1947.geojson')).json();
// cada Feature: properties.id, nombre, prov_cod, prov_nombre_actual, flags …
```
Mostrar siempre la fuente, la licencia y al menos las advertencias esenciales (`viewer-metadata.json`). El frontend de Fase 3A ya reorienta los anillos para d3-geo (`rewindForD3`); las capas vienen con el exterior en sentido horario, que es lo que d3 espera.

## Estado
Capas **técnicamente validadas** (`validation.status = in_review`, `dataStatus = pending_validation` en el contrato 3A). **Falta la revisión histórica humana** antes de marcarlas como validadas. Ver `FASE3B.md`.

# Validación — Fase 5B

La versión vigente es **5B.1**. No aprueba publicación ni revisión histórica humana. Los detalles, metodología, casos y pendientes están en [FASE5B.md](FASE5B.md).

## Resultado técnico

- Diez cortes y **4.770 entidades**; mismos IDs/atributos históricos de 3B; Montecarlo 1947 nominalmente excluido y documentado.
- **0 geometrías inválidas**; WGS84 longitud/latitud, exteriores horarios, hasta seis decimales en todas las posiciones. El grid no representa exactitud histórica.
- Componentes útiles **6,905 → 6,905**, con cobertura comprobada por componente. No se sustituyen por un saldo nacional.
- Cambio de área máximo por entidad **0.412261 %**, diferencia simétrica máxima **1.890076 %**. Las 55 incidencias >5 % de 3B quedan por debajo de 0.002410 %.
- Diagnóstico de límites pequeños en LAEA local: máximo 0.070402 m. Desplazamiento muestreado en grandes: máximo 499.367868 m; no es una cota continua ni precisión de la fuente.
- **No se afirma cero solapamientos.** Pares >1 m² recalculados y localizados en los informes; no hay recortes arbitrarios. Los conflictos residuales se aceptan como excepción visual documentada, no como partición exacta para medición.
- No nuevos huecos cerrados >1 m² sin homólogo en la fuente. La deriva de borde de huecos heredados se clasifica y prueba por separado: cobertura mutua >=98 %, diferencia simétrica <=2 % y Hausdorff local <=2 m; quedan inventariados expansión y relleno, sin declararlos cero ni una reparación histórica. Se documenta Santa Cruz y las pérdidas/ganancias costeras por separado.

| Corte | Registros fuente → salida | Componentes | MB crudo | MB gzip9 | Posiciones | Pares >1 m² |
|---|---:|---:|---:|---:|---:|---:|
| 1869 | 291 → 291 | 424 → 424 | 3.363 | 1.000 | 137,843 | 0 |
| 1895 | 424 → 424 | 556 → 556 | 3.924 | 1.167 | 159,820 | 0 |
| 1914 | 454 → 454 | 588 → 588 | 4.015 | 1.189 | 163,273 | 0 |
| 1947 | 483 → 482 | 731 → 731 | 4.980 | 1.514 | 203,200 | 1 |
| 1960 | 508 → 508 | 755 → 755 | 5.259 | 1.601 | 214,971 | 1 |
| 1970 | 508 → 508 | 756 → 756 | 5.264 | 1.602 | 215,174 | 1 |
| 1980 | 519 → 519 | 767 → 767 | 5.241 | 1.591 | 214,080 | 1 |
| 1991 | 524 → 524 | 771 → 771 | 5.210 | 1.581 | 212,716 | 1 |
| 2001 | 533 → 533 | 781 → 781 | 5.319 | 1.615 | 217,175 | 1 |
| 2010 | 527 → 527 | 776 → 776 | 5.310 | 1.612 | 216,890 | 1 |

## Comprobaciones ejecutadas

`02_inspect_original.py`, `03_build_layers.py`, `04_correspondences.py`, `05_build_metadata.py`, `06_integrity.py`, `render_contact.py`, `07_verify.py`, `08_check_all.py`, `09_reproducibility.py`, `10_trace_cause.py` y comparación visual focalizada.

**567 verificaciones + 9585 regresiones, 0 fallas.** Segunda generación de diez capas con hashes/métricas/topología idénticos: **True**. Los originales seleccionados se verifican contra su manifiesto y la línea base; no se reextrajeron. Hash/tamaño/gzip de metadatos, capas y correspondencias se comprueban completos. [Evidencia de regresiones](derived/fase5b/regresiones.json), [reproducción](derived/fase5b/reproducibility.json).

## Límites pendientes

Reconstrucción retrospectiva sobre base moderna, unidades nominales/artificiales, categorías y códigos no equivalentes entre cortes, geometría nominal de Montecarlo inutilizable, cadena de derechos previa parcial, revisión histórica humana, decisiones editoriales, QA de frontend y rendimiento real. El permiso publicado por el productor no aprueba esos aspectos. Mantener `in_review` y `pending_validation`. No presentar estas divisiones como control, frontera de época o expansión.

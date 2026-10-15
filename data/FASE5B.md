# Fase 5B — Corrección del paquete censal

Versión **5B.1**, 14/10/2026. **Candidato corregido para integración posterior; publicación condicionada.** No se aprueba revisión histórica humana ni despliegue. Escrituras exclusivamente en `data/`; originales intactos, frontend y research sin sincronizar.

## 1. Causas comprobadas

Se leyeron íntegros dictamen, topología e incidencias de 4B, contrato/validación 3B y sus scripts. La reproducción aislada de 1960 (`scripts/10_trace_cause.py`, [causas](derived/fase5b/causes.json)) confirma que snap mueve **cero vértices** de D.E. 21 (fila 504, `02021`) y Martín García (fila 506, `06153`). Visvalingam a 500 m y exportación a cuatro decimales las deja en triángulos de cuatro posiciones, con pérdidas de 91,2273 % y 49,0819 %. `keep-shapes` evita desaparición, no deformación. La regla restauradora `<50 %` no alcanza a Martín García, que conserva alrededor de 50,92 % de su superficie; D.E.21 tampoco supera el mínimo de 1 km² de restauración.

## 2. Corrección derivada de la fuente

Cada componente original conserva su identificador de entidad y se procesa en la misma red topológica. **Componentes <=25 km²: intervalo 0**, conserva vértices salvo snap/redondeo. Los restantes parten de **200 m**, reducidos por cuatro cuando una entidad incumple controles; tras reiteraciones se fija 0 si hace falta. Los arcos compartidos usan el menor intervalo de sus componentes (implementación mapshaper 0.6.104 examinada). El umbral de 25 km² cubre las unidades deformadas de hasta ~18 km² y protege islas pequeñas en todas las provincias; no es una precisión histórica.

Presupuesto de revisión para este atlas visual: cambio neto de área <=1 %, diferencia simétrica <=2 %, cobertura >=98 % por componente de al menos 1 m², y diagnóstico de desplazamiento muestreado <=500 m para unidades grandes. En unidades <=25 km² se controla Hausdorff GEOS de límites en LAEA local <=2 m, para detectar cambios por importación/snap/grid. Son criterios de conservación respecto de esta fuente, no garantía historiográfica ni topográfica. El diagnóstico muestreado no certifica un máximo continuo de todos los bordes.

Exportación a **seis decimales**, reparación explícita de geometrías inválidas y reagrupación de componentes. Se reparan los tres Piedra Blanca inválidos en entrada, en memoria; no se modifican SHP. No se restauran geometrías simplificadas independientemente ni se recorta contra vecinos. No se introducen fuentes ni vértices históricos manuales. Las intersecciones calculadas por reparación/topología se registran como transformaciones técnicas.

## 3. Antes/después de incidencias prioritarias

| ID y unidad | Fuente km² | 3B km² | 5B km² | Diferencia relativa 3B → 5B | Posiciones 3B → 5B |
|---|---:|---:|---:|---|---:|
| 1960-02021 · D.E. 21 | 0.727850234 | 0.063851994 | 0.727846146 | -91.22732 % → -0.00056 % | 4 → 61 |
| 1970-02021 · D.E. 21 | 0.727850234 | 0.063851994 | 0.727846146 | -91.22732 % → -0.00056 % | 4 → 61 |
| 1869-06902 · Martin Garcia | 1.816396440 | 0.924873929 | 1.816390506 | -49.08193 % → -0.00033 % | 4 → 407 |
| 1895-02031 · Martin Garcia | 1.816396440 | 0.924873929 | 1.816390506 | -49.08193 % → -0.00033 % | 4 → 407 |
| 1960-06153 · Isla Martín García | 1.816396440 | 0.924873929 | 1.816390506 | -49.08193 % → -0.00033 % | 4 → 407 |

Las **55 unidades-corte** con variación >5 % en 3B quedan por debajo de 0.002410 % en esta versión. En todo el paquete: máximo absoluto de cambio de área **0.412261 %**, diferencia simétrica **1.890076 %**. No se confunden saldos de área con conservación de forma. [CSV por entidad](derived/fase5b/metricas-entidades.csv) (delta con signo, magnitud absoluta en km² y variación relativa; `dif_absoluta_km2` es el delta dimensional con signo de los informes), [comparación visual](derived/fase5b/comparacion-prioritaria.png).

## 4. Diez cortes, componentes y tamaños equivalentes

Solo capas GeoJSON, MB decimales; gzip nivel 9 calculado con `mtime=0` (no hay `.gz` almacenados):

| Corte | Registros fuente → salida | Componentes fuente útil → salida | MB crudo | MB gzip9 | Posiciones | Pares >1 m² |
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

Total **4.770** entidades, como 3B; fuente principal 4.771 menos Montecarlo 1947. Las 20 secciones auxiliares de CF no se incorporan. Montecarlo conserva su registro nominal de exclusión; su geometría casi colineal (~0,14 m²) no se inventa ni se reemplaza con otro año. La excepción es nominal, no una regla para eliminar unidades pequeñas de otras fuentes.

Componentes útiles: **6,905 → 6,905**; 3B tenía 6.232. La cobertura por componente y la localización están en `derived/validation/components_AAAA.json` y en cada informe de capa. Un saldo igual de componentes por sí solo no probaría conservación: se comprueba además cobertura, área y forma. Los componentes de varios años pueden ser el mismo lugar; no se suman como islas históricas distintas.

Tamaño 3B → 5B: **10,408,286 → 47,884,512 bytes**; gzip9 **2,603,513 → 14,471,429 bytes**. Posiciones **455,670 → 1,955,142** (fuente retenida 8.762.358). Cambios de factor: crudo 4.60×, gzip 5.56×, posiciones 4.29×. Se conserva una reducción del 77.69 % de posiciones respecto de la fuente. El aumento es deliberado para preservar unidades/componentes y reducir deformaciones, no un objetivo de tamaño fallido.

Se prevé más transferencia, parseo y trabajo de dibujo. Cargar por corte, comprimir en el servidor y conservar caché por versión/hash. **No se midieron FPS ni latencia de interacción**; no se ejecutó el frontend. La integración debe medirlos con esta versión, sin presentar el tamaño gzip calculado como compresión ya habilitada en producción.

## 5. Topología residual y huecos

Áreas de overlays: GEOS en segmentos rectos lon/lat, solo partes poligonales, densificación a 0,001° y EPSG:6933. Áreas por entidad: WGS84 geodésica orientada por componente. No se mide una cinta plana estrecha con arcos geodésicos sin densificar. Umbral de reporte de solapamientos: **>1 m²**; no se afirma cero matemático ni partición exacta.

Las regresiones reproducen los **1–4 pares por corte de 3B** de la auditoría y recalculan la versión nueva desde los archivos finales. Solapamientos restantes de 5B:

- 1947: `1947-54413` (Candelaria) / `1947-54425` (San javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.098012, -27.484301]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 1960: `1960-54420` (Leandro N. Alem) / `1960-54425` (San javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 1970: `1970-54420` (Leandro N. Alem) / `1970-54425` (San Javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 1980: `1980-54420` (Leandro N. Alem) / `1980-54425` (San Javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 1991: `1991-54070` (Leandro N. Alem) / `1991-54105` (San javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 2001: `2001-54070` (Leandro N. Alem) / `2001-54105` (San Javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.
- 2010: `2010-54070` (Leandro N. Alem) / `2010-54105` (San Javier): **2.260912 m²**; fuente 2.689208 m²; huella final fuera del conflicto fuente 0.152729 m²; bbox `[-55.357505, -27.785757, -55.165253, -27.625195]`; punto `[-55.3574895, -27.778345]`. heredado transformado por snap/generalización/redondeo; sin recorte arbitrario.

No se aplican recortes arbitrarios para eliminar estos residuos. Su tamaño/localización se conserva en los informes, con huella heredada y transformación; impacto visual nacional despreciable, incompatibles con afirmar partición exacta para medición.

No se detectan huecos cerrados nuevos >1 m² sin homólogo en la fuente; la deriva de los huecos heredados se informa y controla por separado. El hueco fuente de Santa Cruz que 3B rellenaba casi completo se conserva ahora en gran parte; el pequeño relleno residual es una transformación técnica documentada, sin afirmar que se haya «reparado» históricamente:

- 1947: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 1960: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 1970: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 1980: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 1991: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 2001: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.
- 2010: hueco fuente 0.383852223 km², relleno final 0.001144665 km²; bbox `[-69.60424685199999, -50.765120510999964, -69.14047334099996, -50.758821856999994]`.

La prueba inicial trataba cualquier extensión de un hueco final sobre cobertura fuente como un hueco nuevo. Se conservó esa detección en `derived/fase5b/diagnostico-hueco-inicial.json` y se corrigió la clasificación por correspondencia geométrica, sin alterar datos para pasar el test: huecos homólogos deben cubrirse mutuamente >=98 %, tener diferencia simétrica <=2 % y desplazamiento de límite local <=2 m. Un hueco sin homólogo o fuera del presupuesto falla. La deriva registrada se conserva como **excepción explícita**, no como cero pérdida:

- 1947: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 1960: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 1970: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 1980: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 1991: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 2001: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.
- 2010: pérdida de cobertura fuente en el borde del hueco 1052.789 m²; relleno del vacío fuente 1144.665 m²; diferencia simétrica 0.572474 %; Hausdorff local 0.059481 m.

Las pérdidas/ganancias de cobertura exterior se miden por corte en `derived/fase5b/regresiones-AAAA.json`, separadas de los huecos cerrados y de las diferencias netas de área. Costas generalizadas no equivalen a expansión o desaparición de jurisdicciones.

## 6. Pruebas y reproducibilidad

- Inspección existente de los diez originales (`02_inspect_original.py`), correspondencias (`04_correspondences.py`) y hoja de contacto (`render_contact.py`) regeneradas.
- Verificador reforzado `07_verify.py`: **567 comprobaciones**, 0 fallas. Recalcula intersecciones y áreas por entidad desde las capas; comprueba todas las coordenadas y hash/tamaño/gzip de todos los archivos del manifiesto, no solo una muestra ni un informe precomputado con tolerancia de 1 km².
- Regresiones `08_check_all.py`: **9585 comprobaciones**, 0 fallas. Recalculan todas las entidades y componentes desde los originales, detectan las deformaciones antiguas, mantienen IDs/atributos, reproducen pares 3B, miden huecos y cobertura finales. Entorno de contraste: {'python': '3.12.3', 'shapely': '2.1.2', 'geos': '3.13.1'}.
- Segunda regeneración aislada de **los diez cortes**, `09_reproducibility.py`: hashes de geometrías, métricas por entidad y topología idénticos: **True**. Destinos bajo `derived/fase5b/reproduction/`; originales intactos.
- Pruebas de regresión negativas: las geometrías 3B deformadas no cumplen los presupuestos actuales; las correspondientes 5B sí. Las comprobaciones vigentes no aprueban historia ni derechos pendientes.

[Verificador](derived/validation/verification_report.json) · [Regresiones](derived/fase5b/regresiones.json) · [Reproducción](derived/fase5b/reproducibility.json) · [Resumen](derived/fase5b/summary.json). Las pruebas no sustituyen revisión humana del mapa y su interpretación.

Reproducir desde la raíz, con entornos instalados, sin red ni reextracción de originales:

```sh
bash data/scripts/run_all.sh --reproduce
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/10_trace_cause.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/11_render_comparison.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/12_report_5b.py
```

Las dependencias exactas están en `requirements.txt`/`package-lock.json`; el flujo usa el entorno Python local y mapshaper 0.6.104. El informe usa evidencia ya generada. El respaldo 3B y los hashes iniciales son una línea base histórica; no se sustituyen al regenerar 5B.

## 7. Derechos y atribuciones

Se mantienen los mismos diez originales y 62 archivos seleccionados. No entran archivos separados IPUMS, INDEC 2022 ni geometrías ANIDA. La declaración del productor CC BY 2.5 AR está verificada en el depósito; **no se acredita la cadena completa de derechos previos** ni una licencia autónoma por SHP. Se rectifica la calificación «riesgo bajo» de 3B; procede registrar incertidumbre sin afirmar infracción ni saneamiento. Decisión editorial y revisión histórica humana **pendientes**. Ver [LICENCIAS.md](LICENCIAS.md) y `provenance.json`.

Conservar autoría, colaboración, título, versión, handle, licencia, no oficialidad y todas las transformaciones en pantalla y exportaciones. No sugerir aval institucional. `license.status=verified` no debe convertirse en aprobación general del proyecto ni en estado histórico validado.

## 8. Instrucciones exactas para integración posterior

Esta fase **no ejecuta** los pasos siguientes ni autoriza despliegue:

1. Antes de sincronizar, adaptar `frontend/scripts/sync-data.mjs` en la fase autorizada de integración: hoy exige `administrative_jurisdiction` como categoría de entrada y rechaza la nueva nota de procedencia porque contiene referencias documentales a IPUMS. Debe aceptar `census_division_reconstruction` y distinguir esa reserva textual de la incorporación de archivos/geometrías prohibidos, manteniendo allowlist, hashes y bloqueos de insumos. **No eliminar la reserva de derechos ni volver a una categoría incorrecta para hacer pasar el regex.** El rótulo/transformation de `census/SYNC.json` debe registrar 5B.1 y dejar de afirmar una conversión desde categoría administrativa cuando la entrada ya es censal.
2. Fijar la versión **5B.1** y verificar `integrity.json`: comparar SHA-256/bytes de cada archivo que se vaya a copiar. Revisar el diff contra la copia del frontend; sus activos permanecen en otra versión hasta la integración.
3. Reemplazar exclusivamente los diez `frontend/public/data/geo/censos/AAAA.geojson` por sus correspondientes `data/layers/AAAA.geojson`. No mezclar años de versiones distintas; actualizar la lista de hashes/bytes/conteos del manifiesto que consume el frontend con los registros `kind: layer` de `data/integrity.json`.
4. Fusionar `data/layers.json`, `periods.json` y `sources.json` por sus IDs existentes, preservando otros períodos, capas, fuentes y categorías del frontend. Mantener **`census_division_reconstruction`**, no volver a la categoría administrativa antigua. Evitar duplicar una fuente incorporada como candidata. Mantener `in_review` / `pending_validation`, resúmenes pendientes e incertidumbre alta.
5. Sustituir `frontend/public/data/census/viewer-metadata.json` y `census/integrity.json`, y regenerar `census/SYNC.json` con hashes y versión. No copiar automáticamente `data/provenance.json`: el sincronizador actual lo excluye; conservar su información aplicable mediante la ficha/avisos y la referencia de versión auditada. Conservar nuevas advertencias, atribución y reserva de derechos previos. El rótulo de la flag `geometria_reparada_make_valid` debe admitir reparación en entrada o salida; el texto antiguo «tras simplificar» no describe los tres Piedra Blanca de esta versión.
6. Ajustar comprobaciones de precisión (hasta seis decimales), tamaño, posiciones y hashes a los archivos nuevos. No añadir propiedades/flags ficticias ni cargar las métricas por entidad para dibujar. `schemaVersion` sigue en 1: no hay campos de Feature nuevos. El adaptador de orientación debe conservar la convención d3 y la cobertura polar.
7. Tras adaptar el sincronizador, ejecutar en una fase autorizada `npm --prefix frontend run sync`, `npm --prefix frontend run sync:check` y `npm --prefix frontend run verify`; el contenido editorial tiene su propio proceso y no debe sobrescribirse indiscriminadamente. Estos comandos **no se ejecutaron en 5B**. Realizar además QA nacional y de detalle: D.E.21 1960/1970 y vecinos, Martín García 1869/1895/1960, secciones pequeñas, islas, costas, límites compartidos, selección/hit targets y polo. Medir rendimiento por corte, habilitación de gzip y caché; comprobar avisos en pantalla y exportación. No dar por aprobada esta QA por las pruebas geométricas.
8. Si se incorporan correspondencias, copiar solo `derived/correspondences/*.json` e incluir su aviso geométrico; no inferir cambios jurídicos por nombre/código/área.
9. Resolver la decisión editorial de derechos y completar revisión histórica humana antes de publicar o marcar validado. No publicar `original/`, ZIP, notas/XML, respaldos, experimentos, entornos o todo `data/` indiscriminadamente.

Control de alcance y hashes de build: `derived/fase5b/estado-final.json` y `build-manifest.json`. Se detectó actividad concurrente en frontend (cambios, altas y bajas de archivos), registrada sin atribuir autoría ni revertirla; no se afirma un workspace congelado. Los originales permanecen sin cambios y las escrituras de esta fase se limitaron a data/. El contrato/sincronizador del frontend se leyeron como instantáneas; la integración debe revisarlos en su versión efectiva. No hay commits, push, despliegues ni contacto institucional desde esta fase.

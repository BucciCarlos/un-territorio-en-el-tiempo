# Fase 4B — Comparación independiente 2C / 3B

Fecha: 14/10/2026. Dictamen: **APTO para integración interna, pero publicación condicionada**. Véanse [condiciones de publicación](dictamen.md) e [incidencias accionables](incidencias.md).

## Alcance y evidencia

Se leyeron directamente el ZIP oficial conservado por 2C, los originales extraídos por 3B, sus diez GeoJSON, manifiestos, scripts e informes y las copias del frontend. Las mediciones principales no importan funciones del productor: [auditar.py](scripts/auditar.py) lee el ZIP con pyshp, cruza registros por provincia/nombre/código y opera con GEOS. La reproducción del productor se mantiene como prueba separada, con destinos reasignados en memoria a esta carpeta.

**Actividad concurrente:** el control final detecta cambios y archivos nuevos/eliminados en frontend durante la ejecución. No se escribieron desde los comandos de esta auditoría ni se revirtieron. Los archivos auditados de `data/` y 2C permanecen idénticos a la línea base; las diez geometrías copiadas al frontend también coinciden con data. Las observaciones sobre su código corresponden a las lecturas realizadas, no a una certificación de una versión inmóvil ni a QA de interacción. [Registro](evidencia/estado-final.json).

Fuente fijada: `research/cartografia-abierta/originales/Base_deptos_1869-2022.zip`, SHA-256 **`5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`**, 155.302.403 bytes. Sus 62 componentes extraídos en `data/original/conicet/` coinciden byte por byte con el ZIP y con el manifiesto 3B. La comparación de los 4.791 registros de 2C con el ZIP no encontró diferencias atributivas ni geométricas después de las tres reparaciones de fuente documentadas. Pruebas: [procedencia](evidencia/procedencia.json), [contraste 2C–ZIP](evidencia/contraste-2c-zip.json), [resumen](evidencia/resumen.json).

## 1. Las 21 entidades de diferencia

**4.791 = 4.771 principales + 20 auxiliares de Capital Federal.**

**4.770 = 4.771 principales − Montecarlo de 1947.**

Por tanto, **4.791 − 4.770 = 20 auxiliares + 1 exclusión degenerada**. No se encontró otra entidad principal perdida ni agregada. No son 21 departamentos eliminados por simplificación ni una diferencia de lectura SHP/GeoJSON.

| Corte | ZIP / diez capas principales 2C | 3B | Diferencia |
|---|---:|---:|---|
| 1869 | 291 | 291 | 0 |
| 1895 | 424 | 424 | 0 |
| 1914 | 454 | 454 | 0 |
| 1947, v2026v2 | 483 | 482 | Montecarlo |
| 1960, v2026v2 | 508 | 508 | 0 |
| 1970 | 508 | 508 | 0 |
| 1980 | 519 | 519 | 0 |
| 1991 | 524 | 524 | 0 |
| 2001 | 533 | 533 | 0 |
| 2010 | 527 | 527 | 0 |
| **Principales** | **4.771** | **4.770** | **1** |
| Auxiliar `Departamentos_1960_secc CF_2026v2` | 20 adicionales en manifiesto 2C | No extraída/procesada | 20 |

Las 20 auxiliares son secciones electorales de Capital Federal de 1960, una alternativa a la subdivisión del archivo principal, no veinte nuevas jurisdicciones que deban sumarse al mismo mapa. Se contaron directamente sus veinte registros dentro del ZIP.

Montecarlo: fila original **478**, base cero, `PROV_COD=54`, `LINK_=54422`, `TERR1947=54`. La geometría tiene cuatro posiciones —tres puntos distintos y cierre— casi colineales. GEOS la considera válida, pero su área geodésica es aproximadamente **0,14 m²**, muy inferior al umbral 3B de 0,1 km². La exclusión es técnicamente defendible como geometría no representable; **no prueba que la unidad censal no existiera**. Debe conservarse como registro excluido y no reconstruirse copiando otro año. Datos completos en [corte 1947](evidencia/corte-1947.json).

La carpeta 2C contiene además `datos/frontend/catalogo-2c.json`, otro catálogo de diez cortes, con **4.771 registros**, sin la auxiliar. El total 4.791 corresponde específicamente a `datos/frontend/manifest.json`. No se sumaron ambos catálogos ni la referencia Natural Earth; se compararon paquetes identificados por manifiesto.

## 2. Tamaños: universos diferentes y medición equivalente

MB se usa aquí en sentido decimal, 1 MB = 1.000.000 bytes. Los números de gzip 3B son tamaños calculados sobre sus GeoJSON, no archivos `.gz` existentes en `data/layers/`.

| Universo medido | Registros | Bytes sin comprimir | Bytes gzip | Compresión |
|---|---:|---:|---:|---|
| 2C, once capas censales del manifiesto | 4.791 | 358.024.582 | 111.740.882 | Archivos existentes, nivel 6 |
| 2C, solo diez principales | 4.771 | 357.734.843 | 111.662.075 | Archivos existentes, nivel 6 |
| 3B, solo `data/layers/*.geojson` | 4.770 | **10.408.286** | **2.603.513** | Gzip calculado, nivel 9 |
| Mismos archivos 3B | 4.770 | 10.408.286 | 2.620.232 | Gzip calculado, nivel 6 |

Se confirmaron las cifras 3B de 10,4 MB y 2,6 MB. No incluyen metadatos de raíz, correspondencias, originales, informes ni dependencias. Los 111,7 MB de 2C tampoco incluyen su referencia actual o ZIP original: son once archivos censales de precisión original.

Para separar detalle, atributos, orientación y compresión, se generó **el mismo esquema mínimo** en memoria: los mismos 4.770 registros, `source_row`, geometría, orientación antihoraria y serialización compacta. Se omitieron Montecarlo y la auxiliar en ambos lados. Fuente: ZIP, reparando solo las tres Piedra Blanca inválidas para poder operar.

| Esquema común, mismos registros | Bytes sin comprimir | Gzip nivel 6 | Gzip nivel 9 |
|---|---:|---:|---:|
| Geometría de fuente | 355.201.621 | 110.301.822 | 109.364.388 |
| Geometría 3B | 9.488.203 | 2.484.439 | 2.469.829 |

La diferencia se mantiene: aproximadamente **37,4 veces** en crudo y **44,3 veces** con gzip 9. El cambio de nivel de compresión explica menos del 1 % en estos ensayos, no el salto entre los paquetes.

La causa principal es la generalización: **8.762.358 → 455.670 posiciones**, reducción del **94,80 %**, junto con el redondeo a cuatro decimales. Los metadatos de 2C son más extensos, pero no explican por sí solos esa reducción. La auxiliar aporta solo 289.739 bytes crudos / 78.807 comprimidos.

Pruebas reproducibles: [mediciones](evidencia/resumen.json), [tabla por corte](evidencia/resumen-cortes.csv), [script de normalización y compresión](scripts/auditar.py).

## 3. Reproducibilidad, codificación e integración actual

- La reproducción aislada de **1869 y 1960**, con el intérprete 3B y mapshaper 0.6.104 instalado, produjo exactamente los mismos SHA-256 de las capas existentes. Esto confirma esos dos casos, no una reejecución completa de los diez: [prueba](evidencia/reproduccion-3b.json).
- El ZIP **sí contiene trece archivos `.CPG` en mayúsculas**, todos UTF-8. Los diez de 3B son originales, no añadidos por el productor. La afirmación 2C de ausencia de CPG es incorrecta: una búsqueda exclusiva de `.cpg` minúscula no los detectaba. La entrega final 2C usa UTF-8 correcto; no se encontraron nombres corruptos en el cruce por atributos.
- El registro 1980 trae también `LINK`, `FIRST_PROV`, `FIRST_DEPT`. Están conservados en el original y en `source_properties` de 2C; 3B publica un subconjunto de atributos según su contrato. No es una pérdida de entidades, pero para una futura concordancia debe recurrirse al original, no inferir campos ausentes.
- Las diez copias actuales en `frontend/public/data/geo/censos/` son idénticas a `data/layers/`. Los hallazgos se aplican a esas copias; esta auditoría no las modificó. El frontend actual ya contempla `census_division_reconstruction`: no debe sobreescribirse esa categoría con `administrative_jurisdiction` de los metadatos antiguos de 3B.

La validez geométrica individual se confirma. La afirmación de cero solapamientos y la suficiencia de la simplificación requieren las salvedades de [topología](topologia.md).

# Fase 4B — Topología y conservación visual

## Método independiente y alcance

Se analizaron las diez capas 3B y el ZIP directamente, sin usar sus informes como sustituto de mediciones. Entorno independiente: Shapely 2.1.2 / GEOS 3.13.1, pyshp 2.3.1; reproducción separada con Shapely 2.0.6 / GEOS 3.11.4 del productor. Cada salida se vinculó a un único registro original por provincia/nombre/código, conservando los casos de código repetido.

Para operaciones de conjuntos, los lados se interpretan como segmentos rectos en longitud/latitud: intersecciones GEOS, partes poligonales únicamente, densificación a **0,001°** antes de proyectar a **EPSG:6933** y medir área. Un contraste a 0,0001° confirma la convergencia del caso de Santa Cruz. La densificación es solo de medición: no se modificaron los paquetes.

Se conserva aparte el cálculo geodésico WGS84 por polígono orientado para contrastar las diferencias por unidad declaradas por 3B. No se confunden ambos modelos de aristas: medir directamente con Geod un hueco largo y estrecho obtenido por operaciones planas puede cambiar su interpretación a arcos geodésicos y cancelar superficie. Tampoco se calcula área de LineStrings de una GeometryCollection.

Las tablas cuentan pares de solapamiento **mayores de 1 m²**. El JSON conserva también residuos menores, con umbral angular de cálculo `1e-15 grados²`; no se presentan esos residuos como conflictos significativos. No se certifica precisión topográfica ni exactitud histórica. Scripts: [auditar](scripts/auditar.py), [medición planar](scripts/medir_planar.py), [huecos de fuente](scripts/huecos_fuente.py).

## 1. Validez y solapamientos

**0 geometrías inválidas en las 4.770 salidas.** La fuente tiene tres anillos inválidos de Piedra Blanca, ya documentados por 2C; se reparan en memoria para poder comparar conjuntos, sin reemplazar los originales.

| Corte | Pares fuente >1 m² | Pares 3B >1 m² | Área de solapamiento 3B, km² |
|---|---:|---:|---:|
| 1869 | 6 | 1 | 0,007784 |
| 1895 | 5 | 1 | 0,007784 |
| 1914 | 5 | 1 | 0,007784 |
| 1947 | 8 | 1 | 0,007784 |
| 1960 | 8 | 3 | 0,022444 |
| 1970 | 8 | 3 | 0,022444 |
| 1980 | 8 | 3 | 0,022444 |
| 1991 | 8 | 3 | 0,022444 |
| 2001 | 8 | 3 | 0,022444 |
| 2010 | 8 | 4 | 0,022562 |

La suma cuenta pares, no área de una unión de conflictos. Son franjas pequeñas que pueden aceptarse para representación a escala nacional, pero impiden afirmar que la salida es una partición exacta sin solapamientos.

Casos comprobados:

- **1869 Vinchina (`1869-46901`) / Jachal (`1869-70508`)**: unos **7.784 m²**; bbox −69,6434…−68,9087 / −28,9689…−28,4100. El mismo borde aparece con otros nombres/IDs en cortes posteriores, por ejemplo Gnral. Lamadrid / Iglesia.
- **1960 Gnral Donovan (`1960-22249`) / Libertad (`1960-22252`)**: aproximadamente **14.103 m²**, bbox −59,5828…−59,1720 / −27,4127…−27,1545. Se repite en los cortes posteriores con sus respectivos IDs.
- **1960 Gnral Donovan / 1º de Mayo (`1960-22258`)**: unos **557 m²**.
- **2010 Comuna 01 / Comuna 04**: aproximadamente **118 m²** adicionales.

Los resúmenes `data/VALIDACION.md` y `data/FASE3B.md` dicen cero solapamientos. La función del productor descarta pares ≤0,01 km²: por eso no informa los 7.784 m² de 1869–1947. **Sus JSON sí registran un par y 0,014 km² desde 1960**. Los resúmenes contradicen esos JSON; la reproducción de 1960 confirma el JSON y el hash de la capa, no el resumen.

Además, `07_verify.py` no vuelve a calcular las intersecciones: acepta el área agregada del informe si es menor de **1 km²**. Sus pruebas aprobadas no prueban ausencia de solapamientos. Debe recalcularse sobre los archivos finales y explicitarse el umbral aceptado. Evidencia: [CSV](evidencia/resumen-cortes.csv), [corte 1960](evidencia/corte-1960.json), [segunda medición de áreas](evidencia/contraste-areas-solapamiento.json).

## 2. Huecos y cobertura

No se detectaron **huecos cerrados nuevos** en la unión de salida respecto de la cobertura de la fuente, con umbral de 0,01 m². Esto no acredita exhaustividad histórica ni ausencia de pérdidas costeras o insulares: una costa desplazada o una isla eliminada no forman necesariamente un agujero interior.

La fuente sí deja un hueco entre **Guer/Güer Aike y Corpen Aike**, Santa Cruz, desde 1947: bbox **[−69,604246852; −50,765120511; −69,140473341; −50,758821857]**, aproximadamente **0,383852 km²**, que 3B rellena prácticamente completo. Las áreas a pasos 0,001° y 0,0001° coinciden hasta unas millonésimas de m²: es convergencia numérica, no precisión atribuible a la fuente. No se acreditó si representa un error de encaje, un tratamiento de agua u otra decisión del autor; no se lo declara reparación histórica correcta. [Caso y vecinos](evidencia/caso-hueco-santa-cruz.json), [todos los cortes](evidencia/huecos-fuente.json).

El área geodésica directa de ese anillo daba 0,000283 km², frente a 0,383852 km² con el modelo lineal de las operaciones. Este caso demuestra por qué la metodología de superficie debe coincidir con la de las aristas y no usarse un valor agregado sin inspección.

La cobertura exterior también cambia: la unión de 1960 pierde aproximadamente **2.265,4 km²** de la cobertura fuente y agrega **2.134,1 km²**. En 1869 son unos 985,0 y 1.013,4 km². Gran parte corresponde a bandas de generalización costera; **no equivale a huecos departamentales ni a cambios históricos**. El pequeño balance neto nacional puede cancelar pérdidas y ganancias. Se conserva el desglose, no solo el saldo.

## 3. Snap: prueba causal aislada

Se instrumentó el algoritmo instalado, sin simplificación ni redondeo de exportación. Importación y snapping se separan de la construcción topológica; la traza registra cada coordenada desplazada. El número de vértices movidos coincide con el stderr de producción. Los desplazamientos físicos se midieron con Geod sobre cada par antes/después.

| Corte ensayado | Vértices movidos | Umbral automático, grados | Máximo observado, m |
|---|---:|---:|---:|
| 1869 | 31.148 | 0,000004968736 | 0,544 |
| 1947 | 31.943 | 0,000006498137 | 0,718 |
| 1960 | 24.684 | 0,000006469484 | 0,710 |
| 2010 | 26.519 | 0,000006404054 | 0,696 |

En mapshaper 0.6.104, el umbral por defecto es **0,0025 × longitud media de segmento en las unidades de entrada**, aquí grados. No es una distancia fija de 500 m. Ese otro parámetro pertenece a Visvalingam y no garantiza un máximo de desplazamiento de bordes.

Snap solo conserva pequeños solapamientos de la fuente. En 1960 no modifica D.E. 21 ni Isla Martín García. Las deformaciones grandes se introducen después, al simplificar. Son cuatro ensayos representativos: no se atribuye el máximo observado a los seis cortes no ensayados. [Traza y resumen](evidencia/snap-aislado.json), [script](scripts/auditar_snap.py).

## 4. Simplificación, unidades pequeñas e islas

El total de posiciones cae 94,80 %. Hay **55 unidades-corte con variación absoluta de área >5 %** y ocho con variación >20 %. No son 55 unidades distintas a través del tiempo. Las 53 con código provincial `02` tampoco deben describirse sin matiz como geográficamente urbanas: ese grupo incluye Martín García en 1895.

| Caso | Área fuente → 3B, km² | Cambio neto | Cobertura de la forma fuente | Posiciones fuente → 3B |
|---|---:|---:|---:|---:|
| D.E. 21, 1960 | 0,728 → 0,064 | −91,23 % | 8,77 % | 61 → 4 |
| D.E. 21, 1970 | 0,728 → 0,064 | −91,23 % | 8,77 % | Véase CSV |
| Isla Martín García, 1960 | 1,816 → 0,925 | −49,08 % | 50,92 % | 407 → 4 |
| Sección 15, 1895 | 1,504 → 0,838 | −44,24 % | 50,28 % | Véase CSV |
| Sección 13, 1869 | Véase CSV | −27,05 % | 72,83 % | Véase CSV |

Los cuatro puntos de salida incluyen el cierre: son triángulos. La distancia de Hausdorff en proyección LAEA local es aproximadamente **541 m** para D.E. 21 y **480 m** para Martín García; D.E. 04 llega a unos **846 m**, pese al intervalo de simplificación de 500 m. Son diferencias de forma y visibilidad, no una exigencia de exactitud topográfica.

![Comparación de unidades pequeñas](figuras/comparacion-unidades-pequenas.png)

El restaurador solo considera componentes con **menos del 50 % de cobertura**; Martín García conserva aproximadamente el 50,92 % y no entra en esa rama aunque supere 1 km². `keep-shapes` evita la desaparición total, pero no garantiza conservar una forma reconocible o la jerarquía visual de su tamaño.

Se detectan **67–68 componentes por corte** con menos de la mitad de su cobertura fuente, aproximadamente **17,95–18,68 km²** de área original; el mayor ronda 0,9632 km². La diferencia neta de componentes es 6.905 → 6.232, pero no debe igualarse automáticamente a una lista de islas descartadas: reparaciones y recombinaciones también cambian el número de partes. Los componentes de varios cortes repiten los mismos lugares; no son cientos de islas distintas. Cada caso tiene fila, bbox y punto representativo en los JSON por corte.

## 5. Reparaciones, precisión y límites compartidos

La reproducción instrumentada de 1869/1960 confirma que las reparaciones finales son explícitas. En la costa de Frontera/Villarino, `make_valid` devuelve GeometryCollection y se descartan líneas de longitud angular total 0,0002°. En Libertad, 1960, el primer arreglo separa dos partes y cambia el área unos **0,00165 km²**; tras redondear se descarta una línea degenerada de unos 0,003189° de longitud angular. Las líneas no tienen superficie poligonal: su descarte no equivale a eliminar una isla con área positiva.

La traza incluye también llamadas de reparación usadas para medir, que no se aplican a la salida. No se deben sumar como reparaciones publicadas. [Traza](evidencia/make-valid-productor.json).

Los archivos finales pasan el control de cuatro decimales, con tolerancia numérica `1e-10°`. Ese grid equivale a unos 11 m en latitud y menos en longitud según la latitud; **no expresa precisión histórica o posicional del resultado**. Los anillos exteriores son horarios, según el contrato d3 de 3B; no se presenta esto como GeoJSON con orientación canónica RFC 7946. El frontend tiene adaptador de orientación.

La simplificación de arcos compartidos es adecuada para una vista general, pero no conserva una partición exacta después de todas las restauraciones, redondeos y reparaciones. Antes de publicar deben revisarse los casos pequeños y la interacción a las escalas permitidas, mantener una política de generalización explícita y recalcular la topología final.

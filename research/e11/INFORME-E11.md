# E11 — Ensayo cartográfico 5B.1 y decisión de integración

Fecha: 28 de octubre de 2026. Repositorio operativo: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05`, rama `integracion-7-i2`, HEAD `59657028ace26ece71d3d12538632074c02a6322`.

**Decisión: NO RECOMENDADA la sustitución directa por 5B.1. Se conserva 3B operativa.** La mejora geométrica es verificable, pero el candidato excede los límites de carga, cambio de corte y memoria; además empeora el arrastre/zoom censal en escritorio. La autorización del autor era condicional a evitar estas regresiones. No se promueve el ensayo ni se declara aprobada la cartografía 3B que permanece.

## A. Comparación geométrica y procedencia

Se leyeron `data/FASE3B.md`, `data/FASE5B.md`, las auditorías 4B de `research/auditoria-censal/`, `data/integrity.json`, `data/original/MANIFEST.json` y los manifiestos y generadores del frontend. La referencia activa coincide byte a byte con `data/derived/fase5b/baseline-3b/layers/`; el candidato usa los diez `data/layers/*.geojson` de 5B.1.

El ZIP local coincide con el SHA documental `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`. Se verificaron nuevamente **62/62 originales seleccionados** contra el manifiesto: diez SHP con sus cinco acompañantes y dos notas de versión. Se usan los cortes principales 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010, con 1947/1960 de 2026v2. El ensayo no incorpora los archivos separados IPUMS, INDEC 2022, IGN ni otro recurso nuevo. Los originales permanecen fuera del repositorio y de `public/`.

El autor informó que E9-W no está guardado localmente y autorizó continuar con las mediciones directas. También comunicó su aceptación del criterio D01 (licencia específica del productor CC BY 2.5 AR, atribución, cambios y reservas). Esta comunicación **no se convirtió en aprobación ni cambio de derechos**. No se atribuyen al informe externo comprobaciones locales que no se hayan realizado; no se repitió investigación jurídica y persisten las reservas de terceros documentadas.

### Entidades y complejidad

En los diez cortes coinciden los identificadores, su orden y todos los atributos históricos, salvo las banderas técnicas de reparación de geometría, cuyos cambios se enumeran en `evidencia/comparacion-geometrica.json`. Categorías de capas, metadatos y versión de procedencia requieren adaptación explícita; no basta intercambiar archivos.

| Corte | Entidades (ambas) | Componentes 3B → 5B.1 | Posiciones 3B → 5B.1 | Bytes 3B → 5B.1 | Gzip 9, bytes 3B → 5B.1 |
|---|---:|---:|---:|---:|---:|
| 1869 | 291 | 357 → 424 | 31,068 → 137,843 | 699,502 → 3,362,932 | 174,819 → 999,652 |
| 1895 | 424 | 489 → 556 | 37,173 → 159,820 | 859,090 → 3,924,410 | 207,865 → 1,167,168 |
| 1914 | 454 | 520 → 588 | 38,313 → 163,273 | 889,685 → 4,014,553 | 214,568 → 1,188,765 |
| 1947 | 482 | 663 → 731 | 48,799 → 203,200 | 1,113,274 → 4,979,722 | 280,962 → 1,513,944 |
| 1960 | 508 | 688 → 755 | 49,677 → 214,971 | 1,130,293 → 5,259,062 | 285,287 → 1,601,194 |
| 1970 | 508 | 689 → 756 | 49,736 → 215,174 | 1,131,388 → 5,263,794 | 285,104 → 1,602,321 |
| 1980 | 519 | 699 → 767 | 50,013 → 214,080 | 1,140,084 → 5,241,059 | 286,955 → 1,590,589 |
| 1991 | 524 | 704 → 771 | 50,148 → 212,716 | 1,144,194 → 5,210,075 | 288,302 → 1,580,644 |
| 2001 | 533 | 714 → 781 | 50,373 → 217,175 | 1,151,460 → 5,318,893 | 289,865 → 1,614,765 |
| 2010 | 527 | 709 → 776 | 50,370 → 216,890 | 1,149,316 → 5,310,012 | 289,786 → 1,612,387 |

Totales: **4,770 entidades**, **6,232 → 6,905 componentes**, **455,670 → 1,955,142 posiciones**, **10,408,286 → 47,884,512 bytes**, **2,603,513 → 14,471,429 bytes gzip**. Son 673 componentes adicionales contados por corte; no 673 islas distintas. Las posiciones incluyen cierres y repeticiones. Peso bruto ×4,60 y comprimido ×5,56. **Cero geometrías inválidas en ambas series**, según GEOS; validez no equivale a fidelidad.

### Unidades prioritarias y superficies

Áreas por entidad: geodésicas WGS84 orientadas por componente; overlays: GEOS, densificación 0,001° y EPSG:6933 según `geometry_quality.py`. Distancias pequeñas: LAEA local. Se comparan con el insumo, no con una frontera histórica acreditada.

| Unidad | Área del insumo, km² | Área 3B / error relativo | Área 5B.1 / error relativo | Posiciones 3B → 5B.1 |
|---|---:|---:|---:|---:|
| D.E. 21: `1960-02021`, `1970-02021` | 0,727850234 | 0,063851994 / −91,2273% | 0,727846146 / −0,000562% | 4 → 61 |
| Martín García: `1869-06902`, `1895-02031`, `1960-06153` | 1,816396440 | 0,924873929 / −49,0819% | 1,816390506 / −0,000327% | 4 → 407 |

El conjunto 5B.1 vuelve a pasar **9.585/9.585 controles** contra los originales y 3B, con los presupuestos existentes. Máxima diferencia relativa absoluta de superficie por unidad: 0,412261%; máxima diferencia simétrica: 1,890076%; máximo Hausdorff local en unidades pequeñas: 0,0704 m. Son medidas de fidelidad al archivo del productor, no una precisión histórica o topográfica independiente. Los resúmenes por corte conservan también pérdidas/ganancias de cobertura frente al original: no se afirma identidad geométrica absoluta.

El registro degenerado de **Montecarlo 1947**, aproximadamente 0,14 m² en el insumo, sigue excluido nominalmente en ambas elaboraciones: 4.771 registros originales → 4.770 entidades. No se creó un polígono sustituto ni se infirió una jurisdicción inexistente.

### Huecos, solapamientos y bordes compartidos

Pares con solapamiento >1 m² por corte: 3B `[1,1,1,1,3,3,3,3,3,4]`; 5B.1 `[0,0,0,1,1,1,1,1,1,1]`. Persiste el caso de Misiones de **2,260912 m²** desde 1947, heredado y transformado desde 2,689208 m² del original. No se recorta arbitrariamente ni se declara partición exacta.

No se detectaron nuevos huecos cerrados >1 m² bajo la política existente. El hueco fuente de Santa Cruz desde 1947, de 0,383852223 km², permanece. Su borde tiene pérdida/ganancia de 1.052,789/1.144,665 m², diferencia simétrica 0,572474% y Hausdorff local 0,059481 m, dentro de los presupuestos documentados. No se rellenó mediante geometría inventada.

En el ensayo administrativo se conservaron seis decimales. El algoritmo anterior tenía coste cuadrático y ciclos que se tocaban en un vértice: no era suficiente copiar los censos. Se probaron un barrido por cajas envolventes para cruces y separación de esos ciclos usando sus mismos lados, sin coordenadas nuevas. Las excepciones heredadas se atan al SHA de entrada; no son una aceptación genérica de defectos.

La auditoría GEOS independiente final verifica **125/125 geometrías administrativas válidas** en los cinco cortes (22, 27, 26, 25 y 25 grupos) y diferencia simétrica **0** respecto de la unión de las unidades que cada regla asigna. Los **220 arcos** compartidos pertenecen exactamente a los dos contornos respectivos (40, 47, 45, 44 y 44); cero vértices ajenos al insumo. Se conservaron el hueco y la incidencia de lado compartido de la fuente, no se ocultaron para obtener cero. Informes: `topologia-atribuciones-final-geos.json` y `bordes-compartidos.json`.

## B. Rendimiento comparable

Chrome headless **156.0.8078.73**, misma máquina y mismo bundle JS/CSS, dos compilaciones de revisión servidas en loopback con gzip nivel 9 precalculado y sin caché HTTP. No se afirma que esta compresión esté configurada en producción. **40 rondas**, cinco por versión × ancho × red, orden alternado y contextos nuevos. Escritorio: 1440×900, CPU ×1; móvil emulado: 390×844, táctil y CPU ×4. Redes: local y CDP configurado a 20 Mbit/s y latencia 50 ms. «RTT» en los JSON originales es la etiqueta del ensayo; la evidencia solo garantiza la latencia configurada en CDP. No se ejecutaron suites ni tareas GIS pesadas durante estas rondas.

Inicio: DOM del mapa y datos de tierra disponibles, sin indicador de carga y dos `requestAnimationFrame`. Cambio censal: identificador y rutas del corte disponibles, HUD correcto y dos fotogramas. Son aproximaciones a disponibilidad visual, no instrumentación GPU. Heap: `JSHeapUsedSize` de CDP después de GC y del recorrido; **no RAM total** ni un máximo de memoria. En cada grupo n=5, el p95 de rondas es el máximo observado; muestra pequeña, sin pretensión de percentil poblacional. Datos crudos y recursos transferidos en `rendimiento-5b1.json`; no hubo errores JS/HTTP en estas 40 rondas.

### Inicio y memoria

| Ancho | Red | Versión | Inicio mediana / p95, ms | Heap mediana / p95, MiB |
|---|---|---|---:|---:|
| 1440 | local | 3B | 441 / 505 | 26.5 / 26.5 |
| 1440 | local | 5B.1 | 961 / 1003 | 83.3 / 83.3 |
| 1440 | 20mbit | 3B | 1452 / 1460 | 27.5 / 27.5 |
| 1440 | 20mbit | 5B.1 | 2472 / 2528 | 86.5 / 86.5 |
| 390 | local | 3B | 1601 / 1747 | 26.5 / 26.5 |
| 390 | local | 5B.1 | 3528 / 3657 | 83.2 / 83.2 |
| 390 | 20mbit | 3B | 2421 / 2484 | 26.4 / 26.4 |
| 390 | 20mbit | 5B.1 | 4721 / 4905 | 86.5 / 86.5 |

### Cambio entre cortes censales

Todos los valores son mediana / p95, ms; el primer corte de cada contexto también incluye su descarga, y los siguientes son distintos entre sí. El experimento desactiva la caché HTTP; no se presenta como latencia de un corte previamente residente.

| Ancho | Red | Corte | 3B | 5B.1 |
|---|---|---|---:|---:|
| 1440 | local | 1869 | 200 / 220 | 450 / 456 |
| 1440 | local | 1895 | 223 / 234 | 496 / 512 |
| 1440 | local | 1947 | 238 / 294 | 557 / 607 |
| 1440 | local | 1960 | 235 / 251 | 500 / 516 |
| 1440 | local | 1970 | 182 / 205 | 404 / 409 |
| 1440 | local | 1991 | 196 / 208 | 496 / 506 |
| 1440 | 20mbit | 1869 | 346 / 361 | 1063 / 1068 |
| 1440 | 20mbit | 1895 | 363 / 368 | 1117 / 1125 |
| 1440 | 20mbit | 1947 | 417 / 433 | 1425 / 1432 |
| 1440 | 20mbit | 1960 | 378 / 400 | 1488 / 1500 |
| 1440 | 20mbit | 1970 | 278 / 281 | 1062 / 1084 |
| 1440 | 20mbit | 1991 | 353 / 357 | 1458 / 1470 |
| 390 | local | 1869 | 892 / 951 | 1600 / 1637 |
| 390 | local | 1895 | 788 / 845 | 1505 / 1546 |
| 390 | local | 1947 | 698 / 708 | 1862 / 1912 |
| 390 | local | 1960 | 646 / 666 | 1731 / 1741 |
| 390 | local | 1970 | 460 / 481 | 1321 / 1397 |
| 390 | local | 1991 | 632 / 646 | 1789 / 1915 |
| 390 | 20mbit | 1869 | 957 / 1060 | 1980 / 2008 |
| 390 | 20mbit | 1895 | 788 / 870 | 2018 / 2102 |
| 390 | 20mbit | 1947 | 798 / 832 | 2520 / 2559 |
| 390 | 20mbit | 1960 | 756 / 774 | 2450 / 2516 |
| 390 | 20mbit | 1970 | 564 / 582 | 1902 / 2010 |
| 390 | 20mbit | 1991 | 732 / 744 | 2405 / 2414 |

### Procesamiento posterior a descarga

Desde `ResourceTiming.responseEnd` hasta disponibilidad censal; incluye parseo, React/SVG, espera de sondeo y dos fotogramas. No es tiempo exclusivo de render. Valores agrupados de los seis cortes (30 observaciones por condición), mediana / p95 en ms; cada observación se conserva por año en el JSON.

| Ancho | Red | 3B | 5B.1 |
|---|---|---:|---:|
| 1440 | local | 183 / 242 | 442 / 485 |
| 1440 | 20mbit | 136 / 165 | 322 / 354 |
| 390 | local | 626 / 781 | 1523 / 1664 |
| 390 | 20mbit | 500 / 704 | 1236 / 1418 |

### Arrastre y zoom con geometría censal visible

Se hizo una medición específica adicional de 20 rondas con **1960 visible y 508 rutas verificadas antes y después**: cinco rondas alternadas por versión/ancho, red local y mismas condiciones de CPU. Arrastre y rueda mediante automatización del ratón sobre una zona visible del SVG; se verificó que la cámara cambiara tras arrastrar y durante el zoom. El primer ensayo de 1960 no garantizaba esto en móvil porque podía caer sobre el panel: se conservó fuera del repositorio como `fluidez-censal-1960-inicial` y se descartó para la conclusión. La medición inicial de fotogramas del recorrido principal terminaba en `s14`, sin geometría, y **no se utiliza para aceptar fluidez censal**; se conserva como dato crudo con esta reserva en `evaluacion-final.json`.

| Ancho | Versión | Intervalo medio entre frames, mediana ms | p95 de intervalos, mediana ms | Frames >50 ms, mediana | Tareas largas por ronda, mediana |
|---|---|---:|---:|---:|---:|
| 1440 | 3B | 20.8 | 33.4 | 0.00% | 0 |
| 1440 | 5B.1 | 25.1 | 50.1 | 5.30% | 8 |
| 390 | 3B | 19.3 | 33.3 | 1.31% | 2 |
| 390 | 5B.1 | 18.9 | 16.8 | 1.08% | 2 |

En escritorio empeoran el intervalo medio y la proporción >50 ms; la superación de los umbrales del gesto es pequeña y con n=5 es una señal adicional, no una estimación concluyente de percepción humana. La decisión se sostiene principalmente en las regresiones amplias y repetidas de carga, memoria y cambios de corte. En el móvil emulado no se observó degradación de este gesto concreto; no compensa los cambios de corte y la carga. `requestAnimationFrame` y entrada sintética en headless no equivalen a FPS ni tacto real de un teléfono. No se midió RAM del dispositivo físico ni todos los niveles de zoom y recorridos posibles.

### Navegación histórica

Secuencia: `s06`, `qc-antes-censo`, `malvinas-07`, `s14`; HUD correcto y mapa sin carga. Mediana/p95 de las 20 transiciones heterogéneas por condición (ms), conservadas por escena en datos crudos:

| Ancho | Red | 3B | 5B.1 |
|---|---|---:|---:|
| 1440 | local | 160 / 241 | 495 / 885 |
| 1440 | 20mbit | 84 / 106 | 83 / 139 |
| 390 | local | 530 / 1015 | 1804 / 3516 |
| 390 | 20mbit | 601 / 956 | 384 / 517 |

Las combinaciones con red son variables y dependen de lo ya cargado: no se atribuye una mejora general a las medianas menores de algunas. En local el recorrido empeora, especialmente en móvil. La comprobación funcional visual separada conserva las escenas sin geometría, los diez censos y el epílogo.

### Criterio y optimización ensayada

Los límites se fijaron antes de medir en `criterios-rendimiento.json`: inicio ≤ baseline + mayor de 300 ms/30%; p95 de cambio ≤ baseline + mayor de 150 ms/35%; heap ≤ baseline + mayor de 32 MiB/50%; intervalo medio de frames ≤ baseline + mayor de 4 ms/20%; p95 frames + mayor de 16,7 ms/25%; proporción >50 ms +0,05. Son umbrales operativos del ensayo, no estándares universales.

**Fallan inicio, heap y los seis cambios de corte en las cuatro condiciones (24/24 comparaciones de corte).** En el gesto censal de escritorio también fallan el intervalo medio y la proporción >50 ms. Decisión completa en `evaluacion-final.json`. No se rebajan umbrales para aceptar el resultado.

Se evaluó una optimización limitada a **1960**, con intervalo inicial 500 m en el pipeline existente y protección de pequeñas unidades/componentes y contornos prioritarios. Conservó 508 entidades, 755 componentes, geometrías válidas, D.E. 21 y Martín García y todos sus presupuestos. El refinamiento adaptativo (345 → 5 → 0 unidades fuera de presupuesto, intervalos 500 → 125 → 0 m) propagó detalle por arcos compartidos: **232.625 posiciones, 5.678.857 bytes y 1.725.667 gzip**, superiores a 5B.1 (214.971; 5.259.062; 1.601.194). No se ensayó como paquete completo ni se promovió; no se afirma que toda optimización sea imposible.

## C. Integración y archivos

**No hay sustitución en el clon operativo.** Los 1.606 archivos del inventario inicial conservan su SHA (el inventario excluye `.git`, dependencias, `dist`, entornos virtuales y cachés), incluidos lockfile, narrativa, aprobaciones, derechos, geometrías, manifiestos y documentación E10. No hubo commits, push ni despliegues. Se agrega únicamente este expediente `research/e11/`, sin originales ni copias de los GeoJSON. Los cambios E10 preexistentes permanecen sin alterar y el working tree ya estaba sucio antes de E11.

Ensayo externo conservado en `/home/bucci/Proyectos/atlas-ensayo-e11-20261028` (directorio privado). Referencia `/home/bucci/Proyectos/atlas-ensayo-e11-20261028/baseline/frontend`; candidato `/home/bucci/Proyectos/atlas-ensayo-e11-20261028/candidato/frontend`. Las siguientes modificaciones **solo existen en el candidato aislado**, con diff revisable en `reproducir/ensayo-candidato-no-aplicado.patch`:

1. `scripts/sync-data.mjs`: selección explícita 3B/5B.1, misma huella del ZIP, categoría censal de entrada, versión y procedencia veraces; ajuste acotado a la reserva «archivos separados IPUMS» sin incorporar esos datos. Sincronización de diez capas más metadatos/manifiesto.
2. `content/censos-resumenes.base.json`: únicamente hashes técnicos y referencias a esas huellas para poder ensayar el pipeline. **El texto técnico de los borradores 3B no se considera revisado para 5B.1**; requiere nueva revisión antes de una futura integración. No es una aprobación ni un expediente editorial final.
3. `scripts/lib/jurisdicciones.mjs`, `content/jurisdicciones.base.json`: precisión, coste del verificador, ciclos y huecos de fuente, controles ligados al SHA. Regeneración conjunta de cinco atribuciones. Reglas, normas, categorías, fechas y objetos de licencia conservados.
4. `src/map/provinces.ts`, `scripts/build-provincial-reference.mjs`: seis decimales y versión de procedencia para derivar de 2010 la referencia provincial; 23 líneas y 11.053 posiciones. El bundle servido resulta idéntico en ambas compilaciones; esta utilidad es de generación.
5. Regeneración del catálogo de estados y tiempos con las nuevas huellas de los portadores; 53 estados, 19 cambios y 13 conflictos documentados. La matriz sin geometría conserva el mismo hash. La advertencia de `E-tierra-del-fuego-3b` sin segmento de geometría cierto sigue siendo heredada; no se inventó continuidad entre cortes.

Los cinco portadores administrativos, la referencia provincial y los estados se regeneraron desde la misma elaboración 5B.1: no se intercaló una isla corregida dentro de una capa derivada 3B. E1–E5 mantienen sus reglas temporales; la reconstrucción retrospectiva no pasa a ser frontera acreditada ni control efectivo. La compilación pública sintética conserva E7-P3.

Servidores anteriores intactos: **5199 PID 4028**, repositorio anterior, y **5206 PID 33343**, clon operativo. No se detuvieron ni reiniciaron. Se conservan comparadores temporales en **http://127.0.0.1:5210/** (3B) y **http://127.0.0.1:5211/** (5B.1 experimental). Son revisiones aisladas, sin publicación; 5211 no es el atlas definitivo ni una demostración nueva de producto. Los servidores precargan los bytes de sus builds al arrancar.

## D. Controles ejecutados y limitaciones

| Control | Referencia 3B | Candidato 5B.1 |
|---|---|---|
| Typecheck | Pasa | Pasa |
| Suite compartida (26 archivos) | **945/945**, 248,71 s | **935/945**, 578,16 s; diez fallos en tres archivos |
| `sync:check` con origen explícito | Pasa | Pasa |
| `provincias:check`, `jurisdicciones:check` | Pasan | Pasan tras adaptación aislada |
| `estados:check`, `estados:tiempos:check` | Pasan | Pasan |
| `geobase:check`, `events:check` | Pasan | Pasan |
| Build de revisión | Pasa | Pasa |
| `inspect:dist` | Pasa | Falla en cinco archivos por el marcador `anida` dentro de «anidados» |
| `publish:check` | Bloqueado, salida 1 | Bloqueado, salida 1 |
| Verificación 5B.1 | No aplica como candidato | **567/567** |
| Regresiones originales / 3B / 5B.1 | Incluidas como referencia | **9.585/9.585** |
| Unión administrativa GEOS | Referencia conservada | **125/125 válidas**, diferencia cero con unión asignada |
| Arcos compartidos | Referencia conservada | **220/220**, sin vértices nuevos |
| Verificación visual adicional | Incluida | **76/76**, ambas versiones y anchos |
| Ruta pública E8-I sintética | Contratos existentes | **31/31**, revisión, sin aprobar y aprobaciones ficticias solo en temporales |
| Expediente E10 `--check` | **303 unidades, 16 bloques vigentes** | No se regenera E10 desde el ensayo |

La suite compartida incluye motor temporal E1–E4, E5-A, atribuciones/jurisdicciones, censos y E7-P3. No se modificó ninguna expectativa de prueba para hacer pasar el candidato. Los **ocho fallos reparados en E10 no reaparecen en la referencia**; los diez siguientes son del ensayo y no deben confundirse con ellos:

| Fallos | Archivo | Clasificación y situación |
|---:|---|---|
| 3 | `tests/jurisdicciones.test.ts`, cortes 1947/1960/1991 | Exigen cero huecos/lados duplicados de 3B. 5B.1 conserva el hueco y la incidencia fuente que GEOS verifica; necesitan fixtures y controles ligados a cada insumo, no forzar cero rellenando o recortando. |
| 1 | `tests/jurisdicciones.test.ts`, aislamiento | Falso positivo de `/anida/i` sobre «anidados» en la explicación técnica nueva; no es una incorporación ANIDA. Inspector detecta el mismo término. La normalización/control debe distinguir palabra y contexto, sin eliminar las reservas. Pendiente en el ensayo. |
| 1 | `tests/data-integrity.test.ts`, aislamiento | Mismo falso positivo «anidados»; no prueba presencia de material restringido. Pendiente. |
| 5 | `tests/censos-e7p2.test.ts` | Fixtures anclados al paquete 3B: texto `validation.reviewedBy`, comparación byte a byte con su baseline, rechazo de borradores 3B ante 5B.1, validación del documento sobre hashes 3B y ruta de origen. El candidato solo rebindeó hashes para el ensayo: hace falta revisar resúmenes y evidencia y expresar ambas versiones en pruebas. No basta cambiar assertions ni declarar revisión humana. |

Los logs conservan los nombres y localizadores exactos. La inspección del candidato **no queda declarada verde** aunque el marcador sea un falso positivo. Las aprobaciones reales siguen vacías; faltan aprobación exacta de `component:censos`, al menos una escena con sus alcances/dependencias y `declaracionPublica`, además de los impedimentos editoriales y de derechos ya existentes. No se modificó la compuerta ni se levantó ninguna de las seis retenciones.

El primer intento de un subproceso `npm` en sandbox devolvió `EPERM` sin ejecutar `sync:check`; se repitieron los controles read-only con ejecución permitida y paquete 3B explícito, y pasó. Es evidencia del entorno, no un fallo del producto. Se conserva `controles-baseline/primer-intento-sandbox.json`. También se corrigió una comprobación auxiliar de bordes que usaba un buffer GEOS demasiado pequeño y resultaba vacío: la comparación final utiliza diferencia exacta, sin buffer. Ninguna de estas incidencias se ocultó como prueba exitosa del candidato inicial.

Verificación visual: diez cortes por versión/ancho, unidades prioritarias localizadas y seleccionadas, `s14` y `malvinas-07` sin geometría heredada, epílogo y 65 hitos; sin desbordes ni errores JS. Capturas y log íntegro del candidato en `/home/bucci/Proyectos/atlas-ensayo-e11-20261028/evidencia` fuera del repositorio. Se revisaron las capturas comparables de D.E. 21; la selección mejora sin atribuir una precisión visual superior al zoom disponible. La prueba sintética confirma que los recursos privados y las fichas/epílogo no aprobados no viajan, y que las imágenes licenciadas mantienen sus condiciones cuando una prueba usa aprobaciones ficticias. **El registro real permanece intacto**.

Advertencias heredadas: bundle JS de 595,25 kB que excede la recomendación de 500 kB; tamaño mayor de datos 5B.1; incertidumbres de terceros; límites retrospectivos y los defectos residuales fuente. Las pruebas no demuestran ausencia universal de fallos, ni rendimiento físico en teléfonos, ni resuelven derechos.

## E. Decisión técnica y alternativas concretas

5B.1 mejora fidelidad al insumo y pasa sus controles geométricos, pero **no supera la condición de rendimiento ni tiene cerrado el mantenimiento de fixtures/inspector/editorial**. No queda integrada. Mantener 3B conserva el comportamiento actual, con las deformaciones conocidas de D.E. 21/Martín García y las reservas de 4B: no es una aprobación cartográfica definitiva.

Para la revisión del autor quedan estas alternativas, sin comenzar más implementación:

1. **Continuidad operativa con 3B**, conservando las advertencias actuales y los impedimentos de publicación. Es lo aplicado en E11; permite seguir revisando el atlas completo sin aprobar esos defectos como definitivos.
2. **Nueva representación web derivada de 5B.1**, con arcos compartidos y protección explícita de componentes pequeños/contornos prioritarios; comprobar los diez cortes, fidelidad, procedencia y dependencias antes de promoverla. El ensayo 500 m demuestra que aumentar un intervalo global no basta. No mezclar parches geométricos con derivados 3B.
3. **Reducir el coste de render/caché solo si el perfil lo justifica**, conservando el alcance del atlas, la exactitud y la sincronización. Requiere otra autorización focal y mediciones equivalentes; no se implementó una funcionalidad ni se recortó contenido en E11. Optimizar únicamente el dibujo no resolvería por sí solo la transferencia ×5,56.

No se recomienda aceptar sin más una demora móvil próxima a 4,7 s de inicio y 2,5 s en cambios como el de 1960. El candidato aislado y su patch son evidencia de ensayo, no un conjunto listo para copiar sobre el clon.

## F. Aprobaciones, unidades y hashes

**Cero unidades editoriales operativas modificadas; los 303 SHA coinciden con la referencia inicial.** Se verificaron los 1.606 archivos previos sin cambios ni ausencias y el expediente E10 sigue vigente. `content/aprobaciones.json`, declaración pública, licencias y seis retenciones no se alteraron. No hay aprobaciones registradas y no corresponde repetir una revisión por cambios efectivos de E11 en el atlas operativo.

En el candidato experimental difieren exactamente cuatro unidades. La matriz de estatus, base física, escenas, acontecimientos, símbolos y epílogo mantienen sus hashes. **Estos hashes experimentales no deben aprobarse**: pertenecen a un candidato rechazado y sus resúmenes/procedencia editorial aún requieren revisión.

| Unidad | SHA operativo (conservado) | SHA del ensayo, no aprobable como definitivo |
|---|---|---|
| `component:censos` | `7ebc7821d3aa4afef7db1c42caf8b2e1ec17ed364d4fe839b81af878fdfb1970` | `9ed4e6bc9250096900b9c19d92679fb81358b1a6abe3b39ee1611a931973df33` |
| `component:limites-actuales` | `e251cf5ba99c0cfa8f9c7a8b031f5e79f7db21106813a04bb9003fe324f3b4fe` | `deae2be73875aa840998c8c779e45ea0920659a54c8bbc99cb19976b69f46479` |
| `component:jurisdicciones` | `7aed751c19164109cf7f4dcdfb43e9b6c9d2a070a915fe8e321c12723adfb881` | `e303c843ef5c2b6800a8d587edf90c37a1327b4ca015e3cdf2b354516b504819` |
| `component:estados` | `9e11c810078bcdf6ca8009c86ebc2197d9422816d8b651da32c2f81e3a86950b` | `0ae478fac3ee727825a703b9022644579808a8921b1aab3524987ff926bda6dc` |

Si se obtiene después un candidato aceptable, repetir: diez revisiones censales y la declaración global censal (11), revisión geográfica/de derechos y de publicación de los cuatro componentes afectados, sus portadores y advertencias, y las verificaciones de dependencias E1–E5/E7-P3. Las categorías y normas no se reescriben. Recalcular entonces hashes e inventario con el mecanismo existente, inspeccionar contenido y solo después registrar decisiones explícitas del autor. Aprobar un componente nunca aprueba sus escenas ni las unidades dependientes. Los contenidos narrativos sin cambio conservan su hash, pero su experiencia geográfica debe revalidarse con el paquete final.

El archivo `evidencia/preservacion-y-hashes.json` enumera los 303 identificadores, SHA y dependencias del inventario existente, además de los cuatro cambios hipotéticos. Los alcances obligatorios y dependencias efectivas siguen definidos por el contrato de publicación existente; no se creó un mecanismo nuevo de aprobaciones.

## Evidencia y reproducción

Índice verificable: `evidencia/SHA256SUMS`. Scripts de medición y patch en `reproducir/`; usan rutas concretas de este escritorio y dependencias ya instaladas. Originales, geometrías voluminosas, capturas y logs extensos permanecen en el ensayo privado. No copiar esos materiales a `public/` ni aplicar el patch automáticamente. Los informes geométricos registran Python 3.12.3, Shapely 2.1.2, GEOS 3.13.1; pyproj 3.7.2 y mapshaper 0.6.104 para el prototipo. No se instalaron ni actualizaron dependencias del atlas.

Para repetir controles del atlas conservado, desde `frontend/`: `npm run typecheck`; `ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" npm run sync:check`; `npm run provincias:check`; `npm run jurisdicciones:check`; `npm run estados:check`; `npm run estados:tiempos:check`; `npm run geobase:check`; `npm run events:check`; `npm run publish:check` (se espera bloqueo). Las compilaciones y las suites de E11 se hicieron en las copias aisladas; no es necesario reiniciar 5199/5206 para consultar los comparadores.

Las verificaciones originales se ejecutaron sobre la copia de `data/scripts/` en `auditoria-data`, con capas y originales seleccionados enlazados como lectura: `PYTHONDONTWRITEBYTECODE=1 PROJ_NETWORK=OFF <python-GIS> -B scripts/07_verify.py` y `scripts/08_check_all.py`. Ambos escriben sus informes únicamente en el ensayo. La optimización 500 m se hizo en otra copia aislada con `03_build_layers.py --years 1960 --interval 500`; no ejecutar estos generadores sobre los enlaces de solo lectura al proyecto. La comparación directa y la auditoría de atribuciones tienen sus scripts conservados; los controles de geometría del repositorio son la implementación de referencia.

**E11 — INTEGRACIÓN 5B.1: NO RECOMENDADA.**

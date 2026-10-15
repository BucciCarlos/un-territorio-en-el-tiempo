# Validación

14/10/2026. Todo es reproducible: `data/.venv/bin/python data/scripts/07_verify.py` (**500 pruebas, 0 fallas**). Informes completos en `derived/validation/` y `derived/inspection/`. Hoja de contacto visual: `derived/validation/contact_sheet.png`.

## 1. Sistema de coordenadas
Los diez `.prj` son idénticos y corresponden a `GEOGCS["WGS 84"…]` (EPSG:4326, longitud/latitud). **No hubo reproyección.** Los GeoJSON no declaran `crs` (el estándar asume WGS84). Codificación de atributos: UTF-8 (`.CPG`), sin caracteres corruptos en ningún nombre. *(Corrección a mi lectura de la Fase 1: ese «Ã³» se debía a mi lector, no a los datos.)*

## 2. Inspección de los originales
| Corte | Registros | Componentes | Vértices originales | Inválidas | `LINK_` vacío | `LINK_` repetido | Nombres «?» |
|---|---|---|---|---|---|---|---|
| 1869 | 291 | 424 | 617.305 | 1 | 1 | 0 | 0 |
| 1895 | 424 | 556 | 719.599 | 1 | 1 | 0 | 1 |
| 1914 | 454 | 588 | 743.150 | 1 | 0 | 0 | 0 |
| 1947 | 483 | 732 (731 útiles) | 931.777 | 0 | 0 | 2 pares | 0 |
| 1960 | 508 | 755 | 946.759 | 0 | 0 | 0 | 0 |
| 1970 | 508 | 756 | 947.758 | 0 | 0 | 0 | 0 |
| 1980 | 519 | 767 | 958.552 | 0 | 0 | 0 | 0 |
| 1991 | 524 | 771 | 963.248 | 0 | 0 | 0 | 0 |
| 2001 | 533 | 781 | 967.104 | 0 | 0 | 0 | 0 |
| 2010 | 527 | 776 | 967.110 | 0 | 0 | 0 | 0 |

(Los componentes de 1947 son 731 sin la unidad excluida; el informe de inspección da 732 con ella.)
Sin geometrías nulas ni vacías, sin coordenadas fuera de rango, sin nombres vacíos ni con espacios extremos, sin solapes entre unidades (0,0 km² en el original).

## 3. Incidencias de la fuente (documentadas, no ocultas)
| # | Incidencia | Cortes | Tratamiento |
|---|---|---|---|
| 1 | **Autointersección** en «Piedra Blanca» (Catamarca, `LINK_` 10901), anillo con cruce en (−65,6652; −28,4178) | 1869, 1895, 1914 | Registrada como `invalida_en_original`. La simplificación topológica la resuelve; la capa publicada es válida |
| 2 | **Unidad degenerada «Montecarlo»** (Misiones, 1947): 4 vértices casi colineales, 0,000 km² | 1947 | **Excluida** y registrada (483 → 482). No se inventó geometría. Aviso `UNIDAD_EXCLUIDA` |
| 3 | `LINK_` **vacío** en «Islas Malvinas» | 1869, 1895 | `id` derivado `1869-94-islas-malvinas` (flag `id_derivado`); `link_original` vacío |
| 4 | `LINK_` **repetido**: Montecarlo/San Pedro (54422); La Plata/Las Conchas (06142) | 1947 | Montecarlo excluida; Las Conchas recibe `id` derivado `1947-06-las-conchas` |
| 5 | Dos unidades con **el mismo nombre** en Tucumán («Graneros», LINK_ 90595 y 905952) | 1914 | Se conservan; los `id` difieren |
| 6 | Nombre con **«?»** («San Bernardo?») | 1895 | Se conserva; flag `nombre_incierto_segun_autor` |
| 7 | Unidades **aproximadas o artificiales** declaradas por el autor («Fronteras» 1869; «Zona Nacional Puerto La Plata» 1960) | 1869, 1960 | Flag `poligono_aproximado_segun_autor`. (El autor cita también «Puerto» en 1895: no hay unidad con ese nombre en el archivo) |
| 8 | Códigos de provincia **actuales** aplicados a todos los cortes; el código «99» (`PROV_COD` de «Patagonia resto» en 1869; `TERR1947` de la Zona Militar de Comodoro Rivadavia en 1947) no es una provincia | todos | `prov_nombre_actual` = null para «99»; aviso `NO_PROVINCIAS_HISTORICAS` |

## 4. Transformaciones y su efecto
Parámetros y herramientas en `provenance.json`. Resumen: lectura WGS84 → exclusión de degeneradas → **mapshaper** (`snap` por defecto + Visvalingam, intervalo **500 m**, `keep-shapes`) → restauración de componentes ≥ 1 km² → validación GEOS → reparación explícita si hace falta → orientación horaria → 4 decimales.

**Por qué mapshaper y `snap`:** simplificar cada polígono por separado deja huecos y solapes entre vecinos. Mapshaper simplifica los bordes compartidos como un solo arco. Sin `snap`, algunos bordes del original no se reconocen como compartidos (los vértices no coinciden exactamente) y la capa de 1869 salía con **17 pares de unidades solapadas (3,9 km²)**; con `snap` el solape es **0**. El original tiene 0 solapes.

| Corte | Entidades orig → capa | Componentes orig → capa | KB (gzip) | Vértices capa | Δ área total | Reparaciones (make_valid) | Unidades con \|Δ área\| > 5 % |
|---|---|---|---|---|---|---|---|
| 1869 | 291 → 291 | 424 → 357 | 683 (171) | 31.068 | +0,0011 % | 1 | 9 |
| 1895 | 424 → 424 | 556 → 489 | 839 (203) | 37.173 | +0,0013 % | 1 | 9 |
| 1914 | 454 → 454 | 588 → 520 | 869 (210) | 38.313 | +0,0013 % | 1 | 5 |
| 1947 | 483 → **482** | 731 → 663 | 1087 (274) | 48.799 | −0,0036 % | 1 | 5 |
| 1960 | 508 → 508 | 755 → 688 | 1104 (279) | 49.677 | −0,0036 % | 3 | 5 |
| 1970 | 508 → 508 | 756 → 689 | 1105 (278) | 49.736 | −0,0037 % | 3 | 4 |
| 1980 | 519 → 519 | 767 → 699 | 1113 (280) | 50.013 | −0,0037 % | 3 | 5 |
| 1991 | 524 → 524 | 771 → 704 | 1117 (282) | 50.148 | −0,0037 % | 3 | 5 |
| 2001 | 533 → 533 | 781 → 714 | 1124 (283) | 50.373 | −0,0037 % | 3 | 5 |
| 2010 | 527 → 527 | 776 → 709 | 1122 (283) | 50.370 | −0,0037 % | 3 | 3 |

(Las «reparaciones» se cuentan por evento: la unidad chaqueña «Libertad» se repara dos veces en 1960–2010, por lo que esos cortes suman 3 eventos sobre 2 unidades; ver cada informe.)

**Islas y componentes.** `keep-shapes` conserva al menos un polígono por unidad, pero elimina islas pequeñas. Se **restauraron** 11–12 componentes de ≥ 1 km² por corte (islas de la costa bonaerense — unidad «Frontera (costa)» en 1869, «Villarino» después —, del delta del Paraná — «Las Conchas» y «San Fernando» —, de Tierra del Fuego — «Ushuaia» — y, en 2010, de la Comuna 04 de Capital), recortándolos contra los vecinos para no crear solapes. Se **perdieron** ≈ 67 componentes menores de 1 km² (el mayor, 0,96 km²), de ≈ 18 km² en total (0,0007 % de la superficie), listados en cada informe (`componentes_perdidos_menores`). No se perdió ninguna entidad.

**Diferencia de superficie.** A nivel nacional es < 0,004 % en todos los cortes. Por unidad: mediana 0,04 %, percentil 95 ≈ 1 %, percentil 99 ≈ 6 %. Las **55 unidades-corte con |Δ| > 5 %** son todas pequeñas (≤ 18 km²; 53 de Capital Federal y 2 de Buenos Aires). El peor caso: un distrito escolar extinto de Capital (0,73 km², −91 % en 1960 y 1970). La capa **no sirve para medir superficies**; el aviso `SIMPLIFICACION_WEB` lo dice.

**Reparaciones.** Tras simplificar y redondear aparecieron autointersecciones o componentes degenerados en 1–2 unidades por corte: la de las islas de la costa bonaerense («Frontera (costa)»/«Villarino») en los diez cortes y, de 1960 a 2010, la del departamento chaqueño «Libertad» (dos eventos de reparación). `make_valid` devolvió el mismo polígono sin los fragmentos degenerados (cambio de área ≤ 0,002 km²). Cada una está registrada con motivo, área antes y después, y el flag `geometria_reparada_make_valid`.

**Preguntas de procedimiento.** Ninguna geometría se corrige en silencio: toda exclusión, reparación, restauración y pérdida figura en `derived/validation/layer_AAAA.json`, y el verificador comprueba que cada reparación registrada esté marcada en las propiedades.

## 5. Comparación con la fuente original
Para cada corte: nº de entidades (cuenta de `.shp` = informe), componentes, área total y por unidad, solapes, bbox dentro del bbox original (±0,01°), hash del shapefile en `original/MANIFEST.json` = hash registrado en `provenance.json`, hash de la capa = `integrity.json`. Revisión visual de los diez cortes: sin huecos groseros ni deformaciones (`contact_sheet.png`).

## 6. Pruebas automáticas (`07_verify.py`)
500 comprobaciones agrupadas:
| Grupo | Qué comprueba |
|---|---|
| originales | Hash del zip; ningún archivo restringido extraído; originales sin modificar (hash = MANIFEST); `.prj` WGS84 |
| capa AAAA (×10) | FeatureCollection; entidades (= original − excluidas, = informe, = integrity); hash y tamaño; `id` único (por capa y entre cortes) e igual a `Feature.id`; propiedades obligatorias; `anio`; nombres no vacíos y sin mojibake; `prov_cod` conocido; `prov_nombre_actual` coherente; vocabulario de `flags`; sin geometrías nulas; solo (Multi)Polygon; **validez GEOS**; sin `crs`; rango de coordenadas; bbox; orientación horaria; precisión; Δ área total < 0,01 %; solapes < 1 km²; cada reparación e id derivado registrados y marcados; coherencia con `provenance.json` |
| metadatos | Unicidad de ids; 10 períodos y 10 capas; fuentes con licencia verificada y URL, no sintéticas, sin marcadores restringidos; capas y períodos se declaran mutuamente; ninguna capa ni período marcado «validado»; resumen vacío con estado `pending`; incertidumbre con nota; la capa declara qué NO representa; advertencias esenciales en cada corte; orden cronológico |
| correspondencias | Los ids existen en las capas; cada archivo cubre todas las unidades de ambos cortes; incluye el aviso |
| restringidos | Sin archivos IPUMS/INDEC/ANIDA/«secc CF» en el árbol publicable ni en `original/`; sin marcadores ANIDA ni CC BY-NC-ND en los datos; sin marca `synthetic` |

**Prueba negativa realizada:** se corrompió temporalmente una capa (id duplicado, anillo invertido, geometría en lazo, bbox absurdo) y una fuente (se añadió «ANIDA»); el verificador dio **11 fallas** y detectó todas. Luego se restauraron los archivos y volvió a dar 0.

**Límites de la verificación:** no detecta datos «equivocados pero bien formados»; no valida la historia (eso es revisión humana); no se probó compatibilidad ejecutando el frontend (no se modificó ni se ejecutó).

## 7. Correspondencias entre cortes (documentación de cambios)
Resumen de relaciones geométricas (originales, Albers de área igual; criterios en cada archivo):
| Par | Coincidentes | Modificadas | Subdivididas | Fusionadas | Reorganizadas | Sin contraparte |
|---|---|---|---|---|---|---|
| 1869→1895 | 207 | 4 | 55 | 4 | 6 | 1 |
| 1895→1914 | 318 | 0 | 21 | 7 | 16 | 0 |
| 1914→1947 | 336 | 1 | 7 | 12 | 17 | 0 |
| 1947→1960 | 423 | 0 | 8 | 2 | 7 | 0 |
| 1960→1970 | 497 | 0 | 3 | 1 | 2 | 0 |
| 1970→1980 | 491 | 2 | 6 | 1 | 2 | 0 |
| 1980→1991 | 514 | 0 | 5 | 0 | 0 | 0 |
| 1991→2001 | 509 | 0 | 2 | 0 | 6 | 0 |
| 2001→2010 | 512 | 0 | 0 | 0 | 1 | 0 |

**Lectura cuidadosa:**
- Lo más visible: en 1869→1895 «Patagonia resto» + «Colonia Chubut» (≈ 766.000 km²) se reorganizan en 19 unidades, «La Pampa» en 14, «Chaco Austral» en 7 y «Chaco Boreal» en 5. Es un cambio de **cómo se tabula** el espacio con unidades casi sin nombre propio antes de 1895; no es, por sí solo, un cambio de jurisdicción ni de control.
- Los nombres engañan: «San Rafael» (Mendoza) aparece en 1869→1895 fusionada con «Frontera», en 1914→1947 se subdivide (Gral. Alvear) y en 1947→1960 otra vez (Malargüe). «Resistencia» (1914 y 1947) no cubre lo mismo. **No se asume correspondencia por nombre.**
- La alta proporción de coincidentes es en gran parte un **efecto del método** (el autor mantiene constantes los bordes no modificados).

## 8. Pendientes de validación
1. Revisión histórica humana (rótulos, advertencias, uso en fichas) antes de marcar las capas como `validated`.
2. Evaluar la capa INDEC 2022 y los archivos IPUMS por separado (ver `LICENCIAS.md`).
3. Decidir el tratamiento de Malvinas, islas del Atlántico Sur y Sector Antártico en el visor (el autor las incluye por criterio propio).
4. Medir el rendimiento de render con las capas reales (≈ 300–530 unidades y ≈ 50.000 vértices por corte).
5. Las correspondencias usan una proyección y umbrales elegidos aquí; un equipo de investigación debería revisarlos antes de mostrarlas.

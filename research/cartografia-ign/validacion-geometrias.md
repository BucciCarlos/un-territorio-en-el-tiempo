# Validación de geometrías

14/10/2026. Scripts: `scripts/descargar.py`, `validar.py`, `simplificar.py`, `contacto.py`. Hoja de contacto: `muestras/contacto_capas.png`.
Sin shapely ni GIS instalados: la validación es de estructura, conteos, rangos y revisión visual. **No probé topología** (huecos, solapamientos, validez OGC).

## Resultados por capa (descarga completa, `f=geojson`, `outSR=4326`)
| Capa | Corte | Entidades | Tipo | Vértices | Tamaño | bbox (lon, lat) |
|---|---|---|---|---|---|---|
| 18 | 1782 | 13 | Polígono/Multi | no medido (≈ 1 M, por tamaño) | 36,5 MB | −75,7…−52,1; −56,0…−12,7 |
| 15 | 1820 | 24 | Polígono/Multi | 954 k | 40,6 MB | −75,7…−26,3; −59,5…−12,8 |
| 13 | 1825 | 28 | Polígono/Multi | 966 k | 41,0 MB | −75,7…−34,7; −56,0…−12,6 |
| 11 | 1852–61 | 4 | Polígono/Multi | 661 k | 28,2 MB | −72,4…−26,3; −59,5…−22,4 |
| 10 | dominio indígena | **2** | Polígono | **102** | 4,7 kB | −73,5…−59,1; −54,7…−23,8 |
| 5 | 1884 | 25 | Polígono/Multi | 1,01 M | 43,0 MB | −74,0…−13,6; −90…−21,8 |
| 7 / 8 | 1884, territorios / provincias | 10 / 15 | Polígono/Multi | 488 k / 522 k | 20,8 / 22,3 MB | — |
| 3 | 1943 | 25 | Polígono/Multi | 1,0 M | 42,6 MB | −74,0…−22,7; −90…−21,8 |
| 1 | 1955 | 24 | Polígono/Multi | 1,01 M | 43,0 MB | −74,0…−13,6; −90…−21,8 |
| 16 | 1782, capitales | 8 | Punto | 8 | 1,4 kB | −68,5…−57,6; −34,6…−17,1 |
| 14 / 9 | 1820 / 1852, límites | 31 / 12 | Línea | 11 k / 5 k | 0,5 / 0,2 MB | — |

- Ninguna entidad con geometría vacía. Todas con coordenadas válidas en WGS84.
- Los bbox llegan a −90° en 1884, 1943 y 1955 porque incluyen el sector antártico.

## Calidad geométrica: hallazgos

### 1. La línea de costa es moderna y muy detallada; el interior es esquemático
Cada capa tiene aproximadamente 1 millón de vértices, concentrados en la **costa actual** (fiordos de Tierra del Fuego, delta). Los límites internos entre jurisdicciones son pocos y suaves (capa 9: 12 líneas, ~5 k vértices; capa 10: 102 vértices en total). El nivel de detalle da una **falsa precisión histórica**: la costa de 1782 es la de hoy.

### 2. Los cortes no tienen el mismo alcance geográfico
- **1782, 1820, 1825:** abarcan una región mayor (Bolivia, Paraguay, Uruguay, partes de Brasil y Chile), con bbox hasta −75,7° de longitud.
- **1852–61:** sin los países vecinos, pero con islas del Atlántico Sur hasta −26,3° de longitud (probablemente Georgias y Sandwich del Sur; no verificado).
- **1884, 1943, 1955:** recortados al **contorno actual** del país (+ sector antártico).
Esto significa que 1884+ es «el contorno actual dividido en jurisdicciones» y 1782–1825 es «una región de la que Argentina es una parte». No son el mismo tipo de objeto.

### 3. «Jurisdicción» no es «control» en los propios mapas
- **1782 (capa 18):** la Intendencia de Buenos Aires cubre toda la Patagonia hasta el sur, y el Gran Chaco aparece **en blanco**. La fuente (fascículo) dice que «gran parte de la superficie del virreinato correspondía a territorios bajo dominio indígena». El mapa trata distinto dos espacios que el mismo texto describe como bajo dominio indígena.
- **1820 (capa 15):** la Intendencia de Buenos Aires abarca el sur completo; el Chaco sí figura como «territorio bajo dominio indígena».
- **1852–1861 (capa 11), medido sobre las entidades:** «Estado de Buenos Aires» (≈148 de ≈281 grados² sumando ambos, ~53 %; es solo una medida orientativa en grados, no equivalente en área) se extiende de −34° a −59,5° de latitud y hasta −26,3° de longitud: incluye **toda la Patagonia, Tierra del Fuego y las islas del Atlántico Sur**. «Confederación Argentina» ocupa solo la franja −34,4° a −22,4° (litoral, interior y Chaco). Es decir, el mapa asigna el sur al Estado de Buenos Aires por herencia de la Intendencia (jurisdicción nominal), con un efecto visual engañoso si se lee como control: la capa 10 (dominio indígena) se superpone a ambos, y hay que mostrarlas juntas.
- **1884 (capa 5):** los territorios nacionales cubren la Patagonia y el Chaco. Es la organización jurídica posterior a las campañas (1879–1884), consistente con el relato, pero la ocupación efectiva fue posterior en varias zonas (no verificado).

### 4. La capa de dominio indígena es un esquema, no un dato territorial
- Son **2 polígonos** (Patagonia y Gran Chaco) con 102 vértices. Cada uno es un contorno suave dibujado a mano (ver la hoja de contacto, panel «capa 10 sola»).
- **No tiene atributo de fecha**: el mismo par de curvas se usa en mapas de 1782, 1825–1852 y 1852–1861.
- **No distingue pueblos**, ni zonas de influencia, ni superposición, ni incertidumbre. Su contorno no se corresponde de forma obvia con «Chaco, Pampa y Patagonia» como los nombra el relato del IGN; no verifiqué cuánto de la Pampa queda dentro.
- No hay una capa REST para el mapa de «Distribución de los pueblos indígenas (siglos XVI–XVII aprox.)»: solo existe como imagen JPG.

### 5. Entidades inconsistentes
- **Capa 13:** hay una entidad con `Detalle` vacío; los nombres no son únicos (24 distintos de 28); «Buenos Aires (1828). Ocupado por la fuerza por Gran Bretaña (1833)» se repite en 4 polígonos; los medidos (OBJECTID 24 y 27) agrupan islas del Atlántico Sur (33 y 3 partes) y dos más son tan pequeños que desaparecen al simplificar. «Territorio ocupado por Chile (1843)» tiene 498 partes (archipiélago fueguino).
- **Capa 15:** 22 nombres distintos para 24 entidades (la Intendencia de Buenos Aires aparece dividida; «Gobernación de Chiquitos» dos veces).
- **Capa 11:** 4 polígonos con 2 nombres.
- **Capa 3:** falta el `OBJECTID` 21 (llega a 26 con 25 entidades) y la capa 11 también (falta el 3), lo que sugiere ediciones sin documentar.

### 6. Malvinas y Antártida
Las Malvinas aparecen en todas las capas, incluidos cortes anteriores a 1833, y a veces como unidad con «Ocupado por la fuerza por Gran Bretaña (1833)». Es la posición del Estado argentino, no una descripción neutral de quién administraba qué en cada fecha. Cualquier uso público tiene que decidir y explicitar este criterio (y revisar la Ley 22.963/24.943, que regula la representación oficial del territorio).

### 7. Simplificación
Con Douglas-Peucker a 0,02° (~2 km): cada capa baja a 0,03–0,2 MB y ~1.500–9.500 vértices. **Se pierden 2 entidades en la capa 13** (los dos islotes de «Buenos Aires (1828)…», que colapsan). Las islas pequeñas del Atlántico Sur son sensibles y requieren un tratamiento explícito. Servidor: `maxAllowableOffset` produce un resultado equivalente sin descargar los 40 MB (3–5 s).

### 8. Topología
No evaluada. En la hoja de contacto no veo huecos groseros entre polígonos; sí hay un hueco intencional en el Chaco de 1782 (ver 3).

## Hallazgos que cambian el uso de los cortes

### A. Los «cortes» son mapas de período, no instantáneas
El catálogo de ANIDA (`muestras/anida_maps.json`) titula los mapas por períodos: **1820–1825, 1825–1852, 1852–1861, 1884–1943, 1943–1954, 1955–1990** (el servicio REST los rotula con un solo año: 1820, 1825, 1852, 1884, 1943, 1955). Cada capa resume una configuración que se mantuvo durante todo el período.
Consecuencia verificable: la capa «República Argentina (1884)» incluye el «Territorio nacional de los Andes» y el «Territorio Nacional Bermejo (Formosa)»; según mi conocimiento general (**no verificado en esta fase**), Los Andes se creó en 1900. Es decir, la capa «1884» no es lo que existía en 1884, sino la unión del período 1884–1943. Si la app dice «1884» está mal; debe decir «1884–1943».

### B. Contradicción interna del IGN en 1943–1954 (verificada contra la imagen oficial)
En la capa 3 y en el mapa oficial «República Argentina 1943-1954» (`muestras/img_ign/formterrit_1843_1954_96.jpg`, fuente: Chiozza 1977), **Chaco, Formosa, Misiones, La Pampa, Neuquén, Río Negro, Chubut y Santa Cruz figuran como «Provincia»**. Solo Tierra del Fuego y una «Zona Militar de Comodoro Rivadavia» figuran como «Territorio Nacional / Zona Militar».
Pero el relato del propio IGN dice que las provincias actuales «se fueron constituyendo en la década de 1950 a partir de la provincialización de los territorios nacionales, proceso que finaliza en 1991». Por lo tanto el mapa 1943–1954 **contradice el texto que lo acompaña**. Según mi conocimiento general (sin verificar, a contrastar con fuente primaria) esas unidades eran territorios nacionales hasta 1951–1957. **Esta capa no puede usarse tal cual** sin una corrección documentada por el equipo, que a su vez necesita fuente primaria.
Además, el mapa **1955–1990** muestra como provincias a todas las anteriores, lo que puede ser anacrónico para los años 1955–1957 y los siguientes, ya que Tierra del Fuego pasó a ser provincia recién con el proceso que el IGN fecha en 1991. La capa agrupa un período largo.

### C. Los polígonos de 1782–1861 incorporan «herencia» jurisdiccional
En 1825 y en 1852–1861 el sur (Patagonia, Tierra del Fuego, islas del Atlántico Sur) está asignado a «Buenos Aires». Es una jurisdicción nominal heredada de la Intendencia, no una descripción de quién ocupaba o controlaba ese espacio (el IGN mismo lo dice en su relato). La app debe explicarlo, porque el color de «Buenos Aires» cubriría más de la mitad del mapa.

### D. Capas sin respaldo a nivel de entidad
Ni el servicio ni el catálogo dan la fuente, la fecha de creación o el grado de certeza de cada polígono.

## Cobertura de los atributos para interacción
| Necesidad | ¿Disponible? |
|---|---|
| Nombre legible de cada jurisdicción | **Sí** (`Detalle`, `Nombre`, `FNA`), aunque con valores vacíos o repetidos |
| Tipo (provincia, territorio nacional, intendencia) | **Sí** en 1, 3, 5, 7, 8 (`Objeto`); en 1782 y 1820 va dentro del nombre |
| Fecha o período de cada entidad | **No.** Solo el título de la capa. Ninguna entidad dice cuándo se creó |
| Fuente por entidad | **No** |
| Identificador estable entre cortes | **No.** `OBJECTID` cambia por capa |
| Nivel de certeza / incertidumbre | **No** |
| Descripción para ficha | **No.** El relato del IGN es por etapa, no por entidad |
| Relación con unidad actual | **No.** Habría que construir una tabla de equivalencias a mano |

## Contrato común propuesto (no aplicado)
Sin transformar todavía, un contrato mínimo que conserva las categorías originales:
```
corte:      { id, titulo, anio_ref, tipo_corte ("jurisdiccion_colonial"|"entidad_politica"|"organizacion_estatal"),
              extension ("regional"|"contorno_actual"), capa_ign, fuente_cartografica, fuente_narrativa[] }
entidad:    { id, corte_id, nombre_original, tipo_original, nombre_normalizado, categoria_historica,
              relacion_con_control ("jurisdiccion_nominal"|"declarada"|"no_determinado"), advertencia }
indigena:   { id, nombre_capa, representa ("esquema_generalizado"), pueblo: null, certeza: "baja", nota }
```
`categoria_historica` y `relacion_con_control` son decisiones del equipo, no del IGN, y deben figurar como tales.

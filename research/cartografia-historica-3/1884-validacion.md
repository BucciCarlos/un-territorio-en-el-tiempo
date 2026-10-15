# 1884 — Validación de las gobernaciones contra la Ley 1532

14/10/2026. Parte de `../cartografia-historica-2/muestra/territorios-1884.geojson` (Fase 5E) y lo contrasta con el texto legal, con la cartografía actual y con la bibliografía. Reproducible con `scripts/validar_1884.py` (ver §10).

## 1. Resultado
| | |
|---|---|
| **Clasificación de la capa** | **Jurisdicción administrativa nominal, documentada.** Nunca control efectivo |
| **Capa candidata** | `muestras/1884/territorios-1884-candidato.geojson`: **6 gobernaciones** (La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego) |
| **Retiradas respecto de 5E** | **Chaco y Formosa** (ver §7). Misiones no tiene geometría posible (§3) |
| **Estado** | **APTO PARA INTEGRACIÓN PROVISIONAL**, con las advertencias de §8, solo a escala nacional |
| **Integridad** | 0 solapes y 0 huecos entre vecinas; todas las geometrías válidas; versión y hash fijados (§10) |

La muestra de 5E tenía 8 polígonos y una comprobación con tolerancia de 0,1°, que ocultaba dos problemas que aquí aparecen: el **meridiano 10º** quedaba ~11 km más al este de lo que dice la ley (§5) y el **paralelo 28º15′ del Chaco** estaba dibujado en 28º00′ (§7).

## 2. El texto legal y sus ediciones
Ley 1532 de organización de los Territorios Nacionales. Publicada en *Registro Nacional* 1882/84 (tomo 1874-1890, 3.ª parte), p. 857.

| Edición | Qué es | Independencia |
|---|---|---|
| **educ.ar, Archivo histórico** (https://backend.educ.ar/refactor_resource/get-attachment/22718) | Transcripción mecanografiada (22 kB de texto) con «Fuente: Registro Nacional 1882/84, p. 857». **Al final** trae «Sanción: 1 de octubre de 1884 – Promulgación: 16 de octubre de 1884» (5E solo había leído la portada, que decía 16/10) | Base |
| **PDF de un sindicato docente** (unterseccionalroca.org.ar) | **Es el mismo archivo** (mismos bytes: 128 282) | No independiente |
| **Wikisource** («Texto original»; 16 revisiones desde 2007) | Otra transcripción, con «Sancionada: 1º de Octubre 1884 / Promulgada: 16 de Octubre 1884» | Independiente de educ.ar en la transcripción (no del original) |
| **Infoleg** (norma 48923, https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923) | Ficha: «01-oct-1884», «Publicada en Registro Nacional… pág. 857», «ORGANIZACIÓN Y LÍMITES DE LOS TERRITORIOS NACIONALES». **No trae el articulado** (la URL `/texto` devuelve 404) | Fecha de sanción |
| **Escaneo del *Registro Nacional* 1882/84** | **No lo localicé** (archive.org tiene el tomo 8, 1878-81, pero no el de 1882-84) | — |

**Comparación palabra por palabra de educ.ar y Wikisource** (3 236 vs 3 225 palabras): 13 diferencias, 12 de ellas de puntuación, ortografía o encabezados. **Una sola es sustantiva**: el límite sur del Chubut (§6).

### Fecha normativa aplicable
- **Sanción: 1 de octubre de 1884.** **Promulgación: 16 de octubre de 1884.** Concuerdan Infoleg (1/10), educ.ar y Wikisource (ambas fechas). Un artículo de la revista *Nordeste* da «18 de octubre» (no lo vi: referencia por resumen de búsqueda) y Wikipedia llama «sancionada» al 16/10: **se descartan como errores de rótulo** salvo que aparezca el decreto.
- **Fecha de inicio de la capa: 1884-10-16** (promulgación; es la que usa OHM). La fecha de **publicación oficial** (que condiciona la entrada en vigencia) **no está determinada**: no tengo el número de *Registro Nacional* con la fecha.
- **Vigencia:** derogada por la ley 14.315 (1954, «de objeto cumplido»), con reformas de 1889, 1890 y 1897 según una fuente secundaria (resumen de Gallucci, *Anuario de Estudios Americanos*; no verificada en el original). **La capa no fija fecha de fin**: ver §8.
- **Organización efectiva posterior:** la ley establece la división «para los efectos de la administración, sin perjuicio de lo que se establezca oportunamente por la ley general de límites». Los gobernadores se nombraron después de 1884 (no verifiqué fechas).

## 3. Las gobernaciones y sus nombres
El artículo 1 enumera **nueve** gobernaciones, no ocho. 5E trabajó con ocho (sin Misiones). Nombres literales de la ley, y su tratamiento:

| Inc. | Nombre literal | En la capa candidata | Observación |
|---|---|---|---|
| 1º | Gobernación de La Pampa | Sí | |
| 2º | Gobernación del Neuquén | Sí | |
| 3º | Gobernación del Río Negro | Sí | |
| 4º | Gobernación del Chubut | Sí | Discrepancia textual §6 |
| 5º | Gobernación de Santa Cruz | Sí | Tramo sin demarcar en el hielo patagónico |
| 6º | Gobernación de la Tierra del Fuego | Sí | «con sus límites naturales, según tratado del 23 de julio de 1881, y además la Isla de los Estados» |
| 7º | Gobernación de Misiones | **No** | «con sus limites actuales»: no hay definición geométrica |
| 8º | Gobernación de Formosa | **No** | §7 |
| 9º | Gobernación del Chaco | **No** | §7 |

«Territorio Nacional del X» es la denominación posterior (y la de OHM); la ley dice «gobernaciones». Cada *feature* lleva el nombre literal en `nombre` y el de la provincia actual en `nombre_actual_provincia`.

## 4. Qué segmentos están verificados y cuáles son aproximaciones
Cada vía de la geometría (450 en las seis gobernaciones) se clasificó por separado y está en `muestras/1884/segmentos-1884.geojson`. Niveles:

- **A. Verificado numéricamente contra el texto legal**: paralelo o meridiano cuyo valor coincide con el de la ley (o con el tratado de 1881) dentro de 300 m.
- **B. Costa actual** (la ley dice «la costa del Atlántico»).
- **C. Río: curso actual** (la ley nombra el río; no se comprobó el cauce de 1884).
- **D. Frontera internacional actual** (la ley dice «línea divisoria con Chile»).
- **E. Aproximación posterior, empalme sin valor legal o límite provincial actual.**

Porcentaje del perímetro de cada gobernación por nivel (suma de longitudes de vías; las vías compartidas cuentan en ambas):

| Gobernación | A verificado | B costa | C río | D frontera | E aproximación | Perímetro |
|---|---|---|---|---|---|---|
| La Pampa | 22 % | – | 37 % | – | **41 %** | 1 945 km |
| Neuquén | – | – | 40 % | 50 % | 9 % | 2 047 km |
| Río Negro | 19 % | 20 % | 44 % | 5 % | 12 % | 2 929 km |
| Chubut | 26 % | 51 % | – | 24 % | – | 3 410 km |
| Santa Cruz | 11 % | 45 % | – | 44 % | – | 2 919 km |
| Tierra del Fuego | 11 % | 89 % | – | – | – | 1 888 km |

**Solo lo que está en A es «reconstrucción verificada».** El resto es aproximación con cartografía contemporánea. Esto se declara en cada *feature* (`perimetro_pct_por_verificacion`).

## 5. Paralelos y meridianos

### Paralelos (nivel A)
| Vía OHM | Valor trazado | Valor legal | Desviación | Dónde |
|---|---|---|---|---|
| 201996061 | 35,00008°S | 35º | 8 m | La Pampa / Córdoba |
| 201996028 | 35,99948°S | 36º | 58 m | La Pampa / Mendoza y San Luis |
| 205149652 | 41,99988°S | 42º | 13 m | Río Negro / Chubut |
| 205152515 | 45,99999°S | 46º | 1 m | Chubut / Santa Cruz (ver §6) |
| 205156182 | **28,00001°S** | **28º15′** | **27 749 m** | Chaco (por eso Chaco queda fuera) |

### Meridianos (el problema de fondo)
La ley dice «meridiano 5º de Buenos Aires» y «meridiano 10º», **sin dar su longitud de Greenwich**. Según un trabajo de agrimensura (Manzano, «El Meridiano X de Buenos Aires», Congreso de Agrimensura, Mendoza; **fuente técnica no revisada por pares**):
- No hay valor oficial de la longitud del meridiano X, ni del límite materializado.
- Los antecedentes dan el meridiano de Buenos Aires entre 58°19′16″ y 58°22′52″ O; el autor adopta **58°22′22″ O** (Plaza de la Victoria), de donde: **V = 63°22′22″ O (−63,3728)** y **X = 68°22′22″ O (−68,3728)**.
- En 1881 Otamendi trazó una línea entre Mendoza y La Pampa; en 1882 se objetó y Domínguez dio otra, **4 800 m** distinta; Pico (1898) replanteó la de Otamendi con **12 km** de discrepancia.
- **La Ley 5217 (1907) fijó la línea Otamendi como límite Mendoza–La Pampa**, que **no es un meridiano**: valor promedio 68°15′ O. El límite Neuquén–Río Negro es su prolongación replanteada por Pico: **68°15′17,8″ O (Decreto-Ley 18.501/1969)**.

| Vía OHM | Trazado | Referencias | Desviación | Estado |
|---|---|---|---|---|
| 200816645 y 201996058 (meridiano V) | −63,3844 y −63,3819 | V teórico −63,3728 | **1 032 m y 775 m** | Aproximado (~1 km) |
| 201996059 (meridiano X, La Pampa/Mendoza) | −68,2501 | línea Otamendi ≈ −68,25; X teórico −68,3728 | 7 m de Otamendi; **10 909 m del teórico** | **Aproximación posterior** (Ley 5217/1907) |
| 205149650 (Neuquén/Río Negro) | −68,25 | Pico −68,2549 | ~400 m de Pico; ~10,9 km del teórico | **Aproximación posterior** (DL 18.501/1969) |
| 201996062 (empalme La Pampa) | −65,1173 | La ley no define este tramo | – | Empalme entre el paralelo 36º y el 35º; coincide con el límite San Luis–Córdoba actual |
| 203668855 y 205196635 (Tierra del Fuego) | −68,56667 | Tratado de 1881: 68°34′ O = −68,5667 | **0 m** | **Verificado** |

**Consecuencia.** En 1884 el límite oeste de La Pampa y de Río Negro estaba **indefinido en un rango de hasta ~11 km** (y objetado por los técnicos), y el trazado usado es el posterior. No hay forma de «corregirlo» sin elegir una longitud de Buenos Aires: la capa conserva la línea posterior y **declara** el desplazamiento.

## 6. El límite sur del Chubut: discrepancia sin resolver, no «errata corregida»
- educ.ar (Registro Nacional): «Al Norte, el paralelo 42º. Al Este, la costa… Al Oeste… y **al sur el paralelo 42º**».
- Wikisource («Texto original»): «…y **al sur el paralelo 46º**».
- **No puedo saber cuál reproduce la página 857 impresa.** En 5E dije «errata de la ley»; era una afirmación sin contraste, y puede ser un error de transcripción de educ.ar.

Evidencia convergente de que la ley quiso decir 46º, **sin que reemplace al original**:
1. El inciso 5 fija como **norte** de Santa Cruz el paralelo 46º en ambas ediciones. Con 42º/42º quedaría una franja 42º–46º sin gobernación.
2. La Ley 14.408 (1955, art. 1 inc. b), texto leído en 5E, repite 42º y 46º para Chubut.
3. Un artículo y una publicación de 1914 sobre el Chubut (referidos por búsqueda; no leí los originales) dan 46º.

**Decisión:** la geometría usa 46º (como OHM), el *feature* del Chubut lleva `nota_texto_legal` que explica la discrepancia, y se deja como **tarea pendiente consultar el escaneo del *Registro Nacional* 1882/84** (Biblioteca del Congreso, Biblioteca Nacional o AGN).

## 7. Por qué Chaco y Formosa quedan fuera
**Chaco** (relación 2959820).
- La ley: sur y oeste por el «arroyo del Rey hasta encontrar el paralelo **28º 15′**, este mismo paralelo y una línea que partiendo de San Miguel sobre el Salado, pase por Otumpa»; norte: «una línea que partiendo de las Barrancas, sobre el Salado, pase por la intersección de la línea rumbo Sur del Fuerte Belgrano con el Bermejo».
- OHM dibuja **28º00′** (27,7 km al norte), y tramos con límites provinciales actuales (552 km) o sin respaldo identificado (21 km).
- Falta: **coordenadas históricas verificadas de San Miguel (Salado), Otumpa, Las Barrancas y el Fuerte Belgrano** (mapas de la década de 1880, p. ej. planos de Olascoaga o del Instituto Geográfico Militar) y un criterio para trazar «líneas» entre ellos.

**Formosa** (relación 2960403).
- La relación de OHM **no cierra** (hueco de 2,3 km en la desembocadura; el script lo detecta; no se puede ensamblar un polígono).
- Su límite occidental, «por el Fuerte Belgrano», es en OHM un meridiano moderno (−62,34°) sin coordenada histórica.
- Además comparte con el Chaco el problema del Fuerte Belgrano.

Ambas están en `muestras/1884/pendientes-1884.json` con el motivo. **Estado: CANDIDATO PENDIENTE DE VALIDACIÓN.**

## 8. Advertencias obligatorias para cualquier uso
1. **Jurisdicción nominal**, no control efectivo: la ley asigna a los gobernadores «procurar el establecimiento… de las tribus indígenas que morasen en el territorio» (art. 7, inc. 11), es decir, incluye en la jurisdicción áreas donde había presencia indígena. Las campañas de 1878–85 son anteriores o simultáneas.
2. **Frontera con Chile**: la ley la llama «línea de la Cordillera divisoria». El Tratado de 1881 fijó «las más elevadas cumbres que dividiesen las aguas» y la soberanía del Estrecho; sus criterios «no fueron claros para algunos tramos» y hubo convención en 1888 y protocolo en 1893 (Atlas CONICET/UNCPBA, cap. Kloster y Rayes, p. 256). La capa usa la **línea actual**. El tramo Fitz Roy–Cerro Daudet del Campo de Hielo Sur **sigue sin demarcarse hoy** (acuerdo de 1998; Emol 16/10/2018 resume la posición chilena).
3. **Cursos de ríos y costa son los actuales**, no los de 1884.
4. **Fecha de fin no determinada.** La capa representa «lo definido por la ley de 1884». Los cambios posteriores (Los Andes, 1900; zona militar de Comodoro Rivadavia, 1944–55; provincialización, 1951–55) se registran como eventos aparte.
5. Mostrar solo a **escala nacional** (≤ 1:5 000 000), sin acercar a nivel provincial.
6. No presentar el polígono como «territorio argentino ocupado». Mostrar «Gobernaciones definidas por la Ley 1532 (jurisdicción nominal)».

## 9. Procedencia y permisos de cada componente (resumen; detalle en `licencias-por-entidad.md`)
| Componente | Origen | Estado |
|---|---|---|
| Relaciones OHM de las 6 gobernaciones | OpenHistoricalMap, editor principal M. Drensek (sept.–oct. 2026), CC0 | Sin etiqueta `license`: CC0 por defecto |
| Costa (374 vías) | En su gran mayoría de la carga base de 1970 (356 de las 450 vías de las seis gobernaciones son de ese usuario técnico); etiquetas `source=PGS` (Prototype Global Shoreline, de la NGA, a partir de Landsat) y, en 25 vías, `Bing` | **Dominio público presumido, sin licencia explícita encontrada** (OSM wiki; NGA no declara licencia). PGS es «crude» y con desfases documentados |
| Ríos, fronteras y límites (76 vías sin etiqueta `source`) | Editores de OHM (M. Drensek, jptolosa, tren_sur, CharliePlett) | **Origen no declarado**; coinciden con el contorno y límites actuales de Georef/IGN dentro de 1 km |
| Texto legal | Ley 1532 | Se usa solo como fuente de hechos; sin derechos de autor relevantes sobre el texto de la ley (no verificado en la LPI 11.723) |
| Meridianos (valores de referencia) | Manzano (Congreso de Agrimensura); Ley 5217; DL 18.501 | Datos citados, no copiados |
| Georef (IGN) y Natural Earth | Solo se usaron para **comparar** y clasificar; **no están en la salida** | — |

## 10. Reproducción
```
python3 -m venv VENV && VENV/bin/pip install shapely pyproj pyshp
OHM_CACHE=/tmp/ohm_cache FECHA_CAPTURA=2026-10-14 VENV/bin/python -I scripts/validar_1884.py \
   --out muestras/1884 --ne <ne_10m_admin_0_boundary_lines_land.shp> --georef <provincias.geojson>
```
- Capturado el 14/10/2026. Versiones OHM: Río Negro v2, La Pampa v2, Neuquén v1, Chubut v1, Santa Cruz v3, Tierra del Fuego v3 (Chaco v3, Formosa v3 en pendientes). **Sin cambios** desde 5E.
- SHA-256 de las respuestas de Overpass: relaciones `2bec627d…a6433`; vías `fd38eb74…576ae` (completos en `validacion-1884.json`).
- Simplificación: 0,005° (~550 m) **por vía** antes de unir (las vías compartidas se simplifican igual, así que no se abren rendijas). Áreas completas vs simplificadas: Río Negro 203 319→203 338 km², La Pampa 143 346→143 341, Neuquén 94 422→94 414, Chubut 223 606→223 796, Santa Cruz 243 885→243 747, Tierra del Fuego 20 014→20 036.
- Si OHM cambia, el hash cambia: hay que revalidar.

## 11. Evidencia que falta para pasar a «verificado» más allá de lo actual
1. Escaneo del *Registro Nacional* 1882/84, p. 857 (resuelve el Chubut y confirma el resto).
2. Longitud oficial del meridiano de Buenos Aires usada en 1884 (¿Observatorio de Córdoba o de Buenos Aires?) y criterio del Congreso para V y X.
3. Coordenadas históricas del Fuerte Belgrano, Otumpa, San Miguel y Las Barrancas (Chaco/Formosa).
4. Demarcación de 1884 en la cordillera y los laudos posteriores, para saber dónde difiere la frontera actual de la de entonces.
5. Cauces de 1884 de Colorado, Limay, Neuquén y Negro (solo si se necesitara precisión mejor que ~1 km).
6. Definición legal de Misiones en 1884.

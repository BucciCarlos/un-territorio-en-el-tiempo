# Períodos viables

14/10/2026. Evaluación **técnica e histórica**, sin considerar todavía la licencia (ver `licencias.md`: ninguno es publicable hoy sin autorización o confirmación).
Nivel de certeza = qué tan sólido es el polígono *como representación histórica*, no su precisión geométrica.

## Tabla de candidatos

| # | Corte (período real del mapa) | Capa | Entidades representadas | Tipo de organización | Fuente cartográfica | Certeza | Cambios respecto del corte anterior (según los datos) | Advertencias obligatorias |
|---|---|---|---|---|---|---|---|---|
| 1 | **1782** (intendencias, posteriores a la Real Ordenanza) | 18, 16 | 8 intendencias, gobernaciones de Montevideo, Misiones, Chiquitos y Moxos, Capitanía de Chile; 8 capitales | **Jurisdicción colonial** | Chiozza (1977); Chiaramonte *et al.* (2006) | Media-baja | — (primer corte) | Jurisdicción ≠ control. La Intendencia de Buenos Aires llega a Tierra del Fuego; el Chaco está en blanco. Gran parte del virreinato estaba bajo dominio indígena (texto del IGN) |
| 2 | **1820–1825** | 15, 14 | Provincias del Litoral e interior, «República de Entre Ríos (1820-1821)», Provincia Cisplatina, ocupación brasileña, Intendencia de Buenos Aires (1823), unidades altoperuanas | **Entidades políticas en disgregación** | Chiozza (1977) | Media-baja | De intendencias a provincias autónomas; separación de Paraguay y el Alto Perú; la Banda Oriental ocupada | Es una fotografía de un período de inestabilidad (el IGN habla de «inestabilidad de las decisiones relativas a las formas de gobierno»). Un solo mapa para 5 años |
| 3 | **1825–1852** | 13, 12 | 13 provincias, Gran Chaco, Estado Oriental (1828), Bolivia (1825), Paraguay, Chile, territorios ocupados por Brasil (1826) y Chile (1843), «Buenos Aires (1828)… ocupado por Gran Bretaña (1833)» | **Entidades políticas + reclamos + ocupaciones** | Chiozza (1977) | Media-baja | Se consolidan las provincias y aparecen Bolivia, Uruguay, Paraguay y Chile como estados vecinos. Se suman ocupaciones y un territorio en disputa | Mezcla 4 categorías (provincia, estado vecino, ocupación, reclamo). «Buenos Aires» abarca toda la Patagonia. Un mapa para 27 años |
| 4 | **1852–1861** | 11, 9 | Confederación Argentina; Estado de Buenos Aires | **Dos entidades políticas rivales** | Chiozza (1977) | Media | Primera partición del territorio en dos estados; el Estado de Buenos Aires asigna el sur completo | Solo 2 nombres para 4 polígonos. No hay desglose provincial. La asignación del sur es nominal |
| 5 | **1884–1943** | 5 (con 7, 8; 6 fuera del contorno) | 14 provincias, Capital Federal, 9 territorios nacionales + Los Andes | **Organización estatal: provincias y territorios nacionales** | Chiozza (1977); Ley 1.532 de 1884 (según el IGN) | Media | Desaparecen el Estado de Buenos Aires y la franja de dominio indígena como categoría; el sur y el Chaco pasan a organización jurídica como territorios | Es un período, no 1884. Los territorios son **administración jurídica posterior a las campañas**; no equivalen a ocupación efectiva (el propio IGN habla de colonias y ocupación posterior) |
| 6 | **1943–1954** | 3 | Provincias, Tierra del Fuego, «Zona Militar de Comodoro Rivadavia» | Organización estatal | Chiozza (1977) | **Baja, con contradicción interna** | Aparece la Zona Militar; los demás territorios figuran como provincias | **Contradice el relato del IGN** (ver `validacion-geometrias.md` §B). No usar hasta resolverlo con fuente primaria |
| 7 | **1955–1990** | 1 | 22 provincias, Capital Federal y Tierra del Fuego (territorio) | Organización estatal | Chiozza (1977) | Media (anacrónico en 1955–57, a verificar) | Provincialización de los territorios | Período de 35 años; ver §B |
| — | **Territorios bajo dominio indígena** | 10 | 2 áreas: «Patagonia» y «Gran Chaco» | Esquema generalizado | Chiozza (1977); Chiaramonte *et al.* (2006) | **Baja** | — (sin fecha) | Ver sección siguiente |
| (A) | Cortes censales 1869, 1895, 1914 (CEUR-CONICET) | — | 290 / 423 / 454 divisiones censales | Administración censal | Rodríguez (CEUR) | Media | — | Licencia pendiente. Recortadas al contorno actual. Jurisdicción nominal en el sur |

## Respuestas a las preguntas del encargo

### ¿Hay una secuencia consistente de 5 a 8 cortes?
**Hay 7 cortes con datos (más 3 cortes censales de la fuente CEUR), pero no son una sola secuencia homogénea.** Se dividen en dos familias:

| Familia | Cortes | Tipo de objeto | Extensión espacial |
|---|---|---|---|
| **A. Región, entidades políticas y jurisdicciones** | 1782, 1820–25, 1825–52, 1852–61 | Intendencias → provincias autónomas → provincias y estados vecinos → dos estados rivales | Región mayor (con Bolivia, Paraguay, Uruguay…) |
| **B. Organización del Estado nacional** | 1884–1943, 1943–54, 1955–90 | Provincias y territorios nacionales | Contorno actual |

Entre A y B hay un salto metodológico: de «entidades políticas rivales» a «una sola república dividida en jurisdicciones». El salto es en sí un hecho histórico (la unificación de 1861 y la organización posterior), pero **los polígonos de 1852–61 y 1884–1943 no son un mismo fenómeno medido dos veces**. Se pueden mostrar uno tras otro, no restarse.

### Comparaciones permitidas
| Comparación | ¿Se puede? |
|---|---|
| 1782 → 1820 → 1825 (nombres y número de entidades; qué entidades dejan de ser parte de la unión) | **Sí, cualitativa**. No porcentajes |
| 1884–1943 ↔ 1955–1990 (qué territorios se convierten en provincia) | **Sí, cualitativa** y con la advertencia del §B de 1943 |
| 1852–61 ↔ 1884–1943 | Solo con explicación de que cambian el tipo de objeto y la extensión |
| Superficie «bajo control» del Estado entre cortes | **No.** Los polígonos no miden control |
| «% del territorio actual bajo jurisdicción nominal» por corte | Calculable sobre 1884+ y las capas censales; **no es expansión del Estado**: es lo que el Estado declaraba como propio (el IGN mismo dice que la jurisdicción efectiva llegaba «hasta la línea de fortines» hacia 1870) |
| Dibujar «avance de la frontera» entre 1861 y 1884 | **No** hay datos. Solo la capa 10, sin fecha, y el texto del IGN sobre campañas |

## Territorios indígenas (capa 10): qué es y qué no
| Pregunta | Respuesta |
|---|---|
| Período real que representa | **No lo declara.** Aparece como leyenda en los mapas de 1782, 1825–1852 y 1852–1861; no tiene atributo de fecha |
| Fuente historiográfica | Chiozza (1977); Chiaramonte *et al.* (2006). Apoyo narrativo: Zusman (2000), Navarro Floria (2002) |
| Qué entiende por «dominio» | El texto del IGN: pueblos nómadas que «se resistieron al avance colonial y controlaron el territorio hasta las primeras décadas de la etapa independiente»; «zonas de frontera indígena»; «grandes superficies bajo control indígena» en Chaco y Patagonia hasta las campañas |
| ¿Son áreas aproximadas? | **Sí, muy.** 2 polígonos y 102 vértices; contornos suaves |
| ¿Identifica pueblos? | **No.** Solo «Patagonia» y «Gran Chaco» |
| ¿Admite superposiciones o incertidumbre? | **No** |
| ¿Se puede usar en un mapa precolombino? | **No.** El relato del IGN sobre la etapa indígena (siglos XVI–XVII) se apoya en un mapa de pueblos que existe solo como JPG (Chiozza y Figueira, 1982) sin capa REST |
| ¿Se puede deducir pueblos de la categoría? | **No, y no hay que hacerlo** |

**Uso responsable posible:** mostrar la capa 10 como **un esquema general** de «espacios que el IGN, según Chiozza y Chiaramonte *et al.*, describe como bajo control indígena en los períodos 1782–1861», con una trama diferenciada (no un color de entidad estatal), una leyenda que diga «contorno aproximado, sin fecha precisa, sin identificar pueblos», y enlazando al texto del IGN y a la historiografía crítica (De Jong y Ratto 2008 sobre la «confederación» de Calfucurá). No usarla después de 1861 como si siguiera vigente, ni antes de 1782. Lo que se debe evitar es que parezca un mapa de «pueblos» o una frontera cierta.

La **persistencia** (Censo 2022 y listado INAI, Fase 1) puede cerrar el recorrido, pero en una capa separada y con otra escala temporal.

## Conclusión sobre los cortes utilizables
Con licencia resuelta y las salvedades anteriores:
- **Sí, utilizables:** 1782, 1820–25, 1825–52, 1852–61, 1884–1943 (con rótulo de período), 1955–1990.
- **Utilizable solo con corrección documentada:** 1943–54.
- **Utilizable como esquema, no como mapa de pueblos:** capa 10.
- **Pendientes de licencia:** cortes censales (1869, 1895, 1914).

La secuencia más defendible para una primera versión son **6 cortes**: 1782, 1820–25, 1825–52, 1852–61, 1884–1943, 1955–90, y la capa 10 como superposición. Ese mapa sí muestra transformaciones reales: la **disgregación del virreinato en estados y provincias**, la **partición 1852–61**, y la **provincialización de los territorios** entre 1943 y 1990. Lo que no puede mostrar es la ocupación efectiva ni la expansión entre 1861 y 1884 (la mayor transformación territorial interna de la historia argentina del XIX) más allá del texto y una nota.

# Validación histórica — Fase 5E

14/10/2026. Objetivo: saber qué respaldo tiene cada límite antes de pensar en dibujarlo. **No usé Wikipedia como autoridad.** Las autoridades son: texto de leyes, el *Atlas histórico y geográfico de la Argentina, Siglo XIX* (IGEHCS, CONICET/UNCPBA, 2026; evaluado externamente), los metadatos de HGIS de las Indias y las fases previas de este proyecto (`../historia/cronologia-verificada.md`, `../historia/pueblos-indigenas.md`). Lo que viene solo de las etiquetas de OHM o de mapas aficionados se marca como tal.

## 1. Qué respalda cada autoridad

| Autoridad | Qué verifiqué en ella | Qué NO respalda |
|---|---|---|
| **Ley 1532** (16/10/1884; *Registro Nacional 1882/84*, p. 857; transcripción en archivohistorico.educ.ar) | Texto leído completo: nueve gobernaciones, límites por paralelos/meridianos/ríos; derecho a provincia con 60 000 habitantes (art. 4); el gobernador debe «procurar el establecimiento… de las tribus indígenas que morasen en el territorio» (art. 7, inc. 11) | Ocupación efectiva. Nota: el art. 1 inc. 4 dice «paralelo 42º» al norte **y al sur** de Chubut (error evidente: el sur es el 46º, que es el norte de Santa Cruz) |
| **Ley 14.408** (1955; texto en argentina.gob.ar, norma 197786) | Art. 1: tres provincias con los límites de los territorios de Formosa, Neuquén y Río Negro; una entre los paralelos 42º y 46º; otra desde el 46º «hasta el Polo» con Tierra del Fuego, islas del Atlántico Sur y Sector Antártico. Sanción 15/16-06-1955; BO 30-06-1955. **No nombra** a Santa Cruz ni a la zona militar de Comodoro Rivadavia ni asigna nombres | Los gobiernos efectivos (ver `../historia/recomendacion-fase2b.md` §2, ítem 6) |
| **Ley 14.037** (1951, Chaco y La Pampa) | Sanción 20–21/07/1951, promulgación 08/08/1951 (**solo por fuentes secundarias de prensa y el debate parlamentario; el texto no lo leí**) | — |
| **Atlas CONICET/UNCPBA** | Rebagliati (p. 24): **la Real Ordenanza de Intendentes (1782) dividió el virreinato en ocho intendencias y cuatro gobiernos militares**; Cuyo era antes de 1776 un corregimiento chileno; tras Huaqui (1811) el Alto Perú quedó en manos realistas. Cutrera: la categoría **«indios soberanos»** (grupos no sujetos a otro gobierno que el de su cacique y su consejo; tratan «en condiciones de igualdad») | No da coordenadas; sus mapas no se pueden reutilizar |
| **HGIS de las Indias** | Metadatos de *Treaty lines*: las líneas se reconstruyen con el texto del tratado y atlas históricos; hay **tres posiciones** por línea (`Esp` máximo español, `Neu` neutra, `For` máxima extranjera), «no es un veredicto» | No descargué los territorios; licencia NC |
| **OHM** | Fechas, eventos y estructura; **no** es autoridad histórica: usa Wikipedia como fuente en varias relaciones | — |

## 2. Cuatro categorías que no se deben mezclar
La separación sigue `../historia/pueblos-indigenas.md` §2. Qué se puede decir hoy en cada período:

| Período | Jurisdicción nominal | Control efectivo | Reclamaciones | Presencia indígena |
|---|---|---|---|---|
| 1776–1783 | Virreinato (creado en 1776) y, desde 1782, 8 intendencias + 4 gobiernos militares: **sí, fuente leída (Atlas p. 24)**. Bordes exactos: no | Núcleos urbanos y rutas; el resto, no cartografiable | Chile/Portugal/Gran Bretaña: líneas de tratado (HGIS) | Fuera de los núcleos, sin geometría defendible |
| 1810–1825 | Cambia a cada paso (Provincias Unidas → autonomías provinciales). Hay textos, no cartografía de calidad | Alto Perú realista, Paraguay y Banda Oriental fuera de control rioplatense en distintos momentos (Atlas; fechas por OHM, a contrastar) | Argentina sobre Patagonia: no hay actos efectivos | «Indios soberanos» al sur de la frontera y en el Chaco |
| 1852–1861 | Confederación Argentina y Estado de Buenos Aires: dos Estados soberanos (Atlas, cap. Galarza; cap. Quintián, no leído en detalle) | Frontera interior fluctuante: no cartografiable | Patagonia reclamada por Buenos Aires y por la Confederación (F4); OHM modela una disputa con Chile desde 1847 | Sin geometría defendible |
| 1884 | **Sí:** Ley 1532, definida con paralelos y ríos | **No:** Pampa y Patagonia recién ocupadas por la campaña 1878–85; el Chaco central, no | Frontera con Chile en Patagonia, definida por tratado de 1881, sin demarcar en toda su extensión | Presencia anterior y posterior a las campañas: **narrativa** |
| 1951–1955 | **Sí:** leyes 14.037 y 14.408 | Aquí control y jurisdicción coinciden casi todo (salvo Antártida) | Sector Antártico Argentino (incluido en la ley 14.408): **reclamo, no control** | Fuera del alcance de esta capa |
| Antes de la colonización | — | — | — | Ver §3.6 |

## 3. Período por período

### 3.1 1776–1783 (Virreinato e intendencias)
**Lo que se puede afirmar.** Creación del virreinato en 1776; ordenanza de 1782 con ocho intendencias y cuatro gobiernos militares (Atlas, p. 24). La leyenda del SVG de 1783 **coincide** con esa estructura: Charcas, La Paz, Potosí, Cochabamba, Buenos Aires, Salta, Córdoba y Paraguay (intendencias) + Moxos, Chiquitos, Misiones y Montevideo (gobiernos). El SVG extiende la Intendencia de Córdoba hasta los Andes, es decir, incluye Cuyo; el Atlas confirma que Cuyo era antes de 1776 un corregimiento chileno y que su gobernación-intendencia propia se «desarticuló» después, pero **no verifiqué en el Atlas** que en 1783 dependiera de Córdoba (lo conozco de memoria). El Atlas llama «Salta del Tucumán» y «Córdoba del Tucumán» a las intendencias; la leyenda del SVG usa «Salta» y «Córdoba».

**Controversias e incertidumbres (reales, no cosméticas).**
1. **Dos mapas del mismo usuario tratan distinto la Patagonia.** El SVG de 1777 pinta de rojo («Capitanía General de Chile») un sector oriental de la Pampa y el norte patagónico hasta el Atlántico; el de 1783 pinta **toda** la Pampa y la Patagonia como «Territorio indígena». Son dos lecturas incompatibles del mismo espacio y no hay una «correcta» sin bibliografía.
2. **El SVG de 1777 se apoya en fuentes de parte.** Su ficha cita sitios de reivindicación chilena (soberaniachile.cl, un blog, *Chile de ultramar*) y a Lagos Carmona (1980). El archivo contiene además un elemento titulado «Laguna del Desierto» (topónimo de un litigio fronterizo moderno), señal de que se pensó con los conflictos actuales en mente (inferencia mía).
3. **Asentamientos españoles en la costa patagónica** (Carmen de Patagones, Floridablanca, Puerto Deseado) figuran como puntos en el SVG de 1783 sobre un fondo «indígena». Una jurisdicción nominal más puntos de presencia es una lectura razonable, pero no es la de «todo es territorio español».
4. **Misiones:** el SVG dibuja dos gobernaciones («Misiones 1 y 2») y la línea con Portugal; HGIS ofrece tres posiciones del Tratado de San Ildefonso (1777). Un mapa de una sola línea oculta la incertidumbre.
5. **Fecha de «alrededor de 1783».** La ordenanza es de 1782 y el Atlas, en otro capítulo, menciona la «Ordenanza de Intendentes de 1784»: hay que elegir y declarar una fecha de corte.

**Anacronismos.** Costa, ríos y fronteras actuales (Natural Earth) bajo las líneas históricas; ubicación de ciudades actuales; se muestra «Brasil portugués» como bloque.

**Respaldo cartográfico de época.** Cruz Cano (1775; ficha del IGN español: 8 hojas, ~1:4 200 000). Gran ráster en Commons (14 672×18 635 px). No evalué su precisión interna.

### 3.2 1810–1825 (Revolución y primeras formas políticas)
**Lo que dice el Atlas.** Las ciudades se constituyeron en **provincias soberanas** (cap. Tío Vallejo; cap. Ayrolo y Medina); el estudio de la soberanía como «retroversión» explica por qué no había un Estado único estable. El Alto Perú queda en manos realistas tras Huaqui (1811) y Buenos Aires lo «perdía… de manera definitiva» hacia 1825 (Atlas, p. 240, cap. Kloster y Rayes). **El Atlas fecha Ayacucho en «enero de 1825»; la batalla fue el 9/12/1824** (de memoria, a verificar): ejemplo de por qué ni siquiera la fuente más autorizada se copia sin cotejar.

**Problemas de los mapas.**
- **F3b (1821) rotula «Provincias Unidas del Río de la Plata» como un bloque** aunque el Atlas describe provincias autónomas tras 1820. Es lectura nominal.
- **F3a (1816):** mete «Congreso de Tucumán» (celeste) como entidad política, «Liga de los Pueblos Libres» con un contorno que incluye toda la Banda Oriental (la invasión portuguesa de 1816–17 la reduce: fecha según OHM, a contrastar) y «Pueblos Originarios» como un único bloque para Chaco y Pampa-Patagonia.
- **OHM** dibuja las Provincias Unidas de 1810–1820 con un contorno que llega hasta la latitud −7,1° (verificado por bbox: −74,0/−53,0/−56,6/−7,1) con **un borde rectilíneo anómalo en el extremo norte** (visible en la renderización) y las superpone a la Liga Federal sin diferenciar jurisdicción de control. Además la reclamación patagónica de 1810–1842 es el mismo polígono que la «disputa» chileno-argentina de 1847–1881 (14 127 vértices en ambos).
- **El «(realistas)» en la esquina del mapa de 1821** parece referir a Chiloé, que siguió realista hasta 1826 (OHM: `1810-09-18→1826-01-18`), pero no hay leyenda que lo aclare. **No verificado.**

**Resultado:** el período solo se puede mostrar como **esquema con incertidumbre explícita**, no como límites.

### 3.3 1852–1861 (Confederación y Estado de Buenos Aires)
**Lo que se sabe (Atlas, cap. Quintián «De Caseros a Pavón, 1852–1861»; cap. Galarza).** Dos Estados soberanos coexistieron hasta Pavón.

**Fuentes cartográficas en tensión.**
| | Estado de Buenos Aires |
|---|---|
| OHM (relación 2848674, v16, 13/10/2026) | **~316 000 km²** (estimado por mí con proyección sinusoidal local, ±2 %); bbox −63,39/−41,09/−56,60/−33,26 |
| Cliopatria («State of Buenos Aires» 1857–1860) | **242 535 km²**; bbox −63,8/−41,1/−56,8/−33,5 |

La diferencia es de ~30 %. **No sé cuál es más correcta y no resolví el motivo** (puede ser el tratamiento del Río de la Plata, de Patagones o del límite oeste). Es un ejemplo de por qué una sola fuente automática no basta. El PNG de 1858 (F4) muestra la Comandancia de Patagones como excepción dentro del área «reclamada» y la etiqueta «Reclamado por Argentina y Buenos Aires»: es la única fuente que separa claramente **reclamo** de **jurisdicción**.

### 3.4 1884 (territorios nacionales)
**Base primaria.** Ley 1532 (texto leído). El script de la muestra comparó cada gobernación con las reglas de la ley:

| Territorio | Regla de la ley | Resultado en la geometría OHM (bbox) | ¿Coincide? |
|---|---|---|---|
| La Pampa | O: meridiano 10° de Bs. As. (~68°22′ O); E: meridiano 5° (~63°22′ O); N: paralelo 35° | −68,30 / −63,38 / −35,00 | Sí |
| Río Negro | S: paralelo 42° | −42,00 | Sí |
| Chubut | N: 42°; S: 46° (el texto dice 42°, errata) | −42,00 / −46,00 | Sí |
| Santa Cruz | N: 46°; S: «paralelo 52° siguiendo la línea divisoria hasta punta Dungeness» | −46,00 / −52,40 | Sí |
| Formosa | N: Pilcomayo/Bolivia | −22,47 | Sí (aprox.) |
| Neuquén, Chaco, Tierra del Fuego | Ríos, líneas oblicuas y tratado de 1881 | No hay constante simple | **No verificable numéricamente** |

Todas las comprobaciones numéricas disponibles pasan. Los tramos fluviales y costeros **no** se validaron punto a punto.

**Límites de la validación.**
1. **Frontera con Chile:** la ley dice «línea de la Cordillera divisoria con Chile». La geometría de OHM usa la frontera **actual**; en 1884 la línea no estaba demarcada (el tratado de 1881 se complementó después: laudo de 1902 y siguientes). **Anacronismo posible en la cordillera.**
2. **Misiones** («con sus límites actuales» según la ley) no se pudo definir: queda fuera de la muestra.
3. **Chaco 1884–1886:** el polígono usa líneas rectas «por Fuerte Belgrano», «por San Miguel y Otumpa»; reflejan la ley, pero las ubicaciones de esos puntos hoy son aproximadas.
4. **Jurisdicción ≠ control.** La propia ley lo reconoce en parte: las gobernaciones se dividen «para los efectos de la administración, sin perjuicio de lo que se establezca por la ley general de límites». **No hay que rotular estos polígonos como «territorio argentino ocupado».**

### 3.5 1951–1955 (provincialización)
| Hecho | Respaldo | Geometría OHM | Observación |
|---|---|---|---|
| Ley 14.037 (1951): Chaco y La Pampa | Fuentes secundarias (no leí el texto) | La Pampa «Eva Perón» (2903509): bbox idéntico a La Pampa de 1884 | OHM data «Eva Perón» desde el 08/08/1951 (promulgación). La **denominación** «Eva Perón» se fijó en la convención de enero de 1952 según prensa; **la fecha de aplicación y la del nombre difieren** |
| Chaco «Presidente Perón» (2959823, desde 22/12/1951) | Constitución provincial de dic. 1951 (prensa) | **El anillo del polígono no cierra** (verificado) | Defecto de OHM, hay que reportarlo o rehacerlo |
| Misiones 1953 | **No verificado hoy** (nivel C en `../historia/recomendacion-fase2b.md`) | OHM no marca el cambio (territorio 1945–1973) | Fecha pendiente |
| Ley 14.408 (1955) Formosa, Neuquén, Río Negro | Texto leído | Misma geometría que los territorios de 1884 | **Coherente con la ley** (art. 1 inc. a) |
| Ley 14.408: Chubut entre 42° y 46° | Texto leído | Chubut 1955 (2959521): −46,00/−42,00 | Coherente. Absorbe la zona militar de Comodoro Rivadavia (1944–55), que la ley no menciona |
| Ley 14.408: 46° al Polo | Texto leído | «Patagonia» 1955–1956 (2960552): −46° al polo; lon −74,2/−25,0 | Coherente, pero **incluye el Sector Antártico**: es **reclamo**, no jurisdicción efectiva |
| Nombres provisionales (decreto 11.429) | Solo un resumen de búsqueda; **no leído** | OHM: «Patagonia» hasta 22/11/1956, luego Santa Cruz | Verificar |

**Importante.** La fecha de la ley y la de entrada en funciones no coinciden (la Revolución Libertadora de septiembre de 1955 interrumpió la puesta en marcha; ver `../historia/recomendacion-fase2b.md`).

### 3.5 bis 1861–1880
No era prioridad. Hay F5 (Argentina 1861–1876, 1876–1881) y los documentos de época X2 (Larsch 1876; Cadot 1879; NARA). Pendiente de evaluar.

### 3.6 Antes de la colonización europea
- **No hay cartografía abierta con rigor académico para el territorio argentino.** Cliopatria solo cubre el **Imperio inca** (1497–1539; bbox −81,5/−35,7/−62,5/+1,0, es decir, un contorno único que incluye al Noroeste) y *Jesuit Reducciones* (1595–1768, ya colonial). No hay ninguna otra entidad indígena de lo que hoy es Argentina en Cliopatria.
- Los mapas aficionados de Commons (*Ranquel ulmanate*, *Southern Patagonia 1783*, *Confederación de las Pampas 1855*) son reconstrucciones personales sin bibliografía.
- La bibliografía (De Jong; Nacuzzi; Mandrini y Ortelli; Castro, resumidos en `../historia/pueblos-indigenas.md`) dice que los territorios fueron **«localizados pero no delimitados»**, que los etnónimos son clasificaciones coloniales y que **los mapas de época borran a los indígenas**. El Atlas agrega que muchos grupos eran «**indios soberanos**».
- Dibujar un polígono contradice la naturaleza del fenómeno. **Recomendación:** no representar con polígonos; usar texto, puntos con fecha y fuente (reducciones, tolderías, tratados) y consulta con organizaciones y comunidades (INAI, instituciones mapuche, tehuelche, qom, etc.) antes de cualquier representación espacial.

## 4. Registro de anacronismos y errores detectados
1. Natural Earth (costa, ríos, límites **actuales**) bajo todos los SVG F1–F3.
2. F2 incluye un reclamo chileno como jurisdicción; F1 trata la misma área como «indígena».
3. F3a rotula «Congreso de Tucumán» como territorio.
4. F3b rotula «Provincias Unidas del Río de la Plata» como entidad unitaria en 1821.
5. Cliopatria rotula «Argentine Confederation» hasta 1929 y «Argentine Republic» solo desde 1930.
6. OHM: polígono de 1810–1820 hasta lat −7,1°, borde anómalo, polígonos de claim y jurisdicción superpuestos; Chaco 1951–55 con geometría abierta; Misiones sin cambio de estatus en 1953.
7. Ley 1532: errata de «42°» por «46°» (la geometría de OHM ya la corrige).
8. La geometría de 1884 usa la frontera internacional **actual** con Chile.
9. Discrepancia ~30 % del área del Estado de Buenos Aires entre OHM y Cliopatria.
10. Atribución incorrecta de F2 en Commons («Cruz Cano» como autor del SVG).
11. Licencias inconsistentes (F3a; HGIS).

## 5. Qué no verifiqué en esta pasada
Texto de las leyes 14.037, 14.294 (Misiones), 23.775 (Tierra del Fuego) y decreto 11.429; contenido gráfico de los mapas del Atlas (solo leí su texto); precisión interna del mapa de Cruz Cano; fechas de las invasiones portuguesas a la Banda Oriental y otras fechas de OHM; los territorios de HGIS; el motivo de la diferencia de áreas en Buenos Aires.

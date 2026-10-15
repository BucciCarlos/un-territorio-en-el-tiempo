# Inventario de fuentes — Fase 5E

14/10/2026. Primera pasada (~1 h). Todo lo descargado quedó fuera del repositorio (carpeta temporal); aquí solo hay notas, un script y una muestra. **No se tocó `data/`, `frontend/` ni investigaciones anteriores. No se usó ninguna geometría de ANIDA.**

Convenciones: **verificado** = lo comprobé hoy en el archivo, la API o el texto original. **No verificado** = viene de una fuente secundaria o de mi memoria, y lo marco.

## 1. Tabla maestra

| ID | Fuente | Tipo de dato | Períodos | Resolución / estructura | Licencia declarada | Qué conviene hacer |
|---|---|---|---|---|---|---|
| F1 | Commons — *Nuevo Mapa Del Virreinato Del Río De La Plata.svg* | Vector **sin georreferencia** (SVG) | c. 1783 | 415×628 px, 944 trazados anónimos | CC0 (cadena de origen por confirmar) | Cotejo visual; no integrar tal cual |
| F2 | Commons — *Virreinato del Río de la Plata, 1777.svg* | Vector **sin georreferencia** (SVG compuesto) | 1777 | 4,7 MB, ~2000 trazados, capas con escalas distintas | CC BY-SA 4.0 (atribución mal cargada) | Solo cotejo; fuentes de apoyo parciales |
| F3a | Commons — *Mapa ARGENTINA 1816.svg* | Vector sin georreferencia | 1816 | Trazado sobre un ráster de **400×441 px** | CC BY 2.5 (inconsistente, ver `licencias.md`) | Cotejo |
| F3b | Commons — *Mapa ARGENTINA 1821.svg* | Vector sin georreferencia | 1821 | Ídem | CC BY-SA 3.0 | Cotejo |
| F4 | Commons — *Confederación Argentina y Estado de Buenos Aires (1858).png* | **Ráster** | 1858 | **300×580 px** | CC BY-SA 4.0 | Solo referencia visual |
| F5 | OpenHistoricalMap (OHM) | **Dato estructurado vectorial con fechas** (relaciones OSM) | 1776–hoy; 99 relaciones argentinas en 1776–1960 | Polígonos de 2 000 a 35 000 vértices, `start_date`/`end_date` | **CC0** (salvo `license=*` por elemento) | **Mejor candidato técnico.** Ver §2.5 |
| F6 | Cliopatria (Seshat) | Dato estructurado vectorial | 3400 a. C.–2024 | Una entidad por tramo de años; contornos gruesos | **CC BY 4.0** (`LICENSE.md`) | Solo contexto y contraste |
| F7 | Atlas histórico y geográfico de la Argentina, *Siglo XIX* (IGEHCS, CONICET/UNCPBA, 2026) | Libro PDF con mapas ráster/gráficos, sin datos | 1776–1890 | 343 págs., 85 MB | **«© 2026 – UNCPBA»**; sin licencia abierta en el PDF | **Autoridad bibliográfica**. Mapas bloqueados |
| F8 | Educ.ar — Colección de mapas históricos | Ráster | 1810–2001 | No evaluada imagen por imagen | CC BY-NC-SA **y** «todos los derechos reservados» | Solo referencia |
| X1 | **HGIS de las Indias** (Harvard/Yale Dataverse) | **Shapefile/GeoPackage académicos** | 1701–1808 | Territorios, jurisdicciones, límites, tratados | **CC BY-NC-SA 4.0** (metadatos contradictorios) | Referencia de validación; integración bloqueada por NC |
| X2 | Commons — rásteres de época en dominio público | Ráster históricos auténticos | 1775, 1876, c. 1879, c. 1880, 1890 | De 930 px a 14 672 px | Dominio público declarado (procedencia por verificar) | Candidatos a georreferenciar |
| X3 | Commons — mapas «aficionados» CC BY/BY-SA/CC0 | Ráster y SVG | 1783–1955 | Variable | Varias | No usar como fuente de límites |

No evaluados en esta pasada (pendientes): IPUMS, David Rumsey, Library of Congress, Biblioteca Nacional de España, Memoria Chilena, Biblioteca Nacional Mariano Moreno, AGN, Allmaps, volumen *Siglo XX* del mismo atlas.

## 2. Fichas

### 2.1 F1 — Virreinato c. 1783 (CC0)
- Archivo: https://commons.wikimedia.org/wiki/File:Nuevo_Mapa_Del_Virreinato_Del_R%C3%ADo_De_La_Plata.svg (último relevo: 25/07/2025; 26 revisiones; creado 21/05/2018).
- **Es vector, pero no es dato geográfico.** Verificado: no tiene sistema de coordenadas; un grupo único con `matrix(1.333…)`; 944 `path` y 363 `g` sin `id` ni etiquetas semánticas. La leyenda (Intendencias de Charcas, La Paz, Potosí, Cochabamba, Buenos Aires, Salta, Córdoba, Paraguay; gobernaciones de Moxos, Chiquitos, Misiones y Montevideo; «Territorio indígena») se codifica solo por **color de relleno**.
- Procedencia declarada: ráster *Nuevo mapa del virreinato del rio de la plata.PNG* (usuario «Franco-eisenhower», sin página de usuario, subido por otro usuario en 2010, marcado «dominio público»); costa, ríos y fronteras actuales de **Natural Earth** (EPSG:102032).
- La categoría de Commons lo llama *«Invalid SVG created with Inkscape»*.

### 2.2 F2 — Virreinato 1777 (CC BY-SA 4.0)
- Archivo: https://commons.wikimedia.org/wiki/File:Virreinato_del_R%C3%ADo_de_la_Plata,_1777.svg (4,7 MB; 20 revisiones; 14 del usuario Janitoalevic).
- Descripción: «límites basados en el Mapa de Juan de la Cruz Cano y Olmedilla usado por el rey para crear el virreinato y el Tratado de San Ildefonso de 1777». **No verificado** que el mapa de Cruz Cano se usara así.
- Estructura verificada: ~2 000 trazados, 20 `clipPath`, al menos 10 grupos de primer nivel con transformaciones **de escala no uniforme** (p. ej. `matrix(2.131723,0,0,-2.4575602,…)`, es decir, 2,13 × 2,46, repetida en ~8 grupos; `matrix(0.5845,0,0,0.6360,…)`; `matrix(0.1665,0,0,0.1753,…)`) y otros con `matrix(0.3976…)`. Son capas de orígenes distintos estiradas a mano para encajar. **No existe una transformación única que lo georreferencie.**
- Incluye en su ficha una lista de fuentes, y muchas son sitios de **reivindicación soberanista chilena** (soberaniachile.cl, un blog, *Chile de ultramar*) y Lagos Carmona (1980). Ver `validacion-historica.md` §3.1.

### 2.3 F3 — Provincias Unidas 1816 y 1821
- 1816: https://commons.wikimedia.org/wiki/File:Mapa_ARGENTINA_1816.svg · 1821: https://commons.wikimedia.org/wiki/File:Mapa_ARGENTINA_1821.svg
- Ambos son trazados de **1266×1645 px** sobre ráster originales de **400×441 px** (JPG de 2007 de «Pruxo»). Costa y ríos modernos de Natural Earth. 351–352 trazados, sin ids.
- 1816 muestra: Congreso de Tucumán (celeste), Liga de los Pueblos Libres, Pueblos Originarios (Chaco y Pampa-Patagonia), Alto Perú y Chile «realistas», Paraguay, Brasil. 1821 conserva líneas internas de provincias y agrega Banda Oriental/Cisplatina como Brasil.
- Sin bibliografía en el archivo.

### 2.4 F4 — 1858
- https://commons.wikimedia.org/wiki/File:Confederaci%C3%B3n_Argentina_y_Estado_de_Buenos_Aires_(1858).png · PNG de **300×580 px**, autor y subidor «Half-Time919», 14/05/2024. Rotula la Patagonia como «Reclamado por Argentina y Buenos Aires» y marca la Comandancia de Patagones.
- Es útil como **esquema** (separa reclamo de jurisdicción), pero con ~5–6 km por píxel no soporta vectorización.

### 2.5 F5 — OpenHistoricalMap
- Endpoint que funcionó: `https://overpass-api.openhistoricalmap.org/api/interpreter` (la API `api.openhistoricalmap.org` devolvió 403 de Cloudflare a `curl`). Metadatos de copyright en https://www.openhistoricalmap.org/copyright (verificado hoy).
- Consulté las relaciones `boundary=administrative` con `start_date` en el recuadro de Argentina: 1 185 en total, 99 relevantes en 1776–1960 (lista completa derivable con la consulta del script).
- Cobertura útil por período (IDs de relación OHM):
  - 1776–1810: Virreinato 1776-08-01→1777-10-01 (2848673), 1777→1796 (2860720), 1796→1810-05-25 (2875952); Real Audiencia de Buenos Aires 1778–1810 (2877053).
  - 1810–1825: Provincias Unidas en 9 tramos (p. ej. 2848637, 2848683, 2848682, 2907171, 2848679), Liga Federal (2860700, 2860699), República de Entre Ríos (2848639), Tucumán (2907174, 2907173).
  - 1852–1861: Confederación Argentina (2848677), Estado de Buenos Aires (2848674), Chile-Argentine Patagonia Disputed Territory (2848697).
  - 1884: siete gobernaciones (2959384, 2959416, 2959417, 2959522, 2959523, 2959820, 2960403) y Tierra del Fuego (2960816).
  - 1944–1956: Gobernación Militar de Comodoro Rivadavia (2959519), Eva Perón (2903509), Presidente Perón (2959823), Chubut (2959521), «Patagonia» (2960552), Santa Cruz (2959524).
- **Modela los reclamos aparte**: `claimed_by=AR;CL`, *Patagonia colonial inheritance* (2940004; descripción: «reclamación teórica heredada… sin control efectivo ni disputa abierta»), *Chaco territorial dispute* (2863119, 2863118), *Formosa territorial dispute* (2863123).
- **Es una base viva**: las relaciones se editaron entre sept. y oct. de 2026 (p. ej. Confederación Argentina v74 el 10/10/2026). Hay que fijar versión y fecha en cada captura.
- Procedencia declarada de varias geometrías: `source:url` apunta a una versión de Wikipedia en inglés; las de la Liga Federal declaran `source:geometry` = un PNG de Commons (CC BY 4.0). No es una fuente primaria.

### 2.6 F6 — Cliopatria
- https://github.com/Seshat-Global-History-Databank/cliopatria · versión v0.2.1 (03/10/2026). Datos bajo **CC BY 4.0** (`LICENSE.md`, verificado); la API de GitHub informa «NOASSERTION».
- GeoJSON de 13 797 entidades (172 MB descomprimido). Para Argentina: «Río de la Plata» 1811–1833, «Argentine Confederation» **1834–1929** (rotulado «Confederación» incluso después de 1861), «State of Buenos Aires» 1853–1860, «Federal League» 1814–1819, «Jesuit Reducciones» 1595–1768, «Inca Empire» 1497–1539.
- **No tiene** virreinato (solo «Spanish Empire» global), ni territorios nacionales, ni pueblos indígenas del territorio argentino. Coincide con lo ya relevado en `../licencias-complementarias/alternativas-cartograficas.md`.

### 2.7 F7 — Atlas histórico y geográfico de la Argentina, Siglo XIX
- Página: https://igehcs.conicet.gov.ar/se-publico-un-nuevo-tomo-del-atlas-historico-y-geografico-de-la-argentina-siglo-xix/ · PDF: https://www.fch.unicen.edu.ar/atlashyg/AtlasHistoricoyGeograficodelaArgentina.TomoSigloXIX.pdf (343 págs., 85 075 078 bytes, creado 25/02/2026).
- Coordinación: L. Bilbao, M. L. Mazzoni, J. I. Quintián. **Cartografía y diseño con SIG: M. L. La Macchia y A. Tisnés.** ISBN 978-950-658-672-0. «El contenido de esta obra fue sometido a evaluación externa.»
- Capítulos relevantes: Rebagliati (1776–1810); Cutrera (relaciones interétnicas en pampa y Patagonia); Tío Vallejo (ciudades-provincias 1776–1853); Ayrolo y Medina (formación de las provincias); Quintián (Caseros–Pavón 1852–1861); Kloster y Rayes (relaciones exteriores 1820–1890).
- **No contiene datos geográficos descargables.** Los mapas son figuras dentro del PDF; no extraje imágenes.

### 2.8 F8 — Educ.ar
- https://www.educ.ar/recursos/129570/coleccion-de-mapas-historicos · «mapoteca virtual», publicada feb. 2016, modificada ene. 2017, período «de 1810 a 2001». Declara CC BY-NC-SA y, en el pie, «todos los derechos reservados»; los «condiciones de uso» no se pudieron leer.
- Se mantiene **solo como referencia**.

### 2.9 X1 — HGIS de las Indias
- Repositorios: https://dataverse.harvard.edu (autor principal Werner Stangl; financiado por el FWF austríaco, P 26379-G18) y https://dataverse.yale.edu (Indias-HGIS 2.0).
- Conjuntos verificados (metadatos): *Territorial gazetteer for Spanish America 1701–1808* (doi:10.7910/DVN/YPEU5E; dos RAR de 137 y 212 MB), *Boundary lines of historical territories 1701–1808* (KJPNFJ), *Basemaps of Spanish American jurisdictions* (1701, 1725, 1750, **1775**, **1800**, 1808; HZJGKA; RAR de 0,5–0,6 GB cada uno), *provinces* (RV4LTY), *Treaty Lines 1494–1808* (CN5MBG; zip de 0,9 MB).
- Descargué **solo** `tratados.zip` para comprobación: 27 líneas, entre ellas San Ildefonso 1777 en tres posiciones (`Esp`, `Neu`, `For`), es decir, **la incertidumbre ya viene modelada**.
- Cobertura de **1775 y 1800** deja bien cubierta la era del Virreinato. **Licencia: CC BY-NC-SA 4.0**, pero el archivo de metadatos de tratados dice `dc:rights` = BY-SA 4.0. Contradicción sin resolver.

### 2.10 X2 — Rásteres de época en dominio público (Commons)
| Documento | Autor / institución | Fecha | Tamaño | Nota |
|---|---|---|---|---|
| Mapa geográfico de América Meridional | Cruz Cano y Olmedilla | 1775 | 14 672×18 635 px (composición) | Original de 8 hojas, ~1:4 200 000 (ficha del IGN español). Posiblemente el mejor ráster para el período |
| Mapa de Argentina para la Exposición de Filadelfia | Alberto Larsch, Archivo General de la Nación | 1876 | 930×1 535 px | Baja resolución |
| Plano de los territorios en disputa chileno-argentina | P. Cadot, vía Biblioteca Nacional Digital de Chile | 1879 | 1 287×2 090 px | Documento de reclamos, no de jurisdicción efectiva |
| *La Cuestión Chilena* | Archivos Nacionales de EE. UU. (NARA 5675669); remitido a Evarts por el ministro Osborn, mapa del canciller argentino | c. 1877–81 (ficha dice 1789–1906) | 3 045×2 299 px | Muestra qué reclamaba Argentina frente a Chile |
| Gobernación de Misiones | Kraft y Ruland, *Atlas de la República Argentina* (Instituto Geográfico Argentino) | 1890 | 6 462×5 117 px | Alta resolución |

### 2.11 X3 — Mapas «aficionados» en Commons
Hay decenas (categorías *Territorial evolution of Argentina* —36 archivos— y *Maps of the history of Argentina* —79—). Ejemplos que importan: *Argentina en 1878* (CC BY-SA 4.0, «Own work» 2020), *Mapa de la Patagonia y las Pampas en 1878* y *Confederación de las Pampas 1855* (CC BY 4.0, usuario KaasterMDK), *Southern Patagonia in the year 1783* (CC0), *Ranquel ulmanate* (CC0). Son reconstrucciones personales sin bibliografía en el archivo: **no sirven como fuente de límites**, y menos de territorios indígenas.

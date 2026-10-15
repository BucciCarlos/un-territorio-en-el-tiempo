# Cartografía disponible

Estado al 14/10/2026. «Verificado» significa que lo leí o lo descargué en esta fase. «Pendiente» significa que no pude confirmarlo.

## 1. Geometrías listas para usar

### 1.1 Divisiones departamentales de los censos 1869–2010 (la única serie histórica vectorial que encontré)
- **Origen:** «Nuevas bases cartográficas de los censos de Argentina. Radios censales de 1991, 2001 y 2010, y departamentos de 1869 a 1980», Gonzalo M. Rodríguez, CEUR-CONICET, versión 2021. Citado como fuente en los metadatos de Poblaciones: https://mapa.poblaciones.org/services/metadata/GetMetadataPdf?m=700
- **Cómo la obtuve:** el paquete geoAr (MIT) apunta a un espejo en GitHub: `https://github.com/PoliticaArgentina/data_warehouse/raw/master/geoAr/data/censoAAAA_simplified.geojson` (versión simplificada) y `.../data_raw/censos/censo_AAAA.geojson` (original, 28–37 MB cada una).
- **Años disponibles (10):** 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010.
- **Muestra descargada y validada:** `research/muestras/censos-historicos/censo{1869,1895,1914}_simplified.geojson` (1,0–1,3 MB cada uno).
  - Formato GeoJSON, CRS84, MultiPolygon.
  - 1869: 290 unidades. 1895: 423. 1914: 454.
  - Atributos: solo `prov_cod` (código INDEC de provincia), `depto` y `link`.
  - Los nombres de `depto` son genéricos en la muestra («SECCION 01», «Circ. 01»). Los nombres de los departamentos reales no están, así que **las fichas por unidad no se pueden hacer sin otra fuente**.
  - Los nombres de provincia hay que derivarlos del código INDEC.
- **Licencia:** **PENDIENTE (ver `licencias.md`).**

#### Qué muestran realmente las geometrías (revisión visual de la muestra)
Renderizé los tres cortes. Observaciones:
1. Los tres comparten el mismo recuadro: están **recortados al contorno actual de Argentina**. No hay frontera histórica ni territorio fuera del contorno actual.
2. En **1869** la Patagonia entera es un solo polígono. La Pampa, el Chaco, Formosa y Misiones aparecen como polígonos únicos o casi. Son unidades de **jurisdicción nominal**, no territorio controlado: en 1869 buena parte de ese espacio estaba bajo control de pueblos indígenas.
3. En **1895** y **1914** el sur está subdividido en territorios nacionales con límites rectos. Esas líneas son divisiones administrativas, no presencia efectiva ni frontera acordada.
4. Las **Islas Malvinas** y otras islas del Atlántico Sur aparecen dentro de los polígonos en los tres cortes. En 1869–1914 estaban bajo administración británica. Mostrarlas como unidad censal argentina es una afirmación política que habría que tratar con cuidado explícito (reclamo vs. administración efectiva).
5. **La Capital Federal y las provincias del litoral** muestran un grado de detalle (departamentos) muy superior al de las unidades del sur. Esa asimetría es información sobre la propia administración estatal, pero puede leerse como «más historia» en el litoral si no se explica.

**Conclusión:** son datos legítimos para representar *cómo el Estado dividía y contaba el territorio en cada censo*. Son **inadecuados** para representar «el territorio argentino» en esa fecha. Cualquier visualización debe rotularlos como tal, y mostrar el vacío (áreas fuera del control efectivo) con una capa distinta o una nota explícita.

### 1.2 Contorno y divisiones actuales (referencia contemporánea)
- **IGN, Capas SIG:** https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG
  - Polígonos: país, provincia, departamento, gobierno local. Líneas: límite internacional e interprovincial. Puntos: hitos.
  - Formatos: Shapefile, KML, GeoJSON, CSV. WGS 84 / POSGAR 07.
  - Términos verificados en https://www.ign.gob.ar/descargas/tyc1.html (ver `licencias.md`).
- **datos.gob.ar:** provincias (GeoJSON/SHP) basadas en IGN. Licencia **pendiente**: la página dio errores 404/502 y la API devolvió error. No la necesito si uso directamente las Capas SIG del IGN.
- **HDX COD-AB Argentina:** https://data.humdata.org/dataset/cod-ab-arg — límites administrativos actuales. Alternativa de respaldo; no revisé su licencia.

## 2. Geometrías aproximadas o con trabajo de digitalización

| Material | Qué tiene | Problema |
|---|---|---|
| **Atlas de Cartografía Histórica del IGN** — https://www.ign.gob.ar/cartografia-historica/ | Más de 100 mapas de los siglos XIX–XX (Argentina, provincias, territorios, ciudades). | Son imágenes. No encontré licencia ni metadatos accesibles: el visor carga un JSON que devolvió 404 y la página no declara condiciones. Solo se ve que la colección «se formó con aportes de geógrafos y aficionados». **No reutilizable sin confirmar.** |
| **educ.ar «Mapas históricos del actual territorio argentino»** — https://www.educ.ar/recursos/129472 | 13 mapas (1852–1954): Parish, Moussy, Marbais du Graty, Paz Soldán, Beyer, etc. | Licencia **CC BY-NC-SA** sobre la colección. Imágenes, no vectores. El NC y el SA complican reutilizar o transformar. No dice cómo obtuvo las imágenes. |
| **Moussy, mapa georreferenciado (Stanford/MIT)** | Imagen georreferenciada de 1867. | Raster. Habría que digitalizar. Licencia no verificada. |
| **Wikimedia Commons, «Mapa del Virreinato del Río de la Plata c. 1783»** — https://commons.wikimedia.org/wiki/File:Nuevo_Mapa_Del_Virreinato_Del_R%C3%ADo_De_La_Plata.svg | SVG con intendencias y gobernaciones. Licencia CC0. | **No es una fuente defendible.** Es un dibujo de aficionados derivado de otro PNG, con contorno de Natural Earth. El historial del archivo menciona una disputa historiográfica. CC0 resuelve el derecho, no el rigor. No es un dato. |
| **Biedma, Atlas histórico de la República Argentina (1909)** | Fuente clásica para intendencias. | No encontré una copia digital accesible. Sin confirmar estado de dominio público. |
| **David Rumsey / otras mapotecas** | Mapas del siglo XIX en alta resolución. | Licencias típicamente CC BY-NC-SA. No las revisé en esta fase. |

## 3. Períodos con información solo puntual (sin límites)
- **Eventos con lugar y fecha:** fundaciones de ciudades, batallas, tratados, campañas. Se pueden mostrar como puntos con fecha **si cada dato se verifica contra fuente académica**. Wikidata sirve como índice de coordenadas (licencia CC0, sin re-verificar hoy) pero no como fuente histórica.
- **Fronteras de la «Conquista del Desierto» (1878–1885):** puedo representarlas como líneas de campaña **solo** con una fuente académica que las georreferencie. No encontré datos vectoriales abiertos. Dibujarlas «de memoria» está prohibido por la consigna.

## 4. Pueblos indígenas: qué se puede y qué no

### Se puede representar con datos abiertos
- **Población actual autoidentificada, por pueblo y provincia (Censo 2022, INDEC):** 1.306.730 personas, 58 pueblos, 2,9 % de la población en viviendas particulares. Hay resultados por provincia (p. ej. Jujuy 10,1 %, Salta 10 %, Chubut 7,9 %). Las tablas están en .xlsx en indec.gob.ar. **No descargué las tablas por pueblo y provincia**; no confirmé el archivo exacto. Licencia general del sitio: CC BY-SA 4.0 (verificado).
- **Comunidades con personería jurídica y/o relevamiento (INAI):** listado en datos.gob.ar, años 2019–2023, CSV/ZIP, actualización declarada trimestral: https://www.datos.gob.ar/dataset/justicia-listado-comunidades-indigenas . **No verifiqué si trae coordenadas**; probablemente solo provincia o localidad. Datos de 2023: puede estar desactualizado, y el RENACI fue objeto de cambios normativos en 2026 (hay que revisar la norma vigente).

### No se puede representar responsablemente (con lo que encontré)
- **Territorios o áreas de ocupación anteriores a la colonización:** no hay polígonos abiertos de calidad académica. Native Land Digital existe, pero sus términos son contradictorios (la documentación de la API habla de CC0; sus FAQ y términos prohíben uso comercial y dicen que no es para uso académico o legal) y la API quedó restringida. Además, trazar un polígono único por pueblo contradice el principio de la consigna (nada de polígonos rígidos). **No usar.**
- **Áreas culturales:** D-PLACE, según un registro de figshare, es CC BY-NC. Los puntos de Glottolog son centroides lingüísticos, no territorios (Wolfram Languoid EntityStore: «a representative point such as a geographic or demographic centre»). Servirían, en el mejor de los casos, como puntos con una advertencia explícita. Licencia de Glottolog **pendiente de confirmar en glottolog.org**.
- **Persistencia y continuidad:** es el mensaje que mejor se sostiene con datos abiertos (Censo 2022 y el listado INAI) y no necesita ningún polígono histórico. Es la forma más honesta de incluir a los pueblos indígenas en la primera versión.

### Consideraciones éticas
- No mostrar una «desaparición» donde la fuente solo muestra ausencia de registro estatal.
- La ausencia de un pueblo en un mapa censal del siglo XIX es un dato sobre el Estado, no sobre el pueblo.
- Si más adelante se incluye una capa indígena histórica, conviene consultar con instituciones y organizaciones indígenas. Eso no es posible en el plazo del concurso.

## 5. Resumen por período

| Período | Geometría | Confianza | Qué se puede mostrar |
|---|---|---|---|
| Antes de 1500 | Ninguna abierta | — | Nada en el mapa. Solo texto o una advertencia explícita |
| Colonia temprana (1536–1776) | Ninguna | — | Eventos puntuales con fuente |
| Virreinato (1776–1810) | Solo dibujos de aficionados o rasters sin licencia | Muy baja | Eventos puntuales |
| 1810–1860 | Rasters del IGN, educ.ar y Moussy | Baja. Habría que digitalizar | Eventos puntuales |
| 1869, 1895, 1914, 1947… | Polígonos censales (licencia pendiente) | **Media**. Jurisdicción nominal, no control | **Sí, con el aviso** |
| Actual | IGN Capas SIG | Alta | Referencia contemporánea |

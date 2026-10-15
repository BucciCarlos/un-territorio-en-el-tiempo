# Fuentes consultadas

Estado al 14/10/2026. Cada fuente indica qué aportó y cuánto confío en ella. Las licencias están en `licencias.md`, la cartografía en `cartografia-disponible.md`.

## A. Concurso
| Fuente | Qué aportó |
|---|---|
| Bases y condiciones 2026 (PDF, UdeSA) https://images.udesa.edu.ar/sites/default/files/2026-07/Bases-y-Condiciones-Contar-con-Datos-2026.pdf | Todas las reglas. Copia local: `research/muestras/bases/` |
| Página del concurso https://udesa.edu.ar/contar-con-datos | Dice que cada participante puede presentar «tantas visualizaciones como quiera». Lista fuentes sugeridas, entre ellas datos.gob.ar, INDEC e IDERA. |
| Convocatoria 2025 https://www.argentina.gob.ar/ciencia/convocatorias/cerradas-cyt/concurso-contar-con-datos-2025 | Contexto de la edición anterior |
| Diario La Gaceta (nota sobre 2026) https://www.lagaceta.com.ar/nota/1153929/sociedad/15-millones-laptop-como-participar-concurso-transforma-datos-historias.html | Confirma fecha de cierre y premios. Secundaria |

## B. Cartografía y datos geográficos
| Fuente | Tipo | Qué aportó | Confianza |
|---|---|---|---|
| IGN Capas SIG https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG | Oficial, primaria | Contorno, provincias y límites **actuales**. GeoJSON/SHP | Alta |
| Términos IGN https://www.ign.gob.ar/descargas/tyc1.html | Oficial | Condiciones de reutilización | Alta |
| Atlas de Cartografía Histórica, IGN https://www.ign.gob.ar/cartografia-historica/ | Oficial, imágenes | +100 mapas históricos. Sin licencia visible ni datos vectoriales | Media como referencia, no como dato |
| Base cartográfica de departamentos 1869–1980, Rodríguez (CEUR-CONICET) https://ri.conicet.gov.ar/handle/11336/149867 | Académica | Polígonos censales históricos. Citada por Poblaciones https://mapa.poblaciones.org/services/metadata/GetMetadataPdf?m=700 | Alta como obra académica. Licencia pendiente. El repositorio estaba caído |
| geoAr (R) https://github.com/PoliticaArgentina/geoAr y datos en https://github.com/PoliticaArgentina/data_warehouse | Software y espejo de datos | Acceso a los GeoJSON históricos. Muestra descargada | Media (intermediario) |
| HDX COD-AB https://data.humdata.org/dataset/cod-ab-arg | Humanitario | Límites actuales de respaldo | No evaluada |
| educ.ar https://www.educ.ar/recursos/129472 | Educativa | 13 mapas históricos como imágenes | Media |
| Wikimedia Commons (SVG del virreinato) | Aficionados | Solo ilustra por qué CC0 no equivale a rigor | Baja |

## C. Datos sobre pueblos indígenas
| Fuente | Qué aportó | Confianza |
|---|---|---|
| Censo 2022, INDEC https://www.indec.gob.ar | 1.306.730 personas, 58 pueblos, 2,9 %. Mapuche 145.783, guaraní 135.232, diaguita 86.022, qom 80.124 (según prensa, **a confirmar contra las tablas del INDEC**) | Alta si se toma de las tablas. Media si se cita la prensa |
| INAI, listado de comunidades https://www.datos.gob.ar/dataset/justicia-listado-comunidades-indigenas | Comunidades con personería o relevamiento, 2019–2023 | Media (no vi el contenido) |
| Ley 26.160 (relevamiento territorial) | Marco normativo. No encontré datos geográficos publicados | — |
| Glottolog, D-PLACE, Native Land | Evaluadas y **descartadas** o relegadas (ver `cartografia-disponible.md`) | — |

## D. Información temporal y narrativa
No se llegó a verificar una base de eventos. En esta fase solo identifiqué dónde buscar:
- Biedma, *Atlas histórico de la República Argentina* (1909), copia física en el Archivo General de la Nación: https://koha-agn.mininterior.gob.ar/bib/65 (no encontré copia digital).
- Archivo General de la Nación: esquema de las intendencias del Virreinato de 1796 https://atom.mininterior.gob.ar/index.php/esquema-del-virreinato-del-rio-de-la-plata-y-sus-intendencias-despues-de-la-separacion-de-puno-en-1796-impreso (mapa, no dato).
- Material escolar oficial sobre la construcción del territorio (provincia de Buenos Aires): https://continuemosestudiando.abc.gob.ar/wp-content/uploads/2023/05/la-construccion-historica-del-territorio-de-la-republica-argentina-continuemos-estudiando-1.pdf (secundaria, solo orientativa).
- **Faltan fuentes académicas** (historiografía de territorios nacionales, campañas, tratados) que habría que seleccionar y leer antes de redactar cualquier ficha.

## E. No encontré
- Geometrías históricas oficiales del IGN anteriores a 1869.
- Límites vectoriales del Virreinato, las intendencias o la Confederación.
- Datos abiertos con áreas indígenas históricas de calidad académica.
- Una prórroga del cierre 2026.

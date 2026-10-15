# Fase 5G — Recuperación y validación de mapas de formación territorial

14/10/2026. Continúa la 5E. Escritura solo en `research/cartografia-historica-3/`. **No se modificó `data/` ni `frontend/`, no hubo commits, push ni despliegues, no se envió ningún correo y no se integró nada.** Las descargas grandes (Cliopatria 172 MB, Georef, Natural Earth, Atlas) quedaron en una carpeta temporal fuera del repositorio.

## 1. Resultado en una página
1. **Hay una capa histórica defendible: las gobernaciones de 1884, con seis de las nueve.** La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz y Tierra del Fuego. Es **jurisdicción nominal documentada**, nunca control efectivo. Válida, sin solapes ni huecos, con cada una de sus 450 vías clasificada. **Solo un 0–26 % del perímetro de cada una está verificado (Neuquén, 0 %) numéricamente contra el texto de la ley**; el resto es aproximación con cartografía actual, y está declarado en cada *feature*.
2. **Hay una capa de referencia contemporánea:** provincias actuales de **Georef** (CC BY 4.0), con la provincia 94 dividida en cinco partes por tipo de territorio (Isla Grande; Malvinas, Georgias y Sandwich; Antártida). **Contemporánea, separada, no integrada.**
3. **Ninguna geometría de OHM anterior a 1884 llega a «apto provisional».** Se auditaron 30 relaciones de 1776–1880. El virreinato (1776–1810) es el candidato más avanzado; las Provincias Unidas, el Estado de Buenos Aires, la Confederación y «Argentina» de 1861–81 tienen **defectos históricos demostrables** (§4).
4. **Hubo correcciones a 5E** (§3), entre ellas una que importa: **lo que llamé «errata del Chubut» es una discrepancia entre dos transcripciones**, no un error demostrado de la ley.
5. **Se prepararon, sin enviar, dos borradores de permisos:** UNCPBA/IGEHCS (Atlas) y HGIS de las Indias.

## 2. Tabla de resultados

| # | Período | Tipo de territorio | Fuente | Licencia | Precisión temporal | Calidad geométrica | Limitaciones históricas | Estado |
|---|---|---|---|---|---|---|---|---|
| 1 | **1884** — La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego | **Jurisdicción administrativa nominal** | OHM (relaciones 2959416/17/84, 2959522/23, 2960816) + **Ley 1532** | CC0 (OHM); procedencia de ~60 vías sin declarar (`licencias-por-entidad.md` §2) | Día: sanción 1/10/1884, promulgación 16/10/1884; publicación y fin **no determinados** | Mixta: paralelos y meridiano del tratado verificados; costa, ríos y fronteras **actuales**; meridianos 5º/10º aproximados (hasta ~11 km) | No es control; frontera con Chile = línea actual; discrepancia 42º/46º en el texto del Chubut; tramo de hielo sin demarcar | **APTO PARA INTEGRACIÓN PROVISIONAL** (solo escala nacional) |
| 2 | **1884** — Chaco y Formosa | Jurisdicción nominal | OHM 2959820, 2960403 | CC0 | Día | Chaco: paralelo 28º00′ en vez de 28º15′ (27,7 km); Formosa: polígono sin cerrar | Límites por puntos históricos (Fuerte Belgrano, Otumpa, San Miguel, Las Barrancas) sin coordenadas | **CANDIDATO PENDIENTE DE VALIDACIÓN** |
| 3 | 1884 — Misiones | Jurisdicción nominal | Ley 1532 inc. 7º | — | — | Sin geometría («límites actuales») | Sin definición legal | **CANDIDATO PENDIENTE DE VALIDACIÓN** (sin geometría) |
| 4 | **1776–1810** — Virreinato | Jurisdicción nominal con bordes reclamados | OHM 2848673, 2860720, 2875952 | CC0; 72–78 % de las vías sin fuente; IBGE, MINAM (Perú), Landsat, Yahoo | Día (1776-08-01; 1777-10-01; 1796-02-01 **sin verificar**) | 23/27 puntos del Atlas coinciden; contorno con costa y fronteras actuales; **sin enclaves ni Malvinas** | Efectos de 1777 no apreciables; la Patagonia y los enclaves se modelan recién desde 1810 | **CANDIDATO PENDIENTE DE VALIDACIÓN** |
| 5 | **1810–1825** — Provincias Unidas (9 tramos) | Reclamo mezclado con jurisdicción | OHM 2848637 y otras | CC0 (misma procedencia irregular) | Día | **Unión con Bolivia-1825 (+443 847 km², exacto) y arista de 1 002 km** | Alto Perú, Paraguay y Banda Oriental presentados como una sola entidad | **RECHAZADO POR DEFECTOS** |
| 6 | 1815–1820 — Liga Federal | Reclamo/control, sin distinguir | OHM 2860700, 2860699 | CC0 declarada; geometría derivada de un PNG **CC BY 4.0** | Día | De un ráster de 1 600×1 451 px | Sin respaldo independiente | **BLOQUEADO POR DERECHOS** |
| 7 | 1820–1825 — Entre Ríos y Tucumán | Entidades provinciales | OHM 2848639, 2907173/4 | CC0 / Commons | Día | Sin contraste | Fuente: imagen y artículo de Wikipedia | **CANDIDATO PENDIENTE DE VALIDACIÓN** |
| 8 | **1852–1861** — Estado de Buenos Aires y Confederación | Jurisdicción/reclamo mezclados | OHM 2848674, 2848677 | CC0 | Día | El Estado de Buenos Aires **es la provincia actual** (IoU 0,962); la Confederación **incluye las Malvinas** (25 182 km²) | Límite oeste = meridiano V de 1884; Cliopatria dibuja otra frontera (−62 550 km²) | **RECHAZADO POR DEFECTOS** |
| 9 | 1847–1881 — Disputa Chile-Argentina por la Patagonia | Territorio reclamado | OHM 2848697 | CC0 | Año | Un único polígono (1,01 M km²) para dos reclamos distintos | Atlas p. 256: Chile y Argentina «manifestaban» posesión; límites propios no separados | **CANDIDATO PENDIENTE DE VALIDACIÓN** |
| 10 | **1861–1880** — «Argentina» y provincia de Buenos Aires | Mezcla de contorno actual, reclamos y control | OHM 2848675, 2863121, 2854261 | CC0 | Día | Contorno actual menos Patagonia y Puna, más Chaco y **Malvinas** | Sin distinción entre reclamo, jurisdicción y control | **RECHAZADO POR DEFECTOS** |
| 11 | 1810–1938 — disputas del Chaco y Formosa | Territorio reclamado | OHM 2863118, 2863119, 2863123 | CC0 | Año | No auditada geometría fina | Sin fuente en las etiquetas | **CANDIDATO PENDIENTE DE VALIDACIÓN** |
| 12 | **Hoy** — provincias | **Referencia contemporánea** | Georef (IGN) | **CC BY 4.0** (+ atribución y aviso de modificación) | Vigente a la fecha de captura | Generalizada (83–829 vértices por provincia); IoU 0,94–0,99 con Natural Earth; provincia 94 inválida en origen, reparada | Territorios reclamados dentro de la provincia 94: se separan y se rotulan | **APTO PARA INTEGRACIÓN PROVISIONAL** (sujeto a aprobación y a decisión sobre territorios reclamados) |
| 13 | Hoy — Natural Earth admin-1 | Referencia contemporánea | Natural Earth 5.1.1 | Dominio público | — | Más detallada en algunas, sin códigos INDEC; sin Antártida | Tierra del Fuego solo Isla Grande; Malvinas aparte | No elegida (alternativa) |
| 14 | Mapas del Atlas UNCPBA, Educ.ar, HGIS, ANIDA | Cartografía académica | — | © UNCPBA; CC BY-NC-SA/«todos los derechos reservados»; CC BY-NC-SA; CC BY-NC-ND | — | — | — | **BLOQUEADO POR DERECHOS** |
| 15 | Antes de 1776 y antes de la colonización | — | Sin datos abiertos defendibles (5E) | — | — | — | Presencia indígena como relato y puntos, no polígonos | Sin cartografía suficiente (se mantiene de 5E) |

## 3. Correcciones y precisiones respecto de la Fase 5E
| 5E decía | Ahora |
|---|---|
| «La Ley 1532 repite “paralelo 42º”: **errata**» | **Discrepancia entre dos transcripciones** (educ.ar: 42º; Wikisource «texto original»: 46º). No se puede decidir sin el escaneo del *Registro Nacional* 1882/84. La geometría usa 46º por convergencia de evidencia, **declarada** en el *feature* |
| Ley 1532 de 16/10/1884 | **Sanción 1/10/1884; promulgación 16/10/1884** (la transcripción de educ.ar lo dice al final; 5E leyó solo el encabezado; Infoleg da 1/10) |
| «Ocho gobernaciones» | La ley enumera **nueve** (con Misiones); la capa candidata tiene **seis** |
| «Las 9 comprobaciones numéricas pasan» (tolerancia 0,1°) | Con tolerancia de 300 m: **el meridiano 10º está ~11 km más al este** que el teórico (línea Otamendi, Ley 5217/1907) y **el Chaco usa 28º00′ en vez de 28º15′** |
| «Que Cuyo estaba en la intendencia de Córdoba no lo verifiqué» | **Verificado** en el Atlas (Rebagliati, pp. 24-25): Córdoba del Tucumán incluía La Rioja, Mendoza, San Juan y San Luis |
| Discrepancia OHM/Cliopatria (~30 %) «sin explicar» | **Explicada:** OHM = provincia actual (+12 144 km²); Cliopatria = frontera efectiva (−62 550 km² en el oeste) |
| Defectos de las Provincias Unidas en OHM | **Diagnosticados:** unión con Bolivia-1825 (+443 847 km², exacto) y arista 199859666 de 1 002 km |
| Georef: licencia «CC BY 4.0» | **Confirmada**, en la página de condiciones de uso (no en la de descarga), con atribución obligatoria y cláusula de no tergiversación |

## 4. Defectos demostrados en OHM (para reportar)
1. Provincias Unidas 1810–1825 = virreinato ∪ Bolivia-1825 (+443 847 km², con arista recta de 1 002 km en −7,114°). Vía 199859666, editor CharliePlett, v2, 03/04/2026.
2. Estado de Buenos Aires de 1852–61 = provincia actual (+12 144 km² de costa/estuario), con el límite oeste del meridiano V.
3. Malvinas dentro de la Confederación y de «Argentina» 1861–81 (25 182 km²), aunque estaban bajo administración británica desde 1833 (Atlas).
4. El virreinato no incluye enclaves patagónicos ni Malvinas; el reclamo patagónico «heredado» empieza en 1810.
5. Liga Federal derivada de una imagen CC BY 4.0 sin atribución.
6. Formosa 1884 no cierra; Chaco 1884 usa 28º00′; «Presidente Perón» 1951 (5E) tiene el anillo abierto.
7. 72–90 % de la longitud de las vías de 1776–1880 **no declara fuente**; ninguna relación cita una ley, un tratado o una obra académica.

## 5. Lo que hace falta para pasar un período de candidato a apto
| Período | Evidencia que falta |
|---|---|
| 1776–1810 | Texto de la Real Cédula de 1776 y de la de Puno (1796); tratados de San Ildefonso (1777) y del Pardo (1778); fuente no-Wikipedia para los límites con Perú, Chile y Brasil (HGIS, previa autorización); decidir enclaves y reclamo patagónico como puntos y capa aparte |
| 1810–1825 | Capa de **control efectivo** o de reclamo reconstruida desde fuentes primarias/académicas; descartar OHM como base geométrica |
| 1852–1861 | Definiciones legales de 1853-54 y 1859; frontera interior con fuente; decisión sobre Patagonia y Malvinas como reclamo |
| 1861–1880 | Ley 28 (1862) y reconstrucción con el método de 1884 |
| 1884 completo | Escaneo del *Registro Nacional* (Chubut); longitud del meridiano de Buenos Aires de 1884; coordenadas históricas de Fuerte Belgrano, Otumpa, San Miguel y Las Barrancas; definición legal de Misiones |

## 6. Decisiones que necesitan a quien aprueba
1. ¿**Se integra** la capa de 1884 (6 gobernaciones) como primer corte histórico, **con** el aviso de jurisdicción nominal y a escala nacional? **Esperando aprobación.**
2. ¿**Se integra** la referencia de provincias de Georef? ¿Y cómo se muestran las partes `reclamado_*` (apagadas, rotuladas o aparte)? La elección es política y debe quedar escrita.
3. ¿**Se envían** los dos correos de permiso (UNCPBA/IGEHCS y HGIS) tras completar los campos? ¿Qué licencia ofrecerá el propio proyecto?
4. ¿Se **reportan a OHM** los defectos de §4?
5. ¿Quién consigue el **escaneo del *Registro Nacional* 1882/84** (p. 857) para cerrar la discrepancia del Chubut?
6. Para 1776–1810, ¿se prioriza **pedir permiso a HGIS** (mejor fuente académica) o **reconstruir desde los textos legales** (más lento, sin dependencias)?

## 7. Reproducción
Requiere Python 3 y un entorno aparte: `python3 -m venv VENV && VENV/bin/pip install shapely pyproj pyshp`. Ejecutar siempre con `-I`. Las respuestas de Overpass se guardan en la carpeta `OHM_CACHE` (por defecto, una carpeta temporal); si OHM cambia, cambia el hash.
```
# 1884: relaciones y vías de OHM → validación y capa candidata
OHM_CACHE=/tmp/ohm FECHA_CAPTURA=2026-10-14 VENV/bin/python -I scripts/validar_1884.py --out muestras/1884 \
    --ne ne_10m_admin_0_boundary_lines_land.shp --georef provincias.geojson
# 1776-1880: auditoría de OHM y contraste con Cliopatria
OHM_CACHE=/tmp/ohm VENV/bin/python -I scripts/ohm_auditoria.py --out muestras/ohm --clio cliopatria_polities_only_v021.geojson --georef provincias.geojson
OHM_CACHE=/tmp/ohm VENV/bin/python -I scripts/ohm_fuentes_por_relacion.py --out muestras/ohm
# provincias actuales
FECHA_CAPTURA=2026-10-14 VENV/bin/python -I scripts/provincias_actuales.py --georef provincias.geojson --ne ne_10m_admin_1_states_provinces.shp --out muestras/provincias-actuales
# contrato
python3 -I scripts/validar_contrato.py muestras/1884/territorios-1884-candidato.geojson muestras/provincias-actuales/provincias-actuales-candidata.geojson
```
Orígenes: OHM (Overpass `overpass-api.openhistoricalmap.org`), Cliopatria v0.2.1 (GitHub, zip de 46 MB), Georef (`apis.datos.gob.ar/georef/api/v2.0/provincias.geojson`), Natural Earth 5.1.1 (`naturalearth.s3.amazonaws.com/10m_cultural/…`).
Hashes: Georef `b0868520…95af5`; OHM 1884: relaciones `2bec627d…`, vías `fd38eb74…`; OHM 1776–1880: relaciones `914ab716…`, vías `25eb2684…` (completos en los JSON).

## 8. Límites de esta fase
- No leí el escaneo del *Registro Nacional*; no comprobé la publicación de la ley ni el decreto de promulgación.
- Los valores del meridiano de Buenos Aires provienen de **una presentación técnica** (Manzano) que cita antecedentes; conviene cotejarlos con el Instituto Geográfico Nacional.
- Del Atlas leí **el texto**, no las figuras.
- La clasificación de las partes de la provincia 94 (Antártida, Orcadas, Malvinas) es mía y debe revisarse.
- Los cursos de los ríos de 1884 y la demarcación andina no se verificaron; la capa usa los actuales.
- No comparé con HGIS ni revisé 1861–1880 con fuentes primarias; la reconstrucción por la Ley 28 queda pendiente.
- Las fechas 1776-08-01 (cédula, que algunos fechan el 6) y 1796 (Puno) no se verificaron con fuentes primarias.
- IBGE y MINAM (Perú): sus términos de reutilización no se revisaron.

## 9. Archivos de esta fase
`1884-validacion.md` · `ohm-periodos-historicos.md` · `provincias-actuales.md` · `licencias-por-entidad.md` · `contrato-capas.md` · `permisos-borradores.md` · `FASE5G.md` · `muestras/` (con `LEEME.md`) · `scripts/` (6 archivos).

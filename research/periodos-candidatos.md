# Períodos candidatos

Para cada período: qué evidencia encontré, qué se puede mostrar sin inventar y qué decisión recomiendo.
Los datos históricos de contexto que menciono (leyes, campañas) son marcos generales **a verificar con fuente académica antes de publicarlos**. No los verifiqué en esta fase.

| # | Período | Evidencia abierta hallada | Qué se puede mostrar | Decisión |
|---|---|---|---|---|
| 1 | **Antes de la colonización europea** | Ninguna geometría abierta con rigor académico. Native Land y D-PLACE con restricciones. Glottolog solo da puntos representativos. | Nada en el mapa. Como máximo una nota en el texto que diga que no hay representación cartográfica por falta de fuentes abiertas. Evitar polígonos | **No incluir en el mapa.** Decir explícitamente que falta |
| 2 | **Colonización temprana (siglos XVI–XVIII)** | Sin vectores. Rasters sin licencia clara | Eventos puntuales (fundaciones) solo si cada fecha y coordenada se verifica | Posterior |
| 3 | **Virreinato del Río de la Plata (1776–1810)** | Mapas históricos como imagen (Biedma 1909; AGN). Un SVG CC0 de aficionados | Puntos o ciudades con fecha. No dibujar intendencias sin digitalización documentada | Posterior (requiere digitalización) |
| 4 | **Independencia y primeras organizaciones (1810–1860)** | Rasters de Parish (1852), Moussy (1867/1873), Marbais du Graty (1858), con distintos derechos | Puntos de eventos con fecha, con la distinción fecha / aplicación efectiva | Posterior |
| 5 | **Corte censal 1869** | Polígonos del censo (licencia pendiente) | División administrativa censal. Patagonia, Pampa y Chaco como unidades únicas de jurisdicción **nominal** | **Candidato firme** si se resuelve la licencia |
| 6 | **Corte censal 1895** | Polígonos del censo | División en territorios nacionales y provincias | **Candidato firme** |
| 7 | **Corte censal 1914** | Polígonos del censo | Ídem. Cambios respecto de 1895 | **Candidato firme** |
| 8 | **Cortes 1947 y posteriores (1960, 1970, 1980)** | Polígonos del censo (no descargados; solo confirmé que existen) | Provincialización de territorios nacionales, entre otros | Candidato secundario (no validé la muestra) |
| 9 | **Organización contemporánea** | IGN Capas SIG (términos verificados) | Contorno actual como **referencia contemporánea**, provincias actuales | **Firme** |
| 10 | **Pueblos indígenas hoy** | Censo 2022 (INDEC) y listado INAI | Población por pueblo y provincia. Comunidades con personería o relevamiento | **Firme** (datos, no territorios) |

## Distinciones que el diseño debe respetar (consigna, punto 3)
| Categoría | ¿Representable con lo hallado? |
|---|---|
| Presencia y ocupación territorial (indígena) | No, salvo población actual |
| Áreas culturales o lingüísticas | No con rigor |
| **Jurisdicción administrativa** | **Sí**, para los cortes censales |
| Control político o militar efectivo | No. Los polígonos censales **no** lo muestran. Hay que señalarlo |
| Territorios reclamados | No |
| Fronteras acordadas o disputadas | No (solo el contorno actual del IGN) |

## Conclusión sobre períodos
Con evidencia defendible: **tres cortes censales (1869, 1895, 1914) + presente + una capa de datos indígenas actuales**. Todo lo anterior a 1869 requiere digitalización documentada o investigación académica previa, y no cabe en la primera versión ni en el plazo del concurso.

## Cambios con interpretación (no se pueden dibujar sin fuente)
- Cualquier «avance» de la frontera interior entre cortes.
- La diferencia entre jurisdicción nominal y control efectivo.
- Los límites del reclamo argentino sobre islas y mares en cada fecha.
- La fecha de aplicación (no la de sanción) de leyes de organización territorial.

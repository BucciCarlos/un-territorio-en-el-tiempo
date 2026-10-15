# Viabilidad de vectorización y georreferenciación — Fase 5E

14/10/2026. Pregunta: ¿se puede convertir cada fuente en geometría utilizable sin producir **falsa precisión**? Regla: un SVG **no** es un GeoJSON; que un archivo sea vectorial no dice nada sobre dónde está cada punto en la Tierra.

## 1. Presupuesto de error de las fuentes ráster y SVG
Estimaciones mías (no medidas con puntos de control), con la escala de cada imagen original:

| Fuente | Píxeles del original | Cobertura aproximada | Metros por píxel (orden de magnitud) | Error mínimo de un trazado | Veredicto |
|---|---|---|---|---|---|
| F3a/F3b (1816/1821) | 400×441 (JPG de 2007) | ~2 000 km de ancho | **~5 km/px** | 5–10 km solo por el ráster; el SVG de 1266 px **agranda la imagen sin agregar información** | Falsa precisión si se publica a escala provincial |
| F4 (1858) | 300×580 | ~3 900 km de alto | **~6–7 km/px** | 7–15 km | No vectorizable |
| F1 (c. 1783) | 940×1449 (PNG de 2010) | ~4 900 km de alto | **~3–4 km/px** | 4–8 km | Aceptable solo como cotejo |
| F2 (1777) | SVG compuesto | Variable | No determinable (capas con escalas distintas) | Desconocido | No georreferenciable en bloque |
| Cruz Cano 1775 (X2) | 14 672×18 635 (composición) | Toda Sudamérica | ~0,4 km/px de escaneo, **pero** el error es del propio mapa del siglo XVIII (no lo cuantifiqué) | Decenas de km en el interior (a verificar) | Candidato a base de época; hay que medirlo |

**Consecuencia:** cualquier línea histórica derivada de F1–F4 tiene un error de varios km **por construcción**, más la incertidumbre histórica de la línea (que en Patagonia, Chaco o la frontera con Portugal es de decenas o cientos de km). Mostrarlas con un trazo fino de 1 px a zoom de provincia sería **mentir sobre la precisión**.

## 2. Por fuente

### F1 y F3 (SVG con base Natural Earth)
- **A favor:** las fichas de Commons dicen que costa, ríos y fronteras vienen de Natural Earth en **EPSG:102032** (Equidistante cónica de Sudamérica). Eso, en principio, **permite recuperar la transformación**: se ajusta la costa del SVG contra la costa de Natural Earth y se obtiene una transformación afín o polinómica. Verificado: la capa existe como trazados; **no hice el ajuste**.
- **En contra:** (i) solo la costa y los ríos están en coordenadas conocidas; las **líneas históricas fueron dibujadas a mano** sobre esa base y heredan su error de trazado; (ii) sin ids, hay que separar capas por color de relleno; (iii) el ajuste de F1 puede dar residuos distintos en el oeste y el este (no lo sé).
- **Esfuerzo estimado:** de medio día a un día por mapa, incluyendo control de calidad. **Rendimiento:** un esquema, no datos.

### F2 (1777)
- 2 000+ trazados, al menos 10 grupos con **escala no uniforme** (2,13 × 2,46, etc.), recortes (`clipPath`) y capas importadas de al menos tres obras distintas. **No hay una transformación única.** Habría que georreferenciar cada capa por separado y comprobar que se superponen, con riesgo alto de errores sutiles. **No recomendado.**
- Además tiene un problema histórico de fondo (ver `validacion-historica.md` §3.1) que ninguna georreferencia resuelve.

### F4 (1858)
- 300×580 px. Georreferenciar con costa y ríos daría ~±10 km. Para una frontera que en 1858 en la práctica era una **línea de fortines móvil** y un territorio reclamado, sería un contorno ilustrativo. **No vectorizar; usar el ráster solo como referencia o redibujar un esquema propio** desde fuentes primarias.

### F5 OHM — dato estructurado (ya vectorial)
- **Es la única fuente que ya trae coordenadas y fechas.** Se extrae por Overpass con `rel(id:…);out geom meta;`, se unen las vías en anillos (el script lo hace) y se simplifica.
- **Controles que hicieron falta** (ya implementados en `scripts/build_muestra_1884.py`): descartar vías duplicadas (el Bermejo figuraba dos veces en el Chaco), cerrar huecos de hasta ~5 km y **dejar constancia** (Formosa: 2,3 km), rechazar anillos abiertos, validar paralelos y meridianos contra el texto legal.
- **Defectos hallados en otras relaciones:** anillo abierto en *Presidente Perón* (2959823); borde rectilíneo y alcance hasta −7,1° en las Provincias Unidas de 1810–1820; polígono de «claim» reutilizado como «disputa».
- **Riesgo operativo:** la base cambia a diario (relaciones con decenas de versiones). Cada captura debe guardar `id`, `version`, `timestamp` y la fecha de descarga.

### Cliopatria
- Ya está en GeoJSON/EPSG:4326. Problema: contornos muy generalizados y nombres dudosos (ver `inventario.md` §2.6); un tramo por serie de años. Útil para **contrastar** (como el caso del Estado de Buenos Aires), no como base de límites.

### HGIS de las Indias
- Es la mejor reconstrucción académica de **1701–1808** que encontré (shapefiles, tres posiciones en las líneas de tratado). Licencia NC. La vectorización ya está hecha por especialistas, pero **no se puede integrar** sin permiso. Sirve para **calibrar** la línea del virreinato que salga de otra fuente.

### Rásteres de época en dominio público (X2)
- **Los que más valen la pena georreferenciar**, porque son documentos auténticos, de dominio público, y se pueden **citar como fuente**: Cruz Cano 1775, el mapa de Misiones de 1890 (6 462×5 117 px) y los de 1876/1879/NARA. Hay que tener claro **qué muestra cada uno** (un mapa de reclamos argentinos o chilenos no es un mapa de jurisdicción efectiva).
- **Método seguro:** puntos de control en hidrografía y topónimos estables (no en límites), transformación polinómica de bajo orden, **informe de residuos** por punto y **radio de incertidumbre** publicado junto a cada línea.
- **Pendiente:** evaluar si Allmaps o la propia institución ya tienen versiones georreferenciadas con licencia abierta (no lo encontré; el buscador no devolvió resultados).

## 3. Recomendación por tipo de producto

| Producto | Cómo hacerlo | Por qué |
|---|---|---|
| **Límite definido por ley (1884, 1951–55, y cuando haya texto)** | Reconstruir desde el **texto legal** con paralelos, meridianos y ríos sobre una base moderna con licencia clara (OHM CC0 aquí; IGN en las fases previas) | Es defendible, se puede auditar numéricamente y no hereda errores de dibujo |
| **Contorno colonial 1776–1810** | Esquema nominal con **tres posiciones** (como HGIS) o con **borde difuso** en los tramos disputados | La incertidumbre de la fuente es mayor que cualquier detalle que se dibuje |
| **1810–1825** | Esquema o cartograma, con provincias como puntos o áreas sin borde | La soberanía era provincial y cambiaba; un polígono único es anacrónico |
| **Control efectivo / frontera interior** | Línea de fortines o ciudades como **puntos con fecha** y texto | No hay datos abiertos con rigor; evitar «avances» dibujados |
| **Presencia indígena** | Narrativa, puntos citados, sin polígonos | `../historia/pueblos-indigenas.md` |

## 4. Reglas de publicación para evitar falsa precisión
1. Poner en la capa un campo `tipo_limite` (`legal_definido`, `nominal_esquematico`, `reclamado`) y mostrarlo en la leyenda.
2. Guardar `fuente_geometria`, `licencia_geometria`, `incertidumbre_km` y `fecha_captura` en cada polígono.
3. **No** dibujar bordes finos de líneas con incertidumbre > 5 km; usar trazo discontinuo o franja.
4. **No** mezclar polígonos de jurisdicción con polígonos de reclamo en la misma capa visual.
5. Simplificar a la precisión real de la fuente (en la muestra: 0,01°, unos 1,1 km); simplificar más no es una mejora, es pérdida.
6. Mostrar siempre la fecha de corte y el texto «jurisdicción nominal, no control efectivo» donde corresponda.

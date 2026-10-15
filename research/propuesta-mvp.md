# Propuesta de MVP

Estado: propuesta, sin autorización de implementación.
El veredicto es **NO-GO para el concurso** (ver `viabilidad-concurso.md`). Este MVP es para continuar como proyecto público personal. Se indica la variante comprimida por si hay una prórroga o se decide intentarlo.

## Título
«Un territorio en el tiempo»: no usar «cómo se formó la Argentina» mientras no haya cobertura previa a 1869. Sugerencia: **«Cómo el Estado dividió el territorio: 1869–1914»**, con la ambición mayor reservada para etapas posteriores.

## Alcance de la primera versión
| Elemento | Contenido |
|---|---|
| Cortes | 1869, 1895, 1914. Opcional: 1947 |
| Mapa | Divisiones censales de cada fecha sobre el contorno actual (IGN), rotulado como referencia contemporánea |
| Capa de incertidumbre | Una banda o trama que marque «jurisdicción nominal; sin control efectivo documentado» en las unidades del sur y del Chaco. **Solo si una fuente académica respalda dónde ponerla.** Si no, una nota general en vez de dibujar la banda |
| Capa contemporánea | Población indígena por pueblo y provincia (Censo 2022) y comunidades INAI. No como territorio histórico |
| Línea de tiempo | Tres hitos (más 2022 como presente) |
| Eventos | Ninguno hasta tener fuentes académicas verificadas |
| Comparador | Dos cortes lado a lado, con una lista de qué unidades aparecen, desaparecen o se subdividen (calculable a partir de los polígonos) |
| Fichas | Por provincia (por código INDEC), no por departamento, porque los nombres de la muestra son genéricos |
| Referencias | Panel colapsable con fuentes, licencias y fecha de los datos |

## Qué NO incluye
Pueblos indígenas antes de 1869, virreinato, independencia, Confederación, fronteras de campaña, reclamos de límites, polígonos dibujados a mano, imágenes generadas con IA.

## Análisis (para el criterio «filtrar y analizar en profundidad»)
Todo calculable con los datos abiertos, sin interpretación:
- Cantidad de unidades administrativas por corte y por provincia.
- Superficie cubierta por unidades de tamaño mayor a un umbral, por corte.
- Qué unidades cambian de un corte a otro (intersección de geometrías).
- Cruce con población indígena actual (solo como contexto contemporáneo, rotulado).

## Arquitectura recomendada
- **Vite + React + TypeScript**, **D3** sobre **SVG**, **GeoJSON estático** (≈1 MB por corte simplificado).
- Sin backend. Publicación estática. **HashRouter** si se usa GitHub Pages.
- Proyección: Mercator local o una conforme para Argentina (EPSG:5346 POSGAR 2007 / Argentina 4 es una opción a evaluar; no la probé).
- Pre-procesamiento reproducible con scripts (Node o Python) documentados: descarga, simplificación (mapshaper), mapeo de códigos INDEC a nombres.
- Accesibilidad: contraste, teclado, descripciones textuales por corte, paleta apta para daltonismo.
- Móvil: el mapa ocupa el ancho, la línea de tiempo abajo, fichas como hoja inferior.
- Seudónimo: si se presenta al concurso, el repositorio, el dominio y los créditos no deben identificar al autor.
- IA: declarar el uso de Claude (generación de código con supervisión) en la descripción metodológica.

## Alternativa si no se resuelve la licencia
Usar únicamente material con licencia verificada (IGN actual + INDEC) y reemplazar los polígonos históricos por **una línea de tiempo con puntos de eventos verificados** y una explicación textual. Es una experiencia mucho más débil, pero 100 % defendible.

## Estimación realista de trabajo
| Tarea | Horas (con la licencia resuelta) |
|---|---|
| Descarga, validación y simplificación de datos (tres cortes + IGN) | 3–4 |
| Mapeo de códigos a nombres, cálculo de cambios entre cortes | 3–4 |
| App base: mapa, línea de tiempo, capas, comparador | 10–14 |
| Fichas, notas de incertidumbre, referencias | 4–6 |
| Datos indígenas (descarga de tablas INDEC, limpieza) | 3–4 |
| Redacción histórica verificada con fuentes académicas | 6–10 |
| Pruebas de accesibilidad y móvil, ajustes visuales | 4–6 |
| Para el concurso: video, descripción, formulario | 2–3 |
| **Total** | **35–50 horas** |

Con un día disponible, solo cabe una fracción de eso. Esa es la razón principal del NO-GO.

## Próxima tarea exacta recomendada
**Resolver la licencia de las geometrías históricas.** Con tu autorización expresa:
1. Escribir a los autores (Gonzalo M. Rodríguez, CEUR-CONICET, gonzalor@conicet.gov.ar, contacto que figura en los metadatos de Poblaciones) y pedir confirmación escrita de la licencia (CC BY 4.0 o equivalente) y la forma preferida de cita.
2. Reintentar el repositorio CONICET cuando esté disponible.
3. Mientras tanto, descargar las tablas del Censo 2022 sobre pueblos indígenas y verificarlas.
4. Elegir y leer tres o cuatro fuentes académicas sobre la organización de los territorios nacionales para respaldar las notas de incertidumbre.

No empezaré la implementación hasta que lo autorices.

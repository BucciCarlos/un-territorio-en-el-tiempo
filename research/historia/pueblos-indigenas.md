# Pueblos indígenas: fuentes y límites de la representación

14/10/2026. Base para decidir qué se puede mostrar. **Ningún dato de esta página debe pasar a la app sin leer la fuente completa.** No creé límites ni geometrías.

## 1. Lo que dice la bibliografía sobre cómo representar
Resultados que se repiten en trabajos académicos distintos:

1. **Territorios «localizados pero no delimitados».** Para Pampa y Norpatagonia en el siglo XIX, De Jong (2022, citando a Vezub y Mazzalay 2016) describe territorios abiertos, articulados por redes de parentesco, intercambio y alianza («la red es anterior a los nodos»). El control de Salinas Grandes era «probablemente de carácter difuso». Un polígono cerrado contradice la naturaleza del fenómeno.
2. **Los nombres étnicos son categorías históricas, no un panorama fijo.** Nacuzzi (1998) trata los etnónimos como clasificaciones impuestas por funcionarios coloniales y propone un «vocabulario en espera»; Giudicelli (2007) sostiene que «calchaquí» o «diaguita» reflejan la frontera colonial; en el Tucumán, nombres colectivos aparecen después de rebeliones (etnogénesis).
3. **Movilidad ≠ nomadismo** (Mandrini y Ortelli): la movilidad respondía a la circulación del ganado y a redes; no es ausencia de territorio.
4. **Los mapas históricos son parte del problema.** Castro (2011) muestra que los mapas del siglo XIX muestran u omiten información sobre los indígenas según las coyunturas políticas, y que la toponimia sirvió de apropiación. Navarro Floria (1999) muestra que Parish, du Graty y De Moussy construyeron un «país sin indios». **Una capa construida solo con mapas de época hereda ese sesgo.**
5. **Las confederaciones y liderazgos son objeto de debate.** De Jong y Ratto (2008) cuestionan la imagen de una confederación estable de Calfucurá.
6. **Las fuentes son mayormente estatales.** De Jong: «solo proporcionan indicios muy indirectos» sobre la política interétnica.
7. **El Gran Chaco** fue, entre los siglos XVII y XIX, un territorio fronterizo complejo con notable autonomía (guaycurúes y mataco-mataguayos), con presencia misionera hasta 1767; los caciques chaqueños negociaban con reducciones y Estado (Nacuzzi y otros).

## 2. Cuatro categorías que no se pueden mezclar
| Categoría | Qué es | Qué datos existen | ¿Se puede representar hoy? |
|---|---|---|---|
| **Presencia / ocupación** | Dónde estaban grupos y comunidades, con fecha | Documentos puntuales: reducciones, misiones, tolderías, campamentos, batallas, tratados. Están en la bibliografía de arriba, no en una base de datos abierta que haya encontrado | **Puntos con fecha y fuente**, solo tras extraer cada dato de un trabajo académico. No hoy |
| **Áreas culturales o lingüísticas** | Familias lingüísticas, regiones de base geoecológica | ANIDA/Chiozza-Figueira (1982) las describe, sin capa vectorial y bajo CC BY-NC-ND. Glottolog (CC BY 4.0, verificado hoy) da puntos de lengua | **Solo como puntos representativos** de Glottolog, con una advertencia («centroide de referencia, no territorio») y sin fecha precisa. Poco útil para un atlas histórico |
| **Control político o militar** | Quién controlaba qué | Narrativa en Zusman, Navarro Floria, De Jong; el IGN dibuja 2 áreas esquemáticas (capa 10) | **No se puede dibujar un área**. Se puede **escribir** y marcar hitos |
| **Jurisdicción colonial/estatal** | Gobernaciones, reducciones, fuertes, líneas de fortines, territorios nacionales | Textos legales (Ley 1532, Ley 28) y mapas | **Sí, como jurisdicción**, con la advertencia de que no es control |

**Pueblos indígenas actuales (continuidad):** Censo 2022 (INDEC; 58 pueblos) y listado de comunidades del INAI (datos.gob.ar). Verificados en la Fase 1 con limitaciones (licencia INDEC CC BY-SA 4.0; la del INAI sin confirmar).

## 3. Qué dice el IGN y qué no (capa 10)
- Dos polígonos esquemáticos, «Patagonia» y «Gran Chaco», sin fecha, sin pueblos, con 102 vértices en total; bajo CC BY-NC-ND; derivados de Chiozza (1977) y Chiaramonte *et al.* (2006).
- **No se puede usar como base de una capa publicada** (licencia) y **tampoco conviene** (esquema generalizado que contradice la bibliografía de arriba).
- El relato de ANIDA es útil como **resumen de lo que la historiografía escolar afirma** («los pueblos nómadas se resistieron al avance colonial y controlaron el territorio hasta las primeras décadas de la etapa independiente»), no como dato espacial.

## 4. Fuentes por región (para una investigación posterior)
No las leí en detalle; es un mapa de lectura.

| Región | Períodos con más documentación | Obras a leer |
|---|---|---|
| **Pampa y Norpatagonia** | Siglos XVIII–XIX | Mandrini y Ortelli («Los "araucanos" en las pampas»); Nacuzzi (1998); De Jong (2022); De Jong y Ratto (2008); Lobos (2015), correspondencia de Calfucurá 1854–1873; Navarro Floria (2002); Castro (2011) |
| **Patagonia austral y Tierra del Fuego** | Siglos XIX–XX | Pendiente (el IGN cita los grupos de canoeros y tehuelches sin fuentes específicas) |
| **Gran Chaco** | Siglos XVII–XIX | Lucaioli (*Abipones en las fronteras del Chaco*); Lucaioli y Nacuzzi (2010); Braunstein (1983, 2008); Nacuzzi y otros sobre caciques chaqueños y reducciones tucumano-salteñas |
| **Noroeste, Sierras Centrales y Cuyo** | Siglos XVI–XVII | Lorandi (1988); Giudicelli (2007); Quiroga (2017); Pérez Gollán (1999); Tarragó y Palermo (no verificado en esta sesión) |
| **Litoral, Mesopotamia** | Siglos XVI–XVIII | Eggers-Brass y Gallego (2008) (citado por ANIDA); trabajo sobre misiones jesuíticas pendiente |
| **Efectos de la conquista y la campaña** | 1879–1911 | Zusman (2000); Navarro Floria (2002); necesita bibliografía sobre las consecuencias para los pueblos |

## 5. Cómo comunicar la incertidumbre (propuesta; a validar en diseño)
1. **No usar bordes cerrados** ni el contorno argentino actual como marco histórico (solo como referencia, rotulada).
2. **Presencia como puntos con fecha y fuente**; cada punto abre una ficha que cita el trabajo y dice «localizado, no delimitado».
3. **Control como texto, no como área.** Si se dibuja algo, que sea un gradiente o una trama sin borde que diga «influencia difusa documentada por X» y que se pueda apagar.
4. **«Ausencia de datos» visible.** Distinguir «sin registro estatal» de «sin población». Un mapa vacío no dice que no había nadie.
5. **Nombres:** mostrar el nombre actual o autodenominación con el que la comunidad se identifica, y el etnónimo histórico por separado, con su origen («denominación de época»).
6. **Cada capa con tipo y fecha** en la leyenda: jurisdicción / presencia / influencia / control / reclamo, con símbolos distintos.
7. **Incluir una explicación metodológica** de por qué no hay límites.
8. **Gobernanza:** antes de publicar contenido sobre un pueblo, consultar a instituciones y organizaciones indígenas o a investigadores con trabajo en el área. Es una decisión de proceso, no de datos, y está fuera del alcance de esta fase.

## 6. Lo que se puede decir hoy sin mapas
Hechos con respaldo normativo o académico leído:
- Los territorios nacionales de 1884 se organizaron «para los efectos de la administración» (Ley 1532, texto leído).
- La Ley 28 de 1862 declaró nacionales los territorios fuera de las provincias; las provincias lo disputaron (texto y comentario).
- Los mapas de 1852–1869 (Parish, du Graty, De Moussy) excluyen o minimizan a los pueblos del sur (Navarro Floria 1999).
- Los grupos de Pampa y Patagonia eran redes con territorios abiertos (De Jong 2022).
Todo lo anterior es redacción posible para fichas; falta lectura completa.

## 7. Pendientes
1. Leer completos De Jong (2022), Nacuzzi (1998), Mandrini y Ortelli, Lucaioli, Lorandi.
2. Buscar fuentes de **autoría indígena** y de organizaciones.
3. Evaluar **Glottolog** para Argentina (licencia CC BY 4.0 verificada hoy; no descargué los datos).
4. Decidir si se muestran **puntos documentales** (requiere una base de datos propia, a construir con citas).
5. Evaluar la plancha de **Moussy** (1867/1873), PD, que muestra «tribus nativas» como documento histórico; mostrarla, si se decide, como imagen con comentario crítico, no como datos (ver `alternativas-cartograficas.md`).

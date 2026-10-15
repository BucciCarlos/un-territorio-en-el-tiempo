# Recomendación — Fase 2A

14/10/2026. Complementa, sin reemplazar, `research/viabilidad-concurso.md` de la Fase 1.

## Veredicto: **NO-GO PARA EL CONCURSO** (Escenario C)
Es un NO-GO distinto al de la Fase 1: **ahora hay datos, pero no permiso.**

### Qué cambió desde la Fase 1
| Fase 1 | Fase 2A |
|---|---|
| No existía cartografía histórica abierta anterior a 1869 | **Existe.** 7 cortes poligonales (1782–1955), una capa de dominio indígena y 8 capitales, descargables por REST en GeoJSON |
| Sin posibilidad de mostrar transformaciones territoriales previas a 1869 | **Sí es posible** una secuencia de 6 cortes con transformaciones reales (disgregación del virreinato, partición 1852–61, provincialización) |
| Problema principal: datos | **Problema principal: licencia** |

### Por qué sigue siendo NO-GO para el concurso
1. **Licencia (bloquea).** El único texto de licencia que cubre estas capas es **CC BY-NC-ND 4.0** (pie de ANIDA y fascículo). «Sin obra derivada» impide simplificar, recortar y recomponer las geometrías en una app. El servicio no declara licencia propia, y los términos generales del IGN no dicen cubrir los geoservicios. Las fuentes de los mapas son libros comerciales (Chiozza 1977 y 1982; Chiaramonte *et al.* 2006), con derechos de terceros sin aclarar. Esto choca con tres exigencias de las bases: **datos abiertos** (punto 6 y 10), **cesión del derecho de transformación** (punto 13) y la declaración de **no vulnerar derechos de terceros** (Anexo C).
2. **Tiempo (bloquea).** Aun con permiso, la estimación realista es de **40–52 horas** de trabajo (abajo). Con un día de plazo, hora de cierre desconocida y sin autorización de contactar al IGN, no es viable.
3. **Rigor (condiciona).** Hay una contradicción interna en el corte 1943–54, los cortes son de período y no instantáneas, y la capa indígena es un esquema sin fecha. Todo se puede resolver con documentación, pero no en horas.

No hay un recorte (Escenario B) que evite el problema 1: cualquier versión que use estas geometrías sufre la misma restricción de licencia. Un recorte con material de licencia verificada (IGN Capas SIG + INDEC) fue evaluado en la Fase 1 y su conclusión no cambia.

### Qué sí puede hacerse para el concurso
Concentrar el esfuerzo del 15/10 en el proyecto de transición energética. Este atlas pasa a ser un proyecto independiente de largo plazo.

## Resumen de hallazgos
| Pregunta | Respuesta |
|---|---|
| Capas oficiales | **22** en el MapServer; **14 útiles** (1, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 18). Los IDs sugeridos (18, 15, 13, 11, 10, 5, 3, 1) eran correctos |
| Descargadas y verificadas | Las 14 útiles, a resolución completa (se eliminaron después por tamaño; reproducibles). GeoJSON válido, sin geometrías vacías |
| Licencias confirmadas | IGN Capas SIG (Fase 1, `tyc1`) e INDEC (CC BY-SA 4.0). **ANIDA: confirmada CC BY-NC-ND 4.0** (restrictiva). **CEUR-CONICET: no confirmada** (repositorio caído, HTTP 503) |
| Cortes históricamente utilizables | 6 (más la capa 10 como esquema). El de 1943–54 con corrección |
| Pueblos indígenas | Solo la capa 10: 2 áreas generalizadas sin fecha ni pueblos. **No se puede hacer un mapa precolombino ni identificar pueblos** |
| Calidad geométrica | Costa moderna muy detallada, interior esquemático, falsa precisión. Cortes con distinta extensión. Topología no probada |
| Atributos | Nombre legible: sí. Fecha, fuente, ID estable, certeza, descripción: **no** |
| Interactividad posible | Mapa principal, navegación por cortes, selección de jurisdicción con ficha **escrita a mano**, superposición de capa 10, comparaciones cualitativas |

## Escenarios futuros
### Camino recomendado (proyecto educativo independiente)
1. **Obtener permiso escrito del IGN** (anida@ign.gob.ar) para adaptar y redistribuir las capas con atribución, y preguntar por restricciones de terceros. (Requiere tu autorización: no contacté a nadie.)
2. **Confirmar la licencia de CEUR-CONICET** cuando el repositorio vuelva a estar disponible (o pedirla a los autores).
3. Si el IGN autoriza, construir con la secuencia de 6 cortes y la capa 10 como esquema. Si **no** autoriza, rediseñar con material de licencia abierta (IGN Capas SIG, INDEC, CEUR si se confirma) y mapas digitalizados por el proyecto a partir de fuentes con licencia verificada. Eso reduce el atlas a 1869 en adelante y a una línea de tiempo con eventos antes.
4. Mientras tanto no escribir relato histórico. Seleccionar y leer 6–8 fuentes académicas (empezar por Navarro Floria 2002, Zusman 2000, Chiaramonte 1997 y De Jong y Ratto 2008).

### Contrato de datos
Ver `validacion-geometrias.md` (sección «Contrato común propuesto»). Mantiene las categorías originales y añade, claramente rotulados como decisión del equipo, `categoria_historica` y `relacion_con_control`.

## Estimación de tiempo (si se autoriza y las licencias se resuelven)
| Tarea | Horas |
|---|---|
| Pipeline de datos: descarga, simplificación con control de islas y costas, normalización de nombres, tabla de equivalencias entre cortes | 6–8 |
| Corrección documentada del corte 1943–54 y de los rótulos de período | 3–4 |
| App base (mapa, línea de tiempo, capas, ficha, comparador simple) | 14–18 |
| Investigación y redacción histórica verificada (6 cortes × fichas breves + capa indígena) | 12–16 |
| Accesibilidad, móvil, pruebas | 5–6 |
| **Total** | **40–52 horas** (5–7 jornadas) |

## Próxima tarea concreta (necesita tu OK explícito)
**Redactar, para que lo envíes vos, el pedido de autorización al IGN** (con detalle de capas, transformaciones, uso educativo gratuito y las dos preguntas sobre `tyc1` y fuentes de terceros), y en paralelo **reintentar el repositorio de CONICET** para ver la licencia exacta. No empezar el frontend hasta tener esa respuesta.

## Pendientes y problemas abiertos
1. Licencia del servicio `argymundo_formterrit` (sin declarar) y alcance de `tyc1`.
2. Derechos de terceros sobre los mapas de Chiozza y Chiaramonte *et al.*
3. Licencia de CEUR-CONICET (la ficha, caída).
4. Hora de cierre del concurso (Fase 1).
5. Contradicción del corte 1943–54 y carácter de período de todos los cortes.
6. Verificación de todas las fechas históricas contra fuentes primarias (en este informe son las del relato del IGN, no auditadas).
7. Legislación de representación cartográfica (Ley 22.963 y modificatoria 24.943: el mapa oficial; la leyenda de aprobación para mapas aprobados) y el criterio sobre Malvinas y Antártida.
8. Topología de las capas, no probada.
9. Fuentes académicas: solo leí los resúmenes de Navarro Floria (2002) y De Jong y Ratto (2008); el resto está citado, no leído.

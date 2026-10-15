# Fase 6K — Auditoría editorial final

**Corte: 15 de octubre de 2026. Estado: revisión documental, sin aprobación ni publicación.**

## Resultado ejecutivo

| Dictamen excluyente por escena | Cantidad | Identificadores |
|---|---:|---|
| Sustento suficiente para solicitar revisión humana del núcleo textual | 11 | s06, s07, s08, s11, s12; malvinas-02, 03, 04, 08, 09, 10 |
| Necesita corrección concreta | 13 | s02, s03, s04, s09, s10, s14, s16, s17, s19, s20; malvinas-01, 06, 07 |
| Necesita fuente o perspectiva adicional para conservar todo su desarrollo | 5 | s01, s05, s15, s18; malvinas-05 |
| Debe seguir excluida por bloqueo específico | 1 | s13 |
| **Total: 20 maestras + 10 subescenas** | **30** | **0 aprobadas** |

«Preparada» se refiere al **núcleo textual delimitado en el CSV**, con sus reservas y sin material gráfico añadido. No certifica toda la expansión, cada afirmación de cada referencia ni la precisión de todos sus destinos. Las trece correcciones son propuestas no aplicadas; no se reclasifican automáticamente como preparadas. Las cinco escenas con fuentes pendientes tampoco se habilitan por disponer de una variante breve. Las cuatro categorías no sustituyen los gates humanos de 6B/6G.

**Bloqueos que debe resolver el autor primero:** exclusión de s13; tratamiento de la Lexington de 1831 y de la Resolución 3160; retirada del día erróneo de Sancti Spíritu; reparación revisada de la bibliografía 6C; intervalos que omiten actos seleccionados; fechas y alcance de normas; separación entre reclamo y administración en Malvinas; permisos por componente. La tabla priorizada ofrece decisiones de conservación, reducción o exclusión, sin resolverlas por el autor.

## Evidencia y alcance

Se cotejaron la selección y el storyboard de 6G, la cobertura geográfica de 6I, el contrato y las reservas de 6B, los eventos y catálogos de fuentes 6C–6F, y las fichas canónicas 5H. La selección tiene **125 referencias narrativas a 97 registros de paquete** y **113 fichas de fuentes distintas por paquete**. No son 125 hechos independientes ni 113 documentos leídos íntegramente. Los padres de Malvinas repiten deliberadamente episodios de sus subescenas; Ley 1532 reaparece además en dos paquetes.

[trazabilidad-eventos.json](trazabilidad-eventos.json) conserva cada registro seleccionado y un puntero JSON al original. [trazabilidad-fuentes.json](trazabilidad-fuentes.json) conserva las fichas y sus grados de lectura declarados; complementa las filas 6D con la ficha 5H cuando existe. Un campo de lectura vacío en el CSV 6D no demuestra que el documento no haya sido leído. Tampoco un enlace o una ficha bibliográfica prueba lectura integral.

Se hicieron cotejos puntuales de fuentes normativas oficiales para resolver o delimitar discrepancias, registrados en [registro-cotejos-6K.json](registro-cotejos-6K.json). Los demás grados de lectura se atribuyen a las fases originales; no se anuncia una nueva consulta de todos los originales. No se realizó investigación histórica general ni se amplió el catálogo de escenas.

## Hallazgos decisivos

1. Sancti Spíritu: 6C dice 9 de mayo de 1527; la fuente provincial recogida en 6I indica 9 de junio. El rótulo de 6G ya conserva solo el año. No se ha cotejado un acta que permita declarar resuelta toda la discusión del día.
2. Intervalos: s04 termina en 1594 sin evento seleccionado de ese año; s09 excluye 1816 y 1985 —y 2010 si se conserva ese detalle del storyboard—; s10 omite su antecedente de 1815; s17 incluye un antecedente de 1955; s20 y su epílogo deben explicitar el corte 2024/2026. El marco 1960 de s20 se sostiene en el recorrido anidado.
3. Las diez filas CSV 6C mal delimitadas tienen una reconstrucción de campos verificable dentro de 6K. El error S06 ya afectó la URL de 6I. **Reparar columnas no verifica la afirmación histórica ni su licencia.**
4. Ley 1532: sanción el 1 de octubre y promulgación el 16; los originales 5H/6D confunden la etiqueta. Ley 14408: la ficha oficial dice 16 de junio de 1955 y el cierre del texto dice 15; usar año mientras no se resuelva. DL 2191: vigencia expresa el 1 de marzo de 1957, distinta de dictado y publicación. No extrapolar esa regla a otras normas.
5. Malvinas: separar acontecimientos, interpretaciones, reclamaciones y administración. La Resolución 2065 no adjudica soberanía; una ley argentina tampoco resuelve la controversia. En 1833, precisar Pinedo/Onslow/Vernet y evitar generalizaciones sobre civiles. El 4 de mayo es el ataque al Sheffield, no su hundimiento. Las identificaciones de 2021 no son el total vigente de identificados.
6. s13: no elevar a publicación el texto condicionado sobre campañas y desposesión mientras permanezcan las revisiones históricas y de perspectivas indígenas identificadas en las fases previas. Ninguna validación técnica levanta ese bloqueo.

## Geografía: qué permiten realmente los datos

| Clase principal 6I | Escenas | Alcance |
|---|---:|---|
| Emplazamiento comprobado | 2 | s03 y s08: identidad patrimonial de Santa Fe la Vieja y Casa de Tucumán; centro del sitio/edificio, no del acto |
| Referencia contextual | 17 | Ciudad o topónimo actual; no emplazamiento histórico exacto |
| Región aproximada | 8 | Encuadre general; sin límite histórico reconstruido |
| Sin destino respaldado | 3 | s09, malvinas-05 y malvinas-09: pausas documentales deliberadas |

La clase principal **no significa cobertura geográfica de cada episodio**. En los 97 registros, 6I deja 41 sin ancla: 32 pausas documentales y 9 pendientes de respaldo. Los nueve pendientes son Buenos Aires 1536, El Barco, Ibatín, proyectos federales, Cuadrilátero, Belgrano, Sheffield, Fitzroy y alturas de junio. No convertir la existencia de una ciudad homónima en evidencia del acto.

Los 36 puntos de 6I conservan `marcadorDeAcontecimientoPermitido=false`, `publicable=false`, precisión y procedencia. Los dos sitios patrimoniales derivan sus puntos de OSM, no de una mensura histórica. Ningún vuelo precisa dibujar una ruta; la animación entre centros no representa un itinerario militar. No se generaron nuevas coordenadas ni geometrías en 6K.

## Derechos y revisión humana

No existe en la selección una fotografía, mapa fuente, facsímil, partitura, grabación o recreación aprobados. Referenciar un documento y parafrasear hechos no equivale a autorizar la reproducción de su soporte. Las coordenadas Georef/GeoNames llevan CC BY 4.0; los dos puntos derivados de OSM conservan ODbL 1.0 y su atribución, sin declarar equivalentes las licencias. Ver [riesgos-publicacion.md](riesgos-publicacion.md).

Para una posible edición del 15 de octubre, el autor puede comenzar por los once núcleos preparados, resolver las trece correcciones y decidir expresamente si reduce o difiere las cinco escenas con fuentes pendientes. **La fecha objetivo no constituye aprobación.** Se requiere registrar responsable, fecha, versión exacta, alcance textual/cartográfico, derechos y decisión de publicación conforme a 6B. No se contactó a terceros ni se cumplimentaron esos campos.

## Entrega y reproducción

- [auditoria-escenas.csv](auditoria-escenas.csv): treinta dictámenes, con propuesta textual no aprobada, precisión, duplicaciones y punteros a evidencia.
- [decisiones-prioritarias.md](decisiones-prioritarias.md): cola ejecutiva y decisiones por escena.
- [correcciones-documentadas.md](correcciones-documentadas.md): cambios verificables y bibliografía reconstruida.
- [riesgos-publicacion.md](riesgos-publicacion.md): bloqueos, derechos y mejoras opcionales.
- [insumos.sha256.json](insumos.sha256.json): 52 insumos auditados; las 18 huellas heredadas de 6I coinciden al preparar esta entrega.
- [validacion.json](validacion.json): resultado mecánico reproducible, sin dictamen de verdad histórica.

Desde la raíz del repositorio:

```sh
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/validar_6k.py
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/probar_rechazos.py
```

Los constructores `construir_auditoria.py` y `redactar_informes.py` regeneran solo artefactos de 6K desde el dictamen explícito. El constructor vuelve a fijar huellas: **primero ejecutar el validador**, que detecta deriva, y no regenerar para ocultar un cambio de insumos. Los validadores no requieren red ni paquetes adicionales. La validación comprueba cobertura, integridad, referencias y estados; **no prueba que un acontecimiento sea históricamente correcto**.

No se modificaron investigaciones anteriores, frontend ni data; no se auditó la implementación paralela 6J. No se hicieron commits, merges, despliegues, aprobaciones ni solicitudes a titulares. Las consultas web fueron de lectura pública.

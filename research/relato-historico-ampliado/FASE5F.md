# Fase 5F — Historia argentina ampliada

14/10/2026. Investigación y propuesta editorial. **Sin integración, publicación ni aprobación humana.** Escritura limitada a `research/relato-historico-ampliado/`. No se modificaron contratos del frontend ni se generaron polígonos.

## Entrega

| Archivo | Contenido |
|---|---|
| `autoridades.review.json` | 60 autoridades seleccionadas, cargos, instituciones, ámbitos, fechas con fuentes, límites de control y cuatro ejemplos de coexistencia |
| `independencia.review.json` | 12 lecturas ampliadas: contexto, Mayo, gobiernos, Norte, Asamblea, Congreso, declaración, mujeres, afrodescendientes, pueblos indígenas, Andes y reorganización |
| `batallas-conflictos.review.json` | 20 fichas seleccionadas, pertinencia y consecuencias; lugares nombrados y un candidato angular naval retenido |
| `malvinas.review.json` | 15 fichas desde antecedentes coloniales hasta situación contemporánea; posiciones, administración y documentos separados |
| `timeline-ampliada.review.json` | 40 hitos en seis capítulos; catálogo canónico de 70 fuentes, afirmaciones trazables, clasificación A–E, contexto constitucional contemporáneo e incidencias |
| `fuentes.md` | Catálogo legible con enlaces, localizadores, lectura real, reservas y derechos |
| `propuesta-narrativa.md` | Página única, densidad de navegación, propuesta de 26 paradas iniciales para maqueta y diez cortes censales complementarios |
| `pendientes.md` | Investigación priorizada por tema, ubicación, revisión y dependencia de fases anteriores |
| `scripts/` | Generación determinista y comprobación de integridad; solo biblioteca estándar de Python |

Seis hitos tienen **núcleo corroborado**: Tucumán (h08), declaración y agregado de julio de 1816 (h17), Ley 1029 (h33), régimen de Ley 1532 (h35), Resolución 2065 (h37) y provincialización fueguina de 1990 en su alcance normativo acotado (h40). Los otros **34 están condicionados**. Esto no cuenta como corroborados todos sus actores, consecuencias, detalles o posibilidades de representación. Los estados de las afirmaciones y sus reservas mandan sobre cualquier resumen de cantidades.

Los sesenta registros de autoridades son **selectivos** y condicionados: algunos identifican solo una presencia, firma o tramo del proceso. No son sesenta mandatos completos verificados. Se localizó el testimonio de Balcarce como gobernador el 24/1/1833 y el decreto de San Martín como Protector del 3/8/1821; siguen pendientes los mandatos completos y el cotejo de originales. Tampoco se completan de memoria suplencias, gobernadores o composición de juntas militares.

## Aportes principales

La independencia es el núcleo narrativo: las instituciones, la participación social y la escala sudamericana acompañan a las campañas. La lectura visual de la edición documental de la BCN permitió cotejar declaración del 9 y agregado del 19 de julio, firmas y debates monárquicos. Se distingue a Laprida como presidente del Congreso en julio de 1816 de los directores supremos y del ejercicio delegado del Ejecutivo.

El Norte no se representa como un avance continuo: la secuencia incluye retiradas y derrotas. Suipacha, Huaqui, Vilcapugio, Ayohuma y Sipe Sipe están en la actual Bolivia; Chacabuco, Cancha Rayada y Maipú, en Chile; Ayacucho, en Perú. Su inclusión no equivale a anexión argentina. La fecha de Ayacucho de 9/12/1824 cuenta con respaldo institucional peruano localizado, frente a una pista errónea mencionada en 5E.

Mujeres y poblaciones afrodescendientes aparecen en procesos sociales, servicios militares y expectativas de libertad. La investigación de Mata permite explicar movilización y relaciones de poder en Salta y Jujuy. La de Morales aporta iniciativas de esclavizados en Mendoza. Guacurarí y los acuerdos pehuenches se presentan como experiencias políticas distintas; falta lectura primaria y autoría indígena en buena parte del material.

Para organización posterior se relacionan pactos, autonomías, presidencia de 1826, Confederación y Buenos Aires, guerras civiles, tratados, régimen de territorios y provincializaciones. La lectura nueva de la Ley 14.294 agrega Misiones en 1953 sin confundir declaración con publicación en 1954. Se conserva la advertencia de 5C sobre Tierra del Fuego y el párrafo de límites observado en 1990.

Malvinas cuenta con un hilo propio. La Resolución 2065 no se presenta como adjudicación de soberanía; la 502 exige cese y retirada y tampoco decide títulos. La guerra se desarrolla desde el desembarco del 2 de abril hasta la rendición del 14 de junio, con episodios navales y terrestres seleccionados. Esa fecha se limita a los combates principales en las islas; no sustituye los procesos diplomáticos posteriores.

## Fuentes y rigor

Se leyeron pasajes de guías del AGN, el catálogo del Museo Histórico Nacional, documentos en la Biblioteca del Congreso, legislación, textos firmados por especialistas y transcripciones documentales universitarias. Las fuentes oficiales británicas y argentinas tienen posición identificada. La bibliografía de 5C se hereda cuando corresponde, sin atribuirse consulta independiente.

Hay 70 referencias con grados diferentes: documento completo, lectura parcial, resumen, ficha, extracto de búsqueda e informe previo. **No son 70 obras leídas completas.** El campo de lectura, junto al localizador de cada afirmación, permite determinar su uso real. Las fuentes institucionales no se promueven a bibliografía académica por estar en un dominio oficial.

Se registran once incidencias: errores sobre abolición de esclavitud, cargo de Rosas y final del mandato de Urquiza; errata de Rivadavia; fecha de Sipe Sipe; problemas del listado auxiliar de autoridades del AGN; población y secuencia de 1833; acceso ONU; evidencia heredada; errata de Chubut; precisión naval y fecha de Ley 14.408. No se corrigen fuentes externas en silencio.

El contenido jurídico se estudia como documentación histórica, con sus versiones y fechas. No se adjudica soberanía ni se dan por resueltas controversias mediante leyes domésticas. El contexto de 1994 separa reconocimiento de derechos indígenas, autonomía porteña y formulación constitucional del reclamo de Malvinas.

## Historia y mapa

Cada hito y ficha militar tiene clasificación A–E. Se admiten varias clases cuando hay procesos compuestos; su explicación es obligatoria. Todos los acontecimientos permanecen con `location.status = unlocated` y `cartographicRelation.status = none`. No se crea un polígono desde una fecha, una batalla o una ley.

La posición naval del Belgrano se conserva fuera de `location`: dato angular con fuente, resolución de un minuto, datum y error desconocidos. No es punto WGS84, ubicación verificada del pecio ni trayectoria militar. No hay marcadores publicables acreditados por 5F. Las fichas insulares usan clasificación geográfica indeterminada donde un booleano podría adjudicar implícitamente la soberanía.

No se usaron geometrías de ANIDA ni se trazaron fronteras. La muestra de 1884 y las demás capas candidatas siguen perteneciendo al trabajo de 5E; esta fase no las vuelve a validar. Las diez exploraciones censales se conservan como complemento conceptual; no se editó su contenido.

## Contrato y reproducción

Los cinco JSON usan un sobre `5F-review-1`, con `provisional`, `reviewStatus`, `validation` y `humanReview`. El catálogo de fuentes está en `timeline-ampliada.review.json#/sources`; los otros paquetes lo referencian. `claims` conserva cada afirmación editorial con estado, fuente, localizador y grado de lectura.

Los acontecimientos mantienen campos de 3A/5D, pero incorporan extensiones de investigación. **No son directamente importables por el frontend:** el contrato actual de 5D solo admite sólidos, sus períodos son diferentes y todavía no tiene un registro de autoridades. No se alteró ese contrato ni se manipuló un estado para hacerlo pasar por aprobado.

Desde la raíz del proyecto:

```sh
python3 -B research/relato-historico-ampliado/scripts/build_review.py
python3 -B research/relato-historico-ampliado/scripts/verify_review.py
```

El generador no hace búsquedas nuevas. Reutiliza tres fichas bibliográficas locales de 4C y construye el resto desde definiciones incluidas en el script. Los grados de lectura describen la consulta de esta investigación, no una lectura automática al regenerar. Las copias de trabajo descargadas en `/tmp/fase5f/` no son necesarias para generar los JSON y no se redistribuyen; sus huellas están en `fuentes.md`.

La verificación comprueba sintaxis, ids, referencias cruzadas, fuentes y localizadores, consistencia de lectura, fechas parciales e intervalos, estados, reserva de condicionados, clasificación A–E, pertenencia a capítulos, autoridades coexistentes y ausencia de geometrías o aprobación humana. No comprueba la verdad histórica ni reemplaza la revisión especializada. No se ejecutaron builds ni pruebas de frontend porque no hubo cambios allí.

Resultados de la ejecución final: comprobación de integridad **OK**, con 40 hitos, 60 autoridades, 20 fichas militares, 15 de Malvinas, 70 fuentes, cero ubicaciones documentadas y cero aprobaciones humanas. Una segunda generación produjo los mismos bytes en los cinco JSON y en `fuentes.md`.

## Uso inicial y trabajo restante

Puede utilizarse para **evaluación editorial y maquetación en revisión**: seis capítulos, cuarenta candidatos, doce lecturas de independencia, autoridades múltiples y quince fichas de Malvinas. La propuesta reduce a veintiséis paradas una primera maqueta; no obliga a publicarlas. Los seis núcleos corroborados son la base documental más firme, con sus reservas expresas.

Antes de publicar hacen falta contraste de los condicionados, documentación de autoridades y suplencias, más investigación primaria/académica de campañas y experiencias sociales, revisión indígena, ampliación diplomática de Malvinas, geolocalización y derechos por componente. La configuración territorial solo se representará con evidencia y cartografía independientes. Nada fue integrado ni aprobado por una persona revisora.

No hubo commits, push ni despliegues. La carpeta de trabajo no contiene metadatos Git disponibles: el control de alcance se hizo por rutas de escritura y comparación de archivos, sin fingir un estado Git verificado.

La comparación por SHA-256 de los 20.696 archivos inventariados antes de escribir no detectó modificaciones ni eliminaciones fuera del alcance. Aparecieron archivos nuevos de otras investigaciones (`contenido-editorial-v2/` y `cartografia-historica-3/`) durante esta sesión; no fueron escritos ni alterados por 5F. Esto no se presenta como inmovilidad de todo el espacio compartido.

# FASE 6E — Malvinas: historia, territorio y soberanía

**15 de octubre de 2026. Paquete documental y narrativo candidato para el concurso. Sin integración ni autorización de publicación.** Escritura confinada a `research/ampliacion-concurso/6E-malvinas/`. No se modificaron `frontend/`, `data/` ni trabajos de otras fases; no hubo commits, despliegues ni contactos con personas o instituciones. Las consultas web y descargas se limitaron a investigación documental.

## Resultado y uso posible

Se entrega un capítulo organizado en diez escenas, con **51 eventos candidatos**, **nueve puntos toponímicos**, **41 fichas de fuentes** y **tres archivos descargados con licencia documentada y SHA-256**. Todos los eventos nuevos y todos los puntos conservan `publicable=false`. Puede emplearse para revisión especializada y planificación de una maqueta. No constituye un capítulo listo para publicación ni un paquete directamente importable al frontend.

| Archivo | Contenido |
|---|---|
| [cronologia.candidata.json](cronologia.candidata.json) | 22 eventos de historia, 14 de guerra y 15 de posguerra; fecha/precisión, lugar, resumen, contexto, consecuencias, fuentes/localizadores, certeza, derechos y revisiones pendientes |
| [lugares.geojson](lugares.geojson) | Nueve puntos WGS84, procedencia por registro GeoNames, licencia, atribución, precisión y vínculos históricos; ninguna línea ni superficie |
| [fuentes.csv](fuentes.csv) | 41 referencias con autor, URL, tipo, fecha documental cuando conocida, consulta, grado de lectura, localizador y cautelas |
| [situacion-juridica-y-cartografica.md](situacion-juridica-y-cartografica.md) | Soberanía, reclamaciones, normas internas, administración efectiva, ONU, topónimos y revisión cartográfica |
| [propuesta-narrativa.md](propuesta-narrativa.md) | Diez escenas con textos candidatos, encuadres, fuentes, accesibilidad y tratamiento humano |
| [derechos-y-riesgos.md](derechos-y-riesgos.md) | Usos por componente, 18 riesgos y condiciones concretas de revisión |
| [scripts/construir.py](scripts/construir.py), [scripts/validar.py](scripts/validar.py) | Compilación determinista sin red y validación reproducible, con pruebas negativas |
| [recursos/manifest.json](recursos/manifest.json) y [recursos/LEEME.md](recursos/LEEME.md) | Descargas originales, licencia, origen, atribución, tamaños y huellas |
| [antecedentes.sha256.json](antecedentes.sha256.json) | Nueve huellas de informes e insumos previos consultados |
| [validacion.json](validacion.json) | Resultado técnico y límites de lo comprobado |

## Inspección de las fases anteriores

La lectura se inició con los informes 5F, 5H, 5G y 6B. Se consultaron además la ficha específica de Malvinas de 5F y su catálogo de fuentes, el tratamiento de licencias 5H y el contrato cartográfico 5G. Sus archivos se mantuvieron como antecedentes, sin ejecutar sus generadores ni modificar sus contratos.

- **5F:** aportó quince fichas de Malvinas, referencias diplomáticas y cautelas sobre 1833, fuentes ONU inaccesibles y la coordenada naval del Belgrano. 6E vuelve a consultar referencias y amplía la evidencia primaria accesible; no hereda automáticamente su grado de lectura.
- **5H:** distingue corroboración documental, revisión humana y publicación; separa referencia, hechos, cita y reproducción. Se conserva esa separación para los nuevos materiales.
- **5G:** documentó errores de capas OHM y la necesidad de separar la provincia fueguina nominal en partes de estatus distinto. No se utilizan sus polígonos para inferir control histórico.
- **6B:** prepara un paquete de integración pendiente, con gates externos al contrato de presentación. 6E conserva su propio sobre de investigación y no activa capas o eventos de 6B.

No se encontró `graphify-out/graph.json`; no se generó un grafo que escribiera fuera del alcance. Las comprobaciones de Git informaron ausencia de repositorio Git disponible en esta copia: no se afirma estado de rama o HEAD. El control de escritura fue por rutas. Las huellas de nueve antecedentes coinciden al finalizar; esto no constituye un inventario global anterior/posterior de todo el espacio compartido.

## Lectura histórica propuesta

### Asentamientos, administración y reclamos

El recorrido comienza en los asentamientos del siglo XVIII y conserva sus localizaciones diferentes. El establecimiento francés de 1764, el británico de Egmont de 1766, el traspaso franco-español de 1767, la crisis de 1770 y la restitución de 1771 anteceden a las retiradas de 1774 y 1811. Esta secuencia se apoya principalmente en la síntesis de Cancillería y se contrasta con la formulación británica sobre 1765; no equivale a haber cotejado todos los instrumentos coloniales. El texto evita deducir de cada enclave el dominio material de todo el archipiélago. [Antecedentes argentinos](https://www.cancilleria.gob.ar/es/politica-exterior/cuestion-malvinas/antecedentes/antecedentes-historicos), [posición histórica británica](https://www.gov.uk/government/news/falkland-islanders-must-be-masters-of-their-own-fate).

El acto de Jewett de 1820 y el decreto de 1829 permiten tratar la presencia rioplatense como un conjunto de actuaciones documentables, no como un cambio automático de contorno en el mapa. En el decreto, la residencia prevista en la isla Soledad y la regulación de pesca son datos expresos. El episodio del Lexington de 1831 se conserva condicionado: falta contrastar documentación estadounidense para una descripción detallada de daños y actuaciones. [AGN, introducción al fondo](https://www.argentina.gob.ar/interior/archivo-general/malvinas-200/introduccion), [edición documental AGN, doc.24, p.105](https://www.argentina.gob.ar/sites/default/files/agn_-_documentos_historicos_malvinas.pdf).

### Enero de 1833: qué documenta cada pieza

La edición del AGN permite avanzar respecto del pendiente 5F. Se localizaron y leyeron pasajes de la comunicación gubernamental del 24 de enero (doc.35), la intimación de Onslow del **2 de enero** (doc.36) y la lista de tropa, familias y otros individuos llegados en la Sarandí, fechada el **16 de enero** (doc.37). La acción del **3 de enero** y la documentación posterior son acontecimientos distintos. La lista permite documentar desplazamiento de personas de varias categorías; no permite afirmar expulsión de toda la población ni ausencia de desplazamiento civil. No se publican nombres o conteos demográficos propios. [AGN, docs.35–37, pp.162–170](https://www.argentina.gob.ar/sites/default/files/agn_-_documentos_historicos_malvinas.pdf).

La posición británica describe la retirada de una guarnición y continuidad del asentamiento; la argentina subraya el despojo de su autoridad y la protesta. El dossier distingue el acto militar documentado de la valoración jurídica de cada parte. Para reconstruir quiénes salieron y permanecieron hacen falta registros adicionales. La protesta de enero y la posterior designación de gobernador británico se conservan en la cronología; la diplomacia de 1833–1965 aún necesita una selección más densa de fuentes primarias. No se rellenó ese intervalo con fechas de memoria.

### Naciones Unidas y relaciones previas a la guerra

El capítulo explica el marco de descolonización y la diferencia entre invitar a negociar y decidir el título soberano. 2065 reconoce la disputa, plantea negociación y menciona los intereses de la población. El acercamiento de 1966 y los acuerdos de comunicaciones de 1971 aportan una historia de relaciones prácticas con reservas sobre soberanía. [2065, transcripción en Refworld](https://www.refworld.org/legal/resolution/unga/1965/en/7173), [notas de 1971 transcritas por Cancillería](https://www.cancilleria.gob.ar/es/politica-exterior/cuestion-malvinas/antecedentes/periodo-1966-1982).

La matriz jurídica registra además 1514, 3160, 31/49, 502, 505 y 37/9, con grado de lectura individual. 31/49 aborda negociaciones y modificaciones unilaterales; 502 exige cese y retirada argentina; 37/9 vuelve a pedir negociaciones después de la guerra. No se presenta ninguna como una sentencia adjudicatoria. La transcripción de Refworld de 31/49 tiene un encabezado de comisión incongruente; la de 2065 y la copia IRI de 502 incluyen erratas: se parafrasean, no se copian como originales impecables. [31/49](https://www.refworld.org/legal/resolution/unga/1976/9730), [502, copia IRI](https://www.iri.edu.ar/publicaciones_iri/manual/Malvinas/RESOLUCION%20502.pdf), [37/9](https://www.refworld.org/legal/resolution/unga/1982/en/6493).

### Guerra: cronología seleccionada y personas

La guerra tiene un hilo propio: operación argentina del 2 de abril, actuación del Consejo de Seguridad, Georgias, fuerza de tareas británica, intervención aérea de mayo, episodios navales, San Carlos, Darwin–Goose Green, Fitzroy, combates finales y rendición. Los nombres operativos se atribuyen a sus fuentes. No se dibujan movimientos de unidades ni posiciones. Los puntos de San Carlos y Goose Green ubican topónimos, no reconstruyen un campo de batalla. [Operación Rosario, fuente argentina](https://www.argentina.gob.ar/node/82561), [cronología institucional británica NAM](https://www.nam.ac.uk/explore/british-army-and-falklands-war).

Las copias de los instrumentos de rendición aportan evidencia primaria de sus condiciones. En Georgias se distinguen efectos del 25 de abril y firma fechada el 26. En Malvinas se documentan desarme y condiciones para prisioneros. El OCR presenta defectos: no se adoptan sus horas o firmas mal reconocidas. El 14 de junio se explica como fin de los principales combates en Malvinas, sin convertirlo en cierre jurídico de toda la controversia. [Archivo de las islas, instrumentos de rendición, pp.1–2](https://nationalarchives.gov.fk/jdownloads/Defence%20and%20War/1982/R-WAR-W82-1-10.%20Instruments%20of%20Surrender%20for%20South%20Georgia%20and%20for%20the%20Falkland%20Islands%20-%2026%20April%201982%20and%2014%20June%201982.pdf).

El balance humano atribuido a NAM distingue 649 argentinos, 255 británicos y tres civiles isleños muertos. Es una ficha de consecuencias, pendiente de cotejo por nóminas y categorías; no cuenta fallecimientos posteriores, suicidios o todos los afectados. La cifra de 323 tripulantes muertos del Belgrano se atribuye a la Armada y no se suma nuevamente al balance argentino. El 4 de mayo del Sheffield identifica el ataque, sin confundirlo con su hundimiento posterior. [Armada, efemérides de mayo](https://www.argentina.gob.ar/armada/efemerides-navales/mayo).

Se incluye una interpretación condicionada sobre derrota y transición democrática, sin atribuir a la guerra una causalidad única. El trabajo de identificación humanitaria ofrece un cierre centrado en familiares y derecho a conocer: los seis identificados comunicados por CICR en 2021 corresponden a esa etapa, no al total contemporáneo. No se reproducen fotos de duelo ni se inventan testimonios. [CICR, informe de 8/11/2021](https://www.icrc.org/en/document/falkland-islands-malvinas-icrc-presents-final-report-six-argentine-soldiers-identified).

### Posguerra, territorio y presente

Las declaraciones de Madrid y los acuerdos posteriores se presentan bajo la fórmula de salvaguardia de posiciones. Los anuncios de 2024 sobre humanitarismo, pesca y conectividad son compromisos de una agenda; no prueban ejecución de cada medida. [Declaración conjunta de 24/9/2024](https://www.gov.uk/government/news/statement-meeting-between-the-foreign-ministers-of-the-united-kingdom-and-argentina).

La situación contemporánea se fecha con declaraciones argentinas y británicas de 2026. Se conserva la distinción entre reclamo, legislación provincial y administración efectiva. La unidad administrativa británica de Georgias y Sandwich es distinta de Malvinas; la Antártida tiene otro régimen jurídico. La Ley 26.552 no se retrotrae a la promulgación parcial de 1990. El recorrido termina con una controversia persistente y con fuentes abiertas al examen, sin un desenlace territorial simulado. Véase la [matriz jurídica y cartográfica](situacion-juridica-y-cartografica.md).

## Qué significa la certeza del paquete

**48 eventos** llevan `documentado_con_reservas`: existe respaldo leído para su núcleo acotado, que puede ser una transcripción o síntesis institucional parcial. No indica unanimidad historiográfica ni cotejo de todos los originales. **Tres** llevan `condicionado`: Lexington 1831, resolución 3160 y la interpretación política de 1983. La distinción entre hecho, norma, reivindicación, interpretación y posición oficial se conserva además en `tipoAfirmacion`. Una fuente de posición estatal acredita que esa parte sostuvo algo; no convierte su argumento jurídico en consenso.

De las 41 fuentes, 23 tienen lectura parcial, seis texto completo, cuatro extracto de buscador, cuatro texto principal completo, dos datos descargados, una ficha y una localizada sin lectura sustantiva. **No son 41 documentos leídos íntegros ni 41 fuentes primarias.** Las síntesis de NAM, Armada y Cancillería se identifican como tales. Las transcripciones de documentos primarios conservan mediación editorial y pendientes de cotejo.

La apertura directa de varios documentos ONU devolvió 403, desafío JavaScript o contenido no PDF. El acceso alternativo a `A/AC.109/2026/6` devolvió cero bytes; no se conserva un falso PDF ni se lo usa como sustento. Sí se leyeron textos de resoluciones en Refworld/IRI y la descripción de buenos oficios del Repertoire oficial. No se afirma haber cotejado las resoluciones originales de 3160 o 505 ni la última decisión de 2026.

## Geolocalización y recursos

Los nueve lugares son Puerto Soledad, ruinas de Egmont, Puerto Argentino/Stanley, San Carlos Water, Darwin, Goose Green, Grytviken, isla Georgia del Sur y grupo Sandwich del Sur. **17 eventos** enlazan un punto principal; Darwin añade un vínculo complementario al mismo episodio de Goose Green. Los demás eventos mantienen coordenadas nulas con razón explícita.

La selección por geonameid evita confundir Port Louis con un cerro homónimo, Egmont ruinas con el puerto o Goose Green Settlement con otra localidad de igual nombre. Los ZIP originales y su readme declaran CC BY 4.0 y WGS84; el validador contrasta las coordenadas exactas contra las filas descargadas. Esto acredita procedencia, no precisión geodésica. No hay punto del cementerio de Darwin, del pecio del Belgrano o de un frente de combate. [Documentación del proveedor](https://download.geonames.org/export/dump/readme.txt).

## Reproducción y comprobaciones

Desde la raíz del proyecto, solo Python 3 y biblioteca estándar; sin instalaciones ni red:

```sh
python3 -I research/ampliacion-concurso/6E-malvinas/scripts/construir.py
python3 -I research/ampliacion-concurso/6E-malvinas/scripts/validar.py --self-test --antecedentes --informe
```

El constructor escribe únicamente cronología, lugares, CSV y manifest de recursos dentro de 6E. Conserva las copias descargadas. El validador sin opciones es de solo lectura; `--informe` escribe `validacion.json` en 6E. `--antecedentes` compara las nueve huellas externas sin reescribir archivos. Si cambian legítimamente otras fases, ese resultado requiere revisar el antecedente, no restaurarlo automáticamente.

Resultado observado: **PASS, cero errores; 16/16 mutaciones rechazadas**, nueve antecedentes con huella coincidente y SHA-256 correcto en los tres recursos. Las negativas cubren publicación, revisión inventada, fecha imposible, intervalo inverso, fuente inexistente/no leída, localizador ausente, geometría de ruta, coordenada alterada, precisión inventada, falta de atribución, id duplicado, hash falso, lugar inexistente y estatus soberano resuelto artificialmente.

La segunda compilación del paquete se compara por SHA-256 para comprobar determinismo. No se ejecutan builds, pruebas ni generadores de frontend o de otras fases. Ningún validador detecta por sí mismo una afirmación históricamente falsa pero bien formada, decide soberanía o concede derechos de publicación.

## Pendientes prioritarios y condiciones de integración

1. Cotejar originales de 2065, 3160, 31/49, 502, 505 y 37/9, más el documento y la decisión efectiva de 2026; preservar las discrepancias de las transcripciones hasta resolverlas.
2. Ampliar evidencia colonial: documentos franceses, españoles y británicos sobre 1764–1774 y retirada de 1811. No promover la síntesis oficial argentina a una prueba independiente de todos los títulos.
3. Completar historia del siglo XIX después de enero de 1833 y negociación del siglo XX antes de 1965. Faltan serie diplomática completa y contraste académico. El episodio de Rivero no se incorpora sin investigación específica de hechos e interpretaciones.
4. Contrastar Lexington con archivos estadounidenses y población de 1833 con registros de salidas y permanencias. La lista del AGN mejora el respaldo, pero no cierra la controversia demográfica.
5. Leer expedientes de guerra, informe Rattenbach y testimonios con sus contextos; la guía de archivos no equivale a esas lecturas. Ampliar voces de conscriptos, veteranos, mujeres, personal sanitario y civiles con derechos documentados. No imputar responsabilidades individuales desde una efeméride.
6. Completar episodios de Georgias, Sandwich y repatriación posteriores al 14 de junio si se quiere una cronología militar exhaustiva. La selección actual no lo es. No añadir rutas o posiciones para llenar huecos visuales.
7. Verificar coordenadas/topónimos contra referencia oficial y producto final; revisar los requisitos cartográficos publicados por IGN y la cesión del concurso. No hay mapa aprobado ni trámite iniciado.
8. Revisar por persona responsable los textos, eventos, derechos y presentación. Registrar quién, fecha, decisión, versión y evidencia; hasta entonces mantener `publicable=false`. Un adaptador futuro debe preservar esos campos y las reservas antes de proponer integración.

El valor de 6E es una base documental ampliada, trazable y cartográficamente prudente, con guion de capítulo y límites concretos para su revisión. La publicación queda pendiente de esas decisiones humanas.

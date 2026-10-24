# 7P-C — Plan operativo de cierre editorial y publicación

Fecha: 24-10-2026. Proyecto: **Un territorio en el tiempo: cómo se formó la Argentina**.

**Resultado:** concentrar la revisión inicial en **33 unidades**, no en las 295. Son una propuesta de alcance, no contenido aprobado: **32 P0 técnicamente sin problemas detectados y el componente censal obligatorio, clasificado PX por sus problemas actuales**. Las otras **262 unidades podrían quedar fuera de esa entrega**. Hoy no existe una versión pública autorizada ni una aprobación que pueda eliminar los defectos del componente obligatorio.

## 1. Estado comprobado y límites del trabajo

- Rama inicial: `integracion-7-i2`; HEAD: `59cb943936e60540edf5bf162942b825d191739d`. Árbol limpio al comenzar.
- Inventario recalculado en lectura con `loadReview` y `buildInventory`, de `frontend/scripts/lib/publication.mjs`: **295 IDs únicos**, **0 aprobaciones**, **6 exclusiones vigentes**, **30 unidades con problemas técnicos**. No se confunden con las 32 problemáticas de 7P-B.
- Ledger: `frontend/content/aprobaciones.json`, `estado=sin_aprobaciones`, `aprobaciones=[]`, `declaracionPublica=""`. SHA-256: `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.
- `node frontend/scripts/publish.mjs check`: **salida 1, bloqueado**, con cuatro causas: registro vacío; falta `component:censos`; falta al menos una escena aprobada; falta declaración pública. La comprobación no enumera como rechazos las unidades problemáticas que nadie intentó aprobar: eso no las vuelve aprobables.
- Comprobador bibliográfico actual: **201 identidades, 195 códigos, 256 manifestaciones, 23 entradas con advertencias, 10 manifestaciones ausentes/desalineadas, cero errores de integridad**. Hay 157 manifestaciones sin autor separado y 247 sin fecha separada; algunas referencias literales contienen esos datos. No completarlos por inferencia.

| Tipo 6P | Total | Exclusiones | Con problemas técnicos |
| --- | ---: | ---: | ---: |
| Escenas | 54 | 1 | 0 |
| Acontecimientos | 144 | 5 | 21 |
| Episodios hijos | 7 | 0 | 0 |
| Símbolos | 3 | 0 | 0 |
| Campeones | 3 | 0 | 0 |
| Párrafos | 26 | 0 | 3 |
| Puntos de cámara | 36 | 0 | 0 |
| Recursos documentales | 2 | 0 | 0 |
| Lugares | 17 | 0 | 4 |
| Componentes | 3 | 0 | 2 |
| **Total** | **295** | **6** | **30** |

**Hallazgo operativo:** los IDs del informe guardado `frontend/docs/revision/unidades.json` son los actuales, pero **sus 295 hashes difieren** del inventario vivo. En 291 casos el hash guardado coincide con el cálculo antiguo sobre `content` solamente; el contrato actual calcula sobre `{content, bibliography}`. Las cuatro diferencias restantes tampoco se deben reutilizar. No se regeneró ese informe. Sus textos son apoyo de consulta; para firmar usar la matriz actual y volver a consultar `review:report --stdout-units`.

Se usaron como antecedentes [7P-A](../fase-7p-auditoria/INFORME-7P-A.md), [7P-B](../fase-7p-bloqueos/INFORME-7P-B.md), [7-I2](../fase-7-i2/INFORME-7-I2.md), [7F-A](../fase-7f-a/INFORME-7F-A.md), [7F-B](../../frontend/FRONTEND-FASE7F-B.md), [7F-C](../fase-7fb-cierre/INFORME-7F-C.md), [C2](../fase-7fb-cierre/INFORME-7F-C2.md) y [C3](../fase-7fb-cierre/INFORME-7F-C3.md). Los resultados de pruebas visuales, E2E y rendimiento de esos informes son antecedentes, no nuevas verificaciones de esta fase. No se necesitó consultar ni regenerar Graphify.

## 2. Cómo usar la matriz y qué significa cada prioridad

[MATRIZ-REVISION.csv](MATRIZ-REVISION.csv) tiene **una fila por unidad real**, UTF-8 con BOM, separador coma y campos entrecomillados según CSV. Puede abrirse en Calc y filtrarse por `prioridad`, `bloque`, `alcance_minimo`, `fuente_ids`, `licencia_declarada`, `estado_documental` y dependencias. Las tres columnas finales de decisión del autor están vacías. La matriz no es un ledger y no la importa la aplicación.

| Prioridad | Unidades | Criterio aplicado |
| --- | ---: | --- |
| P0 | **32** | Núcleo editorial de la propuesta mínima: 13 escenas, 18 acontecimientos y un párrafo. No significa que el software exija todas esas unidades. |
| P1 | **111** | Otras escenas principales, acontecimientos que las desarrollan y puntos principales del núcleo; aportan profundidad u orientación, pero pueden omitirse. |
| P2 | **103** | Detalles, episodios hijos, lecturas, documentos, símbolos, Campeones, puntos restantes y límites actuales opcionales. |
| PX | **49** | 30 unidades con problemas técnicos, seis exclusiones y 13 lugares indígenas con pendientes específicos de derechos, cronología, precisión o difusión. Retener la versión actual. |
| **Total** | **295** | Categorías exclusivas; no son aprobaciones. |

PX tiene precedencia sobre la utilidad narrativa: por eso `component:censos` es **PX y necesidad_narrativa=P0**, y `component:base-geografica` es PX con necesidad P1. No se rebaja a opcional el componente obligatorio. De los 49 PX, **48 pueden quedar fuera del mínimo**; censos necesita preparación documental. Las restricciones de los lugares indígenas existen aunque 6P permita reconocerlas y no las clasifique como `problems`: esta retención es una recomendación editorial adicional, no una nueva prohibición implementada.

Las filas contienen texto efectivo, referencias con autor/fecha declarados y localizadores, URL, licencia literal, evidencias, problemas, acción, hash, alcances y reconocimientos. Los datos históricos no se completan. No se duplican coordenadas sensibles. `dependencias_contrato_6p` son obligaciones que evalúa el software; `dependencias_revision_contexto` son asociaciones útiles para leer juntas y **no equivalen** a una dependencia de aprobación. `dependientes_contrato_6p` permite comprobar qué cae si se omite una unidad.

**Escenas:** sus citas bibliográficas propias son vacías en el inventario; el catálogo trata escena→acontecimiento como contexto. La matriz reúne las fuentes de los acontecimientos asociados para facilitar el cotejo, sin atribuirlas automáticamente a cada frase de la escena. Esto incluye fuentes de fichas retenidas: consultarlas no autoriza publicarlas. Una escena sin problema técnico puede seguir necesitando evidencia histórica.

### Estado documental para organizar el trabajo

| Estado principal de la matriz | Unidades | Qué puede hacer el autor |
| --- | ---: | --- |
| Evidencia suficiente para presentar al autor | 106 | Examinar ficha y uso concreto; no requiere reconstruir primero una referencia rota detectada. No certifica lectura íntegra ni compatibilidad jurídica. |
| Licencia o derechos pendientes | 129 | Distinguir cita/paráfrasis de redistribución; resolver permiso para el uso concreto antes de firmar derechos. |
| Interpretación histórica pendiente | 24 | Examinar reservas y reconocimientos, precisión y alcance del texto. |
| Evidencia incompleta | 30 | Resolver defectos indicados o retener fuera. En censos, resolver antes de cualquier candidatura pública. |
| Recurso excluido o experimental | 6 | Conservar exclusión; no hay una aprobación admisible de esa versión. |

Los estados principales son exclusivos solo para filtrar; `estados_adicionales` conserva solapamientos. Son una clasificación de la evidencia local y de los pendientes explícitos, no 295 dictámenes jurídicos ni nuevos cotejos de originales. **Las 289 unidades no excluidas requieren aprobación humana individual si se incorporan.** Las 295 admiten una decisión de alcance; las seis excluidas solo requieren confirmar su retención. Para la propuesta mínima se requieren **33 revisiones individuales**, una después de preparar censos, más decisiones transversales de método, derechos, IA y concurso.

Dentro de esas 33 filas, seis tienen evidencia suficiente para presentar al autor, 26 conservan derechos pendientes y una —censos— tiene evidencia incompleta. Por tanto, **33 no significa 33 firmas disponibles hoy**: el ahorro consiste en revisar usos concretos de fuentes ya identificadas y omitir las reparaciones ajenas a ese alcance. La evaluación humana puede exigir reducir o revisar la propuesta si algún uso no se puede respaldar.

## 3. Revisión por bloques

Esta tabla orienta sesiones de lectura; los IDs exactos y las fuentes por uso están en el filtro `bloque` de la matriz. No hay aprobaciones por bloque.

| Bloque / unidades | Qué ve el público | Fuentes y evidencia disponible | Problemas y decisión del autor | Aprobar o excluir |
| --- | --- | --- | --- | --- |
| Geografía física / 1 | Costa, islas, ríos, lagos y rótulos actuales de Sudamérica. | Cinco recursos Natural Earth; versiones, hashes, proceso y declaración del proveedor en `content/base-geografica.fuentes.json` y paquete `geo/base`. | Ruta interna en nota pública impide aprobar el componente. Revisar alcance por capa y geografía actual, nunca cursos de ríos de época. | Aprobación individual tras reparación; exclusión deja el mapa de referencia censal existente, con menor contexto físico. |
| Cronología histórica / 128 | Escenas I–VI y fichas de exploraciones, jurisdicciones, revolución, pactos, Estado y provincialización. | Fuentes 5D/6C/6D/6R/6S, catálogo central, textos efectivos 6G/6L y localizadores de la matriz. | Fuentes 6C desalineadas, S47 ausente y seis exclusiones globales del inventario. Revisar afirmación→pasaje; no asumir que un texto de norma acredita control territorial. | Selección explícita del §5; omitir fichas no aprobadas es posible. Si se omite una escena P0, reevaluar continuidad. |
| Censos / 1 | Diez cortes 1869–2010 y contorno de referencia; exploración censal integrada. | 19 archivos; diez GeoJSON, 4.770 entidades; CONICET/Rodríguez, declaración CC BY 2.5 AR y cadena en `data/LICENCIAS.md`. Planilla de cortes de 7P-A disponible. | Dos informes internos, rutas y `pending`, licencias de períodos/capas pendientes; reserva de procedencia previa. Revisar cada corte y metadatos. No hay población/tabulados demográficos en estos GeoJSON. | **Obligatorio, todo o nada en 6P.** No puede omitirse ni aprobarse para tapar defectos. |
| Ciudad del Barco / 12 | Cuatro escenas, cuatro acontecimientos y cuatro lugares con hipótesis regionales y referencias actuales. | 6C/6R y fuentes `lugares:*`; propuestas de Carmignani/Igareta en 7P-A; casos I04–I08 en 7F-C/B2. | Dos acontecimientos con S04 rota y cuatro lugares con fuentes internas/incompletas. R2 no acredita cada margen o autor; faltan obras/pasajes. | Fuera del mínimo. Escenas, eventos y lugares son independientes; cada lugar exige sus escenas. Excluir los 12 conserva el resto del recorrido. |
| Malvinas / 62 | Tres escenas principales, diez pasos internos y acontecimientos sobre administración, diplomacia, guerra y posguerra. | Fuentes 6E, documentos oficiales y reservas de las fichas. `event:6E:p2009` se contabiliza en cronología por su uso en s17. | Separar reclamo, administración efectiva y legislación interna; p1983 excluido. Los datos de posiciones oficiales de 2026 son atribuciones a documentos fechados, no una actualización automática. | Fuera del mínimo principal; los diez pasos dependen de s18/s19/s20. Si se añade el bloque, revisar cada ID y su cierre narrativo completo. |
| Lugares indígenas / 13 | Fichas y referencias generales patrimoniales o institucionales, sin polígonos étnicos. | Catálogo 7B-2 y preparación 7B-2A incorporada; UNESCO, INAI, artículos y fichas según fila. | Tablas UNESCO sin derechos verificados; períodos/datum; Cueva de las Manos con cronologías discrepantes; misiones/Quilmes con identidades y coordenadas; Arroyo Seco 2 con coordenada retenida; sensibilidad patrimonial. | Retener todos en esta propuesta. Ninguno se aprueba por ser una fuente institucional. Excluir no elimina la escena inicial sobre diversidad indígena ni crea desaparición territorial. |
| Campeones / 3 | Hitos de 1978, 1986 y 2022 en capa cultural apagada por defecto. | Fuentes 6F por campeonato; textos y contexto en `narrative/eventos.json`. | Decidir pertinencia y revisar derechos/atribución; no confundir recurso lúdico con evidencia territorial. | Omitir sus tres aprobaciones mantiene fuera la capa; encender/apagar en revisión no decide la publicación. |
| Episodios hijos / 7 | Desarrollo puntual de batallas y Pavón. | Fuentes 6D y localizadores propios por episodio. | Cada hijo depende de su acontecimiento padre; el padre no aprueba al hijo. | Fuera del mínimo; omisión reduce detalle sin alterar las escenas elegidas. |
| Símbolos / 3 | Cronología textual de bandera, himno y escudo; sin imágenes autorizadas por inferencia. | Fuentes 6F y hitos por símbolo. | Revisar fechas, usos y atribuciones; las imágenes siguen sujetas a restricciones. | Fuera del mínimo; aprobar eventos sobre símbolos no aprueba esta unidad adicional. |
| Lecturas ampliadas / 26 | Párrafos de ampliación asociados a escenas. | Fuentes 6D; ind-08 actualizado en 7F-C; I01/M11 documentados en B2/C2. | Tres párrafos Morales bloqueados; ind-09-2 carece de respaldo integral. Cada párrafo necesita decisión propia y escena visible para aparecer. | Solo ind-03-1 en el mínimo; los otros 25 pueden omitirse. No restaurar Morales globalmente para habilitar usos no respaldados. |
| Cámara y coordenadas / 36 | Encuadres y marcadores representativos; referencias actuales, regiones aproximadas y sitios. | 6I: Georef/GeoNames CC BY 4.0, dos puntos OSM ODbL 1.0; precisión y manifiesto de procedencia. | No equivalen a emplazamientos históricos exactos; atribución por proveedor y obligaciones de agregación/cesión pendientes. | Todos fuera del mínimo: sin punto aprobado, la escena queda en vista general. Añadirlos requiere firma independiente. |
| Documentos y evidencias / 2 | Colton 1855 como facsímil consultable; Aguadita como ficha sin ubicación. | Catálogo 6O, hash del escaneo individual, declaración de dominio público; artículo de Aguadita con CC BY 4.0 declarada. | Colton posterior a s11 y lenguaje de época; revisar derechos del ejemplar. Aguadita sin GIS/precisión, no copiar figuras de terceros ni inventar coordenadas. | Ambos P2, fuera del mínimo. La ficha de recurso no autoriza derivar geometrías. |
| Límites actuales / 1 | Referencia provincial actual, derivada de 2010. | Base censal 2010, CC BY 2.5 AR declarada. | No son fronteras históricas; revisar atribución/cadena de derechos si se eligen. | P2, fuera del mínimo; no se ofrece el control público sin componente aprobado. |

**Fuentes bibliográficas (transversal, cero unidades adicionales):** la biblioteca se deriva de los recursos incluidos. No se necesitan 201 aprobaciones nuevas para obras ni una aprobación global de la biblioteca. Revisar códigos, manifestación y localizador en cada uso; preservar atribuciones y diferenciar obra, edición y digitalización. I01 y M02 siguen pendientes; los 14 casos B/C/D permanecen detallados en 7F-C §4 y B2. Resolverlos todos no es condición del alcance mínimo.

**Metodología y atribuciones (transversal, cero unidades adicionales):** revisar `declaracionPublica`, cautelas de mapa/datos, avisos de terceros, tipografía OFL y licencias de software. La declaración pública no sustituye la metodología del formulario ni la declaración de IA. Prepararlas según el paquete final, sin agregar unidades o aprobaciones ficticias.

## 4. Bloqueos y asuntos jurídicos/metodológicos

1. **Bloqueo universal real:** `component:censos`. El inventario informa informes Fase 1/2 como fuentes en `sources.json`, referencia interna en `census/SYNC.json`, licencias incompletas en cinco capas y cinco períodos y marcadores `pending`. La fila del componente conserva los mensajes completos. En una tarea posterior acotada: preparar fuentes públicas específicas para las afirmaciones de los metadatos, documentar derechos del texto propio y resolver qué plantillas sin contenido integran el paquete. No sustituir dos informes por una URL CONICET como respaldo universal. No modificar valores o geometrías para lograr un PASS.
2. **Bloqueos por selección:** 21 acontecimientos, tres párrafos y cuatro lugares tienen defectos; la base física tiene una ruta interna. Pueden quedar fuera. Las ocho fichas 6C aún desalineadas, S47 y Morales no se reparan por firmar un reconocimiento. Tampoco los seis recursos excluidos se habilitan con una firma.
3. **Derechos del uso concreto:** acceso público y fuente histórica no equivalen a dataset abierto. Citar/parafrasear hechos, copiar tablas, redistribuir un PDF, reproducir una figura y derivar una geometría son usos diferentes. La matriz conserva las licencias declaradas, no otorga permisos. El autor debe resolver la cesión de los puntos 12–13 de las bases para su material y los derechos de terceros; si la evidencia no alcanza, corresponde excluir o solicitar asesoramiento jurídico, sin iniciar gestiones desde esta fase.
4. **NC y reproducción:** M02/`6C:S06` tiene identidad y pasajes cotejados en B2, pero licencia CC BY-NC-SA 4.0 declarada; su aplicación fue retirada tras fallar protecciones narrativas reales. No ocultar la licencia ni flexibilizar controles. Su documentación puede consultarse; no se declara compatible con la entrega ni se importa al catálogo. Tampoco el permiso parcial del AGN cubre todos los fondos e imágenes; Carrizo/BVMC conserva derechos digitales pendientes.
5. **Geometrías:** no hay fronteras políticas de época nuevas autorizadas. Natural Earth es referencia física actual; censos son reconstrucciones estadísticas retrospectivas. Colton no se georreferencia; prototipo `areas-originarias.json` nunca viaja; piloto 7C permanece fuera del árbol integrado. No derivar territorios étnicos, control efectivo, cursos antiguos o rutas militares de estas representaciones.
6. **Patrimonio:** sensibilidad, escala y difusión exigen decisión humana incluso si la coordenada se encuentra publicada. Retener los 13 lugares indígenas del mínimo evita convertir el concurso en una nueva investigación patrimonial. No se incorporan accesos, enterramientos ni coordenadas retenidas.
7. **Autoría e IA:** las bases permiten asistencia en código/procesamiento bajo supervisión y exigen intervención humana directa y declaración de herramienta, etapa y finalidad; restringen creación automatizada de visualizaciones finales e imágenes generadas. El autor debe documentar lo que efectivamente decidió, verificó y creó. Un ledger firmado, un commit con nombre humano y este informe no acreditan por sí mismos esa intervención. No se afirma cumplimiento ni se redacta una certificación en su nombre.

Estos puntos distinguen defectos comprobados de documentación, decisiones editoriales y compatibilidad jurídica pendiente. No constituyen asesoramiento jurídico ni una conclusión de incompatibilidad universal de toda cita NC.

## 5. Alcance mínimo viable propuesto

**Selección exacta: 33 unidades**, filtro `alcance_minimo != fuera_del_minimo`. Conserva el mapa existente, la cronología I–VI, fichas, biblioteca y diez cortes censales; utiliza vista general sin nuevas funciones. Reduce profundidad y cobertura regional: el autor debe aceptar esa síntesis. No pretende contar toda la historia ni convertir una escena aislada en una candidatura suficiente.

| Tramo | Escenas P0 | Acontecimientos P0 y lectura |
| --- | --- | --- |
| I · Diversidad anterior | `scene:s01` | `event:6C:precolonial-diversity` |
| II · Exploración y jurisdicciones | `scene:qc-solis`, `scene:qc-peru`, `scene:qc-gobernaciones`, `scene:qc-intendencias` | `event:6R:solis-estuario-1516`, `event:6S:T04`, `event:6S:T07`, `event:5D:ordenanza-intendentes-1782` |
| III · Revolución e independencia | `scene:s06`, `scene:s08` | `event:6D:6d-invasiones-britanicas-1806`, `event:6D:6d-defensa-buenos-aires-1807`, `event:6D:h17-independencia`; `paragraph:ind-03:ind-03-1` para Mayo, evitando rescatar la ficha h04 bloqueada |
| IV · Pactos y Constitución | `scene:s10`, `scene:s11` | `event:5D:pacto-pilar-1820`, `event:6D:h25-pacto-federal`, `event:5D:acuerdo-san-nicolas-1852`, `event:5D:constitucion-1853` |
| V · Organización y conteo | `scene:qc-antes-censo`, `scene:s14` | `event:5D:ley-28-1862`, `event:6D:h33-capital`, `event:5D:ley-1532-1884` |
| VI · Provincialización y límites del relato | `scene:s16`, `scene:s17` | `event:5D:ley-14408-1955`, `event:6F:tierra-del-fuego-territorio-1957`, `event:6E:p2009` |
| Censos internos | Ninguna escena nueva | `component:censos`: revisar 19 archivos y diez cortes, una aprobación agregada existente tras resolver sus problemas |

**Condiciones que el autor debe comprobar antes de aceptar esa selección:**

- s01 es un borrador 6L B: lectura parcial, síntesis regional y ausencia de voces indígenas. Revisar su formulación y límites, sin sustituirlos por los lugares patrimoniales.
- Mayo se respalda para revisión con ind-03-1 y sus fuentes AGN/Museo; debe comprobarse el enlace y la lectura en la escena seleccionada, sin asumir que la ficha bloqueada h04 viaja.
- s16 menciona 1951 y s17 menciona la promulgación parcial de 1990, aunque las fichas `ret:ley-14037-1951` y `ret:ley-23775-1990` están excluidas. El autor debe contrastar esas frases con sus documentos originales ya identificados y comprobar que el contexto y las fuentes públicas visibles de la selección bastan. **No aprobar esas fichas retenidas ni afirmar que aprobar s16/s17 las publica.** Si el relato/citación queda incompleto, el alcance necesita una decisión editorial posterior antes de firmarlo; no se garantiza un candidato cerrado con solo contar 33 firmas.
- La selección omite Barco/Cuyo y la reincorporación detallada de 1859–1861, además del relato extenso de Malvinas. La transición s11→qc-antes-censo debe leerse completa para aceptar ese salto. Se propone conservar s17/p2009 para distinguir norma argentina y controversias internacionales, sin importar el bloque Malvinas entero.
- El validador filtra acontecimientos, recursos y puntos no aprobados. Eso permite la selección, pero no verifica su coherencia histórica. Los padres de los diez pasos de Malvinas y las escenas de los lugares son dependencias duras; escenas→eventos y escenas→puntos no lo son. La matriz distingue ambos casos.

**Fuera del mínimo:** 262 unidades: 111 P1, 103 P2 y 48 PX. Sin aprobaciones para ellas, la composición las omite; no se borran del repositorio. Tampoco se desactivan ahora funciones ni se cambia un flag. No incorporar Natural Earth, límites actuales, cámara, Barco, lugares indígenas, Campeones, símbolos, hijos o facsímiles reduce la carga de revisión y derechos. Natural Earth sería la primera ampliación razonable si su nota se prepara y el autor la considera esencial para el mapa continuo; requeriría su unidad adicional, no una autorización implícita.

## 6. Procedimiento concreto del autor

### Sesión A — Elegir alcance y revisar evidencia

1. Abrir la matriz con filtros. Leer primero `preparar_obligatorio` y `seleccionar_para_revision`: 33 filas. Leer el §5 y anotar si acepta el alcance y sus omisiones. Registrar exclusiones justificadas en `decision_autor` y `justificacion_autor`; dejar pendientes cuando falte evidencia. No marcar como realizada una revisión que no ocurrió.
2. Para cada fila: abrir la aplicación local de revisión (`cd frontend && npm run dev -- --host 127.0.0.1`) y la URL que indique Vite. Usar `/#h=<id_de_escena>` y la biblioteca de fuentes para buscar los códigos de la fila. Para eventos/párrafos, abrir la ficha o lectura desde su escena. El cajón bibliográfico permite consultar obra, manifestación, enlace, licencia y volver al contexto. Leer el pasaje/localizador señalado, no solo comprobar que una URL abre.
3. Comparar lo visible con `contenido_visible`, reservas y correcciones. Consultar las filas relacionadas por `dependencias_revision_contexto`. Para los 19 archivos censales, utilizar también [cortes-censales.csv de 7P-A](../fase-7p-auditoria/cortes-censales.csv) como guía histórica y verificar hashes actuales; las fuentes vigentes son las de la matriz y del paquete actual. El autor revisa diez cortes aunque 6P los reúna en una unidad.
4. Consultar `licencia_declarada`, referencia y condiciones de reproducción; decidir uso de hechos/paráfrasis o de archivo redistribuido. Si falta evidencia o permiso, retener. Agrupar lectura de una fuente compartida ahorra trabajo, pero registrar su evaluación para cada afirmación y cada unidad.
5. Resolver transversalmente las seis decisiones globales de 6I: `REV-csv6c`, `REV-licencias`, `REV-gates`, `REV-cartografia`, `REV-fuentes6d`, `REV-sinfuentecoordenada`. Pueden justificar la no aplicación de un recurso omitido, con motivo específico; no declarar reparada una fuente que sigue rota. Cada escena conserva sus reconocimientos globales y los propios que indique su fila. Reconocer una reserva no elimina un `problem` ni acredita asesoramiento inexistente.

### Sesión B — Preparar y congelar la versión

6. Si el alcance es aceptable, solicitar únicamente la preparación documental pendiente del componente censal en una tarea posterior. Esta fase no la ejecuta. Revisar cualquier modificación y sus hashes nuevos; actualizar la planilla de revisión afectada. La fila actual de censos **no sirve para firmar una futura versión reparada**.
7. Confirmar que las unidades seleccionadas no tienen exclusión ni problemas, que todas sus dependencias duras están seleccionadas y que el texto visible conserva continuidad. Confirmar fuentes visibles, atribuciones, autoría/IA y condiciones del concurso. Definir la `declaracionPublica` según contenido real y cautelas; no declarar mapas de soberanía ni población inexistente.
8. Obtener los hashes actuales, sin escribir informes ni aprobar:

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
npm run review:report -- --stdout-units
npm run publish:check
```

El primer comando solo imprime `id`, tipo, hash y título. El segundo debe seguir bloqueado mientras falten decisiones. El `review:report` sin opción regenera `docs/revision/` y reinicia sus columnas de decisión; si se usa en una futura tarea, preservar antes las notas humanas. No usar el informe guardado como fuente de hashes vigentes.

### Sesión C — Firma humana individual, solo después de la revisión

9. **El autor**, en una tarea posterior, escribe en `frontend/content/aprobaciones.json` una entrada por ID incluido. Campos reales: `unidad`, `sha256` vigente, `alcance` con todos los valores requeridos en `true`, `aprobadoPor`, `fecha` y `reconoce` con todos los tokens exigidos. La matriz enumera exactamente alcances y tokens por fila. Se conserva la forma del ledger y se completa `declaracionPublica`. Este plan no contiene entradas listas para pegar ni genera decisiones sintéticas.
10. Las escenas/eventos/hijos/símbolos/campeonatos/párrafos/recursos requieren `editorial`, `historico`, `derechos`, `publicacion`; los puntos y componentes, `geografico`, `derechos`, `publicacion`; los lugares, `geografico`, `historico`, `derechos`, `publicacion`. No basta el alcance `publicacion` ni firmar solo a un padre. Si cambia contenido o bibliografía, la aprobación anterior caduca. Una aprobación rechazada bloquea toda compilación, no se ignora silenciosamente.
11. Para excluir una unidad opcional, registrar motivo en la planilla humana y **no crear aprobación para ella**. Si ya tenía aprobación, el autor debe retirarla y revisar los dependientes; 6P no implementa una entrada de ledger con `excluida=true`. Para las seis exclusiones vigentes, conservar el estado, sin intentar levantarlo con el ledger. Para censos no existe exclusión compatible con una compilación del proyecto actual.
12. Volver a ejecutar `npm run publish:check`. Solo cuando termine con código 0 y los revisores hayan aceptado el alcance, en una tarea autorizada posterior ejecutar `npm run build:public` y `npm run inspect:public`. `build:public` compone solo lo aprobado, verifica fugas, compila e inspecciona; ante bloqueos/fallos elimina resultados públicos anteriores. No usar `npm run build` como sustituto: genera revisión provisional.
13. Recorrer el **bundle público exacto**: escenas de I–VI, lectura de Mayo, fuentes/citas, diez censos, controles ausentes para recursos excluidos, teclado/móvil y enlaces; confirmar que no hay huecos o referencias sin evidencia. Aprobar en 6P no autoriza por sí mismo despliegue ni envío al concurso. Después, con autorización correspondiente, preparar URL/video/formulario y conservar acuse fuera de Git.

**Simplificación futura propuesta, sin implementar:** una vista que lea esta selección, muestre texto + citas + licencia + dependencias + hash vigente por ID y registre una decisión explícita por unidad, con vista previa del diff del ledger y autor humano. Nunca botón de «aprobar bloque», ni valores humanos precargados, ni incorporación automática de dependencias. Para esta entrega basta la matriz y la biblioteca ya construida.

## 7. Concurso y secuencia de cierre

La [web oficial UdeSA](https://www.udesa.edu.ar/contar-con-datos), consultada el **24-10-2026**, mantiene la extensión al **31 de octubre** en cabecera y cronograma; no indica hora. Conserva también una frase antigua del 15. El [PDF archivado](../muestras/bases/bases2026.pdf) y su [texto](../muestras/bases/bases2026.txt) conservan el plazo anterior. La constatación actual es de la página oficial; los requisitos siguientes se toman de las bases locales, ya cotejadas en 7P-A. No se rehízo una investigación normativa ni se confirmó el formulario vigente.

| Riesgo / requisito | Evidencia y acción concreta |
| --- | --- |
| Derechos y cesión | Puntos 12–13. Resolver para el paquete final; no extender permisos de cita a tablas/figuras/geometrías ni de una institución a todas sus obras. Bloquea la entrega si no hay base suficiente. |
| Autoría y uso de IA | Anexo A. Registro humano real de herramientas, etapas y finalidad; acreditar intervención directa y selección creativa. No omitir herramientas usadas ni inventar versiones. Bloquea la entrega si no cumple. |
| Método y datos abiertos | Punto 10 / anexo C: metodología de hasta 200 palabras, fuentes verificables y límites. Distinguir cortes estadísticos, geografía actual, normas y control efectivo; no prometer datos demográficos ausentes. |
| App y video | Punto 11: enlace a app completa y video de funcionamiento de máximo un minuto, reproducible en línea; no entregar scripts como obra ni enlaces de descarga. No hay URL pública final verificada aquí. |
| Seudónimo y condiciones personales | Revisar portada, metadatos, URL y video; conservar atribuciones obligatorias de terceros. Elegibilidad y representación del equipo se confirman privadamente; no guardar DNI ni datos personales en Git. |
| Calidad del candidato | Recorrido público exacto, accesibilidad, móvil, enlaces y ausencia de contenido excluido. Evidencia técnica histórica no reemplaza comprobar esa versión. |
| Plazo y presentación | Cierre interno propuesto el 30; verificar formulario vigente y acuse. No asumir hora de cierre ni que preinscripción equivale a entrega. |

Secuencia propuesta desde hoy: **24–25**, autor acepta/rechaza selección y verifica los pasajes críticos del §5 y derechos/IA; **25–27**, preparación documental censal si procede y revisión de sus diez cortes; **27–28**, firma humana de versiones finales y controles públicos; **29–30**, lectura final del candidato, URL/video/metodología y envío por el autor; **31**, margen de contingencia. Es una organización sugerida, no tareas iniciadas ni una garantía de viabilidad.

**Siguiente acción recomendada:** revisión humana de las 33 filas seleccionadas, empezando por la viabilidad censal, s01, Mayo, las frases 1951/1990 y la transición posterior a 1853. Si el autor acepta ese alcance y dispone de evidencia para sus derechos y autoría, encargar solo la preparación de metadatos censales bloqueantes. Esta secuencia evita invertir tiempo en reparar Barco, S47, M02, Morales y patrimonio cuando no integran la propuesta. Si no se resuelve censos, el contrato actual no permite publicar ninguna selección: corresponde detener la candidatura pública, no flexibilizarlo.

## 8. Validación y entrega local

La matriz se contrastó con el inventario vivo: 295 filas/IDs únicos, hashes exactos, referencias de dependencias existentes, sumas P0/P1/P2/PX y 33 seleccionadas. Las decisiones humanas permanecen vacías. Se comprobó cierre de dependencias duras del mínimo; ello no sustituye validar un futuro bundle con decisiones humanas reales.

Ejecutados aquí: lectura de inventario y ledger, comparación de hashes del informe guardado, comprobador bibliográfico (cero errores) y `publish:check` real bloqueado (1). No se ejecutaron build público, aprobaciones sintéticas, tests del producto, generadores ni despliegue: los cambios son exclusivamente estos dos documentos. No se reabrió toda la investigación histórica.

El commit local de 7P-C contiene únicamente `research/fase-7p-c/PLAN-CIERRE-EDITORIAL.md` y `research/fase-7p-c/MATRIZ-REVISION.csv`, con autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías. Su SHA se informa al entregar, para evitar autorreferencia. El ledger conserva el hash indicado en §1 y cero aprobaciones. Se comprueba árbol limpio tras el commit, sin push ni despliegue. La fase termina con estos entregables.

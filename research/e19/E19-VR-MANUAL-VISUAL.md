> **Nota de alcance:** se conserva íntegramente el informe E19-VR presentado en la conversación. Sus propuestas visuales no constituyen aprobaciones de publicación ni verificaciones históricas adicionales.

# E19-VR — Manual de representación visual del atlas

**Recomendación principal:** construir el mapa vivo mediante la continuidad de ciudades, ubicaciones y organizaciones sustentadas, y superponer los acontecimientos sobre ese contexto. Los polígonos, recorridos y áreas deben aparecer únicamente cuando exista evidencia espacial suficiente.

La mejora inicial de mayor impacto consiste en **unificar la consulta temporal, conservar el contexto localizado y ordenar su jerarquía visual**. Dibujar nuevas manchas territoriales no resuelve las discontinuidades diagnosticadas.

Leí íntegramente [E19-P-DIAGNOSTICO-PLAN.md](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e19/E19-P-DIAGNOSTICO-PLAN.md), consulté los informes E18/E18-S, inventarié las **303 unidades** y examiné capturas existentes de escritorio, móvil, revisión y previsualización pública.

Esta exploración fue **READ-ONLY**: no modifiqué archivos, ejecuté generadores o pruebas, ni alteré servidores. HEAD y etiqueta siguen en `601705a7e7a24a34ec0a49009b99a9c7c41a357b`. Las **1693 pruebas** son las documentadas en E18-S, no una nueva ejecución. El registro mantiene **cero aprobaciones y seis retenciones**.

## 1. Diagnóstico visual actual

### Qué existe y qué conviene conservar

| Objeto o capa | Estado actual | Decisión visual |
|---|---|---|
| Base física sudamericana | Integrada: costas, islas, ríos, lagos y regiones físicas actuales | Mantener como orientación; indicar su carácter contemporáneo |
| Silueta argentina actual | Independiente de las fronteras históricas y del interruptor de límites actuales | Conservar su tinte discreto, sin convertirla en frontera de época |
| Límites provinciales actuales | Capa opcional diferenciada | Mantener bajo control explícito del usuario |
| Cortes censales | Diez cortes, 1869–2010 | Presentarlos como observaciones estadísticas fechadas |
| Atribuciones administrativas | Cinco portadores retrospectivos | Reutilizar por grupo y aplicabilidad sustentada; nunca como frontera política exacta |
| Ciudades y asentamientos E18 | 16 registros; 14 representables, incluidos tres rótulos regionales del Barco | Consolidar identidad urbana y ubicaciones sucesivas |
| Sedes de organizaciones | 23 localizadas; otras 24 sin ubicación integrada | Mostrar sede y nombre, sin extender su símbolo a un territorio |
| Traslados | Santa Fe e Ibatín/La Toma representables | Conexión esquemática durante la transición; continuidad de identidad |
| Red del Tucumán | Cinco relaciones; cuatro dibujables | Conexiones sin flechas; La Rioja permanece sin punto |
| Acontecimientos | Marcadores, foco y fichas | Superponerlos al contexto persistente |
| Batallas | Existe repertorio gráfico, pero la clasificación estructurada todavía es insuficiente | Clasificar explícitamente por ID; no inferir del título |
| Expediciones | Ocho registros documentales, todos sin recorrido geométrico integrado | Admitir esquemas de dirección cuando proceda; no fabricar itinerarios |
| Lugares indígenas | Períodos, modos de activación y protección diferenciados | Mantener esas diferencias; sitio patrimonial no equivale a territorio étnico |
| Áreas históricas aproximadas | No hay una colección integrada habilitada para ese uso | No generarlas desde puntos, sedes o centros de encuadre |
| Leyendas | Semántica disponible, pero condensada y pequeña | Mostrar una leyenda breve de lo activo y ampliar bajo demanda |
| Revisión y público | Las capas E18 nuevas carecen todavía de componente público aprobable propio | Compartir motor y estilos; filtrar los datos autorizados antes de renderizar |

Los conteos de registros cartográficos no representan unidades editoriales adicionales.

### Lo observado en las capturas

La identidad visual actual —azules sobrios, ciudades claras y acentos cálidos— funciona. Las mejoras deben conservarla.

Los problemas más visibles son:

- **Escenas tempranas:** falta orientación regional y explicación visual del proceso, aunque exista información narrativa.
- **Sedes:** los halos pueden parecer áreas de influencia, especialmente cuando aumentan de tamaño o se superponen.
- **Móvil:** compiten rótulos de ciudades, organizaciones, foco y controles; la leyenda resulta demasiado pequeña.
- **Acontecimientos:** algunos focos dominan el mapa sin explicar suficientemente qué contexto continúa.
- **Público:** las capturas sintéticas de E18-S muestran una diferencia temporal que merece prueba específica: en 1776 aparecen referencias heredadas como Gaboto y Santa Fe la Vieja. Esos puntos no deben leerse como asentamientos activos en esa fecha.

Esta última observación procede de la [captura pública de 1776](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e18-estable/evidencia/capturas/public-1366-h-s05.png). No implica que exista una publicación autorizada.

Las bases de esta propuesta están en [INFORME-E18.md](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e18/INFORME-E18.md) y [INFORME-E18-S.md](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e18-estable/INFORME-E18-S.md).

## 2. Catálogo y gramática visual recomendada

### Orden de composición

De abajo hacia arriba:

1. **Referencia geográfica actual:** suelo, océano, silueta, costas y ríos.
2. **Contexto territorial aplicable:** atribuciones retrospectivas u otras geometrías sustentadas.
3. **Relaciones:** redes y conexiones esquemáticas.
4. **Ciudades, asentamientos y sedes.**
5. **Acontecimientos activos.**
6. **Foco, rótulos prioritarios y llamadas explicativas.**

Las relaciones deben pasar por debajo de los símbolos de sus extremos. Un acontecimiento no debe borrar una ciudad para ocupar su lugar.

### Repertorio reutilizable

Los códigos de esta tabla se utilizan después en la matriz de 303 unidades.

| Código y tipo | Representación principal | Alternativas válidas | Ventaja y riesgo principal | Costo aproximado | Modalidad |
|---|---|---|---|---|---|
| **RF — Referencia actual** | Tinte azul grisáceo discreto, sin borde político añadido | Contorno de orientación opcional claramente contemporáneo | Orienta desde 1516; puede confundirse con extensión histórica si pierde su advertencia | Bajo: reutilización | Ambas |
| **CI — Ciudad persistente** | Punto pequeño claro y rótulo subordinado al foco | Símbolo de localidad en escalas cercanas | Da continuidad; el punto actual no debe afirmar el solar histórico | Bajo en dibujo; medio en integración temporal | Ambas* |
| **EF — Asentamiento efímero** | Punto hueco o símbolo de fuerte, con período visible al seleccionarlo | Rótulo regional si el sitio no está localizado | Distingue establecimiento y continuidad; no debe sobrevivir como ciudad activa tras el abandono | Bajo/medio | Ambas* |
| **PA — Sitio patrimonial** | Rombo o triángulo hueco, distinto de ciudad activa | Entrada en panel sin punto cuando corresponda | Evita confundir ruina, evidencia arqueológica y población actual | Bajo | Ambas*, según protección |
| **TR — Traslado** | Dos ubicaciones vinculadas por arco fino con punta y leyenda «conexión esquemática de traslado» | Secuencia en ficha sin línea cartográfica | Conserva identidad; la curva no representa camino ni distancia recorrida | Medio | Ambas* |
| **SE — Sede de organización** | Pequeño aro discontinuo de tamaño fijo en pantalla y nombre institucional | Insignia junto al rótulo urbano | Expresa sede sin territorio; un halo grande parece jurisdicción | Bajo/medio | Ambas* |
| **VI — Relación institucional** | Línea discontinua fina; dirección solo si la relación la expresa | Diagrama de dependencias fuera del mapa | Explica separación o dependencia; la flecha puede confundirse con desplazamiento | Medio | Ambas* |
| **RE — Red de ciudades** | Arcos punteados, sin punta | Lista vinculada que resalta sus nodos | Expresa pertenencia a una red; no demuestra expedición fundadora ni itinerario | Bajo: ya existe | Ambas* |
| **AC — Acontecimiento** | Marcador neutral pequeño sobre el contexto, con foco al seleccionarlo | Llamada desde la ficha al lugar de referencia | Mantiene continuidad; no debe aumentar la precisión del ancla | Bajo | Ambas* |
| **BT — Batalla o combate** | Glifo militar sobrio asociado a su localización disponible | Insignia junto a una ciudad de referencia o ficha sin punto | Se reconoce el hecho; no debe convertir un centro urbano en campo de batalla exacto | Medio por clasificación explícita | Ambas* |
| **IN — Hecho institucional** | Marcador institucional en ancla existente; ficha si no hay localización necesaria | Relación entre sedes verificadas | Distingue norma y ocupación; no debe colorear todo el territorio afectado por una ley | Bajo/medio | Ambas* |
| **RG — Localización regional** | Rótulo regional y llamada «ubicación regional; sitio no localizado» | Corchetes abiertos de llamada, sin perímetro | Aprovecha evidencia amplia; una mancha o círculo introduciría extensión no acreditada | Bajo | Ambas* |
| **FC — Dirección esquemática** | Flecha entre nombres en un recuadro o llamada, fuera de la métrica del mapa | Flecha de orientación cartográfica solo tras definir anclaje regional y restricciones | Comunica movimiento general; debe decir explícitamente que no es recorrido | Medio | Ambas*, con metadatos |
| **RD — Recorrido documentado** | Línea que sigue una geometría respaldada, con extremos y fecha | Segmentos documentados independientes | Permite seguir un itinerario; unir vacíos inventaría tramos | Alto si falta geometría | Ambas*, condicionado |
| **TA — Trayectoria aproximada respaldada** | Línea interrumpida siguiendo un corredor descrito y sustentado | Secuencia de lugares documentados | Comunica aproximación; una línea discontinua sigue afirmando una trayectoria | Medio/alto | Ambas*, condicionado |
| **AT — Atribución retrospectiva** | Relleno tenue y divisiones finas con etiqueta censal/retrospectiva | Solo grupos sustentados, acompañados por explicación | Aporta estructura; no equivale a frontera política ni control efectivo | Medio/alto | Ambas* |
| **CE — Corte censal** | Capa estadística fechada y consultable | Tabla y selección de unidades | Conserva su función documental; no debe convertirse en contexto político permanente | Bajo: reutilización | Ambas* |
| **AP — Área aproximada sustentada** | Superficie tenue según una descripción espacial y un método explícitos | Trama muy ligera o borde discontinuo cuando su significado esté definido | Evita falsa exactitud; el efecto difuso no sustituye evidencia de extensión | Alto en los casos sin datos | Ambas*, condicionado |
| **LI — Límite incierto sustentado** | Segmentos o banda derivados de alternativas espaciales documentadas | Explicación sin línea | Expresa incertidumbre concreta; inventar el ancho de una banda añade información | Alto si faltan alternativas | Ambas*, condicionado |
| **TX — Sin representación espacial justificada** | Ficha, cronología o texto relacionado con el contexto existente | Diagrama no geográfico cuando haya relaciones documentadas | Evita falsas coordenadas; no debe tratarse como defecto que haya que rellenar | Bajo | Ambas* |
| **RT — Contenido retenido** | Conservar su tratamiento interno actual y motivos | Ninguna promoción cartográfica nueva | Protege las retenciones; una conexión también puede filtrar su contenido | Sin ampliación | Solo revisión autorizada |

\* **«Ambas» describe la idoneidad del recurso visual, no una autorización de publicación.** Todo contenido público necesita sus aprobaciones, derechos y dependencias.

### Valores de estilo para un primer prototipo

Son parámetros propuestos para probar, no cambios ejecutados:

| Elemento | Propuesta |
|---|---|
| Ciudad de contexto | Radio aproximado de 2,5–3 px; sin halo grande |
| Acontecimiento activo | Símbolo de 8–10 px; foco exterior moderado |
| Sede | Aro de 6–9 px, fijo en pantalla; sin superficie territorial |
| Conexión | Trazo de 1–1,5 px, por debajo de sus nodos |
| Rótulo de foco | 13–15 px en móvil; prioridad sobre los demás |
| Rótulo de contexto | 11–12 px cuando se muestre; ocultar por densidad antes que reducirlo hasta hacerlo ilegible |
| Silueta | Conservar aproximadamente la intensidad actual de E18; comprobar contraste al acercar |
| División retrospectiva | Línea menos dominante que el foco; leyenda siempre accesible |
| Animación | Transición breve de énfasis; sin simular conquistas, desplazamientos o crecimiento territorial |

La diferencia semántica debe reconocerse por **forma y patrón**, además del color.

### Recursos que no conviene equiparar

- **Halo de selección:** símbolo de pantalla; no representa kilómetros.
- **Área de influencia:** afirmación espacial que necesita evidencia propia.
- **Conexión institucional:** relación entre entidades.
- **Trayectoria:** afirmación sobre un desplazamiento.
- **Línea discontinua:** estilo; por sí sola no justifica ninguna de las anteriores.

Las nubes, sombras y halos geográficos alrededor de una sede **no son una solución válida a la falta de límites**.

## 3. Reglas operativas de persistencia

| Objeto | Permanece | Cambia o desaparece | Regla de implementación |
|---|---|---|---|
| Silueta contemporánea | En todas las consultas donde entre en el encuadre | Solo cambia su encuadre o intensidad de contexto | Independiente de fecha histórica y del interruptor de límites actuales |
| Ciudad | Mientras su continuidad esté sustentada | Cambia su ubicación si hay traslado; deja de ser activa tras abandono documentado | Resolver identidad y ubicación por separado |
| Asentamiento efímero | Durante su intervalo sustentado | Después puede quedar como lugar histórico opcional, nunca como ciudad activa | No reutilizar el marcador fundacional indefinidamente |
| Ubicación anterior | Durante la coexistencia documentada | Pasa a antecedente o sitio histórico | No duplicar la identidad urbana |
| Sede | Durante la fase de sede sustentada | Cambia al cambiar la sede; puede quedar sin punto si falta el nuevo emplazamiento | La vigencia de la organización no completa la de su sede |
| Organización | Mientras su fase esté sustentada | Cambia nombre, dependencia o condición; no se extingue por cualquier separación | Su representación puede pasar de área a sede o texto, explicando el motivo |
| Atribución retrospectiva | Solo mientras su aplicabilidad espacial esté sustentada | Se retira por grupo cuando deja de ser aplicable | No conservar automáticamente el último portador |
| Censo | En la consulta estadística correspondiente | Al salir del corte deja de ser capa activa | Puede consultarse como documento fechado, sin presentarlo como estado vigente |
| Batalla | Durante su acontecimiento o énfasis narrativo | Sale del primer plano al abandonar ese énfasis | La ciudad y el contexto continúan |
| Expedición/campaña | Durante el período o selección pertinente | Su flecha o trayectoria deja de mostrarse por defecto | La relación documental sigue consultable |
| Red histórica | Nodos vigentes como contexto | Arcos visibles al seleccionar la red o su episodio | No mantener todos los vínculos siempre activos |
| Tratado o norma | Ficha y énfasis en su fecha | Sus consecuencias solo persisten si están modeladas separadamente | El marcador de firma no sustituye una fase administrativa |
| Evidencia indígena | Según período y modo de activación registrado | Al salir de su cobertura no se afirma desaparición del pueblo | Diferenciar evidencia fechada y continuidad histórica |
| Fecha desconocida | Se conserva como desconocida | No se transforma en un extremo exacto | No interpretar `null` como «hasta 2026» |

### Consulta común y ausencia explicada

Aplicando E19-P, cada capa debe recibir la misma consulta temporal. El resultado puede ser:

- representación aplicable;
- transición dentro del intervalo;
- referencia regional;
- sede;
- ficha sin objeto espacial;
- ausencia por falta de evidencia, protección o publicación.

El rango narrativo de una escena no debe activar simultáneamente todos sus acontecimientos futuros.

**Una escena 1810–1815 puede narrar varios episodios, pero una consulta de 1812 no debe mostrar como ocurridos los de 1813.**

### Jerarquía y móvil

Prioridades propuestas:

- **P0:** acontecimiento seleccionado, extremos del traslado activo y advertencia imprescindible.
- **P1:** ciudades y organizaciones de contexto sustentado.
- **P2:** antecedentes, redes opcionales y referencias secundarias.

Reglas:

1. Mantener los símbolos de contexto que correspondan; reducir primero sus rótulos.
2. Reservar espacio real para el mapa, sin colocar información imprescindible bajo el panel narrativo.
3. Como punto de partida, admitir **hasta seis rótulos de contexto en móvil y doce en escritorio**, además del foco. Son presupuestos de prueba, no límites de entidades.
4. Dar acceso al resto mediante lista contextual y selección.
5. Cuando coincidan ciudad, sede y acontecimiento, conservar un único anclaje y componer sus símbolos alrededor de él.
6. No agrupar como «varios» los extremos de un traslado seleccionado.
7. No cambiar el significado de una capa al cambiar de tamaño de pantalla.
8. Mostrar en la leyenda únicamente los recursos activos; dejar el catálogo completo en un panel.
9. Mantener siempre accesible la advertencia de referencia contemporánea.
10. El contexto semántico debe ser idéntico al entrar directamente, avanzar o retroceder.

## 4. Propuesta por escenas y transiciones

Todas las escenas parten de **RF + geografía física actual**, debidamente identificadas. La tabla enumera lo adicional.

| Año o tramo | Contexto y persistencias | Énfasis y recurso recomendado | Evitar vacío y saturación |
|---|---|---|---|
| **1516** | Evidencia indígena temporalmente admisible; sin ciudades coloniales futuras | RG del estuario + ficha de Solís; FC no geográfica Atlántico → estuario | Encuadre marítimo regional y nombres físicos existentes; sin mancha colonial ni ruta inventada |
| **1527** | Contexto previo que siga siendo aplicable | EF de Sancti Spíritu en referencia de Gaboto; vínculo narrativo con Caboto | Explicar «referencia actual, no sitio exacto»; no dejarlo activo después de 1529 |
| **1550–1553** | Evidencia regional de cada asiento; antecedentes solo dentro de la secuencia | RG para Barco I–III; CI de referencia para Santiago desde 1553; secuencia temporal | Rótulos y río actual como orientación; sin flechas entre centros de encuadre |
| **1561–1565** | Santiago; Mendoza desde 1561; San Juan desde 1562; Ibatín desde 1565 | CI + SE de Tucumán solo cuando la sede esté sustentada | No usar Córdoba como sustituto de las fundaciones de Cuyo; no mostrar ciudades posteriores |
| **1776** | Ciudades vigentes en sus ubicaciones correspondientes | SE del virreinato y VI de dependencia disponible | Una sede principal y nombres secundarios bajo demanda; sin polígono virreinal |
| **1782–1784** | Ciudades persistentes | Diferenciar plan de 1782, reforma de 1783 e implantación desde 1784 | Sedes proyectadas con aro punteado; no presentar el plan como administración plenamente instalada |
| **1810** | Ciudades y organizaciones cuya fase continúe sustentada | IN de Mayo en Buenos Aires | El cambio institucional no colorea automáticamente todo el antiguo virreinato |
| **1812** | Ciudades anteriores, incluidas Jujuy, Salta y Tucumán | AC del Éxodo; BT contextual de Tucumán; IN de Rosario cuando se seleccione | Un acontecimiento en foco por vez; no convertir el centro de Tucumán en campo de batalla exacto |
| **1816** | Red urbana y organizaciones aplicables | IN/PA de la Casa Histórica; actos del Congreso separados por fecha | No deducir un perímetro nacional de la participación de diputados |
| **1817–1818** | Contexto urbano de Cuyo y localizaciones disponibles | AC de campaña en Mendoza; BT contextual de Maipú; esquema continental en ficha | Sin dibujar pasos andinos ni rutas al Perú inexistentes en datos geométricos |
| **1820–1821** | Ciudades; fases administrativas individualizadas | SE + VI de autonomías; IN del Pilar | Mostrar cambios por fecha; no encender todas las autonomías al comienzo de 1820 |
| **1852–1862** | Ciudades y sedes sustentadas | SE del Estado de Buenos Aires; IN de pactos; BT contextual de Pavón | Confederación sin punto donde falte sede integrada; sin inventar mapa binario de control |
| **1869** | Ciudades persistentes | CE + AT de 1869; diferencias semánticas en leyenda | Atribución retrospectiva visible; malla estadística bajo consulta, no obligatoriamente toda dibujada |
| **1880** | Ciudades; organizaciones y representaciones individualmente aplicables | AT parcial sustentada, SE o TX en faltantes; IN de capitalización | No arrastrar Chaco/Patagonia de 1869; distinguir enero de 1880, capitalización y escena 1880–1884 |
| **1982** | Geografía insular; referencias locales pertinentes y contexto autorizado | AC/BT por episodio; ficha para hechos sin localización integrada | No mantener todos los hechos de abril–junio simultáneamente; respetar supresiones geométricas |
| **2026** | RF; ciudades cuya continuidad quede explícitamente sustentada | Epílogo y posiciones oficiales fechadas como TX | No presentar el catálogo terminado en 1994 o el censo 2010 como estado político de 2026 |

La cobertura visual entre estas muestras debe seguir las mismas reglas. No hacen falta tratamientos exclusivos para cada año.

### Tratamiento de los intervalos menos cubiertos

| Tramo | Recurso dominante viable |
|---|---|
| 1516–1549 | Geografía, localizaciones regionales, evidencia localizada y esquemas no geográficos |
| 1550–1600 | Secuencias de asientos, ciudades y red institucional |
| 1601–1775 | Continuidad urbana, traslados y sedes sustentadas |
| 1776–1809 | Sedes, planes y relaciones institucionales |
| 1810–1861 | Ciudades, fases administrativas, conexiones y acontecimientos superpuestos |
| 1862–1994 | Representaciones por entidad, con atribuciones retrospectivas condicionadas |
| 1995–2026 | Referencia contemporánea, contexto sustentado y acontecimientos fechados; explicar el vacío administrativo del catálogo |

## 5. Soluciones a los ejemplos del autor

### Solís, 1516

El dato integrado identifica:

- origen general: **«Atlántico; salida por verificar»**;
- región: **estuario del Río de Solís/Plata**;
- `route: none`;
- ausencia de emplazamiento puntual validado.

Su procedencia está en [expediciones-documentadas.csv](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6R-fundaciones-traslados/expediciones-documentadas.csv) y en `history.expeditions` del acontecimiento.

**Propuesta implementable:** encuadre regional y pequeño esquema **«Atlántico → estuario del Plata · dirección general, no itinerario»**, asociado a la ficha. No necesita fingir una ruta georreferenciada.

Una flecha dibujada sobre el mapa requeriría antes metadatos de anclaje y alcance. No deben deducirse desembarco, costa seguida, salida concreta ni lugar de muerte.

### Clasificación de las expediciones existentes

| Registro | Representación prudente con lo integrado | Qué no está disponible |
|---|---|---|
| Solís 1516 | RG + FC entre nombres | Recorrido cartográfico |
| Magallanes 1520 | RG de San Julián + esquema de procedencia marítima | Track y anclaje exacto |
| Caboto/García 1526–1530 | Esquema de espacios nombrados y EF de Sancti Spíritu | Derrotero que permita seguir una línea fluvial histórica |
| Almagro 1535–1536 | Esquema Perú → sectores del NOA → Chile, rotulado como general | Itinerario y pasos |
| César 1528 | Ficha y referencia regional; sin flecha de destino | Origen/destino suficientemente cerrados para una conexión cartográfica |
| Rojas 1543–1546 | Esquema Cuzco → región del Tucumán, sin métrica | Track y secuencia espacial completa |
| Núñez del Prado 1550–1552 | Secuencia documental de asientos y procedencia textual | Ruta entre los Barcos |
| Aguirre 1552–1553 | Procedencia y cambio de autoridades en ficha; secuencia Barco/Santiago | Trayectoria y desplazamiento exacto de los asientos |

**Ninguna de estas ocho entradas habilita actualmente RD.** Una trayectoria aproximada TA también necesita fundamento espacial adicional; el adjetivo «aproximada» no lo reemplaza.

### Santiago y «Madre de Ciudades»

La solución adecuada ya tiene un antecedente integrado: **red institucional sin flechas**.

- Santiago funciona como referencia de la red.
- Mostrar únicamente ciudades existentes en la consulta.
- Activar los arcos al seleccionar la red o su escena.
- Mantener la advertencia: **la relación no acredita que cada expedición fundadora partiera de Santiago**.
- Dibujar cuatro conexiones disponibles.
- Mantener La Rioja en la lista, sin crear su punto ni su arco.
- No transformar el cambio Barco III/Santiago en una flecha geográfica.

### Batallas en ciudades existentes

Composición recomendada:

1. Punto de la ciudad en su ubicación aplicable.
2. Glifo de batalla ligeramente desplazado como **insignia gráfica**.
3. Llamada «referencia de la localidad; campo de batalla no localizado» cuando corresponda.
4. Un único rótulo urbano y una ficha del acontecimiento.
5. Al salir del episodio desaparece el énfasis militar; permanece la ciudad.

El desplazamiento del glifo se mide en pantalla. No indica una posición del combate respecto del centro urbano.

### 1869 → 1880

Aplicando el diagnóstico ya realizado:

- En 1869 las divisiones visibles son principalmente **atribuciones administrativas retrospectivas**, no la malla censal completa.
- El rechazo del marco completo puede ocultar grupos independientes.
- La cesión global de sedes desde 1862 agrava el vacío cuando no hay reemplazo.

**Solución visual:** permitir contexto por entidad, con el tipo de representación que cada una admita: atribución sustentada, sede, referencia o texto.

Que **20 de 22 grupos** pasen las condiciones temporales codificadas en enero de 1880 constituye una oportunidad técnica, **no una validación histórica de sus contornos**. No deben transportarse automáticamente.

Chaco, Patagonia, capitalización y los intervalos de 1884 deben conservar sus faltantes o incertidumbres. Las líneas compartidas también deben filtrarse: no sirve ocultar rellenos incompatibles y conservar todos sus bordes.

## 6. Matriz de las 303 unidades editoriales

### Cómo leerla

La matriz cubre **54 escenas + 144 acontecimientos + 7 episodios hijos + 36 puntos + 17 lugares + 26 párrafos + 3 símbolos + 4 fichas simbólicas + 3 culturales + 2 recursos + 1 epílogo + 6 componentes = 303 unidades**.

**Evidencia existente:**

- **S:** `frontend/public/data/narrative/story.json`, correcciones y asociaciones de escena.
- **E:** `frontend/public/data/narrative/eventos.json`, registro del ID, fuentes y ficha editorial asociada cuando exista.
- **P:** `frontend/public/data/narrative/camara.json`, punto del ID indicado.
- **T:** `frontend/content/territorios-historicos.base.json` y su salida integrada.
- **L:** `frontend/public/data/localizaciones/catalogo.json`, registro del lugar.
- **Y:** catálogo de símbolos y registros vinculados.
- **Q:** recurso integrado.
- **C:** archivos declarados por el componente.

En las filas de acontecimientos, **E siempre se refiere al mismo ID de la fila**. En escenas, S incluye sus `eventKeys`; no autoriza objetos independientes por mera pertenencia narrativa.

**Certeza espacial:**

- **s:** escala de sitio respaldada; no precisión del punto del acto.
- **c:** referencia contextual actual.
- **r:** localización regional; sin extensión acreditada.
- **l:** relación o sede institucional; sin delimitación territorial.
- **g:** reconstrucción censal retrospectiva.
- **0:** sin representación espacial propia justificada.
- **mixta:** depende de los objetos asociados.

No son aprobaciones ni grados generales de verdad histórica.

**Vigencia visual:**

- **h:** énfasis del acontecimiento o escena en la fecha/rango indicado.
- **vT:** fase y ubicación según T y la consulta común.
- **sel:** solo como referencia vinculada a una selección pertinente.
- **→?:** continuidad que necesita clasificación explícita; no significa «hasta hoy».
- Los años abreviados **no sustituyen las precisiones y reservas originales**.

**Condición de implementación:**

- **a:** realizable con evidencia y anclas actuales; trabajo de presentación.
- **t:** necesita la consulta/motor común de E19-P.
- **m:** necesita completar o normalizar metadatos con evidencia ya integrada.
- **f:** requiere evidencia espacial o fuentes adicionales; queda pendiente.
- **b:** restricción vigente; no promover.

Capas: **0** referencia; **1** territorial; **2** relaciones; **3** ciudades/sedes/sitios; **4** acontecimientos; **F** ficha o diagrama no geográfico. Las composiciones se indican como **mix**.

Todas las filas están sujetas además a las compuertas públicas. **`a` no equivale a «publicable».**

### 6.1 Escenas — 54

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| scene:s01 | RF + PA admisibles; sin manchas étnicas. S,L | mixta | h período amplio; períodos L | mix/P1 | a,t |
| scene:qc-solis | RG + FC en ficha. S,E | r | h1516 | 4,F/P0 | a,m |
| scene:qc-san-julian | RG de escala marítima. S,E | r | h1520 | 4/P0 | a,m |
| scene:qc-caboto | Esquema regional + EF cuando corresponda. S,E,T | r,c | h1526–1530 | mix/P0 | t,m |
| scene:s02 | EF Sancti Spíritu + contexto físico. S,E,P,T | c | h1527; v1527–1529 | 3,4/P0 | t |
| scene:qc-concesiones | TX institucional + RG de expediciones. S,E | r,l | h1534–1536 | F,4/P0 | a,m |
| scene:qc-peru | TX/diagrama institucional; cámara regional. S,E | l | h1542–1548 | F/P0 | a |
| scene:qc-entradas | RG + esquema de procedencia. S,E | r | h1543–1546 | 4,F/P0 | a,m |
| scene:s03 | RG Barco I; secuencia temporal. S,L,T | r | h1550 | 3/P0 | a,t |
| scene:qc-barco-ii | RG Barco II; sin arco entre centros. S,L,T | r | h1551 | 3/P0 | a,t |
| scene:qc-barco-iii | RG Barco III; río actual identificado. S,L,T | r | h1552 | 3/P0 | a,t |
| scene:qc-santiago | CI contextual + RG del acto. S,L,P,T | c,r | h1553; CI1553→? | 3,4/P0 | t,m |
| scene:s04 | CI Mendoza/San Juan; Santiago previo. S,E,P,T | c | h1561–1562; vT | 3,4/P0 | t,m |
| scene:qc-tucuman | SE inicial condicionada + ciudades. S,E,T | l,c | h1563; sede por verificar | 3,4/P0 | t,m |
| scene:qc-ibatin | CI/PA Ibatín + RE seleccionada. S,E,L,T | s,l | h1565; ubicación1565–1685 | 2,3,4/P0 | t |
| scene:qc-cordoba | CI Córdoba y Santa Fe la Vieja. S,E,P,T | c,s | h1573; vT | 3,4/P0 | t,m |
| scene:qc-red-norte | CI + RE sin flechas. S,E,T | c,l | h1580–1593; vT | 2,3/P0 | t,m |
| scene:qc-gobernaciones | SE disponible + diagrama de división. S,E,T | l | h1617; vT | 2,3,F/P0 | t,m |
| scene:qc-santa-fe-traslado | TR; dos ubicaciones, una ciudad. S,E,T | s,c | h1651–1660 | 2,3/P0 | t |
| scene:qc-ibatin-traslado | TR Ibatín/La Toma. S,E,T | s,c | h1685, precisión anual | 2,3/P0 | t |
| scene:s05 | CI + SE del virreinato; VI disponible. S,E,T | c,l | h1776–1784; fases separadas | 2,3,4/P0 | t,m |
| scene:qc-intendencias | SE; distinguir planes. S,E,T | l | h1782; vT | 3,4/P0 | t,m |
| scene:qc-reforma-intendencias | SE + VI/diagrama de reforma. S,E,T | l | h1783–1784; vT | 2,3,4/P0 | t,m |
| scene:s06 | CI + AC/IN en Buenos Aires. S,E,P,T | c | h1806–1810 | 3,4/P0 | t,m |
| scene:s07 | CI + AC/BT/IN por episodio. S,E,P,T | c,r | h1810–1815; selección fechada | 3,4/P0 | t,m |
| scene:qc-provincias-revolucion | SE + VI de separaciones. S,E,T | l | h1813–1815; vT | 2,3/P0 | t,m |
| scene:s08 | CI + PA/IN Congreso; AC campaña. S,E,P,T | s,c | h1816–1818 por episodio | 3,4/P0 | t,m |
| scene:s09 | TX/Y; sin mapa territorial de símbolos. S,Y | 0 | actos fechados1816–2010 | F/P2 | a |
| scene:s10 | CI + IN del Pilar; TX de normas sin ancla. S,E,P,T | c,l | h1820–1825; antecedente1815 | 3,4,F/P0 | t,m |
| scene:qc-autonomias | SE + VI; faltantes en lista. S,E,T | l | h1820–1821; vT | 2,3/P0 | t,m |
| scene:s11 | CI + IN; SE disponible; documento aparte. S,E,T,Q | c,l | h1831–1853 por episodio | 3,4,F/P0 | t,m |
| scene:qc-jujuy | CI + SE/VI Salta–Jujuy. S,E,T | c,l | h1834; vT | 2,3,4/P0 | t,m |
| scene:s12 | CI + IN/BT contextual; RG Paraguay. S,E,P,T | c,r | h1859–1865 por episodio | 3,4/P0 | t,m |
| scene:qc-estados | SE Buenos Aires; TX de sedes faltantes. S,E,T | l | h1854–1858 | 3,F/P0 | t,m |
| scene:qc-reforma-1860 | SE/IN de cambio constitucional. S,E,T | l | h1860; no frontera instantánea | 3,4/P0 | t,m |
| scene:qc-antes-censo | CI + TX jurídico; sin áreas derivadas de normas. S,E,T | c,0 | h1862–1869 | 3,F/P0 | t |
| scene:s13 | RT; conservar restricción. S | 0 | revisión existente | F/P2 | b |
| scene:s14 | AT sustentada por entidad + CI + IN. S,E,T,C | g,c | consulta explícita1880/1884 | 1,3,4/P0 | t,m |
| scene:s15 | CI + TX del tratado; AT solo aplicable. S,E,C | c,g | h1881–1884 y fases admitidas | 1,3,F/P0 | t,m |
| scene:s16 | CI + TX de normas; AT condicionada. S,E,C | c,g | h1951–1957; retención intacta | 1,3,F/P0 | t,b |
| scene:s17 | RF + CI permitidas + TX normativo. S,E,C | mixta | h1990–2009 por acto | mix/P0 | t,m,b |
| scene:malvinas-01 | RF insular y nombres físicos. S,P | r | referencia contemporánea | 0/P1 | a |
| scene:s18 | AC contextuales por episodio. S,E,P | c,r | h1764–1831, sin ocupación uniforme | 4/P0 | t,m |
| scene:malvinas-02 | AC Puerto Soledad/Egmont según fecha. S,E,P | c | h1764–1774 | 4/P0 | t |
| scene:malvinas-03 | AC contextual + TX normativo. S,E,P | c,0 | h1811–1829 | 4,F/P0 | t,m |
| scene:s19 | AC contextual; secuencia fechada. S,E,P | c | h2–22/01/1833 | 4/P0 | t |
| scene:malvinas-04 | AC por episodio; TX de1841 si no hay ancla. S,E,P | c,0 | h1833 y episodio1841 | 4,F/P0 | t,m |
| scene:s20 | Contexto insular + AC/TX por episodio. S,E,P | mixta | h1960–2026; p1983 retenido | 4,F/P0 | t,m,b |
| scene:malvinas-05 | TX diplomático; geografía como contexto. S,E | 0 | h1960–1976 | F/P0 | a,t |
| scene:malvinas-06 | AC contextual Stanley + TX ONU. S,E,P | c | h2–3/04/1982 | 4,F/P0 | t |
| scene:malvinas-07 | AC/BT donde hay ancla; TX en faltantes. S,E,P | c,r | h3/04–14/06/1982 por episodio | 4,F/P0 | t,m |
| scene:malvinas-08 | AC de rendición + TX posterior. S,E,P | c,0 | h14/06/1982–2021 por acto | 4,F/P0 | t |
| scene:malvinas-09 | TX diplomático y normativo. S,E | 0 | h1989–2024 por acto | F/P0 | a,t |
| scene:malvinas-10 | RF + TX de posiciones fechadas. S,E | r,0 | h2026 | 0,F/P0 | a |

### 6.2 Acontecimientos — 144

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| event:5D:ordenanza-intendentes-1782 | SE de entidades localizadas; plan diferenciado. E,T | l | h1782; fases vT | 3,4/P0 | t,m |
| event:5D:pacto-pilar-1820 | IN en referencia de Pilar. E,P:pilar | c | h23/02/1820 | 4/P0 | a |
| event:5D:tratado-cuadrilatero-1822 | TX; relación no geográfica entre partes. E | 0,l | h25/01/1822 | F/P0 | a,m |
| event:5D:ley-fundamental-1825 | TX; sin área nacional derivada. E | 0 | h23/01/1825 | F/P0 | a |
| event:5D:acuerdo-san-nicolas-1852 | IN en San Nicolás contextual. E,P | c | h31/05/1852 | 4/P0 | a |
| event:5D:constitucion-1853 | IN en Santa Fe; organización aparte. E,P,T | c,l | h01/05/1853; fases vT | 3,4/P0 | t,m |
| event:5D:pacto-flores-1859 | IN contextual; relación institucional en ficha. E,P:flores | c,l | hnov1859, reserva original | 4,F/P0 | a,m |
| event:5D:ley-28-1862 | TX jurídico; sin perímetro deducido. E | 0 | h13/10/1862 | F/P0 | a |
| event:ret:ley-947-1878 | RT; ninguna frontera o campaña promovida. E | 0 | retención; fecha original | F/P2 | b |
| event:5D:ley-1532-1884 | TX/IN no localizado; estados por separado. E,C | 0 | h16/10/1884; conflicto preservado | F/P0 | a,t |
| event:ret:ley-14037-1951 | RT. E | 0 | retención1951 | F/P2 | b |
| event:5D:ley-14408-1955 | TX normativo; transición separada. E,C | 0 | h1955, reserva de fecha | F/P0 | a,t |
| event:ret:ley-23775-1990 | RT. E | 0 | retención1990 | F/P2 | b |
| event:6C:precolonial-diversity | RG textual + PA admisibles, sin fronteras étnicas. E,L | r | período amplio; evidencia L | F,3/P1 | a,t |
| event:6C:sancti-spiritu-1527 | EF contextual de Gaboto. E,P,T | c | h1527; v1527–1529 | 3,4/P0 | t |
| event:6C:buenos-aires-1536 | TX/RG verbal; sin pin. E,T | r | h1536; abandono sin fecha inventada | F/P0 | a; f para sitio |
| event:6C:el-barco-1550 | RG + secuencia; sin flecha. E,L,T | r | h1550; fase vT | 3,4/P0 | t |
| event:6C:santiago-del-estero-1553 | CI contextual + RG del acto. E,P,L,T | c,r | h1553; CI1553→? | 3,4/P0 | t,m |
| event:6C:santa-fe-1573 | CI/PA Cayastá; TR posterior separado. E,P,T | s,c | h1573; ubicaciones vT | 3,4/P0 | t |
| event:6C:mendoza-1561 | CI contextual, sin solar exacto. E,P,T | c | h1561; CI1561→? | 3,4/P0 | t,m |
| event:6C:san-juan-1562 | CI contextual; traslado no reconstruido. E,P,T | c | h1562; CI1562→? | 3,4/P0 | t,m |
| event:6C:tucuman-ibatín-1565 | CI en referencia patrimonial de Ibatín. E,L,T | s | h1565; ubicación1565–1685 | 3,4/P0 | t |
| event:6C:cordoba-1573 | CI contextual; actos separados en ficha. E,P,T | c | h1573; CI1573→? | 3,4/P0 | t,m |
| event:6C:salta-1582 | CI contextual; alternativa cronológica visible. E,P,T | c | h1582 con reserva; CI→? | 3,4/P0 | t,m |
| event:6C:corrientes-1588 | CI contextual. E,P,T | c | h1588; CI1588→? | 3,4/P0 | t,m |
| event:6C:jujuy-1593 | CI contextual; sin fijar sitio de Nieva. E,P,T | c | h1593 con reserva; CI→? | 3,4/P0 | t,m |
| event:6C:virreinato-1776 | SE Buenos Aires + VI disponible. E,T | l | h1776/1777; continuidad por completar | 2,3,4/P0 | t,m |
| event:6C:intendencias-1782-1784 | Diagrama de fases + SE disponibles. E,T | l | h1782–1784 | 3,F/P0 | t,m |
| event:6D:6d-invasiones-britanicas-1806 | AC militar contextual Buenos Aires. E,P | c | h25/06–12/08/1806 | 4/P0 | a,m |
| event:6D:6d-defensa-buenos-aires-1807 | AC militar contextual Buenos Aires. E,P | c | h05–07/07/1807 | 4/P0 | a,m |
| event:6D:h04-mayo | IN Buenos Aires; SE/fases aparte. E,P,T | c,l | h25/05/1810 | 3,4/P0 | t,m |
| event:6D:h07-exodo | AC Jujuy; desplazamiento en ficha. E,P | c | h23/08/1812 | 4,F/P0 | a; m para conexión |
| event:6D:h08-tucuman | BT contextual sobre CI Tucumán. E,P,T | c | h24/09/1812 | 3,4/P0 | t,m |
| event:6D:h10-san-lorenzo | BT asociado a localidad actual. E,P | c | h03/02/1813 | 4/P0 | a,m |
| event:6D:h11-salta | BT contextual sobre CI Salta. E,P,T | c | h20/02/1813 | 3,4/P0 | t,m |
| event:6D:h12-reveses | RG Alto Perú; sin campos de batalla deducidos. E,P:bolivia | r | h1813 | 4,F/P0 | a |
| event:6F:bandera-belgrano-rosario-1812 | IN Rosario; ficha simbólica sin diseño inventado. E,P,Y | c | h27/02/1812 | 4,F/P0 | a |
| event:6F:sello-asamblea-1813 | TX/Y; sin pin nuevo. E,Y | 0 | h12/03/1813 | F/P0 | a |
| event:6F:himno-asamblea-1813 | TX/Y; sin pin ni audio nuevo. E,Y | 0 | h11/05/1813 | F/P0 | a |
| event:6D:h16-congreso | IN/PA Casa Histórica. E,P | s | h24/03/1816 | 4/P0 | a |
| event:6D:h17-independencia | IN/PA Casa Histórica; sin perímetro nacional. E,P | s | h09/07/1816 | 4/P0 | a |
| event:6D:h19-andes | AC Mendoza + esquema continental en ficha. E,P | c | h1817 | 4,F/P0 | a,m; f para ruta |
| event:6D:h20-maipu | BT junto a referencia de Maipú. E,P | c | h05/04/1818 | 4/P0 | a,m |
| event:6F:bandera-1816-consagracion | IN Casa Histórica; Y relacionado. E,P,Y | s | h20/07/1816 | 4,F/P0 | a |
| event:6D:h22-autonomias | IN Santiago + SE/VI de fases. E,P,T | c,l | h1820; vT | 2,3,4/P0 | t,m |
| event:6D:h14-proyectos-federales | TX; sin mapa de adhesiones deducido. E | 0 | h1815 | F/P0 | a |
| event:6D:h25-pacto-federal | IN Santa Fe; diagrama de partes. E,P,T | c,l | h04/01/1831; adhesiones separadas | 4,F/P0 | a,m |
| event:6D:h28-dos-organizaciones | SE/IN Buenos Aires; contraparte en ficha. E,P,T | c,l | hsep1852; fase1852–1860 | 3,4,F/P0 | t,m |
| event:6D:h30-pavon-mitre | BT contextual Rueda; consecuencias aparte. E,P | c | h17/09/1861 | 4/P0 | a,m |
| event:6D:h31-paraguay | RG del teatro regional. E,P:paraguay | r | h1865; no ruta permanente | 4,F/P0 | a |
| event:6D:h32-conquista | RT; sin flechas o áreas nuevas. E | 0 | retención | F/P2 | b |
| event:6D:h34-chile | TX del tratado; sin línea fronteriza nueva. E | 0 | h1881 | F/P0 | a; f para límite |
| event:6D:h33-capital | IN Buenos Aires + transición administrativa. E,P,C | c | h20/09/1880; incertidumbre efectiva | 4/P0 | t,m |
| event:6F:tierra-del-fuego-territorio-1957 | TX; fase administrativa separada. E,C | 0 | h28/02/1957 | F/P0 | a,t |
| event:6E:p2009 | TX normativo; no área deducida. E | 0 | h18/11/2009 | F/P0 | a |
| event:6E:h1764 | AC contextual Puerto Soledad. E,P | c | h1764 | 4/P0 | a |
| event:6E:h1765 | RG archipiélago + ficha. E,P:malvinas | r | h1765 | 4,F/P0 | a |
| event:6E:h1766 | AC contextual Egmont. E,P | c | h1766 | 4/P0 | a |
| event:6E:h1767 | AC contextual Puerto Soledad. E,P | c | h1767 | 4/P0 | a |
| event:6E:h1770 | AC contextual Egmont. E,P | c | h1770 | 4/P0 | a |
| event:6E:h1771 | AC contextual Egmont. E,P | c | h1771 | 4/P0 | a |
| event:6E:h1774 | AC contextual Egmont; retirada en ficha. E,P | c | h1774 | 4/P0 | a |
| event:6E:h1811 | AC contextual Puerto Soledad. E,P | c | h1811 | 4/P0 | a |
| event:6E:h1820 | AC contextual Puerto Soledad; acto/reivindicación distinguidos. E,P | c | h1820 | 4/P0 | a |
| event:6E:h1829 | IN contextual según cobertura; norma en ficha. E,P | c | h10/06/1829 | 4,F/P0 | a |
| event:6E:h1831 | AC Puerto Soledad; sin trayectoria naval inventada. E,P | c | h1831 | 4/P0 | a |
| event:6E:h1833-02 | AC Puerto Soledad. E,P | c | h02/01/1833 | 4/P0 | a |
| event:6E:h1833-03 | AC Puerto Soledad. E,P | c | h03/01/1833 | 4/P0 | a |
| event:6E:h1833-16 | AC contextual Buenos Aires; procedencia en ficha. E,P | c | h16/01/1833 | 4,F/P0 | a |
| event:6E:h1833-protesta | IN contextual Buenos Aires. E,P | c | h22/01/1833 | 4/P0 | a |
| event:6E:h1841 | TX; sin sede localizada añadida. E | 0 | h1841 | F/P0 | a; m/f para ancla |
| event:6E:d1965 | TX internacional; sin pin en Argentina. E | 0 | h16/12/1965 | F/P0 | a |
| event:6E:g0402 | AC contextual Stanley; no pin de desembarco exacto. E,P | c | h02/04/1982 | 4/P0 | a,m |
| event:6E:g0502 | TX/RG verbal al sur de Malvinas; sin punto naval. E | r | h02/05/1982 | F/P0 | a; f para sitio |
| event:6E:g0614 | AC contextual Stanley. E,P | c | h14/06/1982 | 4/P0 | a |
| event:6E:p1982 | TX de consecuencias; sin marcador nacional genérico. E | 0 | h1982 | F/P0 | a |
| event:6E:p1983 | RT. E | 0 | retención | F/P2 | b |
| event:6E:p1989 | TX diplomático. E | 0 | h19/10/1989 | F/P0 | a |
| event:6E:p2016 | TX humanitario; no punto del cementerio desde Darwin. E | 0 | hdic2016 | F/P0 | a |
| event:6E:p2021 | TX humanitario; mantener distinción pueblo/cementerio. E | 0 | h08/11/2021 | F/P0 | a |
| event:6E:p2024 | TX diplomático. E | 0 | h24/09/2024 | F/P0 | a |
| event:6E:d1960 | TX internacional. E | 0 | h14/12/1960 | F/P0 | a |
| event:6E:d1966 | TX diplomático. E | 0 | h1966 | F/P0 | a |
| event:6E:d1971 | TX de comunicaciones; esquema no geográfico opcional. E | 0,l | h01/07/1971 | F/P0 | a,m |
| event:6E:d1973 | TX internacional. E | 0 | h14/12/1973 | F/P0 | a |
| event:6E:d1976 | TX internacional. E | 0 | h01/12/1976 | F/P0 | a |
| event:6E:g0403-onu | TX internacional. E | 0 | h03/04/1982 | F/P0 | a |
| event:6E:g0403-georgias | AC contextual Grytviken. E,P | c | h03–04/04/1982 | 4/P0 | a,m |
| event:6E:g0504 | TX; sin posición del buque deducida. E | 0 | h04/05/1982 | F/P0 | a; f para sitio |
| event:6E:g0521 | AC militar en referencia de bahía San Carlos. E,P | c | h21/05/1982 | 4/P0 | a,m |
| event:6E:g0528 | BT contextual Goose Green/Darwin; un episodio. E,P | c | h28–29/05/1982 | 4/P0 | a,m |
| event:6E:g0608 | TX de Fitzroy; sin coordenada integrada. E | 0 | h08/06/1982 | F/P0 | a; f para ancla |
| event:6E:g0611 | RG verbal de alturas próximas; sin puntos de montes. E | r | h11–14/06/1982 | F/P0 | a; f para sitios |
| event:6E:g0405 | TX de desplazamiento naval; sin ruta. E | 0 | h05/04/1982 | F/P0 | a; m/f para esquema |
| event:6E:g0425 | TX; no sustituir King Edward Point por Grytviken. E | 0 | h25/04/1982 | F/P0 | a; f para ancla |
| event:6E:g0501 | RG verbal + TX; sin ejes de ataque. E | r | h01/05/1982 | F/P0 | a |
| event:6E:g0526 | TX internacional. E | 0 | h26/05/1982 | F/P0 | a |
| event:6E:p1982-onu | TX internacional. E | 0 | h04/11/1982 | F/P0 | a |
| event:6E:p1990 | TX diplomático. E | 0 | h15/02/1990 | F/P0 | a |
| event:6E:p1999 | TX diplomático; comunicaciones sin ruta. E | 0 | h14/07/1999 | F/P0 | a |
| event:6E:p1990-provincia | TX normativo; dependencia retenida no sorteada. E | 0 | h10/05/1990 | F/P0 | a,b |
| event:6E:p1994 | TX de reivindicación normativa. E | 0 | h1994 | F/P0 | a |
| event:6E:p2013 | TX de hecho y posiciones; RF insular de contexto. E | 0 | h10–11/03/2013 | F/P0 | a |
| event:6E:p2026-ar | TX de posición oficial fechada. E | 0 | h03/01/2026 | F/P0 | a |
| event:6E:p2026-uk | TX de posición oficial fechada. E | 0 | h15/09/2026 | F/P0 | a |
| event:6R:gobernacion-tucuman-1563 | SE inicial condicionada; dependencia en ficha. E,T | l | h1563; sede incompleta | 3,F/P0 | t,m |
| event:6C:buenos-aires-1580 | CI contextual independiente del asiento1536. E,P,T | c | h1580; CI1580→? | 3,4/P0 | t,m |
| event:6R:la-rioja-1591 | TX; miembro de red sin punto. E,T | 0,l | h1591; continuidad por completar | F/P0 | a; f para punto |
| event:6R:solis-estuario-1516 | RG + FC en ficha. E:6R:R14 | r | h1516 | 4,F/P0 | a,m |
| event:6R:caboto-garcia-1526-1530 | Esquema regional; EF aparte. E,T | r | h1526–1530 | F,3/P0 | t,m |
| event:6R:magallanes-san-julian-1520 | RG + procedencia marítima en ficha. E | r | h1520; intervalo original | 4,F/P0 | a,m |
| event:6R:almagro-noa-1535-1536 | FC entre regiones nombradas, fuera de métrica. E | r | h1535–1536 | F/P0 | a,m |
| event:6R:rojas-entrada-1543-1546 | FC Cuzco–Tucumán en ficha. E | r | h1543–1546 | F/P0 | a,m |
| event:6R:barco-ii-1551 | RG + secuencia temporal, sin flecha. E,L,T | r | h1551; fase vT | 3,4/P0 | t |
| event:6R:barco-iii-1552 | RG + secuencia temporal, sin flecha. E,L,T | r | h1552; fase vT | 3,4/P0 | t |
| event:6S:T02 | TX de concesión; sin banda territorial. E | 0,l | h1534 | F/P0 | a |
| event:6S:T01 | TX de concesión; sin polígono deducido. E | 0,l | h21/05/1534 | F/P0 | a |
| event:6S:T03 | TX institucional; sede sin punto integrado. E,T | l | h1541 | F/P0 | a; f para sede |
| event:6S:T04 | TX institucional; Lima sin punto integrado. E,T | l | h20/11/1542 | F/P0 | a; f para sede |
| event:6S:T05 | TX de confirmación; sin área nueva. E | 0,l | h1548 | F/P0 | a |
| event:6S:T07 | SE Buenos Aires + diagrama de división. E,T | l | h1617; fases vT | 3,F/P0 | t,m |
| event:6S:T10 | SE reformadas; planes anteriores diferenciados. E,T | l | h05/08/1783; implantación aparte | 3,F/P0 | t,m |
| event:6S:T13 | VI Córdoba–Cuyo/Mendoza. E,T | l | h29/11/1813; fases vT | 2,3/P0 | t,m |
| event:6S:T14 | VI disponible Buenos Aires–Corrientes; ER en ficha. E,T | l | h10/09/1814, reserva original | 2,3,F/P0 | t,m |
| event:6S:T15 | VI Salta–Tucumán. E,T | l | h08/10/1814; fases vT | 2,3/P0 | t,m |
| event:6S:T16 | VI Buenos Aires–Santa Fe. E,T | l | h1815; fases vT | 2,3/P0 | t,m |
| event:6S:T17 | SE Buenos Aires; sucesión en mismo anclaje. E,T | l | h1820; fase vT | 3/P0 | t,m |
| event:6S:T22 | SE Córdoba; cambio institucional sin arco de longitud cero. E,T | l | h1820; fase vT | 3/P0 | t,m |
| event:6S:T24 | SE República del Tucumán; ER en ficha. E,T | l | h1820–1821; alcance condicionado | 3,F/P0 | t,m |
| event:6S:T18 | TX San Luis; Cuyo como contexto disponible. E,T | l | h26/02/1820 | F/P0 | a; f para sede |
| event:6S:T20 | SE Mendoza; cambio de fase. E,T | l | hmar1820 | 3/P0 | t,m |
| event:6S:T19 | VI Cuyo–San Juan. E,T | l | h01/03/1820 | 2,3/P0 | t,m |
| event:6S:T21 | TX La Rioja; sin sede inventada. E,T | l | h01/03/1820 | F/P0 | a; f para sede |
| event:6S:T23 | VI Tucumán–Santiago. E,T | l | habr1820, fecha convencional reservada | 2,3/P0 | t,m |
| event:6S:T25 | SE Tucumán residual + TX Catamarca. E,T | l | h25/08/1821; fases vT | 3,F/P0 | t,m |
| event:6S:T27 | VI Salta–Jujuy. E,T | l | h18/11/1834, reservas originales | 2,3/P0 | t,m |
| event:6S:T31 | SE/IN Estado de Buenos Aires. E,T | l | h1854; fase1852–1860 | 3,4/P0 | t,m |
| event:6S:T30 | TX de federalización; sin punto de Paraná. E,T | l | h24/03/1854; fase1854–1858 | F/P0 | a; f para sede |
| event:6S:T32 | TX de cese; no desaparición de Entre Ríos. E,T | l | h29/09/1858 | F/P0 | a,t |
| event:6S:T34 | SE/IN de cambio constitucional en Buenos Aires. E,T | l | h1860; sin fijar control instantáneo | 3,4/P0 | t,m |
| event:6S:T36 | TX de plan legal; sin avance espacial animado. E | 0 | h13/08/1867 | F/P0 | a |
| event:6S:T37 | TX de propuesta no vigente; sin límites dibujados. E | 0 | h1869 | F/P0 | a |
| event:6R:ibatín-to-la-toma-1685 | TR con extremos de T; no itinerario. E,T | s,c | h1685; transición anual | 2,3/P0 | t |
| event:6R:santa-fe-old-to-current | TR; coexistencia de ubicaciones. E,T | s,c | h1651–1660 | 2,3/P0 | t |

### 6.3 Episodios hijos — 7

No deben producir un segundo marcador cuando ya representan el mismo acontecimiento seleccionado.

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| child:6D:h08-tucuman:b-tucuman | BT del padre, compartiendo ancla contextual. E,P:tucuman | c | h24/09/1812 | 4/P0 | m |
| child:6D:h10-san-lorenzo:b-san-lorenzo | BT del padre, referencia de localidad. E,P:san-lorenzo | c | h03/02/1813 | 4/P0 | m |
| child:6D:h11-salta:b-salta | BT del padre sobre contexto urbano. E,P:salta | c | h20/02/1813 | 4/P0 | t,m |
| child:6D:h19-andes:b-chacabuco | TX; sin punto cartográfico integrado del combate. E | 0 | h12/02/1817 | F/P0 | a; f para sitio |
| child:6D:h20-maipu:b-cancha-rayada | TX; no reutilizar el punto de Maipú. E | 0 | h19/03/1818 | F/P0 | a; f para sitio |
| child:6D:h20-maipu:b-maipu | BT del padre junto a referencia de Maipú. E,P | c | h05/04/1818 | 4/P0 | m |
| child:6D:h30-pavon-mitre:b-pavon | BT del padre junto a referencia de Rueda. E,P | c | h17/09/1861 | 4/P0 | m |

### 6.4 Puntos — 36

Un punto del catálogo no tiene, por sí mismo, vigencia como ciudad histórica. Debe vincularse con una entidad, ubicación o acontecimiento.

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| point:gaboto | Referencia contextual para EF Sancti Spíritu. P,T | c | sel; EF1527–1529 | 3/P1 | t |
| point:santiago | CI/SE según vínculo; no solar1553. P,T | c | CI1553→?; sede por fase | 3/P1 | t,m |
| point:cordoba | CI/SE; no sustituto de Cuyo. P,T | c | CI1573→? | 3/P1 | t,m |
| point:mendoza | CI/SE y AC de campaña. P,T | c | CI1561→?; sel1817 | 3/P1 | t,m |
| point:san-juan | CI/SE; no sitio fundacional exacto. P,T | c | CI1562→? | 3/P1 | t,m |
| point:salta | CI/SE + BT contextual. P,T | c | CI1582→? con reserva | 3/P1 | t,m |
| point:corrientes | CI/SE contextual. P,T | c | CI1588→? | 3/P1 | t,m |
| point:jujuy | CI/SE y AC contextual. P,T | c | CI1593→? | 3/P1 | t,m |
| point:tucuman | CI de ubicación posterior; SE/BT contextual. P,T | c | ubicación desde1685; continuidad→? | 3/P1 | t,m |
| point:rosario | IN del acontecimiento asociado. P,E | c | sel1812; sin continuidad urbana deducida | 4/P0 | a |
| point:san-lorenzo | BT contextual de localidad. P,E | c | sel1813 | 4/P0 | a,m |
| point:pilar | IN contextual del tratado. P,E | c | sel1820 | 4/P0 | a |
| point:santa-fe | CI de nueva ubicación; SE/IN. P,T | c | ubicación desde1651; transición hasta1660 | 3/P1 | t,m |
| point:san-nicolas | IN contextual del acuerdo. P,E | c | sel1852 | 4/P0 | a |
| point:buenos-aires | CI desde1580; SE/AC según fase. P,T | c | CI1580→?; no asiento1536 | 3/P1 | t,m |
| point:flores | IN contextual del pacto. P,E | c | sel1859 | 4/P0 | a |
| point:ushuaia | Referencia actual de selección pertinente. P | c | sel; no origen urbano deducido | 3/P2 | a,m |
| point:rueda | Referencia contextual de Pavón. P,E | c | sel1861 | 4/P0 | a,m |
| point:argentina | RF/encuadre; sin pin histórico nacional. P | r | referencia actual identificada | 0/P1 | a |
| point:patagonia | RG nominal; sin área de control. P | r | sel; no continuidad política inferida | 0,4/P2 | a |
| point:pampas | RG nominal; respetar contenidos retenidos. P | r | sel autorizada | 0/P2 | a,b |
| point:bolivia | Orientación actual del Alto Perú; RG. P | r | sel pertinente | 0/P2 | a |
| point:paraguay | RG del teatro regional. P,E | r | sel1865 u otra asociación explícita | 4/P2 | a |
| point:maipu-chile | BT contextual; no campo de batalla exacto. P,E | c | sel1818 | 4/P0 | a,m |
| point:malvinas | RF/RG del archipiélago. P | r | referencia; episodios por selección | 0/P1 | a |
| point:puerto-soledad | AC contextual según episodio. P,E | c | sel; sin permanencia urbana deducida | 4/P0 | a |
| point:egmont | AC contextual de ruinas/topónimo. P,E | c | sel; sin localización histórica exacta | 4/P0 | a |
| point:stanley | AC contextual de localidad. P,E | c | sel; no desembarco exacto | 4/P0 | a |
| point:san-carlos | AC contextual de bahía. P,E | c | sel1982 | 4/P0 | a |
| point:darwin | Referencia del pueblo; nunca cementerio. P,E | c | sel pertinente | 4/P1 | a |
| point:goose-green | BT/AC contextual de localidad. P,E | c | sel1982 | 4/P0 | a,m |
| point:grytviken | AC contextual de localidad. P,E | c | sel1982; no King Edward Point | 4/P0 | a |
| point:georgia | RF/RG insular. P | r | referencia actual/sel | 0/P2 | a |
| point:sandwich | RF/RG insular. P | r | referencia actual/sel | 0/P2 | a |
| point:casa-tucuman | PA/IN de sede documentada. P,E | s | sel1816; sitio patrimonial separado | 3,4/P0 | a |
| point:santa-fe-vieja | CI/PA de asiento anterior. P,T | s | ciudad1573–1660; PA opcional después | 3/P1 | t |

### 6.5 Lugares — 17

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| place:lugar-barco-i | RG; referencias actuales identificadas. L,T | r | h1550; antecedente solo secuencia | 3/P0 | a,t |
| place:lugar-barco-ii | RG Valle Calchaquí; sin sitio hipotético. L,T | r | h1551; antecedente solo secuencia | 3/P0 | a,t |
| place:lugar-barco-iii | RG entorno del Dulce; cauce actual rotulado. L,T | r | h1552; antecedente solo secuencia | 3/P0 | a,t |
| place:lugar-santiago-1553 | RG del acto + CI contextual vinculada. L,T | r,c | h1553; continuidad CI separada | 3/P0 | t,m |
| place:lugar-ind-tastil | PA general solo en exploración. L | s | período propio sin verificar | 3/P2 | a; m para activación temporal |
| place:lugar-ind-ranchillos | PA general solo en exploración. L | s | período propio sin verificar | 3/P2 | a; m para activación temporal |
| place:lugar-ind-ciudacita | PA general solo en exploración. L | s | período propio sin verificar | 3/P2 | a; m para activación temporal |
| place:lugar-ind-pucara-aconquija | PA general solo en exploración. L | s | período propio sin verificar | 3/P2 | a; m para activación temporal |
| place:lugar-ind-llullaillaco | PA general, con cautelas patrimoniales. L | s | período propio sin verificar | 3/P2 | a; m para activación temporal |
| place:lugar-ind-cueva-manos | PA exploratorio; no resolver cronología por estilo. L | s | cronología retenida en registro | 3/P2 | a,b |
| place:lugar-ind-san-ignacio-mini | PA de evidencia material; no territorio guaraní. L | s | marco documental1601–1800 | 3/P2 | t |
| place:lugar-ind-santa-ana | PA de evidencia material; no jurisdicción misional. L | s | marco documental1601–1800 | 3/P2 | t |
| place:lugar-ind-arroyo-seco-2 | TX; coordenada protegida. L | 0 | escalas14C_BP/cal_BP conservadas | F/P2 | b |
| place:lugar-ind-pucara-tilcara | PA general por fases verificadas. L | s | fases ca.1100–1536; sin afirmar fin de presencia | 3/P2 | t |
| place:lugar-ind-quilmes-ciudad-antigua | TX; sin punto ni área. L | 0 | período analítico1535–1667 | F/P2 | b; f para georreferencia |
| place:lugar-ind-quilmes-comunidad | TX/agregación existente; sin punto comunitario. L | 0 | observación23/02/2024 | F/P2 | b |
| place:lugar-ind-inai-resumen | Tabla provincial; no manchas de presencia. L | 0 | observación23/02/2024 | F/P2 | a; compuertas vigentes |

El intervalo de construcción de las misiones no debe presentarse como fecha exacta de fundación o abandono. El corte de Tilcara tampoco indica desaparición indígena.

### 6.6 Párrafos de lectura — 26

Estos párrafos aportan interpretación, relaciones y cautelas. **No justifican un objeto espacial independiente.** Pueden resaltar objetos ya sustentados al abrir la lectura, sin generar coordenadas o territorios.

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| paragraph:ind-01:ind-01-1 | TX: instituciones virreinales. E/lectura ind-01 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-01:ind-01-2 | TX: jurisdicción, negociación y control. E/ind-01 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-02:ind-02-1 | TX; enlazar acontecimientos existentes. E/ind-02 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-02:ind-02-2 | TX; sin flechas atlánticas causales. E/ind-02 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-03:ind-03-1 | TX; resaltar IN Mayo existente. E/ind-03 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-03:ind-03-2 | TX; no mapa de obediencia deducido. E/ind-03 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-04:ind-04-1 | TX/diagrama institucional no geográfico. E/ind-04 | 0,l | selección de lectura | F/P2 | a,m |
| paragraph:ind-04:ind-04-2 | TX; proyectos políticos sin polígonos. E/ind-04 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-05:ind-05-1 | TX; referencias regionales existentes. E/ind-05 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-05:ind-05-2 | TX; enlazar Éxodo/Tucumán. E/ind-05 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-05:ind-05-3 | TX; sin rutas o áreas de guerrilla nuevas. E/ind-05 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-06:ind-06-1 | TX de condiciones sociales. E/ind-06 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-06:ind-06-2 | TX de representación política. E/ind-06 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-07:ind-07-1 | TX; no perímetro desde diputados. E/ind-07 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-07:ind-07-2 | TX; enlazar actos fechados existentes. E/ind-07 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-07:ind-07-3 | TX; sin territorio de monarquía proyectada. E/ind-07 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-08:ind-08-1 | TX; sin localizaciones biográficas inventadas. E/ind-08 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-08:ind-08-2 | TX; sin nuevas escenas de combate. E/ind-08 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-09:ind-09-1 | TX; sin punto del expediente judicial. E/ind-09 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-09:ind-09-2 | TX; resaltar campaña existente si se solicita. E/ind-09 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-10:ind-10-1 | TX; no áreas indígenas deducidas. E/ind-10 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-10:ind-10-2 | TX de límites de evidencia. E/ind-10 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-11:ind-11-1 | TX; enlazar contexto de Mendoza. E/ind-11 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-11:ind-11-2 | TX/esquema continental; sin itinerarios nuevos. E/ind-11 | 0,l | selección de lectura | F/P2 | a,m |
| paragraph:ind-12:ind-12-1 | TX; enlazar Pilar y fases existentes. E/ind-12 | 0 | selección de lectura | F/P2 | a |
| paragraph:ind-12:ind-12-2 | TX; sin mapa de resultado predeterminado. E/ind-12 | 0 | selección de lectura | F/P2 | a |

### 6.7 Símbolos y fichas simbólicas — 7

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| symbol:bandera-nacional | TX/Y; actos relacionados mediante IN existentes. Y,E | 0 | hitos propios; sin uso continuo deducido | F/P2 | a |
| symbol:himno-nacional | TX/Y; sin pin ni audio nuevo. Y,E | 0 | hitos propios | F/P2 | a |
| symbol:escudo-nacional | TX/Y; sin emblemas territoriales retrospectivos. Y,E | 0 | hitos propios | F/P2 | a |
| symbolcard:rosario-1812 | Ficha sin diseño reconstruido; enlace a IN Rosario. Y,E | 0 | contexto27/02/1812 | F/P2 | a |
| symbolcard:sello-1813 | Ficha documental; sin territorialización. Y,E | 0 | contexto12/03/1813 | F/P2 | a |
| symbolcard:andes-1817 | Ficha y activo existente según derechos; no ruta. Y,E | 0 | contexto05/01/1817/campaña | F/P2 | a |
| symbolcard:macha-sucre | Comparación documental; sin uso geográfico continuo. Y | 0 | contexto comparativo registrado | F/P2 | a |

### 6.8 Culturales, recursos y epílogo — 6

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| cultural:6F:mundial-futbol-argentina-1978 | Ficha opcional; no convertir Buenos Aires en punto exacto del estadio. E | 0 | h25/06/1978; contexto político intacto | F/P2 | a |
| cultural:6F:mundial-futbol-mexico-1986 | Ficha opcional; sin marcador en Argentina. E | 0 | h29/06/1986 | F/P2 | a |
| cultural:6F:mundial-futbol-qatar-2022 | Ficha opcional; sin marcador en Argentina. E | 0 | h18/12/2022 | F/P2 | a |
| resource:colton-1855 | Documento en panel; sin georreferenciación. Q | 0 | documento1855, contexto declarado | F/P2 | a |
| resource:aguadita | Ficha de evidencia; sin punto ni círculo de15ha. Q | 0 | período descrito con reservas | F/P2 | a; f para representación espacial |
| epilogue:main | RF + TX; sin estado político2026 deducido. S/epílogo | 0 | h2026 | 0,F/P1 | a |

### 6.9 Componentes — 6

| ID | Representación propuesta / evidencia | Certeza | Vigencia visual | Capa / prioridad | Condición |
|---|---|---|---|---|---|
| component:censos | CE; unidades bajo consulta, no mapa político continuo. C:10GeoJSON | g | cortes1869–2010 | 1/P1 | a,t; derechos vigentes |
| component:limites-actuales | RF lineal opcional, claramente actual. C | c | referencia contemporánea | 0/P2 | a; compuertas vigentes |
| component:jurisdicciones | AT por grupo con aplicabilidad independiente. C:5portadores | g | referencias1869,1895,1947,1960,1991 | 1/P1 | t,m; derechos vigentes |
| component:matriz-estatus | TX/tablas e insignias; sin geometría propia. C | 0,l | celdas fechadas por corte | F/P2 | a,t |
| component:estados | SE/AT/TX según representación sustentada. C | l,g | catálogo1862–1994; conflictos preservados | 1,3,F/P1 | t,m; compuertas vigentes |
| component:base-geografica | RF física permanente y rotulada como actual. C | c | referencia, no geografía histórica reconstruida | 0/P1 | a |

**La matriz no convierte las 303 unidades en 303 marcas.** Varias unidades comparten un objeto, otras solo describen relaciones, y otras carecen justificadamente de representación espacial.

## 7. Separación entre implementación actual, metadatos y evidencia nueva

| Grupo | Se puede hacer con datos actuales | Requiere metadatos | Requiere nuevas fuentes o reconstrucción |
|---|---|---|---|
| Silueta y base física | Afinar contraste, leyenda y encuadre | Identificación consistente de referencia actual | No |
| Ciudades E18 | Reutilizar puntos y ubicaciones registradas | Clasificar continuidad, precisión y extremos desconocidos | Nuevos sitios fundacionales donde no existan |
| Santa Fe/Ibatín | Representar traslados esquemáticos | Adaptación al contrato común y transición temporal | Itinerario real de mudanza |
| Red del Tucumán | Cuatro conexiones sin flecha | Dependencias públicas y activación temporal | Punto de La Rioja y cualquier itinerario fundador |
| Sedes localizadas | Aro pequeño y nombre | Fases de sede, especialmente Tucumán y virreinato | Sedes sin coordenada integrada |
| Batallas contextualizadas | Insignia sobre localidad de referencia | Tipo visual explícito por ID y deduplicación padre/hijo | Campos de batalla exactos |
| Expediciones | Esquemas entre nombres y regiones | Clase de movimiento, dirección, anclajes y advertencia | RD/TA cartográficos donde no haya geometría |
| Atribuciones censales | Reutilización condicionada de grupos | Aplicabilidad espacial independiente y contrato parcial | Estados o formas ausentes |
| Áreas aproximadas | RG textual y ficha | Método y alcance, si ya están sustentados | La mayoría de nuevas áreas territoriales |
| Lugares indígenas | Respetar los modos actuales y períodos verificados | Activación por evidencia y precisión | Nuevas extensiones; períodos sin verificar |
| Después de1994 | Referencia actual y acontecimientos fechados | Ampliación documental del catálogo administrativo | Formas nuevas cuando sean necesarias |
| Público | Diseñar proyección y comprobaciones | Componente aprobable, dependencias y semántica | Derechos y aprobaciones que todavía falten |

Los documentos privados de 1782, 1820–1825 y 1852 continúan como referencias contextuales restringidas. No deben convertirse en nuevas capas públicas o delimitaciones mediante un cambio de estilo.

## 8. Integración con F0–F6 y responsabilidades

### Entregas visuales por fase

| Fase E19-P | Trabajo visual que debe incorporar Opus | Condición para avanzar |
|---|---|---|
| **F0 — Contrato común** | Congelar códigos de representación, prioridades, semántica de incertidumbre, reglas de anclaje y ausencia | Ningún estilo puede implicar más precisión que el dato |
| **F1 — Adaptación** | Asociar IDs a CI/EF/SE/BT/etc.; separar identidad, ubicación, acontecimiento y relación | Preservar precisión, procedencia, protecciones y303IDs |
| **F2 — Motor/piloto** | Resolver contexto independiente y sustitución por entidad en1869–1880 | Ninguna continuidad geométrica por mero éxito técnico |
| **F3 — Propuestas por tramos** | Completar metadatos de las filas `m`; registrar pendientes `f` sin inventarlos | Cada propuesta debe referir evidencia integrada o declarar la necesidad adicional |
| **F4 — Renderizado** | Implementar repertorio reutilizable, leyenda activa, composición ciudad/acontecimiento y densidad móvil | Los mismos datos producen la misma semántica en ambos tamaños |
| **F5 — Público** | Proyectar únicamente representaciones autorizadas; compartir el motor temporal | Sin cargas de revisión, relaciones huérfanas ni contenido retenido |
| **F6 — Validación** |511estados anuales, transiciones y pruebas visuales por tipo | Ausencias explicadas, navegación coherente y presupuestos cumplidos |

Las fases mantienen las dependencias de E19-P. El diseño de estilos puede prepararse desde F0, pero no debe introducir una lógica temporal paralela.

### Archivos y propiedad exclusiva futura

| Responsable | Propiedad propuesta | Límite |
|---|---|---|
| **Opus integrador/motor** | `frontend/src/temporal/**`, `domain/territorios.ts` cuando afecte al contrato; `Story.tsx`, `StoryMap.tsx`, `story/mapa/contexto.ts` | Único integrador de superficies compartidas |
| **Especialista urbano** | `content/territorios-historicos.base.json` y generador correspondiente | Tras congelar contrato; coordinación exclusiva sobre cambios de `domain/territorios.ts` |
| **Geometrías/jurisdicciones** | Bases administrativas, generadores y propuestas de aplicabilidad | No editar estilos para ocultar incompatibilidades |
| **Renderizado** | `HistoricalLayers.tsx`, capas cartográficas, `src/styles/mapa-historico.css`, leyendas y clasificación visual acordada | Sin cambios simultáneos de Story/StoryMap |
| **Publicación** | `publication.mjs`, dependencias, proyecciones, manifiesto e inspectores | No registrar aprobaciones |
| **Validación** | Pruebas E19 y casos visuales | No alterar datos para hacer coincidir capturas |

La propiedad de `domain/territorios.ts` debe asignarse a **una sola persona en cada tanda**, aunque reciba propuestas de motor y urbano.

### Agentes por período

Conservar la distribución sin solapamientos de E19-P:

| Tramo | Tarea visual principal |
|---|---|
|1516–1600 | Localizaciones regionales, asientos efímeros, secuencia Barco/Santiago, clasificación de movimientos |
|1601–1775 | Continuidad urbana, dos traslados y fases de sede |
|1776–1809 | Planes, implantación y relaciones institucionales |
|1810–1861 | Acontecimientos sobre contexto, autonomías, pactos y sedes faltantes |
|1862–1913 | Aplicabilidad parcial, Chaco/Patagonia, capitalización y Los Andes |
|1914–2026 | Transiciones administrativas,1982, restricciones y vacío posterior a1994 |

Los agentes históricos deben producir propuestas por ID, no editar componentes de mapa. Con cuatro sesiones, trabajar por tandas de un integrador y hasta tres contribuyentes.

## 9. Casos de prueba visual y criterios de aceptación

### Casos representativos

| Caso | Verificación visual esperada |
|---|---|
|1516 directo | RF reconocible; estuario orientado; ningún asentamiento futuro; Solís sin itinerario falso |
|1516→1520 | Desaparece el énfasis de Solís; permanece la referencia; no nace una ciudad por la escala marítima |
|1527→1529→1530 | Sancti Spíritu aparece y deja de ser activo después del intervalo registrado |
|1550→1553 | Regiones y estados de secuencia; ninguna flecha entre centros de encuadre |
|1560→1561→1562→1565 | Apariciones de ciudades según evidencia; Ibatín no sustituido anticipadamente por la ciudad actual |
|1573→1582→1593 | Red sin ciudades futuras; La Rioja listada sin punto |
|1650→1651→1660→1661 | Una identidad Santa Fe; coexistencia de ubicaciones durante traslado; asiento anterior no activo después |
|1684→1685→1686 | Transición Ibatín/La Toma sin día inventado ni duplicación permanente |
|1776 público/revisión | Ningún Gaboto activo heredado; Santa Fe en ubicación aplicable; diferencias solo por contenido autorizado |
|1782→1783→1784 | Plan y organización implantada reconocibles; no simultaneidad engañosa |
|1812 batalla | Ciudad y sede permitida permanecen bajo el glifo; sin campo de batalla exacto deducido |
|1816 | Casa Histórica distinguida de referencia urbana; ningún perímetro nacional desde diputados |
|1817→1818 | Campaña sin pasos inventados; Maipú contextual; hijos sin marcadores duplicados |
|1820 por meses | Autonomías aparecen según su fecha/precisión; no todas al comenzar el año |
|1852→1859→1860→1862 | Cambios institucionales sin desaparición de ciudades ni frontera instantánea |
|1869→1874→1880 | Ningún arrastre censal automático; grupos independientes no desaparecen por un faltante ajeno |
|1880 dentro del año | Capitalización y su incertidumbre diferenciadas de enero y de1884 |
|1900/1914 | Los Andes sin geometría no produce mapa completo ficticio |
|1947→1951→1957→1960 | Transiciones y restricciones conservadas; sin interpolación |
|1982 por episodios | Foco militar temporal, referencias insulares pertinentes, hechos sin punto en ficha |
|Darwin2016/2021 | El pueblo no se convierte en cementerio |
|1994→1995→2026 | Se explica el alcance del catálogo; no se presenta1991/2010 como política2026 |
|INAI2024→2026 | Observación fechada; no origen ni situación actual inferidos |
|Lugares protegidos | Ninguna coordenada sensible expuesta por mapas, fichas, relaciones o red |
|Interruptor de límites actuales | Cambian las líneas opcionales; la silueta permanece |
|Entrada directa/avance/retroceso | Mismo contexto semántico para idéntica consulta y modalidad |

### Indicadores de finalización

- **303/303 IDs originales** cubiertos por una decisión visual trazable.
- **511/511 consultas anuales** con representación o motivo explícito de ausencia.
- Transiciones internas del año conservadas; no una fotografía anual elegida silenciosamente.
- **Cero asentamientos futuros**.
- **Cero continuidades deducidas solo de un extremo nulo**.
- **Cero rutas obtenidas de una única coordenada**.
- **Cero áreas generadas alrededor de sedes para suplir límites**.
- **Cero geometrías censales rotuladas como fronteras políticas exactas**.
- **Cero duplicaciones de identidad urbana** fuera de coexistencias de ubicaciones justificadas.
- **Cero duplicaciones padre/hijo** del mismo episodio.
- Toda aparición o desaparición tiene motivo: fase, evidencia, selección, protección o publicación.
- Ningún control o rótulo imprescindible queda tapado en360×640,390×844 y escritorio.
- Leyenda y ficha permiten conocer tipo de representación, fecha y limitación.
- Las seis retenciones continúan rechazadas; sin filtración mediante índices, relaciones, archivos o solicitudes.
- La modalidad pública utiliza datos autorizados y la misma política temporal.
- Rendimiento contrastado con E18 bajo las mismas condiciones. Mantener el presupuesto propuesto por E19-P de no superar **10% de regresión en p95 temporal y memoria**, una vez fijada su medición.
- El recorrido anual no descarga ni duplica geometrías por año.

La comparación visual debe evaluar **semántica y legibilidad**, además de diferencias de píxeles.

## 10. Riesgos y límites

| Riesgo | Medida concreta |
|---|---|
| Una sede parece jurisdicción | Aro pequeño fijo en pantalla, sin mancha territorial y leyenda «sede, sin límites» |
| Una curva parece camino | Patrones distintos y rótulo «conexión esquemática» |
| Un centro actual parece sitio del acontecimiento | Insignia contextual y advertencia de precisión |
| Un mapa más lleno parece más completo históricamente | Mostrar cobertura y faltantes; no medir éxito por cantidad de superficies |
| Persistencia infinita | Extremos explícitos y continuidad fundamentada |
| Saturación móvil | Prioridades, rótulos seleccionables y lista contextual |
| Capas parciales producen bordes falsos | Validar rellenos y arcos compartidos conjuntamente |
| Público conserva referencias antiguas incorrectas | Proyección del mismo plan temporal; prueba específica1776 |
| Aprobación de escena se propaga a sus objetos | Dependencias y aprobación por unidad/hash |
| Colores expresan control no documentado | Reservar estilos a afirmaciones precisas: sede, reconstrucción, referencia o acontecimiento |
| Evidencia indígena se transforma en frontera étnica | Sitios/períodos protegidos y ausencia de áreas inferidas |
| Símbolos nacionales se proyectan retrospectivamente | Uso documental fechado; sin banderas territoriales automáticas |
| Después de1994 parece existir cobertura completa | Aviso de alcance; referencia contemporánea separada del estado histórico |

Seguirán pendientes los polígonos históricos no integrados, las sedes sin coordenadas, varios extremos temporales y los recorridos sin geometría. El diseño puede hacer esas limitaciones comprensibles; no puede resolverlas por apariencia.

## 11. Priorización y recomendación de implementación

| Prioridad | Mejoras |
|---|---|
| **Impacto alto / implementación baja** | Reducir halos de sedes; separar ciudad y acontecimiento; mejorar leyenda activa; identificar referencias actuales; evitar rótulos duplicados; usar RG textual en escenas tempranas |
| **Impacto alto / implementación media** | Consulta temporal común para ciudades/sedes; traslados coherentes; clasificación BT por ID; red del Tucumán bajo demanda; esquemas de dirección no geográficos; densidad móvil; corregir referencias heredadas en la proyección pública |
| **Impacto alto / implementación alta** | Resolución administrativa parcial sustentada; validación de bordes; aplicabilidad espacial independiente; integración pública de las capas E18; ampliación posterior a1994 |
| **No recomendado** | Arrastrar el último censo; halos territoriales desde sedes; rutas desde un punto; flechas Barco I–III; fronteras desde textos legales; manchas étnicas; animaciones de avance territorial sin evidencia; fechas exactas deducidas |
| **Solo si sobra tiempo** | Miniatura de orientación continental; transiciones gráficas suaves; comparación documental en panel; refinamientos de hitos culturales opcionales |

**Conviene empezar con un piloto de continuidad urbana y superposición de acontecimientos**, usando cuatro conjuntos:

1. **1527–1530:** establecimiento y abandono.
2. **1651–1661 y1685:** identidad urbana con traslado.
3. **1812:** batalla sobre una ciudad existente.
4. **1869–1880:** contexto por entidad y ausencia explicada.

En paralelo, puede prepararse el esquema prudente de Solís y la leyenda reutilizable.

Estos casos prueban la gramática común con recursos ya integrados. Una vez resueltos sobre F0–F2, Opus podrá extender el mismo comportamiento a las demás unidades y ejecutar F4–F6 sin recurrir a cientos de excepciones por año o escena.

<oai-mem-citation>
<citation_entries>
MEMORY.md:126-126|note=[continuidad del lenguaje visual sobrio contrastada con capturas E18]
MEMORY.md:137-138|note=[reutilizacion de superficies existentes y cautela contra halos territoriales sin evidencia]
</citation_entries>
<rollout_ids>
01a17340-c77e-7460-b93e-a7b77f2dfaa5
</rollout_ids>
</oai-mem-citation>
**E19 debe evolucionar los resolutores existentes hacia una consulta temporal común y una selección de representaciones por entidad.** La discontinuidad no se resuelve conservando automáticamente el último mapa censal: hoy se mezclan fechas narrativas, estados administrativos y disponibilidad cartográfica, y se exige un marco completo para dibujar la atribución administrativa.

Trabajé en READ-ONLY: lectura de código, catálogos e informes E18/E18-S, y consultas puras ejecutadas en memoria. No ejecuté pruebas, generadores, compilaciones ni navegador. No consulté 5199 ni alteré servidores. HEAD y etiqueta coinciden con `601705a7e7a24a34ec0a49009b99a9c7c41a357b`. Ya existía sin seguimiento `research/e19/propuestas/FORMATO.md`; lo consulté y permanece intacto. Las 1693 pruebas corresponden al punto estable documentado, no a una nueva ejecución E19-P.

La arquitectura actual tiene piezas reutilizables suficientes:

| Subsistema | Implementación | Qué resuelve hoy | Límite relevante |
|---|---|---|---|
| Cronología | `temporal/model.ts`, `navigation.ts`, `adapters.ts` | Escenas, acontecimientos, censos y epílogo; fechas e intervalos | Parte del tiempo narrativo se adapta desde etiquetas; no hay navegación anual general |
| Estados administrativos | `temporal/estados/{catalogo,dates,resolver}.ts` | Vigencia cierta/posible, transiciones, conflictos, fuentes y portadores | Catálogo poblado solamente entre 1862 y 1994; exige marco completo |
| Adaptador del visor | `temporal/estadoAtlas.ts`, `useEstadoAtlas.ts` | Selección → fecha estructurada → estado territorial | Su resultado cartográfico puede quedar vacío aunque existan entidades representables |
| Atribuciones censales | `scripts/lib/jurisdicciones.mjs`, `estados.mjs`; `AttributionLayer.tsx` | Unidades censales agrupadas por jurisdicción | Son reconstrucciones retrospectivas; no fronteras políticas acreditadas |
| Capas E18 | `domain/territorios.ts`, `story/mapa/contexto.ts`, `HistoricalLayers.tsx` | Asentamientos, sedes y conexiones con vigencia | Trabajan principalmente por años/rangos narrativos; tienen una cesión global desde 1862 |
| Cartografía documental privada | `temporal/territory.ts`, `useTerritory.ts` | Consulta explícita y aplicabilidad documental | Una referencia anterior no acredita vigencia posterior; excluida de pública |
| Lugares indígenas | `domain/indigenous.ts`, catálogo de localizaciones | Períodos verificados, exploración y protección de coordenadas | El período de evidencia no equivale a duración completa de una presencia |
| Distribución pública | `publication.mjs`, `estadosPublico.mjs`, manifiesto e inspectores | Composición por aprobación y dependencias | Las capas E18 todavía carecen de componente aprobable propio |

El contrato [temporal/model.ts](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/temporal/model.ts:14) ya distingue fechas legales, efectivas, documentales y censales, intervalos de entidades y validez geométrica. **Debe ampliarse su utilización; no reemplazarse por otro motor de fechas.**

El caso **1869–1880** tiene una explicación concreta.

Primero, las líneas administrativas visibles en 1869 proceden de `AttributionLayer`. La malla de departamentos de `CensusLayer` permanece transparente salvo consulta o selección de unidades; no debe confundirse con esas divisiones administrativas. Además, `censusView` existe al seleccionar un corte: salir del censo retira legítimamente su capa estadística.

Segundo, el [resolutor administrativo](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/temporal/estados/resolver.ts:128) acepta un portador únicamente si cubre todos los estados exigidos y no contiene grupos incompatibles. Una sola entidad incierta o sin geometría puede impedir todo el dibujo.

Las consultas actuales reproducen lo siguiente:

| Consulta | Resultado del motor actual | Causa concreta |
|---|---|---|
| 15/09/1869 | `atribucion-1869` | Marco compatible; 22 grupos |
| 01/01/1874 | Sin portador completo | Chaco ya tiene otro estado administrativo; el grupo de 1869 corresponde al anterior |
| 01/01/1878 | Sin portador completo | Persiste la incompatibilidad de Chaco |
| 01/01/1880 | Sin portador completo | Chaco incompatible y `E-patagonia-2` sin geometría asociada |
| Desde 20/09/1880 | Además, estado posible | La cesión necesaria para la capitalización de Buenos Aires no tiene fecha documentada en el catálogo; su cota superior es la atestación de 1895 |
| Escena `s14`, titulada 1880–1884 | Consulta 01–16/10/1884 | La fecha cartográfica elegida es el intervalo incierto de la Ley 1532, no simplemente «1880» |

En enero de 1880, **20 de los 22 grupos del portador de 1869 pasan individualmente las condiciones temporales codificadas**, pero el marco completo se rechaza. Esto identifica una oportunidad técnica; **no demuestra por sí solo que sus contornos permanecieran históricamente iguales**.

Hay otras dos condiciones que agravan el efecto:

- [Story.tsx](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/story/Story.tsx:293) usa exclusivamente el portador resuelto cuando el motor está activo. Si no existe, no conserva arbitrariamente el anterior.
- [capasEnFecha](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/domain/territorios.ts:226) retira las sedes si hay atribución **o si el rango comienza desde 1862**, aunque no exista representación cartográfica de reemplazo.

Finalmente, E18 calcula ciudades y sedes desde el rango narrativo de la selección, mientras el catálogo administrativo utiliza `fechaDeEstado`. **Una pantalla puede combinar capas consultadas para tiempos distintos.**

La misma familia de problemas aparece en otros momentos:

- **1900–1943:** Los Andes tiene estado documentado, pero carece de geometría asociada; 1914 está deshabilitado como atribución administrativa.
- **Después del operativo de 1947:** la fecha incierta de extinción de la Zona Militar de Comodoro Rivadavia afecta al marco completo.
- **1955–1957:** se superponen transiciones, conflictos documentales y fases sin geometría.
- **1990 y 1994:** hay ventanas de transición; desde 1995 el catálogo administrativo queda fuera de alcance.
- **Antes de 1862:** algunas sedes dependen de que una escena nombre la entidad; conexiones y marcadores también tienen reglas narrativas.

Para medir el alcance ejecuté **511 consultas anuales completas**, cada una sobre el intervalo enero–diciembre:

| Resultado del marco completo actual | Años |
|---|---:|
| Portador aplicable durante todo el intervalo anual | 48 |
| Sin portador completo compatible | 47 |
| Estados posibles o transiciones dentro del intervalo | 38 |
| Fuera del catálogo 1862–1994 | 378 |
| **Total** | **511** |

Los 48 años corresponden a 1863–1871, 1896–1899, 1945–1946, 1960–1989 y 1991–1993. **No significa que los demás años carezcan de información**, ni que cada escena de esos 48 años deba dibujar ese marco: existen supresiones particulares, especialmente durante la guerra de 1982.

Los datos reutilizables son estos:

| Recurso comprobado | Cantidad / cobertura | Aprovechamiento E19 |
|---|---|---|
| Catálogo administrativo | 29 entidades, 53 estados, 19 cambios y 13 conflictos | Conservar resolución de certeza, transiciones y separación entre condición, reclamación y control |
| Fechas de estado | 212 entradas: 54 escenas, 10 censos, 144 acontecimientos, 3 culturales y 1 epílogo | Fuente estructurada de consulta; conservar sus 19 supresiones geométricas hasta revisar específicamente su alcance |
| Geometría estadística | Diez cortes: 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010 | Consulta estadística/documental; no convertirla automáticamente en política |
| Atribución administrativa | Cinco portadores: 1869, 1895, 1947, 1960 y 1991 | Reutilización condicionada por grupo y período; 22/27/26/25/25 grupos respectivamente |
| Asentamientos E18 | 16 registros; 14 con representación, incluidos tres rótulos regionales del Barco; dos sin punto | Identidad urbana, ubicaciones y traslados |
| Organizaciones E18 | 23 con sede y 24 sin ubicar | Diez con regla documentada, diez de continuidad y tres dependientes de referencia |
| Relaciones históricas | 47 entidades, 35 relaciones y cinco conexiones de red en los registros `history` | Dependencias, separaciones y continuidad sin deducir operaciones espaciales |
| Conexiones cartográficas E18 | 18; 14 dibujables | Dos traslados, relaciones entre sedes y red esquemática |
| Lugares indígenas | 13 registros; nueve con punto patrimonial | Tres activados por períodos verificados, seis solo explorables y cuatro sin punto |
| Documentos privados | 1782, 1820–1825 y 1852 | Consulta contextual explícita; los tres tienen `validity: null` y derechos pendientes |

Entre las 47 entidades históricas, **seis no tienen inicio registrado y treinta no tienen final registrado**. Esos vacíos requieren clasificación: algunos representan continuidad expresamente documentada; otros, desconocimiento. No deben recibir el mismo tratamiento.

También hay límites claros:

- No existe una serie integrada de polígonos políticos completos para 1516–2026.
- E18 no creó áreas históricas aproximadas de grado B.
- Las nueve manchas indígenas existentes son un prototipo de diseño, ligado a `s01` y excluido de pública.
- La Gobernación del Tucumán tiene fechas registradas, pero la vigencia de su sede es incompleta: no basta con extender Santiago como sede por todo el intervalo.
- Buenos Aires 1536 y La Rioja 1591 figuran sin punto; no deben completarse con coordenadas deducidas.

La matriz siguiente cubre **los 511 años sin solapamientos**. Las letras son categorías de trabajo del prompt, distintas de los grados visuales A/B/C de E18:

**A:** reutilizable; **B:** requiere motor; **C:** requiere metadatos o relaciones; **D:** requiere reconstrucción espacial documentada; **E:** solo admite representación prudente no territorial.

| Período — años | Organizaciones y sedes | Geometría disponible | Asentamientos, relaciones y acontecimientos | Clasificación / insuficiencia |
|---|---|---|---|---|
| 1516–1549 — 34 | Concesiones, Perú, Chile y Río de la Plata/Paraguay, mayormente sin sede ubicable | Sin delimitación política integrada | Exploraciones; Sancti Spíritu 1527–1529; Buenos Aires 1536 sin punto | A/B para evidencia puntual; C para vigencias; D/E para extensión |
| 1550–1600 — 51 | Tucumán con problema de vigencia de sede; dependencias coloniales | Sin polígonos históricos | Secuencia Barco/Santiago; fundaciones 1561–1593; red del Tucumán | A/B para ciudades y relaciones; C para sedes; D/E territorial |
| 1601–1775 — 175 | Río de la Plata 1617–1782; otras entidades incompletas | Sin serie territorial | Santa Fe 1651–1660; Ibatín/La Toma 1685; evidencia de misiones | A/B para traslados; C para continuidad; D/E territorial |
| 1776–1809 — 34 | Virreinato, intendencias y planes de 1782–1783 | Documento privado contextual de 1782 | Ciudades persistentes y cambios de dependencia | A/B para puntos; C para fases/sedes; documento consultable; D para extensión evolutiva |
| 1810–1833 — 24 | Provincias revolucionarias y autonomías 1813–1821 | Referencia privada 1820–1825 | Separaciones, continuidad urbana, acontecimientos de independencia | A/B para relaciones; C para organizaciones incompletas; D/E para áreas |
| 1834–1861 — 28 | Jujuy, Confederación y Estado de Buenos Aires; varias sedes faltantes | Referencia privada de 1852 | Separación de Jujuy, pactos y acontecimientos | B/C para continuidad; D para límites; E donde no hay ubicación |
| 1862–1871 — 10 | Catálogo administrativo poblado | Portador retrospectivo 1869, condicionado | Contexto urbano y acontecimientos | A/B para representación condicionada; transición de 1862 debe conservarse |
| 1872–1879 — 8 | Cambios de Chaco y Patagonia | Portadores incompatibles como marco completo; Patagonia 1878 sin geometría | Ciudades y acontecimientos existentes | B para cobertura parcial; C/D para estados cambiados |
| 1880–1894 — 15 | Capitalización, Misiones y organización de territorios | Faltantes y conflictos; no marco completo continuo | Ciudades persistentes | B para conservar partes sustentadas; C para fechas efectivas; D para áreas faltantes |
| 1895–1899 — 5 | Estados cubiertos por atribución 1895 | 27 grupos retrospectivos | Contexto urbano disponible | A/B; 1895 anual contiene transición y no debe tratarse como configuración uniforme |
| 1900–1913 — 14 | Los Andes documentado sin geometría | No portador completo compatible | Contexto disponible; cobertura temática parcial | B/C/D |
| 1914–1943 — 30 | Los Andes y posterior disolución | Censo 1914 disponible; atribución 1914 deshabilitada | Ciudades; acontecimientos no constituyen cobertura anual completa | C para habilitación histórica; B para partes válidas; D donde falte forma |
| 1944–1950 — 7 | Zona Militar y otras jurisdicciones | Portador 1947; extinción incierta desde después del operativo | Contexto urbano disponible | A/B en tramos; C para cese; D para formas faltantes |
| 1951–1959 — 9 | Provincializaciones, fases y reformas | Portadores 1947/1960; fases intermedias sin geometría | Acontecimientos existentes; normas retenidas permanecen restringidas | B/C/D; no interpolar |
| 1960–1981 — 22 | Estados administrativos existentes | Atribución 1960; censos 1960/1970/1980 | Ciudades disponibles | A/B condicionadas; divisiones estadísticas no adquieren vigencia política |
| 1982–1989 — 8 | Condición nominal, reclamación y administración efectiva deben separarse | Referencia censal insuficiente para describir la guerra | Hilo de Malvinas y acontecimientos superpuestos | A/B para contexto permitido; E para lo no territorializable; conservar supresiones |
| 1990–1994 — 5 | Tierra del Fuego y transición de Buenos Aires | Portador 1991; ventanas inciertas | Ciudades y acontecimientos | A/B fuera de transiciones; C para fechas/fases |
| 1995–2026 — 32 | Fuera del catálogo administrativo poblado | Censos 2001/2010 y referencia contemporánea; no estado político 2026 acreditado por ellos | Persistencia urbana codificada; evidencia indígena contemporánea fechada en 2024 | C para ampliar estados; B para motor; D si se requieren nuevas formas; E donde falte evidencia |

El modelo propuesto debe producir **un contexto temporal común**, conservando separados estos seis aspectos:

| Aspecto | Pregunta que debe responder |
|---|---|
| Vigencia histórica | ¿La entidad, ubicación o fase existía en la consulta? |
| Fecha cartográfica | ¿Cuándo se produjo o qué momento describe la fuente? |
| Aplicabilidad de la representación | ¿Para qué intervalo y afirmación puede utilizarse esta forma? |
| Énfasis narrativo | ¿Qué acontecimiento o relación destaca la escena? |
| Incertidumbre temporal | ¿Qué extremos o transiciones son ciertos, posibles o desconocidos? |
| Incertidumbre espacial | ¿Es un emplazamiento, referencia actual, sede, región descrita o reconstrucción? |

La salida común debe contener: fecha/rango consultado, entidades y fases ciertas/posibles, representaciones aplicables, acontecimientos destacados, fuentes, restricciones y motivos de ausencia. No debe almacenar «el último mapa válido» como estado histórico.

La consulta anual debe devolver **tramos y transiciones dentro del año**, no elegir silenciosamente el 1 de enero o el 31 de diciembre. Los límites del recorrido 1516–2026 son límites de consulta, no fechas de nacimiento o extinción.

Las reglas por grupo serían:

- **Ciudades:** separar identidad urbana de ubicaciones sucesivas. Mantener fechas originales con su precisión; distinguir fin desconocido de continuidad documentada. Santa Fe puede tener dos asientos durante el traslado documentado, sin contarse como dos ciudades. En 1685 debe poder indicarse transición Ibatín/La Toma sin inventar el día del cambio.
- **Organizaciones:** modelar fases, dependencias, implantación, sede y supresión separadamente. Una escisión no extingue automáticamente la entidad de origen; un cambio de sede no crea otra organización.
- **Divisiones internas:** seleccionar formas por entidad y aplicabilidad documentada. La continuidad jurídica no demuestra continuidad geométrica.
- **Acontecimientos:** añadir foco, marcador o ficha sobre el contexto permitido. Su selección no debe sustituir todo el mapa por los lugares mencionados en el relato.
- **Conexiones:** conservar la relación histórica; dibujar el arco solo cuando resulte pertinente. No convertir relaciones de dependencia en itinerarios ni mantener todas las flechas permanentemente.
- **Áreas aproximadas:** admitirlas únicamente con descripción espacial, método, fuente, intervalo, certeza y derechos suficientes. No usar buffers, envolventes o halos para suplir límites desconocidos.
- **Pueblos indígenas:** representar evidencia de presencia, sitios y organizaciones con sus períodos y escalas. El fin de un período arqueológico o de observación no implica desaparición. El registro INAI de 2024 no acredita origen, continuidad secular ni situación en 2026.
- **Referencia actual:** conservar silueta, costa y límites actuales como capa independiente, claramente contemporánea.

Para los extremos temporales hacen falta estados explícitos: **terminación documentada, continuidad documentada, desconocido y fuera del alcance verificado**. `null` no debe significar automáticamente «hasta hoy». Una fecha de constatación documental tampoco debe convertirse en fecha exacta del cambio.

La reutilización geométrica merece una precaución especial: el [generador de estados](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/scripts/lib/estados.mjs:372) deriva actualmente la ventana de referencia del tramo cierto del estado administrativo. **E19 debe añadir fundamento independiente de aplicabilidad espacial**, sin elevar esas ventanas a prueba de fronteras históricas.

Los cambios de código necesarios quedan delimitados así:

| Cambio | Archivos principales | Resultado exigido |
|---|---|---|
| Consulta común y adaptadores temporales | `temporal/model.ts`, `time.ts`, `estadoAtlas.ts`, `story/mapa/contexto.ts` | Una consulta explícita para todas las capas; rango narrativo separado |
| Resolución administrativa por entidad | `temporal/estados/{types,catalogo,resolver}.ts` | Estados y representaciones parciales con motivos, sin invalidar entidades independientes |
| Contrato de aplicabilidad geométrica | `scripts/lib/estados.mjs`, `jurisdicciones.mjs`, bases correspondientes | Separar vigencia jurídica, observación censal y uso espacial documentado |
| Persistencia urbana y de sedes | `domain/territorios.ts`, `build-territorios-historicos.mjs`, base E18 | Precisión temporal conservada, ubicaciones por fase y continuidad explícita |
| Sustitución por entidad | `domain/territorios.ts`, `Story.tsx` | Retirar la cesión global de sedes desde 1862; sustituir solamente cuando haya representación adecuada de esa entidad |
| Render parcial | `AttributionLayer.tsx`, `attributionPaths.ts`, `HistoricalLayers.tsx` | Filtrar grupos y arcos; no dibujar todas las divisiones del portador seleccionado |
| Integración del visor | `Story.tsx`, `StoryMap.tsx`, `useEstadoAtlas.ts` | Plan común, claves temporales completas y descarte de respuestas antiguas |
| Lugares indígenas | `domain/indigenous.ts` y adaptador común | Activación por evidencia estructurada; escena como énfasis |
| Producción | `publication.mjs`, `publicationDependencies.mjs`, `estadosPublico.mjs`, manifiesto y validadores | Componente/proyección explícitos, dependencias y filtrado comprobados |
| Validación | Nuevas pruebas `e19-*` y recorrido E19 | Matriz anual, transiciones, navegación y controles públicos |

El render parcial necesita **un contrato versionado explícito**. Actualmente `proxyParcial` lanza `ProxyParcialNoHabilitado`; no corresponde convertir ese rechazo en un interruptor permisivo.

Como primera implementación, recomiendo elegir un portador compatible para el conjunto sustentado y dejar el resto como sede, referencia o texto. **No formar un mosaico de portadores de distintas fechas** hasta demostrar compatibilidad espacial y semántica. Los arcos entre grupos requieren validación propia: filtrar rellenos y conservar todas las líneas del archivo produciría otro error.

El trabajo para Opus puede organizarse en siete fases:

1. **F0 — Congelar el contrato común y la propiedad de archivos.** Definir consulta, fases, extremos desconocidos, aplicabilidad geométrica, motivos de ausencia y semántica pública. Revisar el `FORMATO.md` existente: todavía es una propuesta sin incorporar; `continuaHoy`, fechas y clases de puntos requieren fuente y equivalencia con los contratos actuales.

2. **F1 — Adaptación y migración controlada.** Adaptar E1/E3, E18 y lugares indígenas al contrato común sin cambiar sus afirmaciones. Crear equivalencias explícitas entre IDs de entidades y fases. Mantener procedencia y registrar cualquier pérdida de precisión detectada. No editar salidas generadas manualmente.

3. **F2 — Motor y caso piloto 1869–1880.** Introducir consulta común y resolución por entidad. Reproducir el comportamiento anterior en modo legado; incorporar la nueva política parcial mediante contrato nuevo. Conservar Chaco/Patagonia y capitalización como casos documentados de faltante o incertidumbre.

4. **F3 — Enriquecimiento histórico por tramos.** Completar propuestas de continuidad, sedes, traslados y aplicabilidad usando primero los datos existentes. Abrir investigaciones espaciales específicas solo para faltantes identificados. Puede comenzar tras F0/F1 y alimentar F2/F4.

5. **F4 — Renderizado y leyendas.** Integrar el plan común en el SVG existente, conservando proyección, preparación y cachés. Diferenciar reconstrucción retrospectiva, región aproximada, sede y referencia contemporánea mediante leyenda y estilo. Mantener deduplicación de ciudades y prioridad de acontecimientos.

6. **F5 — Proyección pública.** Declarar el componente de capas históricas y su proyección, dependencias y hashes. No habilitar pública cambiando a ciegas guardas de `planLayers` o del proveedor privado. Los recursos sin aprobación o con derechos pendientes continúan ausentes del paquete y de sus solicitudes de red.

7. **F6 — Validación anual, visual y cierre técnico.** Ejecutar la matriz de 511 años, transiciones, navegación, rendimiento, suite completa e inspectores. Entregar diferencias de hashes, cobertura alcanzada y pendientes explícitos. La preparación técnica no concede aprobación editorial.

Dependencias principales: **F0 → F1 → F2 → F4 → F5 → F6**. F3 trabaja después del contrato común y se integra de forma controlada antes del cierre.

La distribución histórica propuesta debe evitar las superposiciones de 1810, 1862 y 1914:

| Agente histórico | Tramo exclusivo | Esfuerzo relativo y prioridad |
|---|---|---|
| H1 | 1516–1600 | Medio: asentamientos, abandonos, Barco y fuentes de ubicación |
| H2 | 1601–1775 | Medio: continuidad, sedes y traslados; poca geometría integrada |
| H3 | 1776–1809 | Alto: creación/implantación, intendencias proyectadas y reformas |
| H4 | 1810–1861 | Alto: autonomías, dependencias, sucesión y sedes faltantes |
| H5 | 1862–1913 | Muy alto: Chaco, Patagonia, capitalización, 1884 y Los Andes |
| H6 | 1914–2026 | Muy alto: Los Andes, Zona Militar, provincializaciones, 1982 y ampliación posterior a 1994 |

Cada uno escribiría únicamente sus futuras propuestas `research/e19/propuestas/<tramo>.json` y `.md`. Una transición pertenece al tramo que contiene su fecha; puede referir entidades creadas antes, pero no editar la propuesta de otro agente.

La propiedad técnica debe quedar exclusiva:

| Responsable | Escritura exclusiva propuesta |
|---|---|
| **Opus integrador / motor** | Contratos temporales, resolutor, `estadoAtlas`, hooks y contexto; `Story.tsx` y `StoryMap.tsx`; integración final |
| **Especialista de geometrías/jurisdicciones** | Bases administrativas y sus generadores; propuestas de aplicabilidad por grupo |
| **Especialista urbano** | Base de territorios E18 y generador urbano/de sedes, después de congelar el contrato |
| **Especialista de renderizado** | Componentes de capas, composición, trazados y estilos; sin editar los dos archivos compartidos de Story |
| **Especialista de publicación** | Composición, proyecciones, dependencias, manifiesto y validadores públicos |
| **Especialista de validación** | Pruebas E19 y recorrido visual; sin cambiar datos para obtener resultados esperados |

Solo el integrador debe ejecutar la regeneración que escriba salidas compartidas. Con cuatro sesiones, conviene trabajar por tandas de **un integrador y hasta tres contribuyentes**, no lanzar todos los agentes sobre el árbol a la vez.

Los criterios de aceptación deben ser verificables:

| Área | Criterio de finalización |
|---|---|
| Cobertura anual | **511/511 consultas** con resultado estructurado: representación o motivo explícito; cada año contiene sus transiciones relevantes |
| Precisión | Ningún extremo desconocido convertido en fecha exacta; ninguna continuidad deducida únicamente de `null` |
| Ciudades | Cero asentamientos futuros; abandonos y traslados comprobados; coexistencias justificadas sin duplicar identidad urbana |
| Organizaciones | Cambios de dependencia, sede, nombre y condición no provocan extinciones ficticias |
| Geometrías | Toda representación tiene fuente, papel, intervalo de uso y limitaciones; ninguna censal se declara frontera política exacta |
| Continuidad | Toda aparición/desaparición entre consultas tiene una causa trazable: transición, evidencia, restricción o decisión explícita del usuario |
| Caso 1869–1880 | Las entidades independientes no desaparecen por el faltante de otra; los grupos cambiados no conservan formas incompatibles |
| Acontecimientos | Activar una batalla conserva el contexto autorizado; puede modificar foco y énfasis, no borrar el resto arbitrariamente |
| Navegación | Igualdad del plan semántico para consulta directa, avance, retroceso y orden aleatorio; separar las diferencias legítimas de énfasis |
| Asincronía | Una carga antigua nunca sustituye la selección vigente; probar cambio de año dentro de la misma escena |
| Legibilidad | Sin controles tapados ni desbordes; supresión de rótulos por densidad no equivale a borrar entidades |
| Retenciones | Las seis continúan rechazadas y ausentes del paquete público, sus índices, relaciones y red |
| Publicación | Solo recursos declarados y aprobados; ausencia de un componente no dispara carga de archivos de revisión |
| Identidad editorial | Conservar los 303 IDs originales; enumerar por separado cualquier unidad nueva y todos los hashes modificados |

Las expectativas críticas deben construirse desde fuentes y casos revisados, no copiando las salidas del algoritmo que se intenta comprobar.

El recorrido visual futuro debe incluir los 511 estados anuales en escritorio y móvil, más muestras detalladas antes/dentro/después de cada transición. Prioridades: 1527–1530, 1550–1553, 1651–1661, 1684–1686, 1782–1784, 1813–1821, 1834, 1852–1862, 1872–1874, 1878–1884, 1895, 1900, 1914, 1943–1947, 1951–1960, 1982–1983, 1990–1995 y 2026.

Para rendimiento, propongo fijar en F0 una comparación E18/E19 con el mismo navegador, datos y dispositivo, al menos diez repeticiones por escenario. Rechazar regresiones superiores al **10 % en p95 de cambio temporal y memoria**, y comprobar que recorrer años no descarga ni duplica geometrías por año. Estos son presupuestos propuestos, no mediciones efectuadas ahora.

**Con la evidencia disponible se puede resolver** la consulta temporal común, la persistencia urbana codificada, los traslados existentes, la conservación de contexto independiente, la selección parcial sustentada y la explicación de ausencias. También se puede eliminar la dependencia general de escenas para entidades cuya vigencia esté documentada.

**Seguirán pendientes o aproximados** los polígonos coloniales y de autonomías, las extensiones sin reconstrucción, las sedes con vigencia incompleta, varios cambios efectivos y la cobertura administrativa posterior a 1994. Los documentos privados seguirán siendo referencias contextuales hasta acreditar otro uso. Resolver el motor no resuelve derechos ni las seis retenciones.

El cierre de E19 debe exigir **cobertura explicada de los 511 años**, no presencia artificial de polígonos en todos ellos. Este plan define la implementación futura; no se implementó ni modificó ningún archivo.

<oai-mem-citation>
<citation_entries>
MEMORY.md:131-139|note=[reutilizacion del modelo temporal y propiedad exclusiva de superficies compartidas, contrastadas con E18 actual]
</citation_entries>
<rollout_ids>
01a1735a-fdde-7940-abc9-4a139286f5dd
</rollout_ids>
</oai-mem-citation>

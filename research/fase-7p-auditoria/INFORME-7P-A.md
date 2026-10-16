# FASE 7P-A — Auditoría de prepublicación y trazabilidad

**Proyecto:** Un territorio en el tiempo: cómo se formó la Argentina.

**Corte auditado:** `166c52f6ba8a563c3d25cbafa43c11e898f97418`, referencia `fase-7b-barco` verificada. **Consulta:** 16-10-2026. **Rama de esta auditoría:** `fase-7p-auditoria`.

## 1. Dictamen y alcance

**La publicación continúa bloqueada y esta auditoría no declara al proyecto apto para el concurso.** Hay **282 unidades editoriales, cero aprobaciones**, seis exclusiones vigentes y 31 unidades con defectos de contenido detectados por el mecanismo existente. Además se identifican limitaciones de trazabilidad que ese mecanismo no señala automáticamente. Ningún resultado técnico sustituye una revisión histórica, de derechos o autoral.

La [página oficial del concurso](https://www.udesa.edu.ar/contar-con-datos) confirma una **prórroga hasta el 31 de octubre de 2026**. El PDF oficial descargado sigue siendo idéntico al archivado en el repositorio y conserva el 15 de octubre. También queda una frase antigua de preinscripción en la web. La prórroga expresa de la cabecera y del cronograma es la evidencia actual del día 31; **no se encontró una hora límite**. El plan propone cerrar el día 30, sin suponer cierre a las 23:59.

Se creó `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7p-auditoria` desde el commit exacto solicitado. Se verificó el remoto `git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git`. No se tomaron los cambios posteriores de Sonnet en 7B-2. La auditoría de ese futuro candidato deberá repetirse cuando exista un commit de cierre.

Se leyeron 6P, ledger, 7A, 7B-1, manifiestos vigentes y las auditorías independientes 7B-2A (`cf4f36f`) y 7C-P (`ccde843`). Estas últimas se usan **solo como informes de contexto**: no se fusionan sus ramas ni se incorporan sus catálogos. No se abrieron originales de ANIDA, IPUMS, INDEC 2022 ni archivos arqueológicos sensibles. Los documentos externos consultados ahora permanecen fuera de Git; se registran URL, alcance y hash cuando hubo bytes recuperables.

Todo lo creado queda en `research/fase-7p-auditoria/`. No se modificaron React, CSS, cronología, validadores, manifiestos del producto, estados editoriales ni `frontend/content/aprobaciones.json`. No se generó una compilación pública, no se escribió un ledger sintético y no hubo push, merge o despliegue.

## 2. Inventario real y material de entrega

El inventario se calculó con `loadReview`, `buildInventory` y `evaluate` del **módulo puro existente de 6P**, sobre el paquete del commit auditado. `frontend/docs/revision/unidades.json` coincide por ID y hash con ese cálculo. Las cifras de 6P (215), 7A (278) y 7B-1 (282) describen cortes sucesivos; no son inventarios intercambiables.

| Tipo | Unidades | Aprobadas | Exclusiones | Con problemas de contenido | Con reconocimientos requeridos |
|---|---:|---:|---:|---:|---:|
| Escenas | 54 | 0 | 1 | 0 | 30 |
| Acontecimientos | 144 | 0 | 5 | 21 | 25 |
| Episodios hijos | 7 | 0 | 0 | 0 | 6 |
| Símbolos | 3 | 0 | 0 | 0 | 0 |
| Campeonatos / cultural | 3 | 0 | 0 | 0 | 0 |
| Párrafos de lectura | 26 | 0 | 0 | 6 | 22 |
| Puntos de cámara | 36 | 0 | 0 | 0 | 0 |
| Recursos documentales | 2 | 0 | 0 | 0 | 0 |
| Localizaciones históricas | 4 | 0 | 0 | 4 | 4 |
| Componentes cartográficos | 3 | 0 | 0 | 0 | 0 |
| **Total** | **282** | **0** | **6** | **31** | **87** |

Las columnas no son categorías excluyentes: una unidad puede tener reconocimientos y problemas. Las 245 unidades sin exclusión ni problema detectado **no están aprobadas ni integralmente verificadas**. Las escenas son 44 principales y diez anidadas en siete capítulos; aprobar un padre no aprueba los hijos ni los acontecimientos que cita.

### Qué es obligatorio y qué es una decisión de alcance

| Material | Necesidad para la compuerta actual | Recomendación editorial para la entrega |
|---|---|---|
| `component:censos` | **Obligatorio**, incluye 19 archivos | Revisar individualmente los diez cortes y la procedencia, antes de decidir sobre la unidad agregada |
| Una o más escenas no excluidas | **Al menos una** | Definir un recorrido coherente y acotado; una escena aislada satisface el mínimo técnico, pero no demuestra calidad de la postulación |
| `declaracionPublica` | **Obligatoria**; hoy vacía | Redactar solo después de decidir el alcance real y las limitaciones; no se redacta aquí en nombre del autor |
| Base física 7A | Opcional técnicamente | Recomendada para conservar el mapa continuo y contexto sudamericano; decisión independiente |
| Límites provinciales actuales | Opcional | Pueden quedar fuera; nunca presentarlos como límites históricos |
| Acontecimientos y puntos | No hay mínimo global | Seleccionar por cada escena y revisar cada unidad; sin punto aprobado puede quedar vista general |
| Barco / Santiago: cuatro `place:*` | Opcionales, dependientes de escenas | Mantener fuera hasta resolver fuentes, hipótesis y escala; las escenas no aprueban sus lugares |
| Lecturas, episodios, símbolos, Campeones | Opcionales | No deben desplazar el cierre del relato central ni viajar por aprobación del padre |
| Colton y Aguadita | Opcionales | Decidir archivo individual y uso concreto; pueden omitirse sin impedir una compilación válida |
| Preparación indígena 7B-2A y geometrías 7C-P | No pertenecen a las 282 unidades | Mantener fuera de esta entrega salvo nueva fase resuelta y auditada; no fusionarlas para desbloquear el concurso |

**Datos censales realmente disponibles:** diez GeoJSON de divisiones estadísticas retrospectivas, **4.770 entidades**, 10.408.286 bytes, desde 1869 hasta 2010. Los atributos contienen identificadores, año, nombres, códigos provinciales actuales y banderas de procesamiento; **no contienen población, tasas ni tabulados demográficos**. Los diez cortes no son diez reconstrucciones de soberanía o control efectivo. Comparar cantidad de entidades no equivale a medir expansión estatal ni evolución poblacional.

`cortes-censales.csv` identifica archivo, hash, tamaño y número de entidades de cada corte, con revisión humana pendiente. Las doce copias declaradas en `census/SYNC.json` —diez GeoJSON y dos metadatos— coinciden en bytes y SHA-256. No se reextrajo el ZIP ni se abrieron sus insumos excluidos.

### Fuentes, atribuciones y recursos visuales

El paquete tiene **36 archivos**. Se inventariaron **222 registros de procedencia por catálogo/namespace**, no 222 documentos distintos: 170 fichas narrativas, 15 editoriales, cuatro generales, trece de lugares, cinco recursos físicos, trece entradas del manifiesto de coordenadas y dos recursos documentales. Hay duplicaciones de obras entre catálogos.

En las 170 fichas narrativas se observan diez desalineadas, cuatro marcadas ausentes, dieciséis sin URL HTTP y 32 con el campo de licencia vacío o ausente. Esas cifras se solapan. Una URL presente no acredita acceso actual o respaldo de una frase; una licencia en texto libre no acredita permiso para copiar figuras. Las fuentes no tienen una aprobación independiente en el ledger: se revisan dentro del contenido efectivo de cada unidad. Para evitar que eso oculte permisos, el plan conserva la revisión individual por recurso y obra.

Los 36 puntos se reparten en 26 referencias contextuales, ocho regiones aproximadas y dos emplazamientos comprobados a escala del sitio; no son coordenadas certificadas de actos históricos. El manifiesto 6I conserva URL y hash de sus insumos Georef, GeoNames y OSM; se leyó ese manifiesto, **sin reabrir las descargas históricas**. El hash del punto editorial y el del insumo geográfico son evidencias distintas.

| Recurso | Evidencia disponible | Decisión pendiente |
|---|---|---|
| Base física Natural Earth | Cinco recursos, versiones y hashes; [declaración pública de dominio público](https://www.naturalearthdata.com/about/terms-of-use/) y registro de 7A | Aceptar alcance de la declaración y cautelas por capa; conservar atribución y geografía actual |
| Contorno, diez cortes y límites actuales | [CONICET 11336/149867](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full), CC BY 2.5 AR; ZIP fijado y hashes derivados | Resolver reserva sobre procedencia previa y cesión de la entrega; no confundir declaración del productor con permisos por cada borde |
| Colton 1855 | SHA-256 del archivo individual comprobado; [ficha Commons](https://commons.wikimedia.org/wiki/File:1855_Colton_Map_of_Argentina,_Chile,_Paraguay_and_Uruguay_-_Geographicus_-_ArgentinaChile-colton-1855.jpg), dominio público declarado | Uso como documento consultable, no geometría; revisar encaje temporal, lenguaje histórico y cesión |
| Aguadita | Catálogo declara CC BY 4.0 y cita [Zenodo 13285470](https://zenodo.org/records/13285470) | En esta consulta Zenodo/API no fueron accesibles; renovar comprobación si se elige. Solo ficha factual, sin ubicación ni figuras de terceros |
| Referencias actuales de lugares | Georef, Wikidata, OSM; licencias declaradas CC BY 4.0, CC0 y ODbL | Confirmar exactitud, atribución y alcance de reutilización, sin hacerlas pasar por solares coloniales |
| Tipografía Cormorant Garamond | Dos WOFF2 referidos por `tokens.css`; paquete 5.3.0, licencia OFL-1.1 leída | Verificar avisos de licencia en el paquete final y en la distribución del video/materiales |
| React / D3 | Metadatos y archivos de licencia existentes leídos: React MIT, D3 ISC | Completar inventario de dependencias transitivas y avisos de terceros en la versión exacta a publicar |
| Gráficos propios, símbolos, mapa y textura SVG | Código y datos del proyecto; sin un asset externo adicional en `public/` fuera de `data/` | Documentar creación e intervención humana reales; no inferir autoría creativa de un commit con nombre de persona |

La licencia OFL y las de seis dependencias se leyeron en la instalación ya existente, sin ejecutarla ni modificarla. Sus versiones coinciden con el lockfile; se registra hash de cada archivo de licencia. Es una comprobación parcial, **no un certificado de cumplimiento de todo el bundle**. No hay compilación pública final en este worktree que permita confirmar qué avisos acompañan a los WOFF2.

## 3. Bloqueos, dependencias y acción humana

El detalle **por cada una de las 282 unidades**, con hash completo, fuente pública declarada, licencia declarada, problemas, reconocimientos, dependencias y acción humana está en `inventario-unidades.json` y `.csv`. No son una nueva planilla de aprobaciones: todas las decisiones figuran pendientes y el archivo no es consumido por el producto.

### Bloqueos de la compilación pública mínima

| Prioridad / ID | Unidad o requisito | Estado y evidencia | Problema | Acción necesaria |
|---|---|---|---|---|
| **P0 / G01** | Ledger real | Cero entradas; SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591` | Editorial/autoral | El autor debe revisar y decidir unidades sobre sus hashes finales, con alcances y reconocimientos. La auditoría no los escribe |
| **P0 / G02** | `component:censos` | Sin aprobar; hash `a0ff0f31cbe8260497e139163587616df1109ecb17d227c662bfb145893a82d6`; 19 archivos | Documental y de derechos, con excepción técnica descrita abajo | Revisar diez cortes, metadatos, citas internas y reserva de procedencia; decidir aceptación de esa versión exacta |
| **P0 / G03** | Al menos una escena elegible | 53 no excluidas, ninguna aprobada | Editorial/histórico | Elegir recorrido; cotejar afirmaciones, fuentes asociadas y advertencias. No aprobar las 53 por el mero hecho de no tener `problems` |
| **P0 / G04** | `declaracionPublica` | Cadena vacía | Autoral/editorial | Declarar solo el alcance efectivamente revisado y la distinción entre geografía actual, divisiones censales y hechos históricos |
| **P0 / T01** | Referencias internas de componente | Dos informes internos en `sources.json`, usados por diez períodos globales; `component:censos.problems=[]` | Documental y técnico | Preparar corrección específica fuera de esta fase y nueva inspección del paquete. No basta con aprobar el hash del contenedor |
| **P0 / T02** | Seis decisiones globales 6I | Pendientes y marcadas bloqueantes, pero sin reconocimiento asociado a unidad | Técnico/editorial | Resolver cada decisión y acordar cómo se conserva su revisión exigible. No asumir que `publish:check` las exige |
| **P0 / C01** | Autoría, IA y cesión de concurso | No hay decisión humana ni declaración metodológica final demostradas por el ledger | Autoral / requisitos externos | Evidenciar intervención humana directa y derechos del material elegido antes de aceptar declaraciones del formulario |

Los primeros cuatro son los bloqueos que imprime **hoy** `publish:check`. T01/T02/C01 son hallazgos adicionales de la auditoría; no se presentan como mensajes que el código ya genere.

### Componentes y unidades condicionadas por la selección

| Prioridad / grupo | Aprobación | Fuentes/derechos/procedencia | Bloqueo y acción humana |
|---|---|---|---|
| **P1 — `component:base-geografica`** | Pendiente; hash `ce71e24ff78415f2dfdb0fa16dad86bf97de111087be8fb37781a0cd457c4b4f` | Natural Earth; registro y archivo coinciden | Resolver aceptación editorial; escala 1:10 millones, simplificación y costa actual no autorizan precisión histórica |
| **P2 — `component:limites-actuales`** | Pendiente; hash `92848a1c41df87a0b8a8bf16c9ada7adf6ae4b6388fa20a962eba18bfb6df021` | Derivado de 2010; CC BY 2.5 AR | Opcional. Revisar referencia actual y tratamientos de lo disputado; puede excluirse de la entrega |
| **P1 si se eligen — 21 eventos** | Sin aprobar | Diecisiete eventos afectados por diez fichas 6C desalineadas; cuatro afectados por `6S:S47`. Ver lista exacta en anexos | Reparar por fuente y afirmación antes de revisar el hash; sin lecturas nuevas no hay solución solo técnica |
| **P1 si se eligen — seis párrafos** | Sin aprobar | Cinco afectados por tres fichas ausentes; uno por localizador interno del Pilar | Recuperar fichas originales y cotejar; para el Pilar hay localizador público concreto ya comprobado |
| **P1 si se eligen — cuatro lugares Barco/Santiago** | Sin aprobar; todos con problema R2 | Cuatro unidades, trece fuentes del catálogo, seis entradas sin URL | Reemplazos públicos por afirmación, no por título; revisar hipótesis, referencias actuales, radios de cámara y controversias |
| **P1 — escenas con reconocimientos** | Sin aprobar | Treinta escenas exigen reconocimientos; cuatro incorporan borradores 6L | Resolver cada reconocimiento y leer contenido efectivo, no solo el texto original de 6G |
| **P2 — hijos, lecturas, símbolos, cultural, puntos, recursos** | Sin aprobar | Hash independiente y fuentes en anexo | Revisar solo los elegidos; no heredan aprobación. Omitirlos puede simplificar el cierre |
| **Fuera — seis exclusiones** | No tienen versión aprobable vigente | `scene:s13`; `event:ret:ley-947-1878`, `event:ret:ley-14037-1951`, `event:ret:ley-23775-1990`, `event:6D:h32-conquista`, `event:6E:p1983` | Mantener fuera; no intentar resolverlas con una entrada en el ledger |
| **Fuera — 7B-2A / 7C-P** | Cero aprobaciones en sus informes | Doce candidatos indígenas y once segmentos; derechos, precisión y sensibilidad pendientes | No incorporarlos para cumplir un mínimo técnico. Mantener la retención de AS2 y la separación comunidad/asentamiento antiguo |

La agrupación de eventos de la tabla es orientativa: la fuente exacta y todas las intersecciones se conservan en el anexo por ID. Los defectos documentales no se resuelven porque un test pase; los defectos de ruteo pueden corregirse técnicamente solo después de identificar el documento correcto.

### Dependencias estrictas frente a relaciones editoriales

El código declara **21 aristas de dependencia**: diez escenas anidadas dependen de sus escenas padre; siete hijos dependen de su acontecimiento; cuatro lugares dependen de sus respectivas escenas. El grafo es acíclico y todas las dependencias existen.

Hay relaciones adicionales que no son `deps`: escenas → acontecimientos, párrafos → escenas donde se ofrecen, recurso → escena, destino de cámara → punto, lugar → base física recomendable. El compositor filtra varias de estas relaciones, pero no convierte su aprobación en transitiva. Un lugar no depende técnicamente del componente Natural Earth; su pertinencia visual sigue necesitando decisión editorial. Un recurso aprobado sin una escena de uso puede resultar huérfano; evitar aprobaciones fuera del recorrido elegido.

El mínimo técnico puede incluir una escena sin acontecimientos o con cámara general. Eso no garantiza una explicación histórica respaldada. El orden de revisión debe reconstruir el paquete de lectura de cada escena sin perder la decisión por cada ID.

## 4. Límites del sistema de aprobaciones observados

### T01 — Archivos completos de componentes fuera del detector de marcadores

`component:censos` incluye `sources.json` y `periods.json`. Las dos referencias a informes Fase 1/2 están presentes y los períodos las usan. `buildInventory` calcula el hash del componente sobre la lista de archivos/hashes y no sobre sus fichas resueltas; `withPathCheck` no ve así las rutas internas contenidas en esos archivos. `scanLeaks` excluye deliberadamente del análisis de marcadores todos los archivos pertenecientes a componentes.

Se reprodujo **sin aprobación ni composición pública**: con el ledger real vacío, se pasó a `scanLeaks` un mapa en memoria que contiene únicamente el `sources.json` actual. El archivo contiene marcadores `pending` y `research/`; el detector devuelve `[]`. Esto demuestra el alcance de la excepción, **no una publicación realizada ni que una compilación completa haya pasado**.

La aprobación agregada puede autorizar el contenedor con esa información sin que el detector específico vuelva a alertar. Recomendación: preparar en otra fase un paquete censal con fuentes públicas y metodología claramente separadas, y revisar expresamente el alcance del control sobre metadatos de componentes. La solución no es retirar marcadores para ocultar incertidumbre ni desactivar validadores. Cambiar esos archivos cambia el hash de `component:censos` y requiere revisión nueva.

### T02 — Decisiones globales no conectadas al ledger

Las 36 decisiones de cámara siguen pendientes y marcadas como bloqueantes. El inventario incorpora treinta reconocimientos `6I:*` de escenas y cuatro reconocimientos adicionales de borradores 6L. Seis decisiones tienen `escena=global` y no se asocian a ninguna unidad:

`REV-csv6c`, `REV-licencias`, `REV-gates`, `REV-cartografia`, `REV-fuentes6d`, `REV-sinfuentecoordenada`.

`evaluate` exige los reconocimientos de las unidades, no este grupo global. Se propone resolver cada una antes de publicar y preparar una corrección o procedimiento explícito de comprobación en otra fase. No se modificó su estado, contrato ni ledger.

### Otros límites relevantes

- La detección de fuentes narrativas comprueba fichas ausentes/desalineadas y rutas internas; **no revisa automáticamente el permiso de cada obra, la lectura completa ni el respaldo de cada afirmación**. Dos fuentes narrativas remiten a informes previos sin URL; una pertenece a un evento excluido y otra a un evento ya bloqueado por otro motivo.
- En lugares, la condición específica detecta R2 por el texto de licencia de trabajo interno. Las otras cinco entradas bibliográficas sin URL no son por eso fuentes verificadas. Eliminar R2 no vuelve aprobable de hecho toda la evidencia.
- El hash de una escena no incluye todo el texto y bibliografía de los acontecimientos asociados; estos tienen su unidad propia. Los alcances y reconocimientos deben revisarse en conjunto, aunque las aprobaciones sigan siendo individuales.
- El ledger acredita una decisión declarada sobre un hash; no es una prueba externa de que hubo intervención creativa humana ni una certificación de derechos de terceros. Un commit con autor humano tampoco demuestra por sí solo esa intervención.
- Los informes previos declaran una incidencia de `sync:check` y cuatro fallos de un E2E histórico 6M. Son antecedentes, no resultados de esta ejecución; no se ejecutó sincronización ni se reabrieron sus entradas antiguas para reproducirlos.

## 5. Fuentes locales y reemplazos propuestos

[FUENTES-PUBLICAS-PROPUESTAS.md](FUENTES-PUBLICAS-PROPUESTAS.md) documenta referencias internas, unidades afectadas, URL concreta, pasaje leído, derechos y límites. No se sustituyó ninguna cita.

Los avances utilizables para un futuro trabajo documental son:

- Ficha oficial CONICET recuperada por HTTP: **2026 v2, CC BY 2.5 AR**; el índice de la herramienta web aún mostraba metadatos antiguos. La huella de la respuesta actual permite distinguir ambas consultas.
- Carmignani 2018, PDF pp.25 y 32, respalda localización regional y contexto de los traslados de Barco; no respalda todo el corredor actual ni todas las atribuciones de R2. P.27 requiere contrastar la cronología usada por el atlas.
- Igareta 2010, **Urbanismo colonial temprano en la República Argentina: Aportes desde la arqueología**, especialmente p.13, ofrece contexto arqueológico del problema de emplazamiento y Parque Aguirre; no verifica solares o márgenes exactas. La portada se comprobó: no se tomó el título incompleto del índice web como título bibliográfico.
- Para Castiglione y Doucet se localizaron catálogos públicos. No equivalen a haber leído los libros o actas y no levantan bloqueos.
- Para el párrafo del Pilar se cotejaron art.1 y art.6 en el PDF público que ya cita su ficha; puede proponerse un localizador público en vez de la copia interna.
- Siguen sin fuente suficiente las posiciones individuales de Gargaro/Palacio/Christensen/Castiglione y las tres fichas ausentes sobre mujeres y población afrodescendiente. No se completaron por intuición.

Una obra académica con restricción NC puede consultarse y citarse para hechos; eso no convierte sus mapas o figuras en recursos redistribuibles. No se atribuye una licencia abierta a los escaneos por ser documentos legales antiguos.

## 6. Checklist del concurso

Evidencia normativa: [bases oficiales 2026](https://images.udesa.edu.ar/sites/default/files/2026-07/Bases-y-Condiciones-Contar-con-Datos-2026.pdf), puntos 9–13 y anexos A/C. Se comparó la descarga actual con el archivo local: **371.892 bytes, SHA-256 `3ba2a8c0c41e15d3e6e74c1d1ccea511f19cdd9bedaaba691acb2e266c910540`**. Coinciden. El texto completo se leyó y la página 9 sobre IA se renderizó y comprobó visualmente.

### Requisitos formales y estado comprobado

| Revisión | Exigencia / evidencia | Estado / evidencia de cierre necesaria |
|---|---|---|
| Plazo | Web oficial: 31-10; PDF anterior: 15-10 | Prórroga confirmada; hora pendiente. Cierre interno propuesto el 30 |
| Datos abiertos | Punto 10; fuentes claras y verificables | Depósito y permiso declarado disponibles para base censal; reserva de procedencia previa pendiente; no presentar acceso abierto como permiso universal |
| Método y fuentes | Anexo C: metodología de hasta **200 palabras**, procedencia y decisiones de diseño; links verificables | Pendiente texto humano ajustado al paquete final. No afirmar población o límites históricos inexistentes |
| Licencias y atribuciones | Puntos 12–13 y declaración del formulario | Revisar cada recurso elegido y compatibilidad de uso/cesión; mantener avisos, atribución y cambios |
| Autoría e IA | Anexo A: asistencia permitida bajo supervisión; obra final e intervención humana directa; declaración de herramienta, etapa y finalidad | **Pendiente de acreditación humana real**. La web resume una restricción general; el anexo detalla condiciones. No inferir cumplimiento por haber usado IA solo para código |
| Aplicación dinámica | Punto 11: enlace para examinarla completa y video de funcionamiento | Sin URL pública final comprobada en esta fase. Preparar solo después de las aprobaciones y controles finales |
| Video | Punto 11: **hasta 60 segundos**, reproducción en línea; sin enlace de descarga ni scripts como entrega | Pendiente grabación, duración comprobada y enlace accesible sin cuenta/permisos privados |
| Seudónimo | Punto 10 | Pendiente elección y revisión de portada, URL, créditos propios, video y metadatos; conservar atribuciones de terceros obligatorias |
| Elegibilidad y equipo | Punto 2 / anexo C | Datos y condiciones de las personas por confirmar privadamente; no presumirlos ni guardarlos en Git |
| Categoría | Bases distinguen Historia visual y Exploración interactiva; la web permite postular en ambas | Proponer Historia visual para el relato; el autor decide la presentación. No duplicar inscripciones por inferencia |
| Formulario final | Anexo C; preinscripción no equivale a envío de proyecto terminado | Pendiente comprobación del formulario vigente, adjuntos y acuse de recepción. No se completó ni envió nada |

### Información a preparar para el formulario, sin cargar datos personales

- Persona responsable: nombre/apellido, género u opción de no responder, nacimiento, edad, email, DNI, provincia/localidad, teléfono, ocupación, estudios y seudónimo. Los campos y carácter obligatorio deben verificarse nuevamente en el formulario vigente.
- Equipo: integrantes; institución y aval si corresponde; confirmar representación y permisos de todas las contribuciones.
- Obra: categoría, título, tipo de visualización, metodología de hasta 200 palabras y enlaces a datos/fuentes; URL de aplicación completa y video; material adicional solo si aplica al formato.
- Declaraciones: mayoría de edad/elegibilidad, bases, autoría, permisos y cesión. **No marcar ni redactar como hechos consumados antes de que el autor lo compruebe.** Registrar el acuse fuera de Git sin datos personales públicos.

### IA: matriz de trazabilidad a completar por el autor

| Herramienta citada en encargos/informes | Intervención documentada en el proyecto | Qué falta comprobar personalmente |
|---|---|---|
| Codex | Preparación de datos, reconstrucciones experimentales, código de validación y auditorías, incluida esta | Versión efectiva, etapas incorporadas a la entrega, revisión y decisiones humanas concretas |
| Claude Sonnet | Desarrollo frontend y fases cartográficas según informes/encargos | Qué diseño, texto y geometrías finales fueron seleccionados, comprobados o modificados directamente por el autor |
| Gemini Argon 4 | Informes documentales R2 usados como insumo | Qué afirmaciones se contrastaron; qué se descartó; ninguna salida R2 se declara aprobada automáticamente |
| Otras herramientas | No se infiere un registro completo de sesiones o herramientas | Completar solo las realmente usadas; finalidad, fecha, artefactos y revisión humana |

No se redacta una certificación de supervisión, creatividad u originalidad en nombre de la persona participante. Los informes dicen que no se usaron imágenes generadas en estas fases; esto no es una auditoría exhaustiva de toda la historia de herramientas del proyecto.

### Accesibilidad, móvil y rendimiento: checklist técnica de cierre

Son controles de calidad propuestos para una app usable; las bases consultadas no los convierten en una lista de umbrales normativos específicos.

- [ ] Recorrer la **compilación pública exacta** con teclado, foco visible, lectura lineal y un lector de pantalla; probar movimiento reducido, contraste y avisos de incertidumbre. Un pase de axe no certifica accesibilidad completa.
- [ ] Probar 320 y 390 px, orientación, tacto, zoom, botones y cajón de fuentes; revisar además un teléfono real. En 7B-1 se documentó que a 320×640 algunas fichas se omiten por falta de espacio: aceptación humana pendiente si se entregan los lugares.
- [ ] Repetir regresión del mapa único, diez cortes, historia/Malvinas y capas opcionales elegidas; sin solicitudes a contenido excluido, errores de consola o enlaces rotos.
- [ ] Medir carga fría, transferencia comprimida, picos de memoria, interacción y fluidez en el alojamiento final, con red y CPU limitadas. No trasladar resultados headless al teléfono real como si fueran la misma medición.
- [ ] Comprobar enlaces de app y video en sesión privada y desde móvil; no exigir credenciales o descarga. Verificar duración real ≤60 s y audio/subtítulos si se usan.
- [ ] Revisar avisos OFL/MIT/ISC/ODbL/CC en los archivos distribuidos, con el manifiesto de dependencias y fuentes de la versión final.

Hay evidencia **previa**, no reejecutada aquí: 7B-1 declara 538 pruebas unitarias y 410 E2E en su informe; su JSON de medición registra 58/58 comprobaciones propias. En el Barco III reporta media 22,5 ms y p95 66,8 ms en escritorio por software, y 16,8 ms de p95 en emulación móvil CPU ×4. No se convierte esa emulación en una prueba de dispositivo real ni se presenta como rendimiento de una URL pública no verificada.

## 7. Plan de cierre hasta el 31 de octubre

### A — Revisión humana urgente

1. **Alcance y participación:** decidir recorrido y recursos, categoría, seudónimo, derechos y condiciones de IA/cesión. Mantener fuera lo no resuelto. Registrar qué decisiones creativas y verificaciones realizó efectivamente el autor.
2. **Paquete censal:** decidir si se acepta la declaración CC BY 2.5 AR con la reserva de procedencia previa de `data/LICENCIAS.md`. Revisar cada uno de los diez cortes mediante su fila/hash. La aprobación formal sigue siendo la unidad agregada de 19 archivos, después de revisar sus componentes.
3. **Decisiones globales 6I:** resolver las seis por separado y definir cómo queda acreditado su cumplimiento antes de confiar en una compuerta positiva.
4. **Escenas seleccionadas:** revisar texto efectivo y fuentes por afirmación; reconocer las decisiones de cámara y borradores concretos. Un reconocimiento no es la resolución automática de una duda histórica.
5. **Recursos opcionales elegidos:** revisar cada lugar, facsímil, ficha, párrafo, punto o símbolo por su propio ID/hash. No aprobar por capítulo ni sustituir decisiones por una aceptación general del proyecto.

### B — Investigación documental delegable en una tarea posterior

Otro agente puede preparar, **sin aprobar**, los reemplazos específicos de fuentes internas, las fichas faltantes/desalineadas y el cotejo de actas/libros de Barco. Debe entregar afirmación → documento → página/pasaje → alcance → derechos → discrepancia. No se solicita ni se inició delegación en esta fase.

También puede documentar mejor la cadena previa de la base censal, renovar acceso a Zenodo, reunir condiciones por recurso y proponer un registro de herramientas efectivamente usadas. Si no se consigue respaldo suficiente a tiempo, la salida legítima es reducir el alcance, no inventar una fuente o precisión.

### C — Validación automatizable

Recalcular inventario y hashes después del cierre de Sonnet; detectar cambios desde esta base; validar dependencias y catálogo de fuentes; cotejar archivos contra manifiestos; repetir los controles existentes sin relajarlos; medir rendimiento/accesibilidad del candidato; comprobar duración y enlaces. T01/T02 requieren una tarea técnica explícita antes de probar el circuito completo. **No se implementa aquí.**

Una vez que existan decisiones humanas y el paquete concreto esté aprobado, el flujo previsto es `publish:check` → compilación pública → inspector → pruebas del candidato exacto → revisión final humana. Una aprobación cuyo hash cambió debe volver a revisarse. No reusar una compilación previa después de cambiar el ledger o los datos.

### D — Opcional o experimental que puede quedar fuera

Cuatro lugares de Barco/Santiago si faltan fuentes; Colton, Aguadita, lecturas extensas, episodios hijos, símbolos, Campeones y límites actuales. Las manchas de pueblos permanecen excluidas de toda compilación pública. Los doce candidatos 7B-2A y las dos trazas experimentales 7C-P no son atajos para el concurso: todos conservan bloqueos y requieren trabajo propio. No se condiciona el cierre a completar esa investigación.

### Secuencia de revisión propuesta

| Ventana interna propuesta | Resultado revisable | Control individual conservado |
|---|---|---|
| 16–18 octubre | Selección de alcance; evaluación autoral/IA/derechos; tickets T01/T02 | Lista explícita de unidades y decisiones globales, sin aprobación automática |
| 19–22 octubre | Fuentes reparadas/propuestas y alcance técnico de compuerta revisado en otra tarea | Una ficha y pasaje por afirmación; cada cambio invalida el hash anterior correspondiente |
| 23–25 octubre | Revisión censal y del relato central | Diez cortes por archivo y unidades de escenas/eventos por ID; firma solo de lo comprobado |
| 26–27 octubre | Selección final de puntos, lugares y recursos opcionales; congelar candidato | Padre/hijo, lugar/escena, recurso/archivo y dependencia documentados por separado |
| 28–29 octubre | Comprobaciones del paquete público exacto y lectura humana final | Inspección de contenido, fuentes, exclusiones y avisos; repetir solo lo afectado por cambios |
| 30 octubre | Video final, URL, metodología, formulario y acuse | El autor comprueba campos, declaraciones y material final antes del envío |
| 31 octubre | Margen de contingencia | No se presupone hora de cierre; evitar cambios de alcance e investigaciones nuevas |

Este calendario es una propuesta de trabajo, no una confirmación de disponibilidad de personas ni de tareas ya realizadas. Un agente puede ordenar las revisiones; no puede sustituir las decisiones humanas faltantes.

## 8. Pruebas ejecutadas y evidencias

### Ejecutadas en esta fase

`node research/fase-7p-auditoria/auditar.mjs` comprueba sin escribir los anexos contra el commit auditado. **20 comprobaciones correctas**: ledger y compuerta real; IDs/hashes canónicos; concordancia del inventario de revisión; dependencias existentes y acíclicas; exclusiones; 31 defectos; referencias; doce hashes SYNC; diez cortes/4.770 entidades; archivos de componentes; Colton; registro de base física; serialización de lugares; ausencia de coordenadas en hipótesis; reproducción de T01; lectura JSON; conciliación T02; ledger sin cambios.

El modo `--write` escribe únicamente los anexos dentro de esta carpeta de investigación. No ejecuta generadores del frontend ni crea aprobaciones. El catálogo de lugares coincide con la **serialización del generador**; el texto fuente contiene `-66.0/-26.0` y la salida JSON `-66/-26`, equivalentes numéricamente. Esa diferencia de formato no es un defecto de datos ni se ocultó relajando un validador.

`node frontend/scripts/publish.mjs check` devolvió **código 1 esperado**, con los cuatro bloqueos reales y cero aprobaciones. No se ejecutó `publish build`, porque tiene efectos de escritura/borrado y no corresponde a esta auditoría. No se ejecutaron E2E, build, despliegue, `sync`, generadores de revisión ni pruebas sintéticas de aprobación. Los resultados visuales de los informes son antecedentes identificados como tales.

Se verifican antes del commit: diff de archivos existentes vacío; cambios solo bajo esta carpeta; ledger y manifiestos iguales a sus hashes de lectura; `git diff --cached --check`; rama y padre correctos. Autor y committer del commit local: `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin trailers de coautoría.

### Archivos entregados

- `INFORME-7P-A.md`: dictamen, bloqueos, prioridades y plan.
- `inventario-unidades.json` / `.csv`: 282 filas, hash, estado, fuentes/licencias declaradas, dependencias, reconocimientos y acción humana.
- `fuentes-inventariadas.json`: 222 registros por catálogo, con advertencia de alcance.
- `cortes-censales.csv`: diez cortes para revisión individual, sin decisiones tomadas.
- `FUENTES-PUBLICAS-PROPUESTAS.md`: reemplazos propuestos y pasajes comprobados, sin cambios de citas.
- `auditar.mjs`: comprobaciones de lectura y regeneración exclusiva de los anexos de esta auditoría.
- `evidencias/inventario-resumen.json`: resultados y reproducciones de T01/T02.
- `evidencias/manifest-lectura.json`: hashes de 55 archivos del commit y referencias a los dos informes externos.
- `evidencias/consultas-publicas.json`, `concurso.json`: fuentes consultadas, accesos fallidos, versión de bases y prórroga.
- `evidencias/licencias-dependencias.json`: comprobación parcial de licencias de seis dependencias, sin copiar bibliotecas.

Los anexos no se importan en el producto y no cambian estados editoriales. La auditoría finaliza en 7P-A; las correcciones documentales, técnicas, aprobaciones, publicación e inscripción son tareas posteriores.

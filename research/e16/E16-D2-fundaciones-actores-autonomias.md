La anomalía de actores tiene una **causa de generación verificable**: para los acontecimientos 6S, el adaptador copia a `actors` la autoridad de **todas las entidades relacionadas**, incluidas las entidades anteriores al acontecimiento. La interfaz presenta después esa lista como «Actores mencionados». Esto explica los nombres anacrónicos, pero no justifica presentarlos como participantes.

La investigación también permite mejorar varios respaldos documentales sin alterar los textos integrados por E15-I. Permanecen condicionados, entre otros, el día de Sancti Spiritu, el acto original de la autonomía de San Juan, la fecha inferida de Santiago y la revisión especializada de la escena precolonial.

**No se implementó ninguna propuesta.** Los archivos principales de eventos, escenas, bibliografía, inventario y adaptador conservaron los mismos hashes entre el comienzo y el final de esta inspección.

En lo que sigue:

- **RESUELTO DOCUMENTALMENTE** significa que hay respaldo suficiente para la corrección propuesta, sujeto a decisión editorial.
- **CONDICIONADO** significa que puede formularse una versión prudente, pero queda una reserva precisa.
- **EVIDENCIA INSUFICIENTE** significa que no corresponde afirmar que el problema histórico quedó cerrado.

## 1. Actores: causa y corrección mínima

En [history.mjs](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/scripts/lib/history.mjs:76), el campo se construye con:

```js
actors: [...new Set(es.map(e => e.autoridad))]
```

`es` incluye las entidades conectadas con la transformación; su `autoridad` puede describir la **creación de una entidad anterior**, no la autoridad que participó en el hecho fechado. [EventViews.tsx](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/story/EventViews.tsx:110) muestra el resultado como «Actores mencionados». El tipo [narrativeEvents.ts](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/domain/narrativeEvents.ts:46) solo declara `actors?: string[]`: no distingue participantes de antecedentes.

La corrección mínima recomendada es definir actores **por acontecimiento**, con respaldo documental, y conservar las autoridades de origen en `history.entities[].authority`, identificadas como dato de la entidad. No recomiendo deducir actores automáticamente mediante fechas de nacimiento o muerte: una autoridad histórica puede ser institucional, colectiva o un antecedente pertinente.

### Matriz de listas afectadas

Las listas recomendadas son propuestas para `record.actors`; no cambian `history.entities` ni sus relaciones.

| ID | `actors` actual | `actors` recomendado | Resultado |
|---|---|---|---|
| `event:6S:T10` | `["Carlos III","Felipe II","Corona"]` | `["Carlos III","Corona"]` | **RESUELTO DOCUMENTALMENTE:** Felipe II corresponde a la gobernación antecedente de 1563, no al acto de 1783. |
| `event:6S:T13` | `["Carlos III","Segundo Triunvirato"]` | `["Segundo Triunvirato"]` | **RESUELTO DOCUMENTALMENTE:** Carlos III está asociado a Córdoba del Tucumán como entidad antecedente. |
| `event:6S:T14` | `["Carlos III","Posadas; luego autoridades provinciales"]` | `["Posadas; luego autoridades provinciales"]` | **RESUELTO DOCUMENTALMENTE** para retirar el antecedente; la expresión restante comprende etapas posteriores y debe leerse como tal. |
| `event:6S:T15` | `["Carlos III","Gervasio A. de Posadas"]` | `["Gervasio A. de Posadas"]` | **RESUELTO DOCUMENTALMENTE.** |
| `event:6S:T16` | `["Carlos III","Cabildo y autoridades locales"]` | `["Cabildo y autoridades locales"]` | **RESUELTO DOCUMENTALMENTE.** |
| `event:6S:T17` | `["Autoridades provinciales","Carlos III"]` | `["Autoridades provinciales"]` | **RESUELTO DOCUMENTALMENTE** para la lista; los actos concretos de instalación siguen condicionados. |
| `event:6S:T21` | `["Carlos III","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | **RESUELTO DOCUMENTALMENTE.** |
| `event:6S:T22` | `["Carlos III","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | **RESUELTO DOCUMENTALMENTE** para la lista; no convertir una fecha conmemorativa en creación comprobada. |

El mismo mecanismo afecta a cuatro unidades expresamente incluidas en el apartado de autonomías:

| ID | `actors` actual | `actors` recomendado | Causa |
|---|---|---|---|
| `event:6S:T19` | `["Segundo Triunvirato","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | El Triunvirato pertenece a la entidad cuyana anterior. |
| `event:6S:T23` | `["Gervasio A. de Posadas","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | Posadas es autoridad asociada a la reorganización de 1814. |
| `event:6S:T25` | `["Gervasio A. de Posadas","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | Igual propagación desde la entidad anterior. |
| `event:6S:T27` | `["Gervasio A. de Posadas","Autoridades provinciales / cabildo"]` | `["Autoridades provinciales / cabildo"]` | Igual propagación; no se acredita a Posadas como actor del acto de 1834. |

Estas cuatro correcciones de lista son **RESUELTAS DOCUMENTALMENTE como correcciones de procedencia del dato**; sus fechas y actos tienen estados separados en la sección 3.

**Alcance potencial:** cualquier acontecimiento 6S construido por esa línea puede heredar autoridades de entidades relacionadas. No he hecho una auditoría general de todos ellos. La implementación debería limitar expresamente los cambios a los IDs autorizados y comparar el inventario completo para identificar cualquier efecto adicional antes de aceptarlo.

## 2. Fundaciones y reorganizaciones coloniales

### `event:6C:sancti-spiritu-1527` — **CONDICIONADO**

**Actual:**

- `date`: `9 de mayo de 1527 (fecha tradicional; confirmar acta)`.
- `history.start`: `1527-05`, precisión de mes.
- La corrección 6L efectiva usa `date: "1527"` y un resumen que evita un día exacto.
- La reserva del registro dice que la fecha y la coordenada requieren fuente específica y que el registro no es publicable en esa versión.

**Evidencia:** Iban Sánchez-Pinto y Gabriel Cocco, «Si Dionisio lo dice, o no? Sancti Spiritus y el acto de toma de posesión del territorio», *Páginas*, 2021, pp. 5–7 y 17–19 del PDF: distinguen las fechas propuestas por la historiografía, el Pentecostés del 9 de junio y su hipótesis de llegada el 14–15 de mayo. No encontré en ese estudio una confirmación del **9 de mayo**. Los autores no presentan su reconstrucción como prueba concluyente de un acta formal de fundación. Se consultaron los apartados citados del artículo, que analiza y reproduce pasajes de documentación expedicionaria; no el manuscrito original. [Artículo de la UNR](https://revistapaginas.unr.edu.ar/index.php/RevPaginas/article/download/471/pdf/1808).

**Propuesta exacta:**

- `date`, actual: `9 de mayo de 1527 (fecha tradicional; confirmar acta)`.
- `date`, recomendado: `1527; día de establecimiento discutido`.
- Reserva recomendada: `El 9 de junio es una fecha conmemorativa asociada a Pentecostés. Una reconstrucción documental propone la llegada a mediados de mayo; no acredita un día único de establecimiento ni un acta formal de fundación.`

Revisar también `history.start: "1527-05"` y su precisión: la hipótesis de llegada en mayo no equivale necesariamente a la fecha completa del establecimiento. La decisión cartográfica y la localización no forman parte de esta propuesta.

### `scene:qc-tucuman` y `event:6R:gobernacion-tucuman-1563` — **CONDICIONADO**

**Escena actual, `lead` y `comprehension`:**

> La Gobernación del Tucumán fue separada de Chile y vinculada a Charcas dentro del orden peruano. La disposición del 29 de agosto de 1563 es un cambio administrativo.

**Evidencia:** Alí Enrique López Bohórquez, «La Real Audiencia de Charcas (1561–1567): conflictos jurisdiccionales de una audiencia subordinada», 1987, p. 757 y nota 39, identifica una **real provisión** del 29 de agosto de 1563 que amplía la jurisdicción de Charcas e incluye Tucumán, Juríes y Diaguitas apartados de Chile. Consulté ese pasaje y su referencia secundaria, no el instrumento archivístico original. Una descripción PARES también identifica la provisión y reproduce un fragmento, pero su apertura directa respondió con limitación de acceso durante la consulta. [Estudio académico](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1987/vol70/no279/8.pdf); [descripción PARES](https://pares.cultura.gob.es/BicentenarioIndependencias/catalogo/description/7017176).

**Propuesta para ambos campos de la escena:**

> Una real provisión del 29 de agosto de 1563 incluyó Tucumán, Juríes y Diaguitas en el distrito de la Audiencia de Charcas, al separarlos de la gobernación de Chile. La disposición no demuestra por sí sola una aplicación inmediata ni control uniforme.

En el acontecimiento, conservar `date: "1563"` y su reserva sobre el acto de creación mientras no se cotejen los instrumentos originales. La provisión de jurisdicción de Audiencia no debe presentarse automáticamente como el único acto de creación e implantación de la gobernación.

### `event:6C:mendoza-1561` — **CONDICIONADO**

**Actual:** `date: "2 de marzo de 1561"`; reserva: «Fecha precisa requiere cotejo de acta/estudio completo».

La descripción archivística PARES identifica un plano y acta de fundación fechados el 2 de marzo de 1561 y atribuidos a Pedro del Castillo; la página educativa de Mendoza enlaza una transcripción. Se consultaron la descripción indexada y la página educativa, no la imagen archivística íntegra. [PARES, AGI MP-BUENOS_AIRES,221](https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/17052); [Dirección General de Escuelas de Mendoza](https://www.mendoza.edu.ar/2-de-marzo-fundacion-de-la-ciudad-de-mendoza/).

**Recomendación:** mantener el `date` actual. Sustituir la reserva:

- Actual: `Fecha precisa requiere cotejo de acta/estudio completo.`
- Recomendada: `La fecha y el acto se identifican en una descripción archivística; falta cotejar la imagen o una edición crítica del acta y distinguirlos de la fundación posterior de 1562.`

### `event:6C:cordoba-1573` — **CONDICIONADO**

**Actual:** `date: "Acto fundacional 6 de julio; traza en el emplazamiento definitivo en agosto de 1573"`. El `summary` distingue el 6 de julio del diseño de la traza el 28 de agosto y cita a Luque Colombres.

La fuente integrada `6C:S05` figura como artículo completo leído; no consta en esta inspección el cotejo directo de las actas citadas. **Mantener el texto actual** y la reserva «verificar con actas citadas». La corrección mínima es bibliográfica: agregar en el uso de `6C:S05` el apartado y páginas exactas de Luque Colombres una vez cotejados en el PDF; no atribuir esa lectura a una comprobación primaria ya realizada.

### `event:6C:jujuy-1593` — **CONDICIONADO**

**Actual:** `date: "1593 (día por verificar)"`; reserva: «Nombre exacto de 1593 por verificar».

La fuente institucional de la Universidad Nacional de Jujuy conmemora el 19 de abril de 1593 y usa «San Salvador de Velazco en el Valle de Jujuy». Es una reseña institucional, no una edición crítica del acta; además contiene otros datos que requieren cotejo, por lo que no conviene tratarla como prueba suficiente de todos los detalles. [UNJu, conmemoración](https://unjudiario.unju.edu.ar/tapa/19-de-abril-433-anos-de-la-fundacion-de-san-salvador-de-velazco-en-el-valle-de-jujuy).

**Propuesta:**

- `date`, actual: `1593 (día por verificar)`.
- `date`, recomendado: `1593; el 19 de abril es la fecha conmemorativa, pendiente de cotejo del acta`.
- Mantener la reserva sobre el nombre exacto. No incorporar un nombre definitivo hasta cotejar el documento o una edición crítica.

### `event:6C:buenos-aires-1580` — **RESUELTO DOCUMENTALMENTE para fecha y actor, con reserva de edición**

**Actual:** `date: "1580-06-11"`; `actors: ["Juan de Garay"]`; reserva: «Fecha y fundador necesitan cotejo documental antes de edición final».

La transcripción consultada del acta se fecha el 11 de junio de 1580 y atribuye el acto a Juan de Garay; nombra la ciudad de la Trinidad y el puerto de Santa María de Buenos Aires. Se leyó la transcripción, no el original. [Acta de fundación, transcripción](https://es.wikisource.org/wiki/Acta_de_fundaci%C3%B3n_de_Buenos_Aires_%281580%29).

**Propuesta:** conservar `date` y `actors`. Cambiar la reserva:

> Fecha y autor del acto cotejados en una transcripción; falta identificar y cotejar la edición o imagen archivística. No inferir capitalidad desde 1580.

Añadir la transcripción como fuente con localizador «acta, inicio y disposición de fundación», sin describirla como lectura del original.

### `event:6R:la-rioja-1591` — **CONDICIONADO**

**Actual:** `date: "1591"`; actor `Juan Ramírez de Velasco`; reserva: «Año y fundador de resumen académico; falta acta/estudio específico».

Una publicación disponible en la biblioteca del INDEC reproduce un pasaje del acta y remite a la transcripción de Amílcar Razori, *Historia de la Ciudad Argentina*, tomo I, p. 265; el pasaje fecha el acto el 20 de mayo de 1591. Solo fue accesible el extracto indexado: la apertura del PDF completo superó el límite de tamaño. [Publicación con transcripción atribuida a Razori](https://biblioteca.indec.gob.ar/bases/minde/1c1980b13.pdf).

**Propuesta prudente:** mantener `date: "1591"` hasta cotejar la página completa y la edición. Sustituir la reserva por:

> Una transcripción secundaria atribuye el acto al 20 de mayo de 1591; falta cotejar la edición citada y, si está disponible, el acta. No convertir límites administrativos en dominio efectivo.

### `event:6R:santa-fe-old-to-current` — **CONDICIONADO**

**Actual:** `date: "1651-1660"`; `summary: "Fuente oficial identifica Cayastá y traslado posterior"`; reserva: «Intervalo gradual por revisar».

La Academia Nacional de la Historia reproduce un estudio que sitúa el establecimiento del Cabildo en el nuevo sitio en 1660 y advierte que permanecieron habitantes en la ciudad vieja. Se consultó el pasaje indexado de p. 113; no las actas originales. [Academia Nacional de la Historia, p. 113](https://repositorio.anh.org.ar/bitstream/anh/773/1/Estampas%20de%20Santa%20Fe%20de%20Leoncio%20Gianello%20-%20C.%20Gianello%20de%20Suarez.pdf).

**Propuesta:**

- Mantener `date: "1651-1660"` como intervalo de la **mudanza institucional**, no como fecha única en que se desplazó toda la población.
- `summary` actual: `Fuente oficial identifica Cayastá y traslado posterior`.
- `summary` recomendado: `El traslado desde Santa Fe la Vieja fue gradual. En 1660 el Cabildo se estableció en el nuevo sitio, mientras aún permanecían habitantes en el antiguo.`

Mantener «Itinerario desconocido» y la prohibición de dibujar una trayectoria.

### `event:6S:T05` — **EVIDENCIA INSUFICIENTE**

**Actual:** `date: "1548"`; `summary: "Límites textuales originales no adquiridos."`

Memoria Chilena explica que La Gasca confirmó a Pedro de Valdivia como gobernador, pero esa reseña no identifica por sí sola el instrumento exacto ni sus límites. [Biblioteca Nacional de Chile, Pedro de Valdivia](https://www.memoriachilena.gob.cl/602/w3-article-767.html).

**Propuesta:** mantener la reserva actual y no completar límites. Para un texto provisional más preciso:

> En 1548 Pedro de La Gasca confirmó el gobierno de Pedro de Valdivia. Falta cotejar el instrumento y distinguir su título, límites y aplicación de las etapas anteriores.

Campos a revisar: `title`, `summary`, fuente y localizador; **no cambiar fechas cartográficas**.

### `event:6S:T07` — **CONDICIONADO**

**Actual:** `date: "1617"`; `summary: "Cédula original y aplicación pendientes; no interpolar año con polígonos actuales."`

Alejandro Audibert reproduce en su estudio el texto de una cédula fechada en Madrid el **16 de diciembre de 1617** que divide el gobierno en dos. Consulté esa transcripción secundaria, no la cédula original. La cronología de implantación requiere evidencia adicional. [Audibert, capítulos sobre la división](https://www.portalguarani.com/1661_alejandro_audibert__/15000_los_limites_de_la_antigua_provincia_del_paraguay__capitulos_ix_al_xv_doctor_alejandro_audibert.html).

**Propuesta:**

> Una cédula fechada el 16 de diciembre de 1617 dispuso dividir el gobierno en dos. Se consultó una transcripción secundaria; quedan por cotejar el original y la instalación efectiva de las autoridades.

Mantener `date: "1617"` si el contrato solo necesita el año. No convertir la disposición en un mapa de control efectivo.

## 3. Autonomías y campañas

### `event:6S:T19` — San Juan — **CONDICIONADO**

**Actual:** `date: "1820-03-01"`; `summary: "Necesita cotejo del acta original."`

Una transcripción del acta comienza con el 1 de marzo de 1820 y distingue la independencia de hecho previa de la declaración adoptada entonces. No consulté el original. Una página institucional menciona 1821 para un episodio y 1820 para la declaración, y un material educativo da otra fecha de marzo; esa discrepancia no debe ocultarse. [Transcripción del acta](https://es.wikisource.org/wiki/Acta_de_autonom%C3%ADa_de_la_Provincia_de_San_Juan); [Cámara de Diputados de San Juan](https://diputadossanjuan.gob.ar/institucional/algo-de-historia/historia-del-poder-legislativo-de-san-juan); [material educativo provincial](https://archivoseducacion.sanjuan.gob.ar/educacion/archivos/Documento_SanJuanyYo.pdf).

**Propuesta de `summary`:**

> Una transcripción fecha el acta de autonomía de San Juan el 1 de marzo de 1820 y menciona una independencia de hecho anterior. El original y las discrepancias de otras referencias requieren cotejo.

Mantener la fecha actual con esa calificación; corregir también `actors` según la tabla.

### `event:6S:T23` — Santiago del Estero — **CONDICIONADO**

**Actual:** `date: "1820-04-27"`; `summary: "Día inferido historiográficamente; el acta no lo inscribe según S38."`

**Propuesta:** conservar el `summary` exactamente como está y mantener la reserva `Día convencional inferido; acta sin fecha según Gargaro`. La fecha es útil como referencia convencional, pero el campo de precisión diaria no debe interpretarse como fecha escrita en el acta. Para una integración posterior, ajustar la descripción de precisión o incluir esa calificación donde se muestre la fecha. La revisión íntegra de `6S:S38` y del documento sigue pendiente; la ficha actual registra extracto indexado.

### `event:6S:T24` — Repúblicas de Entre Ríos y Tucumán — **CONDICIONADO**

**Actual:** `date: "1820"`; `summary: "Actas, distritos y vigencias precisas pendientes; no animar fusión territorial."`

La Legislatura de Tucumán sitúa la sanción de la constitución tucumana el 6 de septiembre de 1820; se consultó el extracto indexado de su historia institucional. Un estudio académico sobre Entre Ríos analiza un reglamento y un censo de 1820, con jurisdicciones y prácticas de gobierno que no equivalen a una unión de provincias actuales. Se consultó el apartado pertinente del estudio. [Legislatura de Tucumán](https://app2.legislaturadetucuman.gob.ar/conoce_hist); [estudio sobre Entre Ríos](https://www.anuarioiha.fahce.unlp.edu.ar/article/download/aihae195/18348?inline=1).

**Propuesta de `summary`:**

> En 1820 se organizaron experiencias políticas denominadas repúblicas en Entre Ríos y Tucumán. Sus actos, distritos y vigencias deben distinguirse; no representan una fusión de provincias actuales.

Mantener el año y las reservas sobre actas, control, distritos y sucesión posterior a Ramírez.

### `event:6S:T25` — Catamarca — **CONDICIONADO**

**Actual:** `date: "1821-08-25"`; `summary: "Fuente conmemorativa; cotejar original."`

Una reseña de 2022 identifica el acta en el Archivo Histórico de Catamarca, libro de actas capitulares 9, ff. 259v–261, y la fecha el 25 de agosto de 1821. Es una identificación secundaria del documento; no se consultó el libro original. [Reseña y localizador archivístico](https://www.elancasti.com.ar/edicion-impresa/aspectos-relevantes-la-firma-del-acta-declaracion-la-autonomia-catamarca-n505489).

**Propuesta de `summary`:**

> El 25 de agosto de 1821 un cabildo abierto declaró la autonomía de Catamarca. Una reseña identifica el acta en el libro capitular 9, ff. 259v–261; falta cotejar el documento.

Mantener la reserva sobre organización efectiva y límites. La frase de la entidad residual —«1821 es fase de consolidación, no acta de creación nueva»— se refiere al **Tucumán residual**, no debe trasladarse a la declaración catamarqueña.

### `event:6S:T27` — Jujuy — **CONDICIONADO**

**Actual:** `date: "1834-11-18"`; `summary: "Reconocimiento y límites pendientes."`

Un estudio académico describe el cabildo abierto que decidió la separación y nombró a Fascio gobernador provisorio; una página oficial identifica la fecha y menciona un reconocimiento salteño del 2 de diciembre. Esta última página tiene una contradicción interna sobre la fecha de Castañares, por lo que el reconocimiento debe seguir condicionado hasta cotejar el decreto original. [Estudio sobre prácticas asambleístas](https://www.scielo.br/j/alm/a/549LCtHJr9kpBxVxySD8JJG/?lang=es); [Casa de Jujuy, relato institucional](https://casadejujuy.jujuy.gob.ar/2019/11/15/18-de-noviembre-autonomia-politica-de-jujuy/).

**Propuesta de `summary`:**

> El 18 de noviembre de 1834 una reunión en Jujuy declaró su separación de Salta y designó una autoridad provisoria. El reconocimiento salteño y los límites requieren cotejo documental.

### `event:6D:h12-reveses` — Vilcapugio y Ayohuma — **CONDICIONADO**

**Actual `summary`:**

> Después de Salta, el ejército de Belgrano sufrió derrotas en Vilcapugio y Ayohuma, en el Alto Perú, y tuvo que retirarse.

El Instituto Nacional Sanmartiniano publica un capítulo de Bartolomé Mitre que identifica ambas derrotas y sus fechas. Es una obra historiográfica antigua, no un parte primario; durante la consulta se obtuvo el extracto indexado y la apertura directa respondió 403. [Instituto Nacional Sanmartiniano, capítulo de Mitre](https://sanmartiniano.cultura.gob.ar/noticia/historia-de-san-martin-y-de-la-emancipacion-sudamericana-de-bartolome-mitre-capitulo-4-el-combate-de-san-lorenzo-1813-1814/).

**Recomendación:** conservar el resumen y `estado:condicionado`. Antes de cerrar la observación, acceder al texto completo y añadir una investigación especializada o documento militar con localizadores para las derrotas y la retirada. El extracto nuevo mejora la identificación de una fuente posible, pero no acredita por sí solo una lectura documental completa.

## 4. Escena precolonial y acontecimiento asociado

### `scene:s01` — **CONDICIONADO**

La corrección 6L identifica explícitamente como pendiente la revisión del **alcance regional, atribución, agencia y perspectivas indígenas**. 6I propone revisar esos aspectos con especialistas y voces indígenas. No hay evidencia en los archivos consultados de que esa participación ya haya ocurrido. Véanse [correcciones-propuestas.csv](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6L-correcciones-publicacion/correcciones-propuestas.csv) y [revisión priorizada 6I](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6I-georreferenciacion/revision-editorial-priorizada.md:18).

**Texto actual recomendado:** conservarlo. En particular, ya dice:

> Esta síntesis no representa todas las historias ni sustituye las voces de los pueblos indígenas.

La bibliografía existente permite atribuir algunas afirmaciones y precisar sus límites: `6C:S01` tiene lectura parcial de pp. 23–24; `6C:S02` y `S03` constan como resumen o ficha. Eso **no resuelve** la revisión especializada ni la ausencia de participación documentada. Mantener `6L:pendiente` y `6I:REV-s01`.

### `event:6C:precolonial-diversity` — **CONDICIONADO**

**Resumen actual recomendado:** conservarlo como borrador, con sus tres reservas: bibliografía principalmente académica, no exhaustividad y prohibición de polígonos étnicos.

La planilla 6L pide revisión individual de esta ficha y de sus fuentes. La relación con la escena no transfiere una eventual decisión de una unidad a la otra. La bibliografía disponible permite precisar qué se leyó; no acredita representación completa de pueblos, territorios o voces.

## 5. Trazabilidad bibliográfica de E15-I

`unresolved` tiene un significado técnico preciso. En [catalog.mjs](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/bibliography/catalog.mjs:89), aparece cuando un alias no tiene identidad registrada: se asigna `id: unresolved:<alias>` y `code: null`. **No equivale automáticamente a fuente inexistente**, pero tampoco acredita identidad bibliográfica normalizada ni lectura suficiente.

| Unidad | Identidades sin resolver observadas | Evaluación y corrección propuesta |
|---|---|---|
| `event:6C:virreinato-1776` | `6C:rc-virreinato-1776`, `6C:comadran-ruiz` | Ambas tienen título, URL y estado de lectura. Registrar identidades propias tras verificar la obra y edición; no inventar códigos. Para la cédula, localizador «disposición de 1 de agosto de 1776, transcripción»; para Comadrán, apartado IV, pp. 159–163, si se conserva la lectura documentada. El localizador actual «Candidato heredado 6C…» es genérico y engañoso para fuentes añadidas en E15-I. |
| `event:6D:h04-mayo` | `6D:acta-25-mayo-1810`, `6D:circular-27-mayo-1810` | Las fichas identifican transcripciones y localizadores del acta y la circular; el estado registrado es lectura parcial. Crear identidades separadas si se validan sus ediciones. No cambiar `parcial` a lectura íntegra ni presentar Wikisource como original archivístico. |
| `event:5D:pacto-flores-1859` | `6S:S66`, `editorial:moreno-2017`, `editorial:pacto-flores-1859-educar` | Los dos primeros apuntan al mismo artículo de Moreno y al mismo PDF: existe evidencia suficiente para **proponer** una identidad común, sujeta a confirmar edición y metadatos. La transcripción de educ.ar requiere identidad propia o correspondencia comprobada con una identidad existente; no agruparla solo por tratar el mismo pacto. Conservar el localizador de Moreno pp. 22–23 y el de educ.ar pp. 1–3, junto con la errata de portada documentada por E15-I. |
| `event:6D:h28-dos-organizaciones` | No observé identidades `unresolved` en su bibliografía efectiva. | Mantener los localizadores precisos ya presentes para `6D:agn-ba` y distinguirlos de usos genéricos heredados. Revisar por afirmación los usos «Ver fuentes y acontecimientos asociados»; no convertirlos en cotejos nuevos. |

**Estado general: CONDICIONADO.** La identidad de una obra y su grado de lectura son decisiones distintas. Cambiar identidades, variantes o localizadores puede cambiar el hash editorial de las unidades que los incorporan, incluso cuando el texto narrativo no cambie. Antes de cualquier integración hay que identificar todos los usos compartidos y evitar una modificación global accidental.

## 6. Decisiones del autor y orden de implementación posterior

El autor debería decidir expresamente:

1. Si acepta la semántica propuesta: `actors` como participantes del acontecimiento y `history.entities[].authority` como procedencia de cada entidad.
2. Si acepta las versiones prudentes propuestas para Sancti Spiritu, Tucumán 1563, Santa Fe y las autonomías, manteniendo las reservas indicadas.
3. Si desea mantener en `s01` el borrador actual mientras se obtiene la revisión especializada y se documenta, si corresponde, la participación indígena.
4. Si autoriza normalizar las identidades bibliográficas identificadas y completar localizadores, sin ampliar el grado de lectura.
5. Qué pendientes documentales deben resolverse antes de la revisión final de cada ID y nuevo hash.

Orden recomendado:

1. Definir la semántica y los datos explícitos de actores para los IDs autorizados.
2. Incorporar las fuentes y reservas documentales verificadas, sin tocar geometrías ni fechas cartográficas.
3. Actualizar únicamente los textos aceptados por el autor y conservar los estados condicionados.
4. Normalizar identidades bibliográficas tras revisar sus usos compartidos.
5. Recalcular hashes y dependencias; presentar cada nueva versión para revisión humana individual.

Para la integración posterior, las pruebas de regresión deberían verificar que:

- Las doce listas de actores propuestas coinciden exactamente con las aprobadas y que las autoridades antecedentes siguen disponibles en sus entidades históricas.
- Ninguna autoridad anterior se propaga automáticamente a `actors` solo por pertenecer a una entidad relacionada.
- Los acontecimientos y dependencias fuera del alcance conservan sus IDs y hashes, salvo cambios previamente identificados y autorizados.
- Las reservas, estados condicionados y reconocimientos 6L/6I persisten.
- Los localizadores no elevan una lectura parcial, transcripción o extracto a consulta directa del original.
- No cambian geometrías, precisión cartográfica ni retenciones.

No ejecuté esas pruebas porque podrían requerir generación o escritura y esta tarea es de solo lectura.
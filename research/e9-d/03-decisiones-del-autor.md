# E9-D — Decisiones del autor y procedimiento de cierre

26 de octubre de 2026. Ningún texto de este documento está firmado, seleccionado o aprobado. Las planillas no se importan al registro de aprobaciones.

## Orden propuesto

1. **Cartografía completa — D22:** revisar la nueva prueba de identidad y elegir el fundamento de suficiencia del permiso publicado o solicitar la confirmación focal preparada en [01](01-cartografia-y-derechos.md). La recomendación es conservar los diez cortes con la licencia específica y las condiciones documentadas, sin declarar derechos ajenos. No hay un permiso nuevo recibido de terceros.
2. **Representación — D23:** revisar D.E.21, Martín García y las otras incidencias 4B a escala real, decidir qué presentación conserva su función sin fingir precisión, y encargar a quien corresponda las medidas de interfaz que falten. Una aproximación con procedencia es admisible; una deformación grave necesita resolución concreta de idoneidad.
3. **Veinte aportes propios — D01–D20:** revisar individualmente las filas de [derechos-propios-20.csv](derechos-propios-20.csv), identificar titulares/contribuciones y elegir autorización y atribución. No son veinte licencias de terceros por conseguir.
4. **Once revisiones censales — D01–D04, D15–D21:** completar [revisiones-censales-11.csv](revisiones-censales-11.csv). Son cinco periodizaciones auxiliares y seis definiciones de ranuras sin datos. No representan once cartografías pendientes de crear. Los diez censos conservan revisión técnica `in_review`; la ausencia de un valor literal `pending` adicional no equivale a revisión histórica humana final de esos diez cortes.
5. **Contenido histórico retenido y fuentes restantes:** resolver las [seis fichas](02-seis-exclusiones.md), las referencias de los seis acontecimientos aún incompletos y las cuatro localizaciones. Conservar las 54 escenas como objetivo; no convertir la aprobación parcial permitida por la herramienta en una selección editorial reducida.
6. **Cierre formal — D24/D25 y atlas entero:** revisar las cuatro fuentes auxiliares introducidas en E7-P2B en su alcance original; luego, cuando terminen E8-I y las correcciones autorizadas, congelar los bytes y producir hashes definitivos. Revisar escenas, acontecimientos, hijos, párrafos, puntos, lugares, recursos, componentes, símbolos y epílogo individualmente. Cerrar con declaración pública del autor y aprobación humana, sin firmas de los agentes.

## Alcance de los veinte aportes

| Grupo | Cantidad | Fichas E7-P2B | Qué se autoriza si el autor así lo decide |
|---|---:|---|---|
| Resúmenes auxiliares | 5 | D01–D04, D15 | Textos propios y rótulos identificados de precolonial, colonización, virreinato, independencia y actualidad |
| Resúmenes censales | 10 | D05–D14 | Síntesis y textos propios identificados de cada corte 1869–2010 |
| Definiciones de categorías sin geometría | 5 | D16–D20 | Textos de jurisdicción, control, presencia cultural, reclamos y acontecimientos |

La sexta ranura, referencia contemporánea (D21), tiene otro estado de licencia y necesita revisión humana. Sus términos IGN no prueban autoría o derechos de cualquier redacción propia que se le agregue. La tabla de veinte reproduce los **veinte campos pendientes existentes**; no constituye una afirmación exhaustiva de titularidad de todos los textos del atlas.

Cada fila conserva registro, insumo editable, objeto textual y SHA-256 de ese objeto. El hash de texto permite identificar la lectura; **no es el hash editorial de `component:censos` ni una aprobación de publicación**. Su contenido exacto está en [textos examinados](evidencia/textos-propios-examinados.json).

### Texto concreto para completar, si corresponde

> He leído los textos y campos individualizados en las filas [IDs y hashes]. Identifico como aportes propios [personas y contribuciones], con las siguientes excepciones o aportes de terceros: [detalle]. Respecto de los derechos que efectivamente puedo autorizar, elijo [modalidad y alcance], con la atribución [texto]. Esta declaración no alcanza a cartografía, fotografías, testimonios o textos ajenos y no los presenta como propios. Las referencias y reservas indicadas se conservarán. Persona y fecha: [completar].

**Alternativas sin preselección:** licencia abierta elegida expresamente —por ejemplo CC BY 4.0 si es la voluntad informada del titular—; autorización específica de reproducción, adaptación y distribución de esos aportes en el atlas público, precisando si alcanza posteriores reutilizaciones y las condiciones del concurso; o aclaración previa de titularidad/contribuciones. No basta “apruebo todo” para elegir una licencia o cubrir materiales ajenos. La edición asistida por IA y los aportes humanos deben describirse de forma veraz, sin atribuir al autor una creación o cesión inexistente.

No se cambiaron los veinte `license.status`, los once `validation.status` ni los textos. Una fase autorizada deberá trasladar las decisiones reales a sus insumos, con atribuciones y condiciones exactas, y regenerar los catálogos. Si una decisión cambia la redacción, deberá revisarse la nueva versión.

### Texto concreto para las once revisiones

> Revisé el registro [ID / hash de revisión], sus fuentes y sus límites de uso. Mi conclusión es [describir revisión efectiva, reservas o correcciones]. Para un período auxiliar, evalué su periodización editorial y la ausencia de polígono; para una ranura `no_data`, evalué su definición y promesas de representación. No declaro validada una geometría que no existe. Revisor, competencia/función y fecha: [completar].

Elegir entre revisión suficiente con reservas expresas, correcciones concretas o necesidad de otra revisión competente. El estado resultante debe describir lo realmente revisado y ajustarse al contrato existente; no completar `validated` por conveniencia de la compuerta.

## Reconocimientos generales propuestos

Texto para que el autor revise y adapte como declaración de alcance, **no insertado** en `declaracionPublica`:

> Este atlas articula 54 escenas, acontecimientos, diez cortes censales, evolución territorial, símbolos históricos y un epílogo. Sus fuentes se identifican por recurso y sus derechos conservan condiciones específicas. Los cortes censales son reconstrucciones estadísticas retrospectivas adaptadas para la web: no acreditan fronteras políticas, control efectivo ni continuidad de unidades. Jurisdicción nominal, presencia, reclamo y control son categorías distintas. Las fechas aproximadas, discrepancias y ausencias de geometría se explicitan en cada caso; no equivalen a ausencia de población o de historia. Las réplicas y comparaciones documentales de símbolos se identifican como tales. Los aportes editoriales y la asistencia de herramientas se acreditan conforme al trabajo efectivamente realizado. [Agregar alcance definitivo, responsabilidades y limitaciones particulares de la versión examinada.]

La declaración general no sustituye las advertencias por caso ni una autorización de terceros. No afirma que el atlas sea cartografía oficial o que sus fuentes institucionales lo avalen.

Los seis reconocimientos globales 6I se mantienen: `REV-csv6c`, `REV-licencias`, `REV-gates`, `REV-cartografia`, `REV-fuentes6d`, `REV-sinfuentecoordenada`. La corrección de cuatro fichas no resuelve las cuatro referencias internas restantes ni vuelve obligatorio un marcador donde solo hay un hecho documental. Cada unidad añade sus reconocimientos de incertidumbre, revisión, sensibilidad o representación; copiarlos sin revisar no equivale a reconocerlos.

## Aprobaciones individuales y hashes definitivos

[unidades-para-revision.csv](unidades-para-revision.csv) organiza **303 unidades observadas**, incluidas cinco incorporadas por el trabajo paralelo E8-I: un epílogo y cuatro fichas visuales. Es un snapshot orientativo, con decisiones/personas/fechas vacías. No es la certificación de la entrega final de Claude. Recalcular el inventario al terminar esa integración; comprobar también las referencias documentales de los ocho símbolos de E8-S y evitar duplicaciones con los tres registros textuales heredados.

Procedimiento mínimo posterior, pendiente de autorización y de decisiones reales:

1. Terminar E8-I y las correcciones históricas/fuentes aprobadas por el autor. No cambiar licencias ni retenciones por el solo hecho de que exista este expediente.
2. Aplicar las decisiones acreditadas a los insumos responsables, regenerar y comprobar integridad con baseline `data/derived/fase5b/baseline-3b`. Cotejar los avisos concretos de representación; conservar todas las unidades objetivo.
3. Generar un inventario definitivo de revisión con la herramienta existente (`npm run review:report`), **después** de esos cambios. Revisar la versión efectiva pública de cada unidad y sus dependencias. Los diecinueve hashes modificados aquí están en [el delta](hashes-afectados-19.csv); los demás cambios futuros exigirán nuevos hashes.
4. El autor registra cada `unidad`, `sha256` vigente, `aprobadoPor`, `fecha`, `alcance` y `reconoce`, con lo efectivamente revisado. Una escena no aprueba sus acontecimientos ni recursos. Una aprobación de componente no concede derechos de terceros. El CSV de preparación no es un importador ni contiene aprobaciones.
5. Verificar `publish:check`. Además de la compuerta técnica, comprobar explícitamente la **cobertura completa**: 54 escenas, acontecimientos previstos, diez cortes, evolución territorial, símbolos y epílogo. Un resultado válido para un subconjunto no basta para este encargo.
6. Generar y revisar el candidato público completo solo en la fase autorizada de cierre: sin datos de investigación, referencias privadas, materiales IGN restringidos ni assets no autorizados; comprobar navegación, mapas, fuentes, móvil y epílogo. Si cambia un byte editorial o bibliográfico relevante, recalcular y renovar la aprobación afectada antes de desplegar.

No se afirman aquí condiciones de cesión del concurso no verificadas ni que una autorización limitada cumpla cualquier base futura. La comprobación final de las bases oficiales vigentes forma parte del cierre del candidato, antes del envío o despliegue.

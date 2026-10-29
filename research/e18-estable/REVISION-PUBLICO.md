# E18-S — Exposición pública y limpieza trazable

**La base E18 puede congelarse para desarrollo; la publicación sigue bloqueada y tiene trabajo pendiente de textos.** No se sustituyeron estados por aprobados ni se editaron datos para ocultar las observaciones.

La revisión actual del clon canónico se sirve en 5230. La URL 5199 corresponde a un checkout antiguo y no sirve para juzgar la base E18. En el frontend canónico, `vite` y la compilación ordinaria definen `__BUILD_MODE__ = review`. `publish.mjs` evalúa hashes y dependencias, compone únicamente lo permitido y ejecuta Vite en modo público. El modo público directo sin staging falla. El E2E real de estas compuertas pasa 31/31; el registro del autor permanece vacío.

## Qué se comprobó

«Vista local de revisión», «contenido provisional», insignias editoriales y referencias de proceso son legítimas dentro de revisión. Las guardas de compilación impiden que las frases internas de interfaz examinadas viajen al JS público. El recorrido principal de 20 muestras públicas (diez fechas, dos tamaños) no mostró esos rótulos. Esto **no** certifica la totalidad de paneles ni los datos: al abrir la biblioteca pública y desplegar «Usos» se confirmaron IDs de unidades, «cada unidad 6P» y «Candidato heredado 6C» visibles.

La construcción sintética aislada intentó aprobar 303 unidades. La compuerta denegó las seis retenciones y dos componentes con problemas; aceptó 295 unidades ficticias. Su inspector público pasa. Los 21 controles de retenciones pasan, sin IDs, títulos ni `textoRetenido`/`fichaPropuesta` de las seis piezas retenidas en el paquete. Esto prueba la mecánica; no acredita derechos, no elimina condiciones pendientes y no autoriza publicar esos datos.

Las advertencias históricas —fecha incierta, localización aproximada, administración distinta de control efectivo, falta de geometría verificable y controversias— deben permanecer en ambas modalidades. No se recomienda ocultar una reserva porque contenga la palabra «pendiente» sin revisar su significado.

## Los 293 hallazgos

Se reprodujo exactamente el total de E18 con `scanDir` sobre el build sintético actual: **293 coincidencias de patrones, en 254 campos distintos**, no 293 unidades ni 293 textos independientes. Algunos campos activan dos patrones. Véase `evidencia/textos-publicos.json`, con archivo, ruta de campo, fragmento y clasificación.

| Hallazgos | Exposición | Recomendación |
|---:|---|---|
| 28 | `scenes[].map.evidence`, «según 6I». El panel público recorta esa marca; permanece en JSON descargable. | Baja prioridad para un cambio de datos. Conservar la advertencia histórica y planificar la migración editorial del campo; evitar cambiar 28 hashes solo para ocultar algo ya filtrado. |
| 203 | Localizadores/lecturas de fuentes. El filtrado de `EventViews` es parcial y no se aplica a los «Usos» de la biblioteca. Varios son visibles allí. | Prioridad alta a una presentación pública coherente de la biblioteca y las fichas; mantener citas, páginas y reservas. Auditar cada segmento, sin asumir que toda la categoría está oculta. |
| 50 | `events.*.rights`: se omite en la ficha la frase de licencia del proyecto pendiente, pero sigue en JSON. | No cambiar licencias de terceros ni aprobar derechos por inferencia. Reconciliar el texto propio con la declaración del atlas en una edición editorial trazable. |
| 10 | Fechas, reservas, origen de expediciones, título de fuente y protagonistas visibles o consultables; son **ocho campos distintos**. | Limpiar puntualmente en su fuente, con antes/después e inventario de hashes afectados. Mantener las incertidumbres reales. |
| 2 | `manifest.statement` y licencia del archivo de límites en el fixture sintético. | Son textos ficticios de pruebas. No corregir los datos reales a partir de ellos ni contarlos como un defecto editorial del autor. |

Los ocho campos de la cuarta categoría son:

1. `eventos.json › events.5D:pacto-flores-1859.date`: «día en revisión».
2. `eventos.json › events.6C:sancti-spiritu-1527.history.expeditions[1].origin`: «campo pendiente de cotejo».
3. `eventos.json › events.6C:virreinato-1776.reservas[1]`: instrucción sobre 5G y reutilización de polígonos; dos patrones.
4. `eventos.json › events.6E:d1971.reservas[0]`: «Separar declaración…» como instrucción al equipo.
5. `eventos.json › events.6E:g0403-georgias.date`: «precisión pendiente». Requiere interpretación editorial: expresa una incertidumbre que debe conservarse con redacción pública.
6. `eventos.json › fuentes.6S:S63.title`: «copia GCBA heredada de 5H»; dos patrones.
7. `story.json › scenes[4].date.display` (`s02`): «día no fijado en esta propuesta».
8. `story.json › scenes[12].protagonists[0]` (`s04`): «registros 6C».

El total automatizado no agota la revisión: «consultado en E16-D1» y la jerga generada por la propia biblioteca no están totalmente cubiertos por `DATA_PATTERNS`. La exposición se confirmó también por lectura del render y Chrome, no solamente por un grep al bundle.

## Próxima pasada propuesta, no ejecutada

1. Corregir primero la presentación pública de «Usos» y notas bibliográficas con pruebas de render público/revisión. Esto puede evitar cambios de hashes de contenido cuando el problema es el rótulo de la interfaz. No mostrar IDs ni decisiones editoriales internas como texto del producto.
2. Preparar una tabla por campo de los ocho casos anteriores: fuente real, texto actual, propuesta pública que preserve incertidumbre, unidades afectadas y hashes antes/después. No redactar nuevas afirmaciones históricas por esta vía.
3. Resolver aparte la declaración pública del autor y las licencias por componente. La firma humana no se deduce de que «Sobre este atlas» exista.
4. Mantener las marcas de proceso en revisión o investigación. Evaluar después qué referencias internas deben salir del JSON público y cuáles ya no están en el producto; no regenerar indiscriminadamente los 303 hashes.
5. Repetir inspector público, detector completo de textos, comprobación de retenidos y biblioteca desplegada. Conectar el detector de textos al circuito de publicación cuando su política y los datos estén resueltos; ahora no se debilitó ninguna compuerta.

Persisten además las condiciones E18 de derechos, revisiones individuales y definición del componente aprobable de capas históricas. **No hay certificación de ausencia total de filtraciones de jerga pública. Sí hay evidencia actual de ausencia de los seis contenidos retenidos en el fixture.**

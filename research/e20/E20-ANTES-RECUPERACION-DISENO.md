# E20 — Recuperación del diseño de ANTES

Fecha: 2026-10-31. Base: `058ca339e1068a8aef5bd6e8367ef2bbc5d6359b`.

## Resultado

Se recuperan las veinte fichas de la propuesta original y sus ocho conjuntos de lectura, sin añadir puntos a la cronología. Se conservan las tres fichas de contexto arqueológico/regional previas: 23 fichas funcionales en presentación/revisión local. La selección no cambia artificialmente el encuadre ni oculta las otras referencias.

El mapa utiliza ocho colores y nueve agrupaciones de rótulos: Patagonia y Tierra del Fuego comparten conjunto, pero conservan referencias distintas. Los resplandores difusos son fondos de anotaciones en pantalla; **no son áreas de distribución, territorios ni evidencia de ocupación**. Los vínculos punteados remiten a referencias contextuales de cámara ya existentes, no a recorridos. No se crean coordenadas, polígonos, mapas de distribución ni imágenes mediante IA. Donde falta evidencia espacial suficiente se mantiene esta representación menos precisa.

La ficha se abre seleccionando un nombre o mediante «Explorar regiones». Se cierra con el mismo control, X, Escape o clic afuera. El panel comienza cerrado y conserva la selección al reabrirse; seleccionar otra referencia del mapa no dispara un cierre que desplace el rótulo antes del clic. Los filtros por conjunto y referencia sustituyen una lista lateral permanente. En móvil se agrupan los rótulos para conservar accesibilidad a las fichas mediante los selectores.

## Evidencia y publicación

Se reutilizaron las dos propuestas y los tres bocetos del directorio externo `E20-ANTES-propuestas`. Su texto bibliográfico y las variantes se conservan como material editorial, sin presentarlas como fuentes cotejadas. ANIDA se cita en ese material, pero no se copia ni adapta su cartografía.

Se preparan **cuatro versiones nominales acotadas**, separadas de las fichas editoriales completas:

- Diaguitas: DGCyE, *Los pueblos diaguitas. Fichas*, secciones sobre período, diversidad y formas de vida: https://continuemosestudiando.abc.gob.ar/contenido/los-pueblos-diaguitas-fichas/ . Paráfrasis breve propia; no se reutilizan sus mapas o imágenes.
- Aónikenk: Argentina.gob.ar, *Panorámica*, «Donde nació la Patagonia»: https://www.argentina.gob.ar/node/306639 . Solo referencia al contacto de 1520 en San Julián; no acredita toda la agrupación Teushen ni una distribución precolonial.
- Selk’nam y Yagán/Yámana: Facundo Sota, CONICET (2023), *Dos científicas del CONICET reconstruyen la historia de los yaganes a partir de sus objetos*: https://www.conicet.gov.ar/dos-cientificas-del-conicet-reconstruyen-la-historia-de-los-yaganes-a-partir-de-sus-objetos/ . Se distingue la identificación histórica del contacto europeo de la mayor antigüedad arqueológica. No se extiende una identidad étnica a toda esa secuencia ni se incluye automáticamente Manek’enk.

Estas cuatro síntesis y los tres contextos previos integran el insumo candidato `antes/regiones.json`: **7 fichas, ninguna aprobada por esta intervención**. Las veinte versiones editoriales permanecen pendientes y `antes/editorial.json` contiene las 23 fichas locales, marcado no publicable. Las otras 16 propuestas no tienen versión candidata pública. La consulta comunitaria sigue declarada no realizada.

El modo público solo solicita el archivo declarado por su manifiesto. El componente conserva aprobación exacta por hash, alcances, reconocimientos y dependencias, incluidos los puntos contextuales. `antes/editorial.json` se incorpora además a la prohibición explícita de `scanLeaks`; no puede viajar ni aunque se inserte accidentalmente. No se ejecutó una compilación pública ni se tocaron aprobaciones, declaración pública o retenciones.

## Matriz de las veinte fichas

| ID | Rótulo | Tratamiento |
|---|---|---|
| propuesta-01 | Atacamas y pueblos de la Puna | Solo editorial; cotejo pendiente |
| propuesta-02 | Omaguacas | Solo editorial; cotejo pendiente |
| propuesta-03 | Diaguitas | Síntesis acotada candidata; ficha completa editorial |
| propuesta-04 | Chané y Ava Guaraní | Solo editorial; cotejo pendiente |
| propuesta-05 | Wichí, Chorote y Nivaclé | Solo editorial; cotejo pendiente |
| propuesta-06 | Lules y Vilelas | Solo editorial; cotejo pendiente |
| propuesta-07 | Qom, Moqoit, Pilagá y Abipones | Solo editorial; cotejo pendiente |
| propuesta-08 | Tonocotés | Solo editorial; cotejo pendiente |
| propuesta-09 | Sanavirones | Solo editorial; cotejo pendiente |
| propuesta-10 | Comechingones | Solo editorial; cotejo pendiente |
| propuesta-11 | Huarpes | Solo editorial; cotejo pendiente |
| propuesta-12 | Guaraníes y referencia Kaingang | Solo editorial; cotejo pendiente |
| propuesta-13 | Chaná-Timbú | Solo editorial; cotejo pendiente |
| propuesta-14 | Charrúas y parcialidades | Solo editorial; cotejo pendiente |
| propuesta-15 | Pehuenches y grupos mapuches | Solo editorial; cotejo pendiente |
| propuesta-16 | Querandíes y pampas antiguos | Solo editorial; cotejo pendiente |
| propuesta-17 | Gününa-küna | Solo editorial; cotejo pendiente |
| propuesta-18 | Tehuelches y Aónikenk | Síntesis acotada candidata; ficha completa editorial |
| propuesta-19 | Selk’nam y Manek’enk | Síntesis acotada candidata; ficha completa editorial |
| propuesta-20 | Yámana / Yagán y canoeros | Síntesis acotada candidata; ficha completa editorial |

## Verificación focalizada

- `npm run test -- tests/e20-antes.test.tsx`: 7 aprobadas, 0 fallos. Incluye interacción, cuatro cierres, veinte fichas, ocho conjuntos, referencias sin geometría territorial, cronología s01, proyección y ensayo sintético en memoria de publicación sin fuga editorial.
- `npm run test -- tests/e19-f6b-publicacion.test.ts -t "una cita retenida excluye"`: 1 aprobada; las otras 6 no se ejecutan por selección focalizada. La retención sigue excluyendo el esquema y su reinserción es detectada.
- `npm run typecheck`: correcto.
- `node scripts/build-antes.mjs --check`: ambos archivos generados coinciden con la fuente.
- Chrome local, 1440×900, 1366×768 y 390×844: selección de las veinte fichas, cierres con control/X/Escape/afuera y ausencia de errores de página. Escritorio: veinte rótulos; móvil: nueve accesos agrupados a ocho conjuntos. Capturas de comprobación en `/tmp/e20-antes-final-{1440,1366,movil}.png` y sus variantes `ficha`.
- La vista previa es `http://127.0.0.1:4416/#h=s01`, exclusivamente local y no equivalente a `build:public`.

## Pendientes concretos

Las dieciséis propuestas restantes necesitan cotejo de las afirmaciones y denominaciones de sus fuentes antes de disponer de una síntesis pública. Las cuatro versiones acotadas y los tres contextos previos necesitan aprobación editorial y de sus dependencias conforme al contrato existente. No existe evidencia espacial individual suficiente en esta intervención para dibujar distribuciones de veinte pueblos; los colores no resuelven esa ausencia. Las advertencias se conservan visibles en la vista editorial.

La base mejora la exploración local y recupera la diversidad de la propuesta sin promover material no autorizado. No certifica que las veinte fichas puedan publicarse hoy ni levanta los bloqueos generales del atlas. No se modifican otras escenas, geometrías, períodos censales, cámara de Malvinas ni contenidos retenidos.

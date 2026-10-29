La contradicción de `s13` puede corregirse sin mover fechas ni geometrías: **1878 es una consulta anual representativa del estado político-administrativo, no un corte cartográfico de 1884**. Sin embargo, la escena y `h32-conquista` deben seguir retenidos: aún faltan trazabilidad por afirmación y la revisión histórica con participación indígena exigida por el expediente.

Las tres leyes tienen documentación suficiente para **preparar propuestas de resolución**, sujetas al cotejo y decisiones indicados abajo. Siguen retenidas y ninguna es aprobable en su estado actual.

## `s13`: cronología y mapa

La escena está configurada con intervalo narrativo **1867–1881** y una consulta representativa de **1878**, elegida porque allí se concentran los hechos fechados. La consulta cubre el año entero; no identifica un día exacto ni equivale a un censo de 1878. En ese año el catálogo registra el cambio asociado a la Ley 954, por lo que no corresponde presumir un único estado geométrico para todo el año. El motor solo usa un portador censal retrospectivo si cumple sus condiciones para la consulta; de lo contrario informa el estado sin dibujarlo. [Configuración temporal](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/content/estados-tiempos.base.json:3085), [resolutor](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/src/temporal/estados/resolver.ts:124).

El texto integrado menciona procesos posteriores —campañas de Pampa y Patagonia hasta 1885, Ley 1.532 de 1884 y campañas en el Chaco hasta 1911—. Eso puede funcionar como **contexto posterior**, siempre que no se presente como contenido del mapa de 1878 y que cada afirmación tenga respaldo propio. La fecha `1878` de `h32` ordena el comienzo de su registro; no obliga a comprimir todo el proceso en ese año.

La corrección mínima propuesta para `s13.map.evidence` es:

> La escena consulta un estado político-administrativo representativo de 1878. Si existe una geometría aplicable, se utiliza una reconstrucción censal retrospectiva como referencia condicionada, no como frontera política acreditada de 1878 ni como prueba de control efectivo. No se representan rutas de campaña ni polígonos de ocupación. La Ley 1.532 y los procesos posteriores se explican en el texto sin adelantar su cartografía a 1878.

También conviene que `copy.lead` y `copy.expand` distingan explícitamente **el foco temporal de la escena** de sus consecuencias posteriores. Antes de aceptar la redacción debe comprobarse en la interfaz el resultado real del resolutor y sostener documentalmente las afirmaciones sobre Pampa, Patagonia y Chaco. La expresión actual que atribuye todas las campañas de 1878–1885 a Roca necesita delimitación por fase y mando; no la doy por verificada en toda su extensión.

La condición de consulta indígena proviene del propio expediente: [E10-D06](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e10/DECISIONES-FINALES-AUTOR.md:30) exige verificación historiográfica y consulta indígena; [6L](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6L-correcciones-publicacion/INFORME-6L.md:14) excluye la escena y su desarrollo. No encontré constancia de consulta. Deben identificarse las personas o comunidades participantes, el alcance de su revisión y el tratamiento de sus observaciones. El contrato informático bloquea por grupo C, pero no comprueba automáticamente ese proceso.

## `h32-conquista`: matriz de respaldo

| Afirmación | Fuente y tipo de consulta | Alcance comprobado y pendiente |
|---|---|---|
| Medidas de financiación, delimitación legal y mensura | [Transcripción local de Ley 947](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/revision-editorial/muestras/educar_22693.txt:24), arts. 1–3, 5–8 | Respaldan las disposiciones; **no prueban que una región haya sido ocupada ni cada operación militar**. |
| Campañas preparatorias de 1878 y ofensiva desde 1879 | [CONICET, “Conjunto de evidencias”](https://www.conicet.gov.ar/la-presencia-mapuche-y-de-sus-ancestros-en-mendoza-desde-epocas-precolombinas/), consulta directa del texto web | Respalda esa secuencia para el caso del sur de Mendoza. No acredita por sí sola todas las fases patagónicas hasta 1885. |
| Captura y traslado de familias; distribución de mujeres y niños | Misma fuente CONICET, sección sobre campañas y registros de Mendoza | Aporta evidencia regional, incluida prensa de 1879 y registros bautismales. No debe extrapolarse sin fuente a todos los destinos y regiones. |
| Redes políticas, escritura y relaciones con autoridades indígenas; *Awkan* | [Vezub y de Jong, copia local](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/revision-editorial/muestras/vezub_dejong.txt:401), p. 8 | Respalda redes escriturales y diplomáticas y el uso de la categoría en el contexto estudiado. Debe atribuirse y evitar tratarla como denominación indiferenciada de todos los pueblos. |
| Confinamiento y trayectorias posteriores | [Vezub y de Jong](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/revision-editorial/muestras/vezub_dejong.txt:643), p. 12 | El pasaje trata la trayectoria de Nahuelpi por centros de concentración. **No nombra Valcheta ni Choele Choel**: el localizador que les atribuye esos nombres en el catálogo es incorrecto. Faltan pasajes específicos para esos lugares. |
| Continuidad y resistencia | [Vezub y de Jong](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/revision-editorial/muestras/vezub_dejong.txt:835), p. 16; CONICET, caso Mendoza | Aportan evidencia de continuidad y agencia en sus ámbitos. No sustituyen la revisión de las comunidades ni justifican generalizar una trayectoria a todas ellas. |
| Construcción del discurso de “desierto” y proyecto político | [Navarro Floria, artículo académico](https://revistas.ucm.es/index.php/RCHA/en/article/view/RCHA0202110139A), PDF pp. 140–141 y 160–167 | Analiza discurso y proyecto político; no acredita todas las jefaturas, destinos de cautiverio o movimientos militares. |
| Ocho jefaturas nombradas y fases hasta 1885 | Fuentes actuales examinadas | **Pendiente**: un pasaje por persona, región y fase que sostenga su inclusión y relación con el texto. La lista de actores además está limitada a ocho por el normalizador; Inacayal y Foyel aparecen en el texto, pero no en la lista generada. |

El catálogo asigna a varias fuentes el mismo resumen completo como localizador. Ese texto no identifica qué respalda cada fuente. Además, la referencia antigua `5c-calfucura` todavía figura en `s13.eventRefs`, aunque E15-I la retiró de las fuentes activas de `h32`: hay que revisar esa relación residual y conservar la trazabilidad histórica útil, sin restaurarla automáticamente como prueba.

**Recomendación:** mantener la retención de `h32` junto con la de `s13` hasta completar la matriz de pasajes, delimitar las afirmaciones regionales y resolver la revisión indígena. Después, el autor debe decidir por separado sobre cada objeto y cada retención.

## Tres leyes retenidas

### Ley 947 de 1878

La [ficha oficial](https://www.argentina.gob.ar/normativa/nacional/ley-947-283649) consigna sanción el **4 de octubre de 1878**. La transcripción local atribuida al Registro Nacional, 1878/31, p. 57, también fecha el cierre y el decreto de promulgación el 4; es una **transcripción consultada localmente**, no un facsímil del Registro Nacional examinado en esta auditoría. Otra transcripción lleva el 5 de octubre en el encabezado; no pude determinar qué acto representa ese día.

Los arts. 1–2 autorizan el gasto y su imputación; el 3 declara líneas legales; 5–7 regulan la suscripción; el 8 dispone mensura progresiva en lotes de 10.000 hectáreas; y el 19 prevé reservas para pueblos y personas indígenas sometidas. Redacción preparatoria:

> La Ley 947, sancionada el 4 de octubre de 1878 según la ficha oficial y la transcripción del Registro Nacional, autorizó financiar la ejecución de la Ley 215 mediante títulos vinculados a tierras y dispuso su mensura progresiva a medida que avanzara la frontera. Una transcripción la encabeza con fecha 5 de octubre. La norma no demuestra por sí sola la ocupación efectiva.

Para proponer su promoción: cotejar la ficha completa y su variante, armonizarla con el registro temporal que aún conserva 4/5 de octubre, revisar su encuadre con `s13` y obtener una decisión expresa sobre ficha y retención. [Objeto propuesto](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e10/bloques/B05.md:814).

### Ley 14.037 de 1951

El [texto original oficial](https://www.argentina.gob.ar/normativa/nacional/ley-14037-233664/texto), consultado directamente, indica sanción **20 de julio de 1951** y publicación **10 de agosto**. Sus arts. 1–2 declaran provincias a los territorios nacionales del Chaco y La Pampa; 3–10 prevén convenciones constituyentes y el 11 regula la elección y asunción posteriores. E15-I identifica el decreto de promulgación del **8 de agosto**; las fechas concretas de instalación y organización efectivas necesitan fuentes propias.

Redacción preparatoria:

> La Ley 14.037 declaró provincias a los territorios nacionales del Chaco y La Pampa y estableció el procedimiento para sus convenciones constituyentes y la elección de autoridades. La organización institucional ocurrió en etapas posteriores.

Para proponer su promoción: revisar la ficha completa y cotejar por separado cualquier fecha posterior conservada, luego solicitar decisión explícita sobre la versión y la retención. La norma y sus límites declarados no demuestran por sí solos el alcance del control efectivo. [Objeto propuesto](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e10/bloques/B06.md:259).

### Ley 23.775 de 1990

El [texto sancionado](https://www.argentina.gob.ar/normativa/nacional/ley-23775-176/texto) indica sanción **26 de abril**, promulgación parcial **10 de mayo** y publicación **15 de mayo de 1990**. El [Decreto 905/1990](https://www.argentina.gob.ar/normativa/nacional/decreto-905-1990-3364/texto), arts. 1–2, observó la delimitación transcripta del art. 1 y promulgó el resto. La [Ley 26.552](https://www.argentina.gob.ar/normativa/nacional/ley-26552-2009-161401/texto), art. 1, incorporó **un nuevo párrafo en 2009**; no puso en vigor el párrafo observado en 1990.

Redacción preparatoria:

> La Ley 23.775 declaró provincia al entonces Territorio Nacional de Tierra del Fuego, Antártida e Islas del Atlántico Sur. El Decreto 905/1990 observó la delimitación sancionada y promulgó el resto. En 2009, la Ley 26.552 incorporó una nueva enumeración territorial. Estas normas expresan el orden jurídico argentino y no demuestran control efectivo ni resuelven controversias internacionales.

Para proponer su promoción: corregir la ambigüedad de la ficha, cotejar las afirmaciones sobre Constitución y autoridades posteriores si se conservan, y obtener decisiones explícitas sobre ficha y retención. [Objeto propuesto](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/e10/bloques/B06.md:1006).

## `T31`, `T34` y Tierra del Fuego en 1955–1957

**`T31`.** La Constitución bonaerense de 1854, arts. 1–2, respalda la soberanía declarada y el ámbito reclamado. Eso no acredita administración efectiva sobre toda la extensión. La comparación con el mapa de Grondona corresponde a **1858** y no debe proyectarse sin más a 1854. La lectura del documento del AGN sobre Obligado está declarada como parcial, sin cotejo nuevo en E15-I. [Edición histórica consultada](https://repositorio.anh.org.ar/jspui/bitstream/anh/24/1/BaANH47942_Almanaque_agricola_pastoril_e_industrial_de_la_Republica_Argentina_y_de_Buenos_Aires_1865.pdf).

**`T34`.** La [copia local del Convenio de Unión](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/revision-editorial/muestras/flores_4c.txt:180) permite cotejar la firma del 6 de junio de 1860 y la aprobación y promulgación del 8 y 9 de junio. Su art. 10 prescribe una jura futura; no acredita por sí solo que ocurriera el 21 de octubre. El extracto local de Moreno respalda las sesiones de septiembre y el desenlace posterior, pero no todas las fechas y artículos del resumen. Hay una diferencia entre la fecha del acta transcrita —23 de septiembre— y una fuente que sitúa la aprobación formal el 24: antes de equipararlas debe examinarse el [facsímil de la Biblioteca del Congreso](https://digitales.bcn.gob.ar/textos-1/archivo-legislativo-1/constituciones-/reforma-de-1860--constitucion-1861/) y las actas pertinentes. No pude comprobar el contenido del enlace Infoleg `S65`.

En ambos eventos, el problema de localizadores nace en [history.mjs](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/scripts/lib/history.mjs:75): usa `observaciones` tanto como resumen como localizador para todas las fuentes. Corregir solo la ficha bibliográfica no arreglaría los localizadores efectivos. Una implementación posterior necesita asociar **fuente → pasaje** sin reemplazar el resumen y después regenerar y revisar los hashes.

**Ley 14.408 y 1957.** La [Ley 14.408](https://www.argentina.gob.ar/normativa/nacional/ley-14408-197786/texto), art. 1.c, incluyó Tierra del Fuego en la provincia austral proyectada. El [Decreto-ley 2.191/1957](https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion), arts. 1–2, restableció el territorio nacional y enumeró su composición; el art. 80 fijó vigencia desde el **1 de marzo de 1957**, y el 84 dispuso transferencias desde Santa Cruz. Estas normas permiten corregir el pendiente de que no se había identificado cómo se separó, sin deducir de ellas control efectivo sobre todos los espacios.

La propia página oficial de la Ley 14.408 presenta **16 de junio** en metadatos y **15 de junio de 1955** al pie del texto. Mantener ambas fechas atribuidas hasta cotejar el facsímil del Boletín Oficial; no elegir una automáticamente.

## Cambios mínimos para una implementación posterior

| Archivo fuente | Campo o acción a decidir |
|---|---|
| [cronologia-maestra.json](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6G-direccion-narrativa/cronologia-maestra.json:946) | `s13.map.evidence`; aclarar alcance temporal en `copy.lead`/`copy.expand`; revisar `eventRefs` y la referencia residual a `5c-calfucura`. Conservar el estado de 1878. |
| [eventos.candidatos.json](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6D-conflictos-territorio/eventos.candidatos.json) y [fuentes.csv](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6D-conflictos-territorio/fuentes.csv) | Para `h32`, ajustar afirmaciones a la evidencia y registrar localizadores por fuente; corregir la atribución de Valcheta y Choele Choel a Vezub/de Jong. |
| [fichas-retenidas.review.json](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/contenido-editorial/fichas-retenidas.review.json) | Revisar fechas, articulado, reservas y textos propuestos de las tres leyes; hacer explícito el nuevo párrafo de 2009. La promoción requiere además identificar y modificar los registros canónicos y de retención correspondientes. |
| [cronologia-jurisdicciones.csv](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/ampliacion-concurso/6S-jurisdicciones-historicas/cronologia-jurisdicciones.csv), catálogo 6S y `history.mjs` | Mantener `observaciones` como texto y aportar una asociación diferenciada de localizadores para `T31`/`T34`. Verificar efectos sobre las demás unidades antes de integrar. |
| [events.review.json](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/research/contenido-editorial/events.review.json:1413) y su procedencia editorial | Revisar la ficha 14.408 frente al decreto-ley de 1957 y la discrepancia 15/16 de junio; confirmar qué fuente usa el generador antes de editar. |
| [estados-tiempos.base.json](/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05/frontend/content/estados-tiempos.base.json:2102) | Solo si se acepta resolver el tratamiento de la variante 4/5 de octubre: armonizar registro y justificación. No cambiar automáticamente el intervalo de `s13`. |

Las salidas derivadas y los hashes deberán regenerarse **después** de cualquier cambio autorizado. Las pruebas posteriores deben cubrir: consulta anual 1878 y comportamiento sin portador aplicable; ausencia de geometría de 1884 atribuida a `s13`; localizadores por fuente en `T31`/`T34`; separación de propuestas retenidas del paquete público; relaciones de las tres leyes; conservación de reservas y control de fugas; y revisión de hashes, dependencias y reconocimientos antes de cualquier aprobación.

El autor debe decidir expresamente: la redacción cartográfica y el alcance temporal de `s13`; cómo se realizará y documentará la participación indígena; las afirmaciones y fuentes finales de `h32`; cada ficha legal y cada eventual cambio de retención; y las reservas o correcciones de `T31`, `T34` y 14.408. **No recomiendo levantar las retenciones de `s13` ni `h32` mientras falten sus condiciones sustantivas.**

Auditoría realizada en solo lectura. No se modificaron archivos, fechas, geometrías, retenciones ni aprobaciones; no se ejecutaron generadores, pruebas con escritura ni compilaciones.
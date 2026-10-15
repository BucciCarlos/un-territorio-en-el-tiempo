# Auditoría de chips y contenidos secundarios

## Universo y método

`frontend/public/data/narrative/eventos.json`: **106 claves principales**, que pueden reaparecer en escenas distintas. Los siete episodios hijos no se cuentan otra vez como parte de los 106. Los estados son:

| Estado integrado | Cantidad |
|---|---:|
| Ficha 5D | 10 |
| Retenido | 3 |
| Candidato | 23 |
| Condicionado | 19 |
| Corroborado | 3 |
| Documentado con reservas | 48 |

Se inventariaron las 106 claves y se dirigió la revisión de riesgo a **62**: todos los condicionados/retenidos, las fichas 5D reutilizadas, 6C con fechas o bibliografía problemática, los 6F integrados y los diez agregados por fecha. Los criterios exactos por clave están en `inventario-chips.csv`. La precisión contextual/regional también se registra para los otros chips; esa marca por sí sola no se anuncia como revisión documental sustantiva. No se consultaron íntegramente todas sus fuentes. Quedan 44 con inventario y cotejo superficial, sin dictamen de exactitud histórica.

Se leyó el normalizador `build-events.mjs`, las fichas de origen relevantes y los consumidores `EventViews.tsx`/`Drawer.tsx`. La ficha muestra el estado condicionado y reservas, pero el resumen puede ser afirmativo y la reserva no forma parte de todas las síntesis breves. **No se encontró que el consumidor las etiquete como aprobadas**. Se mantiene el riesgo de trasladar contenido condicionado a una selección pública sin una decisión específica. La vista local de revisión no equivale a una publicación autorizada.

## Hallazgos y actuaciones

| ID/unidad | Lo que existe | Propuesta |
|---|---|---|
| 6C:sancti-spiritu-1527 | Chip fechado 9-V-1527 | Año 1527; explicación y fuente conmemorativa del 9-VI sin afirmar lectura de acta |
| 6C:intendencias-1782-1784 | Síntesis que comprime Cuyo desde Chile a Córdoba | Borrador neutral; verificar secuencia antes de conservar ese detalle |
| 5D:ley-1532-1884 | Chip 16-X-1884, ficha externa reutilizada | Precisar sanción 1-X/promulgación 16-X y revisar ficha junto con chip |
| 5D:ley-14408-1955 | 15-VI con aviso de ficha 16 | Propuesta anual; conservar ambas lecturas en registro interno |
| 5D:pacto-flores-1859 | 10-XI con aviso de uso habitual del 11 | Mes noviembre de 1859 sin arbitrar día |
| 6F:tierra-del-fuego-territorio-1957 | 28-II, fecha del acto | Separar fecha del acto, vigencia y publicación |
| 6E:d1973 | Estado condicionado por lectura indirecta de 3160 | Agregar lectura íntegra de transcripción y paráfrasis propuesta; conservar ficha anterior como antecedente |
| 6E:h1831 | Lexington condicionado | B; no completar daños ni efecto jurídico desde un extracto indexado |
| 6E:p1983 | Agregado por fecha, interpretación sobre derrota y transición | C: diferir la interpretación hasta bibliografía política suficiente |
| 6D:h32-conquista y ret:ley-947-1878 | Asociados a s13; condicionado/retenido | C: no trasladar a propuesta pública |
| ret:ley-14037-1951 y ret:ley-23775-1990 | Solo mención, sin resumen de hecho | B: mantener retenidos; no heredan aprobación de s16/s17 |
| 6E:g0504 | Ataque al Sheffield | Conservar ataque/hundimiento separados; sin posición inventada |
| 6E:g0403-georgias | Fecha de fuente 3/4 de abril | B: no convertir rango en certeza diaria |

Las dieciséis intervenciones están en `correcciones-chips.json` y en las dos planillas. A significa propuesta acotada de corrección revisable, no cierre de toda la ficha. En especial las fechas corregidas no autorizan el resto del contenido reutilizado.

## Diez añadidos por fecha

h1841 → malvinas-04; g0405/g0425/g0501/g0526 → malvinas-07; p1982-onu/p1983 → malvinas-08; p1990-provincia/p1994/p2013 → malvinas-09. La asignación se constata en `sceneEvents`, no se recomienda automáticamente. **h1841 cae en una escena rotulada enero de 1833**: revisar su ubicación editorial antes de incluirlo, por ejemplo diferirlo o tratarlo como epílogo explícito; no alterar su fecha para hacerlo encajar.

- g0425 distingue efectos desde el 25 y firma del 26 de abril: no presentar la fecha del instrumento como un único momento de todos los efectos.
- p1982-onu: 37/9 de noviembre es posguerra diplomática, no parte del acta de junio.
- p1990-provincia: promulgación parcial; no equivale a ejercicio efectivo en islas.
- p1994: cláusula constitucional argentina, no resolución internacional de título.
- p2013: consulta organizada por autoridades isleñas; porcentaje sobre votos, no población total; no plebiscito organizado por ONU. Mantener posiciones contrapuestas y no inferir resolución de soberanía.
- g0405/g0501/g0526: conservar fuentes y fechas; no inventar rutas ni posiciones por sus nombres.

## Extensiones que requieren selección propia

- **7 episodios hijos**: Tucumán, San Lorenzo, Salta, Chacabuco, Cancha Rayada, Maipú y Pavón. Seis aparecen condicionados y uno corroborado; ninguno tiene posición de combate autorizada. La enumeración «Suipacha, Huaqui…» del informe 6J no coincide con los hijos efectivamente presentes: este inventario utiliza el JSON real.
- **12 lecturas / 26 párrafos**: 22 condicionados y 4 corroborados. Cuatro lecturas fueron ubicadas temáticamente en s06/s07, no solo por pertenencia de sus eventos. Tres IDs carecen de ficha en el catálogo integrado: **6D:morales-afro, 6D:mujeres-independencia y 6D:ternavasio-mujeres**. Conservarlos como pendientes; no inventar URL/autor ni borrar el identificador. Los párrafos afectados deben diferirse hasta recuperar y leer la fuente adecuada.
- **3 símbolos**: fuentes de la bandera distribuidas en hitos/representaciones aunque la lista superior esté vacía. La planilla recupera esas referencias sin declarar lecturas nuevas. Fechas de creación, consagración y regulación no se fusionan. Mariquita Sánchez/Macha conservan sus reservas; sin imágenes, música ni facsímiles aprobados.
- **3 culturales**: fuera de las 30 escenas, apagados por defecto. Mantener decisión separada; 1978 requiere su marco de dictadura y fuente de memoria. No vincular triunfos deportivos con soberanía o territorio.

## Criterio de selección pública propuesto

Una escena aprobada **no** aprueba chips; un chip aprobado **no** aprueba hijos; un símbolo aprobado **no** aprueba una imagen o audio. Cada selección deberá fijar ID, hash de texto y evidencia, alcance, revisor, fecha, derechos y decisión expresa. Cambiar un texto o una fuente invalida su decisión anterior. La selección inicial de 6L está vacía: no hay contenido habilitado por defecto. No generar registros públicos por rango de fechas, presencia en una lista o clasificación de certeza.

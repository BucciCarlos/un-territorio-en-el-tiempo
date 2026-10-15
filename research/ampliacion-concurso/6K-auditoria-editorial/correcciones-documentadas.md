# Correcciones documentadas — propuestas sin aplicar

**Todas pendientes de decisión humana; ningún original modificado.** Las rutas completas y punteros de cada acontecimiento están en `auditoria-escenas.csv` y `trazabilidad-eventos.json`.

## C01 — Sancti Spíritu y emplazamientos trasladados

- Original: `6C-origenes-colonias/eventos.candidatos.json`, ID `sancti-spiritu-1527`, día 1527-05-09. La [noticia oficial provincial](https://www.santafe.gov.ar/noticias/noticia/283277/) utilizada por 6I consigna 9 de junio de 1527. Propuesta: **1527**, sin repetir mayo ni afirmar lectura de un acta fundacional. 6G ya utiliza el año, por lo que el cambio afecta al detalle heredado, no a un día mostrado por su rótulo.
- [Ley santafesina 13434](https://www.santafe.gob.ar/boletinoficial/ver.php?seccion=13-11-2014ley13434-2014.html), arts. 1–2: delimita un área de protección con coordenadas POSGAR 94; no trasladar esas cifras sin transformación y revisión al WGS84. Gaboto es solo referencia actual en 6I.
- [Santa Fe la Vieja, sitio oficial](https://www.santafecultura.gob.ar/espacio/parque-arqueologico-y-museo-de-sitio-santa-fe-la-vieja/) y [ficha patrimonial nacional](https://www.argentina.gob.ar/node/417924): distinguir ciudad fundada en 1573, proceso de traslado 1651–1660 e hitos intermedios. No fijar el acto fundacional en el punto representativo del parque.
- [Ibatín, turismo provincial](https://www.tucumanturismo.gob.ar/articulos/articulo/990/parque-provincial-y-museo-arqueologico-a-cielo-abierto-ibatin): no es el centro actual de San Miguel de Tucumán. El Barco I–III y Buenos Aires 1536 siguen sin punto suficiente. Córdoba: fundación del 6 de julio y traza definitiva del 28 de agosto de 1573 no son intercambiables.
- [Casa de Tucumán](https://www.argentina.gob.ar/node/506983): distinguir salón conservado y reconstrucción del inmueble. El punto OSM se refiere al edificio actual; no acredita el lugar exacto de la firma.

Estas páginas patrimoniales respaldan identidades y procesos descritos en 6I; no constituyen nuevas mensuras de 6K.

## C02 — Intervalos y duplicaciones

| Escena | Problema | Propuesta verificable |
|---|---|---|
| s04 | 1561–1594; último evento Jujuy 1593 | 1561–1593, conservando solo la selección actual |
| s09 | 1818–1944 omite evento central 1816 y expansión 1985; storyboard incluye 2010 | 1816–1985 si termina allí; ampliar a 2010 si conserva esa norma. No añadir acontecimientos de relleno |
| s10 | 1820–1825 incluye h14, fechado 1815 | Identificar 1815 como antecedente o ampliar intervalo |
| s17 | 1990–2009 incluye referencia de 1955 | Marcar antecedente, no presentar todos los registros como simultáneos |
| s20 | Rótulo 1960–2024 con recorrido anidado hasta 2026 | Extender a 2026 o separar epílogo; 1960 proviene de subescena ONU |
| malvinas-01 | Marco 1764–2009 con única referencia directa p2009 | Separar marco narrativo de fecha de fuente y cruzar fuentes de posiciones ya presentes |

Las repeticiones padre/subescena no son por sí mismas errores. Hay 125 referencias a 97 registros de paquete; `trazabilidad-eventos.json#/duplicaciones` muestra cada repetición. Bandera 1816 reaparece en s08/s09; los episodios de 1833 en s19/malvinas-04. Ley 1532 en 5H y 6D es un mismo acto: conservar identidad canónica y reservas, sin sumar «dos leyes». No sumar 97 como acontecimientos históricos distintos sin consolidar esas identidades.

## C03 — Normas: acto, publicación y vigencia

| Norma | Evidencia y reserva | Tratamiento propuesto |
|---|---|---|
| Virreinato/Intendencias | 1776 creación, 1777 confirmación, 1782 ordenanza, 1783 cambios, 1784 aplicación; lectura de instrumentos incompleta | Año y proceso general; cotejo primario pendiente para detalle. Cuyo no se trasladó desde Chile simplemente «en 1782» |
| Ley 28, 1862 | 5H/6D distinguen sanción 13-X y promulgación 17-X; publicación/vigencia no verificadas aquí | Usar 1862; no fecha de control efectivo ni polígono |
| Ley 947, 1878 | 5H/6B conservan alternativas 4/5-X | No resolver por mayoría de fichas ni precisar día mientras siga pendiente |
| Ley 1532, 1884 | [Ficha normativa oficial](https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923): sanción 1-X. [Transcripción Educ.ar](https://backend.educ.ar/refactor_resource/get-attachment/22718), última página: sanción 1-X y promulgación 16-X | Corregir la etiqueta «sanción 16-X» heredada de 5H/6D. Publicación y entrada en vigor no determinadas. Mantener la discrepancia de transcripciones 42°/46° de Chubut, sin arreglar un límite por intuición |
| Ley 14037, 1951 | 5H distingue sesión 19–20-VII, promulgación 8-VIII, BO 10-VIII e instalación de gobiernos en 1953; facsímil parcial y alternativa académica de día | No comprimir ley e implementación ni presentar denominaciones posteriores como texto de la norma. Usar año si no se cita acto específico |
| Ley 14408, 1955 | [Texto oficial](https://www.argentina.gob.ar/normativa/nacional/norma-197786/texto): ficha indica sanción 16-VI; cierre indica 15-VI; BO 30-VI | **Discrepancia abierta**. Proponer 1955. No reemplazar automáticamente una fecha por otra; cotejar Diario de Sesiones/BO si se necesita día |
| DL 2191/1957 | [Versión oficial actualizada](https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion): dictado 28-II; BO 19-III; art.80 fija vigencia 1-III | Fechas separadas. Se cotejó versión actualizada, no facsímil original completo: no atribuir todos sus artículos sin comprobar modificaciones |
| Ley 23775, 1990 | Fichas 5H: sanción 26-IV, promulgación parcial 10-V, BO 15-V; Decreto 905/90 observa un párrafo sobre límites | No adjudicar al texto promulgado una disposición vetada ni resolver por él la soberanía de islas |
| Ley 26552, 2009 | [Texto oficial](https://www.argentina.gob.ar/normativa/nacional/ley-26552-161401/texto): sanción 18-XI, BO 11-XII, art.1 incorpora enumeración a Ley 23775 | No retrotraer esa enumeración a 1990. No se verificó una fecha específica de entrada en vigor; no igualarla automáticamente al BO |

La fecha de una ficha, la promulgación y la publicación no demuestran por sí mismas vigencia, instalación institucional ni ocupación territorial. No se aplicó retrospectivamente una regla general de entrada en vigor para completar los vacíos.

## C04 — Las diez filas bibliográficas de 6C

Archivo original: `../6C-origenes-colonias/fuentes.csv`: 12 columnas de cabecera, **22 registros**, diez de ancho incorrecto. La propuesta conserva 22 registros; no añade nuevas fuentes. Se unieron solo fragmentos separados por comas que carecían de comillas. No se cambiaron fechas de consulta, lecturas ni derechos. La reconstrucción no prueba que el texto citado sustente cada afirmación.

[CSV reconstruido propuesto](fuentes-6C-reconstruidas.propuesta.csv) · [Filas originales y propuestas](incidencias-bibliograficas.json).

| ID | Línea original | Campos | Campo a recomponer |
|---|---:|---:|---|
| S04 | 5 | 14 → 12 | localizador_usado |
| S06 | 7 | 13 → 12 | titulo |
| S10 | 11 | 13 → 12 | localizador_usado |
| S11 | 12 | 13 → 12 | localizador_usado |
| S14 | 15 | 13 → 12 | localizador_usado |
| S17 | 18 | 13 → 12 | lectura_efectiva |
| S19 | 20 | 13 → 12 | localizador_usado |
| S20 | 21 | 13 → 12 | localizador_usado |
| S21 | 22 | 13 → 12 | localizador_usado |
| S22 | 23 | 13 → 12 | localizador_usado |

**Efecto probado:** en `../6I-georreferenciacion/fuentes.csv`, ID `6C:S06`, la URL quedó como «Revista TEFROS». La URL reconstruida procede de la columna original siguiente, no de una dirección inventada. Antes de integrar, revisar título, autor, URL y localizador contra la fila propuesta; corregir también los consumidores afectados. No editar el CSV fuente durante esta auditoría.

## C05 — Malvinas: redacciones y atribuciones

- **s18:** `6E:h1831` conserva condición; no convertir una síntesis sobre la Lexington en demostración de todos sus daños o consecuencias jurídicas. Propuesta de edición reducida: terminar en 1829, solo mediante decisión del autor.
- **s19/malvinas-04:** [AGN, Documentos históricos sobre Malvinas](https://www.argentina.gob.ar/sites/default/files/agn_-_documentos_historicos_malvinas.pdf), docs.35–37, pp.162–170. Distinguir 2, 3, 16 y 22 de enero. La lista del 16 no es una fecha de partida. Pinedo era el comandante argentino de la secuencia de enero; Vernet debe figurar por su papel anterior, sin atribuirle mando presencial. Evitar «todos los civiles fueron expulsados» o «nadie fue desplazado» como generalizaciones no documentadas.
- **malvinas-05:** la [Resolución 2065](https://www.refworld.org/legal/resolution/unga/1965/en/7173) invita a negociar atendiendo a intereses; no adjudica título ni debe reescribirse como consulta vinculante de deseos. `6E:d1973` sigue condicionado por lectura indirecta de la 3160. Mantener niveles de lectura separados para cada instrumento.
- **malvinas-06:** sustituir la secuencia redundante «guerra seguida por conflicto armado» por hechos del 2 y 3 de abril, con responsabilidad de la dictadura y alcance propio de la 502. La resolución no resuelve soberanía.
- **malvinas-07:** distinguir ataque del Sheffield (4-V) de su hundimiento posterior. La fuente de Georgias usa 3/4-IV; no fijar hora ni día final no resuelto. Belgrano no tiene coordenada de pecio respaldada; no convertir el registro angular heredado de 5F en una localización exacta.
- **malvinas-08:** la rendición del 14-VI no significa cierre de todas las operaciones del Atlántico Sur ni solución jurídica. [Informe CICR 2021](https://www.icrc.org/en/document/falkland-islands-malvinas-icrc-presents-final-report-six-argentine-soldiers-identified): seis identificados en esa etapa, no total contemporáneo. Si se mantienen cifras de muertos, separar 649 argentinos, 255 británicos y 3 civiles según la fuente y categorías registradas en 6E; los 323 del Belgrano forman parte del total argentino. La propuesta textual mínima no usa esas cifras hasta revisión. No ubicar el cementerio en el punto del pueblo de Darwin.
- **malvinas-09:** separar relaciones consulares 1989/diplomáticas 1990, con reserva de soberanía. La [declaración británica de 2024](https://www.gov.uk/government/news/statement-meeting-between-the-foreign-ministers-of-the-united-kingdom-and-argentina) registra anuncios; no prueba ejecución completa de medidas.
- **malvinas-01/10 y s17:** distinguir reclamo argentino, posiciones británicas, administración efectiva y jurisdicción nominal argentina. Malvinas no equivale a Georgias/Sandwich; la Antártida tiene un régimen propio. Las fuentes de posiciones de 2026 se presentan fechadas y atribuidas, sin anunciar una nueva verificación independiente diaria.

## C06 — Perspectivas y materiales

s01 requiere enriquecer y revisar la síntesis con perspectivas pertinentes; no se presenta su bibliografía académica como voz indígena. s13 conserva un bloqueo explícito del desarrollo sobre campañas y desposesión, incluida la revisión especializada y de perspectivas indígenas prevista en fases anteriores. Reconocer esa ausencia no autoriza inventar testimonios ni realizar contactos no solicitados.

Los símbolos actuales no son facsímiles automáticos de 1812/1813. Las fotografías de museos, mapas escaneados, partituras y grabaciones necesitan control propio aunque el hecho o el texto histórico tengan otra situación jurídica. Ninguna reconstrucción visual se aprobó en 6K.

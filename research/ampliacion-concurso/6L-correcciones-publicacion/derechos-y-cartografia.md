# Derechos, cartografía y cesión — alcance verificable

**Revisión documental, no certificación jurídica. Todo pendiente de autorización por componente.**

## 1. Lo que utiliza realmente 6J

`frontend/public/data/geo/referencia/limites-provinciales-actuales.json` declara origen `geo/censos/2010.geojson` y recorte `geo/censos/1869.geojson`. Las dos huellas coinciden con los archivos actuales. Hay **23 líneas, 24 rótulos y 3440 vértices**. El constructor extrae lados compartidos por unidades de códigos provinciales actuales distintos y recorta al contorno usado por la historia. No ejecutamos ese constructor ni modificamos geometrías.

La fuente es la base de **Gonzalo Martín Rodríguez / CEUR-CONICET**, no Georef. La [ficha oficial](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full), campos de cita, licencia y metodología, enlaza CC BY 2.5 AR y describe reconstrucción retrospectiva. La versión local 2026v2 y sus transformaciones están documentadas en `research/licencias-complementarias/conicet.md` y notas locales. El portal consultado puede mostrar metadatos de 2022; no se anuncia que su ficha actual certifique todos los bytes de la versión local. Se preservan hashes y procedencia interna.

**Rótulo propuesto:** «Referencia provincial aproximada, derivada de una base censal de 2010 y recortada al contorno de referencia. No representa los límites políticos de cada época ni certifica límites oficiales actuales». «Sin geometría nueva» en el constructor significa sin incorporar otra fuente; la extracción, simplificación y recorte sí constituyen transformaciones del material. La tolerancia de recorte `0.06` está expresada en grados, no es una incertidumbre geodésica certificada en kilómetros.

En `Drawer.tsx` se atribuyen contorno y límites, se indican modificaciones y se enlaza la licencia. Eso demuestra un texto de atribución en el código; no certifica que todos los soportes de difusión o exportación conservarán esos créditos. Revisión pendiente del autor sobre la presentación efectiva. Las provincias aparecen como referencia por defecto salvo s01: el aviso debe seguir visible y no sugerir un Estado nacional anterior a su formación.

## 2. Representar cambios sin usar geometrías rechazadas

| Recurso | Posibilidad sustentada | Límite |
|---|---|---|
| Puntos y encuadres 6I | Vuelos a topónimos y sitios con su clase | No convierte un centro urbano en acto fundacional ni una animación en itinerario |
| Cronología de normas | Mostrar acto, promulgación, publicación y vigencia documentadas | No colorear una superficie como control efectivo por una ley |
| Diagramas tipográficos de dependencia | Nombres y relaciones con fuente y fecha | Sin contornos inventados ni flujo militar no documentado; revisión específica del diseño |
| Cortes censales ya existentes | Comparar división estadística reconstruida, con aviso y metodología | No son cambios de soberanía, jurisdicción política o conquista; no suplen mapas históricos |
| 1884 | **Fuera de propuesta pública** | Seis de nueve gobernaciones, procedencia parcial, discrepancia Chubut y otros bloqueos 6B/6K |
| Georef | No integrado en 6J como geometría de límites | Requiere decisión propia sobre partes de Tierra del Fuego/islas/Antártida y atribución; no usarlo como sustituto automático |

No se generó cartografía nueva ni se reintrodujeron capas OHM/IGN rechazadas. Las islas del Atlántico Sur y la Antártida exigen notas diferenciadas. Un código de base de datos o una agrupación provincial argentina no adjudica título internacional. El mapa de referencia deja fuera Georgias/Sandwich según 6J; no completar esas áreas con geometría aproximada inventada para llenar el encuadre.

## 3. Licencias por obra y componente

| Obra/componente | Evidencia | Tratamiento que debe revisar el autor |
|---|---|---|
| Base cartográfica del autor CONICET y líneas derivadas | CC BY 2.5 AR; ficha, notas locales y atribución del JSON | Conservar autor, título, enlace, licencia y cambios. No prometer propiedad exclusiva de la fuente |
| Coordenadas Georef/GeoNames de 6I | Fichas/manifiestos: CC BY 4.0 | Mantener atribución y modificaciones por punto; no confundir con licencia de la capa provincial |
| Dos puntos OSM de sitios patrimoniales | ODbL 1.0 en 6I | Revisar obligaciones de base derivada/uso y atribución. No cambiar a CC BY por uniformidad |
| Obras históricas/atlas/fuentes con NC, ND, SA o permiso incierto | Usos y reservas de 5H/6C–6F | Cita, enlace y paráfrasis no autorizan reproducción de páginas, imágenes o cartografía. Mantener fuente y restricción internas |
| ANIDA | Se nombra en reserva de 6C para impedir usar su mapa | **Conservar el nombre interno**. No es evidencia de que se incorporó el mapa. Verificar uso del componente; no ocultar metadatos para superar una prueba de palabras |
| Textos editoriales propios y código del proyecto | Licencia/autoría y cesión pendientes | Decisión del titular sobre su contribución, diferenciada de obras ajenas; no atribuir titularidad de datos/font a los participantes |
| Cormorant Garamond | `frontend/node_modules/@fontsource/cormorant-garamond/LICENSE`: autores del proyecto, SIL OFL 1.1; dos WOFF2 en tokens.css | Mantener aviso y licencia al distribuir el software tipográfico; no vender la fuente aisladamente ni ceder titularidad de ella. Documentos producidos y fuente son componentes distintos |
| Símbolos e himno | Relato tipográfico; sin imagen/partitura/audio | Acto legal, diseño gráfico, facsímil, arreglo y ejecución son objetos distintos. Ninguno se autoriza por citar la norma |
| Fotos/testimonios/datos de identificación | Sin archivos autorizados en esta selección | No añadir material por estar en web oficial; permiso y consentimiento cuando corresponda, por archivo/uso |
| Capas IPUMS y capa INDEC 2022 del paquete original | Excepciones identificadas por la auditoría CONICET anterior | No presumir licencia uniforme de todo el paquete. No se habilitan aquí esas capas |

El [código legal CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/legalcode.es), secciones 3–4, permite usos y derivados sujetos a condiciones. La obra fuente no se sublicencia como propia; los destinatarios conservan los derechos que les ofrece su titular. No afirmar incompatibilidad automática con toda cesión, ni una cesión irrestricta de derechos ajenos. El análisis concreto debe incluir materiales, destinatarios, soportes y conservación de atribuciones. OFL y ODbL no se sustituyen por una frase genérica de «datos abiertos».

## 4. Qué exige cotejar la cesión del concurso

Fuente: `research/muestras/bases/bases2026.txt`, §§12–13, y [PDF oficial conservado](https://images.udesa.edu.ar/sites/default/files/2026-07/Bases-y-Condiciones-Contar-con-Datos-2026.pdf). Se leyó la copia local, no se certifica ausencia de posteriores modificaciones.

Las bases exigen declarar autoría/derechos y conceder uso y reproducción de la visualización, incluidos distribución, transformación y comunicación, sin límite temporal/geográfico. Esa exigencia debe confrontarse **por componente** con las licencias y permisos conservados, antes de firmar. El autor puede disponer de sus contribuciones; no convertir una licencia abierta de tercero en titularidad propia, eliminar atribuciones o ampliar derechos no concedidos. No se emitió certificación de cumplimiento.

La política de IA de la copia local exige declaración de herramientas, etapas y finalidad, y responsabilidad creativa del autor. Debe documentarse la asistencia efectivamente usada y la revisión/decisiones humanas; estas propuestas no son una declaración ya cumplimentada por el participante. No se generaron imágenes ni visualizaciones mediante IA en 6L. Las comprobaciones automáticas no certifican autoría creativa.

## 5. Decisión pendiente

Preparar inventario final de componentes seleccionados, créditos/licencias exportables, permiso por obra cuando corresponda, revisión jurídica de alcance de cesión y autorización del autor sobre la versión exacta. Hasta entonces: **cero certificaciones jurídicas y cero componentes automáticamente aprobados**. No se solicitó permiso a terceros ni se contactó a la organización.

### Restricciones concretas comprobadas en los enlaces bibliográficos

- **S04:** la URL devuelve el manual de Maeder de 2018; portada e índice permiten identificarlo y contiene aviso de reproducción restringida. No se habilita reproducción ni se declara que sea la obra efectivamente usada por 6C.
- **S10:** cabecera de la obra de Gabriela Paula Lupiañez, *Estudios del ISHIR* 12(33), 2022, declara **CC BY-NC-ND 4.0**. La ficha antigua decía licencia no identificada. Registrar el hallazgo nuevo por separado; no ampliar a uso comercial, transformación o cesión de la obra.
- **S11:** portada/catalogación identifica fondos coloniales del AGN, vol.1, 2011. Su permiso de reproducción parcial con mención no es una licencia general de los documentos, mapas o imágenes de todos los fondos ni resuelve la cesión del concurso.

Estos cotejos fueron parciales —portada, metadatos y avisos—, sin descargar ni reproducir las obras completas en 6L.

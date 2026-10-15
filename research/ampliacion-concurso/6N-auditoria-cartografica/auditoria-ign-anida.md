# IGN / ANIDA — Procedencia, metodología y derechos

**15-X-2026. Auditoría focalizada; ningún límite digitalizado ni feature descargado en 6N.**

## 1. Cadena técnica comprobada

Referencia del autor: [MapJournal Formación del territorio argentino](https://ide.ign.gob.ar/portal/apps/MapJournal/index.html?appid=317955464b3b4b228fec815faeba7908).

| Eslabón | Evidencia conservada | Resultado |
|---|---|---|
| Ítem 317955464b3b4b228fec815faeba7908 | `recursos/mapjournal-item.json` | Título y propietario `anida_ign`; sin licencia/atribución alternativa declarada |
| Configuración del relato | `recursos/mapjournal-data.json` | Seis secciones; etapa indígena usa imagen; colonial e independencia incrustan series |
| Serie colonial 5393bd3b9ed24669942f16754406b453 | `recursos/serie-colonial.json` | Configura webmap común y visibilidad por capa |
| Serie independencia 109b905477bd48c59494e8a05a5a7734 | `recursos/serie-independencia.json` | Usa el mismo webmap con visibilidades/encuadres diferentes |
| Webmap d4f99d2cf482492da17d5746bf966eaa | `recursos/anida-webmap.json` | Referencias a `ANIDA/argymundo_formterrit/MapServer` y otras bases |
| Servicio/capa 18 | Lectura web de raíz; `recursos/anida-capa18-metadatos.json` | Servicio vectorial ArcGIS; capa 18 poligonal, coordenadas WGS84, consulta disponible |
| Metadato XML | `recursos/anida-metadata.xml` | Crédito IGN; no licencia abierta específica encontrada |

Los ID del catálogo de imágenes y los ID de capas son **espacios de nombres diferentes**. «15» en el catálogo JPG identifica el mapa 1782; «18» es su capa poligonal del servicio. No intercambiarlos. Los formatos anunciados JSON/GeoJSON/PBF y el acceso sin credenciales son propiedades técnicas.

La raíz MapServer fue legible mediante la herramienta web; su captura con urllib falló. Los demás metadatos guardados incluyen URL, resultado y SHA-256 en `recursos/manifest.json`. No se usó `/query`, `returnGeometry`, exportación de mapa ni teselas. Los extents del visor son configuración de encuadre, no contornos que se recomienden reutilizar.

## 2. Figuras y responsables

El [fascículo oficial](https://static.ign.gob.ar/anida/fasciculos/fasc_ayem_formacion_territorio.pdf) identifica a **Analía Almirón y Melina López Calvo**, publicación IGN/ANIDA de 2020. Sus créditos institucionales no deben presentarse como autoridades actuales. El catálogo conservado de 2019 tiene otra fecha editorial.

| Figura | Página PDF / capa relacionada | Fuente histórica editorial declarada |
|---|---|---|
| Posesiones españolas, fines del XVIII | PDF 14 / capa 19 | Chiaramonte y colaboradores, 2006 |
| Virreinato rotulado 1782 | PDF 15 / capas 16–18 | Chiozza, 1977; Chiaramonte y colaboradores, 2006 |
| Provincias Unidas 1820–1825 | PDF 18 / capas 14–15 | Chiozza, 1977 |
| Provincias Unidas 1825–1852 | PDF 19 / capas 12–13 | Chiozza, 1977 |
| Distribución indígena XVI–XVII | Catálogo imagen 12; antecedente IGN | Chiozza y Figueira, 1982; no confundir con los dos polígonos de capa 10 |

El fascículo permite identificar esas fuentes bibliográficas; **no se cotejaron las obras comerciales originales**. Por ello no se certifica si cada tramo fue redibujado, generalizado, copiado o actualizado ni qué derechos tiene IGN sobre la expresión cartográfica previa. La asociación de cada figura con la capa se establece mediante nombres/configuración; no acredita identidad geométrica exacta entre JPG, PDF y servicio.

## 3. Metodología que se conoce y que falta

Se conocen bibliografía, categorías de leyenda, escala gráfica/proyección de las figuras y coordenadas del servicio. No se encontró documentación por segmento sobre georreferenciación de originales, puntos de control, error, criterio de generalización, fecha de cada límite o validación historiográfica. **El datum del servicio no determina la exactitud de la reconstrucción.**

La comparación bibliográfica anterior de 6B ya advierte que los nombres de intendencias del mapa «1782» corresponden a la configuración modificada después de la Ordenanza. No se debe datar todo el dibujo en el primer día de esa norma. Las figuras 1820–1825 y 1825–1852 condensan cambios: su fecha de intervalo no permite asignar todas sus áreas a cada año. Algunas líneas actuales se incluyen como referencia según leyenda. Es necesario separar esas líneas del dato histórico al evaluar cualquier futura reconstrucción.

La capa 10 es una síntesis de «dominio indígena», no un inventario de pueblos, fechas y asentamientos. Los dos polígonos y la distribución cultural XVI–XVII del catálogo no son equivalentes. La bibliografía etnohistórica exige revisar redes, movilidad, denominaciones y persistencia, en lugar de tomar áreas continuas como control uniforme.

## 4. Derechos: resultado por objeto

| Objeto | Evidencia | Conclusión limitada |
|---|---|---|
| Obra editorial ANIDA | Pie capturado y aviso del fascículo: **CC BY-NC-ND 4.0** | No es permiso abierto para compartir adaptaciones de la obra |
| Ítem MapJournal | Sin `licenseInfo` propia | No añade una autorización alternativa |
| Servicio vectorial | Crédito/copyright IGN; licencia específica no hallada | No se presume libre porque pueda consultarse |
| Fuentes editoriales previas | Declaradas en las figuras | Cadena de derechos por componente pendiente |
| Capas SIG IGN / términos `tyc1` | Producto/términos distintos | No trasladar su permiso de transformación a ANIDA sin vínculo expreso |
| Cartoteca IGN España / CNIG | Otro organismo/producto/licencia | No trasladar CC BY 4.0 español a un servicio del IGN argentino |

El [código legal NC-ND](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.es), §2(a), distingue producir material adaptado y compartirlo. También aclara que ciertas modificaciones puramente técnicas no producen por sí mismas material adaptado. Por tanto, **no corresponde afirmar que toda conversión de formato viola ND**. Pero reconstruir, generalizar y presentar públicamente una interpretación cartográfica no queda autorizado por una mera capacidad técnica ni por esa excepción. Se necesita revisión del uso concreto y de los derechos sobre los datos/obras.

Que la app sea gratuita o educativa no determina automáticamente si todo uso cumple NC; tampoco el premio del concurso resuelve por sí solo esa clasificación. Compartir imágenes intactas, mostrar un iframe o consumir el servicio en vivo exige evaluar licencia, contexto y cesión: **no son atajos aprobados**. La atribución es necesaria cuando corresponda y no reemplaza permisos faltantes.

## 5. Qué se puede hacer y qué queda pendiente

**Ahora:** citar/enlazar ANIDA, explicar su interpretación y usarlo como referencia crítica; conservar nombres y reservas internamente. No incorporar sus límites, superficies indígenas, capturas o imágenes al paquete público por esta auditoría.

**Para una eventual autorización:** identificar capas/figuras/versiones; titular y fuentes previas; adaptación prevista; redistribución de vectores y uso interactivo; derechos de transformación/reproducción requeridos por el concurso; atribución y restricciones. No se envió esa consulta ni se presume que será aceptada.

**Vía independiente:** reconstruir desde documentos y cartografía con permiso adecuado, con fuente por segmento, fechas y revisión. No calcar ANIDA y cambiar nombres/colores, ni usar un tercero como intermediario para eludir derechos. No borrar «ANIDA» de las referencias para superar un validador: distinguir referencia documental de reproducción efectiva de un componente.

**Vectores publicados frente a originales de producción:** el servicio confirma una representación vectorial consultable. No se identificó un repositorio original versionado —GDB/SHP u otro— con instrucciones de construcción, historial y permiso específico que permita reconstruir esas figuras desde sus insumos. No se confunde la salida de un servicio con los originales de producción ni con una licencia de esos originales.

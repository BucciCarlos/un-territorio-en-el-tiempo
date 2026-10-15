# Contrato preliminar de entrega cartográfica — v0.1

## 1. Paquete disponible

[`datos/frontend/manifest.json`](datos/frontend/manifest.json) describe once capas censales: diez cortes principales y una variante Capital Federal de 1960. Total **4.791 entidades**, de las cuales 4.771 pertenecen a la serie principal. Agrega una referencia actual regional Natural Earth de siete entidades. El frontend puede recibir **solo los archivos enumerados por este manifiesto**, `ATTRIBUTION.md`, `attributions.json` y este contrato. Otros catálogos/experimentos que aparecieron en el mismo directorio no forman parte de esa selección; los originales y materiales de investigación quedan aparte.

Serie censal: **111.740.882 bytes gzip** (~111,7 MB decimales), **358.024.582 bytes GeoJSON decodificado**. Referencia actual: 59.079 bytes gzip. Cada corte principal pesa aproximadamente 7,9–12,3 MB comprimido. La variante CF ocupa 78.807 bytes. Se carga solo el corte solicitado; no todo el atlas al inicio. No se probó rendimiento en móviles o integración con un motor de mapas porque esta fase es investigación y preparación de datos.

Los GeoJSON se guardan como `.geojson.gz`, gzip determinista con fecha de cabecera cero. Un consumidor local debe descomprimirlos; un servidor que los entregue comprimidos deberá indicar correctamente la codificación gzip y el tipo GeoJSON. La extensión no hace que una respuesta binaria se convierta automáticamente en JSON. No se ha configurado ningún servidor ni despliegue.

Desde 1947 hay geometrías antárticas que llegan al polo. El frontend debe elegir una representación compatible (por ejemplo, panel polar separado) y documentar cualquier límite de visualización; no eliminar esas partes del archivo para hacerlo encajar en Web Mercator. La singularidad polar se desprende de la [definición de esa proyección en PROJ](https://proj.org/en/stable/operations/projections/webmerc.html). Esta entrega no comprueba esa integración cartográfica.

## 2. Geometría e identificación

| Campo/estructura | Contrato |
|---|---|
| Colección | GeoJSON FeatureCollection, UTF-8, sin miembro `crs` legado |
| Coordenadas | WGS84, longitud/latitud, semántica OGC:CRS84; no invertir ejes por el orden formal EPSG:4326 |
| Geometría censal | Polygon o MultiPolygon, anillos exteriores antihorarios, válidos individualmente; sin recorte o simplificación por el proyecto |
| `Feature.id` | Único por capa/versión: `ceur-censo-1869:r0000`, etc. Es posición estable en el archivo fijado por hash, **no identidad histórica universal** |
| `source_row` | Índice de fila original, base cero |
| `source_id` | `LINK_` original como string, o null si vacío. Puede repetirse: nunca usarlo como clave única sin validación |
| `name` | Nombre original de `DEPTO`, sin renombrarlo para ajustar la interpretación |
| `province_code_current_reference` | `PROV_COD` original, refiere a provincias actuales de referencia; no es provincia política histórica |
| `source_properties` | Registro DBF íntegro, incluido `TERR1947` cuando exista |
| `source_dataset`, `source_version` | `conicet-11336-149867`, `2026v2` |
| `snapshot_year`, `temporal_mode` | Año censal; `census_snapshot`. No intervalo de vigencia jurídica |
| `territorial_meaning` | `reconstructed_census_unit` |
| `effective_control` | null. No inferido, no false ni true |
| `historical_status` | `approximate_non_official` |
| `license_id` | `CC-BY-2.5-AR`; enlace y atribución en manifiesto |
| `topology_repaired`, `warnings` | Bandera y lista de incidencias; conservar al exportar |

El manifiesto registra miembro original, hash del ZIP, hash/tamaño del derivado, número de entidades, operaciones y reparaciones por fila. La integridad se verifica sobre los archivos gzip existentes, no sobre geometrías recreadas visualmente. Los hashes por componente SHP/DBF/SHX/PRJ están en la auditoría de originales.

`reference_layers` tiene contrato propio: `temporal_mode=current_reference`, versión Natural Earth 5.1.1, dominio público y criterio de facto. No se confunden los códigos ARG/FLK de esa fuente con `LINK_` o `PROV_COD` censales.

## 3. Reglas de tiempo, interacción y comparabilidad

- Selector de cortes discretos; no interpolar ni arrastrar una frontera censal a años intermedios. Una fecha desconocida no se completa por proximidad.
- Auxiliar CF 1960 como opción alternativa a la subdivisión principal, nunca sumada a ella ni contada como otro censo.
- Mostrar fuente, versión, licencia, cambios y aviso metodológico desde la capa y en cualquier exportación. Los créditos no sustituyen la advertencia de significado censal.
- No calcular diferencias de control territorial ni fronteras indígenas con este paquete. No derivar provincias históricas mediante agrupación de códigos actuales.
- Uniones de población requieren clave compuesta de fuente/corte y concordancia validada. El manifiesto marca `statistical_join_by_source_id=false` en 1869, 1895 y 1947. No sumarlas o rellenarlas sin resolver las incidencias.
- Ni IDs propios por fila ni igualdad de nombres/códigos entre años prueban continuidad de entidad. Una concordancia temporal futura debe ser un archivo separado con método y evidencia.
- Los solapamientos originales pequeños permanecen; no usar geometrías como una cobertura sin intersecciones para contabilidad de áreas. Las métricas físicas requerirían método de proyección y validación adicionales.

Aviso obligatorio para la serie:

> Reconstrucción censal aproximada y no oficial. No representa control territorial efectivo, fronteras internacionales históricas ni territorios indígenas. Los códigos provinciales refieren a provincias actuales; los códigos no establecen continuidad entre censos.

## 4. Contrato futuro de eventos y reconstrucciones

No hay catálogo de eventos preparado en esta entrega. Para un evento futuro se requerirán: ID propio, tipo, fecha/rango y precisión temporal, coordenada y método de localización, incertidumbre espacial, cita historiográfica verificable, procedencia/licencia del dato y texto que indique lo que el evento acredita. Geometría null si no hay localización defendible; no rellenar con el centro de una provincia.

Una frontera reconstruida futura requerirá, además: categoría territorial explícita, fuente por segmento, reproducción original autorizada, controles y error de georreferenciación, operaciones GIS, rango temporal de la afirmación, tratamiento de reclamos/disputas/incertidumbre, revisión historiográfica y licencia de cada insumo. Si no se acreditan esos campos, queda fuera de una capa de fronteras.

## 5. Materiales fuera del paquete público

| Material | Estado |
|---|---|
| ZIP íntegro CONICET | Copia local reproducible, con materiales de terceros no habilitados para esta entrega |
| `_1970_IPUMS`, `_1980_IPUMS`, `_2022_INDEC` | Excluidos de preparación y manifiesto |
| Cliopatria argentino, 29 intervalos | `datos/investigacion/`; licencia abierta, publicación bloqueada por revisión histórica |
| IGN Provincia actual, 24 entidades | Original auditado; una coordenada polar fuera de rango y fecha efectiva sin confirmar; no se agrega al frontend |
| Parish, JP2/JPEG | Fuente raster urbana de consulta; sin vectorización o georreferenciación propia |
| ANIDA y sus derivados previos | No copiados a este paquete ni consumidos por scripts |

## 6. Gates comprobados y pendientes

Comprobados: descarga real, ZIP/miembros, hashes, CRS declarados, conteos, geometrías individuales, rango de coordenadas censales, IDs técnicos únicos, códigos vacíos/repetidos, solapamientos interiores, permisos declarados y atribución. Tres reparaciones registradas sin desplazamiento medible de bordes. La referencia Natural Earth pasa validez, rango e identificación.

Pendientes: revisión histórica independiente por unidad, genealogía completa de insumos previos de CONICET, máscara de cobertura/huecos por censo, concordancias estadísticas ambiguas, normalización y fecha del IGN, evaluación histórica de Cliopatria y rendimiento real del frontend. **No son todas la misma clase de bloqueo:** algunos limitan usos específicos, mientras la visualización censal aproximada con avisos sigue siendo viable bajo la licencia declarada.

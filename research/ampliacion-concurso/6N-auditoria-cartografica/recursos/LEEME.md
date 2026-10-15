# Recursos de auditoría 6N

Solo metadatos públicos y aviso de licencia: ítem/configuración de visor, series, webmap, XML de servicio, definición de capa y tres fichas Dataverse. **No se descargaron features, geometrías de límites, teselas, mapas JPG ni imágenes generadas.** Los extents son encuadres técnicos, no geometrías territoriales propuestas.

`manifest.json` registra URL, resultado, tamaño y SHA-256 cuando la respuesta se capturó. Captura fallida no significa que el recurso no exista; la raíz MapServer se leyó por web y la captura urllib falló. El visor JavaScript no dio texto completo al lector web; se consultó su configuración pública. No se eludió autenticación.

Estos bytes no se relicencian ni se proponen para distribución pública. ANIDA declara NC-ND para la obra; sus metadatos no autorizan los vectores. Las fichas HGIS preservan NC-SA. Los originales cartográficos continúan en sus instituciones; las capturas 6J y el PDF anterior se referencian sin copiarlos aquí.

Para repetir una captura de metadatos concreta, usar `scripts/capturar_metadatos.py nombre.json`. Es una consulta de red opcional que modifica exclusivamente estos recursos y su manifiesto. Los validadores son offline y no la ejecutan. Una nueva captura requiere revisar diferencias y actualizar el expediente; no es una prueba histórica.

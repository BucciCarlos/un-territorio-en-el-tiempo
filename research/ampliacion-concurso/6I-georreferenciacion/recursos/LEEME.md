# Recursos fijados para 6I

[manifest.json](manifest.json) registra los 13 archivos, URL, tamaño, SHA-256, licencia y origen local. Las copias FK/GS proceden exactamente de 6E; no se afirma una nueva descarga de esos dos archivos. El resto se descargó durante 6I. Los datos pueden cambiar en origen: regenerar usa estas copias, sin red.

| Familia | Licencia y atribución | Transformación/uso |
|---|---|---|
| Georef, localidades y provincias | CC BY 4.0. «Servicio Georef – argentina.gob.ar/georef» | Selección de centroides de localidades actuales; campos y rótulos editoriales añadidos. El archivo de provincias se conserva como referencia auxiliar; no se exportan fronteras ni sus centroides como ubicaciones de actos |
| GeoNames AR, CL, BO, PY, FK, GS y readme | CC BY 4.0. «GeoNames y colaboradores — https://www.geonames.org/» | Selección por geonameid y código de rasgo; nombres de presentación propios. Ninguna jerarquía del proveedor decide soberanía |
| OSM XML Casa Histórica, XML/JSON Santa Fe la Vieja y JSON de consulta Ibatín | ODbL 1.0. «© OpenStreetMap contributors — https://www.openstreetmap.org/copyright» | Punto calculado del edificio y punto representativo de parque; consulta Ibatín descartada como prueba del sitio. Sin exportar contornos o imágenes |

Licencias consultadas: [Georef](https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia), [GeoNames y esquema de datos](https://download.geonames.org/export/dump/readme.txt), [OSM](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

La parte derivada de OSM conserva ODbL; revisar obligaciones sobre bases derivadas y atribución en la forma concreta de publicación y en la cesión del concurso. No se presume que una licencia abierta sea compatible sin condiciones con cualquier cesión. No se descargaron imágenes, mapas de combate o facsímiles para redistribución.

Las coordenadas del área de protección de Sancti Spíritu se transcriben como datos factuales de una norma en el registro de cobertura, con su datum POSGAR94. No se redistribuye un plano ni se dibuja el límite. No se usan los vértices como coordenadas del fuerte.

La precisión textual de fuentes no equivale a exactitud métrica. El XML de OSM conserva versión y fecha del elemento, y los ZIP conservan identificadores y tipo de rasgo. Las coordenadas de un museo pueden referirse al edificio actual: el vínculo histórico se comprueba por una fuente distinta y se declara el nivel de sitio.

# Alternativas independientes de ANIDA

Investigación del 14/10/2026. La búsqueda cubrió IGN, repositorios académicos, organismos estadísticos, archivos públicos y mapotecas. No es un inventario exhaustivo de todos los fondos ni prueba de inexistencia de otros datasets.

## 1. Prioridades y decisiones

| Prioridad/fuente | Aporte posible | Permisos/archivos comprobados | Decisión |
|---|---|---|---|
| CEUR-CONICET, [handle 149867](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full) | Diez reconstrucciones censales nacionales y auxiliar CF de 1960 | Ficha actual, ZIP original y once capas seleccionadas, CC BY 2.5 AR | Primera opción para atlas censal con advertencias |
| [IGN Capas SIG](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG) | Provincias y departamentos actuales | Página vincula cada descarga WFS a términos propios; Provincia descargada, 24 polígonos válidos y un vértice fuera de rango por `1e-8°` | Referencia oficial actual posible tras normalización y documentación temporal; no sustituye capas históricas |
| [IGN Atlas Histórico](https://www.ign.gob.ar/cartografia-historica/) | Mapas de época para investigación/reconstrucción | Página pública; no se acreditó licencia específica ni vector histórico abierto | Candidato, sin habilitación de derivados |
| [Cliopatria / Seshat](https://zenodo.org/records/13363121) | Extensiones agregadas de entidades políticas, 1811–2024 para selección argentina | Suplemento v0.0.1 real y licencia CC BY 4.0 interna; selección y geometrías verificadas | Segunda perspectiva potencial; revisión historiográfica argentina obligatoria |
| [INDEC Departamentos](https://geonode.indec.gob.ar/layers/geonode_data:geonode:departamentos) | Cartografía estadística reciente | Archivo de 2022 está en ZIP CONICET; ficha específica sin licencia | No redistribuir ese componente con una licencia supuesta |
| [University of Texas / Stanford](https://geodata.lib.utexas.edu/catalog/stanford-gh281fn5783) | GADM, límites de primer nivel de 2015 | Fuente universitaria no elimina restricciones del proveedor; contradicción de derechos entre ficha y metadatos | Excluir. Además, no aporta cortes históricos |
| [AGN Cartografía histórica](https://www.argentina.gob.ar/interior/archivo-general/cartografia-historica) | Documentos nacionales y provinciales, incluyendo proyectos territoriales | Página y enlaces disponibles; no licencia por cada objeto acreditada | Fuente documental para localizar evidencia; no dataset vectorial preparado |
| [LoC, Parish 1839](https://www.loc.gov/item/62057360/) y [espejo institucional](https://archive.org/details/buenosayresprovi00pari) | Plano urbano Buenos Aires 1767/1825 | Declaración institucional de dominio público, procedencia LoC confirmada; lámina JPEG/JP2 recuperada e inspeccionada | Fuente legítima para una futura reconstrucción urbana; no fronteras nacionales |
| [BNE](https://www.bne.es/es/servicios/reproduccion-documentos/uso-reproducciones) | Posibles mapas coloniales y del siglo XIX | Política general abierta para imágenes de obras PD, pero con revisión de condiciones por objeto; no archivo argentino concreto validado | Continuar a nivel de ficha individual antes de descargar/transformar |
| [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) | Referencia actual continental para eventos | ZIP v5.1.1, dominio público, siete entidades regionales válidas | Incluida como base liviana de referencia actual |
| [Jáuregui, Anales GAEA 25 (2019)](https://gaea.org.ar/Anales_2019_ilovepdf_BF.pdf) | Historia de divisiones de territorios patagónicos | Publicación localizada; no suplemento vectorial ni licencia específica abierta confirmados | Bibliografía para reconstrucción y control de categorías; no geometrías transferibles |

No se encontró una serie independiente lista y jurídicamente habilitada de **provincias/territorios nacionales históricos** para los períodos previstos en Fase 2A: 1782, 1820–1825, 1825–1852, 1852–1861, 1884–1943, 1943–1954 y 1955–1990. Eso describe el resultado de esta búsqueda, no la inexistencia de fuentes provinciales. El plano abierto de Parish tampoco resuelve ese vacío: su escala y objeto son urbanos.

## 2. Cliopatria: cobertura exacta de la versión recuperada

Fuente fija: [Zenodo v0.0.1](https://zenodo.org/records/13363121), publicación 22/08/2024, DOI 10.5281/zenodo.13363121. SHA-256 del ZIP: `8ecffea9a5fe4b52e497886f56eabe6188d91c7cd1cdf7dd01054762112337ef`; MD5 verificado contra Zenodo: `f032678cf767fb4a8e5ae977ba3e665d`.

El repositorio principal consultado tiene una versión posterior de documentación. **No se mezclan sus campos con el suplemento:** v0.0.1 contiene `Name`, `FromYear`, `ToYear`, `Area`, `Type`, `Wikipedia`, `SeshatID`, `MemberOf`, `Components`; no un campo Wikidata. Los años de intervalo son inclusivos, según la documentación. La selección conserva nombres originales, sin corregirlos editorialmente.

| Nombre original | Cobertura de la selección | Número de intervalos |
|---|---|---:|
| Río de la Plata | 1811–1833 | 8 |
| Argentine Confederation | 1834–1929 | 15 |
| State of Buenos Aires | 1853–1860 | 3 |
| Argentine Republic | 1930–2024 | 3 |

Los 29 intervalos e IDs están en [validación de alternativas](evidencia/validacion-alternativas.json). Los polígonos son pocos y muy generalizados: el subconjunto completo ocupa unos 245 kB de GeoJSON sin comprimir. No es una división provincial ni departamental. No hay un intervalo argentino previo a 1811 en esta selección; un imperio global que cruce la región tampoco equivale a un polígono del virreinato.

El [artículo metodológico](https://www.nature.com/articles/s41597-025-04516-9) explica la conversión de imágenes históricas elaboradas por investigadores y su edición posterior. No codifica incertidumbres fronterizas o disputas como tales. Por ello, ni una costa visualmente plausible ni la licencia abierta acreditan fronteras precisas. La denominación Confederation hasta 1929 requiere contraste local; no se adopta como categoría historiográfica propia ni se afirma que todos los polígonos reflejen control efectivo.

Resultado: [subconjunto para investigación](datos/investigacion/cliopatria-argentina-v0.0.1.geojson.gz), sin modificar límites, **fuera del manifiesto frontend**. Se necesita revisar cada intervalo contra fuentes especializadas argentinas y documentar el criterio territorial representado.

## 3. Mapas antiguos: cuatro derechos/procedencias diferentes

Para una digitalización propia deben verificarse por separado: obra original; reproducción digital; interpretación posterior; archivo vectorial resultante. Una imagen antigua descargable, una etiqueta de acceso público o una licencia del portal no resuelven automáticamente los cuatro niveles.

Parish es el caso recuperado con procedencia concreta: el registro IA coincide con el LCCN del ejemplar LoC y acredita el escaneo institucional. El índice señala una lámina plegada en `leafNum=73`; la imagen muestra **Buenos Aires urbano en 1767 y 1825**, no un mapa nacional de 1839. Carece de CRS, puntos de control y geometrías estructuradas. Su fecha editorial no se usa como fecha territorial.

No se calcarán las láminas ANIDA, tampoco para compararlas y reconstruir una supuesta alternativa independiente. Los candidatos Rumsey, Commons y Biedma permanecen sin incorporar mientras haya conflicto de licencia, procedencia o derechos de la reproducción. BNE queda como vía futura concreta con política de reproducción verificable, pero todavía sin objeto argentino aprobado.


## Verificación independiente 2C y paquete recomendado

Se detectó escritura concurrente de esta misma fase. Se preservó este informe y su paquete; la evaluación independiente completa está en [alternativas-auditoria-2c.md](alternativas-auditoria-2c.md). **Para la ruta de integración documentada en `contrato-preliminar.md`, usar `datos/frontend/catalogo-2c.json` y las diez capas `conicet-AAAA.geojson.gz`.** Sus 4.771 entidades, atributos y geometrías se contrastaron exhaustivamente con el ZIP oficial; [prueba PASS](validacion/paquete-frontend-2c.json).

**Corrección de codificación:** las primeras 13 DBF admiten lectura UTF-8 estricta, incluido `Sección 01` en 1947; Latin-1 produce `SecciÃ³n 01`. INDEC 2022 utiliza CP1252 y sigue excluido. La ausencia de CPG/LDID fiable no autoriza elegir Latin-1 sin validar los bytes. La afirmación/atribución Latin-1 anterior corresponde al otro paquete y no debe aplicarse a esta entrega. No se tocaron sus archivos para evitar sobrescribir trabajo concurrente.

Se añadió también evidencia CNIG/IGN España para Buenos Aires 1867 (CC BY 4.0) y una selección de Cliopatria del commit `5f433377139a6eeaeacbdc894b70f8805b72c8b5`, **distinta de Zenodo v0.0.1**. Las dos versiones contienen 29 registros argentinos en los mismos intervalos examinados; no intercambiar hashes, campos o atribuciones entre ellas. Ver el informe de auditoría y [licencia](licencias-verificadas-auditoria-2c.md).


Actualización de evidencia primaria: se contrastaron el JP2/JPEG de Parish adquirido en el espejo institucional IA, sus hashes, el LCCN y su procedencia LoC, y se inspeccionó visualmente el plano. Representa Buenos Aires **1767/1825**, publicado en 1839; es material raster urbano reutilizable según las declaraciones institucionales, sin CRS/geometrías extraídas. El mapa de Page 1856 y el binario CNIG de 1867 siguen pendientes de adquisición en esta ruta.

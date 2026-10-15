# Licencias verificadas y límites de su alcance

Verificación: 14/10/2026. Se distingue permiso declarado por el proveedor de reconstrucción completa de la cadena de derechos de todos sus insumos. Ninguna declaración elimina las restricciones de terceros que resulten aplicables.

## 1. Matriz de permisos

| Fuente/componente | Evidencia primaria | Modificación y redistribución | Decisión |
|---|---|---|---|
| CEUR-CONICET, serie departamental y auxiliar CF | [Ficha del dataset](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full), `dc.rights.uri`; [texto CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/legalcode); [ayuda del repositorio](https://datosdeinvestigacion.conicet.gov.ar/ayuda/como-reutilizar-y-citar-los-datos-de-investigacion/) | Sí, bajo atribución; admite uso comercial. No contiene ND, NC ni SA. | Utilizable bajo esa declaración y para su significado censal. |
| Los mismos SHP, licencia interna | 13 XML de ESRI examinados y notas incluidas en el ZIP | No hay una licencia por archivo distinta ni campos de derechos que contradigan la ficha. Las notas piden citar el trabajo. | La evidencia de licencia es **del dataset que distribuye esos archivos**; no una cabecera CC en cada SHP. |
| Capas `_IPUMS` del ZIP | Notas del autor; [GIS de IPUMS](https://international.ipums.org/international/gis.shtml), [condiciones de IPUMS](https://international.ipums.org/international/terms.shtml) | No se acreditó licencia específica abierta para estas geometrías. Los términos generales restringen microdatos, pero no se trasladan automáticamente a todos los límites GIS. | Excluir; no afirmar que sus polígonos son CC BY por estar en el ZIP ni que están jurídicamente prohibidos por una cláusula exclusiva de microdatos. |
| `2022_INDEC` del ZIP | Notas v2 y campo de procedencia; [ficha de Departamentos INDEC](https://geonode.indec.gob.ar/layers/geonode_data:geonode:departamentos) | La ficha específica indica **Not Specified**, aunque ofrece descarga y solicita cita. No acredita por sí sola adaptación/redistribución con CC BY-SA. | Excluir. Se corrige la inferencia del antecedente local que trasladaba la licencia general del sitio. |
| Cliopatria, suplemento v0.0.1 | [Zenodo 13363121](https://zenodo.org/records/13363121), `metadata.license=cc-by-4.0`; LICENSE incluido en el archivo descargado | Sí: CC BY 4.0, incluyendo adaptación y uso comercial, con atribución y cambios indicados. | Permiso confirmado; publicación argentina condicionada por rigor, no por NC/ND. |
| Natural Earth, admin_0 v5.1.1 | [Términos del proveedor](https://www.naturalearthdata.com/about/terms-of-use/) y ZIP oficial | Dominio público declarado para datos raster/vectoriales; permite modificación y redistribución. No exige atribución, aunque la recomienda. | Base actual incluida con crédito y versión. |
| IGN, Provincia actual | [Capas SIG](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG) enlaza la descarga WFS concreta y [tyc1](https://www.ign.gob.ar/descargas/tyc1.html) | Permite copia, modificación, adaptación y redistribución con condiciones propias. Datos libres y gratuitos; uso comercial solo como insumo de obra derivada. | Reutilización condicionada confirmada para ese flujo de descarga. **No es CC BY ni apertura irrestricta del dato original**. |
| Parish 1839, ejemplar LoC/IA | [Ficha LoC 62057360](https://www.loc.gov/item/62057360/); [metadatos del espejo institucional](https://archive.org/metadata/buenosayresprovi00pari), mismo LCCN, editor, autor y fecha | LoC declara dominio público y reutilización libre para el ejemplar; IA atribuye el escaneo a LoC y declara ausencia de restricciones conocidas. Es una declaración institucional específica, no una deducción por antigüedad. | Digitalización descargada como fuente raster. No hay una licencia CC ni fronteras vectoriales listas para publicar. |

La ficha LoC se pudo consultar mediante el resultado indexado del buscador; la recuperación directa devolvió 403. La evidencia local independiente de IA y sus archivos sí se recuperó con HTTP 200. La correspondencia bibliográfica y el plano inspeccionado quedan registrados. No se amplía la declaración a otros escaneos ni a la edición de 1852.

## 2. Atribución que debe acompañar los derivados

**CONICET:** Rodríguez, G. M. (2022; versión 2026v2). *Base cartográfica de departamentos para los censos nacionales de la República Argentina desde 1869 a 2010*. CEUR-CONICET. [Handle 11336/149867](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867). [CC BY 2.5 Argentina](https://creativecommons.org/licenses/by/2.5/ar/). Preparación por contarcondatos2: conversión SHP a GeoJSON, decodificación UTF-8 estricta, orientación de anillos, IDs técnicos y tres reparaciones topológicas documentadas. Sin simplificación o recorte.

Conservar autor, título, enlace, licencia y avisos de la fuente; identificar el derivado, mantener la licencia del material original accesible y no imponer barreras técnicas o contractuales incompatibles con su reutilización. No presentar al autor ni a CONICET como patrocinadores. No atribuir la exactitud del producto preparado al proveedor.

**Cliopatria:** Chalstrey, E.; Bennett, J.; Mutch, E. (2024). *Cliopatria*, v0.0.1. [DOI 10.5281/zenodo.13363121](https://doi.org/10.5281/zenodo.13363121). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selección de 29 intervalos argentinos y adición de IDs por contarcondatos2, sin modificación de fronteras. El artículo de Bennett et al. (2025), [DOI 10.1038/s41597-025-04516-9](https://doi.org/10.1038/s41597-025-04516-9), sirve para la metodología; no se sustituye la cita del dataset por la del artículo.

**Natural Earth:** Natural Earth, admin_0 countries, escala 1:50 millones, v5.1.1; dominio público. Selección regional de siete entidades y conversión a GeoJSON. Crédito voluntario; mantener advertencia de referencia actual con criterio de facto.

**IGN si se incorpora posteriormente:** FUENTE: Instituto Geográfico Nacional de la República Argentina. Agregar la fecha de los datos originales cuando se verifique; la fecha de descarga no la reemplaza. Conservar metadatos y condiciones, permitir compartir gratis los datos, no sugerir apoyo institucional ni desnaturalizar su significado.

**Parish:** Parish, Woodbine (1839). *Buenos Ayres, and the provinces of the Rio de La Plata*. London: J. Murray. Library of Congress, LCCN 62057360; copia digital institucional en Internet Archive, lámina 0073. Indicar que el plano representa Buenos Aires en 1767 y 1825 y distinguir fecha de publicación de fechas representadas.

Créditos para entrega: [ATTRIBUTION.md](datos/frontend/ATTRIBUTION.md) y [attributions.json](datos/frontend/attributions.json).

## 3. Procedencia no resuelta por una licencia de salida

Las notas CONICET nombran insumos INDEC, IGN, IPUMS, mapas en línea y herramientas comerciales de referencia. No ofrecen una genealogía de fuentes por segmento ni todos sus permisos. La licencia abierta del depositante es evidencia de autorización declarada sobre su dataset, **no prueba independiente de que cada insumo previo fuera reutilizable**. Esta incertidumbre se conserva; no se atribuye automáticamente ANIDA como insumo ni se certifica una cadena completa que no está publicada.

El pipeline de esta fase usa únicamente el ZIP CONICET oficial, Natural Earth y el suplemento Cliopatria para investigación. No carga geometrías, simplificaciones ni imágenes de ANIDA. Si una revisión posterior acredita un componente restringido en una capa seleccionada, deberá apartarse hasta resolverlo.

## 4. Exclusiones que permanecen

- **ANIDA:** se mantiene el bloqueo de derivados públicos. El [pie oficial](https://anida.ign.gob.ar/components/footer.html) declara CC BY-NC-ND 4.0; no se encontró ni se solicitó una autorización específica alternativa. La posibilidad de descargar un servicio no elimina ND. Los términos de Capas SIG no se transfieren a ANIDA.
- IGN Atlas de Cartografía Histórica: catálogo público independiente de ANIDA, pero sin licencia específica de reproducción/transformación acreditada para los mapas examinados.
- AGN: disponibilidad de documentos históricos no implica que todos sus escaneos o compilaciones hereden una licencia general del portal. No se selecciona ningún archivo nacional como reutilizable sin verificarlo individualmente.
- BNE: [política de reproducciones](https://www.bne.es/es/servicios/reproduccion-documentos/uso-reproducciones) admite CC BY 4.0 o equivalente para imágenes abiertas de obras en dominio público; exige revisar condiciones por imagen. Verificación por índice del buscador; HTTP directo 403. Sin mapa concreto y condiciones de ese objeto, no habilita una descarga del atlas.
- GADM 2015 alojado en repositorio universitario: la ficha expresa restricciones de redistribución/comercialización y sus metadatos secundarios muestran una atribución CC BY inconsistente. Se excluye hasta resolver la contradicción en la fuente de origen.
- Digitalizaciones Rumsey/Commons y Biedma del antecedente: no se incorporan. Su licencia o procedencia particular siguen sin una verificación suficiente en esta fase.


## Verificación independiente 2C y paquete recomendado

Se detectó escritura concurrente de esta misma fase. Se preservó este informe y su paquete; la evaluación independiente completa está en [licencias-verificadas-auditoria-2c.md](licencias-verificadas-auditoria-2c.md). **Para la ruta de integración documentada en `contrato-preliminar.md`, usar `datos/frontend/catalogo-2c.json` y las diez capas `conicet-AAAA.geojson.gz`.** Sus 4.771 entidades, atributos y geometrías se contrastaron exhaustivamente con el ZIP oficial; [prueba PASS](validacion/paquete-frontend-2c.json).

**Corrección de codificación:** las primeras 13 DBF admiten lectura UTF-8 estricta, incluido `Sección 01` en 1947; Latin-1 produce `SecciÃ³n 01`. INDEC 2022 utiliza CP1252 y sigue excluido. La ausencia de CPG/LDID fiable no autoriza elegir Latin-1 sin validar los bytes. La afirmación/atribución Latin-1 anterior corresponde al otro paquete y no debe aplicarse a esta entrega. No se tocaron sus archivos para evitar sobrescribir trabajo concurrente.

Se añadió también evidencia CNIG/IGN España para Buenos Aires 1867 (CC BY 4.0) y una selección de Cliopatria del commit `5f433377139a6eeaeacbdc894b70f8805b72c8b5`, **distinta de Zenodo v0.0.1**. Las dos versiones contienen 29 registros argentinos en los mismos intervalos examinados; no intercambiar hashes, campos o atribuciones entre ellas. Ver el informe de auditoría y [licencia](licencias-verificadas-auditoria-2c.md).


Actualización de evidencia primaria: se contrastaron el JP2/JPEG de Parish adquirido en el espejo institucional IA, sus hashes, el LCCN y su procedencia LoC, y se inspeccionó visualmente el plano. Representa Buenos Aires **1767/1825**, publicado en 1839; es material raster urbano reutilizable según las declaraciones institucionales, sin CRS/geometrías extraídas. El mapa de Page 1856 y el binario CNIG de 1867 siguen pendientes de adquisición en esta ruta.

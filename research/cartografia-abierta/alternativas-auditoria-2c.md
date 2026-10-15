# Fase 2C — Alternativas independientes de ANIDA

Investigación al 14/10/2026. Orden de selección: geometrías reutilizables, cobertura útil y significado histórico. No se copió ni redibujó ANIDA. Una licencia del artículo, repositorio o software no se transfiere automáticamente a todos los datos/cartografías adjuntos.

## 1. Cliopatria: vector abierto, candidato histórico condicionado

[Repositorio oficial Seshat](https://github.com/Seshat-Global-History-Databank/cliopatria); commit congelado `5f433377139a6eeaeacbdc894b70f8805b72c8b5`. [Licencia del mismo commit](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/5f433377139a6eeaeacbdc894b70f8805b72c8b5/LICENSE.md): **CC BY 4.0**. El depósito [Zenodo 13363121](https://zenodo.org/records/13363121) confirma CC BY 4.0 para v0.0.1, pero no se usa para afirmar identidad binaria con el commit actual.

Descarga reproducible y subconjunto propios: `datos/originales/cliopatria-5f433377139a6eeaeacbdc894b70f8805b72c8b5.geojson.zip`, `datos/candidatos/cliopatria-argentina.geojson`, [informe](validacion/cliopatria-2c.json). ZIP: **46.005.176 bytes**; miembro `cliopatria_polities_only_v021.geojson`, 172.854.269 bytes, **13.797 registros** globales. El nombre interno sugiere v021, pero el identificador reproducible usado es el commit, no una versión inferida del nombre.

| Nombre original | Registros | Intervalo declarado, extremos inclusivos |
|---|---:|---|
| Río de la Plata | 8 | 1811–1833 |
| Argentine Confederation | 15 | 1834–1929 |
| State of Buenos Aires | 3 | 1853–1860 |
| Argentine Republic | 3 | 1930–2024 |

Los **29 registros seleccionados** tienen geometrías válidas/no vacías, coordenadas dentro del rango geográfico y secuencias sin huecos internos por nombre. No se certificó exhaustividad regional: la selección explícita de estos cuatro nombres **no extrae colonias ni imperios que intersecten Argentina**. La ausencia de una entidad en esta selección tampoco demuestra ausencia histórica.

Atributos: `Name`, `FromYear`, `ToYear`, `Area`, `Type`, `Wikipedia`, `Wikidata`, `SeshatID`, `Components`, `MemberOf`. CRS declarado por la documentación: EPSG:4326; área del productor calculada en EPSG:6933. No existe un ID estable suficiente por nombre; se añadió el índice del registro y el commit. No se modificaron coordenadas.

### Qué se verificó del rigor

Se leyó el [artículo metodológico de Bennett et al., Scientific Data 12:247 (2025)](https://www.nature.com/articles/s41597-025-04516-9.pdf), especialmente método, límites y referencias argentinas. Copias: `evidencia/2c-cliopatria-articulo-nature.pdf` y su texto.

El método parte de imágenes mundiales dibujadas, georreferenciadas y convertidas a polígonos; conserva resolución espacial/temporal desigual. Describe aproximaciones según tratados, ocupación y patrones de asentamiento: **no declara una medida uniforme de control efectivo**. No codifica incertidumbre de fronteras ni disputas de forma suficiente para darles el sentido de límites exactos.

Para Argentina, las referencias 75/76 incluyen una presentación de Slideplayer sobre la campaña al desierto y un artículo de Silvia Ratto sobre el negocio pacífico de indios (1829–1852). Se verificó esa bibliografía, **no se validó contra ambos textos cada segmento del polígono**. El nombre «Argentine Confederation» se extiende hasta 1929 en los datos; no se adopta como denominación histórica normalizada. No corregirlo solo cambiando la etiqueta: habría que revisar identidad, fechas, fuentes y geometría conjuntamente.

**Uso admisible ahora:** estudio/comparación de una reconstrucción global abierta, con identificación de su productor y revisión pendiente. **No incorporado al catálogo principal del frontend**, no sustituto probado de ANIDA ni del territorio efectivamente controlado. Los años inclusivos de Cliopatria no son intervalos de validez de CONICET.

## 2. Originales digitalizados con condiciones explícitas

### CNIG/IGN España: Buenos Aires 1867

[Ficha concreta T0001508](https://www.ign.es/web/catalogo-cartoteca/resources/html/001508.html). Plano del Departamento Topográfico, dibujado por **Carlos Glade**, grabado por **Julio Vigier**, con mención de Saturnino Salas; escala **1:8.000**. Es un original de época, útil para ciudad/municipio, sin cobertura nacional.

La ficha y el [catálogo de descarga](https://centrodedescargas.cnig.es/CentroDescargas/busquedaIdProductor.do?idProductor=T0001508&Serie=CAANT) remiten a CC BY 4.0. El catálogo especifica **JPG sin georreferenciar, 250 ppp**, y anuncia un archivo de **83,77 MB**. Ambos respondieron HTTP 200. No se descargó ese binario: hay flujo interactivo de descarga. No afirmar que la ficha en PDF sea el mapa ni que esté listo en GeoJSON.

[Licencia oficial](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) conservada en `evidencia/2c-cnig-licencia.pdf`. Permite derivados con reconocimiento del producto, fecha y productor, también en metadatos. La autorización de digitalización concreta evita inferir reutilización solo por la antigüedad del papel. Requiere georreferenciación, control del error y revisión del significado de líneas urbanas/catastrales antes de vectorizar.

### Library of Congress: dos fuentes primarias localizadas

- [Thomas J. Page, cuenca del Plata, fecha catalogada [1856?]](https://www.loc.gov/item/2018588033/): expedición 1853–1856, grabado Julius Bien. La colección cartográfica declara libre uso/reutilización salvo aviso particular; crédito Geography and Map Division. Puede apoyar hidrografía y localización, sin convertir el alcance de la expedición en frontera o control.
- [Woodbine Parish, Buenos Ayres and the provinces of the Rio de La Plata, 1839](https://www.loc.gov/item/62057360/): primera edición, con mapa plegado. La colección declara dominio público y libre reutilización. No es el mapa de la segunda edición 1852 que citan otras fuentes.

En ambos casos las solicitudes directas LoC respondieron **403**. Para Parish se recuperó además la lámina 0073 mediante el espejo de Internet Archive aportado por la sesión concurrente; se contrastaron LCCN 62057360, editor/autor/fecha, procedencia Library of Congress y hashes de JP2/JPEG. La inspección visual confirma **Buenos Aires urbano en 1767 y 1825**, no un mapa nacional. Para Page no se confirmó la imagen. Se conserva el fallo en `evidencia/2c-descargas-alternativas.json`. Estado: **Parish, raster urbano adquirido, sin CRS ni vectorización; Page, adquisición/hoja pendientes**. Pruebas Parish: `evidencia/parish-ia-metadatos.json` y `evidencia/descargas-parish.json`; archivos en `originales/parish-1839-lamina-0073.{jpg,jp2}`. No redistribuir un escaneo de otro proveedor usando esta declaración.

## 3. Fuentes contemporáneas para la estrategia C

**Natural Earth**: [dominio público declarado](https://www.naturalearthdata.com/about/terms-of-use/), comprobado en vivo. ZIP 50m admin-0 disponible; 242 geometrías válidas y 242 identificadores ADM0_A3 únicos, EPSG:4326. [Prueba](validacion/naturalearth-2c.json). Referencia mundial esquemática; no fronteras del pasado ni mapa oficial argentino. El tratamiento de disputas y el modelo de soberanía deben explicarse si se dibujan países. Para una base física es preferible una capa de tierra/costa, cuya adquisición y validación específica sería otro paso.

**IGN Argentina Capas SIG**: [catálogo](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG) y [términos `tyc1`](https://www.ign.gob.ar/descargas/tyc1.html) guardados en vivo. Autorizan modificación con condiciones de atribución, preservación de metadatos, distribución gratuita y uso comercial en derivados. No se encontró una nueva serie de fronteras históricas con permiso específico ni se validó un binario IGN actual en esta ejecución. Serviría de referencia contemporánea tras descarga/check propio. No extrapolar a servicios ANIDA.

## 4. Búsquedas en universidades, provincias y archivos

| Ruta investigada | Hallazgo concreto | Qué falta / decisión |
|---|---|---|
| Repositorios universitarios: UNLP/SEDICI | [Políticas](https://sedici.unlp.edu.ar/pages/politicas): cada obra tiene licencia propia; acceso abierto no asegura derivados. Resultados documentales sobre cartografía y SIG | No se confirmó otro dataset argentino histórico vectorial con archivos y licencia de adaptación. No declarar un PDF académico como dataset |
| Provincia de Santa Fe / IDESF | [Geoportal oficial](https://www.santafe.gov.ar/idesf/geoportal/paginas/la-idesf) ofrece límites, departamentos y distritos actuales | No se confirmó serie histórica y permiso específico por archivo. Acceso WFS o carácter oficial no basta |
| Biblioteca Nacional argentina | [Servicios online](https://www.bn.gov.ar/biblioteca/servicios/online): obras digitalizadas de dominio público y acceso libre | Falta ficha y derechos concretos de mapa/escaneo; no se confirmó geometría estructurada |
| Archivos públicos IGN/AGN y mapas de provincias/territorios | Antecedentes de Fase 2A/2B y resultados sobre proyectos de límites 1869 y mapas históricos | Accesibilidad/antigüedad no acredita licencia de los archivos; se mantienen como referencias pendientes |
| Suplementarios académicos | Cliopatria/Zenodo proporciona vector y artículo con método | Es la alternativa global efectivamente adquirida; revisión argentina pendiente |
| OpenHistoricalMap | [Política](https://www.openhistoricalmap.org/copyright): CC0 por defecto, con CC BY/CC BY-SA por elemento | Falta extracto argentino y revisión de `license`, fechas y fuentes en relaciones, vías y nodos; no prometer cobertura |
| ETH CShapes | [Licencia](https://icr.ethz.ch/data/cshapes/): CC BY-NC-SA 4.0; escala mundial desde 1886 | Modificable, pero con NC/SA; descartado para un paquete sin restricción comercial |
| Rumsey/Commons, Biedma, Gallica/BNE/PARES | Antecedentes con restricciones, derechos contradictorios o falta de mapa concreto | No se resolvieron esos derechos en esta fase; no se descargó ni vectorizó para publicar |

Las búsquedas se orientaron a cortes coloniales, Confederación/Estado de Buenos Aires y territorios nacionales. **No encontrar una serie aquí no demuestra que no exista**. No se contactó a instituciones.

## 5. Reconstrucción propia: fuente y licencia por tramo

Una ley o mapa legítimamente reutilizable puede aportar descripciones de límites; no produce por sí solo un polígono validado. Para 1884/1955 se pueden investigar Ley 1532/Ley 14.408 y actos posteriores de la Fase 2B. Es preciso verificar edición/transcripción, lectura normativa, meridianos de origen, hidrografía licenciada y vigencia por fecha.

No se adopta sin revisión la afirmación anterior «todo texto legal carece de derechos»: una compilación, edición, traducción o digitalización puede tener condiciones propias. Evitar copiar mapas con derechos distintos aunque estén insertos en una norma o PDF. La geometría nueva conservará los permisos de sus insumos y no se rotulará como cartografía auténtica de época. Ver [viabilidad](viabilidad.md).

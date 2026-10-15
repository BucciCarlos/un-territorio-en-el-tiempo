# Capas potencialmente utilizables: alcance y adquisición

**Todos los recursos siguen `publicable=false`.** Catálogo operativo: [fuentes-candidatas.csv](fuentes-candidatas.csv). Los identificadores Oxx no son IDs editoriales de escenas.

## Tres productos distintos

- **Documento interactivo:** facsímil con zoom y explicación de autor/fecha. Permite conocer cómo se representaba un espacio; no afirma que sus líneas fueran correctas.
- **Ráster georreferenciado:** documento situado sobre una base moderna, con ajuste, controles y residuales publicados. La coincidencia visual no valida sus límites históricos.
- **Geometría reconstruida:** datos vectoriales originales con fechas, significado y fuentes por segmento. Debe pasar revisión histórica y topológica propia.

Solo **O04** alcanza A para el primer producto. Ningún candidato alcanza A para el tercero. La mera extracción de colores o el uso de georreferenciación automática no cambia ese resultado.

## Selección con recorrido técnico concreto

### O01/O02 — Cruz Cano 1775: una obra, dos copias

- O01: [ficha CNIG T0001500](https://www.ign.es/web/catalogo-cartoteca/resources/html/001500.html), signatura S1-138-M-5. La ficha identifica una primera edición con línea hispanoportuguesa que se alteró en otros estados. Verificar el ejemplar antes de extraer segmentos. El mapa antecede a la creación virreinal: no titularlo “Virreinato en 1775”.
- [Producto CAANT](https://centrodedescargas.cnig.es/CentroDescargas/busquedaIdProductor.do?Serie=CAANT&idProductor=T0001500): JPG, 69,90 MB; identificador de archivo `10900922`; sin georreferenciación. La [licencia enlazada](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) permite adaptación y redistribución con atribución y declaración de cambios. No extenderla a otro escaneo.
- O02: [copia BL en Commons](https://commons.wikimedia.org/wiki/File:MAPA_GEOGR%C3%81FICO_DE_AMERICA_MERIDIONAL_-_Juan_de_la_Cruz_Cano_y_Olmedilla,_1775_-_BL_Maps_K.Top.124.12.2_TAB_(BLL01018656441).jpg). `commons-4.json` conserva revisión, URL, tamaño y declaración PD de obra/reproducción. La vista adquirida **no es el original de 63,7 MB**.
- Defecto de metadatos comprobado: el recuadro de La Angostura trata de Guayana/Orinoco; la referencia estructurada a Villa La Angostura argentina no debe entrar en una cámara histórica.
- Uso recomendado: documento colonial comparable, y estudio de unas pocas líneas concretas; no reconstrucción nacional automática.

### O03 — Arrowsmith 1806, Boston

[Commons y referencia al ejemplar Digital Commonwealth](https://commons.wikimedia.org/wiki/File:1806_A_map_of_part_of_the_Viceroyalty_of_Buenos_Ayres,_by_Aaron_Arrowsmith,_from_the_Digital_Commonwealth_-_commonwealth_xg94j114p.jpg). Cartela, año y cobertura parcial visibles. `commons-6.json` conserva URL y declaración individual PD; se vio una derivada de 1920 px. La institución de origen respondió 403 en esta consulta: no se afirma haber verificado allí condiciones adicionales del archivo.

Sirve para una mirada al espacio rioplatense oriental previo a 1810, después de georreferenciarlo. No cubre todo el virreinato, no define todas las intendencias y no proporciona un corte de 1782.

### O04 — Colton 1855, el uso A acotado

[Archivo individual de Geographicus en Commons](https://commons.wikimedia.org/wiki/File:1855_Colton_Map_of_Argentina,_Chile,_Paraguay_and_Uruguay_-_Geographicus_-_ArgentinaChile-colton-1855.jpg): original `colton-1855-original.jpg`, 3.865.168 bytes. El SHA-1 coincide con `imageinfo`. La ficha justifica dominio público por autor fallecido en 1893 y publicación antigua; el escaneo procede de una colaboración identificada.

Es apto documentalmente para **solicitar revisión de un facsímil con explicación**, no para afirmar sus líneas como fronteras. Se ve Buenos Aires dentro de una misma representación argentina sin una distinción inequívoca de su separación institucional. No usar la lámina como prueba única del Estado de Buenos Aires. Si se pretende superponerla al mapa, su clasificación para ese uso pasa a B hasta medir ajuste y revisar contenido.

### O19 — Parish 1852, hallazgo regional todavía C

[Depósito IA, ejemplar Getty](https://archive.org/details/buenosayresprovi00pari_0). Se conserva el PDF completo de 528 páginas, de 46.626.247 bytes. Commons declara PD-US-expired; los metadatos identifican Parish y la edición londinense de J. Murray. No se atribuye CC0 a todo el libro por pertenecer a Getty.

La **página PDF 491** es un mapa plegado regional con recuadro del extremo sur, no el plano urbano de 1839. Su cartela indica que parte principalmente de un mapa de J. Arrowsmith, con datos de Parish. El escaneo muestra pliegues y deformación. Fecha de edición, fecha de grabado y fechas de las observaciones deben documentarse por separado. C: la declaración PD de la ficha está limitada a EE.UU. y no se cerró el alcance de la copia/lámina para el uso previsto. Es posible estudiar su ajuste en investigación; no publicar el derivado hasta resolverlo, ni tratarlo como cartografía de control de 1852.

### O08 — Aguadita: insumo para una capa original localizada

[Metadatos y archivo de Zenodo](https://zenodo.org/records/13285470). CC BY 4.0 explícita para el depósito; MD5 del PDF coincide. No hay fichero GIS adjunto. La construcción de una ubicación/área propia necesita extraer evidencia espacial y documentar incertidumbre; la extensión publicada no permite calcular un círculo equivalente. No incorporar el fondo Google Earth de la figura 2. El tratamiento por componentes se detalla en `presencia-indigena.md`.

## Obtener los recursos de manera reproducible

Estas instrucciones **descargan para investigar**, no aprueban publicación. Ejecutar desde la raíz del proyecto. Se utiliza una subcarpeta del paquete y no se escriben otras fases.

```sh
python3 -B research/ampliacion-concurso/6O-fuentes-alternativas/obtener-recursos.py O04
python3 -B research/ampliacion-concurso/6O-fuentes-alternativas/obtener-recursos.py O08
python3 -B research/ampliacion-concurso/6O-fuentes-alternativas/obtener-recursos.py O19
```

El script usa enlaces fijados en `descargas-reproducibles.json`, comprueba SHA-256 y no reemplaza una copia distinta. Los originales O04/O08/O19 ya están en `evidencias/`; volver a descargarlos es opcional. O02/O03 tienen URL original en sus capturas API: para trabajarlos, conservar original, URL final, fecha y hash; no confundir la vista local con el original. No se da por probada una descarga que aún no se hizo.

Para O01: abrir el enlace de producto, comprobar título/ID `T0001500` y `10900922`, descargar mediante el control normal, conservar nombre y hash, y cotejar cartela con ficha. Si aparece CAPTCHA debe resolverse en la interfaz; no hay URL directa confirmada que evite ese paso. Las condiciones y ficha ya están conservadas.

Para repetir la inspección de O19 con Poppler:

```sh
pdftoppm -f 491 -l 491 -singlefile -scale-to 2400 -png \
  research/ampliacion-concurso/6O-fuentes-alternativas/evidencias/parish1852.pdf \
  research/ampliacion-concurso/6O-fuentes-alternativas/adquiridos/parish1852-p491
```

Crear antes `adquiridos/` si no se ejecutó el script. El render es una vista de inspección; conservar el PDF maestro. SHA verifica identidad de archivo, no historia ni derechos.

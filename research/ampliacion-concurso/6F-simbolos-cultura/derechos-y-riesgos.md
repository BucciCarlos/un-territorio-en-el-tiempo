# Derechos, licencias y riesgos de reproducción

## Regla de inclusión

No se descargaron imágenes de bandera, escudo, himno ni documentos: en las fuentes consultadas no se encontró una declaración de licencia inequívoca para el archivo concreto y para el uso previsto. El enlace a una página gubernamental o museo no equivale a permiso. En consecuencia `recursos/` contiene solo trazabilidad e inventario, no reproducciones. No se generaron dibujos por IA ni reconstrucciones de variantes históricas.

## Derechos por tipo de recurso

| Recurso | Estado | Tratamiento recomendado |
|---|---|---|
| Decreto 10.302/44, leyes, decretos y texto de actas | Documento normativo oficial consultable en sitios estatales; el texto de la norma se usa como fuente factual | Enlazar y transcribir únicamente lo estrictamente necesario, con referencia. Una digitalización/fotografía, tipografía editorial o escaneo puede tener condiciones propias; comprobar el archivo concreto. |
| Carta de Belgrano y documentos de la Asamblea | Originales históricos con valor archivístico; el archivo digital puede ser foto/edición del custodio | Solicitar/consultar condiciones de reproducción del Archivo General de la Nación. Citar archivo, fondo, signatura y folio solo tras verificación del original/catálogo. No reconstruir el documento. |
| Banderas de Macha, bandera de Jujuy y objetos museísticos | Bienes culturales originales de instituciones; foto y objeto son derechos distintos | La imagen oficial en sitio institucional no habilita descarga. Solicitar al museo licencia/permiso y crédito; conservar restricciones de conservación, color y recorte. No llamar «la bandera de 1812» a un objeto atribuido sin matiz. |
| Escudo y representaciones normativas | El emblema oficial y el patrón legal existen; archivos SVG/PNG de terceros o páginas web tienen autoría/licencia independiente | Para una representación gráfica, usar solo un archivo institucional con permiso explícito o crear una interpretación esquemática moderna aprobada, señalada como tal (no en esta investigación). No apropiarse de un vector hallado online. |
| Himno y partituras | Texto original histórico y arreglo/edición musical no tienen necesariamente igual situación jurídica | No incluir audio, letra completa, facsímil ni partitura sin evaluación de la composición, arreglo de Esnaola, edición, grabación e intérpretes. Hechos y metadatos pueden citarse. |
| Fotografías de finales, copas y marcas FIFA | Derechos de fotógrafo, agencia, FIFA, estadio y marcas | No descargar ni reutilizar páginas FIFA, highlights, emblemas o fotos. El dato del partido puede narrarse sin imagen. |
| Mapas existentes / geometrías de fases previas | Regidos por licencias y gates de 5G/6B | No copiar ni reempaquetar. 6F no agrega geometría ni vínculo espacial; consultar manifiestos de esas fases. |

La Ley argentina 11.723 y la propiedad del objeto físico no resuelven por sí solas todos los derechos de reproducción, edición, fotografía, base de datos o condiciones de acceso. Este archivo es un registro de riesgo documental, no dictamen legal. El criterio de 5H se conserva: referencia factual no es autorización de reproducción o transformación.

## Registro visual rastreable

La trazabilidad detallada está en `recursos/README.md`. Cada recurso visual que se incorpore en una etapa posterior debe tener: identificador persistente; origen custodio; autor/fotógrafo/creador si consta; fecha del objeto y de la fotografía por separado; URL directa al archivo; SHA-256 local; licencia aplicable al archivo (URL y texto/fecha de consulta); atribución exigida; cambios hechos; clasificación **original histórico / reproducción fotográfica / facsímil / reconstrucción moderna**; aprobación humana y compatibilidad de uso. Un valor «desconocido» bloquea inclusión.

## Riesgos editoriales e iconográficos

1. **Anacronismo cromático o formal:** la carta de 1812 solo refiere blanco y celeste; colores actuales y configuración de 1944/2010 no prueban el aspecto de la pieza izada.
2. **Original vs. reconstrucción:** distinguir textil superviviente, reproducción facsimilar y representación digital. No aplicar filtros de envejecido que simulen antigüedad.
3. **Banderas de Macha:** atribución a campaña de Belgrano no fija confección, uso, lugar preciso de uso ni relación con el acto de Rosario.
4. **Escudo:** el sello de la Asamblea y el modelo normativo de 1944 son distintos niveles de evidencia; el grabador se atribuye, no se asegura.
5. **Himno:** la tradición sobre estreno en casa de Mariquita no tiene testimonio escrito de ella. Lugar de tertulia no es ubicación confirmada del primer canto.
6. **Mundial 1978:** trivializar o despolitizar la dictadura puede convertir el evento en propaganda. Contexto breve y obligatorio dentro de la propia tarjeta, no en una nota escondida.
7. **Provincialización:** sanción, promulgación, puesta en vigencia y formación de autoridades no son intercambiables. La ley de 1955 no se debe presentar como una transformación territorial consumada y lineal.
8. **Tierra del Fuego:** respetar observación parcial de 1990 y modificación de 2009; el tema Malvinas corresponde al otro trabajo y queda excluido aquí.

## Aprobaciones antes de publicar

Revisión histórica de especialista; revisión de derechos por archivo; permiso explícito para cada archivo visual; atribución visible; comprobación técnica de hash; decisión editorial sobre la tradición de Mariquita y la atribución de Macha; aprobación separada por evento. Mientras una condición esté pendiente, el evento sigue `publicable=false` y el recurso no se empaqueta.

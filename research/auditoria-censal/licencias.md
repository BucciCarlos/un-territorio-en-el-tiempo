# Fase 4B — Licencias y cadena de procedencia

## Resultado y alcance de la comprobación

Se confirma la **declaración CC BY 2.5 Argentina del dataset CONICET** y la pertenencia exacta de los diez archivos utilizados a ese depósito. No se encontró una licencia autónoma por SHP ni una genealogía de permisos de todos sus insumos. **No se declara acreditada la cadena completa de derechos por el solo hecho de que la ficha del paquete tenga CC BY.**

La [ficha oficial](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full), consultada por HTTP directo el 14/10/2026, declara versión **2026 v2**, título extendido a 2022 y `dc.rights.uri=https://creativecommons.org/licenses/by/2.5/ar/`. La cita y el resumen conservan referencias a 2010. El índice del buscador todavía devolvió una ficha 2022: se priorizó la respuesta HTTP actual, conservada en [evidencia](evidencia/conicet-ficha-actual.html), con [cabeceras y hash](evidencia/consultas-licencias.json).

El [texto legal CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/legalcode) permite adaptación y distribución con atribución. Ese permiso alcanza los derechos que el licenciante pueda otorgar; no prueba el consentimiento de cada titular previo. No se sustituye por CC BY 4.0, dominio público o una supuesta licencia IGN.

## 1. Archivos concretos de 3B

| Archivo original, extensión SHP y sus componentes | Salida 3B | Comprobación de procedencia/derechos |
|---|---|---|
| Departamentos_1869 | layers/1869.geojson | Hash original = ZIP; identificado en la serie censal del autor |
| Departamentos_1895 | layers/1895.geojson | Igual |
| Departamentos_1914 | layers/1914.geojson | Igual |
| Departamentos_1947_2026v2 | layers/1947.geojson | Igual; una geometría excluida, no otro insumo agregado |
| Departamentos_1960_2026v2 | layers/1960.geojson | Igual |
| Departamentos_1970 | layers/1970.geojson | Igual; **no** `_1970_IPUMS` |
| Departamentos_1980 | layers/1980.geojson | Igual; **no** `_1980_IPUMS` |
| Departamentos_1991 | layers/1991.geojson | Igual |
| Departamentos_2001 | layers/2001.geojson | Igual |
| Departamentos_2010 | layers/2010.geojson | Igual |

Cada base aporta SHP, SHX, DBF, PRJ, CPG y XML: **60 archivos**, más las dos notas DOCX, total **62**. Se comparó cada byte con su miembro del ZIP, con el manifiesto del productor y con el archivo físico. No hay archivos físicos inesperados en `data/original/conicet/`. [Ledger completo con hashes](evidencia/procedencia.json).

Las notas describen la reconstrucción de siete cortes antiguos y los tres posteriores, y explican por separado las geografías de muestras IPUMS y la incorporación INDEC 2022. Los XML de los diez archivos no aportan una concesión de licencia independiente que cierre la cadena; la [evidencia por componente](evidencia/licencias-por-componente.json) registra su inspección y las menciones de insumos en las notas. El fundamento disponible para usar la serie del autor es la declaración del depósito que la distribuye, junto con su identificación en las notas; no una licencia verificada individualmente en la cabecera de cada SHP.

## 2. Componentes que no ingresaron

| Componente del ZIP | Estado comprobado en 3B | Qué no se infiere |
|---|---|---|
| Departamentos_1970_IPUMS | No extraído ni usado como archivo de entrada | No se declara que sus derechos estén cubiertos por CC BY del paquete |
| Departamentos_1980_IPUMS | No extraído ni usado como archivo de entrada | Igual |
| Departamentos_2022_INDEC | No extraído ni procesado | La [ficha específica INDEC](https://geonode.indec.gob.ar/layers/geonode_data:geonode:departamentos) indica **Not Specified**; no se transfiere una licencia general del sitio |
| Departamentos_1960_secc CF_2026v2 | No extraído; alternativa presente en 2C | Exclusión por alcance/alternativa espacial; **no un bloqueo de licencia acreditado** |
| ANIDA, IGN actual, Cliopatria, Natural Earth | No son entradas de las diez capas 3B | Su mera mención en documentación o su presencia en research no implica incorporación geométrica |

El cotejo por atributos enlazó **todas las 4.770 salidas** a registros de esos diez SHP, sin features huérfanas o externas. No se halló un componente independiente IPUMS o INDEC 2022 en las entradas o salidas auditadas. El grupo `restringido/otro paquete` del manifiesto es una etiqueta operativa de exclusión: no constituye por sí misma un dictamen jurídico para todos esos archivos.

## 3. Cadena conocida e incertidumbre remanente

Cadena técnica acreditada:

`depósito CONICET 11336/149867 → ZIP v2026v2 fijado por SHA-256 → diez bases SHP/DBF/... idénticas → lectura UTF-8 → exclusión Montecarlo → mapshaper snap/Visvalingam → restauraciones/recortes → make_valid/redondeo/orientación → diez GeoJSON → copias frontend idénticas`.

La cadena anterior al depósito **no está cerrada**. Las notas nombran INDEC/IGN, cartografía IPUMS, mapas de repositorios diversos, Google Earth/World Street Map y fuentes documentales, sin aportar permisos o contribución por borde. Que 3B no abra un archivo `_IPUMS` no demuestra que el autor no haya utilizado insumos de esa procedencia al construir una capa principal. Tampoco se encontró evidencia que permita afirmar que usó los vectores ANIDA; su referencia al Atlas Histórico IGN no es una referencia equivalente a ANIDA.

No hay base independiente para calificar ese riesgo jurídico como «bajo», como hace una frase de 3B. Debe registrarse como **procedencia previa parcialmente documentada, derechos de insumos no auditados en su totalidad**, sin afirmar ni infracción ni saneamiento automático por la licencia de salida.

Si la política editorial admite apoyarse en el permiso publicado por el productor, deberá quedar documentada esa decisión y conservarse la reserva de procedencia. Si exige trazabilidad jurídica completa de todos los insumos, **ese requisito aún no se cumple**. Esta auditoría no obtiene ni presume autorizaciones adicionales.

## 4. Condiciones de publicación

1. Identificar autor, obra, versión 2026v2, publicación original 2022, [handle](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867) y [licencia CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/). Mantener título/cita completos al menos en la ficha de fuente; no sugerir aval del autor o CONICET.
2. Declarar **todas las transformaciones aplicables**: snap automático, simplificación, política de componentes, recortes, reparaciones, redondeo, orientación, IDs derivados y exclusión de Montecarlo. Acompañar descargas o exportaciones con esa información.
3. No rotular `license.status=verified` como prueba de toda la cadena de insumos ni como validación histórica. La declaración de licencia del productor y las incertidumbres previas deben ser estados distinguibles.
4. Publicar únicamente la allowlist revisada de capas/metadatos. No servir el ZIP mixto, los XML con rutas personales, las notas con contactos, dependencias o materiales candidatos como si compartieran autorización homogénea.
5. No incluir IPUMS, INDEC 2022 o derivados ANIDA en una ampliación sin sus verificaciones/autorizaciones específicas. No se solicitó ninguna en esta fase.
6. Conservar las advertencias de reconstrucción censal, aproximación, no oficialidad y ausencia de prueba de control efectivo. La licencia no acredita una frontera de época ni autoriza atribuirle un significado histórico no probado.

La revisión de licencias **no aprueba la revisión histórica humana** y no reemplaza los pendientes técnicos de [dictamen](dictamen.md).

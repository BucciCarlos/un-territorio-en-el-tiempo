# Licencias y procedencia — Fase 5B

Esta documentación describe el candidato **5B.1 de `data/`** y su expediente de origen. La aplicación conserva el procesamiento **3B**, identificado por hashes en [7P-E](../research/fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md): las transformaciones y métricas de 5B.1 no deben atribuirse al paquete servido. La distinción no cambia la licencia declarada ni resuelve las reservas de derechos de este documento.

## Alcance demostrado

La [ficha del depósito CONICET 11336/149867](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full) declara **CC BY 2.5 Argentina**, con [texto legal](https://creativecommons.org/licenses/by/2.5/ar/legalcode). La respuesta HTTP preservada por 4B identifica la versión **2026 v2**; el índice web todavía muestra metadatos anteriores. Se trabaja con el ZIP fijado por SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`, de 155.302.403 bytes, y sus **62 archivos seleccionados** (diez bases SHP/SHX/DBF/PRJ/CPG/XML y dos notas). Sus hashes están en `original/MANIFEST.json`; no se han modificado ni reextraído en 5B.

Los diez archivos utilizados son `Departamentos_1869`, `_1895`, `_1914`, `_1947_2026v2`, `_1960_2026v2`, `_1970`, `_1980`, `_1991`, `_2001` y `_2010`. La atribución identifica a **Gonzalo Martín Rodríguez, CEUR-CONICET**, con colaboración de **Pablo Ernesto De Grande**.

La cadena técnica comprobable es depósito → ZIP identificado → originales seleccionados → procesamiento documentado → diez capas derivadas. La licencia declarada por el productor **no acredita por sí sola los permisos de todos los insumos previos**. `license.status=verified` se refiere a esa declaración; no significa aprobación editorial, licencia autónoma por SHP, ni revisión histórica humana.

## Incertidumbre que permanece

La auditoría 4B no encontró concesiones autónomas de licencia en los XML de los diez SHP ni una genealogía jurídica completa por borde. Las notas del autor mencionan INDEC/IGN, cartografía IPUMS, mapas históricos, Google Earth y World Street Map, entre otros insumos, sin acreditar exhaustivamente sus condiciones ni contribución geométrica. No se califica el riesgo como «bajo» ni se declara infracción: la procedencia previa está **parcialmente documentada**.

No usar los archivos separados `_IPUMS` no prueba que la reconstrucción principal del autor carezca de antecedentes de esa procedencia. Tampoco la mención de un atlas IGN prueba uso de vectores ANIDA. 5B no incorpora geometrías ANIDA ni intenta obtener una licencia alternativa copiándolas.

**Decisión E20, 31/10/2026:** el Autor del atlas acepta apoyarse en el permiso CC BY 2.5 Argentina publicado por el productor para los datos identificados del Handle 11336/149867, conservando expresamente esta reserva. La identificación por rol y la fecha fueron confirmadas expresamente por el autor. No se afirma que todos los derechos de terceros estén verificados. Si se exige acreditar toda la cadena de derechos, ese requisito todavía no está cumplido. La corrección geométrica no sanea permisos. Esta decisión no autoriza a sustituir el procesamiento servido por el candidato 5B.1 ni constituye aprobación editorial de publicación.

Evidencia leída, sin modificar: `research/auditoria-censal/licencias.md`, `evidencia/procedencia.json`, `evidencia/licencias-por-componente.json` y la captura HTTP oficial allí archivada.

## Exclusiones de entrada y distribución

No se extraen, procesan ni distribuyen como entradas independientes:

- `Departamentos_1970_IPUMS` y `Departamentos_1980_IPUMS`: condiciones de redistribución no acreditadas.
- `Departamentos_2022_INDEC`: condiciones específicas no acreditadas; la auditoría encontró una ficha cartográfica con licencia sin especificar. No se traslada una licencia general del sitio.
- `Departamentos_1960_secc CF_2026v2`: alternativa auxiliar fuera del corte principal; su exclusión no equivale a una declaración de licencia restringida.
- Archivo anidado de 1947, índices auxiliares, otras fuentes candidatas y cualquier vector ANIDA.

No servir `original/`, el ZIP mixto, XML con rutas personales, notas, entornos, respaldos 3B o experimentos como si todo compartiera un permiso homogéneo. El frontend debe recibir únicamente la lista de archivos indicada en `FASE5B.md` y `integrity.json`, cuando corresponda integrarlos.

## Atribución y transformaciones

Texto preparado en los metadatos:

> Rodríguez, G. M. (2022; v. 2026v2). Base cartográfica de departamentos para los censos nacionales de la República Argentina. CEUR-CONICET. http://hdl.handle.net/11336/149867. CC BY 2.5 AR. Indicar los cambios realizados.

Mantener también el crédito completo de colaboración en la ficha de fuente. Indicar snap, generalización adaptativa, protección de componentes, exclusión nominal de Montecarlo, reparaciones, reagrupación, orientación, redondeo e identificadores derivados. Conservar fuente/enlace/licencia/versión y avisos en pantalla y exportaciones; no sugerir aval del autor o de CONICET.

El autor advierte que su cartografía no es oficial ni contemporánea y que las interpretaciones son responsabilidad de quien la utiliza. Mantener las advertencias de reconstrucción retrospectiva, división estadística y ausencia de prueba de control efectivo. Los derivados conservan la referencia a la licencia del productor; la decisión de publicación del proyecto y la licencia de los scripts/textos propios no se resuelven aquí.

**Publicación condicionada. Revisión histórica humana pendiente.** No se contactaron instituciones ni se obtuvieron autorizaciones adicionales.

# Fase 6L — Correcciones documentales y preparación editorial

**15 de octubre de 2026. Paquete de propuestas; cero aprobaciones. Todo `publicable=false`.**

## Resultado para el autor

| Grupo | Alcance del dictamen | Escenas |
|---|---|---:|
| A | Propuesta documental completa de una versión textual acotada, lista para revisión humana | **25** |
| B | Borrador neutral; requiere revisión histórica, de perspectiva o instrumental adicional | **4** |
| C | Excluida de cualquier propuesta pública mientras persista el bloqueo | **1** |
| D | Mejoras/capa opcional; no sumadas a las treinta escenas | — |

**B:** s01 (perspectivas indígenas), s05 (instrumentos virreinales y secuencia de aplicación), s15 (tratado y demarcación), s18 (Lexington y sus consecuencias). **C:** s13. La capa de 1884 y el desarrollo causal del chip p1983 también quedan fuera de la propuesta pública.

«Completa» significa que se ofrece título, fecha, lead, ampliación, explicación, precisión, texto anterior, fuentes y reservas para **ese alcance reducido**. No significa que se hayan aprobado todas las afirmaciones originales, chips asociados, lecturas, símbolos o materiales. Las cuatro escenas B tienen alternativas textuales para discutir, pero no cuentan entre las 25 completas. Para s13 no se redactó una sustitución que permita sortear sus revisiones.

## Qué cambió respecto de 6K

Las once escenas con núcleo preparado y las trece con correcciones suman 24 propuestas. Una de las cinco pendientes, **malvinas-05**, incorpora una lectura nueva de la transcripción íntegra de la Resolución 3160: pasa a disponer de una propuesta documental acotada. Quedan cuatro pendientes y s13 excluida. Esta reclasificación del trabajo documental **no cambia ningún estado de aprobación**.

Se cotejaron las treinta escenas efectivas de `frontend/public/data/narrative/story.json`: sus campos **title, date, lead y expand coinciden con 6G**. Los problemas de 6K siguen en esos textos y en algunos detalles. La corrección de encuadre de malvinas-10 declarada por 6J pertenece a la presentación geográfica; no resuelve fechas, fuentes ni derechos. No se ejecutó la aplicación ni se certificó su comportamiento en navegador: se inspeccionaron datos y consumidores de solo lectura.

## Correcciones accionables

- **Sancti Spíritu:** el chip visible conserva «9 de mayo». Se propone **1527**, con la conmemoración provincial del 9 de junio atribuida en la ampliación. La nota oficial es una conmemoración, no un acta de 1527; no se copian sus juicios sobre convivencia colonial.
- **Intervalos:** s04 → 1561–1593; s09 → 1816–2010 para conservar el desarrollo normativo ya presente; s10 conserva 1820–1825 con antecedente de 1815; s17 explicita antecedente de 1955; s20 llega al epílogo fechado de 2026; malvinas-01 se presenta como panorama y referencia normativa de 2009.
- **Fundaciones y traslados:** Santa Fe la Vieja como sitio patrimonial y traslado gradual; Ibatín separado de la ciudad actual; El Barco sin punto exacto; acto y traza de Córdoba separados. No se agregaron coordenadas.
- **Normas:** Ley 1532, sanción 1-X y promulgación 16-X-1884; Ley 14408, conservar discrepancia 15/16-VI-1955 y proponer año; DL 2191, distinguir dictado 28-II, vigencia 1-III y publicación 19-III-1957. Ley 23775: promulgación parcial y veto; Ley 26552: enumeración interna posterior. No se completan fechas de vigencia ausentes por inferencia.
- **1833:** roles de Pinedo, Onslow y Vernet diferenciados; lista del 16 de enero sin convertirla en censo ni fecha de salida de todos los civiles.
- **Guerra y diplomacia:** corregir la redundancia de malvinas-06 y el lead de s20; ataque al Sheffield separado de hundimiento; Belgrano sin supuesto pecio; identificaciones del CICR como etapa, no total actual; acuerdos anunciados sin presumir ejecución.
- **Bibliografía:** las diez reconstrucciones de 6K se contrastan de nuevo con los campos originales y sus enlaces se controlan por separado. Se conservan 22 fichas, todos los nombres y las lecturas declaradas. La propuesta no inventa autores, licencias o consultas.

[correcciones-propuestas.csv](correcciones-propuestas.csv): **56 filas** = 30 escenas + 16 intervenciones de chips + 10 reconstrucciones bibliográficas. [textos-corregidos.json](textos-corregidos.json) conserva el antes y el después, con evidencia por escena. No es un parche aplicado al frontend.

## Fuentes nuevas y límites

[fuentes-cotejadas.json](fuentes-cotejadas.json) distingue lectura nueva, extracto indexado y acceso fallido. La [Resolución 3160 en Refworld](https://www.refworld.org/legal/resolution/unga/1973/9875), preámbulo y párrafos 1–4, permite preparar la paráfrasis sobre acelerar negociaciones. Los accesos a la biblioteca digital y al facsímil de Naciones Unidas devolvieron 403; no se anuncia cotejo de ese soporte. No adjudica soberanía.

Para Lexington se encontró un [extracto de la síntesis oficial naval estadounidense](https://www.history.navy.mil/research/histories/ship-histories/danfs/d/duncan-i.html), cuya apertura completa falló con 502. Es una síntesis retrospectiva, no un informe de Duncan leído; no cierra daños específicos, fecha diaria ni consecuencias jurídicas. s18 y el chip continúan en B. El desarrollo p1983, agregado por fecha, queda en C por la interpretación causal condicionada y su bibliografía política insuficiente; no se cuestiona por ello el hecho de la recuperación democrática en 1983.

## Acontecimientos realmente integrados

El paquete tiene **106 registros principales**, no 106 más sus hijos dentro de ese mismo conteo. Se inventariaron todos y se revisó por riesgo una **muestra dirigida de 62**, con estados, metadatos, textos y reservas; no se leyeron íntegramente 62 conjuntos de fuentes primarias. Se prepararon intervenciones explícitas para 16. Los 44 restantes reciben inventario, no certificación histórica. Véase [auditoria-chips.md](auditoria-chips.md).

Fuera de los 106 existen **7 episodios hijos, 26 párrafos en 12 lecturas, 3 símbolos y 3 hitos culturales**. También requieren selección individual. Hay diez Malvinas agregados por fecha, incluido p1983, que no estaba en la selección directa auditada por 6K. La regla por fecha solo organiza la revisión; no demuestra adecuación editorial.

## Planilla y orden de decisiones

[planilla-aprobacion-humana.csv](planilla-aprobacion-humana.csv) contiene **189 unidades de revisión**: 30 escenas, 106 chips, 7 hijos, 26 párrafos, 3 símbolos, 3 culturales, 10 fichas bibliográficas y 4 componentes de cartografía/derechos. Las unidades no equivalen a hechos distintos ni a 189 aprobaciones necesarias de idéntica naturaleza. Los campos de decisión, responsable, fecha y versión aprobada quedan vacíos.

1. Mantener fuera s13, su desarrollo de campañas, p1983 y 1884; no promover retenidos.
2. Revisar las 25 versiones A y las 13 escenas corregidas, con sus fichas y alcance exacto.
3. Decidir qué **chips, párrafos y símbolos** entran; no incluirlos automáticamente al aprobar una escena.
4. Resolver o diferir las cuatro B, las fuentes ausentes y los componentes jurídicos/cartográficos.
5. Registrar derechos, versión, revisores y autorización expresa del autor para una selección concreta.

[seleccion-publica.propuesta.json](seleccion-publica.propuesta.json) comienza **vacía**. [contrato-seleccion-publica.md](contrato-seleccion-publica.md) describe el filtro que una fase posterior deberá implementar. Esta tarea no lo instala en 6J. La publicación no puede basarse en que una etiqueta diga «en revisión» mientras el contenido completo continúa disponible.

## Cartografía, cesión y verificaciones

6J usa líneas derivadas de la base censal 2010, recortadas al contorno derivado de 1869; **no usa la geometría Georef**. Coinciden ambas huellas declaradas. Son 23 líneas, 24 rótulos y 3440 vértices; la derivación no las convierte en límites oficiales actuales ni históricos. [derechos-y-cartografia.md](derechos-y-cartografia.md) distingue procedencia, atribuciones y cesión por componente, incluida la tipografía OFL. No se emite certificado jurídico ni se reabre la capa de 1884.

Los validadores de 6L comprueban integridad, cobertura, reconstrucción, precisión conservada y denegación por defecto. No prueban verdad histórica ni compatibilidad jurídica. Comandos en [validaciones.md](validaciones.md). No se ejecutaron builds ni tests del frontend, no se tocaron investigaciones anteriores, no hubo commits, push, despliegues ni contactos con titulares o revisores. Solo consultas públicas de lectura focalizada.

### Hallazgo bibliográfico adicional al control de delimitación

El control de los seis enlaces externos y cuatro referencias internas está en [control-bibliografico.json](control-bibliografico.json). **S04 abre el Manual de Historia Argentina Colonial de Maeder (2018), no la obra titulada en la ficha.** No debe repararse silenciosamente sustituyendo el nombre: se requiere resolver qué obra y qué pasajes fueron efectivamente usados. La fila bibliográfica S04 queda en B, aunque la unión de sus campos sea reconstruible. Esto no se cuenta como una escena adicional.

S11 abre el catálogo de fondos coloniales del AGN de 2011; se propone normalizar su identidad conservando el título anterior como antecedente. S10 permite verificar autora, título ampliado y aviso CC BY-NC-ND 4.0. S06 no pudo abrirse en esta consulta. Las cuatro referencias a fases internas se resolvieron desde la raíz del repositorio, sin fabricarles URLs públicas. El CSV reconstruido conserva literalmente los datos anteriores; los metadatos nuevos aparecen separados en las planillas y no promueven lecturas ni permisos.

La relectura final detectó además que la explicación de malvinas-01 llama «norma provincial» a la Ley 26552: se propone **ley nacional sobre composición provincial**, distinguiendo nivel normativo y objeto. Se retiran también las referencias a códigos internos de fases de la explicación propuesta de s14. Las fichas S04 que viajan como antecedentes conservan una advertencia expresa de identidad pendiente; no se eliminan para aparentar una cadena de evidencia cerrada.

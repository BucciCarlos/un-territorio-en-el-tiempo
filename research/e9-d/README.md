# R2-C / E9-D — Cierre documental y preparación de decisiones

26 de octubre de 2026. Rama `integracion-7-i2`, base `a3c365d2b5acec669e5a1c85d4acd335106f1603`. Trabajo exclusivo en el clon `un-territorio-en-el-tiempo-migracion-04`, con E8-I en paralelo.

**Resultado:** se redujeron de **33 a 14** las unidades originales con problemas automáticos y se comprobó que el ZIP censal actualmente publicado es exactamente el usado por el atlas. **La publicación continúa bloqueada; cero aprobaciones y seis exclusiones vigentes.** La meta conserva 54 escenas, acontecimientos, diez censos, evolución territorial, símbolos y epílogo. No se preparó un candidato público recortado.

Antecedentes recuperados: `frontend/PUBLICACION-IMPEDIMENTOS.md`, informes E7-P1/P2/P2B y las 25 fichas D01–D25 del respaldo restaurado en `privado-20261026/informes/codex/r2c-e7-p2b/`, además de las matrices de 4B, 7P-D/E/F y los paquetes 6I/6L existentes. Se continuó ese expediente; no se sustituyó por una auditoría general ni por la selección reducida propuesta antiguamente en 6L.

## A. Correcciones efectivas

- Cuatro fichas públicas 6C reparadas y cotejadas: S04, S06, S10, S14. S04 ahora identifica correctamente el manual de Maeder, conserva su restricción de reproducción y señala los conflictos de fechas; no se acredita todo su uso histórico.
- Ficha institucional de Morales recuperada: se resuelve la ausencia de referencia en tres párrafos sin cambiar su texto.
- Referencia pública de Natural Earth en lugar de una ruta interna en la nota de procedencia de la base física; misma licencia y todas las geometrías intactas.
- Desaparecen avisos automáticos en **15 acontecimientos, tres párrafos y un componente**. Quedan seis acontecimientos con fuentes incompletas, cuatro lugares con problemas documentales y cuatro componentes con campos pendientes.
- Pruebas focales nuevas y actualización de expectativas bibliográficas anteriores, manteniendo negativos explícitos ante fuentes ausentes/desalineadas. Ningún cambio de validadores o compuerta.

Archivos de producto/fuentes modificados por E9-D:

1. `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`
2. `research/ampliacion-concurso/6D-conflictos-territorio/fuentes.csv`
3. `frontend/public/data/narrative/eventos.json` — salida del generador existente.
4. `frontend/content/base-geografica.fuentes.json` — solo referencia explicativa.
5. `frontend/public/data/geo/base/base-fisica-sudamerica.json` — misma nota, sin regenerar geometrías.
6. `frontend/tests/fuentes-e9d.test.ts` — nueva.
7. `frontend/tests/fase7fb.test.tsx` — expectativas y negativos en memoria.

La documentación y planillas de esta carpeta completan la entrega. [Correcciones y fuentes](04-correcciones-y-pendientes.md), [seguimiento de los 21 acontecimientos](acontecimientos-21-seguimiento.csv), [19 hashes afectados](hashes-afectados-19.csv) y [prueba de preservación](evidencia/preservacion.json).

## B. Bloqueos restantes

La [investigación cartográfica](01-cartografia-y-derechos.md) confirma licencia **CC BY 2.5 Argentina en el ítem específico**, versión **2026 v2** y coincidencia SHA-256 de la descarga actual con el ZIP original: `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`. También coinciden los 62 miembros seleccionados. Ya no queda pendiente la identidad del archivo remoto. No se acreditó una cadena completa por borde ni un permiso adicional de terceros; el permiso publicado y su alcance deben tratarse como lo que son, sin inventar infracciones o derechos.

Para conservar públicamente la cartografía se recomienda fundar la decisión del autor en esa licencia específica, cumplir sus condiciones y mantener las reservas de representación. Si exige confirmación adicional de insumos previos, está preparada una consulta precisa, **no enviada**. Los estados pendientes de los derivados no fueron cambiados por el agente. D.E.21 y Martín García requieren la revisión de idoneidad ya indicada en D23; una licencia no subsana una deformación.

Los **22 avisos y 31 campos censales pendientes** siguen intactos: veinte derechos de textos propios y once revisiones humanas. Los seis retenidos necesitan cierre individual. Siguen incompletas las referencias públicas detrás de S19–S22, S47 y cuatro lugares del ciclo de El Barco/Santiago. Algunas pueden conservar incertidumbre documentada; ninguna puede recibir por decisión del autor derechos de terceros que este no tiene.

El registro de aprobaciones y la declaración pública permanecen vacíos. El [detalle automático actual](evidencia/problemas-restantes.json) es un snapshot; el informe `frontend/PUBLICACION-IMPEDIMENTOS.md` no se sobrescribió mientras Claude trabaja en la superficie de publicación.

## C. Decisiones del autor

- [Procedimiento y textos propuestos](03-decisiones-del-autor.md), con prioridades y alternativas sin seleccionar.
- [20 aportes propios](derechos-propios-20.csv) y [11 revisiones censales](revisiones-censales-11.csv), todos sin decisión, firma o fecha humana.
- [Seis fichas de conservación](02-seis-exclusiones.md): s13, h32-conquista, p1983 y leyes 947, 14.037 y 23.775. Incluyen motivo de retención, pérdida de contenido, riesgos, nueva evidencia, corrección propuesta y decisión necesaria. No se recomienda su supresión como salida inicial.
- [303 unidades observadas para revisión](unidades-para-revision.csv): las 298 anteriores más epílogo y cuatro fichas visuales presentes en E8-I durante esta revisión. Son hashes de snapshot, **no definitivos ni aprobados**. No constituyen aceptación de la entrega final de Claude.

La agrupación organiza la lectura; la autorización final sigue siendo individual por unidad/hash/alcances/reconocimientos y con las dependencias satisfechas. D24 y D25 de E7-P2B se conservan como revisión de fuentes auxiliares y cierre formal posterior.

## D. Preparación del despliegue

La estructura de revisión conserva 54 escenas, 144 acontecimientos, siete hijos y diez cortes censales. Los catálogos de evolución territorial permanecen presentes. E8-S aporta ocho referencias documentales y cuatro imágenes; E8-I incorpora epílogo y fichas visuales, todavía sujetos al cierre de su responsable y a revisión humana.

No se certifica listo el paquete público completo. Primero deben cerrarse las fuentes pendientes, decisiones de derechos, revisiones y seis retenciones; finalizar E8-I; regenerar los artefactos; revisar advertencias por caso; recalcular hashes; registrar decisiones reales del autor y comprobar **cobertura completa** además del resultado de la compuerta. La herramienta permite selecciones parciales; que una de ellas pasara no cumpliría este objetivo.

Validación: **85 pruebas correctas** en los cuatro archivos focales tras actualizar expectativas obsoletas; typecheck y controles de eventos/base física/sincronización 3B correctos. `publish:check` devuelve código 1 por los bloqueos esperados. [Resultados y límites](05-validacion.md).

No hubo cambios de Story, StoryMap, Rail, CSS, epílogo, símbolos, motor territorial, censos, relatos o aprobaciones. Se preservó el trabajo concurrente. No se modificaron los tres repositorios antiguos. No hubo commit, push, despliegue, comunicaciones a terceros ni intervención del servidor 5199.

**E9-D entregado para revisión. La publicación del atlas completo sigue pendiente del cierre documental y las decisiones humanas indicadas.**

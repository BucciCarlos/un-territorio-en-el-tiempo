# E19-I — Informe final de implementación recuperada

**Estado: funcionalidad y optimizaciones focalizadas validadas. Lista para revisión del autor; consolidación estable condicionada a la reserva de memoria y al límite de comparabilidad con E18. No se declara E19 estable ni cumplido integralmente el presupuesto del 10 %.**

## Trabajo recuperado y completado

Opus dejó en disco el contrato temporal común F0, las adaptaciones principales F1, resolución administrativa parcial F2, propuestas e integración histórica por tramos H1–H6 de F3, persistencia urbana/traslados/sedes y buena parte de F4, además del componente territorial público y sus filtros F5. La interrupción dejó F6 sin certificar y discrepancias entre informes y archivos. E19-S preservó ese árbol en el checkpoint `40a2915` y respaldo externo; no se ha reimplementado desde cero.

Codex F6A reprodujo y corrigió los inicios de sedes, la falsa precisión de 1960 y la consulta anual 1982. Reparó el ensayo de navegación para comparar el plan semántico, no nodos visibles bajo cámaras diferentes: 65 entradas. Ejecutó 511 consultas anuales, checks/sync/typecheck y 2011 pruebas aprobadas/15 omitidas/0 fallos.

F6B completó la consulta temporal indígena, la infraestructura pública visual/expediciones filtrada, clasificación IN/AC/BT y veto de expediciones futuras; corrigió solapamientos y legibilidad demostrados. Ejecutó visual real, sintético público y rendimiento comparable, conservando toda restricción. El detalle reproducible y hashes está en [AGENTE-F6B.md](AGENTE-F6B.md).

F6B también reprodujo y corrigió la pérdida de fecha por la combinación real de `popstate` y `hashchange`, que jsdom no detectaba con un solo evento. Se verificaron después los 511 estados en navegador. Las líneas decorativas de los pasos de Malvinas y el botón de créditos interceptaban controles: sus correcciones se probaron por clic real, sin retirar representaciones.

## Arquitectura final y semántica

Una ConsultaTemporal por pantalla separa fecha de estado, rango narrativo y énfasis. Ciudades y organizaciones resuelven vigencia/fases/extremos tipados; desconocido no significa «hasta 2026». Sedes y ubicaciones tienen cobertura propia; la organización no les inventa duración. La capa administrativa usa parcial-v1, un portador compatible y aplicabilidad por grupo; no compone mosaicos incompatibles ni convierte atribución censal en frontera histórica.

La evidencia indígena resuelve CE verificadas con la misma consulta, sin convertir BP ni períodos documentales en duración de pueblos. Las fichas sin extremos estructurados son contexto y la protección patrimonial puede impedir punto. Relación institucional no es ruta; traslado esquemático no acredita camino. Una expedición sin itinerario se presenta en recuadro no geográfico. Referencia argentina actual permanece RF, distinta de CI/EF/PA/SE/AT/AC/BT/IN. El render reduce rótulos por densidad sin reducir el plan.

Los datos históricos conservan sus fechas, fuentes y precisión. Las atribuciones retrospectivas son reconstrucciones censales con aplicabilidad limitada; no fronteras políticas exactas. Las referencias urbanas actuales y conexiones/esquemas son ayudas de orientación explícitas, no sitios o trayectorias inventados. Los vacíos documentales siguen siendo vacíos explicados.

## Cobertura editorial e histórica

[303 filas completas](evidencia/f6b/cobertura-303.md), JSON y script de reconstrucción conservados:

| Clasificación de E19-VR | Unidades |
|---|---:|
|implementada|175|
|implementada_parcialmente|7|
|no_necesaria_como_objeto_espacial|100|
|restringida_editorialmente|10|
|pendiente_por_metadatos|10|
|pendiente_por_evidencia_historica_o_espacial|1|


No se requieren 303 geometrías. Las siete parciales y los once faltantes de metadatos/evidencia se explican individualmente; diagramas opcionales no reemplazan las SE/VI/fichas existentes. Las diez filas restringidas no se confunden con las seis retenciones. No se afirma reconstrucción completa de fronteras coloniales, autonomías o etapas posteriores a 1994.

511/511 consultas anuales reproducibles. Cobertura actual:132 años con atribución, 378 fuera del catálogo administrativo, 1982 suprimido, 90 años con transiciones, 480 con ciudades, 31 sin ciudad/sede/atribución y motivos explícitos. Los esquemas narrativos no cuentan en ese último indicador. Transiciones urbanas/administrativas conocidas se prueban en los ensayos por tramo; F6B añade cobertura indígena de los 511 años.

## Cobertura visual inspeccionada

Chrome real, 1366×850,360×640,390×844. 43 controles ×3 en primera pasada y 43×3 con consultas anuales explícitas, más regresiones de los ajustes y navegación directa/avance/retroceso, evento, censo, límites actuales y público sintético. Se revisó la composición mediante hojas de contacto y ampliaciones representativas; no se afirman 511 inspecciones visuales ni 303 revisiones individuales.

Solís utiliza FC sin ruta; Sancti Spíritu deja de ser ciudad activa tras su cobertura; Barco/Santiago conservan sus reservas de identidad; Santa Fe e Ibatín usan ubicaciones por fase; batalla de Tucumán mantiene ciudad; sedes son pequeñas; divisiones son parciales/retrospectivas con motivos de ausencia; 1982 conserva controles fechados y supresión; después de 1994 no se inventa mapa administrativo. La cámara puede conservar encuadre al navegar y limitar marcas visibles, sin pérdida del plan semántico.

Los ajustes finales móviles y advertencias del instrumento están documentados en AGENTE-F6B; no se esconden flags iniciales ni se confunden con defectos históricos.

## Preparación pública y restricciones

Infraestructura preparada para todos los campos territoriales actuales, incluidos 21 visuales y 5 expediciones. Dependencias por ID/hash y proyección íntegra, sin extraer fragmentos elegibles de un registro incompleto.55 exclusiones heredadas verificadas frente a49 del informe anterior; 81 al individualizar los nuevos campos. Motivos y derechos individuales en [inventario público](evidencia/f6b/publicacion-inventario.md).

303 IDs originales y hashes editoriales intactos en F6B; unidad territorial nueva conservada y su hash actualizado por la proyección. Seis retenciones intactas, cero aprobaciones inventadas. Build/scanLeaks/inspector y navegador sintéticos correctos. La publicación real continúa bloqueada legítimamente; el ensayo utiliza autorizaciones exclusivamente en copias de prueba.

## Validación y rendimiento

Suite completa: **2041 aprobadas, 11 omitidas justificadas, 0 fallos; 2052 casos, 83 archivos**. Cuatro omisiones obsoletas resueltas; once restantes clasificadas una a una (9 históricas, 2 editoriales), sin it.fails. Typecheck, checks/sync y compilación ordinaria correctos. Suite completa y regresiones finales de interfaz se distinguen en el registro; build final conserva dist previo mediante salida temporal.

| Escenario | p95 asentamiento DOM E18 / E19 (ms) | Diferencia | p95 memoria E18 / E19 (MiB) | Diferencia | Objetivo 10 % |
|---|---:|---:|---:|---:|---|
| ciudades | 26.80 / 26.10 | -2.6% | 13.16 / 13.65 | +3.7% | Sí |
| atribucion | 26.90 / 34.70 | +29.0% | 13.37 / 14.87 | +11.2% | No |
| censo | 190.60 / 190.50 | -0.1% | 23.82 / 24.48 | +2.8% | Sí |
| traslados | 22.90 / 25.80 | +12.7% | 13.20 / 13.74 | +4.1% | No |


10 repeticiones por escenario y versión, 12 cambios cada una, mismo Chrome/máquina/resolución, caché controlada, orden alternado. Memoria es heap JS tras GC; render es último cambio DOM antes de quietud, no GPU aislada. Datos geométricos idénticos por bytes; metadatos de cada versión conservados. Diagnóstico adicional de 511 estados E19 sin comparación anual ficticia con E18. Resultados crudos, resumen y análisis en evidencia/f6b.

En atribución no hay igual trabajo espacial: E18 dejaba el caso s14 vacío y E19 mantiene contexto parcial. Traslados varió entre +2,2 % temporal en la primera ronda y +12,7 % en la entrega final; no se descarta ninguna. No se detectó duplicación de geometrías ni una fuga demostrada. El [análisis focal](evidencia/f6b/rendimiento-analisis.md) conserva datos, límites y propuesta: aceptar explícitamente el costo funcional medido o realizar un perfil CPU/heap limitado a estos dos casos. No se declara cumplido el presupuesto del 10 %.

### Cierre focalizado F6C (31-X-2026)

F6C preservó F6A/F6B mediante respaldo externo verificado `/home/bucci/respaldos/E19-F6C-preopt-20261030-231704` y checkpoint local autorizado `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`. El cambio de aplicación se limita a estabilizar el conjunto dibujable en Story y memoizar Rail. Se reproducían trazados y 65 glifos innecesarios aun con iguales entradas. No se reimplementó el atlas.

Comparación definitiva en escritorio, diez contextos por escenario/versión y doce cambios por contexto:

| Escenario | p95 DOM E18 / F6B / optimizado (ms) | Δ optimizado/E18 | p95 heap E18 / F6B / optimizado (MiB) | Δ optimizado/E18 |
|---|---:|---:|---:|---:|
| Ciudades |24,7 /24,0 /19,9|−19,4 %|13,17 /13,64 /13,61|+3,3 %|
| Atribuciones |23,2 /29,4 /25,0|+7,8 %|13,36 /14,86 /14,92|+11,6 %|
| Censo |168,6 /175,9 /150,8|−10,6 %|23,81 /24,48 /24,45|+2,7 %|
| Traslados |21,1 /22,3 /19,3|−8,5 %|13,20 /13,74 /13,69|+3,8 %|

Móvil 360×640, seis contextos por caso/versión: atribuciones 33,2/38,7/31,2 ms; traslados 19,1/20,6/16,8. Móvil 390×844: 35,5/39,0/33,3 y 17,1/20,0/17,7. Son 192 contextos y 2304 transiciones definitivas; rondas anteriores conservadas por separado. En atribuciones, JavaScript medio baja 15,54→12,17 ms frente a F6B (−21,7 %).

**Reservas:** memoria de atribuciones +11,6 % en escritorio y +10,4 % en 390×844. Un control de carga del censo reduce la brecha mediana de ≈1,47 a ≈0,55 MiB. Snapshots identifican un único documento de atribución activo en E19, ausente en E18 para s14, y ≈0,74 MiB de subgrafos propios de geometrías/arcos, además del catálogo ampliado. No se detectó duplicación nueva de ese documento ni crecimiento de nodos/listeners. Tampoco se obtuvo una meseta total de heap: existe crecimiento residual compartido con E18.

El control de encuadre mantiene 18 observaciones idénticas F6B/optimizado en consulta, cámara, márgenes, grupos, ciudades y vínculos. **E18 tiene otros márgenes por cambios funcionales y correcciones de interfaz de F6B**: los cocientes frente a E18 son de versiones completas y no aíslan igual trabajo cartográfico/encuadre. El p95 temporal observado cumple; su intervalo bootstrap de atribuciones de escritorio llega aproximadamente a +11,6 %, por lo que no garantiza un techo estadístico estricto del 10 %. No se modificaron los escenarios para favorecer resultados.

Validación definitiva: **2043 pruebas aprobadas, 11 omitidas, 0 fallos en 84 archivos**, cero it.fails; typecheck/checks/sync/build ordinario correctos; publicación sintética con scanLeaks=[] y publicación real bloqueada legítimamente. Matriz programática de 511 años correcta y 511 estados verificados en navegador; 64 transiciones secuenciales por versión y cuatro ráfagas sin pérdidas de estado. Dos series de 30 capturas afectadas y navegación real en tres resoluciones. Las 303 identidades originales, componente territorial, seis retenciones, cero aprobaciones y hashes editoriales permanecen intactos.

Recomiendo conservar ambas optimizaciones y revisar la excepción cuantificada de memoria con el autor. Si el 10 % es obligatorio sin excepción, continúa pendiente un perfil limitado de asignaciones/dominadores JSON/SVG, con controles de carga y encuadre equivalentes. No hace falta reimplementar E19. Detalle, comandos, limitaciones y hashes: [AGENTE-F6C.md](AGENTE-F6C.md) y [evidencias F6C](evidencia/f6c/README.md).

## Pendientes y criterio de estabilidad

Funcionalidad y dos optimizaciones focalizadas validadas: GO para revisión del autor; consolidación estable condicionada. No se declara E19 estable ni cumplido integralmente el presupuesto del 10 %.

Faltantes históricos legítimos, límites de cobertura y recursos editoriales no autorizados no se presentan como fallos técnicos ni como implementaciones terminadas. Para estabilidad definitiva falta revisión del autor y resolver o aceptar explícitamente las reservas de memoria/comparabilidad de F6C. Para publicar faltan derechos, procedencias y aprobaciones reales; eso es independiente del motor temporal. E20 editorial queda identificado, no iniciado.

E19-P/E19-VR, narrativa, epílogo, datos históricos y las 170 capturas originales siguen intactos. E18, el checkpoint recuperado y el checkpoint previo a optimizar permanecen recuperables. Las optimizaciones e informes nuevos quedan sin commit; solo se creó el checkpoint previo autorizado. Sin push, merge, tag estable o despliegue. El árbol conserva cambios y archivos nuevos, incluidas capturas excluidas deliberadamente. Los manifiestos F6B conservan sus evidencias históricas; los de F6C identifican los bytes nuevos.

# F6B: análisis focal del exceso de rendimiento en atribución

Inspección READ-ONLY de mediciones existentes, fuentes y datos E18/E19. Sin navegador, perfiles nuevos, pruebas intensivas ni cambios de código. La matriz anual del instrumento no está completada en este JSON y no se usa para declarar rendimiento anual.

Fuente: `research/e19/evidencia/f6b/perf-e18-e19.json`, SHA256 `feb50680ffc6c4c5cce703e9e9bf4abdabc2fa7431ead782b91219ab0677af14`. Navegador `Chrome/156.0.8078.79`, resolución `1366x850`, 10 repeticiones, cuatro escenarios, doce transiciones por repetición/versión:80 filas principales y960 transiciones. Orden E18/E19 alternado. Caché HTTP desactivada, contexto nuevo por escenario, heap medido después de dos collectGarbage. Estos controles son iguales en ambas versiones.

## Resultado verificable

|Escenario|p95 render quiet E18→E19 (ms)|Variación|p95 heap final E18→E19 (bytes)|Variación|
|---|---:|---:|---:|---:|
|ciudades|24.20→23.70|-2.07%|13806868→14309544|+3.64%|
|atribucion|25.40→32.30|+27.17%|14011552→15599824|+11.34%|
|censo|177.40→180.60|+1.80%|24962492→25665036|+2.81%|
|traslados|22.50→23.00|+2.22%|13839020→14409800|+4.12%|

Atribución supera el objetivo inicial del10% en ambos indicadores, pero NO compara el mismo trabajo espacial: E18rechaza el marco en s14/s15 y E19resuelve/dibuja representaciones parciales. La tabla de comparación no debe presentarse como prueba de coste para un producto espacial idéntico. La identificación de selección tId también aumenta25.4→29.5ms (+16.14%). No debe presentarse como objetivo cumplido. El nivel absoluto deE19 es32.30ms dep95render y14.88MiB dep95heap. En tiempo absoluto, el p95 de estabilización aumenta6.9ms; el heap p95 aumenta1,588,272bytes.

## Qué cambió de verdad

El escenario compara `#h=s14` y `#h=s15` en ambos builds. Eso iguala navegación, máquina, navegador y resolución, pero el trabajo visual resultante aumentó con F2/F4. E18 rechazaba el marco completo de estas escenas: `research/e19/evidencia/capturas-tanda1/e18-informe.json` conserva `#h=s14`, atribucion:null, diez ciudades y cero sedes. E19 permite atribución parcial y mantiene sedes/ciudades por entidad; `research/e19/evidencia/capturas-tanda2/e19-informe.json` para `#h=s14` conserva portador1869/tres grupos y18ciudades con sedes pendientes de sustitución. Son evidencias históricas de implementación, no nuevas capturas finales, y concuerdan con consumidores actuales.

|Métrica de atribución|E18 media|E19 media|Interpretación|
|---|---:|---:|---|
|CPU de script por12cambios(ms)|138.35|190.52|+37.71%|
|CPU total por12cambios(ms)|279.88|347.60|+24.20%|
|Layout por12cambios(ms)|52.43|56.28|+7.35%|
|Estilos por12cambios(ms)|17.22|18.56|+7.75%|
|Heap inicial(bytes)|13029824.00|14913492.00|+14.46%|
|Heap final(bytes)|14004053.20|15557440.80|+11.09%|
|NodosCDP antesdelGC final|2411.90|3045.20|+26.26%|
|ListenersCDP|337.60|349.40|+3.50%|
|Peticiones despuésdecarga|0|0|Sin carga repetida|
|Bytes despuésdecarga|0|0|Sin carga repetida|

El número CDP de nodos no equivale a un recuento preciso del DOM vivo: se recoge antes del GC final, y puede incluir nodos desligados pendientes de colección. Aun así, su aumento medio y el trabajo de layout/script son compatibles con un plan/cartografía más amplio. No permiten atribuir porcentajes exactos a una función sin perfil CPU.

## Red, geometría y memoria: no hay evidencia de duplicación

- Las20filas de atribución tienen `reqAfterLoad=0`, `bytesAfterLoad=0`, `jsonReqAfterLoad=0` y errores vacíos. Alternar las mismas escenas no vuelve a descargar geometría.
- Carga inicial: E18atribución33peticiones/991837bytes; E19atribución34peticiones/1124151bytes. E19ciudades usa33peticiones/1013554bytes: la petición adicional y110597bytes sobre ese escenario son compatibles con cargar el portador que E18no dibujaba. El JSON resumido no conserva lasURLs iniciales, por lo que no se atribuye el diferencial exacto de bytes a una URL mediante evidencia de red directa.
- `frontend/src/story/useAttribution.ts:8–24` conserva una Promise por origen, función de red, año y URL, y solo la expulsa traserror. `useEstadoAtlas.ts:20–36` conserva documentos y `prepararDocumentos` indexa una vez. No se ha encontrado un fallo de caché por cambio de fecha.
- Heap medio ya empieza13,029,824→14,913,492bytes. El crecimiento durante los doce cambios es974,229→643,949bytes (menor enE19). Los endpoints de las diez repeticiones son estables: E19final15,493,764…15,599,824bytes; no muestran crecimiento por repetición ni una fuga demostrada. No es una prueba de ausencia de todas las fugas posibles.

|Dato público de revisión|BytesE18|BytesE19|Cambio funcional|
|---|---:|---:|---|
|territorios/historicos.json|137232|239757|Metadatos/catálogo ampliados, sin nueva geometría|
|estados/estados.json|167316|229829|Metadatos/catálogo ampliados, sin nueva geometría|
|estados/tiempos.json|86209|86209|Metadatos/catálogo ampliados, sin nueva geometría|
|geo/jurisdicciones/1869.json|365215|365215|Bytes idénticos, misma geometría|
|geo/jurisdicciones/1895.json|391414|391414|Bytes idénticos, misma geometría|

`historicos.json` pasó de16a25asentamientos y de23a39organizaciones; los vínculos siguen18, con14→15dibujables. `estados.json` mantiene29entidades/53estados/19cambios/13conflictos/5portadores y añade aplicabilidad por grupo. Los GeoJSON de1869 y1895 son byteporbyte iguales entreE18/E19 (SHA2561869 d25ac28a56f111302e3a8ab50397833e983fdc2d0eb7d3e6e37b7b7e06cbfde6;1895 f11cbee28eec2590d6fea549e5d0bde477c0aa30740514164bad1b53c1a1b3f6). No se generaron geometrías más densas para mejorar apariencia.

## Costes de código comprobados y límite causal

- `resolver.ts:207–269` recorre los grupos de todos los portadores para resolver aplicabilidad por entidad, intersecciones y tramos, y construye la explicación de ausencias. Esa resolución parcial no existía enE18.
- `resolver.ts:319–335` mantiene el resultado legado `marco` además de `parcial` y clona la salida para no compartir objetos mutables. Ambos forman parte del contrato consumible; quitar campos o saltarse la resolución legada sin revisar consumidores no sería una corrección local segura.
- `StoryMap.tsx:250–252` memoiza `buildAttributionPaths` por documento, proyección y conjunto de grupos. `attributionPaths.ts:67–100` filtra primero los grupos autorizados, proyecta/simplifica solo esos grupos y traza arcos únicamente con ambos lados visibles. No está recalculando la geometría por cadaaño descargado ni dibujando todo el portador por error.
- Cambiar consulta cambia el conjunto de grupos/ausencias/sedes y, por tanto, trabajo de resolución y layout. Sin perfil CPU no es posible repartir los52.17ms adicionales de script por12transiciones entre resolución parcial, layout histórico, construcción de paths y React.
- Excluir únicamente la primera transición no elimina la regresión: p95quiet de las110transiciones restantes por versión18.8→24.2ms (+28.7%). No corresponde ocultar el primer cambio para declarar cumplimiento.

## Corrección mínima y recomendación

No se encontró un defecto concreto de duplicación, caché o carga repetida que permita proponer una corrección mínima demostrada dentro deF6B. El aumento de memoria se explica plausiblemente por el documento geométrico adicional retenido y los datos/representaciones nuevas, pero no se asigna una proporción exacta sin perfil de heap. El aumento deCPU coincide con trabajo semántico y visual adicional. Esta explicación no convierte automáticamente el incumplimiento en una aprobación.

No eliminar atribuciones, ciudades, sedes ni tramos para bajar métricas; sería revertir objetivos deE19. No introducir una nueva arquitectura/caché de resultados solo para este ensayo sin evidencia de un hot spot y verificación semántica. La acción segura es registrar el exceso medido de atribución como pendiente de presupuesto/rendimiento. Si se necesita sostener el10% estricto para declararE19estable, falta perfilar CPU/heap de ese escenario, localizar trabajo evitable y repetir exactamente las diezrepeticiones tras una corrección validada. Si el autor acepta el coste funcional absoluto observado, esa aceptación debe ser explícita y no fingirse en este informe.

Los otros tres escenarios satisfacen el objetivo en esta muestra. El instrumento anual reparado por el integrador y su ejecución posterior son evidencia aparte: no hay una comparación anualE18 porque E18carece de esa consulta.

La recomendación de entrega es cierre técnico condicionado a revisión/aceptación del autor del coste funcional medido, con la salvedad de rendimiento explícita. Si se exige el presupuesto estricto para estabilidad, este escenario permanece pendiente. No se deshabilitan capas ni se plantea optimización especulativa fuera de alcance.


## Repetición sobre la entrega final

La primera tabla de este análisis corresponde a la medición inicial. Tras las correcciones del hash y de los interceptores CSS se repitieron las80corridas principales (10por escenario/versión). La suite y las capturas estaban finalizadas. Datos crudos definitivos: `perf-e18-e19-entrega.json`; diagnósticos anuales anteriores identificados explícitamente, no contados como nuevas repeticiones.

|Caso|p95 DOM E18/E19(ms)|Cambio|p95 heap E18/E19(MiB)|Cambio|
|---|---:|---:|---:|---:|
|ciudades|26.80/26.10|-2.6%|13.16/13.65|+3.7%|
|atribucion|26.90/34.70|+29.0%|13.37/14.87|+11.2%|
|censo|190.60/190.50|-0.1%|23.82/24.48|+2.8%|
|traslados|22.90/25.80|+12.7%|13.20/13.74|+4.1%|

Atribución vuelve a incumplir; ciudades/censo cumplen. Traslados pasa de+2.2% a+12.7% temporal entre rondas, manteniendo memoria cerca de+4.1%. No se descarta su segunda medición. La comparación no permite atribuir causalidad exacta a2.9ms adicionales sin perfil CPU; las versiones incorporan diferente trabajo de contexto, sedes, evidencia y rótulos.

### atribucion

- e18: script medio por cambio 12.09ms; layout 4.54ms; nodos CDP antes de GC 2383; crecimiento heap medio en12cambios 0.927MiB; peticiones tras carga 0.
- e19: script medio por cambio 17.55ms; layout 4.98ms; nodos CDP antes de GC 3045; crecimiento heap medio en12cambios 0.509MiB; peticiones tras carga 0.
### traslados

- e18: script medio por cambio 10.38ms; layout 2.07ms; nodos CDP antes de GC 2017; crecimiento heap medio en12cambios 0.966MiB; peticiones tras carga 0.
- e19: script medio por cambio 11.73ms; layout 2.82ms; nodos CDP antes de GC 2128; crecimiento heap medio en12cambios 1.077MiB; peticiones tras carga 0.

El mayor costo de atribución corresponde a trabajo parcial ausente en E18; no demuestra una caché rota. En traslados tampoco hay red repetida ni fuga demostrada en las repeticiones. El crecimiento del catálogo16→25asentamientos y23→39organizaciones, la activación indígena y las fases/rótulos forman parte del costo funcional; no se elimina nada para mejorar la cifra. Los nodos CDP anteriores a GC no equivalen a marcas visibles ni prueban una fuga.

El barrido real de511estados corregido tiene p95 cambio15.9ms, asentamiento DOM19ms, ocho recursos geométricos distintos (tres de orientación y cinco portadores), sin geometrías duplicadas. Su heap pasa de12.53a19.64MiB al cargar los portadores. Una sola pasada no certifica ausencia de toda fuga a largo plazo.

**Cierre condicionado:** no se certifica el10% global ni E19 estable. Hace falta aceptar expresamente este costo funcional medido o encargar un perfil CPU/heap focal de atribución y traslados, con presupuesto comparable y sin rehacer F0 ni retirar contexto válido. No hay una corrección mínima de caché/duplicación demostrada que justifique una optimización especulativa en esta fase.

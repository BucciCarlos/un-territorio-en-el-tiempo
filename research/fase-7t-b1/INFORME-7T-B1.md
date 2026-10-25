# Fase 7T-B1 — Motor de evolución territorial continua

## Resultado y alcance

Se implementó el motor territorial y su conexión con el SVG, las fechas y la leyenda de la aplicación. Funciona en acontecimientos y censos, sin depender del mapa visitado previamente. **No se incorporó cartografía histórica real**: los cortes IGN requieren aclaraciones de reutilización y una selección temporal documentada por entidad. La aplicación no muestra fixtures como historia. Sin un proveedor local configurado conserva la visualización existente y sus reservas.

Estado inicial: rama `integracion-7-i2`, HEAD `19693d5bc3775daa0007addb4a6c94b63dbb33ec`, árbol limpio. Se consultaron los contratos temporales, 6S, cartografía histórica 5G, la integración del mapa/censos y 6P. La investigación 7T-A es la entrega conversacional precedente; no existe un informe 7T-A incorporado por esta fase.

## Arquitectura implementada

- `frontend/src/temporal/model.ts`: `TerritorialSnapshot` identifica un corte, su serie, fecha cartográfica, capas y limitaciones. La persistencia como referencia anterior requiere `allowEarlierReference: true`; no se deduce del nombre del servicio.
- `frontend/src/temporal/territory.ts`: `createTerritorialProvider` implementa `LayerProvider` y reutiliza `TemporalCatalog`, `LayerQuery`, `LayerPlan`, validación temporal y preparación D3. Valida referencias antes de planificar. El proveedor clona sus entradas y no altera los originales.
- `frontend/src/temporal/useTerritory.ts`: carga cancelable y asociación de cada resultado con el plan actualmente seleccionado. Una respuesta tardía no puede reponer cartografía de otra fecha. La conexión usa `selection.anchor`, tanto para un acontecimiento como para un censo.
- `frontend/src/map/TerritorialLayer.tsx`: dibuja sin rellenos, sobre el censo y bajo marcadores/rótulos. El límite principal lleva 1,8 px y la jurisdicción política 1,1 px; los departamentos/partidos conservan el trazo censal de 0,3 px. La referencia anterior es discontinua y más tenue. Se preservan mapa azul, base física y controles existentes de límites contemporáneos.
- `Story.tsx` y `StoryMap.tsx`: conexión al mapa persistente y leyenda con fecha del relato, fecha cartográfica, intervalo geométrico, interpretación, fuentes y reservas. El aviso de referencia anterior y el estado NO APROBADO acompañan al recurso local.

No se duplicó el reducer, la cronología, el sistema de enlaces ni el SVG. El selector conservador `planLayers` y sus validadores permanecen intactos: el nuevo proveedor constituye la política explícita de continuidad documental sobre los contratos existentes. No reclasifica censos ni cambia el significado de `geometryValidity`.

## Selección entre fechas

1. Si la fecha seleccionada es desconocida, no selecciona un territorio por inferencia.
2. Considera exclusivamente cortes cuya fecha cartográfica completa no sea posterior al comienzo posible de la consulta. Una fecha anual no se convierte artificialmente en un día preciso.
3. Excluye capas/geometrías excluidas, candidatas o incompatibles. Exige inicio geométrico acreditado y no futuro, incluyendo el intervalo geométrico de la capa cuando existe.
4. Por serie selecciona el corte elegible más reciente. Series diferentes permiten separar jurisdicción nominal y control documentado.
5. Solo rotula «respaldada para el período» si todos los intervalos geométricos cubren la fecha consultada con certeza.
6. Fuera de esa cobertura solo permite referencia anterior si fue habilitada expresamente. Nunca amplía el intervalo de vigencia. El aviso declara que no acredita vigencia jurídica ni control efectivo.
7. Al seleccionar un censo usa su fecha, conservando la capa política pertinente. El censo añade divisiones estadísticas. Al salir vuelve a resolver por fecha, sin recuperar un mapa por memoria de navegación.

Ejemplos **exclusivamente sintéticos en tests**, no datos históricos: un corte de prueba 1782 se conserva como referencia al consultar 1812; otro de prueba 1820 es la referencia para 1869 y 1880; retroceder a 1812 recupera el mismo resultado que abrir directamente esa fecha. Antes del primer corte no aparece geometría futura. El enlace real a Tucumán se resuelve con la navegación existente, y su selección territorial se compara antes/después de pasar por un censo.

Un corte es una selección documental explícita. El motor no resuelve por sí mismo cambios omitidos, condiciones jurídicas o atributos mal fechados; requiere revisión del manifiesto antes de utilizar datos reales. Una serie territorial nueva tampoco equivale a completar todos los niveles administrativos.

## Vista previa externa y separación pública

`frontend/territorialPreviewPlugin.ts` habilita `/__territorial-preview` únicamente en el servidor de desarrollo, con `TERRITORIAL_PREVIEW_FILE` configurado. La ruta debe ser absoluta y su destino real estar **fuera del repositorio**, incluso si se accede mediante symlink. Solo atiende GET y no permite elegir archivos mediante la URL. Lee el archivo en memoria, responde sin caché y no copia datos ni genera assets. No registra middleware para `vite preview`.

`vite.config.ts` no activa ese proveedor durante ningún build. El hook de carga está condicionado además por desarrollo, configuración explícita, modo de compilación y manifiesto de revisión. El planificador devuelve vacío en modo público; el hook no carga y el renderer/leyenda también rechazan el modo público. **Esta fase no habilita recursos territoriales para publicación, ni siquiera si un archivo externo declara que está aprobado.** Los contratos temporales existentes rechazan aprobaciones ajenas a 6P.

El archivo externo tiene forma `TerritorialPreview`: `{ catalog, snapshots, geometries }`. `catalog` cumple `TemporalCatalog`; `snapshots` contiene `TerritorialSnapshot[]`; `geometries` asocia cada ID geométrico con su FeatureCollection inline. Las rutas de `GeometryRecord.resource` permanecen como metadatos de procedencia: este proveedor no las sigue ni descarga archivos remotos. Sus tipos están en `territory.ts` y `model.ts`. No se entrega un manifiesto real sin acreditar ni se ofrece una muestra sintética para usar en el visor.

Cuando exista un archivo real revisado, puede abrirse un servidor temporal separado, desde `frontend`, por ejemplo:

```sh
TERRITORIAL_PREVIEW_FILE=/ruta/externa/piloto-revisado.json npm run dev -- --host 127.0.0.1 --port 5201 --strictPort
```

Es un procedimiento futuro; esta fase no inició ese servidor. El servidor permanente `http://127.0.0.1:5199` respondió HTTP 200; no se ejecutaron comandos para detenerlo o reiniciarlo. Sin un archivo externo acreditado, allí no hay un ejemplo visual nuevo de cartografía histórica. Las comprobaciones de dibujo se hicieron en tests DOM/SVG; **no se presenta una validación visual en navegador de geometrías reales**.

## Piloto IGN: impedimentos concretos

Se mantiene la evidencia de 7T-A, sin repetir descargas ni investigación remota. No se adquirieron archivos IGN en esta fase, dentro ni fuera del paquete publicable.

Servicio: https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer

| Candidato | Evidencia anterior disponible | Qué falta antes de crear un corte real |
|---|---|---|
| 1782: 18/17 y capitales 16 | Polígonos, líneas y puntos consultables; aparecen Córdoba y Salta del Tucumán | Acreditar configuración de 1782 frente a cambios de 1783; seleccionar entidades/segmentos y fechas sin copiar el título como vigencia; metodología y precisión |
| 1820: 15/14 | Entidades con anotaciones de 1823; líneas descritas como interprovinciales 1820–1825 y frontera con dominio indígena | Determinar fechas por entidad/segmento y distinguir frontera de control, límite nominal y contexto; no cargar la capa completa como instantánea de 1820 |
| 1852: 11/9 | Confederación y Estado de Buenos Aires; no una malla provincial interna completa | Fecha y alcance de cada conjunto/línea; no completar provincias mediante censos o límites actuales |

Para los tres: `licenseInfo: null` en el registro del servicio consultado en 7T-A y ausencia de condiciones vectoriales explícitas acreditadas. La publicación ilustrada ANIDA declara CC BY-NC-ND 4.0; no se trasladó esa licencia automáticamente a los vectores ni se supuso una licencia abierta distinta. Deben obtenerse condiciones aplicables a adaptación, redistribución y atribución de las capas concretas, además de metodología y edición. Una consulta pendiente no constituye permiso.

6S conserva todos sus candidatos como pendientes/no publicables. Sus documentos sobre 1782/1783, autonomías y fuentes normativas sirven para el cotejo; no autorizan un mosaico geométrico nuevo. Ver `research/ampliacion-concurso/6S-jurisdicciones-historicas/{matriz-temporal-capas.csv,candidatos-geometria.csv,derechos-y-licencias.md}`. El contrato 5G conserva su selección estricta; la nueva referencia anterior es una **modalidad documental diferenciada**, no vigencia geométrica extendida.

## Período prehispánico

No se crea una máscara administrativa ni polígonos étnicos. Se conserva sin cambios el catálogo indígena, su activación por evidencia, los registros sin coordenada y las reservas patrimoniales. La ausencia de un corte territorial produce cero límites políticos adicionales, no una declaración de territorio vacío. Los contratos admiten `indigenous-presence` y `contextual-region`; esta fase limita su proveedor político a límites, jurisdicciones nominales y control documentado. Las áreas/presencias futuras requieren proveedor e interpretación propios, sin convertir puntos arqueológicos en fronteras.

## Validaciones

| Comprobación | Resultado |
|---|---|
| `npm run typecheck` | Correcto después de los cambios finales |
| `fase7tb1.test.tsx` | 11/11: selección, referencias, incertidumbre, enlaces, regreso, integración censal, cargas tardías, exclusión pública e integridad |
| `territorial-preview.test.ts` | 2/2: archivo externo, symlinks, middleware dev, GET y ausencia de caché |
| `temporal.test.ts` / `temporal-navigation.test.ts` | 47/47 y 8/8 |
| `contract.test.ts` | 23/23 |
| `fase7fb.test.tsx` | 38/38: bibliografía e integración editorial |
| `fase7tc.test.tsx` | 8/8: cronología y enlaces existentes |
| `publicacion.test.tsx` | 51/51 en la repetición con permiso para subprocesos |
| Bibliografía real: `validateBibliography(buildBibliography(loadReview(...)))` | Cero problemas de contrato bibliográfico; esto no resuelve derechos ni fuentes pendientes de unidades |
| `npm run editorial:check` | Correcto; paquete editorial coincide con 4C |
| `node scripts/publish.mjs check` | Código 1 esperado: publicación bloqueada |
| Compilación Vite en modo público aislado | Correcta, cinco archivos, staging temporal vacío; ningún archivo externo, ruta privada o endpoint de vista previa en los assets |
| `git diff --check` | Correcto |

Son **188 casos distintos en ocho suites**. La primera ejecución del conjunto tuvo 185 correctos y tres fallos de `publicacion.test.tsx` por `spawnSync ... EPERM` del sandbox. Se repitió únicamente esa suite con permiso de subprocesos: 51/51. Después del ajuste final de protección temporal y leyenda se repitieron los 13 casos nuevos y TypeScript, todos correctos. No se modificaron aserciones para superar bloqueos. Las suites existentes emitieron avisos React de actualizaciones fuera de `act`; no se intervinieron esas pruebas.

La compilación aislada se ejecutó con la API de Vite, `mode: public`, `PUBLIC_STAGING` vacío en `/tmp` y salida temporal. También se configuró un archivo externo con un marcador privado para verificar que el build lo ignorase. Se inspeccionaron todos sus assets y se eliminaron los temporales. **No fue una compilación editorial publicable del proyecto**, no creó ledger sintético y no utilizó autorizaciones reales. Vite emitió el aviso de tamaño de chunk superior a 500 kB; la compilación terminó correctamente.

El control real sigue bloqueando por ledger vacío, componente censal obligatorio sin aprobar, ausencia de escena aprobada y falta de declaración pública. Permanecen asimismo los problemas documentales específicos ya registrados, incluidos los del componente censal. No se han resuelto derechos por disminuir mensajes.

Ledger SHA-256, sin cambios respecto al HEAD inicial: `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. `git diff` de `frontend/public/data` y `frontend/content` está vacío: no cambió el contenido que determina los hashes editoriales.

## Integridad editorial y próximos pasos

No se modificaron datos, geometrías, cifras, escenas, cronología, fuentes, validadores, controles de publicación ni `frontend/content/aprobaciones.json`. Se conservan 295 unidades y cero aprobaciones. La bibliografía existente permanece centralizada; los títulos de fuentes del piloto externo son metadatos locales y no se incorporan automáticamente a la biblioteca pública. Antes de publicar futuros cortes será necesario integrar sus fuentes y unidades versionadas en 6P; el proveedor de esta fase seguirá cerrado al modo público hasta esa integración expresa.

Próximo paso recomendado: cerrar primero las condiciones vectoriales del IGN y la asignación temporal de entidades 1782/1783; preparar un subconjunto con procedencia, fechas, roles, precisión y atribución verificables. Después resolver 1820–1825 por entidad y finalmente 1852. La estructura admite esos cortes sin nueva cronología. No avanzar a 1884/1943 para ocultar los defectos de fecha ya identificados.

El resultado es **motor integrado, sin cobertura cartográfica histórica real incorporada**. No se hizo push, merge ni despliegue.

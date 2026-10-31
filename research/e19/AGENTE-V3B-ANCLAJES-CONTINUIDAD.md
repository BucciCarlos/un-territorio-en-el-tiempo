# E19-V3B — Anclajes tempranos y continuidad cartográfica

Fecha: 31-X-2026. Iteración sobre V3, preparada para revisión del autor. Rama `rescate/e19-interrumpido-20261030`, HEAD `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`. No se realizó commit, push ni despliegue.

## 1. Resultado

La iteración mejora la base V3 en ambos frentes: agrega referencias regionales y diagramas tempranos, recupera el contexto continental durante 1982 y conserva referencias retrospectivas que antes se perdían por el cambio de portador principal. La gramática V3, la consulta temporal común y la persistencia urbana se reutilizan. No se reconstruyeron fronteras, rutas ni sitios nuevos, ni se alteraron los textos narrativos o el epílogo.

Visor local de entrega: `http://127.0.0.1:4413/`. [Galería real y antes/después](evidencia/v3b/index.html). [Resultados visuales](evidencia/v3b/visual.json).

**Sí: constituye una base funcional mejor que V3 para continuar.** La consolidación sigue requiriendo revisión del autor y conserva las reservas de rendimiento de F6C/V3. Esta entrega no declara E19 estable ni autoriza la publicación real.

## 2. Estado inicial y preservación

Se verificaron repositorio, worktree único, rama/HEAD y estado: 8 archivos rastreados modificados y 2.094 sin seguimiento, coherentes con la entrega V3. Se conservaron sus cambios previos; no se inició otra auditoría histórica. No se observó escritura concurrente sobre los archivos intervenidos.

Respaldo previo: `/home/bucci/respaldos/E19-V3B-pre-20261031-115435`, **2.102 archivos y 328.931.784 bytes**, fuera del repositorio. Manifiesto SHA-256, relectura de copia/origen y restauración no destructiva de tres archivos representativos. Quedaban 22 GiB disponibles. No se modificaron respaldos anteriores.

Al cierre no falta ningún archivo del inventario inicial. Las **2360 imágenes anteriores**, incluidas las **170 capturas originales de E19**, conservan sus hashes. Solo cambiaron las fuentes/pruebas e instrumento enumerados más abajo; los datos, especificaciones y los informes F6A/F6B/F6C/V3 permanecen intactos. [Verificación](evidencia/v3b/cierre-verificado.json).

## 3. Casos tempranos enriquecidos

| Caso | Representación implementada | Precisión y límite |
|---|---|---|
| 1520 | Corchetes regionales y rótulo de contacto Aónikenk en referencia patagónica; encuadre regional. Se retira el recuadro repetido de expedición. | Usa la nomenclatura física de Patagonia de Natural Earth ya integrada. **No localiza San Julián, un campamento, un desembarco ni un territorio Aónikenk**. El texto dice «Región aproximada; no territorio ni sitio de contacto». La atribución de contacto procede de la síntesis y propuesta existentes, R13. |
| 1534 | Dos signos institucionales paralelos: Nueva Andalucía/Mendoza y Nueva León/Alcazaba. | Diagrama no geográfico, sin enlace de viaje entre concesiones y sin polígonos. Las concesiones no se convierten en ocupación ni ciudades. |
| 1535–1536 | Región del Noroeste y vector terrestre ilustrativo hacia Chile para Almagro. | Consume el episodio y la expedición existentes. Sin pasos ni itinerario. **No aparece en la fecha de estado de 1534**; se activa con su selección propia o consulta pertinente. |
| 1542 | Signo regional de contexto andino, más un sello institucional del Virreinato del Perú. | Referencia física existente del Altiplano; no es Lima ni una extensión virreinal. El diagrama diferencia creación e instalación y mantiene Lima como sede documental **sin punto**. |
| 1543 | Corchetes de referencia del Noroeste y dirección de entrada terrestre para Rojas/Gutiérrez/Heredia. | Reutiliza la referencia regional del valle ya documentada y la nomenclatura física disponible; no adelanta la presencia urbana del Barco II. En una edición sin aquella referencia usa orientación física más amplia, sin agregar coordenadas privadas. |
| 1550–1553 | Diagrama progresivo de asientos con vínculos de traslado, junto al ancla regional vigente sobre el mapa. | Solo incorpora fases ya alcanzadas por la consulta. Las conexiones del diagrama **no tienen métrica geográfica**: no se trazan caminos entre centros regionales. La continuidad con Santiago continúa rotulada como discutida. |

Se usan `earlyRegionalProcesses`, `EarlyProcessDiagram` y las primitivas V3 de signos abiertos/dirección. Los signos geográficos consumen la proyección y cámara actuales; los diagramas se identifican como no geográficos. No se introdujeron coordenadas históricas nuevas. Las magnitudes gráficas y radios de cámara no definen superficies históricas.

El Barco I/II/III conserva sus fechas y fines existentes. Un año de transición puede incluir dos posibilidades: no se inventa un día de traslado ni una coexistencia urbana cierta. Desde 1554 no queda ningún Barco como ciudad activa; Santiago conserva su continuidad sustentada. La identidad debatida no se resuelve cambiando nombres.

## 4. Reglas de persistencia y correcciones

### Ciudades, asientos y sedes

Las capas continúan usando `capasEnConsulta` y sus extremos documentados. La escena aporta énfasis; no determina el inicio o fin de una ciudad. Se verificaron los 511 años con cuatro contextos de escena/foco distintos y las mismas claves urbanas vigentes. Los antecedentes de secuencia se distinguen de ciudad activa.

La revisión encontró seis salidas urbanas, todas documentadas: Sancti Spíritu, Barco I/II/III, Santa Fe la Vieja e Ibatín. No se prolongan por conveniencia visual. Las sedes mantienen sus fases; se explican traslados, sucesiones y sustitución por representación territorial de su entidad. El cambio aproximado Santiago/Salta alrededor de 1700 y la sucesión de Buenos Aires en 1852 conservan sus datos e incertidumbre. No se inventaron fases nuevas ni se extendió un fin desconocido hasta hoy.

### 1982: alcance de la supresión

La restricción integrada se refiere a la administración/control de las islas, pero el adaptador suprimía toda la capa. Se reprodujo V3 con su adaptador anterior, contrastado por hash con el respaldo: **0 grupos** frente a **24 grupos continentales aplicables en V3B**, con controles fechados idénticos. [Reproducción](evidencia/v3b/reproduccion-1982.json).

El contrato parcial recibe ahora el alcance explícito `entidadesSuprimidas: ['antartida-islas']` durante la ventana documentada de guerra, tanto en entradas como en consultas directas. El marco completo legado conserva su supresión; una supresión sin alcance explícito sigue siendo global. La selección parcial excluye el grupo afectado antes de elegir el portador. Se conservan reclamación, condición nominal y los tres controles fechados por separado. No se cambian soberanía, fechas, narrativa ni retenciones.

### Divisiones que siguen aplicables con otro portador

El barrido encontró grupos todavía aplicables que salían del dibujo al elegirse otro portador principal: Buenos Aires y Salta al pasar de 1884 a 1885, y referencias antártico-insulares al cambiar de corte en 1944/1956. Había otros años con el mismo motivo.

`continuityReferences` admite exclusivamente entidades con motivo `aplicable_en_otro_portador` y un tramo del **mismo estado** que cubra **toda la consulta**. La selección es determinista, independiente del recorrido. Aparece en 18 consultas anuales: 1885–1894, 1944–1946 y 1952–1956. Al vencer la aplicabilidad deja de mostrarse; no rellena incertidumbres o transiciones con el último dibujo conocido.

El mapa principal `parcial-v1` sigue utilizando un solo portador. Las referencias adicionales se dibujan **tramadas, sin arcos ni ensamblar sus bordes**, en una capa diferenciada con fuente por jurisdicción. No se presentan como un marco político unificado ni como fronteras exactas. Se reutiliza la geometría íntegra existente; no se inventan, interpolan o ajustan vértices. Esta es una extensión conservadora de contexto, no una habilitación de mosaicos como mapa histórico.

Las observaciones censales mantienen su propio corte y no reciben complementos de otros portadores. La capa reutiliza la caché validada de `useAttribution`; el archivo anterior se descarta al cambiar de selección. En público solo puede solicitar archivos declarados en su manifiesto aprobado; la disponibilidad de revisión no sirve de respaldo público.

### Resultado del barrido

[Continuidad completa](evidencia/v3b/continuidad.json): **511 años**, 155 salidas de representación clasificadas —6 ubicaciones urbanas, 73 sedes y 76 atribuciones principales—, **cero salidas sin explicación en las comprobaciones realizadas**. «Salida» no significa defecto: incluye fines, sustituciones, vencimiento de evidencia y fin de alcance.

La resolución principal anual anterior solo cambia en 1982; las nuevas referencias complementarias se registran aparte. La matriz pasa de 132 a **133 años con atribución**, con 90 consultas que contienen transiciones internas. Los 480 años con ciudades no cambian. El indicador de 31 años sin ciudades/sedes/atribución se refiere al plan persistente **sin escena seleccionada**, no a las nuevas llamadas de acontecimientos ni a mapas visualmente vacíos.

Los tramos 1869–1880 y 1951–1982 conservan las representaciones respaldadas por entidad y sus cambios reales. Las restricciones de aplicabilidad propias o vecinas permanecen activas; un censo no se transforma en frontera histórica exacta.

## 5. Validación visual e interacción

38 composiciones (19 selecciones × dos resoluciones), leídas en cuatro hojas de contacto; ampliaciones de 1520, 1535, 1551, 1553, 1885 y 1982. Se cubren todos los años solicitados: 1520, 1534, 1542, 1543, 1550, 1551, 1552, 1553, 1869, 1880, 1951, 1982, 2026; se añaden Almagro 1535, 1983, 1885, 1944 y 1956. Escritorios 1366×768 y 1440×900.

Hay 46 capturas finales en `capturas/`: 38 composiciones, tres zoom, cuatro comparaciones reales con V3 y una comprobación móvil mínima. Las cuatro hojas de contacto y tres capturas sintéticas públicas se guardan aparte. Las capturas preliminares V3B se conservan en `capturas-previas/`; no sustituyen a las evidencias V3 anteriores.

Se detectaron y corrigieron rótulos del diagrama demasiado largos, interferencia entre diagrama y mapa y el distintivo de evidencia de 1520 que tapaba «Explorar». Se reservaron obstáculos/márgenes y se separó la columna de controles únicamente en escritorio. [Interacciones](evidencia/v3b/interacciones.json): tres zoom efectivos, anclas coherentes, plan constante y trazados de referencia idénticos tras la carga; ningún control de los casos comprobados queda tapado. La comprobación mínima 390×844 no tuvo desborde ni errores y conserva la ausencia del diagrama de escritorio.

La navegación real recorrió también **511 años en navegador**, además de paneos, retrocesos/ráfagas y veto de apariciones futuras. [Registro](evidencia/v3b/navegacion.json). Son verificaciones distintas de la matriz programática y de la lectura visual de 38 composiciones; no se declaran 511 inspecciones visuales manuales.

**Cámara:** la entrada secuencial al censo 1869 puede conservar el encuadre anterior, como en V3; la captura permite observarlo y el control existente «Encuadrar todo el corte» sigue disponible. Conserva 22 grupos del plan. Una vista parcial por cámara no se certifica como pérdida de entidades. El enfoque inicial de la escena de guerra y los casos fuera de su encuadre conservan las limitaciones documentadas en V3.

## 6. Pruebas y comprobaciones

- **Vitest completo:** 2102 aprobadas, 11 omitidas heredadas, 0 fallos, 89 archivos. [JSON](evidencia/v3b/vitest-final.json).
- Typecheck y compilación ordinaria: correctos; se conserva la advertencia de chunk superior a 500 kB sin subir umbrales. [Typecheck](evidencia/v3b/typecheck.log), [build](evidencia/v3b/build.log).
- **15 checks**, incluidos sync, generadores en modo check, integridad, inventario y matriz anual: correctos. [Comandos y salidas](evidencia/v3b/checks.json).
- Matriz 511 y revisión de continuidad: correctas. [Matriz anual](evidencia/v3b/matriz-anual.json), [decisiones por 304 IDs](evidencia/v3b/matriz.json).
- Publicación real: continúa bloqueada, como corresponde. Ensayo sintético aislado: correcto. Navegador público: 3 casos, 6 intentos retenidos rechazados, 25 solicitudes autorizadas, cero errores. [Evidencia pública](evidencia/v3b/publico-visual.json).
- `git diff --check`: correcto. No se añadieron `it.fails` ni omisiones para encubrir defectos.

Se agregaron 20 pruebas V3B sobre anclajes, fases, ausencia de futuros, continuidad en 511 años y referencias complementarias. Las 93 pruebas focales que dependían de 1982 pasaron antes de repetir la suite completa. Los seis fallos de la primera suite completa exigían la supresión global anterior: se actualizaron al nuevo requisito con positivos continentales y negativos insulares, conservando controles y pruebas de respuesta tardía. Las pruebas de ausencia total usan ahora 2026, fuera del alcance del catálogo. [Resultado anterior](evidencia/v3b/vitest-antes-actualizar-1982.json), [focal](evidencia/v3b/focal-1982.json).

Una ejecución anterior terminó por señal 143 sin producir JSON y no se utiliza como certificación. La primera prueba temporal de reproducción tenía un error de arnés (leía grupos de vista como objetos); se corrigió y se guardó la reproducción válida por separado. Las cuatro ausencias regionales sí se reprodujeron antes de implementar.

Las once omisiones heredadas siguen correspondiendo a representación histórica no integrada o comprobaciones ubicadas en suites de publicación; sus nombres se preservan en el JSON. No se simulan nuevas fechas/geometrías para eliminarlas.

## 7. Identidades, publicación y conservación

**303 IDs originales + componente territorial**, 304 hashes editoriales sin cambios. **Seis retenciones y cero aprobaciones reales**, comprobadas antes/después. Los archivos protegidos, derechos y compuertas siguen intactos. La publicación sintética usa exclusivamente autorizaciones del fixture en `/tmp`; no modifica el registro real ni publica recursos.

Los signos y diagramas consumen solo escena/documentos cargados; no importan catálogos privados alternativos. La nueva leyenda pública usa explicaciones cartográficas, sin nombres de fases internas. La consulta directa de revisión continúa deshabilitada en la compilación pública.

## 8. Archivos y hashes

[Hashes antes/después](evidencia/v3b/hashes-fuentes.json). Archivos de aplicación, pruebas e instrumento afectados:

- `frontend/src/map/ContinuityReferenceLayer.tsx`
- `frontend/src/map/NarrativeProcessLayer.tsx`
- `frontend/src/story/Story.tsx`
- `frontend/src/story/StoryMap.tsx`
- `frontend/src/story/mapa/EarlyProcessDiagram.tsx`
- `frontend/src/story/mapa/earlyRegionalProcesses.ts`
- `frontend/src/story/mapa/narrativeProcesses.ts`
- `frontend/src/styles/mapa-historico.css`
- `frontend/src/temporal/continuityReferences.ts`
- `frontend/src/temporal/estadoAtlas.ts`
- `frontend/src/temporal/estados/resolver.ts`
- `frontend/src/temporal/estados/types.ts`
- `frontend/tests/e19-f6-anual.test.ts`
- `frontend/tests/e19-f6a-regresiones.test.tsx`
- `frontend/tests/e19-historia-1914-2026.test.ts`
- `frontend/tests/e19-v3-cobertura.test.ts`
- `frontend/tests/e19-v3b-continuidad.test.ts`
- `frontend/tests/e19-v3b-diagramas.test.tsx`
- `frontend/tests/e4-atlas.test.tsx`
- `frontend/tests/e5-docref.test.tsx`
- `frontend/tests/publico-e7p3.test.tsx`
- `research/e19/evidencia/v3/matriz.ts`

La evidencia nueva y este informe se agregan aparte. Los informes y las capturas anteriores no se sobrescribieron. El árbol permanece modificado y sin consolidar; no se declara limpio. La matriz V3 se conserva como snapshot; su instrumento se adaptó para incluir las nuevas primitivas y sus resultados actuales se escriben en V3B.

## 9. Límites y valoración de la base

Persisten la falta de sitio de contacto de 1520, los límites no reconstruidos de las concesiones, la sede limeña sin punto, los itinerarios no documentados y la ubicación/continuidad discutida de El Barco. La referencia patagónica no delimita pueblos ni duración de presencia. Una norma no crea una frontera dibujada. Después de 1994 no se prolongan atribuciones anteriores hasta 2026: continúan las ciudades sustentadas y la referencia contemporánea, con la ausencia administrativa explicada.

Las tramas complementarias requieren revisión del autor como lenguaje visual; indican continuidad sustentada de referencias, sin resolver discrepancias de contorno entre observaciones. La coherencia temporal no equivale a una reconstrucción integral de todas las fronteras.

Se conservaron la identidad memoizada de grupos de F6C, sus trazados y la caché de portadores; sus pruebas pasan. **No se hizo una nueva comparación de rendimiento con E18/V3 ni se levantan las reservas previas de memoria/DOM.** Esta etapa no se convirtió en otra campaña de optimización.

V3B ofrece una base mejor para avanzar: los episodios tempranos tienen anclajes/relaciones legibles y se corrigieron las pérdidas técnicas identificadas sin inventar historia. Puede revisarse y consolidarse posteriormente; la publicación real sigue requiriendo decisiones editoriales, derechos y aprobaciones que no se ejecutaron aquí.

## 10. Reproducción

Desde `frontend/`: `npm run typecheck`; `node node_modules/vitest/vitest.mjs run --maxWorkers=3 --minWorkers=1`; `npm run build -- --outDir /tmp/<salida-nueva>`.

Matrices y continuidad desde `frontend/`: `node node_modules/vite-node/vite-node.mjs --script ../research/e19/evidencia/v3b/matriz-anual.ts -- --check`; `node node_modules/vite-node/vite-node.mjs --script ../research/e19/evidencia/v3b/matriz.ts -- --check`; `node node_modules/vite-node/vite-node.mjs --script ../research/e19/evidencia/v3b/continuidad.ts`.

Desde raíz: `node research/e19/evidencia/v3b/verificar.mjs --synthetic-out /tmp/<salida-publica-nueva>`; capturas con `V3B_BASE=http://127.0.0.1:4413/ V3B_OUT=/tmp/<capturas-nuevas> node research/e19/evidencia/v3b/visual.cjs`. Las capturas se repiten en carpeta nueva para conservar la entrega. Navegación: `node research/e19/evidencia/v3b/navegacion.mjs`.

El [manifiesto final](evidencia/v3b/manifiesto-final.json) reúne tamaños y SHA-256 de las fuentes, informe y evidencias de esta entrega.

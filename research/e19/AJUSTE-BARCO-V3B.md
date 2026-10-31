# Ajuste visual Barco I–II–III–Santiago sobre V3B

Fecha: 2026-10-31. Alcance: composición de esta secuencia; sin cambios históricos ni del motor temporal.

## Resultado

Se retiró el diagrama flotante «Asientos sucesivos, emplazamientos inciertos». La representación principal ahora se proyecta sobre el mapa y acompaña su cámara:

| Consulta | Referencias del énfasis | Vínculo activo |
|---|---|---|
| 1550 | Barco I | Ninguno |
| 1551 | Barco I, Barco II | I → II |
| 1552 | Barco II, Barco III | II → III |
| 1553 | Barco III, Santiago | III → Santiago |

Los anteriores no se acumulan como ciudades activas ni como flechas. El origen se distingue como **asiento previo**. Los extremos conservan sus coordenadas del documento existente: referencias regionales para los Barcos y referencia urbana contemporánea para Santiago, sin afirmar un solar fundacional exacto.

Los corchetes abiertos conservan el carácter aproximado. La flecha discontinua se rotula **«Traslado esquemático · no ruta exacta»**. Las llamadas finas sin flecha solo relacionan un nombre desplazado por densidad con su signo: no son trayectos. La aclaración sobre la continuidad discutida con Santiago permanece en la leyenda y los títulos del vínculo.

Se conserva la referencia regional vigente y los puntos de orientación contemporáneos; se retiran únicamente los rótulos secundarios de los demás pasos durante el énfasis. No se modificaron las narraciones, el epílogo ni las otras familias de V3B.

## Implementación y alcance temporal

- `frontend/src/story/mapa/barcoTransfers.ts`: consume la fecha común E19, el ID de secuencia, los asentamientos y las relaciones ya existentes. No interpreta fechas desde títulos o posiciones en el riel. Requiere una consulta dentro de un mismo año, el acontecimiento correspondiente, una relación disponible y ambos extremos; respeta el veto de acontecimientos futuros, las retenciones y el foco.
- `narrativeProcesses.ts`: incorpora el par de referencias y un encuadre compartido que las incluye. No genera itinerarios.
- `NarrativeProcessLayer.tsx`: proyecta los signos, el vínculo activo y las llamadas con la cámara del atlas; compone los rótulos evitando controles y referencias existentes.
- `StoryMap.tsx`: evita duplicar los Barcos en la presentación histórica mientras los dibuja el nuevo énfasis. La consulta semántica, las ciudades restantes y sus vigencias no cambian.
- `EarlyProcessDiagram.tsx`: ya no genera el diagrama de Barco; conserva los esquemas institucionales y de concesiones.
- `Story.tsx` y estilos: aclaración de precisión y distinción entre flecha de traslado y llamada de rótulo.

Las conexiones del catálogo conservan **`dibujable:false`**: siguen sin constituir rutas históricas. El nuevo recurso es una relación gráfica explicativa entre referencias aproximadas, expresamente solicitada por el autor. Fuera del énfasis de esta secuencia no aparecen sus nuevas flechas; después de 1553 no se perpetúa un traslado activo.

## Evidencias

- [Galería](evidencia/barco-ajuste/index.html): ocho capturas reales de los cuatro años en 1366×768 y 1440×900; no maquetas.
- [Interacciones](evidencia/barco-ajuste/interacciones.json): cuatro accesos directos, zoom anclado a la proyección y avance/retroceso con los mismos pares. Cuatro capturas adicionales de zoom.
- [Matriz actual](evidencia/barco-ajuste/matriz.json) y [CSV](evidencia/barco-ajuste/matriz.csv): actualización reproducible de la evidencia de selecciones; se conservaron las matrices históricas V3 y V3B.
- [Checks](evidencia/barco-ajuste/checks.json): diez verificaciones de generadores, sync de 17 archivos y matriz anual de 511 años, todos correctos.
- [Integridad](evidencia/barco-ajuste/integridad.json): 367 archivos protegidos, 106 capturas de la entrega V3B y las 170 capturas originales E19 contrastados por SHA-256, sin diferencias.
- [Cambios y hashes](evidencia/barco-ajuste/cambios-hashes.json): once archivos de aplicación, pruebas e instrumentación respecto de la base inmediata. Los datos históricos y las aprobaciones no fueron editados.
- [Compilación](evidencia/barco-ajuste/build.log): `npm run build -- --outDir /tmp/e19-barco-ajuste-dist`, con typecheck incluido; correcta. Permanece el aviso previo de tamaño del paquete JavaScript.

Comandos desde `frontend/`: `npx vitest run --maxWorkers=3 --minWorkers=1`; `npm run build -- --outDir /tmp/e19-barco-ajuste-dist`; `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync:check`; los diez `scripts/build-*.mjs --check` constan individualmente en `checks.json`; `node node_modules/vite-node/vite-node.mjs ../research/e19/evidencia/v3b/matriz-anual.ts -- --check`.

Desde la raíz: `node research/e19/evidencia/barco-ajuste/interacciones.cjs`, `node research/e19/evidencia/barco-ajuste/visual.cjs`; la aplicación compilada se sirve aisladamente en `http://127.0.0.1:4414/`. Para regenerar solo la matriz de decisiones: desde `frontend/`, `npx vite-node --script ../research/e19/evidencia/barco-ajuste/actualizar-matriz.ts`.

## Pruebas y observaciones de los ensayos

Las cuatro expectativas del antiguo diagrama se reemplazaron por las del par geográfico solicitado, sus coordenadas originales y una sola relación. Se comprueba además que no se reconstruya una relación ausente del documento público, que no aparezcan acontecimientos futuros y que no persista el énfasis en 1554.

La prueba E18 que exigía Barco I como antecedente visible en 1552 se actualizó expresamente: el autor ahora pide únicamente II–III. Sigue comprobando que no haya itinerario histórico y que al abandonar la secuencia no se arrastren los asientos. Las pruebas de localizaciones, permisos y referencias actuales se conservaron.

Los ensayos intermedios detectaron expectativas del diagrama anterior, superposiciones y pérdidas de rótulos o referencias por densidad. Se corrigió la composición conservando los puntos contemporáneos y la referencia regional vigente. El ensayo de navegador espera la transición de cámara; no equipara una cámara en vuelo con su estado final.

Un intento de `npm run sync:check` sin `ATLAS_DATA_DIR` falló por seleccionar otro paquete de origen: no escribió archivos. La comprobación válida utiliza el baseline 3B, como prescribe el propio script, y pasa.

Validación directamente afectada: **151 pruebas aprobadas en siete archivos**, cero fallos; incluye las cuatro etapas, referencias existentes, navegación, exclusión de rutas acreditadas y restricciones públicas. Registro: [pruebas relacionadas](evidencia/barco-ajuste/pruebas-relacionadas.log). Typecheck y compilación correctos; ocho capturas de escritorio y cuatro de zoom, con acceso directo, avance y retroceso verificados.

Antes de la delimitación final del autor también había terminado una ejecución completa: 2103 aprobadas, 11 omitidas y cero fallos. Se conserva su [resultado](evidencia/barco-ajuste/resultado-suite-ya-ejecutada.json); no se abre otra auditoría ni se amplía el alcance.

El ajuste queda listo para revisión visual del autor. Se reutilizó la información documental ya aprobada; no se realizó una nueva investigación histórica.

## Limitaciones y protección

No se localizan los emplazamientos exactos de los Barcos ni se reconstruyen caminos. La relación III–Santiago no resuelve la continuidad urbana discutida. Al desplazar o ampliar manualmente el mapa, una referencia puede quedar fuera de cámara. Con un alejamiento extremo, si los extremos distan menos de 14 píxeles, la primitiva existente omite la curva para no fingir una separación. El encuadre de cada paso sí muestra su vínculo; estas restricciones de legibilidad no modifican la consulta ni crean una ruta.

Prioridad de validación: escritorio. No se diseñaron nuevas soluciones móviles. Se mantienen los 303 IDs originales, el componente territorial, las seis retenciones y cero aprobaciones reales. No se habilita publicación ni se cambia ninguna compuerta.

Respaldo previo de los archivos intervenidos: `/tmp/e19-barco-ajuste-20261031-130616`, con manifiesto SHA-256 y copias verificadas; los respaldos previos no se tocaron. Rama `rescate/e19-interrumpido-20261030`, HEAD `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`, sin commit, push ni despliegue. Los informes F6A/B/C, V3 y V3B permanecen intactos.

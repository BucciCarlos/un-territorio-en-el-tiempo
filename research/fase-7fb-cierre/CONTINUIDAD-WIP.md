# Continuidad inmediata — 7F-C WIP

Detenido a pedido del autor para conservar cuota. **No es cierre aprobado de 7F-C.**

- Worktree: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-cierre`.
- Rama: `fase-7fb-cierre`; base WIP `4dc915c`.
- B1 integrado como `19baea0`; B2 como `334f25c`, mediante cherry-pick sin conflictos.
- Aplicados seis casos A sobre cuatro referencias: I02/M12, I03/M13, M04 y M06. Se preservan ids y códigos previos; nuevos HIS-118/HIS-119.
- Aplazados I01 (no levantar el bloqueo de M11) y M02 (declaración NC incompatible con el control vigente del catálogo narrativo; no se relajó el control).
- Siete B, seis C y un D permanecen clasificados y bloqueados según sus dependencias.
- Corregido contexto de cita retenido entre obras al navegar con hashchange/popstate. Dos tests fallaban antes y pasan después. Ningún texto histórico ni geometría cambia.

## Pruebas reales

- Final: **668/668 unitarias en 24 archivos**, TypeScript, build e inspector aprobados.
- Final: **583/583 comprobaciones E2E** en diez suites: bibliografía, Campeones, 7A, 7B-1, 7B-2, cronología, 6Q-D, 6Q-C, 6Q y publicación sintética.
- `publish:check` real bloquea, como corresponde; cero aprobaciones.
- `sync:check` falla de manera heredada: marcador restringido y diez categorías censales; mismos mensajes en WIP original.
- Primera batería: 665/666 por M02; se retiró esa aplicación. Segunda: 666/666. Tercera: 668/668 tras agregar la corrección de navegación. No hubo cambios de umbral ni reintentos para esconder fallos.
- Se repitieron dos series E2E completas por la modificación del manejador compartido de URL. Ambas pasaron; no se repiten más.
- Comparación de rendimiento previa: 18 muestras, tres escenarios aprobados; consulta puntual previa: 28/28. Ambas preceden al último arreglo y no validan su versión final.

## Falta antes de cerrar

1. Ejecutar una vez el script puntual actualizado `verificar-fichas.mjs`, que ahora exige ausencia de contexto ajeno entre obras.
2. Si se necesita cierre de rendimiento, comparar el último bundle con B1+B2; referencia inmutable `/tmp/7fc-baseline-dist`. No repetir baterías completas automáticamente.
3. Revisión visual humana y decisión editorial sobre I01/M02 y los 14 casos B/C/D. No aprobar ni publicar por este checkpoint.

## Archivos modificados respecto de B1+B2

- `frontend/public/data/narrative/eventos.json`: cuatro fichas recuperadas/corregidas y listado de filas desalineadas.
- `frontend/scripts/build-events.mjs`: transporte de metadatos opcionales declarados.
- `frontend/src/bibliography/Bibliography.tsx`: limpiar contexto de cita al navegar por URL.
- `frontend/src/bibliography/identities.mjs`: dos códigos nuevos sin renumerar ni cambiar ids.
- `frontend/src/domain/narrativeEvents.ts`: campos bibliográficos opcionales.
- `frontend/tests/fase7fb.test.tsx`: tres regresiones documentales y dos de navegación; ajuste de conteos.
- `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv`: S11 y S17, columnas opcionales; demás celdas originales conservadas.
- `research/ampliacion-concurso/6D-conflictos-territorio/fuentes.csv`: dos fichas restauradas y columnas autor/fecha; 84 filas anteriores conservadas.
- `research/fase-7fb-cierre/`: informe, continuidad, evidencias y script puntual.

## Seguridad y procesos

Ledger intacto: SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`; cero aprobaciones. No se cambian validadores editoriales. No hay push, merge, despliegue ni descarte de cambios. No hay procesos bloqueados ni pruebas activas; servidores propios 4190/4191 cerrados. Artefactos temporales y capturas permanecen en `/tmp/7fc-*`. Graphify se consultó localmente sobre 4dc915c y no se regeneró.

Para inspección visual posterior: desde frontend, `npm run dev -- --host 127.0.0.1 --port 5190`. No iniciar nada automáticamente al retomar: leer primero este informe y el estado Git.

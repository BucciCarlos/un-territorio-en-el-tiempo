# R2-C / MIGRACIÓN-05 — Regreso al escritorio

28/10/2026. Rama de desarrollo: `integracion-7-i2`. Base recibida: `a3c365d2b5acec669e5a1c85d4acd335106f1603`. Este documento acompaña el checkpoint E8/E9; el SHA publicado y la verificación final de GitHub y pendrive se registran en el informe externo de esta migración.

## Alcance conservado

Se revisaron 83 archivos de entregas: 38 modificados y 45 nuevos, sin eliminaciones. La clasificación, tamaño y SHA-256 individual del corte anterior al staging están en [inventario-git.csv](research/migracion-05/inventario-git.csv). Ese inventario no se incluye a sí mismo ni incluye este documento. Se conservan:

- E8-S: ocho fichas documentales, cuatro imágenes con licencia individual, componentes, pruebas y expediente de fuentes/derechos.
- E8-E: epílogo navegable de 2026, como hito editorial independiente y sin geometría.
- E8-I: carga por manifiesto, integración con escenas y aprobación individual de epílogo/fichas, inspección pública y pruebas sintéticas. Catálogo y recursos en `frontend/public/data/simbolos/`; texto en `frontend/public/data/epilogo/`. Las rutas antiguas de los informes E8-S son antecedentes, no rutas actuales.
- E9-D: correcciones de fuentes 6C/6D, nota de Natural Earth, evidencia y planillas de decisiones todavía vacías. Los snapshots de hashes son evidencia histórica de revisión, no aprobaciones ni hashes editoriales definitivos.

No se modificaron durante MIGRACIÓN-05 el código funcional recibido, los hashes editoriales, `frontend/content/aprobaciones.json`, las seis retenciones ni los informes editoriales generados. Se revisaron los recursos CC por su expediente existente; no se inició una investigación nueva de licencias. El SVG bonaerense se conserva como archivo de investigación con su licencia y restricción documentadas; la integración impide mostrarlo o publicarlo.

## Compatibilidad y límites

Typecheck correcto. Las siete suites focales E8-I, E8-S, E8-E, fuentes E9-D, censos E7-P2, fase7a y fase7fb pasan: **168 casos** (43 + 22 + 17 + 5 + 9 + 33 + 38). La primera corrida fue interrumpida por el reinicio del servicio después de completar E8-I y fase7a; se ejecutaron después las otras cinco, sin presentar la corrida interrumpida como completa.

El E2E E8-I en Chrome pasó **31/31 comprobaciones** a 1440 y 390 px, incluidas tres compilaciones públicas sintéticas con inspector: sin epílogo/fichas aprobados, todos los extras aprobados y solo Andes aprobado. Se ejecutó con un servidor temporal en 5205, cerrado al terminar. El puerto 5199 no se intervino. Las aprobaciones de prueba se limitaron al sandbox temporal; el registro real quedó idéntico.

Los controles `events:check`, `geobase:check`, `sync:check` con baseline 3B, `jurisdicciones:check` y `estados:check` pasan. `publish:check` devuelve 1 por el bloqueo deliberado: 303 unidades, cero aprobaciones y declaración pública vacía. No habilita despliegue.

Se ejecutaron también siete suites compartidas: 155 casos, inicialmente 146 correctos y nueve fallos. Una repetición acotada fuera del sandbox resolvió el `EPERM` del generador de eventos; el otro `EPERM` dejó visible el fallo real de huella de tiempos. Quedan ocho fallos reales en ese conjunto:

- Cuatro en `estados-tiempos`: huella de `eventos.json` desactualizada y expectativa de bytes congelados. Se comprobó en memoria que la salida que generaría el script difiere exclusivamente en `inputsSha256['eventos.json']`; no cambian fechas ni política territorial. No se regeneró ni se cambió ningún hash para hacer pasar pruebas.
- Uno en `data-integrity`: el patrón global detecta las licencias NC de referencias bibliográficas corregidas en `eventos.json`. Son metadatos de citas; no se incorporaron los artículos ni sus imágenes. Conservar las condiciones, no borrarlas para pasar el filtro.
- Dos en `fase6j`: esperan que S04 siga desalineada después de que E9-D reparó su ficha. Revisar expectativas manteniendo negativos frente a defectos reales.
- Uno en `fase6j`: espera la solicitud del GeoJSON de 1869 y recibe 2010. Se reprodujo idéntico en un baseline aislado de `a3c365d`, por lo que es heredado. Las otras cuatro verificaciones seleccionadas del baseline (integridad, hash narrativo y fuentes) pasaron.

No hubo timeouts en estas corridas controladas. Los timeouts de la suite completa mencionados en el cierre anterior de Claude son antecedentes; no se ejecutó aquí toda la suite. Los otros fallos históricos allí citados (`publicacion`, `fase6m`, `app` 1914) no se revalidaron ni se corrigieron.

La comparación semántica con HEAD confirma que `eventos.json` solo cambia las fichas S04/S06/S10/S14/Morales y el listado de fuentes desalineadas: textos, acontecimientos, fechas y relaciones idénticos. La base física solo cambia `licencia.nota`, con todas las geometrías intactas. Los cuatro recursos gráficos coinciden con sus tamaños y SHA-256 declarados. El registro de aprobaciones conserva SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.

## Recursos privados y traslado

El respaldo original de 1.173.368.973 bytes se conserva en el pendrive, sin reemplazarlo. Se verificó el manifiesto de los 1.761 archivos restaurados: ninguna diferencia. No se copia otra vez el paquete completo.

Existe material nuevo indispensable: originales y fichas de licencia E8-S, descarga CONICET 2026 v2 y respuestas de su consulta, PDF de S04 para cotejo privado, evidencias de revisión y continuidad. Permanecen fuera de Git. El incremental y su inventario completo se entregan en:

`/home/bucci/.local/share/un-territorio-en-el-tiempo-migracion-04/migracion-05-20261028/`

Destino previsto, verificado como volumen LUKS desbloqueado:

`/media/bucci/Pendrive Cifrado/MIGRACION-05-20261028/`

El informe externo registra si la copia se completó y sus hashes. Comprobar `SHA256SUMS` desde esa carpeta antes de restaurar. Los originales con derechos restringidos se transportan privadamente, sin incorporarlos al repositorio ni al paquete público.

Los scratchpads E8-E/E8-I antiguos de Claude bajo `/tmp/claude-1000/` ya no están disponibles después del reinicio de la notebook. Sus capturas eran regenerables; se conserva el código de las pruebas y se recuperó el cierre textual desde el registro local de Claude. Las capturas E8-S sí persisten. No se trasladan historiales completos de agentes, credenciales, `.env.local`, dependencias, cachés ni builds.

## Recuperar en el escritorio

Para preservar todos los worktrees antiguos, la opción segura es crear un clon nuevo en una ruta que todavía no exista:

```sh
cd /home/bucci/Proyectos
git clone --branch integracion-7-i2 --single-branch git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git un-territorio-en-el-tiempo-escritorio-05
cd un-territorio-en-el-tiempo-escritorio-05
git status --short --branch
git rev-parse HEAD
git ls-remote origin refs/heads/integracion-7-i2
```

HEAD debe coincidir con el SHA del informe final y la referencia remota. Para actualizaciones posteriores de ese clon, primero comprobar árbol limpio y rama correcta; ejecutar:

```sh
git pull --ff-only origin integracion-7-i2
```

Si hay trabajo local o divergencia, detener la actualización y conservarlo; no resetear ni forzar. No cambiar de rama en otro worktree ni aplicar parches del respaldo histórico sobre el clon.

Copiar el incremental del pendrive a almacenamiento privado persistente, comprobar sus hashes y conservar su estructura `archivos/`. Mantener también el respaldo original: contiene los recursos privados IGN del piloto y los informes anteriores. La descarga CONICET nueva no sustituye los vectores IGN ni acredita por sí sola aprobación editorial.

```sh
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
```

El frontend usa datos ya generados; no necesita Docker, backend o un entorno geoespacial para continuar. Se verificó con Node 22 de la notebook; usar el lockfile existente. Adaptar `frontend/.env.local` localmente para que `TERRITORIAL_PREVIEW_FILE` apunte al `7t-b2/preview.json` privado real del escritorio. Puede aprovecharse la copia privada preexistente; si se restaura el paquete antiguo, su ruta relativa es `local-share/un-territorio-en-el-tiempo/7t-b2/preview.json`. No copiar variables privadas indiscriminadamente ni poner esos vectores en `public/`. `CHROME_PATH`, si se usa, debe señalar el navegador instalado en el escritorio.

Comprobar que 5199 esté libre antes de iniciar:

```sh
npm run dev -- --host 127.0.0.1 --port 5199 --strictPort
```

Continuar desde `frontend/FRONTEND-E8-I.md`, `research/e8-s/` y `research/e9-d/`. E8 y E9 quedan preservados para revisión. Siguen pendientes las decisiones humanas, fuentes restantes, seis retenciones, compatibilidad del concurso, cierre de informes y posterior despliegue. Ninguna de esas tareas se da por aprobada en esta migración.

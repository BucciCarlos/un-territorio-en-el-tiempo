# Pausa y continuidad — Fase 7F-B

Fecha de rescate: 2026-10-18. Checkpoint WIP: preservación, sin cierre de fase.
Este informe de rescate prevalece sobre las afirmaciones de cierre del borrador anterior.

## A. Estado técnico

- Worktree recuperado: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7f-bibliografia`.
- Rama: `fase-7f-bibliografia`.
- HEAD inicial/base: `05bb89162d1a1bee2113232da5332ba3980db958`.
- Reflog: rama creada desde esa base; cero commits propios antes del rescate.
- Integración: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7-i1`, intacta.
- No había archivos ya staged, eliminaciones ni cambios en los otros dos worktrees.
- Remoto verificado por GitHub API: `BucciCarlos/un-territorio-en-el-tiempo`, privado.
- Rama remota 7F-B inexistente al inspeccionar; main remoto/local en
  `6e0a6b6af736f05aa1979b6d1424b006a5ba727e`; integración remoto/local en la base indicada.
- Se inspeccionaron procesos del host: procesos Codex en el repositorio principal y
  otros directorios, sin servidor Vite, npm ni navegador de pruebas de la sesión
  anterior observado. No se detuvieron procesos. Hashes de los 64 candidatos
  capturados antes de verificar; se comprobará su igualdad antes del commit.

### Clasificación del avance

| Componente | Estado | Evidencia y límite |
| --- | --- | --- |
| Catálogo centralizado | Parcial | Resolver derivado de catálogos existentes; 201 identidades, 256 aliases, 1056 relaciones; 27 entradas con advertencias y 14 manifestaciones ausentes/desalineadas. |
| Códigos bibliográficos | Parcial | 193 códigos estables explícitos; 8 identidades sin resolver; no renumera al ordenar. |
| Hover | Terminado (implementación) | Portal textual, foco y retirada del cursor; existe evidencia E2E parcial, requiere aceptación final. |
| Interacción móvil | Requiere revisión | Tarjeta táctil y acceso a ficha implementados; el último reporte 7F-B se interrumpió antes del recorrido completo. |
| Referencias completas | Terminado (implementación) | Anclas `fuente-CODIGO`, parámetro hash, resaltado y retorno; faltan validación final y revisión de datos. |
| Búsqueda y filtros | Terminado (implementación) | Código, título, autor/institución, sin acentos y filtro por tipo. |
| Compatibilidad 6P/7P-B | Requiere revisión | Huellas por unidad incluyen bibliografía; composición solo con archivos aprobados y validación pública; sin autorización editorial nueva. |
| Tests | Parcial | Nuevos unitarios/E2E y adaptación de regresiones; reportes contradictorios y fallos pendientes. |
| Documentación | Parcial | FRONTEND-FASE7F-B.md conserva RESULTADOS_PENDIENTES y RENDIMIENTO_PENDIENTE; inventarios y reportes presentes. |

Terminado significa que existe implementación del componente, no que 7F-B esté
aprobada o completamente validada. No se implementó, refactorizó ni corrigió nada
durante el rescate; solo se añadió este informe.

### Contratos y dependencias

Leer primero `frontend/FRONTEND-FASE7F-B.md` y este informe. Después:
`frontend/src/bibliography/catalog.mjs`, `identities.mjs`, `catalog.d.mts`,
`Bibliography.tsx`, `bibliography.css`; `frontend/scripts/lib/publication.mjs`,
`frontend/src/domain/validatePublic.ts`, `frontend/tests/fase7fb.test.tsx`,
`frontend/scripts/e2e-fase7fb.mjs` y documentación 6P/7P-B y 7F-A.

El registro fija identidades/aliases, sin duplicar metadatos históricos. El resolver
puro compartido deriva entradas, variantes y usos; derechos y localizadores siguen
perteneciendo a cada manifestación/uso. Las citas no otorgan aprobaciones.
La UI depende de los datos ya cargados, de Story y de la base física; conserva el
mapa montado. 6P depende del resolver para hashes, dependencias y exclusión pública;
los cambios bibliográficos pueden invalidar aprobaciones anteriores. Los originales
históricos y sus catálogos no se editaron para completar información faltante.

### Archivos recuperados (lista explícita, 64)

- `frontend/package.json`
- `frontend/scripts/e2e-campeones.mjs`
- `frontend/scripts/e2e-fase6qc.mjs`
- `frontend/scripts/e2e-fase6qd.mjs`
- `frontend/scripts/e2e-fase7a.mjs`
- `frontend/scripts/e2e-fase7b1.mjs`
- `frontend/scripts/lib/publication.mjs`
- `frontend/src/components/Credits.tsx`
- `frontend/src/components/HistoryPanel.tsx`
- `frontend/src/components/SourceList.tsx`
- `frontend/src/domain/validatePublic.ts`
- `frontend/src/story/Drawer.tsx`
- `frontend/src/story/EventViews.tsx`
- `frontend/src/story/IndigenousInfo.tsx`
- `frontend/src/story/IndigenousSites.tsx`
- `frontend/src/story/Resources.tsx`
- `frontend/src/story/Story.tsx`
- `frontend/tests/campeones.test.tsx`
- `frontend/tests/fase6qd.test.tsx`
- `frontend/tests/fase7b1.test.tsx`
- `frontend/tests/fase7b2.test.tsx`
- `frontend/FRONTEND-FASE7F-B.md`
- `frontend/docs/fase7fb-intentos-iniciales/cronologia.json`
- `frontend/docs/fase7fb-intentos-iniciales/ejecucion.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase6q.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase6qc.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase6qd.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase7a.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase7b1.json`
- `frontend/docs/fase7fb-intentos-iniciales/fase7b2.json`
- `frontend/docs/fase7fb-intentos-iniciales/publicacion.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/campeones.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/cronologia.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/ejecucion-final.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/ejecucion.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase6q.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase6qc.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase6qd.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase7a.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase7b1.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/fase7b2.json`
- `frontend/docs/fase7fb-intentos-pre-cierre/publicacion.json`
- `frontend/docs/fase7fb-pendientes.json`
- `frontend/docs/fase7fb-regresiones/campeones.json`
- `frontend/docs/fase7fb-regresiones/cronologia.json`
- `frontend/docs/fase7fb-regresiones/ejecucion-final.json`
- `frontend/docs/fase7fb-regresiones/ejecucion.json`
- `frontend/docs/fase7fb-regresiones/fase6q.json`
- `frontend/docs/fase7fb-regresiones/fase6qc.json`
- `frontend/docs/fase7fb-regresiones/fase6qd.json`
- `frontend/docs/fase7fb-regresiones/fase7a.json`
- `frontend/docs/fase7fb-regresiones/fase7b1.json`
- `frontend/docs/fase7fb-regresiones/fase7b2.json`
- `frontend/docs/fase7fb-regresiones/publicacion.json`
- `frontend/docs/medicion-fase7fb.json`
- `frontend/scripts/check-bibliography.mjs`
- `frontend/scripts/e2e-fase7fb.mjs`
- `frontend/scripts/performance-fase7fb.mjs`
- `frontend/src/bibliography/Bibliography.tsx`
- `frontend/src/bibliography/bibliography.css`
- `frontend/src/bibliography/catalog.d.mts`
- `frontend/src/bibliography/catalog.mjs`
- `frontend/src/bibliography/identities.mjs`
- `frontend/tests/fase7fb.test.tsx`

A esta lista se añade `research/fase-7f-b/INFORME-PAUSA-Y-CONTINUIDAD.md`.

## B. Verificaciones

### Evidencia de la sesión anterior

Los JSON se preservan como evidencia histórica; no garantizan que se ejecutaran
sobre los bytes finales recuperados. `frontend/docs/fase7fb-regresiones/` registra:
cronología 41/41; 6Q 52/52; 6Q-C 54/54; 6Q-D 141/141; publicación 30/30.
Registra además un fallo en cada batería: 7A (fluidez), 7B-1 (fluidez),
7B-2 (fluidez/FPS) y Campeones (foco de teclado: outline none).
El script de Campeones tiene una adaptación posterior que requiere nueva ejecución.

`ejecucion-final.json` indica exitCode 0 para 7F-B, pero
`frontend/docs/medicion-fase7fb.json` contiene 16 comprobaciones positivas y 1 fallo:
`Navigating frame was detached`. No declarar el E2E 7F-B aprobado.
Se conservan intentos iniciales y pre-cierre para no perder la cronología de fallos.
No hay evidencia suficiente para afirmar una ejecución previa completa de unitarios,
build o rendimiento comparado. Las secciones del borrador siguen pendientes.

### Comprobaciones del rescate

- `git worktree list`, status, log, reflog, diff y diff --check; sin errores de whitespace.
- `npm run typecheck`: pasó (tsc --noEmit).
- `node scripts/check-bibliography.mjs` sin --report: exit 0, integrityErrors vacío;
  201 identidades, 193 códigos, 8 sin resolver, 27 entradas con advertencias,
  14 manifestaciones ausentes/desalineadas, cero aprobaciones reales.
- `npm test -- --maxWorkers=1 --minWorkers=1`: exit 0; 24 archivos y 661 tests pasaron, 385,39 s. Incluye 7F-B y 7P-B; advertencias React act(...) y CSS NaN observadas, sin corregir. Los positivos públicos de tests usan fixtures temporales sintéticos.
- No se ejecutaron E2E ni build del worktree real durante el rescate. La suite 7P-B sí compiló con Vite en su fixture temporal sintético. No se inició servidor persistente ni despliegue.
- GitHub API confirma privado; ls-remote y fetch sin poda verifican historia antes de subir.
- Control de seguridad de candidatos: solo código/documentación/reportes JSON pequeños
  (aproximadamente 1,06 MB en total; máximo ~101 KB). No se detectaron credenciales,
  tokens, .env, documentos históricos completos restringidos, capturas privadas,
  datos personales sensibles ni archivos de otros proyectos en la selección.
  Los nombres/autores bibliográficos y rutas de stack traces son metadatos técnicos.
  Las coincidencias decimales en reportes son píxeles/tiempos/zoom; las coordenadas
  de tests ya estaban en la base (referencias públicas), sin nuevos puntos patrimoniales.
  Esto no constituye cotejo jurídico de las fuentes enlazadas.
- Ledger real `frontend/content/aprobaciones.json`: idéntico byte a byte a la base,
  SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`,
  cero aprobaciones y declaracionPublica vacía. No crear aprobaciones al retomar.

### Riesgos y comprobaciones pendientes

Reejecutar en una sesión de continuación autorizada el E2E 7F-B completo, los cuatro
E2E con fallos, compilación e inspección de dist y controles editoriales. Revisar
foco/teclado, táctil 320/390 px, historial y filtros, y comparar rendimiento con la
base bajo condiciones equivalentes, conservando umbrales. El rendimiento comparado
tiene script pero no reporte recuperado. El borrador menciona incidencias heredadas
de sync:check y E2E 6M; no se reprodujeron en el rescate. Verificarlas antes de
atribuir causalidad a 7F-B. No integrar mientras no se resuelvan los riesgos.

## C. Continuidad

Punto exacto: partir del commit que añade este informe, en fase-7f-bibliografia;
no empezar otra implementación ni tratar el borrador como cierre aprobado.

1. Verificar SHA recibido y leer los archivos indicados arriba; confrontar reportes
   históricos con scripts finales antes de sacar conclusiones.
2. Preparar Node/npm desde frontend/package-lock.json con npm ci; disponer de Chrome
   compatible y CHROME_PATH si se van a ejecutar E2E; iniciar solo servidor local.
3. Reproducir los fallos y el E2E 7F-B completo; registrar evidencia nueva por separado.
4. Revisar los pendientes bibliográficos con intervención humana (8 identidades,
   14 manifestaciones y equivalencias/licencias/localizadores); no inventar metadatos.
5. Completar documentación de resultados/rendimiento y aceptación antes de proponer
   integración. Estas tareas no se ejecutaron en el rescate.

### Archivos locales excluidos de Git

Se conservaron sin borrar: `frontend/node_modules/` (dependencias), `frontend/dist/`
(compilación), `frontend/docs/capturas-7fb/` (6 imágenes) y
`frontend/docs/capturas-7fb-regresiones/` (105 imágenes). No son necesarios para
reconstruir el código. Las capturas son evidencia auxiliar reproducible, excluidas
por política existente. Si se necesitan en la otra computadora, revisar visualmente
y transferir exclusivamente esos dos directorios mediante un canal privado cifrado
(por ejemplo scp/rsync por SSH); no agregarlos indiscriminadamente a Git. Reinstalar
dependencias y regenerar dist en la otra máquina. Los logs /tmp citados en reportes
no forman parte del checkpoint y su existencia no se garantiza.

## D. Graphify

Índice técnico anterior: `/home/bucci/Proyectos/.graphify/un-territorio-en-el-tiempo/`.
Corresponde a la base integrada anterior a 7F-B. El rescate no lo regeneró ni añadió
artefactos locales a Git. Al cambiar de computadora verificar instalación de
Graphify; recuperar o regenerar el índice sobre el checkpoint si resulta útil,
siguiendo las exclusiones del proyecto. No es requisito de ejecución de la app.

## Transferencia y cierre

El SHA del checkpoint debe verificarse con `git rev-parse HEAD` y
`git ls-remote origin refs/heads/fase-7f-bibliografia`. No se escribe aquí el SHA
del propio commit para evitar autorreferencia. El informe final del rescate debe
confirmar igualdad local/remota. Subir únicamente esta rama, sin merge ni despliegue.

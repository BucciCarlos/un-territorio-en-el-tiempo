# 7-I2 — consolidación local

Fecha: 2026-10-24. **Carpeta principal: `/home/bucci/Proyectos/un-territorio-en-el-tiempo`; rama activa: `integracion-7-i2`.** Aplicación integrada y validada. Publicación bloqueada. El código es idéntico al de 7F-C3.

## Inventario inicial

Se inspeccionaron `.git` hasta tres niveles en `/home/bucci/Proyectos` y todos los directorios relacionados. Se ejecutó `git worktree list --porcelain` en los tres repositorios independientes: principal, contarcondatos2 y contarcondatos/frontend. Otros proyectos no relacionados se dejaron intactos. Las rutas siguientes son relativas a `/home/bucci/Proyectos`; “limpio” no incluye los ignorados, inventariados por separado. No se retiró nada antes del respaldo y las validaciones.

| Ruta (en /home/bucci/Proyectos) | Tipo / repositorio | Rama / HEAD | Estado | Exclusivo relevante | Retiro seguro | Acción |
| --- | --- | --- | --- | --- | --- | --- |
| `contarcondatos` | contenedor; Git en frontend | sin Git raíz | ver repositorio frontend | 349 archivos fuera de caches; frontend independiente; VIDEO-R1 y documentos ignorados | no (origen antiguo) | conservar en sitio |
| `un-territorio-en-el-tiempo-7-i1` | worktree del principal | integracion-7-i1 / `05bb89162d1a` | limpio | 167 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo-7p-auditoria` | worktree del principal | fase-7p-auditoria / `67aa23de36b9` | limpio | 0 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo-7fb-cierre` | worktree del principal | fase-7fb-cierre / `bf6b722c3212` | limpio | base final bf6b722; Codex, Claude y servidor activos | no (sesiones activas) | conservar en sitio |
| `un-territorio-en-el-tiempo-7c-piloto` | worktree del principal | fase-7c-piloto / `ccde8437d760` | limpio | 20 archivos experimentales exclusivos, conservados en su rama; 3 caches | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `contarcondatos2-6q` | worktree de contarcondatos2 | fase-6q / `762df9d518c3` | limpio | historial anterior a saneamiento, 16 rutas retiradas; dist y dependencias | no (origen antiguo) | conservar en sitio |
| `un-territorio-en-el-tiempo-7p-bloqueos` | worktree del principal | fase-7p-bloqueos / `48240d205c26` | limpio | 41 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo-7fb-estabilizacion` | worktree del principal | fase-7fb-estabilizacion / `8a448c0531ef` | limpio | 51 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo-7f-bibliografia` | worktree del principal | fase-7f-bibliografia / `4dc915c4d185` | limpio | 0 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo-7fb-auditoria` | worktree del principal | fase-7fb-auditoria-fuentes / `38ebec0b89a7` | limpio | 0 ignorados fuera de dependencias; commits contenidos o equivalentes | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `contarcondatos2` | repo independiente | main / `62db0941bb79` | ?? README.md | 16 rutas rastreadas ausentes de la base; 402 ignorados fuera de dependencias (2,57 GB); README sin seguimiento | no (origen antiguo) | conservar en sitio |
| `un-territorio-en-el-tiempo-7b2-datos` | worktree del principal | fase-7b2-datos / `cf4f36f7e07f` | limpio | commit distinto; 16 blobs ya idénticos en la base; 4 caches | sí, tras archivar todos los ignorados y revalidar procesos/Git | retirar mediante git worktree remove, conservar rama |
| `un-territorio-en-el-tiempo` | repo principal | fase-7b2-integracion / `90e17644efae` | limpio | 113 ignorados fuera de dependencias; commits contenidos o equivalentes | no (principal) | seleccionar nueva integracion-7-i2 desde bf6b722 |
| `contarcondatos/frontend` | repositorio independiente | main / `84d9c8b7ad6e` | ?? VIDEO-R1.md | informes locales ignorados, reports y test-results; producto anterior distinto | no (archivo antiguo) | conservar sin trasladar |


La lista de tareas Codex mostró esta sesión activa y las restantes como `notLoaded`. `/proc` confirmó Codex, Claude, shells, MCP y servidor en `7fb-cierre`: se conserva ese worktree. No se observaron procesos con cwd o argumentos referidos a los ocho worktrees retirados, ni procesos en el principal antes del cambio de rama. Se repitió la inspección inmediatamente antes de cada retiro. No se interrumpieron agentes ajenos ni se enviaron mensajes.

## Integración e historial

`git merge-base --is-ancestor integracion-7-i1 bf6b722` devolvió 0. Se ejecutó en el principal `git switch -c integracion-7-i2 bf6b722c3212f73f157307edbf210f67c5468264`. No hubo merge redundante, reset, checkout forzado ni reescritura.

**SHA de la base integrada: `bf6b722c3212f73f157307edbf210f67c5468264`.** El único commit añadido en 7-I2 contiene documentación. Su **SHA final** se registra después de crearlo en `/home/bucci/Proyectos/archivo-territorio-7-i2-2026-10-24/RESULTADO-FINAL.json`, y se obtiene con `git rev-parse integracion-7-i2`. Se usa un registro externo para evitar una autorreferencia de hash dentro del propio commit.

El principal estaba limpio; la nueva rama no estaba ocupada, no había procesos sobre él ni colisiones con archivos locales. Sus ignorados quedaron respaldados antes de sustituir builds. La rama previamente seleccionada, `fase-7b2-integracion`, conserva `90e17644efaebf5ce13abd77e697b4aadb4570f1`. `main` conserva `6e0a6b6af736f05aa1979b6d1424b006a5ba727e`.

B1/B2 originales tienen parches equivalentes incorporados, comprobados con `git cherry`. Lo mismo sucede con los tres commits exclusivos de main. Los 16 blobs de preparación 7B-2A son idénticos a los integrados aunque su commit original no sea ancestro. El piloto 7C continúa fuera del árbol activo, conservado en su rama y en un archivo separado.

Las 15 ramas históricas fueron verificadas contra el bundle previo y conservan estos SHA:

| Rama | SHA |
| --- | --- |
| `fase-6q` | `87ebb328fcdf193c3f10d758bd86bd40b85f301d` |
| `fase-7a-base` | `6e8607094c6300bbd4f05ad6d8d5603e105016e1` |
| `fase-7b-barco` | `166c52f6ba8a563c3d25cbafa43c11e898f97418` |
| `fase-7b-cronologia` | `eed2cbfe2a2d11a5181b8fafdf94468be0be12f0` |
| `fase-7b2-datos` | `cf4f36f7e07ffdf691255b68794fd4ba88e2f097` |
| `fase-7b2-integracion` | `90e17644efaebf5ce13abd77e697b4aadb4570f1` |
| `fase-7c-piloto` | `ccde8437d760adf05da4d3bc900f7edf3f9a6fa9` |
| `fase-7f-bibliografia` | `4dc915c4d1854394fef2c7b472740dc3c75f37b4` |
| `fase-7fb-auditoria-fuentes` | `38ebec0b89a7f450d31290a7421acc62d295062d` |
| `fase-7fb-cierre` | `bf6b722c3212f73f157307edbf210f67c5468264` |
| `fase-7fb-estabilizacion` | `8a448c0531ef6ac1a8502e9bf3c03b112d3a7fb3` |
| `fase-7p-auditoria` | `67aa23de36b90897b4267529957468fd1c0d54bd` |
| `fase-7p-bloqueos` | `48240d205c267c6b27f837a4e5d32661612652ab` |
| `integracion-7-i1` | `05bb89162d1a1bee2113232da5332ba3980db958` |
| `main` | `6e0a6b6af736f05aa1979b6d1424b006a5ba727e` |

## Proyectos antiguos: conservación y exclusiones

- `contarcondatos2`: repositorio independiente, main `62db0941bb79c23028db1c8eaa1b3a228c66ae8b`. De sus 1077 rutas rastreadas, 1007 coinciden en ruta/blob con la base nueva, 54 difieren y 16 están ausentes. Estas últimas incluyen evidencias y atributos ANIDA/IPUMS/INDEC retirados del árbol saneado; **no se reintrodujeron**. Hay 402 ignorados fuera de dependencias, 2.574.039.865 bytes: 30 coinciden con el principal, siete difieren y 365 no existen allí. Incluyen originales, documentos y experimentos censales. Su README sin seguimiento permanece intacto.
- `contarcondatos2-6q`: worktree del anterior, fase-6q `762df9d518c3bd42afb790109abe629af8a93deb`, conserva las mismas 16 rutas históricas ausentes. Se mantiene en sitio.
- `contarcondatos`: contenedor de datos, scripts, documentos e investigación, con repositorio independiente en frontend, main `84d9c8b7ad6e14a503fba5dbd63d3a56a2a66676`. Ese frontend conserva VIDEO-R1.md sin seguimiento e informes ignorados; es otra aplicación. Comparando sus 74 rutas con el prefijo frontend/, 11 difieren y 63 no existen en la base. Se inventariaron 349 archivos fuera de caches/dependencias en el conjunto. Se dejó íntegro.

Las rutas exclusivas están enumeradas en `EVIDENCIAS-7-I2.json`. No se copiaron recursos originales ni contenidos restringidos al proyecto activo.

**Archivo futuro pendiente:** para contarcondatos2, respaldar y verificar integralmente `.git`, locales e ignorados junto con su worktree 6q antes de planificar cualquier traslado. No mover uno manualmente: rompería su relación Git. Para contarcondatos, respaldar la raíz no versionada y frontend/.git con sus locales, y verificar restauración. Sin esa evidencia, los tres directorios permanecen donde están. Se conserva también `un-territorio-en-el-tiempo.restauracion-local.tsv`, con copia en el archivo local.

## Respaldo y limpieza ejecutada

Archivo local separado, directorio 0700: **`/home/bucci/Proyectos/archivo-territorio-7-i2-2026-10-24`**, aproximadamente 976 MiB; fuera del repositorio.

- `historial-previo.bundle`: 30 referencias e historial completo, validado con git bundle verify.
- `*-locales.tar`, `*-manifest.json` y `RESGUARDO.json`: todos los ignorados del principal y worktrees candidatos, incluidas dependencias, capturas, builds y caches. Cada archivo se verificó con SHA-256 y cada enlace por su destino; se revalidaron lista y hashes antes del retiro. El primer intento se detuvo ante un enlace duro de dependencias; se corrigió el verificador antes de retirar nada.
- `investigacion-7c-piloto.tar`: los 20 archivos rastreados del piloto, además de rama/bundle.
- `7fc-evidencia-temporal.tar`: informes, scripts y capturas temporales C2/C3. Se omitió el checkout temporal reconstruible 7fc2-baseline; su commit 334f25c está preservado.
- `RETIROS.json`: operaciones realizadas. Al finalizar se generan también `historial-7-i2-final.bundle`, `RESULTADO-FINAL.json` y `MANIFEST-ARCHIVO.json`, que incluyen el cierre documental.

Retirados mediante `git worktree remove`, sin --force ni rm -rf, sin borrar ramas:

- `un-territorio-en-el-tiempo-7-i1` → rama `integracion-7-i1` preservada.
- `un-territorio-en-el-tiempo-7p-auditoria` → rama `fase-7p-auditoria` preservada.
- `un-territorio-en-el-tiempo-7c-piloto` → rama `fase-7c-piloto` preservada.
- `un-territorio-en-el-tiempo-7p-bloqueos` → rama `fase-7p-bloqueos` preservada.
- `un-territorio-en-el-tiempo-7fb-estabilizacion` → rama `fase-7fb-estabilizacion` preservada.
- `un-territorio-en-el-tiempo-7f-bibliografia` → rama `fase-7f-bibliografia` preservada.
- `un-territorio-en-el-tiempo-7fb-auditoria` → rama `fase-7fb-auditoria-fuentes` preservada.
- `un-territorio-en-el-tiempo-7b2-datos` → rama `fase-7b2-datos` preservada.

Quedan dos worktrees del repositorio actual: principal e **7fb-cierre como excepción temporal por sesiones abiertas**. Para retirarlo en otra sesión: cerrar Codex/Claude y sus procesos asociados, repetir inspección de Git/ignorados, respaldar locales nuevos y usar Git sin force. No se fuerza ahora su retiro.

## Validaciones desde el principal

| Control ejecutado ahora | Resultado |
| --- | --- |
| Tests fase7fb, temporal-navigation y fase7pb, un worker | **76/76**, tres archivos, 39,31 s |
| verificar-retorno.mjs, HISTORY=1, BASE_URL=http://127.0.0.1:4192/ | **18/18**, URL/React/escena, Atrás/Adelante, enlaces directos y foco |
| Recorrido puntual de superficies | **8/8**, cero errores JavaScript |
| check-bibliography.mjs | PASS: 201 identidades, 195 códigos, 256 aliases, cero errores de integridad |
| check-integration-7-i1.mjs | PASS: 295 unidades, cero aprobaciones, 16 blobs idénticos, piloto excluido |
| editorial:check, narrative:check, events:check, corrections:check | PASS |
| npm run build, incluye tsc --noEmit | PASS; aviso conocido de chunk >500 kB, sin elevar límites |
| npm run inspect:dist | PASS: 41 archivos y 4770 unidades censales; hashes/conteos correctos |
| npm run publish:check real | BLOQUEADO, salida 1 esperada |
| git diff bf6b722 -- frontend data | Vacío: sin cambios de código, datos o dependencias |

El recorrido puntual confirmó base física Natural Earth cargada, mapa azul conservado (tierra de referencia rgb(22,44,56)), cronología I–VI, censos/Malvinas como hitos internos, Ciudad del Barco III, lugares indígenas documentados, Campeones y biblioteca centralizada. Los informes B1/B2/C/C2/C3, inventarios 7-I1 y sistema editorial 6P/7P-B están preservados; la trazabilidad verifica sus dependencias.

Las cuatro fichas corregidas y códigos estables están disponibles. No todas las referencias están completas: subsisten diez manifestaciones ausentes/desalineadas y 23 entradas con advertencias. No se recatalogó ni se aprobaron derechos.

No se repitieron los 583 E2E ni el benchmark; son evidencia histórica. Se mantiene documentado el fallo heredado de sync:check (marcador restringido de origen y diez categorías censales), sin reejecutarlo, regenerar datos ni relajar controles. Los fixtures editoriales se ejecutan aislados; no escriben el ledger real.

## Graphify, ledger y pendientes

El grafo externo sigue intacto en `/home/bucci/Proyectos/.graphify/un-territorio-en-el-tiempo-7fb/4dc915c4d185-20261018T152839Z`: commit 4dc915c, 162 fuentes AST, 1656 nodos y 3803 aristas. Su raíz original era el worktree bibliográfico ahora retirado. No hay un layout de continuación graphify-out en el principal: actualizarlo exige reconstruir el corpus de código y verificar exclusiones, nuevas rutas y el aislamiento de red utilizado. **Se difiere a una tarea independiente sobre el principal**, sin bloquear Git ni agregar el grafo al repositorio. No se realizó extracción ni envío remoto en esta fase.

Ledger `frontend/content/aprobaciones.json` intacto, cero aprobaciones, SHA-256 **`d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`**. Publicación no permitida. I01/M02, los 14 casos B/C/D, licencias pendientes y bloqueos 6P/7P-B permanecen explícitos. La revisión visual no autoriza publicar fuentes. Sin cambios en geometrías, cronología, censos, diseño o lugares indígenas.

## Estructura final e inicio de Codex/Claude

```text
/home/bucci/Proyectos/
  un-territorio-en-el-tiempo/                  trabajo habitual, integracion-7-i2
  un-territorio-en-el-tiempo-7fb-cierre/       excepción: sesiones abiertas
  archivo-territorio-7-i2-2026-10-24/          respaldo local privado
  contarcondatos/                             origen conservado
  contarcondatos2/                            repositorio antiguo
  contarcondatos2-6q/                         worktree antiguo
```

Iniciar ambas herramientas en terminales nuevas desde el principal; no suponer que reanudar una sesión vieja cambia su cwd:

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo
git branch --show-current   # integracion-7-i2
git status --short          # vacío al terminar
codex                      # primera terminal
# En otra terminal, repetir cd y comprobaciones:
claude
```

Desarrollo: desde frontend, `npm run dev -- --host 127.0.0.1 --port 5190`. Bundle validado del principal: **http://127.0.0.1:4192/**, HTTP 200 comprobado, independiente del servidor previo del worktree C3. Coordinar tareas que editen los mismos archivos.

Recuperación de investigación sin checkout permanente: `git show fase-7c-piloto:research/fase-7c-piloto/INFORME-7C-P.md`. Restaurar tar primero en una carpeta separada y contrastar sus manifiestos; los bundles preservan los commits.

Commit documental local con autor y committer BucciCarlos <carlosmatiasbucci@gmail.com>, sin coautorías. Sin push, merge a main, despliegue ni eliminación de ramas. Las excepciones conservadas evitan perder materiales o interrumpir sesiones activas.

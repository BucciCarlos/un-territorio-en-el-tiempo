# MIGRACIÓN-01 — Continuación en notebook

Estado preparado el 26/10/2026. Rama de continuidad: `integracion-7-i2`.
Repositorio: `git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git`.
La visibilidad comprobada es privada. Esto no autoriza publicar los materiales.

El SHA completo que debe recuperarse está en `ESTADO-FINAL.json` y en el informe
GitHub entregados junto al respaldo privado. Este documento se incluye en ese
commit; por eso no incorpora un hash circular de sí mismo.

## 1. Recuperar el checkout sin perder trabajo previo

Autenticarse en GitHub con la cuenta del autor y un método propio de la notebook
(SSH o `gh auth login`). No copiar tokens o claves privadas dentro del proyecto.

Si todavía no hay checkout, elegir un directorio de trabajo y ejecutar:

```sh
git clone --branch integracion-7-i2 git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git
cd un-territorio-en-el-tiempo
git rev-parse --show-toplevel
git rev-parse HEAD
```

Si ya existe:

```sh
cd /ruta/real/al/checkout
git rev-parse --show-toplevel
git remote -v
git status --short
```

Confirmar que es este repositorio. Si hay cambios locales, preservarlos y revisar
antes de cambiar de rama o actualizar. No usar reset, clean, checkout forzado ni
sobrescribirlos. Con el árbol limpio:

```sh
git fetch origin
git branch --list integracion-7-i2
```

Si la rama local existe, `git switch integracion-7-i2`; si no existe,
`git switch --track origin/integracion-7-i2`. Después:

```sh
git pull --ff-only origin integracion-7-i2
git rev-parse HEAD
git status --short
```

Comparar el SHA con `ESTADO-FINAL.json`. Si el remoto avanzó posteriormente,
registrar esa diferencia y verificar que el commit del respaldo es antecesor;
no retroceder ni sobrescribir automáticamente. La migración del escritorio no
hizo merge a `main` ni reescribió la historia.

## 2. Verificar y restaurar el respaldo privado

Copiar **toda la carpeta de entrega** al pendrive cifrado. En la notebook, antes
de extraer, ubicarse en esa copia y comprobar:

```sh
sha256sum -c SHA256SUMS
```

Usar una carpeta nueva para extraer `atlas-privado-20261026.tar.gz`:

```sh
mkdir /ruta/nueva/atlas-privado-20261026
tar -xzf atlas-privado-20261026.tar.gz -C /ruta/nueva/atlas-privado-20261026
cd /ruta/nueva/atlas-privado-20261026
sha256sum -c MANIFIESTO-PAQUETE.sha256
```

Las rutas bajo `local-share/un-territorio-en-el-tiempo/` contienen el piloto IGN,
sus insumos y evidencia; **deben quedar fuera del checkout**, nunca en `public/`.
Puede usarse directamente esa carpeta privada extraída o copiarla a un destino
privado nuevo de la notebook. No sobrescribir un destino ya existente sin comparar.

Los informes A/B/C y las fases de Codex están en `informes/codex/`. Los contratos,
matrices, documentos originales y capturas de Claude están en
`informes/claude/scratchpad/`. Hay un manifiesto de cada archivo con origen,
destino, tamaño, SHA-256 y uso recomendado. Los nombres antiguos bajo `/tmp` son
referencias históricas: usar el mapeo, no asumir que esas rutas existen aquí.

`archivo-7-i2-recuperado/` conserva miembros útiles de respaldos anteriores,
sin reinstalar sus dependencias o builds. Son versiones históricas: no copiarlas
sobre el checkout final. `estado-git/` contiene un bundle redundante y evidencia
del árbol inicial. El parche y los archivos previos al commit no deben aplicarse
encima del commit final, que ya los contiene. El bundle permite recuperar las
referencias locales incluidas si GitHub no estuviera disponible; no hace falta
importarlo para continuar en la rama ya clonada.

Los ZIP/SHP originales CONICET no están actualmente en `data/original/conicet`
ni en `data/original/_cache` en el escritorio. Se conservan sus manifiestos y los
GeoJSON 3B. La continuidad del frontend no depende de esos originales; reproducir
la conversión completa desde SHP requeriría recuperarlos y cotejar sus hashes y
condiciones. No se afirma que el respaldo contenga archivos ausentes.

## 3. Dependencias y configuración

Registrar `node --version`, `npm --version`, `git --version` y el sistema operativo.
El escritorio se verificó con Node `v18.19.1` y npm `9.2.0`; las versiones exactas
de dependencias están fijadas en `frontend/package-lock.json`. Si se usa otra
versión compatible en la notebook, ejecutar los controles siguientes antes de
atribuir una diferencia al código.

```sh
cd /ruta/real/al/checkout/frontend
npm ci
npm run typecheck
```

No se trasladan `node_modules`, cachés, entornos virtuales ni `dist`. Python no
es necesario para usar el frontend con los datos ya generados. Para retomar
pipelines de investigación, crear un entorno virtual propio y consultar
`data/requirements.txt` y los requirements de cada investigación. Sus instalaciones
en otro sistema no se verificaron durante esta migración.

La única variable local de funcionalidad encontrada fue `TERRITORIAL_PREVIEW_FILE`.
Elegir la ruta **real y absoluta** del archivo privado restaurado:

```sh
ATLAS_PREVIEW_PATH="$(realpath /ruta/privada/local-share/un-territorio-en-el-tiempo/7t-b2/preview.json)"
test -f "$ATLAS_PREVIEW_PATH"
```

El archivo `configuracion/frontend.env.local.escritorio` es una referencia histórica,
no una configuración portable. Para persistir la configuración, crear manualmente
`frontend/.env.local` con `TERRITORIAL_PREVIEW_FILE=` seguido de la ruta absoluta
correcta. Se mantiene ignorado por Git. También puede pasarse la variable solo al
iniciar Vite, como se indica abajo. No se necesitan credenciales del escritorio
para consumir ese JSON local.

## 4. Comprobaciones esenciales, sin regenerar ni publicar

Desde `frontend/`:

```sh
ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" node scripts/sync-data.mjs --check
node scripts/build-jurisdicciones.mjs --check
node scripts/build-estados.mjs --check
node scripts/build-estados-tiempos.mjs --check
node scripts/build-provincial-reference.mjs --check
node node_modules/vitest/vitest.mjs run tests/censos-e7p2.test.ts tests/publico-e7p3.test.tsx tests/fase7pb.test.ts tests/data-integrity.test.ts tests/estados-integracion.test.ts tests/estados-resolver.test.ts tests/estados.test.ts tests/estados-tiempos.test.ts tests/jurisdicciones.test.ts tests/e4-atlas.test.tsx tests/e5-docref.test.tsx tests/uxm1.test.tsx tests/rail-themes.test.tsx tests/territorial-aplicabilidad.test.ts tests/atribucion.test.tsx --no-cache --minWorkers=1 --maxWorkers=1
npm run publish:check
```

Se verificaron 685 casos de esas 15 suites. Dos fallos de subprocesos del sandbox
del escritorio desaparecieron al repetir fuera de él las dos suites afectadas
(74 casos, incluido `fase7pb` completo). No hubo corrección funcional para lograrlo.
El escenario Vite público de `fase7pb` usa una copia temporal y aprobaciones
ficticias de prueba: no publica el atlas ni escribe el registro real.

`publish:check` **debe seguir devolviendo código 1** mientras falten derechos,
revisiones y aprobaciones. No cambiar licencias, retenciones ni el registro para
hacerlo pasar. Hay 298 unidades y cero aprobaciones en este cierre. Los controles
de generación sí deben devolver código 0. No usar el origen de sincronización
predeterminado `../data` como si fuera 3B: contiene otra elaboración, 5B.1.

Si reaparece un fallo, conservar el log y distinguir una restricción del entorno
de una regresión real. No ocultarlo cambiando módulos ajenos ni protecciones.

## 5. Arranque y comprobación funcional

Elegir un puerto libre de la notebook; 5199 es solo el ejemplo del escritorio.
`--strictPort` evita cambiarlo silenciosamente. Desde `frontend/`:

```sh
ATLAS_DEV_PORT=5199
TERRITORIAL_PREVIEW_FILE="$ATLAS_PREVIEW_PATH" npm run dev -- --host 127.0.0.1 --port "$ATLAS_DEV_PORT" --strictPort
```

Conservar esa terminal activa y abrir la dirección indicada por Vite. Si el puerto
está ocupado, elegir otro; no detener procesos ajenos. Sin la variable privada,
la aplicación sigue funcionando con el piloto documental deshabilitado.

Comprobar escenas y diez censos; etiquetas y leyenda en móvil; Rail temático,
selección y teclado; fichas y fuentes; diferenciación entre jurisdicción, reclamo,
espacio nacional sin organizar y control; salida sin estado cuando corresponde.
En revisión local, probar «Referencias de época» con los documentos restaurados,
su advertencia y retirada al cambiar de selección. No deben persistir como
fronteras vigentes fuera de la fecha documentada.

La ruta pública E7-P3 se comprueba mediante sus pruebas con proyección, aprobaciones
sintéticas aisladas, retenciones y ausencia de recursos de investigación. No
generar una publicación real para demostrar continuidad: la compuerta está
correctamente bloqueada. El epílogo `sin_estado` existe en los datos/pruebas;
hacerlo navegable y ajustar el último hito a2025 siguen siendo trabajo posterior.

## 6. Continuidad y cierre del escritorio

Quedan preservados E1/E2/E3/E4/E4-D/E5-A/UX-M1/Rail y E7-P2B/E7-P3. Esto no
implica validación editorial ni autorización pública de todos los contenidos.
Pendientes: derechos propios, reservas CONICET/3B, revisiones y aprobaciones,
símbolos históricos auténticos, epílogo, entrega del concurso y despliegue futuro.
La elegibilidad por uso de IA no se da por confirmada.

Puede dejarse de usar el escritorio cuando estén verificados el SHA remoto,
la copia del pendrive y ambos manifiestos, la extracción privada, el checkout
correcto y los controles de la notebook. Hasta completar esas comprobaciones,
la copia física sigue pendiente. Esta migración no elimina nada del escritorio,
no publica ni despliega el atlas y no detiene ni reinicia el servidor5199.

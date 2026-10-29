# E18-S — Propuesta de limpieza, sin eliminaciones

No se movió ni eliminó nada. No se utilizó `reset --hard`, `clean`, rebase, eliminación de worktrees o ramas, ni se sustituyó E18 por una versión anterior.

## Carpetas

Ninguna carpeta completa queda demostrada como descartable. La antigua principal tiene 78 capturas exclusivas y mantiene el servidor 5199; `contarcondatos*` conserva historia, archivos no versionados y material con restricciones; los espacios E11/migración/7-I2 conservan evidencia exclusiva. El worktree `un-territorio-en-el-tiempo-7fb-cierre` tiene el código integrado, pero sigue unido al Git de la carpeta antigua y su archivo exige tratar el conjunto correctamente.

Propuesta para una ejecución posterior: un archivo fuera de proyectos activos, por ejemplo `/home/bucci/archivo-atlas/2026-10-29/`, conservando repositorios y worktrees vinculados con su relación Git válida. No se creó ese destino. Antes de cada traslado deben repetirse procesos/cwd, estado Git e ignorados; detener o reorientar 5199 requiere una decisión expresa. Los respaldos E17 y E18 deben permanecer en su ubicación actual.

## Referencias redundantes: listado exacto para eventual retiro local

Las siguientes ramas del repositorio antiguo `/home/bucci/Proyectos/un-territorio-en-el-tiempo` están incorporadas por ascendencia y pueden considerarse referencias redundantes **solo tras verificar conservación de sus SHA en un bundle y ausencia de worktree activo**:

```text
fase-6q
fase-7a-base
fase-7b-barco
fase-7b-cronologia
fase-7b2-integracion
fase-7f-bibliografia
fase-7p-auditoria
fase-7p-bloqueos
integracion-7-i1
```

Otros candidatos por equivalencia comprobada, sin necesidad de recuperar código:

```text
fase-7b2-datos              16/16 blobs iguales a E18, aunque no es ancestro
fase-7fb-auditoria-fuentes parche equivalente; 7/7 archivos iguales
fase-7fb-estabilizacion    parche equivalente; E18 contiene correcciones posteriores
```

Se recomienda **archivarlas y mantenerlas**, no borrarlas ahora: la carga de conservar estas referencias es mínima. `fase-7fb-cierre` está asociado a un worktree; no se propone retirarlo hasta tratar ese worktree. `main`, las ramas de integración activas y las referencias remotas se conservan. **`fase-7c-piloto` no es descartable:** tiene veinte archivos exclusivos. Las ramas de `contarcondatos/frontend` y `contarcondatos2*` tampoco son descartables: poseen historia independiente y material recuperable.

## Archivos

**Lista de archivos fuente o de evidencia propuestos para eliminación en esta ejecución: vacía.** No apareció un archivo cuya eliminación ayude a proteger E18 y esté mejor justificada que su conservación.

Dependencias `node_modules`, compilaciones `dist`/`dist-public`, `.vite`, caches y temporales son regenerables, pero algunos pertenecen a servidores activos. No se propone un borrado por patrón ni una limpieza global. Los manifiestos excluyen esas carpetas del cotejo de contenido útil; su exclusión del inventario no implica permiso para borrarlas. El staging final tampoco las incorpora.

No incorporar a Git `.env.local`, originales IGN/ANIDA/IPUMS/CONICET con derechos pendientes, ZIP/PDF privados, bundles/tar de respaldo ni el contenido del archivo de migración. Las rutas exactas de contenido exclusivo y las diferencias se conservan en `evidencia/carpetas.json` y en sus manifiestos por carpeta. Los nombres/hashes de originales no constituyen permiso de publicación.

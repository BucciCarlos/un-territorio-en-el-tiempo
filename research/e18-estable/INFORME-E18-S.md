# E18-S — Base estable y consolidación segura

29 de octubre de 2026. **GO para conservar E18 como base local de desarrollo. NO-GO para publicación.**

La carpeta de referencia es `/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05`, rama `integracion-7-i2`. El punto recuperable es la etiqueta local anotada **`e18-estable-20261029`**. No se cambió de rama, no hubo merges, push, despliegue, aprobaciones ni eliminación o traslado de carpetas, ramas, worktrees o respaldos.

## Punto Git y fidelidad

La inspección inicial fue de solo lectura. HEAD inicial: `0b2f96b9f139f5fc8d7d04ae6de9f0ca63e9a0c6`; índice sin cambios preparados. Había **423 archivos modificados o sin seguimiento**, 115.463.129 bytes, contando individualmente los archivos dentro de directorios nuevos. Se preservan las fuentes, salidas de generadores, pruebas, informes E12–E18 y capturas que ya componían E18. El inventario inicial registra ruta, tamaño y SHA-256 de cada archivo.

El commit de consolidación se identifica sin autorreferencia mediante `git rev-parse 'e18-estable-20261029^{commit}'`; la anotación de la etiqueta registra también el SHA completo, las pruebas y la huella del inventario. El recibo local de cierre está en `.git/E18-S-20261029.json` y se comunica al autor al terminar. La rama sigue siendo la misma y el commit tiene como padre el HEAD inicial.

**Los 303 IDs y los 303 hashes coinciden exactamente con `research/e18/evidencia/unidades-final.json`: cero altas, bajas o hashes cambiados durante E18-S.** No se inventaron aprobaciones ni datos históricos. Las correcciones E16 pasan `aplicar-e16.mjs --check` y las pruebas E18 de actores/contenido.

El único ajuste al producto durante esta consolidación fue añadir la ruta exacta `data/territorios/historicos.json` a la lista permitida del **inspector de revisión** `frontend/scripts/inspect-dist.mjs`. La compilación E18 la contiene legítimamente, pero el inspector la rechazaba por omisión. Antes: un error por ese archivo; después: inspección correcta. La composición e inspección públicas no se modificaron. No se alteró la arquitectura del mapa.

## Integridad y respaldos

- E17: `/home/bucci/respaldos/e17-20261029-004441/`.
- E18: `/home/bucci/respaldos/e18-20261029-062316/`.
- Pasan **7/7 sumas SHA-256** declaradas entre ambos respaldos. Sus árboles se restauraron por separado en `/tmp/e18-s-20261029/restauracion/`: HEAD, estado Git y parche binario son idénticos a los registros guardados, en ambos casos.
- Son puntos **anteriores a las respectivas intervenciones**, no debe confundirse el respaldo llamado E18 con el cierre final E18. La nueva etiqueta protege el resultado aceptado completo.
- Ambos bundles del archivo 7-I2 pasan `git bundle verify`. `git fsck --full` del repositorio canónico pasa.
- Registro real `frontend/content/aprobaciones.json`: SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`, cero aprobaciones y declaración pública vacía. Se conserva byte a byte respecto de HEAD.

Las seis denegaciones permanecen en el inventario y son rechazadas incluso al intentar aprobarlas desde un fixture sintético:

`scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `event:ret:ley-947-1878`, `event:ret:ley-14037-1951`, `event:ret:ley-23775-1990`.

## Validaciones ejecutadas ahora

| Control | Resultado |
|---|---|
| Suite completa fuera de la restricción del sandbox | **65/65 archivos, 1693/1693 pruebas**, 187,32 s |
| TypeScript | Correcto |
| provincias, jurisdicciones, estados, estados:tiempos, geobase, events, editorial, narrative, resources, corrections, lugares, territorios `:check` | Los doce correctos |
| `sync:check`, con `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b` | Correcto |
| Expediente E10 `--check`, integración E16 `--check`, bibliografía | Correctos |
| Compilación de revisión aislada | Correcta; no se sustituyó `frontend/dist/` |
| Inspector de revisión sobre esa compilación | Correcto tras la corrección mínima indicada |
| E2E de publicación con registro sintético y Chrome | **31/31** |
| Intento sintético de aprobar las 303 unidades | Acepta 295; rechaza las seis retenciones y los componentes jurisdicciones/estados |
| Retenciones en el paquete público sintético | **21/21 comprobaciones**, cero filtraciones de contenido retenido |
| Recorrido visual actual | **40 muestras**, 10 estados × revisión/público × escritorio/móvil; cero errores JavaScript y desbordes horizontales |
| `publish:check` real | **Código 1 esperado: BLOQUEADA** |
| Inspector adicional de textos públicos | Interfaz 0, retenidos 0, **293 hallazgos de datos**; no equivale a publicación lista |

La primera suite restringida terminó con 57 archivos correctos y ocho afectados por subprocesos `spawnSync ... EPERM` (1675 pruebas correctas, nueve fallidas y una suite sin cargar). La corrida completa fuera de esa restricción pasó sin modificar pruebas ni relajar controles. Las advertencias React `act(...)` no hicieron fallar la suite.

La comprobación de espacios sobre archivos previamente versionados pasa con `core.whitespace=cr-at-eol`: los CSV conservan sus terminadores CRLF originales. Al incluir los documentos nuevos, Git señala saltos Markdown de dos espacios en E12/E14/E16 y una línea final vacía en E15, ya presentes al iniciar E18-S. Se preservaron esos documentos byte a byte; los avisos no son defectos de ejecución y no se normalizaron para forzar un cierre sin advertencias.

Comandos principales, desde `frontend/`:

```sh
npx vitest run --max-workers=4 --min-workers=1
npm run typecheck
ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync:check
node ../research/e18/aplicar-e16.mjs --check
node ../research/e10/generar-expediente.mjs --check
node scripts/check-bibliography.mjs
BASE_URL=http://127.0.0.1:5230/ REPORT_JSON=/tmp/e18-s-20261029/e2e-publicacion.json node scripts/e2e-publicacion.mjs
npm run publish:check
```

Los comandos y códigos de los demás generadores están en `evidencia/validaciones.json`. Los fixtures alteran exclusivamente copias temporales: no son firmas ni aprobaciones del autor. Para repetir la inspección aislada se copió el inspector a un directorio temporal, enlazando sus dependencias y el build de revisión; no se reemplazó el build que usa el autor.

## Carpetas, servidores y continuidad

Se inspeccionaron **nueve carpetas principales relacionadas y un repositorio anidado**, con **50 referencias Git y 20 puntas distintas**. El clon canónico es independiente; el repositorio antiguo conserva sus propios worktrees y ramas. La consulta actual `git ls-remote --heads --tags origin` confirma cinco ramas remotas y ninguna etiqueta previa; la rama remota de integración seguía en el HEAD inicial. No se hizo fetch ni se modificó el remoto.

**5199 no sirve la carpeta E18 canónica.** Vite PID 4122 trabaja en `/home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend`, HEAD `a3c365d`. El servidor de revisión E18 ya existente está en **http://127.0.0.1:5230/**, PID 179144, desde el frontend canónico. La inspección de 5199 no encontró la silueta E18. Ambos servidores quedaron intactos. Hay sesiones y herramientas de agentes sobre la carpeta canónica; no se interrumpieron.

Para continuar con E18 corresponde utilizar 5230 y esta carpeta. Antes de archivar la antigua debe resolverse expresamente su servidor 5199. Por ello la **referencia de desarrollo queda unificada, pero no se afirma haber dejado un único servidor o directorio físico activo**.

`frontend/.env.local` depende de `/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/preview.json`, conservado fuera de Git. Las carpetas privadas de migración y archivo contienen materiales recuperables y con restricciones de derechos. Configuración Codex conserva entradas de confianza para ambas rutas; no se reescribió configuración del usuario. Las referencias antiguas halladas en instrucciones/documentos históricos no son dependencias ejecutables del frontend actual.

Véanse [ramas y carpetas](RAMAS-Y-CARPETAS.md), [separación revisión/público](REVISION-PUBLICO.md) y [propuesta de limpieza](LIMPIEZA-PROPUESTA.md). No se requiere recuperar código antiguo para sostener la base actual; el piloto 7C y los experimentos E11 se conservan para evaluación específica posterior.

## Inspección visual y límites conocidos

Las muestras principales fueron 1527 (`s02`), 1553 (`qc-santiago`), 1580–1593 (`qc-red-norte`), 1776 (`s05`), 1820 (`qc-autonomias`), 1859 (`s12`), 1862 (`qc-antes-censo`), 1869 (corte), 1982 (`malvinas-07`) y la escena que contextualiza 1982–1983 (`s20`). La pieza `p1983` sigue retenida y no se convierte en contenido público por esta revisión.

Se revisaron capturas actuales a 1366×850 y 390×844. La silueta tiene un relleno propio distinto del suelo vecino, sin trazo de frontera; permanece al alternar los límites actuales. En el corte censal se agregan únicamente las líneas actuales no duplicadas. Las ciudades aparecen por vigencia; el contexto persiste debajo de acontecimientos. Las organizaciones se representan mediante sedes y rótulos, no polígonos. La nueva capa validada contiene 16 registros de asentamiento, 23 organizaciones y 18 vínculos; los conteos de registros no implican activación simultánea ni unidades editoriales nuevas.

En público la capa `territorios/historicos.json` sigue excluida: persisten la silueta y los mecanismos anteriores de marcadores, sin promover organizaciones/ciudades/vínculos nuevos sin un componente aprobable. La diferencia entre revisión y público se aprecia en las capturas; no se trata de una pérdida accidental de datos.

Detalles menores para otra etapa: la referencia contemporánea es muy tenue con encuadres cercanos (1527/1553); los rótulos de sedes en 1776/1820 tienen densidad alta, especialmente en móvil; las leyendas condensadas son pequeñas. No se tocaron estilos ni posiciones. Sigue pendiente documentar geometrías históricas completas; no se creó ninguna.

## Revisión de lo incorporado a Git

Se verificaron las rutas iniciales individualmente y se preparó una lista explícita de incorporación. Se incluyen pruebas, fuentes textuales, salidas reproducibles que el repositorio ya versiona y evidencia de revisión del propio atlas. Se excluyen dependencias, compilaciones, cachés, temporales, `.env.local`, originales privados y respaldos E17/E18. Los manifiestos de carpetas externas incluyen nombres y hashes de archivos, no sus contenidos.

El escaneo de patrones de claves privadas, tokens GitHub, claves AWS/Google y credenciales en URLs no detectó un secreto real en los candidatos. La única coincidencia de URL con usuario/clave es el **ejemplo negativo literal** `https://usuario:clave@example.org/` en una prueba de seguridad. Este escaneo tiene alcance de patrones; no se presenta como detección universal de secretos. La única diferencia de los 423 archivos originales respecto del inicio es el inspector de revisión documentado; los demás cambios nuevos pertenecen a `research/e18-estable/`.

El inventario final de candidatos y sus hashes, junto con el hash del árbol Git y del inventario de unidades, permite cotejar el punto estable. No se levantaron las seis retenciones, no se modificó el ledger y no se ocultaron pendientes mediante cambios masivos de hashes.

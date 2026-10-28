# MIGRACIÓN-07 — del escritorio (Ubuntu) a la notebook (Linux Mint)

28/10/2026. Rama: `integracion-7-i2`. Base previa en GitHub: `59657028ace26ece71d3d12538632074c02a6322`. El SHA definitivo de este checkpoint se informa en el informe final de la migración y en `GITHUB-VERIFICADO.json` del pendrive (un documento no puede contener el hash de su propio commit).

Este checkpoint solo preserva trabajo. **No** ejecuta E15-I, no integra unidades históricas, no registra aprobaciones, no levanta retenciones, no cambia derechos ni licencias y no publica nada.

## Qué contiene

- **E11-F**: Isla Martín García corregida en 1869, 1895 y 1960 (base 3B conservada); D.E. 21 sin forma dibujada en 1960 y 1970, con registro y advertencias. Datos derivados, generadores y visor. Informe: `research/e11/INFORME-E11-F.md` y evidencias de E11.
- **E10**: expediente de revisión (`research/e10/`), correcciones bibliográficas de E9-D/E10 y sus pruebas.
- **E13-T / E13-TC**: pruebas saneadas; **H-1** corregido (dependencia explícita entre acontecimientos 6C y 6R); mecanismo de revisión posterior de textos (`research/e10/generar-expediente.mjs`) **sin ninguna decisión registrada**; diagnóstico de derechos. Informes: `research/e13/INFORME-E13-T.md` y `INFORME-E13-TC.md`.
- Estado editorial: `frontend/content/aprobaciones.json` sigue en `sin_aprobaciones` (0 aprobaciones); seis retenciones vigentes; cuatro textos censales (1869, 1895, 1960, 1970) pendientes de nueva revisión del autor.

Referencia de verificación al cerrar E13-TC: 1481/1481 pruebas, 52/52 del contrato editorial, 31/31 de publicación sintética, `publish:check` bloqueado (correcto).

## Recursos privados (no están en Git)

Viajan en el pendrive cifrado, carpeta `MIGRACION-07-20261028/` (ver `INSTRUCCIONES-NOTEBOOK.md` allí). Incluye `privado/local-share/un-territorio-en-el-tiempo/` (originales IGN y evidencias 7T, 353 MB), el ensayo externo de E11 y los registros `.log` ignorados de E10/E11. Antes de usarlos: `sha256sum -c MANIFIESTO-SHA256.txt` desde esa carpeta.

El único punto del código que depende de una ruta absoluta es `TERRITORIAL_PREVIEW_FILE` en `frontend/.env.local` (archivo local, ignorado por Git, que no viaja): debe apuntar al `7t-b2/preview.json` restaurado en la notebook. Las pruebas no lo necesitan. Las rutas `/home/bucci/...` que aparecen en informes y JSON de evidencia son históricas y no se ejecutan.

## Informes que no están en el repositorio

Los informes completos **E12-RC** y **E14-R** no existen como archivos en el escritorio ni en el pendrive. Son insumos de E15-I y deben aportarse en la notebook desde la conversación donde se produjeron. No se reconstruyeron.

## Recuperar

```sh
git clone --branch integracion-7-i2 --single-branch git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git un-territorio-en-el-tiempo-escritorio-05
cd un-territorio-en-el-tiempo-escritorio-05
git rev-parse HEAD                              # debe coincidir con el SHA del informe final
git ls-remote origin refs/heads/integracion-7-i2
cd frontend && npm ci --no-audit --no-fund && npm run typecheck
```

Comprobaciones: `npm run publish:check` debe terminar con código 1 (BLOQUEADA, sin aprobaciones). `npm run sync:check` exige `ATLAS_DATA_DIR=<repo>/data/derived/fase5b/baseline-3b` (la fuente por defecto `../data` es 5B.1 y no es intercambiable con la base 3B del atlas).

Servidor de desarrollo: `npm run dev -- --host 127.0.0.1 --port 5199 --strictPort` (confirmar antes que el puerto esté libre).

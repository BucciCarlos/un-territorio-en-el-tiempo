# R2-C / E8-I — Integración final de símbolos históricos y epílogo

Rama `integracion-7-i2`, 26/10/2026. Sin commit, push ni despliegue. `content/aprobaciones.json` no se tocó: sigue vacío y la compilación pública sigue **bloqueada**.

## Qué cambió de lugar

| Antes (E8-S / E8-E) | Ahora | Motivo |
|---|---|---|
| `src/symbols/catalog.json` importado en el código | `public/data/simbolos/catalogo.json`, cargado por el manifiesto (`files.symbols`) | Un `import` estático metía todo el catálogo de investigación en el JavaScript público. Los datos son una unidad aprobable; el código no. |
| `src/symbols/assets/*` + `assets.review.ts` | `public/data/simbolos/assets/*` (URL `data/simbolos/assets/<archivo>`) | La compuerta copia al paquete público solo los archivos de fichas aprobadas. |
| Texto del epílogo en `src/story/epilogue.ts` | `public/data/epilogo/epilogo.json` (`files.epilogue`) | Un texto no aprobado no puede quedar dentro del bundle. |

`research/e8-s/INTEGRACION.md` describe las rutas anteriores y quedó desactualizado en eso (no se modificó: es documentación de E8-S).

## Unidades nuevas de la compuerta (`scripts/lib/publication.mjs`)

* `epilogue:main` — el texto exacto del epílogo. Alcances: editorial, histórico, derechos, publicación. Reconocimiento expreso: `epilogo:texto-leido-por-el-autor`.
* `symbolcard:<id>` — una por ficha **con colocación** (rosario-1812, sello-1813, macha-sucre, andes-1817). Mismos cuatro alcances. Reconocimientos: `simbolo:reservas-historicas`, `licencia:<licencia>`, `simbolo:replica-no-original` (Andes) y `simbolo:comparacion-no-acredita-uso` (Macha). Dependen de sus escenas y acontecimientos aprobados. Llevan el archivo de imagen (`fileOf`, con hash).
* Las fichas sin colocación (Libertad Civil, Obligado, pabellón naval 1785, Buenos Aires 1997) **no son unidades**: no se pueden aprobar ni distribuir.
* El hash de cada unidad cubre contenido, expediente de derechos y bytes de la imagen; cualquier cambio invalida la aprobación.
* `compose` escribe `epilogo/epilogo.json`, `simbolos/catalogo.json` (solo fichas aprobadas, sin `proposal` ni `connectionNote`) y las imágenes aprobadas; el manifiesto declara `epilogue` / `symbols` solo si el archivo existe.
* `scanLeaks` rechaza: texto del epílogo no aprobado en cualquier archivo (incluidos componentes), epílogo o ficha sin aprobación vigente, imagen sin unidad aprobada, hash de imagen distinto, catálogo público inválido. `inspect-public.mjs` revisa además el JavaScript y CSS distribuidos.

## Reglas de colocación (`src/symbols/rules.mjs`)

Una ficha se ofrece en una escena solo si `placements` nombra esa escena **y** un acontecimiento o documento con una asociación documentada del símbolo, con la misma intención, en un día dentro de su ventana. La escena o la cercanía de fechas no bastan. Una imagen con `restriction` (Buenos Aires 1997: «sustituido» en Commons, consultado 26/10/2026) no es distribuible ni se muestra.

## Verificación

```
npm run typecheck
npx vitest run tests/e8i-integracion.test.tsx tests/e8s-symbols.test.tsx tests/epilogo-e8e.test.tsx
BASE_URL=http://127.0.0.1:5199/ SHOTS_DIR=<carpeta> npm run e2e:e8i     # navegador + compilación pública sintética (sandbox)
npm run publish:check                                                    # sigue BLOQUEADO (registro real vacío)
```

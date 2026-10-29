# E17 · Agente B (generadores y controles)

Alcance: propagación de actores 6S, fuente de las representaciones de símbolos y detector «ANIDA». Sin aprobaciones, sin retenciones levantadas, sin unidades eliminadas (303), sin cambios en `scanLeaks`, `evaluate`, `REQUIRED_SCOPES` ni en `content/aprobaciones.json`.

## Cambios por archivo (todos bajo `frontend/`)

| Archivo | Cambio |
|---|---|
| `scripts/lib/history.mjs` | Registros 6S: `actors: []` en lugar de `[...new Set(es.map(e => e.autoridad))]`. `history.entities[].authority` queda intacta. Revisado `integrateHistoryEvents`: las únicas asignaciones de `actors` son (a) el `Object.assign` de 3 registros 6C/6R (`n.actors` viene de expediciones/fundador de 6R, no de 6S) y (b) el relleno por fundador de `colonialOrigins`; ninguna toma autoridades. Registros 6S con alias (T06, T08, T09, T12, T26, T28, T29, T33, T35) solo fusionan `history` en el acontecimiento existente: no tocan `actors`. |
| `scripts/lib/history.d.mts` (nuevo) | Declaración de tipos de `normalizeHistory`/`canonicalHistoryKey` para las pruebas. |
| `public/data/narrative/eventos.json` | Regenerado con `npm run events`. Única diferencia: `actors` de 27 acontecimientos 6S (tabla abajo). Verificado por comparación estructural completa antes/después: 27 rutas, todas `/events/6S:Txx/actors`. |
| `public/data/estados/tiempos.json` | Regenerado con `npm run estados:tiempos` (solo cambia `inputsSha256.eventos.json`). |
| `tests/estados-tiempos.test.ts` | Huella protegida de `eventos.json`: `42e6b6a5…5445` -> `4da0b4a1a0e681d9d43b1319799faa9e8a9cb1cf0a8bd890a33af194e8dce956`, con comentario. |
| `src/bibliography/catalog.mjs` | Nueva `symbolSourceRefs(symbol)` (hitos + `representaciones[].fuente`, sin duplicados, ignora `fuente` ausente/nula). `citationUses` la usa para los símbolos. |
| `src/bibliography/catalog.d.mts` | Declaración de `symbolSourceRefs`. |
| `scripts/lib/publication.mjs` | (1) `buildInventory`, sección de símbolos: `refs = symbolSourceRefs(s)`. (2) Import de `symbolSourceRefs`. (3) **Una línea fuera de la sección autorizada**, en `compose`: la recolección `usedSources` de símbolos (`for (const f of symbolSourceRefs(s)) usedSources.add(f)` en vez de recorrer solo `hitos`). Era necesaria: sin ella el paquete público de un símbolo aprobado cita `6F:S02` sin llevar su ficha y `compose` aborta con «Referencia inexistente: 6F:S02» (`tests/publicacion.test.tsx` fallaba). No altera ninguna compuerta; el cambio es de coherencia. Conviene que el agente principal lo revise. |
| `scripts/lib/restricted-terms.mjs` (nuevo) | `hasAnida`, `normalizeForRestricted`, `restrictedHits`, `hasRestricted`, `OTHER_TERMS` (conjuntos de los demás términos con su regex original) y `OTHER_FILENAME_TERMS`. |
| `scripts/lib/restricted-terms.d.mts` (nuevo) | Tipos. |
| `scripts/inspect-dist.mjs` | Nombres de archivo y contenido (y fuentes editoriales) usan `hasAnida`/`hasRestricted`. |
| `scripts/sync-data.mjs` | `RESTRICTED` pasa a objeto con `.test` basado en `hasRestricted(…, OTHER_TERMS.sync)`. |
| `scripts/lib/estados.mjs`, `scripts/lib/estadosTiempos.mjs` (`SEGURO`), `scripts/lib/jurisdicciones.mjs` | Detección ANIDA vía `restricted-terms.mjs`; demás términos igual. |
| `tests/data-integrity.test.ts`, `tests/fase7b2.test.tsx` | Usan `restrictedHits(…, OTHER_TERMS.*)` en lugar de `/anida|…/i`. |
| `tests/e17-b-actores.test.ts`, `tests/e17-b-simbolos-fuentes.test.ts`, `tests/e17-b-terminos-restringidos.test.ts` (nuevos) | Ver «Pruebas». |

No se tocó: `scanLeaks`, `compose` (salvo la línea indicada), `evaluate`, `REQUIRED_SCOPES`, `review-markers.mjs`, los `REDACT` de `build-events.mjs`/`build-corrections.mjs`, nada de `src/` salvo `src/bibliography/catalog.{mjs,d.mts}` (autorizado).

## Tarea 1 · acontecimientos con `actors` modificados

Todos son registros 6S (`pkg` 6S). Antes: autoridades de sus entidades antecedentes (`history.entities[].authority`). Después: `[]`. Ningún acontecimiento de 6C, 6D, 6E, 6F, 5D ni 6R cambió. `history.entities[].authority` se conserva en los 27.

| key | título | actors antes | después |
|---|---|---|---|
| 6S:T02 | Concesión a Simón de Alcazaba | Carlos I | [] |
| 6S:T01 | Concesión a Pedro de Mendoza | Carlos I | [] |
| 6S:T03 | Instalación inicial del gobierno de Chile | Cabildo / Corona; título confirmado posteriormente | [] |
| 6S:T04 | Creación del Virreinato del Perú | Carlos I | [] |
| 6S:T05 | Confirmación y delimitación del gobierno de Chile | Cabildo / Corona; título confirmado posteriormente | [] |
| 6S:T07 | División de la gobernación rioplatense-paraguaya | Corona; Felipe III | [] |
| 6S:T10 | Revisión del plan de intendencias | Carlos III; Felipe II; Corona | [] |
| 6S:T13 | Cuyo separado de Córdoba | Carlos III; Segundo Triunvirato | [] |
| 6S:T14 | Entre Ríos y Corrientes separadas de Buenos Aires | Carlos III; Posadas; luego autoridades provinciales | [] |
| 6S:T15 | Salta y Tucumán reorganizadas | Carlos III; Gervasio A. de Posadas | [] |
| 6S:T16 | Autonomía de Santa Fe: proceso | Carlos III; Cabildo y autoridades locales | [] |
| 6S:T17 | Buenos Aires como provincia autónoma | Autoridades provinciales; Carlos III | [] |
| 6S:T22 | Córdoba autónoma | Carlos III; Autoridades provinciales / cabildo | [] |
| 6S:T24 | Repúblicas de Entre Ríos y Tucumán | Francisco Ramírez; sucesión posterior por precisar; Bernabé Aráoz | [] |
| 6S:T18 | Acta de autonomía de San Luis | Segundo Triunvirato; Autoridades provinciales / cabildo | [] |
| 6S:T20 | Mendoza tras la disolución de Cuyo | Segundo Triunvirato; Autoridades provinciales / cabildo | [] |
| 6S:T19 | Autonomía de San Juan | Segundo Triunvirato; Autoridades provinciales / cabildo | [] |
| 6S:T21 | Autonomía de La Rioja | Carlos III; Autoridades provinciales / cabildo | [] |
| 6S:T23 | Autonomía de Santiago del Estero | Gervasio A. de Posadas; Autoridades provinciales / cabildo | [] |
| 6S:T25 | Autonomía de Catamarca | Gervasio A. de Posadas; Autoridades provinciales / cabildo | [] |
| 6S:T27 | Separación de Jujuy de Salta | Gervasio A. de Posadas; Autoridades provinciales / cabildo | [] |
| 6S:T31 | Constitución del Estado de Buenos Aires | Autoridades bonaerenses | [] |
| 6S:T30 | Federalización de Entre Ríos | Posadas; luego autoridades provinciales; Autoridades de la Confederación; Provincias pactantes; autoridades nacionales desde 1853 | [] |
| 6S:T32 | Cese de federalización provincial de Entre Ríos | Posadas; luego autoridades provinciales; Autoridades de la Confederación | [] |
| 6S:T34 | Reforma constitucional y reincorporación pactada | Autoridades provinciales; Autoridades bonaerenses; Provincias pactantes; autoridades nacionales desde 1853 | [] |
| 6S:T36 | Ley 215: avance de frontera dispuesto | Congreso y Poder Ejecutivo nacional | [] |
| 6S:T37 | Proyecto de límites de Oroño | Provincias pactantes; autoridades nacionales desde 1853; Autoridades provinciales; Posadas; luego autoridades provinciales; Autoridades provinciales / cabildo | [] |

Pendiente: la lista definitiva de actores de la decisión «E16-D2» (12 listas autorizadas por el autor) no está en el repositorio. No se inventó ninguna; los registros 6S quedan sin actores derivados hasta que se aporte. Como la decisión habla de 12 listas y aquí cambian 27 registros, hace falta confirmar con el autor cuáles de los 27 recibirán lista y cuáles quedan sin actores.

Efecto en la interfaz: `EventViews.tsx` solo muestra «Actores mencionados» si hay actores; los 27 dejan de mostrarlo. `fase6qc` exige actores solo en las conexiones regionales (6C/6R), que no cambian.

## Unidades cuyo hash cambia

- 27 unidades `event:6S:T*` (las de la tabla): su contenido incluye `actors`. Verificado construyendo el inventario con los `actors` anteriores: exactamente esas 27 difieren, ninguna otra. Si alguna estaba aprobada, su aprobación queda invalidada (nada está aprobado hoy).
- `symbol:bandera-nacional`: ahora su recorrido de fuentes incluye `6F:S02` (representación «bandera-1812-descripcion»). `himno-nacional` y `escudo-nacional` no tienen representaciones: hash sin cambios. La representación de Macha no declara `fuente`: no recibe respaldo.
- Las demás unidades (303 en total) no cambian por este trabajo. `story.json`, `camara.json`, `viewer-metadata.json` y la base de estados no cambian.

## Tarea 2 · fuente de los símbolos

`6F:S02` existe en el catálogo; las referencias a fichas inexistentes siguen apareciendo como «fuente sin ficha en el catálogo: …» (inventario) y «Referencia inexistente: …» (bibliografía).

## Tarea 3 · detector ANIDA

`hasAnida` normaliza (porcentaje repetido, entidades numéricas/nombradas, escapes `\uXXXX`/`\xXX`, NFKC, caracteres invisibles, diacríticos) y exige que «anida» no esté pegada a letras: atrapa `ANIDA`, `anida-capa-18`, `ANIDA_2020`, `/datos/anida/x.shp`, `anida.zip`, `%41NIDA`, `%2541NIDA`, `&#65;NIDA`, `ANIDA`, `capaANIDA`, `layerAnida`, `A.N.I.D.A`; no marca «Humanidades», «noticiashumanidades», «anidado(s)», «comunidades», `poligonosAnidadosSinHueco`. Límite conocido: el verbo «anida» (3.ª persona de «anidar») como palabra suelta se marcaría; no existe hoy en los datos.
Los demás términos (nc-nd, by-nc, ipums, indec_2022, departamentos_2022, synthetic, etc.) se evalúan con las mismas regex de antes, sin normalizar. `src/domain/validate.ts` (línea 42, `/anida/i`) y `tests/contract.test.ts` quedan fuera de mi alcance; `validate.ts` mantiene el detector antiguo (más estricto, con falsos positivos) y podría migrarse al nuevo módulo.

## Pruebas

Nuevas (74 pruebas, todas verdes): `tests/e17-b-actores.test.ts` (4), `tests/e17-b-simbolos-fuentes.test.ts` (7), `tests/e17-b-terminos-restringidos.test.ts` (63).
Ejecutadas y verdes: `publicacion` (52), `fase7fb` (38), `fase6qc` (9), `estados-tiempos` (43), `data-integrity` (20), `fase7b2` (48), `fase7pb`, `fuentes-e9d`, `fase7b1` (140 entre `publicacion`, `fase7pb`, `fuentes-e9d` y `fase7b1`).
Controles: `events:check`, `estados:tiempos:check`, `estados:check` (con el aviso preexistente de `E-tierra-del-fuego-3b`), `jurisdicciones:check`, `typecheck` y `node scripts/inspect-dist.mjs` sobre el `dist` existente: todos OK.

## Pendientes y notas

- Lista E16-D2 de actores (ver arriba).
- `npm run sync:check` falla ya antes de este trabajo (`sources.json` del paquete de origen contiene «IPUMS»; categorías de origen inesperadas). Con el detector nuevo da el mismo resultado.
- `vitest --maxWorkers=3` falla en este entorno («minThreads and maxThreads must not conflict»); se usó `--max-workers=3 --min-workers=1`.
- `tests/e17-b-actores.test.ts` usa `@vitest-environment node` porque `history.mjs` usa `URL` con `readFileSync`, incompatible con jsdom.
- Revisar la línea de `compose` (ver tabla).

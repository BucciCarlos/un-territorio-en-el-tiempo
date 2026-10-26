# Impedimentos para publicar el atlas completo

Generado por `node scripts/publication-impedimentos.mjs --write` sobre el contenido actual. Aprobaciones registradas: 0. Declaración pública: no.

## Resumen por tipo de unidad

| Tipo | Unidades | Excluidas sin remedio | Con problemas a corregir | Con reconocimientos que el autor debe dar |
|---|---:|---:|---:|---:|
| scene | 54 | 1 | 0 | 53 |
| event | 144 | 5 | 21 | 21 |
| child | 7 | 0 | 0 | 6 |
| symbol | 3 | 0 | 0 | 0 |
| cultural | 3 | 0 | 0 | 0 |
| paragraph | 26 | 0 | 3 | 22 |
| point | 36 | 0 | 0 | 0 |
| resource | 2 | 0 | 0 | 0 |
| place | 17 | 0 | 4 | 17 |
| component | 6 | 0 | 5 | 0 |

## Componentes cartográficos y de datos

### component:censos (obligatorio)

Paquete de cortes censales 1869–2010 (periodos, capas, fuentes, metadatos y 10 GeoJSON)

- layers.json: marcador de contenido de revisión /"pending"/
- layers.json[10].license: licencia pendiente o incompleta
- layers.json[11].license: licencia pendiente o incompleta
- layers.json[12].license: licencia pendiente o incompleta
- layers.json[13].license: licencia pendiente o incompleta
- layers.json[14].license: licencia pendiente o incompleta
- periods.json: marcador de contenido de revisión /"pending"/
- periods.json[0].license: licencia pendiente o incompleta
- periods.json[1].license: licencia pendiente o incompleta
- periods.json[2].license: licencia pendiente o incompleta
- periods.json[3].license: licencia pendiente o incompleta
- periods.json[4].license: licencia pendiente o incompleta
- … y 10 más del mismo tipo

### component:limites-actuales

Límites provinciales actuales de referencia (derivados de la base censal 2010)

- geo/referencia/limites-provinciales-actuales.json: marcador de contenido de revisión /"pending"/
- geo/referencia/limites-provinciales-actuales.json.license: licencia pendiente o incompleta

### component:jurisdicciones

Atribución administrativa por corte censal 1869–1991 (unidades censales agrupadas por jurisdicción, con norma, certeza y limitaciones; sin fronteras de época)

- geo/jurisdicciones/1869.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1869.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1895.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1895.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1947.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1947.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1960.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1960.json.license: licencia pendiente o incompleta
- geo/jurisdicciones/1991.json: marcador de contenido de revisión /"pending"/
- geo/jurisdicciones/1991.json.license: licencia pendiente o incompleta

### component:matriz-estatus

Matriz de estatus administrativo por corte censal (sin geometría; norma, certeza y limitaciones por celda)

- Sin problemas pendientes: solo falta la aprobación del autor.

### component:estados

Catálogo de estados históricos 1862–1994 (entidades, cambios fechados con su norma, estados con certeza de existencia, condición y límites, conflictos de fechas y referencias condicionadas a geometrías censales retrospectivas)

- estados/estados.json: marcador de contenido de revisión /"pending"/
- estados/estados.json.portadores.atribucion-1869.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1895.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1947.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1960.license: licencia pendiente o incompleta
- estados/estados.json.portadores.atribucion-1991.license: licencia pendiente o incompleta

### component:base-geografica

Base geográfica física de Sudamérica (costa, islas, lagos, ríos y rótulos de regiones físicas actuales; Natural Earth 1:10m)

- geo/base/base-fisica-sudamerica.json: marcador de contenido de revisión /research\/|ampliacion-concurso|6O-fuentes/

## Exclusiones que ningún registro puede levantar (el alcance «completo» no las puede incluir tal como están)

### scene (1)

- `scene:s13` — 6L la excluye de toda propuesta pública (grupo C): no existe una versión aprobable mientras persista su bloqueo.

### event (5)

- `event:ret:ley-947-1878` — 6L (grupo C) lo mantiene fuera de la propuesta pública.
- `event:ret:ley-14037-1951` — Acontecimiento retenido: 5D lo mantiene como condicionado, sin resumen ni ficha. Se nombra en la revisión; no se promueve.
- `event:ret:ley-23775-1990` — Acontecimiento retenido: 5D lo mantiene como condicionado, sin resumen ni ficha. Se nombra en la revisión; no se promueve.
- `event:6D:h32-conquista` — 6L (grupo C) lo mantiene fuera de la propuesta pública.
- `event:6E:p1983` — 6L (grupo C) lo mantiene fuera de la propuesta pública.

## Escenas con problemas a corregir antes de poder aprobarlas

Ninguna.

## Acontecimientos con problemas

- 4× Ficha bibliográfica ausente o desalineada: 6S:S47 — `event:5D:pacto-flores-1859`, `event:6D:h28-dos-organizaciones`, `event:6S:T31`, `event:6S:T34`
- 14× Ficha bibliográfica ausente o desalineada: 6C:S04 — `event:6C:sancti-spiritu-1527`, `event:6C:buenos-aires-1536`, `event:6C:el-barco-1550`, `event:6C:santiago-del-estero-1553`, `event:6C:santa-fe-1573`, `event:6C:mendoza-1561`…
- 1× Ficha bibliográfica ausente o desalineada: 6C:S21 — `event:6C:virreinato-1776`
- 1× Ficha bibliográfica ausente o desalineada: 6C:S10 — `event:6C:intendencias-1782-1784`
- 1× Ficha bibliográfica ausente o desalineada: 6C:S19 — `event:6D:h04-mayo`

## Qué reconocimientos expresos pide la compuerta (el autor los escribe en su aprobación)

- `6I:REV-csv6c` — 53 unidades
- `6I:REV-licencias` — 53 unidades
- `6I:REV-gates` — 53 unidades
- `6I:REV-cartografia` — 53 unidades
- `6I:REV-fuentes6d` — 53 unidades
- `6I:REV-sinfuentecoordenada` — 53 unidades
- `estado:condicionado` — 46 unidades
- `pendiente:revision` — 17 unidades
- `bloqueo:precision_y_datum_pendientes` — 11 unidades
- `bloqueo:derechos_por_componente_pendientes` — 10 unidades
- `6L:pendiente` — 8 unidades
- `bloqueo:R2-LIC-UNESCO` — 8 unidades
- `bloqueo:periodo_individual_pendiente` — 6 unidades
- `proteccion:sensible` — 5 unidades
- `estado:en_disputa` — 3 unidades
- `bloqueo:R2-MISIONES-COORD` — 2 unidades
- `bloqueo:R2-MISIONES-ID` — 2 unidades
- `bloqueo:R2-QUILMES-ENTIDADES` — 2 unidades
- `6I:REV-s01` — 1 unidades
- `6I:REV-s02` — 1 unidades
- `6I:REV-s03` — 1 unidades
- `6I:REV-s04` — 1 unidades
- `6I:REV-s05` — 1 unidades
- `6I:REV-s06` — 1 unidades
- `6I:REV-s07` — 1 unidades

## Bloqueos de la compuerta hoy

- El registro de aprobaciones está vacío: el autor no aprobó ninguna unidad.
- Falta: Aprobar el componente cartográfico base «component:censos» (contorno y cortes censales; sin él el mapa no puede dibujarse).
- Falta: aprobar al menos una escena (unidad «scene:<id>»), con sus alcances completos y los reconocimientos que pida.
- Falta: la «declaracionPublica» del autor (el texto de alcance que acompaña a la compilación pública).

## Soluciones propuestas

1. **Derechos del insumo censal.** Resolver `geometria.fuente.license` (hoy `pending`) en `content/jurisdicciones.base.json` cuando la cadena de derechos de las bases de Rodríguez (CEUR-CONICET) y los archivos 3B esté cerrada; regenerar (`npm run jurisdicciones`, `npm run estados`). Eso desbloquea a la vez `component:jurisdicciones` y `component:estados` (ambos solo fallan por esa licencia).
2. **Retenciones.** Los acontecimientos retenidos y los de 6L (grupo C) no tienen versión aprobable: o se levanta la retención editorialmente (cambio de contenido, con su revisión) o el atlas completo los muestra como «estado sin desarrollo». No se borran ni se esconden para que la compuerta pase.
3. **Fuentes sin ficha o internas.** Completar la ficha pública (URL verificable) de cada fuente señalada o reemplazarla; el informe las agrupa arriba.
4. **Reconocimientos.** El autor los incluye en `reconoce` de cada aprobación; este informe los cuenta por tipo.
5. **Vectores IGN 7T.** Permanecen en investigación (`TERRITORIAL_PREVIEW_FILE`, solo `vite` en desarrollo); no existe unidad ni componente que los incluya. Publicarlos exige la licencia vectorial del IGN y un componente nuevo con su aprobación.

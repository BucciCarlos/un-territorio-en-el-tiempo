# Contrato de datos

Versión 1 (`schemaVersion: 1`) · 14/10/2026. Compatible con `frontend/src/domain/types.ts` de la Fase 3A (leído; no se modificó el frontend).

## 1. Capas: `layers/{año}.geojson`
GeoJSON `FeatureCollection` (WGS84, longitud/latitud, sin miembro `crs`). Un `Feature` por unidad censal.

| Aspecto | Valor |
|---|---|
| Geometría | `Polygon` o `MultiPolygon` válidos (GEOS), sin nulos ni vacíos |
| Orientación | Anillo **exterior horario**, huecos antihorarios (convención de d3-geo y de los shapefiles; **no** RFC 7946). El frontend 3A normaliza igualmente la orientación (`src/map/rewind.ts`) |
| Precisión | 4 decimales (~11 m) |
| `Feature.id` | Igual a `properties.id` |
| Nombre de la colección | `censo_{año}` |

Aristas: siguen paralelos y meridianos del original. En proyecciones esféricas (d3-geo) las aristas se interpolan por círculo máximo; los polígonos del Sector Antártico llegan al polo (lat −90°). Ver §5.

### Propiedades de cada Feature
| Propiedad | Tipo | Origen | Descripción |
|---|---|---|---|
| `id` | string | derivado | `{año}-{LINK_}` si `LINK_` es no vacío y único en la capa; si no, `{año}-{prov_cod}-{nombre-en-minúsculas-sin-acentos}` (con `-2`, `-3` si aún se repite). Único en toda la serie. **No es estable entre cortes** |
| `anio` | number | derivado | Año del corte |
| `nombre` | string | original `DEPTO` | Sin normalizar ni corregir. Algunos conservan abreviaturas o el signo «?» del autor |
| `prov_cod` | string | original `PROV_COD` | Código INDEC de **provincia ACTUAL** ("02"…"94") o "99" (convención del autor; sin provincia actual) |
| `prov_nombre_actual` | string \| null | derivado | Nombre de la provincia actual según el código. `null` para "99" |
| `link_original` | string | original `LINK_` | Tal como viene (puede estar vacío o repetido). Códigos de 5 dígitos: 2 de provincia + 3 de departamento, **sin** equivalencia entre cortes |
| `tipo_unidad` | string \| null | derivado | Solo en Capital Federal (prov. "02"), por el patrón del nombre: `seccion_o_circunscripcion_capital`, `distrito_escolar_capital`, `comuna_capital`. En el resto, `null`: no se infiere |
| `marco` | `"continental_o_proximo"` \| `"insular_o_antartico"` | derivado | `insular_o_antartico` si el nombre incluye «Malvinas» (excepto «Malvinas Argentinas», que es un partido bonaerense), «Atlántico Sur» o «Antártico». Regla por nombre; permite decidir cómo dibujar esas unidades |
| `flags` | string[] | derivado | Ver abajo |
| `terr1947` | string | original `TERR1947` | Solo en 1947: agrupa unidades por territorio de 1947 (código "99" = Zona Militar de Comodoro Rivadavia) |

`flags` posibles:
| Flag | Significado |
|---|---|
| `id_derivado` | `LINK_` vacío o repetido en el original; el `id` se derivó |
| `nombre_incierto_segun_autor` | El nombre original lleva «?» («San Bernardo?», 1895) |
| `poligono_aproximado_segun_autor` | El autor declara esa unidad como aproximada o artificial («Fronteras» 1869; «Zona Nacional Puerto La Plata» 1960) |
| `geometria_reparada_make_valid` | La geometría de salida se reparó explícitamente (registrado en `derived/validation/layer_AAAA.json`) |

No hay propiedades de «superficie», «ocupación», «control» ni «cambio».

## 2. `periods.json` (contrato 3A: `HistoricalPeriod[]`)
Diez períodos, `kind: "snapshot"`, `id: "corte-{año}"`, `summary: null`, `summaryStatus: "pending"`, `categories: ["administrative_jurisdiction"]`, `layerIds: ["division-censal-{año}"]`, `sourceIds: ["conicet-deptos-censales"]`, `uncertainty.level: "high"` con `kinds: [retrospective_reconstruction, nominal_not_effective, approximate_boundary]` y nota, `validation.status: "in_review"`.

**Integración con 3A:** el frontend ya tiene `corte-1869`, `corte-1895`, `corte-1914`, `corte-1947` y `corte-1960` (con seis capas «ranura» cada uno). Fusionar por `id` y **agregar** `layerIds`. **No existen en 3A** `corte-1970`, `corte-1980`, `corte-1991`, `corte-2001` ni `corte-2010`; hay que crearlos (se entregan listos) o integrar solo 1869–1960. 3A tiene además `actualidad` (referencia contemporánea del IGN).

## 3. `layers.json` (contrato 3A: `HistoricalLayer[]`)
Diez capas `division-censal-{año}`: `role: "historical"`, `category: "administrative_jurisdiction"`, `derivation: "retrospective_reconstruction"`, `dataStatus: "pending_validation"`, `geometry: {href: "geo/censos/{año}.geojson", kind: "polygon", dataDate}`, `defaultVisible: true`, `periodIds: ["corte-{año}"]`, y los campos `represents` / `doesNotRepresent` que enumeran lo que NO es.

**Nota de integración:** 3A modela una capa por categoría con una sola geometría (`jurisdicciones-administrativas`). Para cortes con geometría distinta cada uno se entrega **una capa por corte**. Opciones para 3A: (a) incorporarlas tal cual junto a la ranura; (b) hacer que la ranura apunte a la capa del corte seleccionado. Se copia `data/layers/*.geojson` a `frontend/public/data/geo/censos/`.
**Categoría:** `administrative_jurisdiction` es la única compatible del contrato, pero estas divisiones **no son jurisdicción formal**; por eso `derivation` y `uncertainty` lo explicitan y `viewer-metadata.json` las rotula «División estadística reconstruida · no es control ni jurisdicción». Se propone, si 3A lo desea, una categoría o rótulo propio (`statistical_division`); no se modifica el contrato.

## 4. `sources.json` y `viewer-metadata.json`
`sources.json` es `SourceReference[]` con una entrada (`conicet-deptos-censales`, `kind: cartographic`, `evidence: academic`, licencia `verified` con URL, atribución y condiciones). Mismo `id` que 3A ya usa como candidata.

`viewer-metadata.json`:
- `advertencias`: catálogo `código → {titulo, texto}` (17 entradas), sin relato histórico.
- `cortes[]`: por año, `tipoDivision`, `tituloVisible`, `etiquetaCorta`, `unidad` (nombres de los campos), `fuente`, `licencia`, `advertencias` (códigos aplicables) y `limitacionesTecnicas` (unidades excluidas, reparadas, número de unidades con diferencia de área > 5 %, componentes menores perdidos).

Advertencias esenciales en todos los cortes: `RECONSTRUCCION_RETROSPECTIVA`, `ESTADISTICA_NO_JURISDICCION`, `NO_CONTROL_EFECTIVO`, `NO_TERRITORIO_INDIGENA`, `NO_FRONTERA_DE_EPOCA`, `NO_PROVINCIAS_HISTORICAS`, `NO_EVIDENCIA_INCORPORACION`, `COMPARACION_SUPERFICIE_NO_VALIDADA`, `SIMPLIFICACION_WEB`, `ID_NO_ESTABLE_ENTRE_CORTES`, `CAPITAL_FEDERAL_SUBDIVISION`. Adicionales según el corte: `UNIDADES_NOMINALES_1869`, `INSULAR_Y_ANTARTICO`, `POLIGONO_APROXIMADO_AUTOR`, `NOMBRE_INCIERTO_AUTOR`, `UNIDAD_EXCLUIDA`, `CORRECCIONES_V2026`.

## 5. Usos permitidos y no permitidos
Permitido: dibujar las unidades con su nombre; ficha con fuente, licencia y advertencias; seleccionar por `id`; filtrar por `prov_cod`; mostrar la subdivisión de un corte a otro **con el aviso**.

**No hacer** (y no se genera):
- Presentar una capa como «el territorio argentino de {año}», «control del Estado», «territorios indígenas», «fronteras de época» o «provincias históricas».
- Comparar superficies entre cortes ni calcular «expansión». El contorno es el actual por construcción y el autor conserva bordes entre censos; las unidades cambian de criterio.
- Inferir correspondencias por nombre. Ejemplos de la serie: «Resistencia» (1914) y «Resistencia» (1947) no cubren lo mismo; «San Rafael» se subdivide en 1947 y 1960.
- Usar `prov_nombre_actual` como la jurisdicción de la época (en 1947 Chaco, Formosa, La Pampa, etc. no eran provincias).
- Tratar `LINK_`/`id` como identificador estable entre cortes.
- Usar la geometría web para mediciones o análisis topológico.

Notas de dibujo: (a) Malvinas, islas del Atlántico Sur y Sector Antártico están en el dataset por criterio del autor; el visor debe decidir su tratamiento (`marco`) y no leer su inclusión como administración efectiva; (b) el Sector Antártico llega al polo: conviene excluirlo del encuadre (`fitExtent` con las unidades `continental_o_proximo`) o usar una proyección que lo admita; (c) con proyecciones esféricas, los arcos entre vértices alejados se curvan; los polígonos grandes pueden requerir densificar.

## 6. Correspondencias: `derived/correspondences/{a}_{b}.json`
Entre cortes consecutivos. Estructura: `corte_anterior`, `corte_posterior`, `aviso`, `criterios`, `conteo_por_tipo`, `unidades_anterior`, `unidades_posterior`, `relaciones[]`.
Cada relación: `tipo_geometrico` ∈ {`coincidente`, `modificada`, `subdividida`, `fusionada`, `reorganizada`, `solo_anterior`, `solo_posterior`}, `anteriores[]` y `posteriores[]` (`id`, `nombre`, `prov_cod`, `area_km2`), `nombres_comunes`, `interseccion_km2`.

**Es una descripción geométrica** de cómo se superponen divisiones reconstruidas (sobre las geometrías originales, proyectadas a un Albers de área igual). **No** documenta decretos ni cambios jurídicos. Una unidad «coincidente» puede serlo por el método del autor, y una «subdividida» puede deberse a que el censo cambió de criterio. Texto de aviso incluido en cada archivo. Resumen: `derived/correspondences/summary.json`.

## 7. `integrity.json`
`files[]`: `path`, `kind` (`layer` | `metadata` | `derived_correspondence`), `bytes`, `gzip_bytes`, `sha256`; para capas, además `features`, `polygon_components`, `vertices`, `bbox`, `original_features`, `excluded_features`. `totales` y `original.zip_sha256`.

## 8. Cómo cambia el contrato
Cualquier cambio en propiedades o en el vocabulario de `flags` exige subir `schemaVersion` y actualizar `scripts/07_verify.py` (que lo comprueba).

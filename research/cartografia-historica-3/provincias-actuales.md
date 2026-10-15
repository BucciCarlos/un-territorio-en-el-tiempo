# Provincias actuales como capa de referencia

14/10/2026. Comparación de **Georef** (Jefatura de Gabinete; datos del IGN) con **Natural Earth 1:10m admin-1** para resaltar los límites provinciales actuales cuando el usuario explora censos. La capa candidata es **explícitamente contemporánea y está separada de la cartografía histórica**. No se integra. Script: `scripts/provincias_actuales.py`. Resultados: `muestras/provincias-actuales/`.

## 1. Recomendación
**Usar Georef** (`provincias.geojson`, 24 jurisdicciones) como capa de referencia, con la provincia 94 **separada en partes por tipo de territorio**. Natural Earth queda como alternativa de contexto internacional.

Razones, en orden de peso:
1. **Códigos.** El `id` de Georef (`02`, `06`, `94`…) es el código de provincia que usan INDEC y el IGN: permite unir sin ambigüedad con los datos de los censos. Natural Earth no trae esos códigos (solo ISO 3166-2: `AR-B`, etc.).
2. **Fuente oficial** y **Ciudad Autónoma de Buenos Aires bien medida**: 206 km² en Georef frente a 377 km² en Natural Earth (que incluye agua del Río de la Plata).
3. **Licencia clara** (CC BY 4.0, con condiciones propias de atribución; ver §4).
4. **Tamaño**: 615 kB para todo el país (GeoJSON simplificado, 83–829 vértices por provincia).
5. Trata Malvinas, Antártida e islas del Atlántico Sur **como la ley argentina** (parte de la provincia de Tierra del Fuego), lo que hay que **mostrar de forma explícita** (§3).

Lo que **no** hace mejor: es **más generalizada** (menos vértices) que Natural Earth en casi todas las provincias continentales; y tiene un defecto técnico (§2).

## 2. Comparación cartográfica
Metodología: se proyectó a Albers sudamericano (ESRI:102033); IoU = intersección/unión de áreas; Hausdorff = máxima distancia entre bordes. Para Tierra del Fuego se comparó solo la Isla Grande.

| Indicador | Resultado |
|---|---|
| IoU Georef vs Natural Earth (23 jurisdicciones continentales e insulares) | **0,94–0,99**; la excepción es CABA (0,54) por la diferencia de definición de costa |
| Diferencia de área | Entre −1,6 % y +2,4 % (mayores: San Luis +2,4 %, Córdoba +2,1 %, Misiones −1,6 %, Santiago del Estero −1,5 %) |
| Hausdorff entre bordes | 4–48 km (máximos: Santiago del Estero 47,8 km, Córdoba 44,5, San Juan 38,0, Mendoza 32,4, Santa Cruz 29,3). Ambas están generalizadas, no una sobre la otra |
| Vértices (Georef / Natural Earth) | Córdoba 114 / 287, Santiago del Estero 105 / 203, Santa Cruz 694 / 727, Buenos Aires 798 / 629, Corrientes 631 / 385 |
| Validez de la geometría | **Georef: 23 válidas y 1 inválida** (provincia 94: «Nested shells», 1 497 partes). Natural Earth: no se verificó pieza por pieza |

**Lectura.** A escala nacional (hasta 1:3 000 000) son indistinguibles. A escala provincial, ambas muestran bordes con tramos rectos por generalización (Córdoba y Santiago del Estero en Georef). **No son la fuente adecuada para medir** distancias o áreas con precisión; sí para **resaltar límites** en un mapa de lectura.

**Georef (provincia 94) está técnicamente inválida**; el script la repara con `make_valid`, la divide en polígonos individuales y descarta las 1 167 partes menores que 1 km².

## 3. Territorios disputados y Antártida
| | Georef | Natural Earth 5.1.1 |
|---|---|---|
| Malvinas, Georgias y Sandwich del Sur | Dentro de la provincia 94 | **Unidad aparte** (`Falkland Islands`, `FLK`, «U.K. / Unrecognized»); Georgias y Sandwich no aparecen en admin-1 de Argentina |
| Antártida Argentina | Dentro de la provincia 94 (1 114 965 km², sector 25°O–74°O al sur de 60°S, 224 partes) | **No incluida** |
| Tierra del Fuego | Isla Grande + Estados y otras (20 735 km²) más lo anterior (en total ≈ 1,15 M km²) | Solo la Isla Grande (21 076 km²) |
| Variante por punto de vista | No | Natural Earth ofrece variantes por país para **admin-0** (hay `ne_10m_admin_0_countries_arg.zip`); **en admin-1 la columna `FCLASS_AR` viene vacía**, de modo que no cambia el tratamiento |

**Consecuencias de diseño.**
- Si se pinta la provincia 94 de un solo color, **un polígono de 1,15 M km² domina el mapa** y distorsiona cualquier comparación por superficie. Por eso la capa candidata separa **cinco partes** (campo `parte`, `estatus_territorial`):
  | `parte` | Área | `estatus_territorial` |
  |---|---|---|
  | `isla_grande_isla_de_los_estados_y_otras` | 20 735 km² | `administrado_por_argentina` |
  | `islas_malvinas` | 11 923 km² | `reclamado_disputado` |
  | `islas_georgias_del_sur` | 3 532 km² | `reclamado_disputado` |
  | `islas_sandwich_del_sur` | 312 km² | `reclamado_disputado` |
  | `antartida_e_islas_antarticas` | 1 114 965 km² | `reclamado_suspendido_por_tratado` |
- **No se oculta ninguna.** Las partes `reclamado_*` se muestran con trama o contorno distinto y una nota (campo `nota_estatus`), y se pueden **apagar por defecto** en la vista de censos. Quien decida esto debe saber que **la elección es política y debe declararse**: omitirlas contradice la ley argentina que define la provincia (Ley 23.775 y sus modificaciones; **no leí el texto vigente**) y presentarlas como provincia común contradice la realidad administrativa.
- La cláusula de Georef de **no usar los datos «con fines que impliquen distorsión, tergiversación»** se cumple al **rotular** el estatus, no al borrar partes.
- El Antártida: el Tratado Antártico (1959) **suspende** las reclamaciones; el sector argentino se superpone con reclamos de Chile y del Reino Unido. Las clasificaciones de las partes son **mías** (por ubicación) y están marcadas como tales (`nota_estatus`); deben ser revisadas por quien decida la redacción final.
- Las Orcadas del Sur (60°35′S) caen en la parte `antartida_e_islas_antarticas` por latitud (<−60°), aunque no son «continente»: **a revisar**.

## 4. Licencia y procedencia
- **Georef: CC BY 4.0** («Toda la información publicada a través de Georef está disponible bajo los términos de la licencia CC BY 4.0»; https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia, leído hoy). La **página de descarga** que indicó la tarea no menciona licencia: está en la de condiciones de uso.
- **Condiciones adicionales** de la misma página: **atribución obligatoria** («Servicio Georef – argentina.gob.ar/georef» o enlace al sitio); **indicar modificaciones** si se redistribuye con cambios; respetar los límites de uso (10 consultas/s, 40/min, 2 000/h, 10 000/día para quienes no son de la Administración Pública Nacional); sin garantías; y no usar el servicio con fines de «distorsión, tergiversación o mal uso».
- **Origen:** «IGN: proveedor oficial de cartografía base y geometrías territoriales, incluyendo límites provinciales y departamentales» (https://www.argentina.gob.ar/georef/origen-de-los-datos). Cada *feature* trae `fuente: IGN`.
- **Riesgo residual (bajo):** los términos generales del IGN (fases previas) permiten modificar «siempre que su utilización no desnaturalice el sentido»; Georef los republica como CC BY 4.0. No se pudo confirmar que el IGN haya autorizado expresamente la sublicencia, aunque el organismo republicador es estatal. Si se quiere descartarlo, preguntar al IGN o usar la capa «Capas SIG» ya evaluada en `../cartografia-ign/`.
- **Descarga:** `https://apis.datos.gob.ar/georef/api/v2.0/provincias.geojson` redirige (302) a `http://181.209.30.107/files/latest/provincias.geojson`, **una IP por HTTP sin cifrar**. Está bien para una captura reproducible (SHA-256 `b0868520…95af5`), pero **no conviene depender de esa URL en producción**: se debe incluir una copia versionada.
- **Natural Earth:** dominio público (https://www.naturalearthdata.com/about/terms-of-use/; versión 5.1.1; no se volvió a verificar el texto hoy).

## 5. Capa candidata
`muestras/provincias-actuales/provincias-actuales-candidata.geojson` (443 kB; 24 provincias, con la 94 en 5 partes → 28 *features*; cumple `contrato-capas.md`).
Campos de cada *feature*: `id_capa`, `provincia_id`, `provincia`, `iso_3166_2`, `parte`, `estatus_territorial`, `nota_estatus` (si corresponde), `categoria = referencia_contemporanea`, `metodo`, `calidad_geometrica = generalizada_oficial`, `escala_maxima_recomendada = 1:3000000`, `estado_incorporacion = APTO_PARA_INTEGRACION_PROVISIONAL` (sujeto a aprobación y a la decisión de §3), `fecha_captura`, `fuente`, `licencia`, `atribucion`, `aviso`.
- La **atribución** y la **indicación de modificación** (reparación y división de la 94; descarte de partes < 1 km²) van en cada *feature*.
- **No** incluye datos de censos ni de ninguna fecha histórica.
- **No se integra**: queda pendiente la aprobación y la decisión de §3.

## 6. Pendientes
1. Decidir **cómo mostrar** las partes `reclamado_*` en la vista de censos (apagadas, rotuladas o en una capa aparte) y quién redacta la nota.
2. Revisar la clasificación de las partes (Orcadas del Sur, Isla de los Estados en `isla_grande…`).
3. Comparar con **Capas SIG del IGN** (ya evaluadas en fases previas) para elegir entre las dos fuentes oficiales.
4. Guardar una **copia versionada** del archivo de origen junto con su hash y fecha.
5. Verificar que los **códigos de provincia** coinciden con los de las bases censales que se usen (en este informe no se hizo la unión).

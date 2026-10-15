# Contrato editorial propuesto (v2) — Fase 5C

14/10/2026. Propuesta para integrar el contenido editorial con fechas con facetas, intervalos, localizadores, profundidad de lectura, lugares nombrados sin coordenadas, incertidumbre y narrativa en tres secciones. **No se modificó el frontend**: los archivos están en `research/revision-editorial/contrato/` y se verifican contra los contratos y validadores reales del frontend sin tocarlos.

## 1. Resumen

- Es un **delta aditivo y opcional** sobre tres contratos que el frontend ya tiene: `domain/types.ts` (3A), `domain/editorial.ts` (5D, que apareció mientras se trabajaba esta fase) y `narrative/editorial.ts` (5A). **No cambia `types.ts`.**
- Conserva los **nombres de campo en español del paquete 4C**, que es lo que lee `scripts/build-editorial.mjs`: un evento v2 tiene los mismos campos que uno de 4C más campos nuevos.
- De los diez cambios que pedía 4C, **cuatro ya estaban resueltos** (por 5D o por el diseño) y los demás se resuelven **sin tocar 3A**: ver §3.
- Comprobado: el contrato compila con el `tsc` del frontend y un evento v2 «sólido» es asignable a `EditorialEvent` (5D) y a `HistoricalEvent` (3A); los siete ejemplos pasan el **validador real de 3A** y el **validador real de 5D** con 0 incidencias; las reglas nuevas detectan 30 mutaciones inválidas; la ranura editorial de 5A recibe las piezas.
- **Nada se marca «validado».** «Corroborado» (`corroboracion.grado`) no es validación (`validation.status`).

## 2. Qué existe hoy y qué no cubre

| Contrato | Qué cubre | Qué no cubre |
|---|---|---|
| 3A `HistoricalEvent` | Fecha de acto y de efecto; ubicación documentada o `unlocated`; incertidumbre con tipos fijos | Sanción, promulgación, vigencia e implementación por separado; intervalos; qué pasaje respalda qué |
| 5D `EventEditorial` / `DateFacet` / `SourceLink` | Explicación, actores, `fechas` (un `Record`), fuentes con localizador, ubicación como texto, qué no permite concluir | Varios hitos de una misma faceta; discrepancia con alternativas; profundidad de lectura; incidencias; sensibilidad; estado distinto de «sólida» |
| 5D `GrandPeriod.relato` | Una lista de textos | Tres secciones con sus fuentes |
| 5A `EditorialBeat` | Pieza con título, párrafos, fuentes y validación | (es la ranura de destino) |

## 3. Los diez cambios de la Fase 4C

| # (4C) | Pedía | Resolución en v2 |
|---|---|---|
| 1 | `dateFacets` e intervalo | **C-01** y **C-02**: `DateFacetV2` (hito, alternativas, extremos) y `hitos[]` para facetas repetidas; el intervalo es `fechas.intervalo` con `AAAA/AAAA` |
| 2 | `details`, `actors`, `tags` | **Ya resuelto en 5D** (`explicacionAmpliada`, `actores`, `categoriaHecho`) |
| 3 | `sourceLinks` con localizador | **Ya resuelto en 5D** (`fuentes`); **C-03** agrega `lectura` y `rol` |
| 4 | `EventLocation` con `named_place` | **C-04**: `editorial.ubicacion.lugares[]`. **No se toca `HistoricalEvent.location`**: agregar una variante a la unión de 3A rompería los componentes que la tratan como «documentada o no» |
| 5 | `readingDepth` y `citation` en fuentes | **C-05**: `SourceEditorialV2` |
| 6 | Nuevos `UncertaintyKind` | **C-06**: `detalleIncertidumbre[]`, sin tocar el vocabulario de 3A |
| 7 | `narrative` y `eventIds` en períodos | **C-07**: `narrativa` estructurada (se conserva `narrative` de 4C, porque el constructor de 5D lo lee) |
| 8 | Períodos para 1861–1914 | **Resuelto por 5D**: los «grandes períodos» (`grandPeriodId`) |
| 9 | `evidenceGrade` | **C-09**: `corroboracion`, `incidencias` y `estado` ampliado a `condicionada` |
| 10 | `nature` ampliada | **No requiere cambio**: `categoriaHecho` (4C/5D) ya lo cubre; se propone cerrar su vocabulario |
| — | (nuevo) Sensibilidad y consulta | **C-10** |
| — | (nuevo) Licencias NC-ND y NC-SA | **C-11** (decisión D-05, no de código) |
| — | (nuevo) Reglas entre campos | **C-12**: `validateEditorialV2.ts` |

## 4. El delta

Los tipos están en `contrato/editorial.v2.types.ts`; la forma estática, en `contrato/editorial.v2.schema.json`; las reglas, en `contrato/validateEditorialV2.ts`. Los fragmentos de abajo son salidas reales de `ejemplos/`.

**C-01 · `DateFacetV2`.** Extiende `DateFacet` de 5D: `fecha` admite además el intervalo `AAAA/AAAA`; `estado` pasa a un vocabulario cerrado de ocho valores; se agregan `hito`, `alternativas` y `extremos`. Una discrepancia no se esconde: se registra con sus alternativas.
```json
"acto": { "fecha": "1878-10", "tipo": "acto", "estado": "discrepancia_entre_fuentes", "fuente": "ley-947-1878-rn", "hito": "sanción",
  "alternativas": [
    { "fecha": "1878-10-04", "fuente": "ley-947-1878-rn", "base": "Línea «Dada en la Sala de Sesiones… a 4 de Octubre de 1878»…" },
    { "fecha": "1878-10-05", "fuente": "ley-947-1878",    "base": "Encabezado «Buenos Aires, octubre 5 de 1878»…" } ] }
```
Correspondencia con los doce valores de `estado` de 4C: `verificada` → `verificada_primaria`; `verificada_en_transcripcion` → `verificada_transcripcion`; `verificada_en_expediente` → `verificada_institucional` (o `_primaria` si se leyó el documento); `verificada_en_titulo`, `verificada_en_resumen_y_texto` y `verificada_en_ruffini` → `verificada_academica`; `fuente_secundaria` → `solo_secundaria`; `discrepancia_en_la_fuente` y `verificada_con_diferencia_de_un_dia` → `discrepancia_entre_fuentes`; `no_verificada` → `no_encontrada` (**no significa que no exista**); `no_aplica` → `no_aplica`; `parcial` → un `hito` de implementación.

**C-02 · `hitos[]`.** Un `Record` no admite dos «implementaciones». Cada hito lleva `faceta` y `hito`; la combinación es única (`v2-fecha-duplicada`).
```json
{ "fecha": "1953-06-04", "tipo": "implementacion", "estado": "verificada_academica", "fuente": "leoni-1996",
  "hito": "asunción de las primeras autoridades electas (Chaco)", "faceta": "implementacion" }
```

**C-03 · `SourceLinkV2`.** `lectura` (texto completo, parcial, resumen, resumen de herramienta, solo cita) y `rol` (texto primario, apoyo académico, metadato institucional, contexto, contraste, autoría indígena, autoría indígena mediada). Regla: un enlace no puede declarar más lectura que su fuente (`v2-lectura`).
```json
{ "sourceId": "ratto-2011", "locator": "pp. 173 y 176 (y nota 10)", "soporta": "la misma cifra, la fuerza de la coalición y el legajo de archivo citado",
  "lectura": "parcial", "rol": "apoyo_academico" }
```
Los localizadores citados se comprueban con `scripts/check_locators.py` (117 pasajes, frase y página impresa).

**C-04 · `ubicacion.lugares[]`.** Un lugar que una fuente nombra pero no tiene coordenadas. `coordenadasPendientes` es siempre `true` y se declara qué haría falta para ubicarlo; ni el esquema ni las reglas admiten coordenadas.
```json
"ubicacion": { "estado": "lugar_nombrado_sin_coordenadas", "coordenadas": null, "lugarDocumentado": "Salinas Grandes",
  "lugares": [ { "nombre": "Salinas Grandes", "funcion": "sitio_del_hecho", "coordenadasPendientes": true, "requisitoParaUbicar": "Una fuente de coordenadas con licencia verificada…" } ] }
```

**C-05 · `SourceEditorialV2`.** Formaliza el bloque `editorial` de las fuentes de 4C: `cita`, `lectura`, `lecturaDetalle`, `autoria`, `grupoIndependencia`, `licenciaObra` (la licencia de la **obra**, distinta de la licencia con que el atlas la usa), `usoEnAtlas` y `canalDeAcceso`.

**C-06 · `detalleIncertidumbre[]`.** `lectura_limitada`, `discrepancia_de_fechas`, `fuente_indirecta`: lo que `UncertaintyKind` de 3A no puede decir. Regla: una discrepancia declarada exige la incidencia correspondiente.

**C-07 · `narrativa` en tres secciones.** `contexto` (puede ser `null`), `queMuestraLaFuente` y `queNoPermiteConcluir`, cada una con párrafos, fuentes y estado. `narrative` (strings de 4C) se conserva y debe coincidir (`v2-narrativa`). `toEditorialBeats(periodo)` produce hasta tres piezas `EditorialBeat` por período (`<id>:contexto`, `:mapa`, `:limites`), hereda la validación del período (nunca «validado») y solo cita las fuentes de su sección.
```json
"narrativa": { "contexto": { "parrafos": ["La Real Ordenanza de Intendentes, dada en El Pardo el 28 de enero de 1782…"],
    "fuentes": [ { "sourceId": "comadran-ruiz", "locator": "apartados IV y V", "soporta": "…", "lectura": "parcial", "rol": "apoyo_academico" } ], "estado": "drafted" },
  "queMuestraLaFuente": { "…": "…" }, "queNoPermiteConcluir": { "…": "…" } }
```

**C-08 · Períodos 1861–1914.** Resuelto por los grandes períodos de 5D; no hace falta crear períodos nuevos.

**C-09 · `corroboracion`, `incidencias`, `estado`.**
- `estado` admite `solida | condicionada` (5D solo conoce `solida`; los condicionados siguen retenidos en `excluded`). `estado` y `corroboracion.grado` deben coincidir.
- `corroborado` exige **un texto primario leído** o **dos grupos de investigación independientes** con lectura de los pasajes (`grupoIndependencia` de cada fuente) y **ninguna incidencia bloqueante sin resolver**; `condicionado` exige `reservas`.
- `incidencias[]` registra cada contradicción con su clase: `aparente_resuelta`, `real` o `abierta`, las fuentes y la decisión pendiente (`D-NN`).
```json
"incidencias": [ { "id": "diaguita-cierre", "tipo": "discrepancia_de_fechas", "estado": "real",
  "resumen": "Los autores leídos cierran el alzamiento en 1637, 1640 o 1643…", "fuentes": ["ferrari-boixados-2022","giudicelli-2018","montes-1998"],
  "bloqueaCorroboracion": false, "decision": "D-04" } ]
```

**C-10 · `sensibilidad`.** `contenidoIndigena`, `consulta` y `notasTerminologia`. La consulta **nunca se da por realizada por defecto**: `realizada` exige `registro` (quién, cuándo, referencia) (`v2-consulta`); un hecho con contenido indígena sin fuente de autoría indígena debe llevar la incidencia `falta_de_fuente` (`v2-voz`). Los ejemplos están todos en `no_iniciada`.

**C-11 · Licencias NC-ND y NC-SA (decisión, no código).** El validador 3A rechaza cualquier fuente con «by-nc-nd» aunque solo se cite (comprobado con Iglesias y Moralejo, 2022). El contrato v2 separa `licenciaObra` de la licencia de uso, pero **no se debe usar esa separación para esquivar el validador sin criterio jurídico**: ver D-05.

**C-12 · Reglas.** `validateEditorialV2.ts` agrega las comprobaciones de la tabla siguiente y reutiliza `IntegrityIssue` de 3A.

## 5. Reglas v2

| Código | Qué impide |
|---|---|
| `v2-validated` | Un acontecimiento o período «validado» sin revisión humana registrada |
| `v2-fecha-estado`, `-fuente`, `-formato`, `-duplicada`, `-alternativas` | Faceta con fecha y estado «no encontrada»; fecha sin fuente o con fuente inexistente; formato no ISO; faceta repetida sin hito; discrepancia sin dos alternativas con su base |
| `v2-acto` | Falta de «acto» o año/mes/día distinto de `actDate` |
| `v2-intervalo` | Intervalo invertido; extremos divergentes sin dos alternativas ni incidencia |
| `v2-fuentes`, `v2-lectura` | Fuente sin enlace con localizador; enlace a fuente ajena; lectura mayor que la de la fuente |
| `v2-corroboracion` | Corroborado sin texto primario ni dos grupos independientes; con incidencia bloqueante; estado y grado que no coinciden; condicionado sin reservas |
| `v2-consulta`, `v2-voz` | Consulta realizada sin registro; contenido indígena sin fuente de voz ni incidencia |
| `v2-incertidumbre` | Discrepancia o lectura limitada declaradas sin respaldo |
| `v2-ubicacion`, `v2-relacion` | Coordenadas; lugar sin `coordenadasPendientes: true`; relación con una geometría |
| `v2-vocabulario` | «vacío», «desierto», «indios bárbaros» y «mataco» fuera de comillas «…» |
| `v2-restringido` | Marcadores restringidos (p. ej. el nombre de la base de capas con licencia NC-ND) en cualquier texto |
| `v2-narrativa`, `v2-beats`, `v2-periodo-evento` | Narrativa incompleta, sin fuentes, desalineada con `narrative`; corte censal que no aclara que no muestra control; piezas con id repetido |
| `v2-licencia` | Reproducir texto o reutilizar datos sin licencia de la obra verificada |

## 6. Cómo se verificó

`bash research/revision-editorial/scripts/run_all.sh` ejecuta, sin modificar el frontend:

1. **117 localizadores** (frase y página impresa) contra las copias de `muestras/`.
2. **Esquema**: las enumeraciones del TypeScript y del JSON Schema coinciden; los ejemplos y el inventario lo cumplen; **20 mutaciones** inválidas son rechazadas.
3. **Tipos**: `tsc` del frontend compila el contrato; un `SolidEventV2` es `EditorialEvent` y `HistoricalEvent`; un evento `condicionada` **no** lo es (`@ts-expect-error`).
4. **Validador real de 3A** sobre los datos actuales + los siete acontecimientos + cuatro períodos + 29 fuentes: **0 incidencias**; rechaza la fuente NC-ND y el «validado» sin licencia.
5. **Validador real de 5D** sobre el paquete editorial actual con los seis acontecimientos revisados/promovidos (14 en total): **0 incidencias**; retiene el condicionado (`ed-estado`); detecta que `excluded.json` debe actualizarse (`ed-excluded`); rechaza la licencia restringida. La línea de base (paquete 5D sin cambios) también da 0.
6. **Reglas v2**: 0 incidencias sobre los ejemplos; **30 mutaciones** son detectadas con el código esperado.
7. **Ranura de 5A**: `toEditorialBeats` genera 12 piezas para 4 períodos; `buildNarrative` las coloca en los pasos de sus períodos (`ejemplos/beats.example.json`).

**Límites.** Nada de esto detecta un dato histórico falso pero bien formado: lo que sostiene el contenido es la lectura de las fuentes (`verificacion-hechos.md`) y la revisión humana. Los validadores del frontend son los de la fecha de esta fase (se imprimen sus huellas en cada ejecución); si 5D cambia, hay que volver a correr.

## 7. Cómo se integraría (no se hizo)

1. **Decisiones** D-01 (estrategia con la fase 5D en curso) y D-12 (promover los cuatro corroborados).
2. **Contenido**: reemplazar el paquete 4C por una revisión que use los campos v2 (los siete ejemplos son el modelo; los otros ocho sólidos faltan por re-verificar y migrar). Hasta entonces `research/contenido-editorial/` no se toca porque 5D lo lee.
3. **Frontend (5D)**: ampliar `domain/editorial.ts` con los tipos v2 (todo opcional); adaptar `build-editorial.mjs` (hoy falla si no hay exactamente 10 sólidos y 5 condicionados y arma los relatos por oraciones: el período `gp-4` ya muestra un texto cortado); llamar a `validateEditorialV2` además de `validateEditorial`; mostrar incidencias, lugares nombrados y las tres secciones. **3A (`types.ts`, `validate.ts`) no cambia.**
4. **Revisión humana y consulta** antes de cualquier cambio de estado.

## 8. Qué no hace este contrato

No ubica nada en el mapa, no valida contenido, no resuelve licencias (D-05), no decide denominaciones (D-08), no sustituye la consulta con organizaciones indígenas (D-13) ni la revisión jurídica de Malvinas y la Antártida (D-11).

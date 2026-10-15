# Contrato editorial v2 (consolidación 5H)

14/10/2026. Es el contrato que la Fase 5C **propuso** (`research/revision-editorial/contrato-editorial-propuesto.md`), implementado sobre datos reales en este paquete y ampliado con lo que pidió 5H. Sigue siendo un **delta aditivo y opcional** sobre los contratos que el frontend ya tiene; **no modifica `frontend/src/domain/types.ts`** ni ningún archivo del frontend.

Archivos: `contrato/editorial.v2.types.ts` (tipos), `contrato/editorial.v2.schema.json` (forma estática), `contrato/validateEditorialV2.ts` (reglas entre campos), `contrato/typecheck.fixture.ts` (compatibilidad de tipos).

## 1. Qué hereda y qué agrega

| De 5C (ya probado) | Agregado en 5H |
|---|---|
| Facetas de fecha (`fechas`, `hitos`), `alternativas`, intervalos `AAAA/AAAA` con `extremos` | `estadoEditorial`: cinco estados separados (§3) |
| `fuentes` con localizador, `lectura` y `rol` | `consecuencias`: solo con fuente |
| `corroboracion`, `incidencias` (aparente / real / abierta), `sensibilidad`, `detalleIncertidumbre` | `trazabilidad` con 4C: enlaces conservados o retirados con motivo, erratas aplicadas |
| `ubicacion.lugares` (lugar nombrado, `coordenadasPendientes: true`) | `usos` A–E y `revisionJuridica` en cada fuente (§4) |
| `narrativa` en tres secciones y `toEditorialBeats` | `narrativa.contexto.retenidos`: párrafos que dependen de un hecho retenido, guardados aparte |
| Reglas `v2-*` | `canalDeAcceso: no_registrado`; `candidatoProvisional`; reglas críticas `v2-5c-*`, `v2-descartada`, `v2-retenido`, `v2-geometria`, `v2-trazabilidad` |

## 2. Cómo se mapea al frontend actual

| Contrato del frontend | Cómo lo cumple un registro v2 |
|---|---|
| 3A `HistoricalEvent` (`types.ts`) | Mismos campos que 4C (`id`, `title`, `actDate`, `nature`, `periodIds`, `summary`, `location: unlocated`, `sourceIds`, `uncertainty`, `validation: pending`…). Las fechas con mes usan `precision: year` + `month` + `label` (no existe la precisión «mes» en 3A: no se cambió). Los campos nuevos viven dentro de `editorial` |
| 3A `HistoricalPeriod` | Mismos campos que 4C; `narrative` (strings de 4C) se conserva y debe coincidir con `narrativa` |
| 3A `SourceReference` | `license` describe el **uso** que el atlas hace de la fuente; la licencia de la obra va en `editorial.licenciaObra` (§4) |
| 5D `EditorialEvent` / `EventEditorial` | Un registro v2 es un `EditorialEvent`: `estado: 'solida'`, `grandPeriodId`, `provisional: true`, `reviewStatus: 'en_revision'`, `cartographicRelation: none`. Se comprueba con `tsc` (`SolidEventV2` es asignable; uno `condicionada` no) |
| 5D `ExcludedPackage` | `excluded.review.json` conserva `note`, `conditioned[{id,title,date,motivo}]`, `excludedCandidates[{title,motivo}]` y agrega `faltante`, `registro`, `motivo4C` y `afirmacionesDescartadas` |
| 5D `GrandPeriod` | Cada acontecimiento declara su `grandPeriodId` (gp-1…gp-7) con la asignación del constructor de 5D |
| 5A `EditorialBeat` | `toEditorialBeats(período)` genera hasta tres piezas por período (`<id>:contexto`, `:mapa`, `:limites`); hereda la validación del período (nunca `validated`); los párrafos retenidos no se convierten en piezas |

## 3. Estado editorial: cinco cosas distintas

```json
"estadoEditorial": {
  "corroboracionDocumental": "corroborada",
  "revisionEditorialHumana": "pendiente",
  "revisionHistoricaEspecializada": "pendiente",
  "autorizacionCartografica": "sin_cartografia",
  "autorizacionDerechos": "pendiente",
  "publicacion": "no_publicado"
}
```
- `corroboracionDocumental` sale de la lectura de fuentes (`corroborada` | `condicionada`) y debe coincidir con `corroboracion.grado` y con `estado`.
- Cualquier revisión distinta de `pendiente` **exige un `registro`** (quién, cuándo, referencia): la regla `v2-estado-editorial` lo impide en caso contrario. Hoy no hay ningún registro.
- `autorizacionCartografica = sin_cartografia` si y solo si `cartographicRelation.status = none`; `autorizacionDerechos` no puede ser `autorizada` sin revisión jurídica registrada; en 5H `publicacion` es siempre `no_publicado`.
- `candidatoProvisional = true` solo para los cuatro hechos que eran condicionados en 4C y se promueven (Gran Alzamiento Diaguita, Ley 947, Ley 14.037, Ley 23.775). **No significa aprobado.**
- `validation.status` sigue `pending` en los 14 acontecimientos y los 15 períodos; la regla `v2-validated` lo impide en otro caso.

## 4. Fuentes: usos A–E y licencia de la obra

Cada fuente declara `usos` (A referencia bibliográfica, B información factual, C cita textual breve, D reproducción de contenido protegido, E transformación o redistribución de mapas o imágenes) y `revisionJuridica`. Detalle y casos en `licencias-y-citas.md`. Reglas clave:
- Toda fuente registrada es, como mínimo, A.
- Una licencia NC-ND **no bloquea A ni B** (regla `v2-licencia-nd` solo exige documentarla); impide D y E, y la obra no puede ser respaldo de un hecho (`v2-nd-respaldo`).
- Una obra con licencia restrictiva o sin licencia verificada no puede reproducirse (`v2-usos`); ningún uso E está autorizado.
- `license.name`, `id`, `title` y `url` no pueden contener marcadores que el validador 3A rechaza (`v2-compat-3a`): la licencia de la obra va en `licenciaObra`.

## 5. Consecuencias, lugares y relación con la cartografía

- **`consecuencias[]`** (políticas, territoriales, indígenas): se registran solo cuando hay una fuente leída que las afirma, con su localizador; una consecuencia sin fuente es un error (`v2-consecuencia`). Hay 6 acontecimientos con consecuencias documentadas; los demás no las tienen registradas porque 4C no las documentó (no se inventó ninguna). La Ley 947 declara expresamente que no se documentan consecuencias.
- **`ubicacion.lugares[]`**: lugares que una fuente nombra, sin coordenadas (`coordenadasPendientes: true`) y con lo que haría falta para ubicarlos. Ningún JSON del paquete contiene coordenadas, polígonos ni GeoJSON (`v2-geometria`; comprobado también sobre el texto serializado).
- **Relación con la cartografía**: `cartographicRelation = none` en los 14: no hay una relación acreditada con ninguna geometría. Compartir año con un corte censal no establece relación.

## 6. Fechas, intervalos y alternativas (los casos del paquete)

| Caso | Cómo se representa |
|---|---|
| Gran Alzamiento Diaguita | `fechas.acto` = 1630 (inicio); `fechas.intervalo` = `1630/1643` con `extremos: divergentes` y tres alternativas (1630/1637, 1630/1640, 1630/1643, cada una con su autor); sin fecha única de cierre |
| Ley 947 | `fechas.acto` = `1878-10` en discrepancia, con las alternativas `1878-10-04` y `1878-10-05` (dos transcripciones); `actDate` sin día |
| Ley 14.037 | Sanción `1951-07-20`, promulgación `1951-08-08`, publicación `1951-08-10`, y los hitos de implementación (convencionales 1951-11-11, constitución 1951-12-21, elecciones 1953-04-12, asunción 1953-06-04) |
| Ley 23.775 | Sanción `1990-04-26`, **promulgación parcial** `1990-05-10`, publicación `1990-05-15`, hitos de implementación; la incidencia `ley23775-veto` registra el párrafo observado |
| Ordenanza de 1782 | `fechas.acto` = `1782-01-28`; la Real Orden de 1783 es un hito de «acto» distinto (`1783-08-05`) y la entrada en vigencia, otro (`1783-11-25`) |
| Pacto de Flores | `fechas.acto` = `1859-11` en discrepancia con las alternativas `1859-11-10` (colofón) y `1859-11-11` (textos de 1860); la hipótesis de «firma y ratificación» queda como nota, no como fecha |

## 7. Reglas de verificación

Además de las de 5C (`v2-fecha-*`, `v2-acto`, `v2-intervalo`, `v2-fuentes`, `v2-lectura`, `v2-corroboracion`, `v2-consulta`, `v2-voz`, `v2-incertidumbre`, `v2-ubicacion`, `v2-relacion`, `v2-vocabulario`, `v2-restringido`, `v2-narrativa`, `v2-beats`, `v2-validated`):

| Código | Qué impide |
|---|---|
| `v2-5c-alzamiento`, `-ley947`, `-ley14037`, `-ley23775`, `-ordenanza`, `-flores` | Deshacer una corrección crítica de 5C (cierre único del alzamiento; fecha firme de la Ley 947; sanción, promulgación e implementación confundidas; límites observados como ley; Ordenanza y Real Orden mezcladas; discrepancia de Flores resuelta) |
| `v2-descartada` | Reaparición de una afirmación descartada por 5C (E-01 a E-08): «remover» atribuido a la ley, «sancionada el 5 de octubre», sanción el 21 de julio, la ley como autora de los nombres de las provincias, el párrafo de límites de la Ley 23.775, «Real Cédula del 5 de agosto» sin aclarar |
| `v2-retenido` | Salinas Grandes entre los acontecimientos, listado por un período o nombrado en un texto mostrable |
| `v2-estado-editorial` | Una revisión, una autorización o una publicación sin registro, o incoherentes con la corroboración |
| `v2-trazabilidad` | Enlace de 4C perdido sin motivo; id o estado distinto del original |
| `v2-consecuencia` | Consecuencia sin fuente |
| `v2-usos`, `v2-licencia-nd`, `v2-nd-respaldo`, `v2-compat-3a` | Ver §4 |
| `v2-geometria` | Coordenadas, geometrías o GeoJSON |
| `v2-legacy` | «art.»/«arts.» en el texto heredado (un divisor de oraciones lo cortaría) |
| `v2-id` | Id repetido |

## 8. Verificación

`bash research/contenido-editorial-v2/scripts/run_all.sh` (detalle en `FASE5H.md`): integridad (61 comprobaciones), tipos, validadores reales de 3A y 5D, reglas v2, **56 pruebas negativas** y simulación del constructor de 5D. Ninguna detecta un dato histórico falso pero bien formado: lo sostienen la lectura de las fuentes y la revisión humana.

## 9. Qué no hace este contrato

No valida contenido, no autoriza cartografía ni derechos, no resuelve las decisiones de 5C (D-01 a D-16) y no sustituye la consulta con organizaciones indígenas ni la revisión jurídica de Malvinas, Antártida y licencias.

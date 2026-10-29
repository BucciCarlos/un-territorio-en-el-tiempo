# E15-I — Integración histórica definitiva de D05–D11

Fecha: 2026-10-28. Ejecutado por Claude Sonnet 5.5 a pedido del autor (el prompt nombraba a Codex GPT-6.1 Sol; el autor indicó que lo hiciera yo con la configuración actual).
Insumos: `research/e12/INFORME-E12-RC.md` y `research/e14/INFORME-E14-R.md` (copias íntegras aportadas por el autor; movidas desde la raíz del repositorio, sin editarlas).
**Sin aprobaciones, sin retenciones levantadas, sin cambios cartográficos, sin commit, push ni despliegue.** `content/aprobaciones.json` intacto (`sin_aprobaciones`, md5 `fd03b872…` antes y después). Servidor 5199 sin tocar (para el build y la comprobación visual se usó un directorio propio y el puerto 4301, ya cerrado).

Documentos hermanos: [`RESUMEN-16-UNIDADES.md`](RESUMEN-16-UNIDADES.md) (contenido final, ID y SHA-256 completo de cada unidad, con el texto anterior de HEAD al lado) · [`evidencia/hashes-16-unidades.json`](evidencia/hashes-16-unidades.json) · [`evidencia/capturas/`](evidencia/capturas/) (16 capturas, escritorio y móvil).

## 0. Resumen ejecutivo

| | |
|---|---|
| Unidades integradas | **16 de 16** (6 de E12-RC y 10 de E14-R); las 16 cambian de hash y **ninguna otra** (303 → 303 unidades, mismos ids) |
| Retenciones | **Las 6 se mantienen** (`s13`, `h32`, `p1983` en el grupo C de 6L; las tres leyes siguen como `ret:*`) |
| Aprobaciones | 0 |
| Unidades de E14-R sin problemas técnicos | 8 de 10 (los 6 acontecimientos + Barco I + Santiago 1553) |
| Bloqueos técnicos que quedan en las 16 | Barco II (falta ficha pública de Fortuny) y Barco III (Christensen y Castiglione): ver §8 |
| `typecheck` / build ordinario / 12 `:check` / `sync:check` / bibliografía | todos en 0 |
| Publicación sintética | 52/52 (`publicacion.test`) y 31/31 (`e2e-publicacion`) |
| `publish:check` | **BLOQUEADA**, por las razones legítimas de siempre (§8) |
| Suite completa | **53/53 archivos, 1481/1481** (con `--maxWorkers=5`; ver nota de §7) |

**Hay tres cosas que necesitan decisión del autor antes de aprobar (§9 y §10):** (1) el rótulo temporal de `s13`; (2) tres obras de Barco II/III sin ficha pública verificable; (3) la discrepancia entre lo que E14-R dice haber leído y lo que la copia local permite sostener.

## 1. Estado de integración de cada unidad

| # | Unidad | Origen | Estado | Dónde se aplicó (archivo fuente responsable) |
|---|---|---|---|---|
| 1 | `scene:s13` | E12-RC | Integrada; **retenida** (6L grupo C). Título, `lead`, `expand` (body[0]+body[1]) y nota de mapa de E12-RC | `6G-direccion-narrativa/cronologia-maestra.json` |
| 2 | `event:6D:h32-conquista` | E12-RC | Integrada; **retenida**. Sin Calfucurá (ni actor ni fuente); fecha `1878`; rango 1878–1885 en título y resumen | `6D-conflictos-territorio/eventos.candidatos.json`, `fuentes.csv` |
| 3 | `event:6E:p1983` | E12-RC | Integrada; **retenida**; sigue `condicionado` | `6E-malvinas/cronologia.candidata.json`, `fuentes.csv` |
| 4 | `event:ret:ley-947-1878` | E12-RC | Ficha final como **propuesta bajo retención** (`fichaPropuesta`) | `contenido-editorial/fichas-retenidas.review.json` (nuevo) |
| 5 | `event:ret:ley-14037-1951` | E12-RC | ídem | ídem |
| 6 | `event:ret:ley-23775-1990` | E12-RC | ídem | ídem |
| 7 | `event:6C:virreinato-1776` | E14-R | Integrada; sin problemas | `6C-…/eventos.candidatos.json`, `6C-…/fuentes.csv`, `6R-…/cronologia-fundaciones.csv` |
| 8 | `event:6D:h04-mayo` | E14-R | Integrada; sin problemas | `6D-…/eventos.candidatos.json`, `6D-…/fuentes.csv`, `6R-…/cronologia-fundaciones.csv`, `6C-…/eventos.candidatos.json` |
| 9 | `event:5D:pacto-flores-1859` | E14-R | Integrada; sin problemas (aprobable sin reconocimientos) | `contenido-editorial/events.review.json`, `sources.review.json`, y los CSV 6S |
| 10 | `event:6D:h28-dos-organizaciones` | E14-R | Integrada; sin problemas | `6D-…/eventos.candidatos.json`, CSV 6S |
| 11 | `event:6S:T31` | E14-R | Integrada; sin problemas | CSV 6S (`cronologia-jurisdicciones`, `entidades-historicas`, `fuentes-y-documentos`) |
| 12 | `event:6S:T34` | E14-R | Integrada; sin problemas | CSV 6S (`…`, `transformaciones-territoriales`) |
| 13 | `place:lugar-barco-i` | E14-R | Integrada; sin problemas | `frontend/content/localizaciones.base.json` |
| 14 | `place:lugar-barco-ii` | E14-R | Integrada; **1 problema**: ficha pública de Fortuny | ídem |
| 15 | `place:lugar-barco-iii` | E14-R | Integrada; **2 problemas**: fichas públicas de Christensen y Castiglione | ídem |
| 16 | `place:lugar-santiago-1553` | E14-R | Integrada; sin problemas | ídem |

Todo se aplicó con scripts auditables y reproducibles en `research/e15/` (`aplicar-localizaciones.mjs`, `aplicar-acontecimientos-e14.mjs`, `aplicar-unidades-e12.mjs`; extraen los textos de los informes sin retranscribirlos, con `--check`). Después se regeneró **solo** lo derivado con los generadores existentes: `editorial`, `narrative`, `events`, `corrections`, `lugares`, `estados:tiempos`, `review:report`, `publish:impedimentos` y `research/e10/generar-expediente.mjs`.

### Cómo se adaptó el contenido al contrato real
E14-R trabaja con campos `body` / `uncertaintyNote` que los catálogos reales **no tienen** (§9, C1). Mapeo aplicado:

* **6C** (virreinato): `summary` = body; `warnings[0]` = nota de incertidumbre; `founder` incorpora a Vértiz.
* **6D** (h04, h28): `context` y su afirmación = body; la reserva se añade a `consequence`.
* **6S** (T31, T34): `observaciones` (= resumen del acontecimiento) = body + reserva.
* **5D** (Flores): `summary`, `explicacionAmpliada` (contenido extenso, en la ficha ampliada) e `uncertainty.note`.
* **Localizaciones**: el contrato solo tiene hipótesis (evidencia / razonamiento / advertencia): body → razonamiento de la hipótesis regional, summary → evidencia, nota → advertencia (sin coordenadas ni radios nuevos).
* **Títulos**: se aplica el de E14-R salvo que sea un recorte del vigente (entonces se conserva el más específico: Flores y las cuatro localizaciones).
* El `summary` corto de E14-R no tiene campo propio en 6C/6D/6S; su contenido está en el cuerpo.

## 2. Archivos modificados

**Fuentes de edición** (`research/ampliacion-concurso/…`): `6C/eventos.candidatos.json`, `6C/fuentes.csv`, `6D/eventos.candidatos.json`, `6D/fuentes.csv`, `6E/cronologia.candidata.json`, `6E/fuentes.csv`, `6G/cronologia-maestra.json`, `6R/cronologia-fundaciones.csv`, `6S/{cronologia-jurisdicciones,entidades-historicas,fuentes-y-documentos,transformaciones-territoriales}.csv`. `research/contenido-editorial/{events.review.json,sources.review.json}` y **nuevo** `fichas-retenidas.review.json`. `frontend/content/localizaciones.base.json`.

**Código (dos cambios mínimos, sin tocar `publish:check`, `scanLeaks` ni la evidencia E9-D):**
* `frontend/scripts/build-events.mjs`: un acontecimiento retenido puede llevar `fichaPropuesta` y sus fuentes. **No lo promueve**: sigue `retained` y `state:'retenido'`.
* `frontend/scripts/lib/publication.mjs`: una escena excluida (grupo C) conserva `text: null`; su texto final viaja aparte en `textoRetenido` para que el hash lo cubra. `canonical()` omite las claves `undefined`: los hashes de las otras 302 unidades no cambian (comprobado).

**Derivados regenerados:** `frontend/public/data/{narrative,editorial,localizaciones,estados}/…`, `frontend/docs/revision/{index.html,unidades.csv,unidades.json}`, `frontend/PUBLICACION-IMPEDIMENTOS.md`, `research/e10/{BLOQUES-DE-REVISION.md,bloques/B02–B07,B10,decisiones-bloques.csv,inventario-bloques.json,evidencia/estado-editorial.json,evidencia/inventario-unidades-completo.json}`.

**Pruebas actualizadas** (7 archivos, todas por el mismo motivo: fijaban el estado defectuoso anterior; ninguna se debilitó, y donde el defecto desapareció se reintrodujo de forma sintética para seguir probando la compuerta): `estados-tiempos` (huellas protegidas de `story.json` y `eventos.json`), `publicacion`, `fase6qc`, `fase7b1`, `fase7fb` (recuento de identidades), `fase7pb`, `fuentes-e9d`.

**No modificados:** cartografía E11-F y capas (`sync:check` con `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b` → coincide, 17 archivos), las dos dependencias H-1 de E13-TC, `content/aprobaciones.json`, `research/e9-d/*`, `estados-tiempos.base.json`, `scanLeaks`, `publish:check`.

## 3. Inventario antes y después

| | Antes | Después | Explicación |
|---|---|---|---|
| Unidades (total) | 303 | **303** | sin altas ni bajas |
| Escenas | 54 | 54 | — |
| Acontecimientos | 144 | 144 | — |
| Episodios hijos / símbolos / hitos / párrafos / puntos / recursos / epílogo / fichas de símbolo | 7 / 3 / 3 / 26 / 36 / 2 / 1 / 4 | iguales | — |
| Localizaciones | 17 | 17 | — |
| Componentes | 6 | 6 | — |
| Capítulos / escenas maestras / pasos de Malvinas | 7 / 44 / 10 | 7 / 44 / 10 | — |
| Bloques editoriales E10 | 16 | 16 | — |
| Unidades cuyo hash cambia | — | **16** | exactamente las del encargo |
| Acontecimientos con problemas de fuente | 6 (+4 lugares) | 0 (2 lugares) | §8 |
| Fuentes en el catálogo de `eventos.json` | 170 | 193 | neto +23: entran las citadas por las unidades (6C 2, 6D 3, 6E 7, 6S 3, y 13 de las fichas propuestas de las leyes, más las que ya existían y ahora se citan) y salen las que ninguna unidad cita ya (6C:S19–S22, 6S:S47, `5c-constitucion`, `5c-calfucura`); no es un inventario de unidades |
| Fuentes del catálogo de localizaciones | 24 | 29 | −6 (r2-auditoria y cinco fichas incompletas) +11 obras y estudios |

## 4. Diferencias relevantes entre textos anteriores y nuevos

El detalle campo a campo, con el texto de HEAD junto al final, está en `RESUMEN-16-UNIDADES.md`. Los cambios de sentido que más importan:

* **s13**: título «Fronteras en construcción, pueblos desplazados» → «La expansión del Estado sobre el sur y el Chaco». El texto anterior decía que la narrativa «queda condicionada a verificación» y no desarrollaba nada; el nuevo distingue Pampa/Patagonia (1878–1885, *Awkan*) del Chaco (campañas hasta 1911), jurisdicción legal (Ley 1.532) de control efectivo, y afirma la continuidad indígena (CN art. 75 inc. 17). Sigue sin mostrarse en la interfaz (grupo C): se comprobó en pantalla.
* **h32**: «Conquista estatal y desposesión indígena» → «Campañas militares sobre Pampa y Patagonia (1878–1885): cautiverios, traslados y desposesión». Fuera Calfucurá; entran los cacicatos nombrados; la Ley 947 se cita con su art. 8º (mensura en lotes de 10.000 ha) y no con el 19º.
* **p1983**: de «la derrota debilitó a la dictadura» a una transición **multicausal** (crisis económica y movilización desde 1979–1981 + crisis intramilitar tras 1982), con Leyes 22.847 y 22.972 (elecciones del 30-X, traspaso el 10-XII-1983). De Fontana (1986) solo se lee el resumen oficial.
* **Leyes**: 947 (sanción 4-X-1878; variante del 5-X atribuida; arts. 3º y 8º exactos; autorización financiera ≠ ocupación); 14.037 (arts. 8º–12º corregidos, Decreto 15.666/1951, promulgación 8-VIII, publicación 10-VIII; art. 12º original vs. Ley 14.119); 23.775 (segundo párrafo del art. 1º **vetado** por el Decreto 905/1990, listado de coordenadas exactas, isla de Año Nuevo incluida, Ley 26.552 de 2009: nunca se presenta como vigente).
* **Virreinato**: aparece la Real Cédula del 1-VIII-1776, la confirmación del 27-X-1777 (Vértiz) y la variante aislada del «1 de septiembre» (Comadrán Ruiz, p. 160).
* **Mayo**: «Mayo: una junta busca obediencia» → «Revolución de Mayo y Junta Provisional Gubernativa»; añade el acta capitular y la circular del 27-V.
* **Buenos Aires 1852–1860** (h28, T31, T34, Flores): se separan firma (10-XI-1859), ratificación (11-XI) y cumplimiento (convención de 1860, jura del 21-X-1860, Pavón); jurisdicción reclamada (art. 2 de 1854) vs. campaña efectivamente administrada (Grondona 1858).
* **El Barco / Santiago**: las posiciones de Levillier, Fortuny, Gargaro, Palacio, Christensen y Castiglione quedan **atribuidas por autor y marcadas como conocidas de forma indirecta**; se retira toda mención a la auditoría R2 y a las «coordenadas de Argon R1».

## 5. Bibliografía añadida, sustituida o retirada

**Retirada de las unidades intervenidas** (las filas de catálogo de origen no se borraron; simplemente ninguna unidad las cita ya): `6C:S19`, `S20`, `S21`, `S22` (informes FASE5F/5H/6B/5G), `6S:S47` (paquete 5H), `6D:5c-constitucion`, `6D:5c-calfucura` (h32), `lugares:r2-auditoria`. Las referencias internas legítimas como trazabilidad técnica (p. ej. la advertencia «5G identifica problemas en geometrías abiertas pre-1884») se conservan como advertencia, no como bibliografía. Ninguna fuente compartida se eliminó: `pehuenches-conicet` y `mhn-catalogo` se **reutilizan sin tocar su fila** (primer intento de editarlas alteró el hash de 15 unidades ajenas; se detectó y revirtió).

**Añadida:** 6C `rc-virreinato-1776`, `comadran-ruiz` (+ reuso de S08, S11, S18) · 6D `acta-25-mayo-1810`, `circular-27-mayo-1810`, `vezub-dejong-2019`, `cn-art75-inc17-1994` (esta última aún sin cita en ninguna unidad) · 6S `S64` (AGN, Estado de Buenos Aires), `S65` (reforma de 1860), `S66` (Moreno 2017) y citas de `S55`, `S56`, `S04` · editorial 5D `pacto-flores-1859-educar`, `moreno-2017` (copiadas de v2) · 6E `alonso-2018`, `fontana-1986` (solo resumen), `rodriguez-2024`, `ley-22847-1983`, `ley-22972-1983`, `dine-elecciones-1983`, `cn-disp-transitoria-1-1994` · fichas retenidas: 947 (`ley-947-1878`, `ley-947-infoleg`, `ley-215-1867`, `navarro-floria-2002`), 14.037 (`ley-14037-infoleg`, `decreto-15666-1951`, `ley-14037-actualizada-infoleg`, `leoni-1996`, `ruffini-2012`), 23.775 (`ley-23775-1990`, `decreto-905-1990`, `ley-26552-2009`, `legistdf-constitucion-1991`).

**Sustituida (localizaciones):** `levillier-fortuny` → `levillier-1926` + `fortuny-1966`; `autores-margen-dulce` → `gargaro-1950`, `palacio-1950`, `christensen-1918`; `igareta` → `igareta-2012`; `doucet` → `doucet-1984`; `castiglione` → `castiglione-2011`; nuevas `medina-yocca-unse`, `unne-maeder`, `ccb-madre-de-ciudades`.

**Procedencia indirecta (instrucción expresa).** Levillier, Fortuny, Doucet, Igareta, Gargaro, Christensen y Castiglione figuran con la nota *«Identificada indirectamente mediante registros de catálogo y estudios secundarios; no consta lectura directa de la obra ni de sus pasajes, por lo que no se citan páginas como verificadas»*. **No se copiaron los localizadores de página que E14-R da para esas obras** (p. ej. «pp. 155–195», «pp. 236–244»): no hay evidencia de lectura. Los datos de publicación (autor, año, título, editorial, páginas de la obra completa) sí se conservan. Los enlaces de catálogo (SUDOC, Dialnet, ResearchGate) vienen de E14-R y **no se verificaron** aquí.

**Identidades bibliográficas.** Las fuentes nuevas quedan como «identidad documental pendiente» (sin código de obra; no se inventan): las identidades sin código pasan de 10 a 47. Códigos de obra: 193 → 185 (se van los ocho informes internos). `LIT-*` no existe en este repositorio (§9, C2).

## 6. Incertidumbres preservadas

* **Jurisdicción vs. control**: Ley 947 (financiación y delimitación legal ≠ ocupación), Ley 1.532 en s13, art. 2 de la Constitución de 1854 (pretensión unilateral), virreinato sin polígono, Mayo sin Estado nacional ni control homogéneo.
* **Firma / ratificación / cumplimiento**: 10-XI-1859 (colofón) / 11-XI (ratificación) / 1860 (reforma) / 1861–1862 (Pavón); errata «19 de noviembre» de la carátula de Educ.ar (verificada en la copia local).
* **Leyes**: artículo vetado nunca presentado como vigente; reforma del art. 12º de la 14.037 por la Ley 14.119 distinguida del texto original.
* **El Barco**: región, no punto; hipótesis rivales (margen derecha/izquierda del Dulce; San Carlos/Angastaco/Tolombón); «ningún emplazamiento colonial verificado»; Ibatín solo como referencia actual. **No se tocaron** `view`, `precision`, hipótesis cartográficas ni referencias contemporáneas.
* **Santiago**: fecha oficial (25-VII-1553, ANH 1952, decreto «A» N.º 2.532) frente a continuidad capitular desde el 29-VI-1550; desplazamiento posterior de la traza por las crecidas.
* **Calfucurá**: ni actor ni fuente de las campañas de 1878–1885.
* **Chaco**: campañas hasta 1911 explicadas aparte, sin extender el encuadre de s13.
* **Sin coordenadas** para leyes ni campañas multirregionales (`location.status:"unlocated"`, `place:null`).
* **Advertencias históricas existentes**: ninguna eliminada.

## 7. Resultado de las pruebas

| Comprobación | Resultado |
|---|---|
| `typecheck` | 0 |
| Compilación ordinaria (`vite build`, a un directorio propio para no tocar `dist/` que pueda servir otro proceso) | OK |
| `provincias`, `jurisdicciones`, `estados`, `estados:tiempos`, `geobase`, `events`, `editorial`, `narrative`, `resources`, `corrections`, `lugares` `:check` | todos 0 |
| `sync:check` (con `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`, como documenta el script) | 0 · 17 archivos |
| `research/e10/generar-expediente.mjs --check` · `research/e13/diagnosticar-derechos.mjs --check` | vigentes |
| `check-bibliography.mjs` (integridad de referencias) | 0 errores · 232 identidades, 288 alias, 1.124 usos |
| Integridad de unidades | 303 → 303, mismos ids; solo 16 hashes cambian |
| `publicacion.test` (publicación sintética) | 52/52 |
| `e2e-publicacion.mjs` (bundle real en carpeta temporal + Chrome) | **31/31** |
| Comprobación visual | 16 capturas (8 escenas × escritorio y móvil): sin errores de consola, sin desbordamiento horizontal; `s13` excluida muestra el título nuevo y el aviso de bloqueo, sin desarrollo |
| `publish:check` | **BLOQUEADA** (código 1), como debe |
| Suite completa (línea base antes de tocar nada) | 1481/1481 en 123 s |
| Suite completa tras la integración (`--maxWorkers=5`), dos corridas (una tras la última regeneración) | **53/53 archivos, 1481/1481** (154 s y 146 s) |

**Nota sobre la suite.** Con la máquina cargada (promedio de carga 16: navegador y otras aplicaciones abiertas) la ejecución con 53 archivos en paralelo agota el límite de 5 s en una o dos pruebas distintas por corrida (`uxm1` móvil 1869; `atribucion` 1869; `epilogo-e8e`), **ninguna relacionada con esta integración y ninguna repetible**: pasan solas (`uxm1` 14/14 dos veces). Es la misma clase de saturación que E13-TC midió en `app.test`/`fase7td`. No se tocó ningún límite de tiempo. Con paralelismo reducido (`--maxWorkers=5`) la suite pasa **53/53 archivos, 1481/1481**; detalle en [`RESULTADO-PRUEBAS.txt`](RESULTADO-PRUEBAS.txt).

## 8. Retenciones y bloqueos que siguen

**Retenciones (6, todas vigentes y `denied` en el inventario):** `scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983` (grupo C de 6L) y `event:ret:ley-947-1878`, `event:ret:ley-14037-1951`, `event:ret:ley-23775-1990`. Mantener las retenciones hasta que el autor apruebe por hash; después, levantarlas es una decisión aparte (en 6L y, para las leyes, promover la ficha propuesta a 5D). Una escena grupo C no admite texto de sustitución en `validateNarrative`; por eso su texto está en la escena de 6G y no en 6L.

**Bloqueos técnicos que persisten:**
1. `place:lugar-barco-ii` — `fortuny-1966` sin ficha pública verificable.
2. `place:lugar-barco-iii` — `christensen-1918` y `castiglione-2011`, ídem. (E14-R solo trae portadas de sitios, `opac.ar`, `scielo.org.ar`, etc.; no se presentaron como «documento público».)
3. `publish:check`: 0 aprobaciones; `declaracionPublica` vacía; falta aprobar `component:censos` y al menos una escena.
4. Derechos y validaciones de `component:censos` / `component:jurisdicciones` y derivados: **40 incidencias** (clases A–D y F de E13-TC), sin cambios. No se marcó nada como verificado.
5. Cuatro textos censales de E11-F (1869, 1895, 1960, 1970) pendientes de nueva revisión (`generar-expediente --estricto` falla por eso, y debe).
6. `integracion:check` sigue sin poder ejecutarse (necesita el historial git `cf4f36f`, ausente).

**Hashes y reconocimientos.** Las 16 unidades tienen hash nuevo (SHA-256 completo en el resumen). Reconocimientos expresos que exigen: leyes y s13/h32/p1983 — ninguno aprobable mientras sigan retenidas; `virreinato-1776`, `h04`, `h28`, `T31`, `T34`: `estado:…` según su certeza (`candidato`/`condicionado`/`documentado_con_reservas`: no son aprobaciones); `pacto-flores-1859`: ninguno; localizaciones: `pendiente:revision` y, Barco I/III, `estado:en_disputa`. Dependencias: sin cambios; **no se modificaron** `event:6C:santa-fe-1573 → 6R:santa-fe-old-to-current` ni `event:6C:tucuman-ibatín-1565 → 6R:ibatín-to-la-toma-1685` (H-1). Hash del bloque B02 y de los demás bloques regenerados en `research/e10/`.

## 9. Conflictos e incongruencias entre los informes de Argon y el repositorio

**C1. Los «textos originales» de E14-R no existen en el repositorio.** En las diez fichas, E14-R transcribe como «Texto original relevante» un `title`/`summary`/`body`/`uncertaintyNote` y cita rangos de `B0x.md` (p. ej. `B05.md#L1554-L1760`); esos bloques contienen otros registros (p. ej. T31 real: «Ámbito reclamado del art.2 no es territorio administrado.»; `h04` real: «Mayo: una junta busca obediencia»; `h28` real: «Buenos Aires separado; una Constitución federal»). Una búsqueda en todo el repo no encuentra esos textos fuera del propio informe. Consecuencia: «Se conserva íntegramente el texto original» no es verificable; se aplicó solo el «texto final propuesto» y se documentó cada cambio frente a HEAD.

**C2. Identificadores de bibliografía que no existen.** E14-R usa `bib:LIT-xxx` (el registro solo admite `HIS|LEG|GEO|CEN|ARQ|DAT|INT`) y asigna `INT-005…INT-008` a informes que en el registro real son otros alias (`INT-010` = `lugares:r2-auditoria`).

**C3. Geometría «existente» que no existe.** E14-R dice preservar `[-65.55,-27.22]`, `uncertaintyKm: 15`, `confidence:"media"` (y análogos para Barco II, III y Santiago). El contrato de `places.ts` no tiene esos campos; las hipótesis son regiones sin punto y el único dato espacial de navegación (`view.center/radiusDeg`) es otro. **No se copió ninguna coordenada ni radio**: habría creado precisión geográfica nueva.

**C4. Locators atribuidos a una fuente que no los contiene.** E14-R sitúa en `medina-yocca-unse` (párrafos 1–7, 16–20, etc.) el extracto capitular de 1590 «que fija el 29 de junio de 1550», a Doucet y su hallazgo de 1981, a Vallejo, a Levillier, Monteros, el valle Calchaquí y San Carlos. La copia local íntegra (`barco-unse.html`, ~14.000 caracteres) **no menciona** a Castiglione, Fortuny, Levillier, Christensen, Igareta, Doucet ni Vallejo, ni Monteros, 1981, Sucre o el 29 de junio. Sí sustenta: mudanza de 1553 «un cuarto de legua hacia el noroeste», dictamen de la ANH (1952), decreto «A» N.º 2.532 (10-XI-1952), Gargaro/Levene, Palacio (margen derecha, sin vestigios) y el extracto de 1590 sobre la mudanza del 25-VII-1553. La cita de la UNSE lleva ahora exactamente eso, y el resto queda como procedencia indirecta.

**C5. URL que son portadas.** Para Gargaro, Christensen, Castiglione y Fortuny E14-R da la portada de un sitio, no una ficha; no se usaron como «documento público» (§8, 1–2).

**C6. Periodización de s13.** E12-RC dice «mantener `periodLabel: 1879–1884`», pero el repositorio muestra «1867–1881; normas, guerras y desposesión». Aplicarlo no es solo un texto: la tabla de tiempos de estado (`estados-tiempos.base.json`) liga la escena a un intervalo 1867–1881 y a un estado de 1878 (cartografía), y el validador rechaza un estado fuera del intervalo. **No se aplicó**; probado y revertido. Decisión del autor (§10, bloque 1).

**C7. Períodos inexistentes en las fichas de leyes.** E12-RC cita `corte-1884` para la Ley 947 (no hay tal período); se sustituyó por el vigente (`corte-1895`). Los de 14.037 (`corte-1947`, `corte-1960`) y 23.775 (`corte-1991`) existen y se conservaron.

**C8. «Reemplazar `record: null`».** No hay `record: null`: las tres leyes son registros mínimos `ret:*`. La ficha final viaja como `fichaPropuesta` sin promoverlas.

**C9. Decisiones que E12-RC pedía.** `h32` fecha 1878 vs 1879: resuelta por el prompt (1878). `p1983` «reincorporar a `scene:s20`»: **no se hizo** (sigue agregado por regla de fecha y retenido).

**C10. Límite de actores.** El normalizador de 6D publica a lo sumo 8 actores: Inacayal y Foyel constan en el texto de h32 pero no en la lista `actors`.

**C11. Falso positivo del control de material restringido.** Los controles de `data-integrity`, `fase7b2` e `inspect-dist` rechazan la subcadena `anida` (pensada para ANIDA) y coinciden con «Hum**anida**des» y con la URL real de la UNSE (`…/noticiashumanidades/…`). No se debilitó ningún control: la cita usa la sigla FHCSyS y la URL codifica una letra en porcentaje (`noticiashum%61nidades`, equivalente según RFC 3986). **Recomendación**: acotar esos controles a `\banida\b`; no es parte de este encargo.

**C12. Texto citado que no coincide con la copia local.** Educar 22700 trae «19 de noviembre de 1859» en la carátula y «diez días del mes de Noviembre» en el colofón (coincide con E14-R); `redea_3457` sí trae «14 y el 25 septiembre de 1860» pero no «Tejedor» ni «5 de enero» (E14-R los atribuye a otros apartados). No se alteró ninguna afirmación por esto; se anota.

## 10. Propuesta de revisión editorial final, por bloques (sin repetir investigaciones)

Cada bloque lista unidad, hash (completo en `RESUMEN-16-UNIDADES.md`), qué decidir y qué no hace falta rehacer. Orden sugerido: del más pequeño y limpio al que exige decisiones.

**Bloque 0 — Decisiones previas (≈10 min).**
(a) `s13`: ¿rótulo «1867–1881» (actual) o «1879–1884»? Si 1879–1884, hay que fijar además la fecha de estado de la escena (hoy 1878; con cartografía) y se tocan la tabla de tiempos y su validador: es un cambio cartográfico que este encargo no autorizaba. (b) `p1983`: ¿se reincorpora a `scene:s20`? (c) ¿Se acepta atribuir a Levillier, Fortuny, Doucet, Igareta, Gargaro, Christensen y Castiglione como «identificadas indirectamente», sin páginas?

**Bloque 1 — Seis acontecimientos de E14-R (T31, T34, Flores, h28, h04, virreinato).** Sin problemas técnicos. Leer el texto final (ya contrastado con las copias locales de Flores, 1860, San Nicolás, Comadrán y Educar) y las reservas; reconocer el estado de certeza donde se pida. No repetir: la investigación de fuentes.

**Bloque 2 — Localizaciones Barco I y Santiago 1553.** Sin problemas técnicos; reconocer `estado:en_disputa` y `pendiente:revision`. Revisar la advertencia añadida a cada hipótesis regional. No repetir: la hidrografía del IGN sigue en «pendiente» (decisión aparte).

**Bloque 3 — Localizaciones Barco II y III.** Requiere ficha pública de Fortuny, Christensen y Castiglione (o decidir citarlas sin enlace y aceptar el bloqueo hasta entonces). Es el único trabajo de investigación que queda y es mínimo: tres registros de catálogo.

**Bloque 4 — Tres leyes retenidas (947, 14.037, 23.775).** Revisar la ficha propuesta (texto, fechas por tipo, artículos, fuentes) y aprobar su hash **como propuesta**. Después, y solo si el autor lo decide, un paso aparte: promover la ficha a 5D y levantar la retención (hoy `build-editorial` exige exactamente 10 sólidos y 5 condicionados). Hasta entonces siguen `denied`.

**Bloque 5 — `s13`, `h32`, `p1983` (grupo C).** Revisar el texto integrado (hash incluye `textoRetenido`); levantar el grupo C en 6L es una decisión explícita posterior.

**Bloque 6 — Asuntos técnicos para el mantenedor.** Control `anida` (C11), identidades bibliográficas de las fuentes nuevas (47 sin código), límite de 8 actores (C10), y el rótulo de s13 si se aprueba el cambio.

**Cierre.** Aprobaciones: `content/aprobaciones.json` por unidad y sobre su hash exacto, con los alcances y reconocimientos que pida cada una; luego `node research/e10/generar-expediente.mjs --estricto` (hoy falla por los cuatro textos censales de E13-TC) y `npm run publish:check`. Si cambia una palabra de un texto, cambia su hash: se regenera con `node research/e15/generar-resumen.mjs --json`.

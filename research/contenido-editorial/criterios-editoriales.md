# Criterios editoriales

14/10/2026. Reglas con las que se redactó y se debe revisar el contenido de `events.review.json`, `periods.review.json` y `sources.review.json`.

## 1. Qué es este paquete
Un **borrador de contenido histórico para revisión humana**. Nada está marcado como validado: todos los registros llevan `validation.status = "pending"` y el estado propio `editorial.estado` (`solida` o `condicionada`). El contenido **no está integrado** en el frontend.

No pretende explicar toda la historia territorial argentina. Selecciona quince hechos con fuentes que se pudieron leer, y los pone en relación con los cortes del atlas con una advertencia permanente: **ver una división en un mapa no equivale a conocer quién controlaba el espacio**.

## 2. Selección de hechos
**Criterios de entrada:**
1. Que haya una fuente primaria (texto de una norma o un documento) o bibliografía académica **leída en el pasaje específico**.
2. Que tenga una fecha documentada (de acto o de intervalo).
3. Que ayude a distinguir jurisdicción, organización política y control, y que no sea solo un hito del Estado: se buscaron hechos con **agencia indígena** (alzamiento diaguita, Salinas Grandes) y textos que muestren cómo el Estado definía a los pueblos indígenas (art. 64 inc. 15 de 1853; Ley 947).
4. Distribución: 1 colonial temprano, 1 virreinal, 8 entre 1820 y 1862, 2 en 1878–1884, 3 en el siglo XX (1951, 1955, 1990).

**Quedan fuera** (ver `pendientes-historiograficos.md` §3): hechos solo respaldados por fuentes secundarias de divulgación o por relatos institucionales, hechos sin fecha verificada y toda narración de campañas militares sin fuente leída.

## 3. Vocabulario
- **No usar** «territorio vacío», «tierras vacías», «desierto» como descripción del espacio. «Desierto» solo entre comillas, como categoría de los discursos de la época (p. ej. Navarro Floria).
- **Presencia y agencia indígena**: se usan los verbos de la acción («se asentó», «abrió relaciones», «se alzó»), no los de la mera resistencia a la expansión estatal.
- **Términos de época** (p. ej. «indios bárbaros» en la Ley 947) solo se citan entre comillas, con la aclaración «expresión de época» y para mostrar cómo el Estado definía a esos pueblos.
- **Etnónimos**: se usan los que aparecen en la bibliografía leída (diaguitas, guaycurúes, mataco-mataguayos, wichí, nivaclé, chorote) y se advierte que son denominaciones de la bibliografía, no necesariamente autodenominaciones; el trabajo con organizaciones indígenas queda pendiente.
- **«Argentina», «la Nación»**: antes de 1853 se usan los términos de cada texto («Provincias Unidas del Río de la Plata», «Confederación Argentina»). Se evita «Argentina» como sujeto histórico anterior a su formación política.
- **«Control»**: solo para control efectivo documentado; «jurisdicción» para la atribución legal; «reclamo» para lo declarado sin ejercicio. Una norma no prueba control.

## 4. Fechas
Cada acontecimiento separa, en `editorial.fechas`, los momentos que las fuentes distinguen:
| Campo | Qué es |
|---|---|
| `acto` | Sanción, firma o dictado |
| `promulgacion` | Promulgación del Poder Ejecutivo (cuando se documenta) |
| `publicacion` | Publicación oficial |
| `vigencia` | Entrada en vigor |
| `implementacion` | Aplicación efectiva (constituciones, elecciones, ocupación, instalación) |
| `intervalo` | Rango documentado (p. ej. 1630–1643) |

Cada fecha lleva `estado`: `verificada`, `verificada_en_transcripcion`, `verificada_en_expediente`, `verificada_en_titulo`, `fuente_secundaria`, `discrepancia_en_la_fuente`, `no_verificada`, `no_aplica`. **Una fecha `null` con estado `no_verificada` significa que se buscó y no se encontró en lo leído; no que no exista.**
`actDate` (contrato 3A) lleva la fecha del acto; `effectDate`, solo cuando hay una fecha de efecto documentada (promulgación o publicación). La aplicación efectiva se explica en el texto.

## 5. Fuentes y evidencia
- Cada fuente (`sources.review.json`) declara `evidence` (escala del contrato 3A) y, en `editorial.lectura`, qué se leyó: `texto_completo`, `parcial`, `resumen` o `solo_cita`.
- Cada acontecimiento lista en `editorial.fuentes` el **localizador** (artículo, página, apartado) y **qué respalda** específicamente.
- **Sólido** = el hecho central está respaldado por el texto de la norma o por bibliografía con pasaje leído. **Condicionado** = lectura parcial o resumen, texto no cotejado, discrepancia sin resolver o un único respaldo académico.
- Las transcripciones colaborativas (Wikisource) se citan como transcripción y se marca la necesidad de cotejar con la edición original.
- No se cita ninguna fuente restringida. En los datos no figura el nombre de ningún producto con licencia que impida obras derivadas: el frontend los bloquea. Las advertencias sobre capas del IGN dicen «las capas del IGN».
- Sesgo de las fuentes: casi todas son de origen estatal o producidas por el Estado (leyes, tratados entre gobiernos). **Ninguna fuente de este paquete es de autoría indígena.** Es la limitación principal; ver `pendientes-historiograficos.md`.

## 6. Incertidumbre
`low` solo si la fecha y el hecho están leídos y no hay discrepancias; `medium` con lectura parcial, fecha en intervalo o discrepancia; `high` en los períodos (por ser síntesis con fuentes parciales). Toda incertidumbre no baja tiene nota. `kinds` usa solo los del contrato 3A (ver §10 por lo que falta).

## 7. Ubicación en el mapa
**Ningún acontecimiento tiene coordenadas.** Todos llevan `location.status = "unlocated"` con el motivo. `editorial.ubicacion` registra, cuando el texto lo documenta, el **lugar nombrado** (capilla del Pilar, San Nicolás de los Arroyos, San José de Flores, Santa Fe, Salinas Grandes, Ushuaia) y el requisito para ubicarlo: una fuente de coordenadas con licencia verificada y una precisión declarada. Las normas de alcance regional o nacional no se ubican en un punto.
Ningún acontecimiento se asocia a una geometría; `editorial.asociacionConCapas` lo declara y señala, cuando corresponde, por qué compartir año con un corte censal no establece relación.

## 8. Narrativa por períodos
Cada período lleva tres partes (`narrative`):
- **contexto**: hechos con fuente. En los cortes 1970–2010 es `null`: no se redactó.
- **queMuestraLaFuente**: qué muestra realmente la capa cartográfica. Para 1869–2010, la capa de CONICET (divisiones censales reconstruidas retrospectivamente). Para los períodos anteriores a 1869, explica que **no hay capa publicable** y por qué.
- **queNoPermiteConcluir**: qué no se puede deducir. No presenta 1869–2010 como una secuencia de control: la sección repite que son divisiones estadísticas, que el contorno es el actual, que los códigos de provincia son actuales y que no deben compararse superficies.

`summary` (≤ ~330 caracteres, para la interfaz) está en estado `drafted`; el resto, `pending`.

## 9. Criterios sobre las capas del IGN
No se corrigen ni se usan. Se documentan dos hallazgos para la revisión humana:
1. La lista de ocho intendencias de las capas rotuladas «1782» no coincide con el artículo I de la Ordenanza (28/01/1782) sino con la configuración posterior a la Real Cédula del 5/08/1783 (Córdoba, Salta, Cochabamba). El rótulo «1782» es engañoso.
2. La capa 1943–1954 rotula como «Provincia» unidades que, según las leyes 14.037 y 14.408 y Ruffini (2012), eran territorios nacionales hasta 1951–1955. **No se corrige por intuición:** se documenta y queda para una corrección con fuentes (ver `research/historia/cronologia-verificada.md`).

## 10. Cambios necesarios en el contrato (sin tocar el frontend)
El paquete usa los campos del contrato 3A y agrega un bloque `editorial` (y `narrative`, `eventIds` en los períodos) que el contrato actual **no declara**. Para integrarlo hace falta, como mínimo:
| # | Cambio | Por qué |
|---|---|---|
| 1 | `HistoricalEvent.dateFacets` (`act`, `promulgation`, `publication`, `validity`, `implementation`, cada uno con estado y fuente) y `interval` | `actDate`/`effectDate` no distinguen sanción, promulgación, vigencia e implementación ni representan intervalos |
| 2 | `HistoricalEvent.details` (explicación ampliada), `actors: string[]`, `tags` | El contrato solo tiene `summary` |
| 3 | `sourceLinks: {sourceId, locator, supports}[]` en eventos y períodos | `sourceIds` no permite indicar artículo/página ni qué respalda cada fuente |
| 4 | `EventLocation` con estado `named_place` (`placeName`, `coordinatesPending: true`) | Hoy un lugar documentado sin coordenadas solo puede ser `unlocated` y se pierde el nombre del lugar |
| 5 | `SourceReference.readingDepth` y `citation` | Para distinguir lectura completa, parcial o solo resumen |
| 6 | `UncertaintyKind`: `limited_source_reading`, `date_discrepancy`, `indirect_source` | No hay un tipo para «solo se leyó el resumen» ni para una discrepancia de fechas dentro de una sola fuente (`conflicting_sources` exige dos fuentes) |
| 7 | `HistoricalPeriod.narrative {context, whatMapShows, whatItDoesNotAllow}` y `eventIds` | El contrato tiene un único `summary` |
| 8 | Períodos para el intervalo 1861–1914 (p. ej. «Organización nacional y territorios nacionales») o regla explícita de `periodIds` por «contexto» | Hechos como la Ley 28 (1862) o la Ley 1532 (1884) caen entre cortes; se asignaron al corte cuyo contexto explican |
| 9 | `ValidationState.evidenceGrade` (`solid` / `conditional`) | Distinguir «pendiente» de «condicionado por lectura parcial» |
| 10 | `nature` ampliada (p. ej. `indigenous_political_act`, `uprising`) | `political`/`military` se usaron como aproximación para Salinas Grandes y el alzamiento diaguita |

Comprobación: el validador de la Fase 3A, ejecutado sin modificar el frontend sobre los datos actuales del frontend más este paquete, da **0 incidencias** (`scripts/check_with_3a_validator.cjs`). Eso significa que el paquete respeta el contrato actual; los campos extra son ignorados.

## 11. Reproducibilidad
- Textos y metadatos fuente: `scripts/content_*.py`.
- Generación y validación (réplica de reglas + reglas editoriales): `python3 research/contenido-editorial/scripts/build_review_package.py`.
- Validador real de 3A: `node research/contenido-editorial/scripts/check_with_3a_validator.cjs`.
- Copias de los textos leídos: `muestras/` (Pilar, San Nicolás, Flores, Ordenanza, Ley 14.037 y artículos académicos).

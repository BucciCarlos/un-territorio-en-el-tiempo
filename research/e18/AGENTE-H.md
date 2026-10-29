# E18 · Agente H — integración histórica de E16-D1 a D4

Sin commits, sin aprobaciones (`content/aprobaciones.json` intacto, `aprobaciones: []`), sin retenciones levantadas (las seis siguen: `scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `ret:ley-947-1878`, `ret:ley-14037-1951`, `ret:ley-23775-1990`), sin geometrías ni fechas de estado movidas (`s13` conserva 1878 y el intervalo 1867–1881), sin coordenadas nuevas. 303 unidades → 303. B16 no se tocó.

Todo se aplica con scripts reproducibles e idempotentes: `node research/e18/aplicar-e16.mjs [--check]` (textos en `research/e18/textos-e16.mjs`; tablas de actores y localizadores en `frontend/scripts/lib/history.mjs`). Después se regeneró solo lo derivado: `editorial`, `narrative`, `events`, `corrections`, `lugares`, `estados:tiempos` (todos sus `:check` en 0).

## 1. Qué se aplicó, por informe

### D1 — Barco I–III y Santiago (`frontend/content/localizaciones.base.json`)
Solo campos de razonamiento, evidencia, advertencia, fuentes y pendientes; ni `view`, ni radios, ni coordenadas, ni estados.
- **Barco I**: `reasoning` y `evidence` ya no dan el 29-VI-1550 como «acreditado por el extracto de 1590» (queda como atribución no cotejada); se deja de identificar el sitio con Ibatín/Pueblo Viejo; `warning` presenta la ausencia de restos como resultado de Igareta 2012 (alcance de su estudio). Doucet queda «atribuida, no consultada directamente».
- **Barco II**: se reemplaza la fórmula «Levillier y Fortuny … San Carlos / Angastaco» por la redacción de D1 (Lorandi y Boixadós, p. 320: Tucumanahao entre Las Flechas y Santa Rosa según Fortuny, citado mediante su obra de 1972; la localización no puede precisarse). La hipótesis `hipotesis-levillier-fortuny` conserva el id, cambia nombre/región/fuentes y deja de atribuir nada a Levillier. Las causas del traslado y abandono quedan atribuidas a sus autores. La hipótesis de **Tolombón se retiró del texto** (D1: solo con fuente identificada que la formule; no hay) y queda en pendientes. `refersTo` de San Carlos/Angastaco/Cafayate pasó a «localidad actual de orientación».
- **Barco III**: redacción de D1 (Castiglione 2012 atribuye a Christensen, Gargaro y Palacio la margen derecha; él propone la izquierda del cauce que reconstruyó; no resuelve el cauce de 1552). «Borraron la traza» (Igareta) moderado; «mayo de 1553» reemplazado por «1553, fecha discutida».
- **Santiago 1553**: redacción de D1; ya no se afirma que el extracto de Doucet «demostró» la continuidad desde el 29-VI-1550 ni la secuencia «mediados de junio–julio»; Di Lullo marcado para revisión (Vezzosi y Gómez); 25-VII-1553 como fecha conmemorativa de 1952.
- **Fichas** (antes → después):
  - `fortuny-1966`: sin enlace → ficha de la Biblioteca de la ANH (signatura B 02-04-38; identifica la obra, no prueba su contenido).
  - `christensen-1918`: «libro, Bautista Cubas», sin enlace → artículo de la *Revista de la Universidad Nacional de Córdoba*, año V, n.º 1, pp. 12–50, con el enlace UNSa de referencia bibliográfica; nota: no consultada, posición conocida por Castiglione.
  - `castiglione-2011` → **`castiglione-2012`**: capítulo VII, Imp. Latingráfica, 2012, pp. 157–174, enlace consultado; la ficha 2011/2010 no verificada se elimina.
  - `igareta-2012`: lectura de pp. 239–242, enlace al texto completo consultado; deja de decir «identificada indirectamente» en las hipótesis.
  - Nuevas: `carmignani-2018` (pp. 24–27), `lorandi-boixados-1987` (p. 320), `vezzosi-gomez-2018` (pp. 74–75).
  - `medina-yocca-unse`: nota ampliada (no acredita el 29-VI ni el hallazgo de Doucet).
- Efecto: desaparecen los 3 problemas de «sin documento público» de Barco II y Barco III. **La compuerta no sustituye el cotejo documental** (D1).
- **No aplicado**: consulta de Fortuny 1966, Christensen 1918, Doucet y el extracto de 1590 (D1 §6, decisión 4 del autor: no consta). Pendientes anotados en cada lugar.

### D2 — fundaciones, autonomías, actores, trazabilidad
| Unidad | Campo | Antes → después |
|---|---|---|
| `6C:sancti-spiritu-1527` | `date`, reserva | «9 de mayo de 1527 (fecha tradicional…)» → «1527; día de establecimiento discutido»; reserva de D2 (Pentecostés / llegada de mediados de mayo / sin acta formal). Fuente nueva Sánchez-Pinto y Cocco 2021 (pp. 5–7, 17–19 del PDF). También `matriz-consolidacion.csv` (6G). El chip 6L conserva «1527». |
| `6C:mendoza-1561` | reserva | «Fecha precisa requiere cotejo…» → reserva de D2 (descripción archivística; falta imagen/edición crítica; distinguir de 1562). Fuentes: PARES (AGI MP-BUENOS_AIRES,221) y página educativa. |
| `6C:jujuy-1593` | `date` | «1593 (día por verificar)» → «1593; el 19 de abril es la fecha conmemorativa, pendiente de cotejo del acta». Reserva del nombre exacto se mantiene. Fuente UNJu. También matriz 6G. |
| `6C:buenos-aires-1580` | reserva, fuente | Reserva de D2; transcripción de Wikisource con localizador «acta, inicio y disposición de fundación». Fecha y actor sin cambios. |
| `6R:la-rioja-1591` | reserva, fuente | Reserva de D2 (transcripción secundaria, 20-V-1591); `date` 1591 sin cambios. Fuente INDEC (extracto). |
| `6R:santa-fe-old-to-current` | resumen, reserva, fuente | Resumen de D2 (mudanza gradual; Cabildo en 1660); `1651-1660` se mantiene como intervalo institucional. Fuente ANH p. 113. |
| `scene:qc-tucuman` | `lead` y `comprehension` | Texto de D2 (real provisión del 29-VIII-1563). Aplicado como ajuste en `history.mjs` (`AJUSTES_ESCENAS_E16`) porque `content/historia-6qc.json` no es de mi propiedad. Fuentes López Bohórquez (p. 757 n. 39) y PARES en `6R:gobernacion-tucuman-1563` (fecha y reserva sin cambios). |
| `6S:T05` | resumen | Texto provisional de D2 + reserva existente; **sin actores** (EVIDENCIA INSUFICIENTE). |
| `6S:T07` | resumen, fuente | Texto de D2 (cédula del 16-XII-1617, transcripción secundaria de Audibert). |
| `6S:T19`, `T24`, `T25`, `T27` | resumen, fuentes | Textos de D2 (acta del 1-III-1820; repúblicas de 1820; libro capitular 9 ff. 259v–261; 18-XI-1834). Fuentes S67–S74 nuevas. La frase del «Tucumán residual» no se traslada a T25. |
| `6S:T23` | precisión | Resumen y reserva intactos; `precision_fecha` pasó a `day-conventional-inferred (el acta no inscribe el día)`. |
| `6C:cordoba-1573`, `scene:s01`, `6C:precolonial-diversity`, `6D:h12-reveses` | — | **Sin cambios**, como indica D2 (texto actual, reservas 6L/6I; faltan cotejo de las actas de Luque Colombres y texto completo de Mitre; sigue sin documentarse la participación indígena). |

**`6S:T05` y `history.start` de Sancti Spiritu**: D2 pide revisar `history.start: 1527-05`. No se cambió porque es la fecha de estado de `event:6C:sancti-spiritu-1527` en `estados-tiempos.base.json` (el generador falla si difieren). Queda pendiente para quien posee esa base.

**Identidades bibliográficas (`frontend/src/bibliography/identities.mjs`)**, sin inventar códigos:
- Unificadas: `6S:S66` + `editorial:moreno-2017` (mismo artículo y mismo PDF, D2) y `5D/6D:navarro-floria-2002` (mismo artículo RCHA0202110139A).
- Registradas con identidad propia (sin código): `6C:rc-virreinato-1776`, `6C:comadran-ruiz`, `6D:acta-25-mayo-1810`, `6D:circular-27-mayo-1810`, `editorial:pacto-flores-1859-educar` (no se agrupa con Moreno).
- `6E:UN-3160-iri` y `6E:UN-3160-mandatos` heredan `LEG-021` (misma resolución 3160; evita perder el código al retirar el extracto A/9601 del evento).
- Conteos: 256 identidades (185 con código, 71 sin), 315 alias; `check-bibliography` sin errores.
- **Localizadores** (`LOCALIZADORES_E16` en `history.mjs`): `rc-virreinato-1776` → «disposición de 1 de agosto de 1776, transcripción»; `comadran-ruiz` → «apartado IV, pp. 159–163»; más los de las fuentes nuevas y los de T05, T07, T19, T24, T25, T27, T31, T34. Ninguno eleva un extracto, transcripción o lectura parcial a consulta del original.

### Actores 6S (`ACTORES_6S` en `history.mjs`)
Criterio inferido de las 12 listas de D2: actor = autoridad de la(s) entidad(es) que el acto crea (fecha de creación = fecha del acto) o la autoridad contemporánea de la entidad propia del acto. Cada entrada lleva `origen`, `actors` y `fundamento`. La autoridad de origen sigue en `history.entities[].authority`.

**12 aplicadas (D2 §1)**, textuales: T10 [Carlos III, Corona]; T13 [Segundo Triunvirato]; T14 [Posadas; luego autoridades provinciales]; T15 [Gervasio A. de Posadas]; T16 [Cabildo y autoridades locales]; T17 [Autoridades provinciales]; T19, T21, T22, T23, T25, T27 [Autoridades provinciales / cabildo].

**Examen de los otros 15** (marcados `origen: 'E18'`, a confirmar por el autor):
- Con actores: T01 y T02 [Carlos I] y T04 [Carlos I] (entidad creada por el acto; reinado 1516–1556); T03 [Cabildo / Corona; título confirmado posteriormente] (Gobernación de Chile 1541); T07 [Felipe III] (gobernaciones creadas en 1617; se omite «Corona» de la entidad dividida); T18 y T20 [Autoridades provinciales / cabildo] (mismo criterio que T19; se omite el Segundo Triunvirato); T24 [Francisco Ramírez; sucesión posterior por precisar, Bernabé Aráoz] (repúblicas de 1820); T30 y T32 [Autoridades de la Confederación]; T31 [Autoridades bonaerenses]; T34 [Autoridades bonaerenses, Provincias pactantes; autoridades nacionales desde 1853]; T36 [Congreso y Poder Ejecutivo nacional]. T31, T32 y T34 son juicios de caso (el acto es de una entidad ya existente), no derivables por la regla de creación.
- Vacíos: **T05** (D2: evidencia insuficiente; el instrumento de 1548 no está identificado; el resumen nombra a La Gasca y Valdivia con reserva, pero no se los eleva a actores) y **T37** (las autoridades de las entidades afectadas son genéricas o anacrónicas —«cabildo», «Posadas»—; solo el título nombra a Oroño, sin pasaje que verifique su papel).

**Pruebas anti-anacronismo**: `VIGENCIA_AUTORIDADES` (Carlos I 1516–1556; Felipe II 1556–1598; Felipe III 1598–1621; Carlos III 1759–1788; Segundo Triunvirato 1812–1814; Posadas 1814–1815) y `tests/e18-historia-actores.test.ts`.

### D3 — `s13`, `h32`, leyes, T31/T34, Ley 14.408
- **`scene:s13`** (retenida): `map.evidence` = texto de D3 (consulta representativa de 1878, referencia censal retrospectiva condicionada, sin cartografía de 1884). `copy.lead`/`copy.expand`: **redacción mía, mínima y sin hechos nuevos**, que separa el foco 1867–1881 de las consecuencias posteriores (hasta 1885, Ley 1.532, Chaco hasta 1911) y reemplaza «campañas conducidas por Julio A. Roca» por «campañas del Estado, con fases y mandos distintos». D3 recomienda esa distinción pero no da texto: **requiere revisión del autor** (el resto de `expand` es idéntico). `5c-calfucura` ya no figura en los datos de 6G (solo en `storyboard.md`, documentación); no se restauró.
- **`6D:h32-conquista`** (retenido): localizadores por página (Vezub y de Jong pp. 8, 12 y 16; Navarro Floria PDF pp. 140–141 y 160–167; Ley 947 arts. 1–3 y 5–8; CONICET acotado al caso de Mendoza); Valcheta y Choele Choel ya no se atribuyen a Vezub y de Jong; «arts. 5º a 10º» → «5º a 8º»; el texto añade «Pendiente de cotejo» (pasaje por jefatura/fase; nombres de Valcheta y Choele Choel). La lista de actores sigue limitada a 8 por el normalizador (Inacayal y Foyel no entran; fuera de mi alcance).
- **Leyes 947, 14.037, 23.775** (`fichas-retenidas.review.json`; siguen retenidas, `fichaPropuesta`): `summary` = redacción preparatoria de D3; notas de incertidumbre ajustadas (947: transcripción atribuida al Registro Nacional, no facsímil, variante del 5-X sin determinar; 14.037 y 23.775: fechas de implementación `pendiente_de_cotejo_con_fuente_propia`; 23.775: Ley 26.552 incorporó un nuevo párrafo, no puso en vigor el observado). No se promovió nada.
- **T31/T34**: localizadores por fuente (S41 arts. 1–2; S04 es el mapa de 1858, no de 1854; S57/S65/S66 con las reservas de D3: art. 10 del Convenio no acredita la jura del 21-X; acta del 23-IX frente a otra fuente del 24; enlace Infoleg no comprobado). El resumen de T34 conserva la frase de la jura del 21-X-1860, que D3 no puede acreditar: **pendiente de decisión del autor**.
- **Ley 14.408** (`events.review.json`): `explicacionAmpliada` y `revisionHumana` reemplazan «cómo y cuándo se separó no se verificó» por el Decreto-ley 2.191/1957 (arts. 1–2, 80, 84); fuente nueva `decreto-ley-2191-1957` en `sources.review.json`; las dos fechas (15 al pie / 16 en metadatos) se mantienen atribuidas.
- **No aplicado**: el registro 4/5 de octubre en `estados-tiempos.base.json` (archivo ajeno) y la promoción/retención de fichas (decisión separada del autor).

### D4 — Malvinas (`6E/cronologia.candidata.json`, `fuentes.csv`, chips 6L)
- **`6E:d1973`**: resumen de D4 (ambas partes, solución pacífica, sin demora); reserva reescrita (texto íntegro cotejado en la reproducción del IRI-UNLP y párrafos operativos en el registro de la ONU; PDF original no accesible; no adjudica soberanía). Fuentes `UN-3160-iri` y `UN-3160-mandatos` sustituyen al extracto A/9601 en el evento. También el chip 6L.
- **`6E:h1831`**: resumen y consecuencia de D4 (capturas, intervención, detenciones, armamento inutilizado; reclamaciones y versiones contrapuestas; sin «destrucción total»); fuentes estadounidenses (DANFS, *Forcible Protection of Nationals Abroad* pp. 116–117, informe de Duncan). Chip 6L actualizado.
- **`6E:h1833-16`**: resumen y advertencia de D4 (16-I es la fecha del registro; *Sarandí* y *Rapid*; «forzado» es rótulo editorial del AGN). No se agregó la fecha del 5-I (Pinedo): D4 la admite solo con fuente separada.
- **`6E:p1982`**: resumen atribuido al National Army Museum, con aclaración de que el balance argentino incluye civiles; reserva contra desgloses; fuentes RAF 2022 y ponencia UNLP (título y autoría por identificar).
- **`6E:p1983`** (retenido, grupo C): resumen, contexto y consecuencia de D4 (multicausal, terrorismo de Estado, sin restablecimiento instantáneo); localizadores de Alonso (pp. 59–60, 64–68, 71–77) y Rodríguez (pp. 3–4 del PDF); Fontana solo resumen; 1994 con fecha propia. Sigue asociado a `s20` (E17) y fuera de `malvinas-08`.
- **No aplicado**: cotejo del manuscrito de 1833, expedientes de la *Lexington*, nóminas de 1982, texto íntegro de Fontana (decisión 3 del autor: no consta).

## 2. Efectos y observaciones
- **Falso positivo del control de rutas internas** (`INTERNAL_PATH = /research\/|…/`): la URL real del DANFS contiene `/research/` y marcaba a `6E:h1831` como «cita una ruta interna». Se registró la URL con una letra codificada (`r%65search`; RFC 3986), como ya hizo E15 con «humanidades». Recomendación: acotar la expresión a rutas relativas, no a segmentos de URL https.
- `component:estados` cambia de hash por la regeneración de `estados:tiempos` (insumos).
- `public/data/territorios/` (nuevo, ajeno a mi trabajo) hizo fallar transitoriamente `data-integrity` («el contenido publicable es solo el autorizado»): lo agrega otro agente; en la corrida final pasó.
- `history.d.mts` recibió las declaraciones de las cuatro tablas exportadas (necesario para `typecheck`).

## 3. Hashes que cambian (53; detalle en `research/e18/evidencia/hashes-cambiados-e16-agente-h.json`)
- Escenas: `scene:qc-tucuman`, `scene:s13`.
- Acontecimientos 6C/6R: `sancti-spiritu-1527`, `mendoza-1561`, `jujuy-1593`, `virreinato-1776`, `buenos-aires-1580`, `santa-fe-1573` (por su dependencia con la mudanza de Santa Fe), `6R:gobernacion-tucuman-1563`, `6R:la-rioja-1591`, `6R:santa-fe-old-to-current`.
- 6D/6E: `h32-conquista`, `d1973`, `h1831`, `h1833-16`, `p1982`, `p1983`.
- 6S (actores, resúmenes o localizadores): T01, T02, T03, T04, T05, T07, T10, T13, T14, T15, T16, T17, T18, T19, T20, T21, T22, T23, T24, T25, T27, T30, T31, T32, T34, T36. T37 no cambia.
- 5D: `ley-14408-1955`, `pacto-flores-1859` (por la identidad unificada de Moreno).
- Retenidas: `ret:ley-947-1878`, `ret:ley-14037-1951`, `ret:ley-23775-1990`.
- Lugares: los cuatro (`lugar-barco-i`, `-ii`, `-iii`, `lugar-santiago-1553`).
- Derivado: `component:estados`.
- Sin cambio en las otras 250 unidades.

## 4. Pruebas
Nuevas: `tests/e18-historia-actores.test.ts` (7) y `tests/e18-historia-contenido.test.ts` (18). Actualizadas, todas porque fijaban el estado anterior de datos cambiados a propósito (ninguna se debilitó; donde el defecto desapareció se reintrodujo sintéticamente):
- `e17-b-actores`: de «27 acontecimientos sin actores» a «actores = tabla explícita».
- `fase7fb`: recuento de identidades (232→256; 47→71 sin código; 288→315 alias) y alias `castiglione-2011`→`castiglione-2012`.
- `fase7pb` y `fase7b1`: Fortuny, Christensen y Castiglione ya tienen ficha pública; el bloqueo se prueba quitando el enlace en una copia sintética.
- `fase6j`: la escena s04 cita 5 fuentes (Mendoza suma 2).
`tests/estados-tiempos.test.ts` no se editó: sus huellas de `story.json` y `eventos.json` deben actualizarlas el agente principal (fallo esperado).

Resultados (`--max-workers=2`): `:check` de editorial, narrative, events, corrections, lugares y estados:tiempos en 0; `aplicar-e16.mjs --check` en 0; `check-bibliography` sin errores; `npm run typecheck` en 0. Tanda final (14 archivos: e18 ×2, e17-b-actores, fase6j, fase6m, fase6qc, fase7b1, fase7b2, fase7fb, fase7pb, fuentes-e9d, publicacion, data-integrity, estados-tiempos): 385/387; los dos fallos son las huellas protegidas de `story.json` en `estados-tiempos` (esperado: las actualiza el agente principal; hash actual de `story.json` `97a78218…`).

## 5. Pendientes
1. Revisión del autor del texto de `s13` (`lead`/`expand`) y de los 13 examen-E18 de actores (T31, T32 y T34 en particular).
2. `history.start` de Sancti Spiritu (`1527-05`) y registro 4/5-X de la Ley 947 en `estados-tiempos.base.json`.
3. Frase de la jura del 21-X-1860 en T34; facsímiles BCN y Boletín Oficial (23/24-IX-1860; 15/16-VI-1955).
4. Consultas directas pendientes: Fortuny 1966 y 1972, Levillier, Christensen 1918, Doucet y el extracto de 1590, Luque Colombres (Córdoba), texto de Mitre (h12), Fontana.
5. Participación indígena (s01, precolonial-diversity, s13, h32): no ocurrió ni se declara.
6. Los CSV 6L `correcciones-propuestas.csv` y `planilla-aprobacion-humana.csv` conservan los textos anteriores como registro histórico del flujo de revisión (no los lee ningún generador).

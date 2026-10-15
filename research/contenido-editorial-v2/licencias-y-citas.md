# Licencias y citas (Fase 5H)

Cómo trata el paquete 4C.1 las fuentes, para que **una licencia no bloquee por reflejo una referencia bibliográfica** ni se tome como permiso para reproducir textos o transformar cartografía. Nada de lo que sigue es asesoramiento jurídico: los casos dudosos están listados en §4 para revisión jurídica.

## 1. Los cinco usos (A–E)

| Uso | Qué es | Qué exige | Estado en el paquete |
|---|---|---|---|
| **A** Referencia bibliográfica | Citar la obra (autoría, título, publicación, localizador) | Nada: referirse a una obra no la reproduce | Todas las fuentes (`usos.referenciaBibliografica = sí`) |
| **B** Información factual | Usar hechos y datos (fechas, cifras, cronologías), que no están protegidos, con atribución | Atribución; no copiar la expresión ni la selección de la obra | Todas |
| **C** Cita textual breve | Frase corta entre comillas «…» con atribución y localizador | Brevedad, comillas y fuente; para obras sin licencia o restrictivas, confirmar | Solo donde se leyó el texto (`texto completo` o `parcial`) |
| **D** Reproducción de contenido protegido | Texto extenso, capítulos, tablas, figuras | Licencia que lo permita y que sea compatible con el uso del atlas | **Ninguna fuente**: nada se reproduce (`no`) |
| **E** Transformación y redistribución de mapas o imágenes | Recortar, redibujar, georreferenciar o redistribuir cartografía o imágenes | Licencia que permita obras derivadas y redistribución, y fuente con procedencia | **Ninguna**: el paquete no contiene mapas ni imágenes (`n/a`) |

## 2. Reglas

1. **Una licencia NC-ND de la publicación original no impide A ni B**: se puede citar la obra y usar sus datos factuales con atribución. **Sí impide D y E**: no se reproduce el texto ni se transforma su cartografía o sus figuras. La regla `v2-licencia-nd` exige documentar esos casos para revisión jurídica y `v2-nd-respaldo` impide usar una obra ND como respaldo principal de un hecho (solo contexto o contraste).
2. **Una licencia NC-SA o CC BY-SA tampoco autoriza reproducir** por el hecho de estar declarada: aquí solo se cita y se parafrasea. Si el atlas reprodujera texto habría que revisar «no comercial» y «compartir igual» frente a la cesión del punto 13 de las bases del concurso (uso, reproducción y transformación sin límite).
3. **«Sin licencia visible» no equivale a «libre»**: solo uso A, B y C; D queda en `no` (regla `v2-usos`).
4. **Textos de normas** (leyes, decretos, tratados): son textos oficiales; las transcripciones de educ.ar, de bibliotecas y de Wikisource tienen licencias propias que no se revisaron: solo se parafrasean y se citan.
5. **Cartografía:** no se usan ni se transforman capas del IGN ni imágenes de ninguna fuente; `autorizacionCartografica = sin_cartografia` en los 14 acontecimientos. Las copias de trabajo de la Fase 5C no se redistribuyen.
6. **Dónde va la licencia en los datos:** `license` (3A) describe el uso que el atlas hace de la fuente; la licencia de la **obra** va en `editorial.licenciaObra`. Esa separación **no es un atajo para esquivar el validador 3A**: es la que corresponde a una referencia bibliográfica, y está protegida por reglas (`v2-usos`, `v2-licencia-nd`, `v2-nd-respaldo`, `v2-compat-3a`). El validador 3A rechazaría una fuente que pusiera «CC BY-NC-ND» como licencia de uso (se comprueba en `scripts/run_tests.cjs`); no rechaza una referencia declarada como tal.

## 3. Estado por fuente

| Id | Lectura | Licencia de la obra | A | B | C | D | E | Usada |
|---|---|---|---|---|---|---|---|---|
| `ordenanza-intendentes-1782` | parcial | CC BY-SA 4.0 (transcripción colaborativa) | sí | sí | sí | no | n/a | sí |
| `pacto-pilar-1820` | texto completo | Texto de época o norma: sin derechos de autor; la copia es de la Bibli | sí | sí | sí | no | n/a | sí |
| `tratado-cuadrilatero-1822` | parcial | Texto de época o norma: sin derechos de autor; el archivo de educ.ar d | sí | sí | sí | no | n/a | sí |
| `ley-fundamental-1825` | texto completo | Texto de época o norma: sin derechos de autor; el archivo de educ.ar d | sí | sí | sí | no | n/a | sí |
| `acuerdo-san-nicolas-1852` | parcial | Texto de época o norma: sin derechos de autor; la copia es de la Bibli | sí | sí | sí | no | n/a | sí |
| `constitucion-1853` | parcial | Texto de época; la transcripción de Wikisource declara CC BY-SA 4.0 | sí | sí | sí | no | n/a | sí |
| `pacto-flores-1859` | parcial | Texto de época | sí | sí | sí | no | n/a | sí |
| `ley-28-1862` | texto completo | Texto de época; la transcripción de Wikisource declara CC BY-SA 4.0 | sí | sí | sí | no | n/a | sí |
| `ley-947-1878` | texto completo | CC BY-SA 4.0 (transcripción colaborativa) | sí | sí | sí | no | n/a | sí |
| `ley-1532-1884` | parcial | Texto de época o norma: sin derechos de autor | sí | sí | sí | no | n/a | sí |
| `ley-14037-1951` | parcial | Documento oficial del Congreso | sí | sí | sí | no | n/a | sí |
| `ley-14408-1955` | parcial | Texto de época o norma: sin derechos de autor; texto oficial de argent | sí | sí | sí | no | n/a | sí |
| `ley-23775-1990` | parcial | Texto de época o norma: sin derechos de autor; texto de la Biblioteca  | sí | sí | sí | no | n/a | no |
| `ruffini-2012` | parcial | Sin licencia declarada visible | sí | sí | sí | no | n/a | sí |
| `dejong-ratto-2008` | parcial | CC BY-NC-SA 4.0 (declarada en el pie de la revista) | sí | sí | sí | no | n/a | sí |
| `dejong-2022` | resumen | Derechos reservados (TeseoPress) | sí | sí | no | no | n/a | no |
| `navarro-floria-2002` | resumen | CC BY 4.0 | sí | sí | no | no | n/a | sí |
| `navarro-floria-1999` | parcial | Sin licencia declarada visible (Scripta Nova; acceso abierto, licencia | sí | sí | sí | no | n/a | sí |
| `chiaramonte-1997` | solo cita | Sin licencia declarada visible (libro con derechos; se consultó una re | sí | sí | no | no | n/a | sí |
| `iglesias-moralejo-americania` | resumen | CC BY-NC-ND 4.0 (verificada en 5C) | sí | sí | no | no | n/a | no |
| `ceriani-lavazza-2013` | parcial | Sin licencia declarada visible | sí | sí | sí | no | n/a | sí |
| `piantoni-pierucci-2021` | resumen | CC BY-NC-SA 2.5 (declarada en el registro; acceso al PDF restringido) | sí | sí | no | no | n/a | sí |
| `williams-castellanos-2020` | resumen | Sin licencia declarada visible (Chungará; licencia no listada en la pá | sí | sí | no | no | n/a | sí |
| `ferrari-boixados-2022` | parcial | CC BY-NC-SA 4.0 (según la ficha de la revista) | sí | sí | sí | no | n/a | sí |
| `giudicelli-2018` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `montes-1998` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `ratto-2011` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | no |
| `dejong-2009` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | no |
| `vezub-dejong-2019` | parcial | CC BY-NC-SA 4.0 (declarada en el PDF) | sí | sí | sí | no | n/a | sí |
| `ley-947-1878-rn` | texto completo | Texto de época; la transcripción no declara licencia propia | sí | sí | sí | no | n/a | sí |
| `ley-215-1867-educar` | parcial | Texto de época; la transcripción no declara licencia propia | sí | sí | sí | no | n/a | sí |
| `decreto-905-1990` | texto completo | Texto de época o norma: sin derechos de autor | sí | sí | sí | no | n/a | sí |
| `ley-23775-1990-actualizada` | texto completo | Texto de época o norma: sin derechos de autor | sí | sí | sí | no | n/a | sí |
| `legislatura-tdf-2021` | parcial | Sin licencia declarada visible | sí | sí | sí | no | n/a | sí |
| `constitucion-tdf-1991` | parcial | Texto de época o norma: sin derechos de autor | sí | sí | sí | no | n/a | sí |
| `comadran-ruiz` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `salinas-de-vico-2006` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `pacto-flores-1859-educar` | texto completo | Texto de época; la transcripción no declara licencia propia | sí | sí | sí | no | n/a | sí |
| `moreno-2017` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `leoni-1996` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `zink-2007` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | sí |
| `hcdn-proyecto-3198-2021` | texto completo | Documento parlamentario | sí | sí | sí | no | n/a | sí |
| `iglesias-moralejo-2022` | resumen | CC BY-NC-ND 4.0 | sí | sí | no | no | n/a | sí |
| `vidal-2015` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | no |
| `foerster-vezub-2011` | parcial | Sin licencia declarada visible; solo se cita y se parafrasea | sí | sí | sí | no | n/a | no |
| `ley-26552-2009` | solo cita | Texto de época o norma: sin derechos de autor | sí | sí | no | no | n/a | no |
| `constitucion-1994-art75-inc17` | resumen de herramienta | Texto de época o norma: sin derechos de autor | sí | sí | no | no | n/a | no |
| `ley-24071-1992` | resumen de herramienta | Texto de época o norma: sin derechos de autor | sí | sí | no | no | n/a | no |
| `sentencia-napalpi-2022` | solo cita | Documento judicial | sí | sí | no | no | n/a | no |
| `corteidh-lhaka-honhat-2020` | solo cita | Documento judicial internacional | sí | sí | no | no | n/a | no |
| `hcdn-proyecto-chaco-2026` | texto completo | Documento parlamentario | sí | sí | sí | no | n/a | no |
| `mariman-et-al-2006` | solo cita | Derechos reservados | sí | sí | no | no | n/a | no |
| `lobos-2015` | solo cita | Derechos reservados | sí | sí | no | no | n/a | no |

## 4. Casos que necesitan revisión jurídica (32 fuentes)

Ordenados por prioridad. Ninguno bloquea la corroboración documental; todos bloquean la **autorización de derechos** (`autorizacionDerechos = pendiente`).

| Prioridad | Id | Licencia de la obra | Motivo |
|---|---|---|---|
| alta | `iglesias-moralejo-2022` | CC BY-NC-ND 4.0 | Licencia NC-ND de la publicación original: no impide citarla como referencia bibliográfica ni usar información factual (usos A y B); sí impide reproducirla o transformarla (D y E), que no se hacen (prioridad alta: confirmar con criterio jurídico, D-05). |
| alta | `iglesias-moralejo-americania` | CC BY-NC-ND 4.0 (verificada en 5C) | Licencia NC-ND de la publicación original: no impide citarla como referencia bibliográfica ni usar información factual (usos A y B); sí impide reproducirla o transformarla (D y E), que no se hacen (prioridad alta: confirmar con criterio jurídico, D-05). |
| media | `ceriani-lavazza-2013` | Sin licencia declarada visible | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `comadran-ruiz` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `dejong-2009` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `dejong-ratto-2008` | CC BY-NC-SA 4.0 (declarada en el pie de la revista) | CC BY-NC-SA: se cita y se parafrasea sin reproducir; si se reprodujera texto habría que revisar la compatibilidad con el uso no comercial, con compartir igual y con la cesión del punto 13 de las bases (prioridad media, D-05). |
| media | `ferrari-boixados-2022` | CC BY-NC-SA 4.0 (según la ficha de la revista) | CC BY-NC-SA: se cita y se parafrasea sin reproducir; si se reprodujera texto habría que revisar la compatibilidad con el uso no comercial, con compartir igual y con la cesión del punto 13 de las bases (prioridad media, D-05). |
| media | `foerster-vezub-2011` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `giudicelli-2018` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `hcdn-proyecto-3198-2021` | Documento parlamentario | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `hcdn-proyecto-chaco-2026` | Documento parlamentario | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `legislatura-tdf-2021` | Sin licencia declarada visible | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `leoni-1996` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `montes-1998` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `moreno-2017` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `navarro-floria-1999` | Sin licencia declarada visible (Scripta Nova; acceso abierto | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `piantoni-pierucci-2021` | CC BY-NC-SA 2.5 (declarada en el registro; acceso al PDF res | CC BY-NC-SA: se cita y se parafrasea sin reproducir; si se reprodujera texto habría que revisar la compatibilidad con el uso no comercial, con compartir igual y con la cesión del punto 13 de las bases (prioridad media, D-05). |
| media | `ratto-2011` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `ruffini-2012` | Sin licencia declarada visible | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `salinas-de-vico-2006` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `vezub-dejong-2019` | CC BY-NC-SA 4.0 (declarada en el PDF) | CC BY-NC-SA: se cita y se parafrasea sin reproducir; si se reprodujera texto habría que revisar la compatibilidad con el uso no comercial, con compartir igual y con la cesión del punto 13 de las bases (prioridad media, D-05). |
| media | `vidal-2015` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| media | `zink-2007` | Sin licencia declarada visible; solo se cita y se parafrasea | Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media). |
| baja | `constitucion-1853` | Texto de época; la transcripción de Wikisource declara CC BY | CC BY-SA de la transcripción colaborativa: solo se cita y se parafrasea; reproducirla impondría compartir igual (prioridad baja). |
| baja | `dejong-2022` | Derechos reservados (TeseoPress) | Obra con derechos reservados: solo referencia bibliográfica y datos factuales (prioridad baja). |
| baja | `ley-28-1862` | Texto de época; la transcripción de Wikisource declara CC BY | CC BY-SA de la transcripción colaborativa: solo se cita y se parafrasea; reproducirla impondría compartir igual (prioridad baja). |
| baja | `ley-947-1878` | CC BY-SA 4.0 (transcripción colaborativa) | CC BY-SA de la transcripción colaborativa: solo se cita y se parafrasea; reproducirla impondría compartir igual (prioridad baja). |
| baja | `ley-fundamental-1825` | Texto de época o norma: sin derechos de autor; el archivo de | El archivo de educ.ar declara licencias propias para cada transcripción y no se revisaron (prioridad baja: texto de una norma, solo se parafrasea). |
| baja | `lobos-2015` | Derechos reservados | Obra con derechos reservados: solo referencia bibliográfica y datos factuales (prioridad baja). |
| baja | `mariman-et-al-2006` | Derechos reservados | Obra con derechos reservados: solo referencia bibliográfica y datos factuales (prioridad baja). |
| baja | `ordenanza-intendentes-1782` | CC BY-SA 4.0 (transcripción colaborativa) | CC BY-SA de la transcripción colaborativa: solo se cita y se parafrasea; reproducirla impondría compartir igual (prioridad baja). |
| baja | `tratado-cuadrilatero-1822` | Texto de época o norma: sin derechos de autor; el archivo de | El archivo de educ.ar declara licencias propias para cada transcripción y no se revisaron (prioridad baja: texto de una norma, solo se parafrasea). |

## 5. Lo que no se hizo

- No se consultó a ningún titular de derechos ni a ninguna institución; no se solicitó permiso a nadie (IGN incluido).
- No se revisó el texto de ninguna licencia más allá de lo declarado en la ficha o el pie de cada obra.
- No se resolvió el alcance de la cesión del punto 13 de las bases para contenido que provenga de comunidades (decisión D-13 de 5C).

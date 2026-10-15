# Decisiones pendientes (Fase 5C)

14/10/2026. Lo que **no** se puede resolver desde el escritorio y le toca decidir a una persona (el usuario, un especialista o las organizaciones). Cada ítem dice qué se recomienda, pero **no se aplicó nada**. Los identificadores `D-NN` son los que citan `ejemplos/` y los demás informes.

Orden sugerido: primero lo que bloquea la integración (D-01, D-12), luego lo que cambia lo que se muestra (D-02 a D-04, D-10), y en paralelo lo que lleva más tiempo (D-05, D-07, D-13, D-11).

| ID | Tema | Bloquea | Quién decide |
|---|---|---|---|
| D-01 | Cómo coordinar con la fase 5D en curso | Integración | Usuario |
| D-02 | Fecha del Pacto de Flores | Un acontecimiento | Revisión histórica |
| D-03 | Fecha de la Ley 947 y de la Ley 215 | Un acontecimiento | Revisión histórica |
| D-04 | Cómo mostrar un hecho con cierre divergente | Alzamiento diaguita | Revisión histórica + diseño |
| D-05 | Fuentes con licencia NC-ND o NC-SA | Fuentes y validador | Criterio jurídico |
| D-06 | Salinas Grandes: segunda línea de investigación | Un acontecimiento | Revisión histórica |
| D-07 | Fuentes de autoría indígena | Todo contenido indígena | Usuario + organizaciones |
| D-08 | Denominaciones y etnónimos | Texto y etiquetas | Organizaciones + especialistas |
| D-09 | Citar o no expresiones de época | Ley 947 y 1853 | Organizaciones + edición |
| D-10 | Ley 14.037: página 1202 y constitución chaqueña | Un acontecimiento | Revisión histórica |
| D-11 | Malvinas, Atlántico Sur y Antártida | Ley 23.775 y hilo de 5D | Criterio jurídico |
| D-12 | Promover cuatro acontecimientos | Cuatro acontecimientos | Usuario + revisión histórica |
| D-13 | Consulta con organizaciones indígenas | Contenido indígena | Usuario (autorización) |
| D-14 | Capas del IGN «1782» y 1943–1954 | Cartografía | Otra fase |
| D-15 | Corrección de la Fase 4C | Paquete 4C | Usuario |
| D-16 | Revisión especializada | Todo | Usuario |

---

## D-01 · Coordinación con la Fase 5D

**Situación.** Durante esta fase apareció en `frontend/` una integración provisional del paquete 4C (`src/domain/editorial.ts`, `scripts/build-editorial.mjs`, `public/data/editorial/`). Su constructor lee `research/contenido-editorial/` y **falla si no hay exactamente 10 sólidos y 5 condicionados**. Por eso 5C no modificó 4C.
**Opciones.** (a) Emitir una revisión de 4C con los campos v2 y adaptar el constructor de 5D; (b) dejar 4C intacto y cargar 5C como una capa de revisión aparte.
**Recomendación.** (a), en una fase propia, empezando por los siete ejemplos como modelo. Hasta entonces no integrar.

## D-02 · Fecha del Pacto de San José de Flores

**Hechos.** Colofón: «diez días del mes de noviembre» (dos transcripciones); los textos de 1860 lo llaman «el Convenio del 11 de Noviembre»; un material de cátedra lo explica como firma el 10 y ratificación el 11 (sin documento).
**Opciones.** (a) «10 de noviembre de 1859» con la nota «se lo cita también como del 11»; (b) mostrar ambas como firma y ratificación; (c) esperar el instrumento de ratificación.
**Recomendación.** (a) ahora y (c) como tarea de revisión. Los ejemplos usan (a).

## D-03 · Fecha de la Ley 947 (y de la Ley 215)

**Hechos.** Sanción y promulgación el **4** de octubre (transcripción de educ.ar, del Registro Nacional 1878/31 p. 57) o el **5** (Wikisource). La ley de 1867 se cita «de 13» o «del 23 de agosto».
**Opciones.** (a) Mostrar solo «octubre de 1878»; (b) «4 de octubre» con nota; (c) esperar el volumen del Registro Nacional.
**Recomendación.** (a) hasta cotejar el volumen (c). Los ejemplos usan (a).

## D-04 · Cierre del Gran Alzamiento Diaguita

**Hechos.** 1637 (relato del gobernador), 1640 (Giudicelli) o 1643 (Montes; Ferrari Bisceglia y Boixadós).
**Opciones.** (a) Mostrar «desde 1630» y listar los tres cierres con su autor; (b) elegir 1643 por convención; (c) mostrar el intervalo 1630–1643 con «c.».
**Recomendación.** (a): es lo que el contrato v2 representa (`extremos: divergentes`). Requiere un diseño de interfaz que no existe aún.

## D-05 · Fuentes con licencia NC-ND o NC-SA

**Hechos.** Iglesias y Moralejo (2022) es **CC BY-NC-ND 4.0**; el validador 3A rechaza esa licencia aunque solo se cite. De Jong y Ratto (2008), Ferrari Bisceglia y Boixadós (2022) y Vezub y de Jong (2019) son CC BY-NC-SA 4.0. Las bases del concurso (punto 13) piden cesión sin límite de uso y transformación.
**Opciones.** (A) Conservadora: no usar como respaldo ninguna fuente con ND; las NC-SA se citan y parafrasean sin reproducir. (B) Separar la licencia de la obra de la de uso y relajar el validador para obras solo citadas.
**Recomendación.** (A) hasta tener criterio jurídico; no ejecutar (B) por ingeniería. Los ejemplos aplican (A): Iglesias y Moralejo no respalda ningún hecho.

## D-06 · Salinas Grandes

**Hechos.** Fecha y cifra provienen de un solo grupo de investigación y de un legajo que no se consultó.
**Opciones.** (a) Mantener retenido; (b) buscar otra línea (otros autores del área arauco-pampeana, o el legajo) y reevaluar; (c) publicarlo como condicionado con sus reservas.
**Recomendación.** (b) y mientras tanto (a). Ver también D-07 (correspondencia de Calfucurá).

## D-07 · Fuentes de autoría indígena

**Situación.** Ninguna fuente leída lo es. Pistas en `revision-indigena.md` §2.5 (correspondencia de caciques, historiografía mapuche, sentencias con testimonios).
**Decisión.** Qué se lee primero y quién verifica la autoría de cada una; si se acepta publicar contenido indígena sin una fuente de voz indígena (hoy el contrato lo obliga a declarar la ausencia).
**Recomendación.** Priorizar esta tarea sobre sumar hechos.

## D-08 · Denominaciones y etnónimos

«Gran Alzamiento Diaguita», «diaguita/calchaquí/kakano», «Confederación», «ranqueles», «tobas/qom», «mataguayos», «pueblos originarios/indígenas». Tabla en `revision-indigena.md` §2.2.
**Recomendación.** No fijarlas sin consulta (D-13); mientras tanto presentarlas como nombres de la bibliografía, no escribir «mataco» y no adoptar «guerra de la Independencia Diaguita».

## D-09 · Expresiones de época

«indios bárbaros» (Ley 947), «tribus», «indios» (Constitución 1853, Ley 215).
**Opciones.** (a) Cita textual entre comillas con aclaración; (b) paráfrasis; (c) nota de contexto.
**Recomendación.** (a), sujeta a lo que digan las organizaciones; la regla `v2-vocabulario` impide usarlas fuera de comillas.

## D-10 · Ley 14.037: texto sancionado y constitución chaqueña

**Hechos.** La copia de la HCDN omite la página 1202 (arts. 1–20 del texto sancionado). La constitución chaqueña se fecha el 21 (Leoni de Rosciani) o el 22 de diciembre de 1951.
**Opciones.** (a) Promover con la reserva; (b) obtener el Boletín Oficial del 10/8/1951 o el Diario de Sesiones completo antes de promover.
**Recomendación.** (b) si es barato; si no, (a).

## D-11 · Malvinas, islas del Atlántico Sur y Antártida

**Hechos.** El decreto 905/90 observó el párrafo de límites de la Ley 23.775; el párrafo sobre lo que comprende la provincia es de 2009. Las capas censales incluyen unidades insulares y antárticas por criterio del autor de la base. 5D prepara un hilo «Malvinas» sin fuentes.
**Decisión.** Criterio jurídico y editorial sobre qué se afirma, con qué fuentes y cómo se rotula. Revisión jurídica **antes** de publicar.
**Recomendación.** No redactar el hilo hasta tenerla.

## D-12 · Promover cuatro acontecimientos

**Propuesta 5C.** Pasar de «condicionado» a «sólido» (en revisión, no validado): Gran Alzamiento Diaguita, Ley 947, Ley 14.037 y Ley 23.775, **con las reservas registradas**; Salinas Grandes sigue retenido.
**Implica.** Actualizar `excluded.json` (que 5D hoy llena desde 4C) y adaptar el constructor (D-01). La Ley 23.775 y la 947 además requieren corregir 4C (D-15).
**Decide.** El usuario con revisión histórica; los criterios están en `verificacion-hechos.md` §0 y se pueden discutir.

## D-13 · Consulta con organizaciones indígenas

No se contactó a nadie ni se afirma que haya habido consulta. Se necesita **autorización expresa** para definir con quién, cómo y dónde se registra (`consulta.registro`), a partir del Convenio 169 de la OIT (Ley 24.071; su articulado no se leyó) y de las propias organizaciones. Incluye la cesión de uso (punto 13 de las bases) del contenido que provenga de comunidades.

## D-14 · Capas del IGN «1782» y 1943–1954

Documentado, no corregido: las capas «1782» muestran la configuración de 1783 (Comadrán Ruiz; Salinas de Vico) y la capa 1943–1954 rotula «Provincia» a territorios nacionales. La corrección es de otra fase y exige permiso escrito del IGN (no solicitado).

## D-15 · Corrección de la Fase 4C

La fe de erratas (`verificacion-hechos.md` §5, E-01 a E-09) no se aplicó porque 5D lee `research/contenido-editorial/` y exige 10 sólidos y 5 condicionados. **Ningún error de esa lista está hoy publicado en el prototipo** (los hechos afectados están retenidos), pero sí afecta a los motivos de `excluded.json` y a los textos de los períodos `corte-1895` y `actualidad`.
**Opciones.** (a) Editar 4C y adaptar el constructor; (b) mantener 4C como histórico y emitir 4C.1.
**Recomendación.** (b).

## D-16 · Revisión especializada pendiente

Roles necesarios (no nombres): historiadora o historiador del período colonial y del Noroeste; de la frontera pampeana y patagónica del siglo XIX; del derecho patrio y de los territorios nacionales; especialista en historia indígena; representantes de organizaciones diaguitas, mapuche-tehuelches, ranqueles, qom, moqoit, pilagá, wichí, nivaclé y otras que correspondan; revisión jurídica (Malvinas, Antártida, licencias, cesión); revisión lingüística de las denominaciones.

# Revisión de las representaciones indígenas (Fase 5C)

14/10/2026. Examen crítico de cómo el paquete editorial (Fase 4C, y lo que de él publica el prototipo de la Fase 5D) representa a los pueblos indígenas, y de lo que haría falta para hacerlo mejor.

> **Límite que no se puede perder de vista.** No se realizó ninguna consulta con comunidades, organizaciones indígenas ni especialistas, y **este informe no afirma que se haya hecho**. Todo lo que sigue es una revisión de escritorio de fuentes publicadas. Las marcas **[T]** (texto leído, con localizador verificable), **[R]** (referencia indirecta) e **[Inf]** (inferencia) son las de `verificacion-hechos.md`.

## 1. Qué representaciones hay hoy

| Dónde | Qué dice | Fuentes |
|---|---|---|
| Período «antes de la colonización» (`gp-1` en 5D) | Sociedades diversas, ocupación humana de miles de años; sin mapa | Dos resúmenes (Piantoni y Pierucci 2021; Williams y Castellanos 2020) |
| Período colonial (`gp-2` en 5D) | El Chaco fue un territorio de frontera con marcada autonomía indígena | Ceriani Cernadas y Lavazza 2013 (pp. 145–146) |
| Gran Alzamiento Diaguita | Hecho de agencia indígena, retenido en 5D | Ahora tres trabajos leídos (ver `verificacion-hechos.md`) |
| Calfucurá en Salinas Grandes | Hecho de agencia y diplomacia indígenas, retenido en 5D | Cuatro obras de un mismo grupo |
| Ley 947 y Constitución de 1853 (art. 64 inc. 15) | Cómo el Estado nombra y trata a los pueblos | Normas de época |
| Advertencia `NO_TERRITORIO_INDIGENA` (3B) | Las capas censales no representan territorios indígenas | Paquete de datos |
| «Actualidad» | La continuidad indígena actual **no está tratada**: «pendiente» | — |

## 2. Examen crítico

### 2.1 Quién habla: no hay voz indígena en las fuentes leídas

- De las **40 fuentes** inventariadas en 5C, **ninguna de autoría indígena fue leída**. Dos figuran con esa autoría en el inventario y no se leyeron: *¡…Escucha, winka…!* (Marimán, Caniuqueo, Millalén y Levil, 2006, descritos como mapuche en reseñas **[R]**) y la correspondencia de Calfucurá compilada por Lobos (2015, mediada por secretarios y por la edición **[R]**).
- La documentación del Gran Alzamiento es, en lo esencial, la del gobernador que lo combatió: Ferrari Bisceglia y Boixadós lo dicen expresamente (las cartas son «informes de carácter oficial elaborados desde la perspectiva e impronta de quien fuera el responsable de controlar el levantamiento», p. 275; los grupos calchaquíes aparecen «como los únicos responsables del conflicto», p. 292 **[T]**).
- La Ley 947, la Constitución de 1853 y los tratados son textos estatales sobre pueblos que no participaron en ellos.
- **Consecuencia editorial:** cada hecho de contenido indígena queda marcado con una incidencia `falta_de_fuente` (contrato v2) y no puede pasar a «validado» sin que conste una consulta (`consulta.registro`).

### 2.2 Nombres y categorías coloniales

El paquete usa nombres de la bibliografía que **no son necesariamente autodenominaciones** y algunos son problemáticos:

| Término en el paquete | Origen y problema | Evidencia | Propuesta |
|---|---|---|---|
| «mataco-mataguayos» (4C, período colonial) | «Mataco» es un término que los propios hablantes consideran hoy despectivo; la familia lingüística se llama mataguaya | Vidal (2015), p. 1 **[T]** | Escribir «familia mataguaya (wichí, nivaclé, chorote)» y no usar «mataco» (hecho en los ejemplos; la regla `v2-vocabulario` lo detecta fuera de comillas) |
| «tobas», «abipones», «pilagás», «mbayás», «payaguás» | Etnónimos de la bibliografía que sintetiza a Lucaioli (2010); varios tienen otro nombre actual | Ceriani Cernadas y Lavazza, p. 145 **[T]** | Consultar el nombre que usa cada pueblo; una búsqueda sugiere «qom» para «toba» y que en el oeste de Salta se sigue usando «toba» **[R]** |
| «chulupí» | Se señaló como despectivo para el pueblo nivaclé | Wikipedia **[R]** | No usarlo; confirmar |
| «diaguita», «calchaquí», «diaguito-calchaquí», «kakano» | Designaciones de la historiografía; «kakano o diaguita» agrupa a poblaciones «por designaciones lingüísticas y étnicas» | Ferrari Bisceglia y Boixadós, p. 273 **[T]** | Presentarlos como nombres de la bibliografía; Giudicelli advierte que sería imprudente fijar fronteras étnicas (p. 135 **[T]**) |
| «Gran Alzamiento Diaguita» | Nombre dado por Montes; Montes lo llamaba también «guerra de la Independencia Diaguita» (p. 58 **[T]**) | F&B p. 274; Montes | Decisión D-08; no adoptar «guerra de la Independencia» |
| «Confederación» (Calfucurá) | Categoría historiográfica que las propias autoras cuestionan: distinguen coaliciones puntuales de un cacicazgo más duradero | De Jong y Ratto 2008, resumen **[T]** | Escribir «coalición» o «cacicazgo» según el caso |
| «boroganos», «ranqueles» | Etnónimos de la bibliografía; un autor rankülche usaría «mamülche-rankülche» **[R]**, sin leer | Búsqueda | Consultar |
| «tribus», «indios», «indios bárbaros» | Términos de época del texto estatal (Ley 947, Ley 215, Constitución 1853) | Normas **[T]** | Solo entre comillas y con la aclaración «expresión de época» (regla `v2-vocabulario`) |
| «desierto», «malón» | Categorías del discurso estatal y de la crónica; Navarro Floria analiza el «desierto» como discurso (resumen **[R]**) | — | Solo como objeto de análisis, entre comillas |
| «pueblos originarios» / «pueblos indígenas» | La Constitución usa «pueblos indígenas argentinos» (art. 75, inc. 17 **[R]**: lectura de una herramienta que resume) | — | Decidir con las organizaciones cómo nombrarlos en la interfaz (D-08) |

### 2.3 Identidades que no son universales ni estables

Las propias fuentes leídas muestran lo que un mapa de «pueblos» ocultaría:
- **Movilidad y origen transandino.** Calfucurá nació en Pitrufquén y formó su cacicazgo al pie del volcán Llaima; llegó a la Pampa y se instaló en un lugar que antes ocupaban los boroganos (De Jong 2009, p. 21 y nota 11; De Jong y Ratto 2008 **[T]**). La Pampa, la Patagonia y la Araucanía formaban un espacio de relaciones que hoy cruza una frontera internacional (Vezub y de Jong 2019 **[T]**).
- **Alianzas y rivalidades entre grupos indígenas.** En el Gran Alzamiento hubo grupos pulares aliados de los españoles («indios amigos») (Ferrari Bisceglia y Boixadós, p. 275 **[T]**); en la Pampa, relaciones tensas entre ranqueles y la coalición recién llegada (De Jong y Ratto 2008 **[T]**). No existe «un» bando indígena.
- **Categorías cambiantes.** El valle de Calchaquí se definió «negativamente, por ausencia» y con una lógica colonial; los nombres de grupos cambian con las políticas de reducción y «desnaturalización» (Giudicelli 2018, pp. 135–137 **[T]**).
- **Reglas del atlas derivadas:** no dibujar «áreas culturales» cerradas; no escribir «el pueblo X vivía en Y» sin fuente y fecha; mostrar hechos relacionales (acuerdos, alianzas, desplazamientos) en lugar de pertenencias.

### 2.4 La violencia y el Estado

- El paquete cita la Ley 947 y la Ley 215 como textos del Estado: la Ley 215 prevé «someterlas y arrojarlas al Sud de los Ríos Negro y Neuquén» (art. 4 **[T]**). **No se narran las campañas de 1879–1884 ni sus consecuencias** porque no hay fuente leída (Ver `verificacion-hechos.md` §2.3).
- Hay fuentes que podrían cubrir esa ausencia con otra mirada, ninguna leída: la sentencia del juicio por la verdad de **Napalpí** (Chaco, masacre del 19/7/1924; sentencia de 2022 leída en castellano, qom y moqoit, que reconoce la responsabilidad del Estado y califica los hechos como crímenes de lesa humanidad **[R]**) y el caso **Lhaka Honhat** (Corte IDH, 6/2/2020, propiedad comunitaria en Salta **[R]**). Se registran como candidatas (`ejemplos/excluded.example.json`).
- Navarro Floria (2002, resumen **[R]**) y De Jong y Ratto (2008 **[T]**) permiten no presentar la expansión estatal como inevitable ni a los pueblos indígenas como mero obstáculo.

### 2.5 Cómo llegar a la voz indígena (pistas, todas sin leer)

Cada pista exige **verificar la autoría antes de citarla como indígena**:
1. **Correspondencia de caciques.** Calfucurá, Namuncurá, Sayhueque y otros escribieron por «secretarías»; Lobos (2015) compila 127 cartas de Calfucurá **[R]**. Vezub y de Jong (2019, p. 8 **[T]**) la presentan como «seguramente la producción escritural más significativa de las pampas» y describen la práctica escritural indígena como herramienta política. La escritura está mediada.
2. **Historiografía mapuche.** Marimán, Caniuqueo, Millalén y Levil (2006); Vezub y de Jong (p. 10) citan además, como reflexiones sobre el presente, a Chihuailaf (1999), Millanca Olivares (2015), Pairican Padilla (2016), Cayuqueo (2017) y Huenchumilla (2017) (bibliografía, p. 10 **[T]**; el texto **no** dice quién es de qué pueblo).
3. **Término propio de la historia.** *Awkan* es, entre los mapuche, el término definitorio para rememorar las campañas militares de expansión estatal (Vezub y de Jong, p. 8 **[T]**): un ejemplo de categoría que el atlas debería incorporar con su sentido, no traducir como «guerra».
4. **Memoria y oralidad.** Una búsqueda mostró obras de memoria de la Patagonia (Moyano 2013; Nahuelquir 2014), textos de un autor rankülche (G. Canuhé) y de un escritor wichí (A. «Leckott» Zamora), y los libros de la colección *Pueblos indígenas en la Argentina* del Ministerio de Educación **[R]**: la autoría y la edición de cada una hay que confirmarlas.
5. **Sentencias con testimonios** (Napalpí, Lhaka Honhat) y **registros oficiales** (INAI; Censo 2022 del INDEC): pendientes.

### 2.6 La continuidad actual y el marco de derechos

El atlas no debe presentar a los pueblos indígenas solo en el pasado. Marco a leer (por herramienta que resume; falta el texto literal **[R]**): art. 75, inc. 17 de la Constitución («reconocer la preexistencia étnica y cultural de los pueblos indígenas argentinos»; posesión y propiedad comunitarias de las tierras que tradicionalmente ocupan; participación en la gestión de sus recursos); Ley 24.071 (Convenio 169 de la OIT, sancionada el 4/3/1992, B.O. 20/4/1992); Ley 26.160 (emergencia territorial, 2006, prorrogada: vigencia a verificar). El Convenio 169 se cita en la bibliografía como marco de la consulta previa: **su articulado no se leyó**.

## 3. Afirmaciones que requieren consulta comunitaria

Antes de publicar, deberían consultarse las **organizaciones y comunidades de los pueblos nombrados** (y especialistas), no una persona en nombre de todas:

| # | Afirmación o decisión | Dónde | Por qué | A quién (roles, no nombres) |
|---|---|---|---|---|
| 1 | Nombrar y relatar el «Gran Alzamiento Diaguita» | Evento, período colonial | Nombre de la historiografía; relato basado en documentos coloniales | Comunidades y organizaciones diaguitas; especialistas del Noroeste |
| 2 | «Coalición de 37 caciques», «Confederación», «cacicazgo» | Evento Salinas Grandes | Categorías y cifras de la bibliografía y de documentos estatales | Organizaciones mapuche, ranquel y tehuelche; especialistas |
| 3 | Lista de etnónimos del Chaco | Período colonial | Nombres de la bibliografía; algunos despectivos | Organizaciones qom, moqoit, pilagá, wichí, nivaclé, chorote, abipón |
| 4 | Cómo contar el efecto de la Ley 947 y de las campañas | Ley 947; período 1895 | Es el tema más sensible; no hay fuente leída sobre las consecuencias | Organizaciones mapuche-tehuelche y ranquel; especialistas |
| 5 | Texto del período anterior a la colonización | `gp-1` | Dos resúmenes; el recorte «antes de la colonización» define por el colonizador | Especialistas en arqueología y etnohistoria; organizaciones |
| 6 | Citar «indios bárbaros» y otros términos de época | Ley 947, Constitución 1853 | Cita de época que hiere | Las mismas organizaciones: ¿cita textual, paráfrasis o nota? (D-09) |
| 7 | La **forma** de la consulta | Todo | Una consulta mal hecha es peor que ninguna | Convenio 169 (a leer) y las organizaciones: ¿quién, cómo, dónde se registra? |
| 8 | Cesión de uso (punto 13 de las bases) del contenido que provenga de comunidades | Concurso | Cesión sin límite de uso y transformación | Revisión jurídica |

## 4. Ubicaciones y áreas

- **No se inventa ningún área de ocupación ni ubicación exacta.** Las capas censales no representan territorios indígenas (advertencia de 3B). Los lugares que nombran las fuentes (Valle Calchaquí, Salinas Grandes, Seclantás) figuran como **lugares nombrados sin coordenadas** (`editorial.ubicacion.lugares`, cada uno con `coordenadasPendientes: true` y qué haría falta para ubicarlo).
- Salinas Grandes: la bibliografía habla de territorios «localizados pero no delimitados» y de control «probablemente difuso» (De Jong 2022, resumen **[R]**).
- Para ubicar algo con respeto hace falta, además de una fuente de coordenadas con licencia, una **decisión de la comunidad** sobre si se muestra y cómo (D-13).

## 5. Qué se cambió en los ejemplos (y qué sigue pendiente)

Cambiado: «familia mataguaya» en vez de «mataco-mataguayos»; nombres presentados como nombres de la bibliografía; incidencia `falta_de_fuente` y bloque `sensibilidad` en cada hecho indígena (`consulta: no_iniciada`); notas de terminología (por ejemplo, la expresión «prácticamente vacía» de Ratto no se adopta); mención de la correspondencia de Calfucurá como vía de acceso; el Gran Alzamiento se presenta con su intervalo divergente y con la advertencia sobre la mirada colonial.
Pendiente: leer las obras de §2.5; consulta (D-13); texto de `gp-1` y de «actualidad»; dato del Censo 2022 y del INAI; decisión sobre los términos (D-08, D-09).

## 6. Recomendación de proceso

1. Mantener todo contenido indígena **en revisión** (`consulta: no_iniciada`) hasta que haya un registro.
2. Con autorización expresa del usuario (no se contactó a nadie), definir quién consulta, a quién y cómo se documenta, a partir del Convenio 169 y de las propias organizaciones.
3. Incorporar fuentes de autoría indígena **antes** de ampliar el contenido: es más importante que sumar hechos.

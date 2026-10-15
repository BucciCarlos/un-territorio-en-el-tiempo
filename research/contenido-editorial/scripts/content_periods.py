"""Narrativa por períodos (A contexto · B qué muestra la fuente cartográfica · C qué NO permite concluir).

Principios:
 - Solo se afirma lo respaldado por las fuentes de sources.review.json (o por las del paquete de datos: conicet-deptos-censales).
 - No se presenta 1869–2010 como una secuencia de control territorial.
 - No se usa «territorio vacío» ni se equipara ausencia de polígonos con ausencia de población u organización política.
 - Para los períodos anteriores a 1869 no hay capa cartográfica publicable: la sección B lo dice y explica por qué.
 - No se menciona ninguna fuente restringida por su nombre en los datos (el frontend las bloquea).
"""

CENSAL_B_COMMON = (
    "La capa del corte muestra divisiones censales (departamentos y equivalentes) reconstruidas retrospectivamente por el autor, de la cartografía "
    "actual hacia atrás, con el contorno actual del país. Sirve para ver cómo el sistema estadístico dividía y contaba el espacio en ese censo."
)
CENSAL_C_COMMON = (
    "No muestra control efectivo del Estado, ni territorios o presencia de pueblos indígenas, ni fronteras de la época, ni provincias históricas exactas "
    "(los códigos de provincia son los actuales), ni prueba por sí sola la incorporación de un territorio. Tampoco permite comparar superficies entre cortes."
)

NO_LAYER_B = (
    "No hay capa cartográfica publicable para este período. No se encontró un conjunto de datos abierto y verificado; las capas históricas que publica el IGN "
    "no pueden usarse por su licencia (no admite obras derivadas) y, además, se apoyan en mapas generales de divulgación. Por eso el período se cuenta con "
    "texto y acontecimientos."
)

PERIODS = {
    "precolonial": {
        "summary": "Antes de la colonización europea, el espacio de la actual Argentina estaba habitado por sociedades diversas, con una ocupación humana de miles de años. No hay hoy cartografía abierta y verificada para mostrar sus territorios: este período se cuenta con texto, no con polígonos.",
        "narrative": {
            "contexto": "La arqueología indica una ocupación humana muy antigua: para la Patagonia, algunos autores sitúan el poblamiento inicial hacia 12.000 o 13.000 años antes del presente (Piantoni y Pierucci, 2021, a partir del resumen). En el Noroeste, antes de la expansión del Estado inca había poblaciones con asentamientos y fortificaciones (pukaras) del período de desarrollos regionales; el Estado inca aplicó luego estrategias distintas según las condiciones locales, y en parte del valle Calchaquí medio no se hallaron asentamientos residenciales ni pukaras locales (Williams y Castellanos, 2020, a partir del resumen). Esto muestra sociedades con formas de ocupación y de organización diferentes entre sí, no un panorama uniforme.",
            "queMuestraLaFuente": NO_LAYER_B,
            "queNoPermiteConcluir": "No permite trazar límites ni territorios de pueblos, ni hablar de «áreas culturales» cerradas. La ausencia de polígonos en el mapa no significa ausencia de población ni de organización política. Tampoco permite fechar con precisión la expansión inca ni su alcance en cada valle (no se leyeron los trabajos completos).",
        },
        "sourceIds": ["piantoni-pierucci-2021", "williams-castellanos-2020"],
        "uncertainty": {"level": "high", "kinds": ["imprecise_period", "approximate_boundary"], "note": "Solo se leyeron resúmenes. Las cronologías de ocupación están en revisión por la bibliografía especializada y las denominaciones de los pueblos son construcciones posteriores."},
        "coverageNote": "Sin capa publicable. El período se presenta con texto; ver las limitaciones en «Qué no permite concluir».",
        "eventIds": [],
    },
    "colonizacion-temprana": {
        "summary": "Desde el siglo XVI el espacio quedó incluido en jurisdicciones coloniales de la monarquía hispánica, pero en amplias zonas esa inclusión fue nominal: el Chaco fue un territorio de frontera con marcada autonomía indígena, y el Gran Alzamiento Diaguita (1630–1643) muestra resistencia y capacidad de acción en el Noroeste.",
        "narrative": {
            "contexto": "Entre los siglos XVII y XIX el Gran Chaco fue un complejo territorio fronterizo, con marcada autonomía de los grupos guaycurúes (abipones, tobas, pilagás, mbayás y payaguás) y mataco-mataguayos (wichí, nivaclé, chorote), y también un espacio de intercambio, conflicto y desplazamientos (Ceriani Cernadas y Lavazza, 2013, p. 145, que sintetizan a Lucaioli, 2010). Misiones franciscanas y jesuitas estuvieron presentes hasta la expulsión de los jesuitas en 1767 (ibíd., p. 146). En el Noroeste, el Gran Alzamiento Diaguita (1630–1643) fue un episodio de resistencia al dominio colonial (Iglesias y Moralejo, resumen).",
            "queMuestraLaFuente": NO_LAYER_B,
            "queNoPermiteConcluir": "No permite delimitar jurisdicciones coloniales ni fronteras, ni decir que un espacio «era colonial» por estar dentro de una gobernación: la jurisdicción nominal no es control. No permite dibujar territorios indígenas. No resume la historia colonial.",
        },
        "sourceIds": ["ceriani-lavazza-2013", "iglesias-moralejo-americania"],
        "uncertainty": {"level": "high", "kinds": ["imprecise_period", "approximate_boundary"], "note": "Se apoya en una síntesis introductoria y en un resumen; falta bibliografía especializada por región (Chaco, Noroeste, Pampa y Patagonia, Litoral)."},
        "coverageNote": "Sin capa publicable. Un acontecimiento condicionado (alzamiento diaguita) y texto.",
        "eventIds": ["alzamiento-diaguita-1630"],
    },
    "virreinato": {
        "summary": "El virreinato se organizó en intendencias por la Real Ordenanza de 1782, modificada en 1783. Fue una división administrativa de la Corona: no mide el control real, y muchos espacios seguían bajo autonomía indígena.",
        "narrative": {
            "contexto": "La Real Ordenanza de Intendentes habla del «nuevo Virreynato de Buenos Ayres» y manda dividir por ahora su distrito en ocho intendencias (artículo I), con las antiguas provincias convertidas en «Partidos». La Real Cédula del 5 de agosto de 1783 cambió la lista: la intendencia de Santa Cruz de la Sierra se estableció en Cochabamba y el gobierno de Tucumán con Cuyo se dividió en Córdoba del Tucumán y Salta. El año de creación del virreinato (1776) proviene de fuentes secundarias que discrepan en el día; falta verificarlo con la Real Cédula.",
            "queMuestraLaFuente": NO_LAYER_B + " Una advertencia: la lista de intendencias que muestran las capas del IGN rotuladas «1782» no coincide con el artículo I de la Ordenanza sino con la configuración posterior a las modificaciones de 1783.",
            "queNoPermiteConcluir": "No permite concluir que la Corona controlara los distritos ni trazar sus límites. Las capitales de intendencia no dicen nada sobre el control en el interior, donde por ejemplo el Chaco mantenía marcada autonomía indígena. No permite hablar de «Argentina» antes de su formación política.",
        },
        "sourceIds": ["ordenanza-intendentes-1782", "ceriani-lavazza-2013"],
        "uncertainty": {"level": "medium", "kinds": ["nominal_not_effective", "imprecise_period"], "note": "El texto de la Ordenanza y las modificaciones está leído; falta la Real Cédula de 1776, el cotejo con el facsímil y la fecha de establecimiento efectivo de cada intendencia."},
        "coverageNote": "Sin capa publicable. Un acontecimiento sólido (Real Ordenanza de 1782) con las modificaciones de 1783 en su explicación.",
        "eventIds": ["ordenanza-intendentes-1782"],
    },
    "independencia": {
        "summary": "Después de 1810 las provincias tuvieron formas de organización diversas: pactos entre gobiernos provinciales (1820, 1822, 1825), el Acuerdo de San Nicolás (1852), la Constitución de 1853 y el Pacto de San José de Flores (1859). Al mismo tiempo, en la Pampa y el Chaco existían organizaciones indígenas con política propia, como la coalición de Calfucurá en Salinas Grandes (1841).",
        "narrative": {
            "contexto": "Los textos de 1820, 1822 y 1825 muestran gobiernos provinciales que firman pactos entre sí, se reconocen «libertad, independencia, representación y derechos» (Cuadrilátero, art. 1) y acuerdan que las provincias «se regirán interinamente por sus propias instituciones» hasta una constitución (Ley fundamental de 1825). En 1852 el Acuerdo de San Nicolás llama a un Congreso Constituyente y designa a Urquiza Director Provisorio; la Constitución de 1853 atribuye al Congreso fijar los límites del territorio y de las provincias, organizar los territorios nacionales y «conservar el trato pacífico con los indios»; el Pacto de San José de Flores (1859) declara la incorporación de Buenos Aires a la Confederación. Para Chiaramonte (1997, según una reseña), la revolución de 1810 devolvió la soberanía a las ciudades y provincias y la idea de una nación ya existente en 1810 es un «mito de los orígenes»: es una interpretación influyente, no unánime. En la Pampa y el norte de la Patagonia, los pueblos indígenas formaban redes políticas propias: en junio de 1841 una coalición de 37 caciques encabezada por Calfucurá se asentó en Salinas Grandes y abrió relaciones con Buenos Aires (De Jong y Ratto, 2008); De Jong (2022) describe estos territorios como «localizados pero no delimitados».",
            "queMuestraLaFuente": NO_LAYER_B + " En particular, no se usa el mapa que reparte el sur entre Buenos Aires y la Confederación en 1852–1861: es jurisdicción nominal heredada y atribuye a un Estado espacios que estaban bajo control indígena.",
            "queNoPermiteConcluir": "No permite hablar de un Estado argentino unificado antes de 1853–1861, ni afirmar que los pactos se cumplieran o que las provincias ejercieran control sobre todo su espacio. No permite reducir la historia indígena a una resistencia a la expansión estatal ni trazar un «territorio de Calfucurá».",
        },
        "sourceIds": ["pacto-pilar-1820", "tratado-cuadrilatero-1822", "ley-fundamental-1825", "acuerdo-san-nicolas-1852", "constitucion-1853", "pacto-flores-1859", "dejong-ratto-2008", "dejong-2022", "chiaramonte-1997"],
        "uncertainty": {"level": "medium", "kinds": ["nominal_not_effective", "imprecise_period"], "note": "Los textos de los pactos están leídos; faltan las ratificaciones, la implementación y bibliografía académica sobre 1852–1861 y sobre la Banda Oriental y la guerra con Brasil."},
        "coverageNote": "Sin capa publicable. Siete acontecimientos (seis sólidos, uno condicionado) y texto.",
        "eventIds": ["pacto-pilar-1820", "tratado-cuadrilatero-1822", "ley-fundamental-1825", "salinas-grandes-1841", "acuerdo-san-nicolas-1852", "constitucion-1853", "pacto-flores-1859"],
    },
    "corte-1869": {
        "summary": "En 1862 la Ley 28 declaró nacionales los territorios fuera de las provincias. La capa de 1869 muestra cómo el censo dividía el espacio, con unidades muy extensas en el sur y el Chaco: es una división estadística, no el territorio controlado.",
        "narrative": {
            "contexto": "La Ley 28 (octubre de 1862) declaró nacionales «todos los territorios existentes fuera de los límites, o posesión de las provincias» y dejó pendiente fijar los límites provinciales. La Constitución de 1853 ya le atribuía al Congreso fijar esos límites y organizar los territorios nacionales. Los mapas y escritos de los gobiernos de esos años presentaban un «país sin indios» (Navarro Floria, 1999), lo que contrasta con la existencia de espacios habitados y organizados por pueblos indígenas.",
            "queMuestraLaFuente": "La capa muestra 291 divisiones censales reconstruidas retrospectivamente. Varias unidades del sur y del Chaco son grandes polígonos únicos de tabulación («Patagonia resto», «Chaco Austral», «Chaco Boreal», «La Pampa», «Misiones», «Colonia Chubut»). " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON + " En particular, esas unidades extensas no indican que el Estado las controlara: la Ley 28 define qué espacio le correspondía jurídicamente, no qué ejercía.",
        },
        "sourceIds": ["ley-28-1862", "constitucion-1853", "navarro-floria-1999", "conicet-deptos-censales"],
        "uncertainty": {"level": "high", "kinds": ["retrospective_reconstruction", "nominal_not_effective", "approximate_boundary"], "note": "División censal reconstruida sobre el mapa actual; el contexto legal está leído, pero el estado efectivo del espacio en 1869 no se documenta con esta fuente."},
        "coverageNote": "Capa censal de 1869 (reconstrucción retrospectiva, CC BY 2.5 AR) y un acontecimiento sólido (Ley 28). No es control ni jurisdicción formal.",
        "eventIds": ["ley-28-1862"],
    },
    "corte-1895": {
        "summary": "Entre 1878 y 1884 el Estado definió por ley líneas de frontera con fondos para «remover» a los pueblos indígenas de la Pampa y organizó nueve gobernaciones. La capa de 1895 muestra un territorio más subdividido en el censo; no mide cuánto controlaba el Estado.",
        "narrative": {
            "contexto": "La Ley 947 (5 de octubre de 1878) autorizó fondos para la línea de fronteras de los ríos Negro y Neuquén, con la condición de remover antes a los pueblos indígenas de la Pampa, y definió los límites de las tierras nacionales. La Ley 1532 (16 de octubre de 1884) dividió los territorios nacionales, «para los efectos de la administración», en nueve gobernaciones con gobernadores designados por el Poder Ejecutivo, y fijó los 60.000 habitantes para pedir ser provincia. Navarro Floria (2002) sostiene que la conquista del sur no fue el resultado necesario de la formación del Estado y que la opción militar se impuso tarde. Según Ceriani Cernadas y Lavazza (2013, p. 146), la ocupación efectiva del Chaco se produjo con campañas militares entre 1884 y 1911. En las décadas previas, los pueblos de la Pampa y la Patagonia tuvieron política propia, con redes, tratados y alianzas con el Estado y entre sí (De Jong y Ratto, 2008).",
            "queMuestraLaFuente": "La capa muestra 424 divisiones censales reconstruidas retrospectivamente. Respecto de 1869, el sur y el Chaco aparecen divididos en más unidades con nombre (por ejemplo, «Patagonia resto» y «Colonia Chubut» se reorganizan en 19 unidades): es un cambio en cómo se tabula el espacio. " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON + " La subdivisión de 1895 no es una medida de ocupación: el Chaco fue ocupado hasta 1911 según la bibliografía citada. Que la Ley 1532 enumere nueve gobernaciones no implica que el Estado las controlara.",
        },
        "sourceIds": ["ley-947-1878", "ley-1532-1884", "navarro-floria-2002", "ceriani-lavazza-2013", "dejong-ratto-2008", "conicet-deptos-censales"],
        "uncertainty": {"level": "high", "kinds": ["retrospective_reconstruction", "nominal_not_effective", "approximate_boundary"], "note": "División censal reconstruida; la ocupación efectiva por región, y el relato de las campañas de 1879–1884, requieren fuentes que todavía no se leyeron."},
        "coverageNote": "Capa censal de 1895 (reconstrucción retrospectiva) y dos acontecimientos (Ley 947 condicionada; Ley 1532 sólida). No es control.",
        "eventIds": ["ley-947-1878", "ley-1532-1884"],
    },
    "corte-1914": {
        "summary": "En 1914 el régimen de territorios nacionales de la Ley 1532 seguía vigente. La capa muestra las divisiones del censo reconstruidas hacia atrás, no el control territorial.",
        "narrative": {
            "contexto": "El régimen de la Ley 1532 —gobernaciones designadas por el Poder Ejecutivo y derecho a ser provincia con 60.000 habitantes— organizaba los territorios nacionales; en 1900 se creó un décimo territorio, Los Andes, que se disolvió en 1943 (Ruffini, 2012). Según Ceriani Cernadas y Lavazza (2013, p. 146), la ocupación efectiva del Chaco se produjo con campañas militares entre 1884 y 1911, y en la primera década del siglo XX se fundaron reducciones en los territorios de Chaco y Formosa.",
            "queMuestraLaFuente": "La capa muestra 454 divisiones censales reconstruidas retrospectivamente. " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON + " No permite concluir que en 1914 el Estado ejerciera el mismo control en todas las unidades, ni qué ocurría con los pueblos indígenas dentro de ellas.",
        },
        "sourceIds": ["ley-1532-1884", "ruffini-2012", "ceriani-lavazza-2013", "conicet-deptos-censales"],
        "uncertainty": {"level": "high", "kinds": ["retrospective_reconstruction", "nominal_not_effective"], "note": "División censal reconstruida; falta bibliografía sobre las consecuencias de la ocupación para los pueblos indígenas y sobre la vida política de los territorios."},
        "coverageNote": "Capa censal de 1914 (reconstrucción retrospectiva). El régimen de la Ley 1532 se cita como contexto.",
        "eventIds": ["ley-1532-1884"],
    },
    "corte-1947": {
        "summary": "En 1947 los territorios nacionales seguían existiendo; Los Andes se había disuelto en 1943. La capa del censo de 1947 muestra una subdivisión más fina, incluida una zona militar en Chubut y Santa Cruz, pero no dice qué unidades eran provincias o territorios.",
        "narrative": {
            "contexto": "El territorio de Los Andes, creado en 1900, se disolvió en 1943 (Ruffini, 2012). Las primeras conversiones de territorios en provincias fueron las de Chaco y La Pampa en 1951 (ver el acontecimiento de la Ley 14.037): hasta entonces el régimen de territorios nacionales de la Ley 1532 seguía vigente. Una zona militar en Chubut y Santa Cruz (Zona Militar de Comodoro Rivadavia, 1944–1955) figura en fuentes secundarias.",
            "queMuestraLaFuente": "La capa muestra 482 divisiones censales reconstruidas retrospectivamente (se excluyó una unidad, «Montecarlo», por geometría degenerada). Incluye un campo con 12 departamentos agrupados bajo la «Zona Militar de Comodoro Rivadavia». " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON + " La capa no indica cuáles de sus unidades pertenecían a una provincia o a un territorio nacional en 1947. Por eso no corrige ni confirma las categorías de otras fuentes.",
        },
        "sourceIds": ["ruffini-2012", "conicet-deptos-censales"],
        "uncertainty": {"level": "high", "kinds": ["retrospective_reconstruction", "nominal_not_effective"], "note": "División censal reconstruida. La existencia de la zona militar se apoya en fuentes secundarias y en un campo de la capa; la norma de 1944 no se leyó."},
        "coverageNote": "Capa censal de 1947 (v. 2026 v2 del autor). Sin acontecimientos propios en este paquete.",
        "eventIds": [],
    },
    "corte-1960": {
        "summary": "Entre 1951 y 1955 se declararon provincias los territorios nacionales (Leyes 14.037 y 14.408), pero el golpe de 1955 y las convenciones de 1957 muestran que la ley y la organización efectiva son etapas distintas. La capa de 1960 no distingue provincias y territorios.",
        "narrative": {
            "contexto": "La Ley 14.037 declaró provincias a Chaco y La Pampa (sanción en julio de 1951); Misiones se transformó en 1953 y, por la Ley 14.408 de junio de 1955, se decidió la provincialización de Formosa, Neuquén, Río Negro, Chubut y Santa Cruz (Ruffini, 2012). El 16 de septiembre de 1955 un golpe de Estado quebró el orden constitucional; en 1956 las constituciones de Chaco, La Pampa y Misiones quedaron sin efecto y en 1957 se convocó a convenciones constituyentes. Tierra del Fuego siguió como territorio hasta la Ley 23.775 de 1990.",
            "queMuestraLaFuente": "La capa muestra 508 divisiones censales reconstruidas retrospectivamente (en Capital Federal, distritos escolares). " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON + " La capa no indica cuándo cada provincia comenzó a funcionar, ni si una unidad era provincia o territorio en 1960. Una ley de provincialización no equivale al funcionamiento efectivo de las instituciones.",
        },
        "sourceIds": ["ley-14037-1951", "ley-14408-1955", "ruffini-2012", "conicet-deptos-censales"],
        "uncertainty": {"level": "high", "kinds": ["retrospective_reconstruction", "nominal_not_effective"], "note": "División censal reconstruida; las fechas de constitución y funcionamiento de cada provincia no se verificaron."},
        "coverageNote": "Capa censal de 1960 (v. 2026 v2 del autor) y dos acontecimientos (Ley 14.037 condicionada; Ley 14.408 sólida).",
        "eventIds": ["ley-14037-1951", "ley-14408-1955"],
    },
    "actualidad": {
        "summary": "En 1990 la Ley 23.775 declaró provincia al último territorio nacional, con un proceso posterior de convención constituyente y elecciones. El contorno actual del país es una referencia contemporánea, no una frontera histórica.",
        "narrative": {
            "contexto": "La Ley 23.775 (sancionada el 26 de abril de 1990 y promulgada el 10 de mayo) declaró provincia al Territorio Nacional de la Tierra del Fuego, Antártida e Islas del Atlántico Sur y previó una convención constituyente en Ushuaia, una constitución provincial y elecciones posteriores. La continuidad de los pueblos y comunidades indígenas hasta hoy es parte de esta historia; este paquete no incluye datos sobre ella (el Censo 2022 del INDEC y los registros del INAI están pendientes de verificación e incorporación).",
            "queMuestraLaFuente": "La referencia contemporánea (contorno y provincias actuales del IGN) todavía no tiene datos incorporados en el atlas.",
            "queNoPermiteConcluir": "El contorno actual no es una frontera histórica y no debe usarse para decir que el Estado actual existía antes de su formación. No permite concluir cuándo comenzó a funcionar la provincia de Tierra del Fuego ni el criterio que se adoptará sobre Malvinas, islas del Atlántico Sur y Antártida.",
        },
        "sourceIds": ["ley-23775-1990"],
        "uncertainty": {"level": "medium", "kinds": ["imprecise_period"], "note": "El texto de la ley está leído parcialmente; la continuidad indígena y los datos actuales no se verificaron en este paquete."},
        "coverageNote": "Sin referencia contemporánea incorporada. Un acontecimiento (Ley 23.775, condicionado).",
        "eventIds": ["ley-23775-1990"],
    },
}

# Cortes 1970–2010: contexto histórico propio no redactado en esta fase (summary = null).
for _y, _n in ((1970, 508), (1980, 519), (1991, 524), (2001, 533), (2010, 527)):
    PERIODS[f"corte-{_y}"] = {
        "summary": None,
        "narrative": {
            "contexto": None,
            "queMuestraLaFuente": f"La capa muestra {_n} divisiones censales reconstruidas retrospectivamente por el autor sobre la cartografía actual. " + CENSAL_B_COMMON,
            "queNoPermiteConcluir": CENSAL_C_COMMON,
        },
        "sourceIds": ["conicet-deptos-censales"],
        "uncertainty": {"level": "medium", "kinds": ["retrospective_reconstruction"], "note": "División censal reconstruida; no se redactó contexto histórico propio para este corte en esta fase."},
        "coverageNote": f"Capa censal de {_y} (reconstrucción retrospectiva). Sin texto histórico ni acontecimientos propios.",
        "eventIds": [],
    }

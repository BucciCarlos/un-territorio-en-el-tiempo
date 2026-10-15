"""Siete acontecimientos de ejemplo (Fase 5C) en el formato editorial propuesto.

Son los cinco condicionados de la Fase 4C y los dos acontecimientos con contradicciones (Ordenanza de 1782 y Pacto de
Flores). El texto es PROPUESTA para revisión humana; todos quedan `validation.status = pending`.
Cada pasaje citado se comprueba contra la copia local con scripts/check_locators.py."""

LICENSE_TEXT = {'name': 'Texto del proyecto — licencia por definir', 'status': 'pending'}
PENDING = {'status': 'pending'}


def d(year, month=None, day=None, precision=None, label=None):
    precision = precision or ('exact' if day else 'month' if month else 'year')
    out = {'year': year, 'precision': precision, 'label': label or str(year)}
    if month:
        out['month'] = month
    if day:
        out['day'] = day
    return out


def legacy(dt):
    """Representación compatible con el contrato actual: no existe la precisión «mes», se usa «year» + month."""
    x = dict(dt)
    if x['precision'] == 'month':
        x['precision'] = 'year'
    return x


def link(sid, locator, supports, depth, role):
    return {'sourceId': sid, 'locator': locator, 'supports': supports, 'readingDepth': depth, 'role': role}


def place(name, role, req):
    return {'name': name, 'role': role, 'coordinatesPending': True, 'requirementToLocate': req}


NO_COORDS = 'Una fuente de coordenadas con licencia verificada y una precisión declarada; hoy no se incorporó ninguna.'
NO_MAP = ('Ninguna. Compartir año con un corte censal no vincula este hecho con las divisiones de esa capa, que son '
          'unidades estadísticas reconstruidas con el contorno actual.')
INDIGENOUS_GAP = ('Ninguna de las fuentes consultadas para este hecho fue producida por una comunidad u organización indígena; '
                  'ver revision-indigena.md.')


EVENTS = [
    # ───────────────────────────── 1. Alzamiento diaguita ─────────────────────────────
    {
        'id': 'alzamiento-diaguita-1630',
        'title': 'Gran Alzamiento Diaguita (desde 1630)',
        'actDate': legacy(d(1630, label='1630 – c. 1643 (el cierre varía según los autores)')),
        'nature': 'military',
        'periodIds': ['colonizacion-temprana'],
        'category': 'point_event',
        'summary': ('A partir de 1630, grupos diaguito-calchaquíes y comunidades encomendadas de La Rioja y San Juan Bautista de la Rivera '
                    'se alzaron contra el dominio colonial en una guerra que los autores cierran en 1637, 1640 o 1643. Casi todos los '
                    'documentos son del gobernador que la combatió: es la mirada colonial sobre un hecho indígena.'),
        'uncertainty': {
            'level': 'medium', 'kinds': ['imprecise_period', 'conflicting_sources'],
            'note': ('El inicio (1630) coincide en todas las fuentes leídas; el cierre no: 1637 según el relato del gobernador, 1640 según '
                     'Giudicelli y 1643 según Montes y Ferrari Bisceglia y Boixadós. Las causas se conocen por documentos coloniales.'),
            'conflictingSourceIds': ['ferrari-boixados-2022', 'giudicelli-2018', 'montes-1998'],
        },
        'location': {
            'status': 'unlocated',
            'reason': 'Fue una guerra regional en varios valles y jurisdicciones, no un acontecimiento puntual; no hay una ubicación única documentada.',
            'namedPlaces': [
                place('Valle Calchaquí', 'region', NO_COORDS),
                place('Jurisdicciones de La Rioja y de San Juan Bautista de la Rivera', 'region', NO_COORDS),
                place('Cerca de Seclantás (Salta): estancia de Juan Ortiz de Urbina, atacada en 1630', 'event_site',
                      NO_COORDS + ' Giudicelli (2018, p. 135) la sitúa «no muy lejos» de Seclantás: es una referencia, no una coordenada.'),
            ],
        },
        'sourceIds': ['ferrari-boixados-2022', 'giudicelli-2018', 'montes-1998'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('El alzamiento, su inicio en 1630 y su carácter de guerra en varios frentes figuran en tres trabajos académicos de '
                          'grupos distintos (Ferrari Bisceglia y Boixadós, 2022; Giudicelli, 2018; Montes, 1998), todos leídos en los pasajes citados.'),
                'reservations': [
                    'Los tres trabajos se apoyan en la misma base documental colonial (cartas del gobernador Albornoz y probanzas de servicios).',
                    'El cierre de la guerra varía según los autores (1637, 1640, 1643).',
                    'Solo se leyó parte de cada trabajo; ninguno es de autoría indígena.',
                ],
            },
            'natureDetail': 'indigenous_uprising',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'inicio', 'date': d(1630), 'status': 'verified_academic', 'sourceId': 'giudicelli-2018',
                     'note': 'Giudicelli sitúa el detonante en el ataque de 1630 a la estancia de Juan Ortiz de Urbina (p. 135); Montes y Ferrari Bisceglia y Boixadós también parten de 1630.'},
                    {'kind': 'implementation', 'milestone': 'ejecución del cacique Chalemín', 'date': d(1637), 'status': 'verified_academic',
                     'sourceId': 'ferrari-boixados-2022',
                     'note': 'Fecha según el relato del propio gobernador, que da la guerra por concluida con esa muerte (pp. 277 y 292).'},
                ],
                'interval': {
                    'start': d(1630), 'end': d(1643), 'label': '1630–1643', 'endpoints': 'divergent',
                    'alternatives': [
                        {'label': '1630–1637', 'sourceId': 'ferrari-boixados-2022',
                         'basis': 'Relato del gobernador Albornoz: el gran alzamiento «comprendió de 1630 a 1637» (p. 277).'},
                        {'label': '1630–1640', 'sourceId': 'giudicelli-2018',
                         'basis': 'Giudicelli habla del «gran alzamiento» de los años 1630-40 (p. 133).'},
                        {'label': '1630–1643', 'sourceId': 'montes-1998',
                         'basis': 'Montes lo titula 1630-1643 y describe tres períodos de guerra (p. 58); Ferrari Bisceglia y Boixadós (p. 273) siguen a Lozano y llegan a 1643.'},
                    ],
                },
            },
            'details': [
                ('Qué fue. Ferrari Bisceglia y Boixadós (2022, p. 275) lo describen como un proceso complejo que combinó formas de resistencia al '
                 'control español en el valle Calchaquí con acciones de rebelión abierta de nativos sometidos al régimen de encomienda en las '
                 'jurisdicciones de La Rioja y San Juan Bautista de la Rivera, y tensas relaciones con grupos pulares de la jurisdicción de Salta '
                 'que actuaban como «indios amigos» de los españoles. Según Giudicelli (2018, p. 135), el detonante fue el saqueo y la destrucción, en '
                 '1630, de la estancia de un vecino de Salta, Juan Ortiz de Urbina, y lo que parecía un conflicto local derivó en una guerra que se '
                 'extendió por más de diez años a toda la región interandina.'),
                ('Causas y relatos en disputa. La explicación más repetida (que Urbina buscaba explotar vetas de plata) viene de cronistas del siglo XVII '
                 'y XVIII; Giudicelli (2018, p. 136) señala que faltan datos para corroborarla y que el gobernador estaba preparando entonces la fundación '
                 'de una ciudad permanente en el valle. Ferrari Bisceglia y Boixadós (2022, p. 293) relativizan el relato de Albornoz que vincula esa muerte '
                 'con el hallazgo de minerales. Montes (1998, p. 59) atribuye el alzamiento al régimen de encomiendas, la mita, las reducciones y los '
                 'castigos, pero para los diaguitas razona por analogía con documentación de los comechingones de Córdoba («suponemos que lo mismo '
                 'sucedió», p. 61).'),
                ('Desarrollo y cierre. Montes (1998, p. 58) distingue tres períodos de guerra y dos frentes (uno al norte, con mando en Salta, y otro al '
                 'sur, con mando en La Rioja) y presenta como figura central al cacique Juan Chalimin; Giudicelli (2018, p. 136) lo describe como cacique '
                 'de los malfines, considerado por los hispano-criollos líder de todo el movimiento. Según el relato del gobernador, la guerra concluyó '
                 'en 1637 con la ejecución de Chalemín (Ferrari Bisceglia y Boixadós, 2022, p. 292). Por eso los autores no coinciden en el cierre.'),
                ('Consecuencias. Giudicelli (2018, p. 137) muestra que tras el alzamiento el poder colonial recurrió a la militarización del espacio, a las '
                 'reducciones y a las primeras «desnaturalizaciones» (traslados forzados de grupos lejos de sus tierras), como las de malfines y abaucanes, '
                 'que se generalizarían en las campañas de 1659 y de 1665-1666 (p. 138).'),
                ('Lo que dicen y lo que callan las fuentes. Las cartas del gobernador son informes oficiales escritos por quien debía controlar el '
                 'levantamiento (Ferrari Bisceglia y Boixadós, 2022, p. 275); en ellas los grupos calchaquíes aparecen como únicos responsables del '
                 'conflicto y algunos líderes como poco confiables (p. 292). Giudicelli (2018, p. 135) advierte además que el «valle de Calchaquí» fue '
                 'delimitado por una lógica colonial y que sería imprudente fijar fronteras étnicas. Por eso este atlas no dibuja territorios.'),
                ('Denominación. «Gran Alzamiento Diaguita» es el nombre que le dio Montes (Ferrari Bisceglia y Boixadós, 2022, p. 274); la bibliografía '
                 'reciente habla de grupos «diaguito-calchaquíes» y recuerda que «kakano o diaguita» agrupa a poblaciones por designaciones lingüísticas y '
                 'étnicas (p. 273). Son nombres de la bibliografía, no necesariamente autodenominaciones: debe consultarse a comunidades diaguitas.'),
            ],
            'actors': [
                'Grupos diaguito-calchaquíes (entre ellos malfines y abaucanes; cacique Juan Chalemín, según las fuentes)',
                'Comunidades encomendadas de las jurisdicciones de La Rioja y San Juan Bautista de la Rivera',
                'Grupos pulares aliados de los españoles («indios amigos»)',
                'Gobernador del Tucumán Felipe de Albornoz, vecinos y encomenderos',
            ],
            'tags': ['agencia_indigena', 'frontera_colonial', 'noroeste', 'siglo_xvii'],
            'sourceLinks': [
                link('ferrari-boixados-2022', 'pp. 273-275 (introducción), 277, 292-293 (comentarios finales)',
                     'la denominación y el intervalo 1630-1643; la composición del proceso; el relato de Albornoz (1630-1637) y sus sesgos',
                     'partial_text', 'academic_support'),
                link('giudicelli-2018', 'pp. 133, 135-138',
                     'el detonante de 1630, la extensión regional, el cierre en 1640, el liderazgo de Chelemín y las primeras desnaturalizaciones',
                     'partial_text', 'academic_support'),
                link('montes-1998', 'pp. 58-59 y 61',
                     'los tres períodos de guerra entre 1630 y 1643 y las causas que atribuye; el razonamiento por analogía con Córdoba',
                     'partial_text', 'academic_support'),
            ],
            'mapRelation': NO_MAP,
            'doesNotAllow': ('No permite dibujar territorios diaguitas ni «calchaquíes», ni atribuir el alzamiento a todo el Noroeste ni a todos los '
                             'grupos del valle (hubo también aliados de los españoles), ni presentarlo como una guerra «de independencia» o como un '
                             'conflicto nacional. No resume las Guerras Calchaquíes (c. 1560-1667).'),
            'issues': [
                {'id': 'diaguita-cierre', 'kind': 'date_discrepancy', 'status': 'real',
                 'summary': 'Los autores leídos cierran el alzamiento en 1637, 1640 o 1643; no hay un criterio común y no se puede decidir con las fuentes leídas.',
                 'sourceIds': ['ferrari-boixados-2022', 'giudicelli-2018', 'montes-1998'], 'blocksCorroboration': False, 'decisionRef': 'D-04'},
                {'id': 'diaguita-nombre', 'kind': 'denomination', 'status': 'open',
                 'summary': 'No se sabe cómo nombran las comunidades diaguitas actuales a este episodio ni si aceptan «Gran Alzamiento Diaguita», un nombre de la historiografía.',
                 'sourceIds': ['montes-1998'], 'blocksCorroboration': False, 'decisionRef': 'D-08'},
                {'id': 'diaguita-voz', 'kind': 'source_gap', 'status': 'open',
                 'summary': INDIGENOUS_GAP + ' La documentación es colonial.', 'sourceIds': [], 'blocksCorroboration': False, 'decisionRef': 'D-07'},
            ],
            'sensitivity': {
                'indigenousContent': True, 'consultation': {'status': 'not_started'},
                'terminologyNotes': [
                    '«Diaguita», «calchaquí» y «kakano» son denominaciones de la bibliografía; no se afirma que sean autodenominaciones.',
                    'Montes llama al episodio «guerra de la Independencia Diaguita»: es su interpretación y no se adopta.',
                ],
            },
            'uncertaintyDetail': [
                {'kind': 'limited_source_reading', 'note': 'Solo se leyeron partes de los tres trabajos (introducción, cartas del gobernador, comentarios finales; resumen y primeras secciones; extractos con OCR).'},
                {'kind': 'date_discrepancy', 'note': 'El cierre de la guerra se fecha en 1637, 1640 o 1643 según el autor.'},
            ],
            'humanReview': [
                'Leer completos Ferrari Bisceglia y Boixadós (2022) y Giudicelli (2018) y la versión de 1961 de Montes.',
                'Consultar a especialistas en el Noroeste colonial y a comunidades diaguitas sobre la denominación y el relato.',
                'Decidir cómo mostrar un hecho con cierre divergente (D-04).',
            ],
        },
    },
    # ───────────────────────────── 2. Salinas Grandes ─────────────────────────────
    {
        'id': 'salinas-grandes-1841',
        'title': 'Calfucurá y una coalición de 37 caciques se asientan en Salinas Grandes (junio de 1841)',
        'actDate': legacy(d(1841, 6, label='junio de 1841')),
        'nature': 'political',
        'periodIds': ['independencia'],
        'category': 'point_event',
        'summary': ('En junio de 1841, según De Jong y Ratto (2008) y Ratto (2011), una coalición de 37 caciques encabezada por Calfucurá se asentó de '
                    'manera permanente en Salinas Grandes, un sitio estratégico por la sal y los caminos, y poco después abrió relaciones con el '
                    'gobierno de Buenos Aires.'),
        'uncertainty': {
            'level': 'medium', 'kinds': [],
            'note': ('La fecha y las cifras vienen de un mismo grupo de investigación, que las toma de documentos estatales de archivo (AGN, Sala X) '
                     'no consultados aquí; el alcance de la «Confederación» está en discusión.'),
        },
        'location': {
            'status': 'unlocated',
            'reason': 'Salinas Grandes es un lugar nombrado por las fuentes, pero no hay coordenadas documentadas y la bibliografía describe un control probablemente difuso.',
            'namedPlaces': [place('Salinas Grandes', 'event_site', NO_COORDS + ' Aun así sería una zona de influencia, no un punto con límites.')],
        },
        'sourceIds': ['dejong-ratto-2008', 'ratto-2011', 'dejong-2009', 'dejong-2022', 'vezub-dejong-2019'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'conditional',
                'basis': ('La fecha (junio de 1841) y la cifra (37 caciques) figuran en dos publicaciones del mismo equipo (De Jong y Ratto, 2008; Ratto, 2011) '
                          'y la segunda cita el legajo de archivo; no hay una segunda línea de investigación independiente leída.'),
                'reservations': [
                    'Todas las fuentes leídas pertenecen al mismo grupo de investigación y comparten la base documental (AGN, Sala X, 26.1.2).',
                    'El legajo citado no se consultó.',
                    'Las cifras de fuerzas y de raciones provienen de informes estatales.',
                    'Ninguna fuente es de autoría indígena; la correspondencia del propio cacicazgo no se leyó.',
                ],
            },
            'natureDetail': 'indigenous_political_act',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'asentamiento en Salinas Grandes', 'date': d(1841, 6, label='junio de 1841'), 'status': 'verified_academic',
                     'sourceId': 'dejong-ratto-2008',
                     'note': 'De Jong y Ratto: «En junio de 1841»; Ratto (2011, p. 173) escribe «a mediados del año 1841» en la introducción y «junio de 1841» en el cuerpo (p. 176). El día no se documenta.'},
                    {'kind': 'validity', 'date': None, 'status': 'not_applicable'},
                ],
            },
            'details': [
                ('Qué dicen las fuentes. De Jong y Ratto (2008) afirman que en junio de 1841 una coalición de 37 caciques encabezada por Calfucurá se asentó '
                 'de manera definitiva en Salinas Grandes, sitio que desde la desarticulación de los boroganos en 1836 no había sido ocupado de manera '
                 'permanente por ningún grupo; poco después el cacique inició un contacto diplomático con el gobernador y empezó a recibir raciones '
                 'mensuales de ganado (1500 yeguas y 500 vacas, según las autoras). Ratto (2011, p. 176) precisa que Calfucurá y Namuncurá llegaron '
                 '«acompañado por 37 caciques» y con «500 indios de lanza, 100 de machete y bola y 100 muchachos para arrear», y cita como base el '
                 'legajo AGN, Sala X, 26.1.2: la cifra de fuerzas proviene de un informe estatal.'),
                ('Por qué ese lugar. Salinas Grandes era fuente de sal y punto de convergencia de varios caminos indígenas (rastrilladas); controlarlo daba '
                 'un lugar de preeminencia en el espacio pampeano (De Jong y Ratto, 2008). Estaba ocupado a comienzos de la década de 1830 por los '
                 'boroganos, que habían hecho paces con el gobernador de Buenos Aires, Juan Manuel de Rosas: no era un espacio sin población previa.'),
                ('Alianzas y límites. Según De Jong (2009, p. 21), Calfucurá, nacido en Pitrufquén y formado como cacique al pie del volcán Llaima, tejió '
                 'alianzas con Catriel y Cachul (Azul-Tapalqué), con el cacique ranquel Pichuin y con su hermano Reuquecurá, que controlaba un paso '
                 'cordillerano; su instalación definitiva fue posible también por la política de Rosas, que buscaba aliados en puntos estratégicos como '
                 'barrera de contención. El mismo equipo cuestiona la imagen difundida de una «Confederación» indígena poderosa y estable que habría '
                 'frenado durante décadas la expansión de la nación: reinterpreta esa organización distinguiendo los momentos en que Calfucurá logró '
                 'movilizar a sus aliados y los límites de esas alianzas (De Jong y Ratto, 2008, resumen).'),
                ('Territorio. De Jong (2022, resumen) describe estos territorios como localizados pero no delimitados y el control de Salinas Grandes como '
                 'probablemente difuso. Por eso este atlas no traza un «territorio de Calfucurá».'),
                ('Cómo llegar a la voz del cacicazgo. La mayoría de los documentos son estatales (partes y comunicaciones de comandantes). Existe además '
                 'correspondencia del propio Calfucurá, publicada por Lobos (2015) y analizada por la bibliografía como producción de «secretarías» '
                 'indígenas (Vezub y de Jong, 2019, p. 8): es una vía directa que esta fase no consultó.'),
            ],
            'actors': [
                'Calfucurá y los caciques de su coalición (37, según las fuentes)',
                'Boroganos, ocupantes anteriores de Salinas Grandes',
                'Ranqueles (cacique Pichuin) y cacicazgos de Azul-Tapalqué (Catriel, Cachul)',
                'Gobierno de Buenos Aires (Rosas), que entregaba raciones',
            ],
            'tags': ['agencia_indigena', 'diplomacia_interetnica', 'pampa', 'siglo_xix'],
            'sourceLinks': [
                link('dejong-ratto-2008', 'apartado «Emergencia del cacicazgo de Calfucurá en Salinas Grandes» y resumen (sin paginación)',
                     'junio de 1841, los 37 caciques, el asentamiento definitivo, las raciones y la discusión sobre la «Confederación»',
                     'partial_text', 'academic_support'),
                link('ratto-2011', 'pp. 173 y 176 (y nota 10)', 'la misma cifra, la fuerza de la coalición y el legajo de archivo citado', 'partial_text', 'academic_support'),
                link('dejong-2009', 'p. 21 y nota 11', 'origen de Calfucurá, alianzas y política de Rosas', 'partial_text', 'academic_support'),
                link('dejong-2022', 'resumen y frases de la página del capítulo (lectura de la Fase 4C)', 'territorios «localizados pero no delimitados» y control difuso', 'abstract_only', 'context'),
                link('vezub-dejong-2019', 'p. 8', 'existencia de correspondencia de Calfucurá (Lobos, 2015) y su carácter de producción escrita de secretarías indígenas', 'partial_text', 'context'),
            ],
            'mapRelation': NO_MAP + ' La Pampa del siglo XIX aparece en las capas censales como unidades de tabulación; eso no representa a los pueblos que la habitaban.',
            'doesNotAllow': ('No permite dibujar un «territorio de Calfucurá» ni una confederación estable; no resume la historia mapuche, ranquel ni tehuelche; '
                             'no dice cuántas personas vivían en Salinas Grandes ni quiénes más lo usaban, ni que Calfucurá representara a todos los pueblos de la región.'),
            'issues': [
                {'id': 'salinas-un-solo-grupo', 'kind': 'source_gap', 'status': 'open',
                 'summary': 'Fecha y cifra provienen de un único grupo de investigación y de un legajo de archivo que no se consultó; falta una segunda línea independiente.',
                 'sourceIds': ['dejong-ratto-2008', 'ratto-2011', 'dejong-2009'], 'blocksCorroboration': True, 'decisionRef': 'D-06'},
                {'id': 'salinas-denominacion', 'kind': 'denomination', 'status': 'open',
                 'summary': '«Confederación», «cacicazgo» y «ranqueles» son categorías de la bibliografía en discusión; no se sabe cómo las usan las comunidades actuales.',
                 'sourceIds': ['dejong-ratto-2008'], 'blocksCorroboration': False, 'decisionRef': 'D-08'},
                {'id': 'salinas-voz', 'kind': 'source_gap', 'status': 'open',
                 'summary': INDIGENOUS_GAP + ' Hay correspondencia del cacique (Lobos, 2015) sin leer.', 'sourceIds': ['vezub-dejong-2019'],
                 'blocksCorroboration': False, 'decisionRef': 'D-07'},
            ],
            'sensitivity': {
                'indigenousContent': True, 'consultation': {'status': 'not_started'},
                'terminologyNotes': [
                    '«Confederación» es una categoría historiográfica discutida por las propias autoras citadas.',
                    'Ratto (2011) describe a Salinas Grandes como «prácticamente vacía» tras 1838: expresión de la fuente que este atlas no adopta.',
                ],
            },
            'uncertaintyDetail': [
                {'kind': 'indirect_source', 'note': 'Las cifras (37 caciques, fuerzas, raciones) provienen de informes y documentos estatales citados por las autoras.'},
                {'kind': 'limited_source_reading', 'note': 'La versión HTML no tiene paginación y el capítulo de 2022 solo se leyó en su resumen.'},
            ],
            'humanReview': [
                'Cotejar la fecha y la cifra con el legajo AGN, Sala X, 26.1.2 o con otra línea de investigación.',
                'Consultar a organizaciones mapuche, ranquel y tehuelche sobre denominación y relato.',
                'Leer la correspondencia de Calfucurá publicada por Lobos (2015).',
            ],
        },
    },
    # ───────────────────────────── 3. Ley 947 ─────────────────────────────
    {
        'id': 'ley-947-1878',
        'title': 'Ley 947: fondos para la línea de fronteras sobre los ríos Negro y Neuquén (octubre de 1878)',
        'actDate': legacy(d(1878, 10, label='octubre de 1878 (el día, 4 o 5, difiere según la transcripción)')),
        'nature': 'legal_act',
        'periodIds': ['corte-1895'],
        'category': 'point_event',
        'summary': ('La Ley 947 autorizó gastar hasta 1.600.000 pesos fuertes para ejecutar la ley de 1867 sobre la línea de fronteras en los ríos Negro y '
                    'Neuquén, vinculándola al sometimiento o desalojo de los «indios bárbaros de la Pampa» (expresión de época), y declaró los límites de '
                    'las tierras nacionales fuera de las provincias.'),
        'uncertainty': {
            'level': 'medium', 'kinds': ['conflicting_sources'],
            'note': ('Dos transcripciones del texto difieren en el día (4 o 5 de octubre), en una palabra del artículo 1 y en la fecha de la ley de 1867 '
                     '(13 o 23 de agosto); ninguna es la edición original.'),
            'conflictingSourceIds': ['ley-947-1878-rn', 'ley-947-1878'],
        },
        'location': {
            'status': 'unlocated',
            'reason': 'Es una norma de alcance regional: define líneas de latitud y longitud y ríos, no un punto; este atlas no la dibuja.',
        },
        'sourceIds': ['ley-947-1878-rn', 'ley-947-1878', 'ley-215-1867-educar', 'navarro-floria-2002'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('El texto de la ley, su artículo 1 y su esquema de financiación están leídos completos en dos transcripciones independientes entre sí '
                          '(la del Registro Nacional vía educ.ar y la de Wikisource), que coinciden en lo sustancial.'),
                'reservations': [
                    'Ambas son transcripciones: falta cotejar con el volumen del Registro Nacional.',
                    'El día (4 o 5 de octubre) y la fecha de la ley de 1867 difieren entre las transcripciones; por eso se muestra solo el mes.',
                    'Las campañas de 1879-1884 no se narran: no hay fuente leída sobre su desarrollo ni sobre sus consecuencias para los pueblos indígenas.',
                ],
            },
            'natureDetail': 'legal_act',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'sanción', 'date': d(1878, 10, label='octubre de 1878'), 'status': 'source_discrepancy', 'sourceId': 'ley-947-1878-rn',
                     'alternatives': [
                         {'date': d(1878, 10, 4), 'sourceId': 'ley-947-1878-rn',
                          'basis': 'Línea «Dada en la Sala de Sesiones del Congreso Argentino… a 4 de Octubre de 1878» y, a continuación, «Octubre 4 de 1878. Por tanto: Cúmplase…».'},
                         {'date': d(1878, 10, 5), 'sourceId': 'ley-947-1878', 'basis': 'Encabezado «Buenos Aires, octubre 5 de 1878»; no distingue sanción de promulgación.'},
                     ],
                     'note': 'No se resolvió; ver D-03.'},
                    {'kind': 'promulgation', 'date': d(1878, 10, label='octubre de 1878'), 'status': 'source_discrepancy', 'sourceId': 'ley-947-1878-rn',
                     'alternatives': [
                         {'date': d(1878, 10, 4), 'sourceId': 'ley-947-1878-rn', 'basis': 'Fórmula de promulgación fechada «Octubre 4 de 1878», firmada por Avellaneda y Roca.'},
                         {'date': d(1878, 10, 5), 'sourceId': 'ley-947-1878', 'basis': 'Encabezado de la otra transcripción.'},
                     ]},
                    {'kind': 'implementation', 'date': None, 'status': 'not_found',
                     'note': 'No se leyó ninguna fuente sobre la aplicación de la ley ni sobre las campañas posteriores.'},
                ],
            },
            'details': [
                ('Qué dispone. El artículo 1 autoriza al Poder Ejecutivo a invertir hasta un millón seiscientos mil pesos fuertes en la ejecución de la ley '
                 'de 1867, que fijaba la línea de fronteras en la margen izquierda de los ríos Negro y Neuquén, vinculándola al sometimiento o desalojo de '
                 'los «indios bárbaros de la Pampa» (expresión de época, citada solo como tal). El artículo 3 declara los límites de las tierras nacionales '
                 'situadas fuera de las fronteras de Buenos Aires, Santa Fe, Córdoba, San Luis y Mendoza, sobre la base de un plano oficial de 1877.'),
                ('Cómo se financiaba. El gasto se imputaba al producido de las tierras públicas que se conquistaran dentro de esos límites (art. 2). La ley '
                 'autorizaba una suscripción pública de cuatro mil títulos de cuatrocientos pesos fuertes cada uno, amortizables con lotes de diez mil hectáreas '
                 'a medida que avanzara la línea de fronteras (arts. 5 a 10, según la transcripción de Wikisource): un esquema que financiaba la operación con '
                 'tierras todavía no ocupadas. El artículo 19 manda reservar terrenos para nuevos pueblos y «para el establecimiento de los indios que se sometan».'),
                ('La ley de 1867 que se ejecutaba. Según la transcripción de educ.ar, la ley 215 preveía que a las «tribus nómades» se les concediera lo '
                 'necesario para una «existencia fija y pacífica» (art. 2), que la extensión de las tierras se fijara por convenios con las que se sometieran '
                 'voluntariamente (art. 3) y, si se resistían, una «expedición general hasta someterlas y arrojarlas al Sud de los Ríos Negro y Neuquén» (art. 4). '
                 'La ley de 1878 financia la ejecución de ese plan; no dice cómo se aplicó.'),
                ('Cómo leerla. Navarro Floria (2002, resumen) sostiene que la conquista del sur no fue el resultado necesario de la formación del Estado y que '
                 'la opción militar se impuso tarde. La ley muestra un proyecto y su financiación, no el control efectivo del espacio ni lo que ocurrió con los '
                 'pueblos de la Pampa, que antes de 1878 mantenían tratados, raciones y alianzas con el Estado y entre sí (De Jong y Ratto, 2008).'),
            ],
            'actors': ['Congreso Nacional', 'Poder Ejecutivo (Avellaneda; ministro de Guerra y Marina Julio A. Roca)', 'Pueblos indígenas de la Pampa (a quienes se refiere la ley)'],
            'tags': ['norma', 'frontera', 'financiacion_con_tierras', 'pampa', 'siglo_xix'],
            'sourceLinks': [
                link('ley-947-1878-rn', 'arts. 1 a 3 y 19; cláusula de sanción y fórmula de promulgación', 'el crédito, el vínculo con el sometimiento o desalojo, los límites, las fechas 4 de octubre y el art. 19', 'full_text', 'primary_text'),
                link('ley-947-1878', 'arts. 1 a 10 y 19; encabezado', 'el esquema de títulos y lotes (arts. 5 a 10), el encabezado del día 5 y la fecha del 23 de agosto de 1867', 'full_text', 'primary_text'),
                link('ley-215-1867-educar', 'arts. 2 a 4', 'el plan de 1867: concesiones por convenio y «expedición general» contra quienes se resistieran', 'partial_text', 'primary_text'),
                link('navarro-floria-2002', 'resumen (lectura de la Fase 4C)', 'la lectura crítica de la conquista del sur como proceso no necesario', 'abstract_only', 'context'),
            ],
            'mapRelation': NO_MAP,
            'doesNotAllow': ('No permite concluir que el Estado controlara esas tierras en 1878 ni narrar las campañas de 1879-1884; no dice cuántas personas fueron '
                             'sometidas, desalojadas o trasladadas. La expresión «indios bárbaros» es del texto de época y no describe a esos pueblos.'),
            'issues': [
                {'id': 'ley947-dia', 'kind': 'date_discrepancy', 'status': 'real',
                 'summary': 'La transcripción del Registro Nacional (educ.ar) fecha la sanción y la promulgación el 4 de octubre de 1878; la de Wikisource encabeza el texto con el 5. No hay forma de decidirlo sin el volumen original.',
                 'sourceIds': ['ley-947-1878-rn', 'ley-947-1878'], 'blocksCorroboration': False, 'decisionRef': 'D-03'},
                {'id': 'ley947-1867', 'kind': 'date_discrepancy', 'status': 'open',
                 'summary': 'La ley de 1867 se cita como «de 13 de Agosto» (educ.ar) o «del 23 de agosto» (Wikisource). Podría tratarse de sanción y promulgación, pero ninguna fuente leída lo dice.',
                 'sourceIds': ['ley-947-1878-rn', 'ley-947-1878', 'ley-215-1867-educar'], 'blocksCorroboration': False, 'decisionRef': 'D-03'},
                {'id': 'ley947-texto', 'kind': 'text_variant', 'status': 'apparent_resolved',
                 'summary': 'El artículo 1 dice «previo sometimiento por desalojo» (educ.ar) o «prévio sometimiento ó desalojo» (Wikisource): es una variante de transcripción; el atlas cita solo «indios bárbaros de la Pampa», idéntico en ambas, y parafrasea el resto.',
                 'sourceIds': ['ley-947-1878-rn', 'ley-947-1878'], 'blocksCorroboration': False},
                {'id': 'ley947-voz', 'kind': 'source_gap', 'status': 'open',
                 'summary': INDIGENOUS_GAP + ' Es una norma estatal sobre pueblos que no participaron en ella.', 'sourceIds': [], 'blocksCorroboration': False, 'decisionRef': 'D-07'},
            ],
            'sensitivity': {
                'indigenousContent': True, 'consultation': {'status': 'not_started'},
                'terminologyNotes': ['«indios bárbaros» y «tribus» son términos de época del texto estatal; solo se citan, entre comillas y con esa aclaración.'],
            },
            'uncertaintyDetail': [
                {'kind': 'date_discrepancy', 'note': 'El día de sanción y de promulgación es 4 o 5 de octubre de 1878 según la transcripción.'},
                {'kind': 'indirect_source', 'note': 'Se leyeron transcripciones, no la edición del Registro Nacional ni el Boletín Oficial.'},
            ],
            'humanReview': [
                'Cotejar con el volumen del Registro Nacional de 1878 (p. 57) y con el decreto de promulgación.',
                'Resolver cómo mostrar la fecha (D-03).',
                'Decidir si se cita textualmente la expresión de época o solo se parafrasea (D-09).',
            ],
        },
    },
    # ───────────────────────────── 4. Ley 14.037 ─────────────────────────────
    {
        'id': 'ley-14037-1951',
        'title': 'Ley 14.037: Chaco y La Pampa pasan de territorios nacionales a provincias (1951)',
        'actDate': legacy(d(1951, 7, 20, label='20 de julio de 1951 (sesión del 19 al 20)')),
        'effectDate': legacy(d(1951, 8, 8, label='8 de agosto de 1951 (promulgación)')),
        'nature': 'legal_act',
        'periodIds': ['corte-1960'],
        'category': 'point_event',
        'summary': ('El Congreso declaró provincias a los territorios nacionales del Chaco y La Pampa. La ley no les puso nombre ni organizó las provincias: '
                    'encargó convenciones constituyentes y elecciones, y las primeras autoridades electas asumieron el 4 de junio de 1953.'),
        'uncertainty': {
            'level': 'medium', 'kinds': ['conflicting_sources'],
            'note': ('Una fuente académica fecha la sanción el 21 de julio; el Diario de Sesiones cierra la sesión a las 4:15 del 20. No se leyó el texto '
                     'sancionado de los artículos 1 a 20 (falta una página en la copia) ni el decreto de promulgación.'),
            'conflictingSourceIds': ['ley-14037-1951', 'leoni-1996'],
        },
        'location': {
            'status': 'unlocated',
            'reason': 'Es una ley sobre dos territorios enteros; no hay un punto del acontecimiento y este atlas no los dibuja como evento.',
        },
        'sourceIds': ['ley-14037-1951', 'leoni-1996', 'zink-2007', 'ruffini-2012', 'hcdn-proyecto-3198-2021'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('El Diario de Sesiones de Diputados (documento primario) registra la sanción en la sesión del 19 al 20 de julio de 1951, los '
                          'artículos aprobados y el texto final de los artículos 21 a 24; la carátula de la HCDN consigna la publicación del 10 de agosto; '
                          'un trabajo académico y dos documentos parlamentarios coinciden en la promulgación del 8 de agosto.'),
                'reservations': [
                    'Falta el texto sancionado de los artículos 1 a 20 (página 1202 ausente en la copia).',
                    'La promulgación (8/8/1951) consta en un trabajo académico y en fundamentos de proyectos de la HCDN; no se leyó el decreto.',
                    'La implementación está verificada solo para el Chaco (un artículo) y de forma puntual para La Pampa (una ponencia).',
                ],
            },
            'natureDetail': 'provincialization_law',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'sanción (Diputados)', 'date': d(1951, 7, 20), 'status': 'verified_primary', 'sourceId': 'ley-14037-1951',
                     'note': 'Sesión del 19 al 20 de julio; «Es la hora 4 y 15 del día 20 de julio» (p. 1201). El Senado había aprobado el proyecto el 5 de julio. Leoni de Rosciani (1996, p. 93) dice 21 de julio; no hay respaldo para esa fecha en las fuentes leídas.'},
                    {'kind': 'promulgation', 'date': d(1951, 8, 8), 'status': 'verified_academic', 'sourceId': 'leoni-1996',
                     'note': 'También lo afirman los fundamentos del proyecto 3198-D-2021 de la HCDN; un proyecto de 2026 menciona el decreto 15.666, que no se leyó.'},
                    {'kind': 'publication', 'date': d(1951, 8, 10), 'status': 'verified_institutional', 'sourceId': 'ley-14037-1951',
                     'note': 'La carátula del expediente de la HCDN dice «Texto Sancionado: Publicación Boletín Oficial 10/08/1951»; el Boletín no se leyó.'},
                    {'kind': 'validity', 'date': None, 'status': 'not_found', 'note': 'Ninguna fuente leída fija una fecha de entrada en vigencia distinta de la publicación.'},
                    {'kind': 'implementation', 'milestone': 'elección de convencionales constituyentes (Chaco)', 'date': d(1951, 11, 11), 'status': 'verified_academic', 'sourceId': 'leoni-1996',
                     'note': 'Coincidió con las elecciones presidenciales (p. 93).'},
                    {'kind': 'implementation', 'milestone': 'sanción de la constitución provincial (Chaco)', 'date': d(1951, 12, 21), 'status': 'verified_academic', 'sourceId': 'leoni-1996',
                     'note': 'Otras fuentes de divulgación dan el 22 de diciembre; no se resolvió (p. 94).'},
                    {'kind': 'implementation', 'milestone': 'elección de autoridades provinciales (Chaco)', 'date': d(1953, 4, 12), 'status': 'verified_academic', 'sourceId': 'leoni-1996', 'note': 'p. 94.'},
                    {'kind': 'implementation', 'milestone': 'asunción de las primeras autoridades electas (Chaco)', 'date': d(1953, 6, 4), 'status': 'verified_academic', 'sourceId': 'leoni-1996',
                     'note': 'Hasta entonces el Chaco fue gobernado por un comisionado federal (p. 93 y 95).'},
                    {'kind': 'implementation', 'milestone': 'asunción del primer gobernador electo (La Pampa)', 'date': d(1953, 6, 4), 'status': 'verified_academic', 'sourceId': 'zink-2007',
                     'note': 'Dato puntual de una ponencia; la constitución y las elecciones de La Pampa no se verificaron.'},
                ],
            },
            'details': [
                ('Trámite y fecha. El Senado aprobó el proyecto el 5 de julio de 1951 y Diputados lo sancionó en la sesión que empezó el 19 y terminó a las 4:15 '
                 'del 20 de julio (Diario de Sesiones, pp. 1200-1201). Leoni de Rosciani (1996, p. 93) escribe 21 de julio; el Diario de Sesiones no respalda esa '
                 'fecha. La carátula de la HCDN indica publicación en el Boletín Oficial el 10 de agosto de 1951.'),
                ('Qué dispone. El despacho del Senado declara provincias a los territorios del Chaco y de La Pampa «de acuerdo con lo dispuesto en los '
                 'artículos 13 y 68, inciso 14, de la Constitución Nacional», prevé convenciones constituyentes en las capitales de cada territorio, luego '
                 'elecciones de autoridades y el cese de la intervención nacional, y regula el traspaso de servicios, impuestos y personal (arts. 21 a 24 del '
                 'texto sancionado, p. 1203). La ley organiza un proceso: no organiza todavía las provincias.'),
                ('Los nombres no estaban en la ley. En la sesión se propuso agregar un artículo que denominara «Provincia Coronel Perón» al Chaco y «Provincia '
                 'Eva Perón» a La Pampa; tras un cruce de opiniones, el proponente retiró su proposición y quedó formulada «la expresión de anhelo» (pp. 1199-1200). '
                 'El artículo 24 sancionado es el de forma (p. 1203). El Chaco adoptó «Provincia Presidente Perón» en el preámbulo de su constitución de 1951 '
                 '(Leoni de Rosciani, 1996, p. 94); lo de La Pampa («Eva Perón») se conoce solo por fuentes secundarias no leídas.'),
                ('De la ley a la provincia, en el Chaco. Leoni de Rosciani (1996, p. 93) resume el período: el Chaco «ya no era un territorio, pero aún no se hallaba '
                 'organizado como provincia»; fue gobernado por un comisionado federal. Los convencionales se eligieron el 11 de noviembre de 1951, la constitución '
                 'se sancionó el 21 de diciembre de 1951, las autoridades provinciales se eligieron el 12 de abril de 1953 y asumieron el 4 de junio de 1953. '
                 'En La Pampa, Salvador Ananía asumió el 4 de junio de 1953 como primer gobernador electo (Zink, 2007).'),
                ('Después. Según Ruffini (2012, p. 89), las constituciones de Chaco, La Pampa y Misiones se dejaron sin efecto en 1956 por considerarlas '
                 'teñidas de peronismo, y en 1957 se convocó a nuevas convenciones. Estatus legal y funcionamiento de una provincia son, entonces, momentos distintos.'),
            ],
            'actors': [
                'Congreso Nacional (Senado, 5 de julio; Cámara de Diputados, 19-20 de julio)',
                'Poder Ejecutivo nacional',
                'Eva Perón (nota al Senado del 21 de junio de 1951, según Leoni de Rosciani)',
                'Habitantes de los territorios (convencionales elegidos el 11 de noviembre de 1951 en el Chaco)',
            ],
            'tags': ['norma', 'provincializacion', 'territorios_nacionales', 'siglo_xx'],
            'sourceLinks': [
                link('ley-14037-1951', 'Diario de Sesiones de Diputados, pp. 1199-1201 y 1203; carátula del expediente', 'la sanción en la sesión del 19-20 de julio, la propuesta de nombres retirada, el texto de los arts. 21-24 y la publicación del 10 de agosto', 'partial_text', 'primary_text'),
                link('leoni-1996', 'pp. 93-95', 'la promulgación del 8 de agosto, el período de transición y las fechas de implementación en el Chaco; el nombre «Presidente Perón» en el preámbulo', 'partial_text', 'academic_support'),
                link('zink-2007', 'p. 3 del PDF', 'la asunción de Ananía el 4 de junio de 1953', 'partial_text', 'academic_support'),
                link('ruffini-2012', 'p. 80 y p. 89', 'la provincialización de 1951 y las constituciones dejadas sin efecto en 1956', 'partial_text', 'academic_support'),
                link('hcdn-proyecto-3198-2021', 'fundamentos', 'la promulgación del 8 de agosto de 1951 (respaldo institucional)', 'full_text', 'institutional_metadata'),
            ],
            'mapRelation': ('Ninguna. Las capas del IGN rotuladas 1943-1954 tratan al Chaco y a La Pampa como «Provincia»; este hecho muestra que en 1951 '
                            'apenas empezaba un proceso que en el Chaco terminó en 1953. Eso no corrige ni valida esa capa.'),
            'doesNotAllow': ('No permite afirmar que el Chaco y La Pampa funcionaran como provincias plenas en 1951 ni que la ley les diera nombre. No resuelve el '
                             'rótulo de las capas del IGN ni las fechas de implementación de La Pampa y de Misiones.'),
            'issues': [
                {'id': 'ley14037-sancion', 'kind': 'date_discrepancy', 'status': 'apparent_resolved',
                 'summary': 'Leoni de Rosciani escribe 21 de julio; el Diario de Sesiones (primario) cierra la sesión a las 4:15 del 20 de julio y los documentos de la HCDN dicen 20. Se adopta el 20; la fecha del 21 no tiene respaldo en lo leído.',
                 'sourceIds': ['ley-14037-1951', 'leoni-1996', 'hcdn-proyecto-3198-2021'], 'blocksCorroboration': False},
                {'id': 'ley14037-texto', 'kind': 'source_gap', 'status': 'open',
                 'summary': 'La copia del expediente de la HCDN omite la página 1202, con el texto sancionado de los artículos 1 a 20; el artículo 1 que se cita es el del despacho discutido.',
                 'sourceIds': ['ley-14037-1951'], 'blocksCorroboration': False, 'decisionRef': 'D-10'},
                {'id': 'ley14037-constitucion', 'kind': 'date_discrepancy', 'status': 'open',
                 'summary': 'La constitución chaqueña se fecha el 21 de diciembre (Leoni de Rosciani) o el 22 (fuentes de divulgación no leídas).',
                 'sourceIds': ['leoni-1996'], 'blocksCorroboration': False, 'decisionRef': 'D-10'},
            ],
            'sensitivity': {'indigenousContent': False, 'consultation': {'status': 'not_started'}, 'terminologyNotes': []},
            'uncertaintyDetail': [
                {'kind': 'date_discrepancy', 'note': 'Sanción: 20 de julio (Diario de Sesiones) frente a 21 de julio (un artículo académico).'},
                {'kind': 'limited_source_reading', 'note': 'La copia del expediente omite la página con el texto sancionado de los artículos 1 a 20.'},
            ],
            'humanReview': [
                'Obtener el texto sancionado completo (Diario de Sesiones p. 1202 o Boletín Oficial del 10/8/1951) y el decreto de promulgación.',
                'Verificar constitución, elecciones y asunción en La Pampa y la constitución chaqueña (21 o 22 de diciembre).',
            ],
        },
    },
    # ───────────────────────────── 5. Ley 23.775 ─────────────────────────────
    {
        'id': 'ley-23775-1990',
        'title': 'Ley 23.775: Tierra del Fuego, Antártida e Islas del Atlántico Sur pasa a ser provincia (1990)',
        'actDate': legacy(d(1990, 4, 26, label='26 de abril de 1990')),
        'effectDate': legacy(d(1990, 5, 15, label='15 de mayo de 1990 (publicación; promulgación parcial el 10 de mayo)')),
        'nature': 'legal_act',
        'periodIds': ['actualidad'],
        'category': 'point_event',
        'summary': ('La ley declaró provincia al último territorio nacional, pero el Poder Ejecutivo observó (vetó) el párrafo del artículo 1 que fijaba '
                    'sus límites y enumeraba islas y sectores antárticos. Convención constituyente, constitución (1991) y autoridades electas llegaron después.'),
        'uncertainty': {
            'level': 'medium', 'kinds': [],
            'note': ('La ley, el decreto de observación y las fechas de sanción, promulgación y publicación están leídos en texto oficial. La implementación '
                     '(convención, elecciones, asunción) se apoya en una página institucional de la Legislatura provincial y en la constitución, sin los decretos.'),
        },
        'location': {
            'status': 'unlocated',
            'reason': 'Es una ley sobre un territorio insular y antártico enteros; este atlas no la dibuja como punto y no adopta un criterio sobre Malvinas, Atlántico Sur y Antártida.',
            'namedPlaces': [place('Ushuaia', 'session', NO_COORDS + ' La ley manda reunir allí la convención constituyente (art. 4).')],
        },
        'sourceIds': ['ley-23775-1990-actualizada', 'decreto-905-1990', 'legislatura-tdf-2021', 'constitucion-tdf-1991'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('La ley (texto actualizado de argentina.gob.ar, con las marcas de observación y de incorporación) y el decreto 905/90 (texto original) '
                          'están leídos completos y coinciden en la sanción (26 de abril), la promulgación parcial (10 de mayo) y la publicación (15 de mayo de 1990).'),
                'reservations': [
                    'La convocatoria a la convención (decreto 1491/90) y la de autoridades (decreto 1381/91) constan solo en una página institucional de la Legislatura.',
                    'La fecha de asunción de las primeras autoridades electas no se verificó.',
                    'La Ley 26.552 (B.O. 11/12/2009) no se leyó en su edición propia.',
                    'El criterio sobre Malvinas, islas del Atlántico Sur y Antártida requiere revisión jurídica.',
                ],
            },
            'natureDetail': 'provincialization_law',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'sanción', 'date': d(1990, 4, 26), 'status': 'verified_primary', 'sourceId': 'decreto-905-1990',
                     'note': 'El decreto dice «proyecto de Ley Nº 23.775, sancionado el 26 de abril de 1990»; el texto actualizado de la ley consigna lo mismo. Una página del gobierno provincial da el 28 de abril: es un error de fuente secundaria sin respaldo.'},
                    {'kind': 'promulgation', 'milestone': 'promulgación parcial', 'date': d(1990, 5, 10), 'status': 'verified_primary', 'sourceId': 'decreto-905-1990',
                     'note': 'Decreto 905/90, «Bs. As., 10/5/90»; el texto de la ley dice «Promulgada Parcialmente: Mayo 10 de 1990».'},
                    {'kind': 'publication', 'date': d(1990, 5, 15), 'status': 'verified_institutional', 'sourceId': 'ley-23775-1990-actualizada',
                     'note': 'Boletín Oficial n.º 26884 (la ley, p. 1; el decreto, p. 2), según los metadatos de argentina.gob.ar.'},
                    {'kind': 'validity', 'date': None, 'status': 'not_found', 'note': 'Se asume vigencia desde la publicación; no se leyó una cláusula propia.'},
                    {'kind': 'implementation', 'milestone': 'convocatoria a elecciones de convencionales (decreto 1491/90)', 'date': d(1990, 8, 3), 'status': 'verified_institutional', 'sourceId': 'legislatura-tdf-2021',
                     'note': 'El artículo 4 fijaba 60 días desde la sanción (hasta el 25 de junio); el decreto es 99 días posterior (cálculo propio).'},
                    {'kind': 'implementation', 'milestone': 'sanción de la constitución provincial', 'date': d(1991, 5, 17), 'status': 'verified_primary', 'sourceId': 'constitucion-tdf-1991',
                     'note': 'La carátula de la constitución dice «Sancionada: 17 de mayo de 1991».'},
                    {'kind': 'implementation', 'milestone': 'constitución de la primera Legislatura provincial', 'date': d(1991, 12, 17), 'status': 'verified_institutional', 'sourceId': 'legislatura-tdf-2021'},
                    {'kind': 'implementation', 'milestone': 'asunción de las primeras autoridades electas', 'date': None, 'status': 'not_found',
                     'note': 'La página de la Legislatura no da fecha; fuentes secundarias no leídas proponen enero de 1992.'},
                ],
            },
            'details': [
                ('Qué dispone. El texto leído (arts. 1 a 11) declara provincia al Territorio Nacional «conforme a lo dispuesto en los artículos 13 y 67 inciso 14 de la '
                 'Constitución Nacional»; sujeta a la provincia a los tratados con potencias extranjeras sobre la Antártida, Malvinas, Georgias del Sur, Sandwich del Sur y '
                 'demás islas subantárticas (art. 2); manda convocar en 60 días elecciones para una convención de 19 miembros que se reúna en Ushuaia (arts. 4 y 6), con '
                 'el objeto de sancionar la constitución y asignar el nombre a la provincia (art. 10); y fija que, comunicada la constitución, se convoque a elecciones '
                 'y las autoridades asuman cesando la intervención de los poderes nacionales (art. 11).'),
                ('La promulgación fue parcial. El decreto 905/90, del 10 de mayo de 1990, observó el artículo 1 en el párrafo que fijaba los límites de la provincia '
                 '(paralelos, meridianos y la enumeración de islas, Malvinas, Georgias del Sur, Sandwich del Sur, sector antártico e islas del Canal de Beagle), '
                 'porque, dijo, los límites «podrían generar, involuntariamente, interpretaciones de terceros Estados» distintas de las posiciones del país, y anunció '
                 'un texto sustitutivo «a la mayor brevedad»; promulgó el resto. Ese párrafo no es parte de la ley: el que describe qué comprende la provincia se '
                 'incorporó recién con la Ley 26.552 (B.O. 11/12/2009), según el texto actualizado.'),
                ('Del texto a la provincia. El decreto 1491 del 3 de agosto de 1990 convocó a elegir los convencionales; la constitución provincial se sancionó el 17 de '
                 'mayo de 1991 (el texto vigente indica además que se declara «perteneciente a la región patagónica»); el 24 de julio de 1991 se convocó a elecciones '
                 'de autoridades y el 17 de diciembre de 1991 se constituyó la primera Legislatura (Legislatura de Tierra del Fuego). Los considerandos del decreto 905 '
                 'presentan la ley como punto culminante de un largo proceso cuyo hito fundamental fue la Ley 14.408 (1955), en su artículo 1, inciso c), que '
                 'según el decreto contribuyó a determinar los límites de la soberanía nacional en el extremo austral.'),
            ],
            'actors': ['Congreso Nacional', 'Poder Ejecutivo nacional (Menem; ministros Mera Figueroa y Cavallo)', 'Convención constituyente de Tierra del Fuego (19 miembros)', 'Habitantes del Territorio Nacional'],
            'tags': ['norma', 'provincializacion', 'territorios_nacionales', 'tierra_del_fuego', 'siglo_xx'],
            'sourceLinks': [
                link('ley-23775-1990-actualizada', 'arts. 1, 2, 4, 6, 10 y 11; marcas «párrafo observado» y «párrafo incorporado»; «Promulgada Parcialmente: Mayo 10 de 1990»; B.O. n.º 26884', 'el contenido de la ley, la promulgación parcial, el párrafo incorporado en 2009 y la publicación', 'full_text', 'primary_text'),
                link('decreto-905-1990', 'considerandos y arts. 1 a 3', 'la observación del párrafo de límites, sus motivos, el anuncio de un texto sustitutivo, la fecha de sanción y la promulgación del resto', 'full_text', 'primary_text'),
                link('legislatura-tdf-2021', 'apartado sobre la convocatoria, la constitución y la primera Legislatura', 'los decretos 1491/90 y 1381/91 y la Legislatura del 17/12/1991 (relato institucional)', 'partial_text', 'institutional_metadata'),
                link('constitucion-tdf-1991', 'carátula, preámbulo y arts. 1 a 3', 'la sanción de la constitución el 17 de mayo de 1991 y su declaración de pertenencia a la región patagónica', 'partial_text', 'primary_text'),
            ],
            'mapRelation': NO_MAP + ' Las capas censales incluyen unidades insulares y antárticas por criterio de su autor; eso no equivale a una posición sobre soberanía.',
            'doesNotAllow': ('No permite afirmar que la ley fijó los límites ni el alcance territorial de la provincia (ese párrafo fue observado), ni cuándo asumieron '
                             'las primeras autoridades, ni adoptar una posición sobre Malvinas, islas del Atlántico Sur o Antártida: eso requiere criterio jurídico y decisión editorial.'),
            'issues': [
                {'id': 'ley23775-veto', 'kind': 'scope', 'status': 'apparent_resolved',
                 'summary': 'Un texto de biblioteca consultado en la Fase 4C reproduce el artículo 1 completo, con límites y enumeración de islas; el decreto 905/90 muestra que ese párrafo fue observado y no se promulgó. La Fase 4C describió el alcance territorial con ese párrafo: es una errata a corregir.',
                 'sourceIds': ['decreto-905-1990', 'ley-23775-1990-actualizada'], 'blocksCorroboration': False},
                {'id': 'ley23775-sancion', 'kind': 'date_discrepancy', 'status': 'apparent_resolved',
                 'summary': 'Una página del gobierno provincial da el 28 de abril como sanción; el decreto y el texto de la ley dicen 26 de abril. Se adopta el 26.',
                 'sourceIds': ['decreto-905-1990'], 'blocksCorroboration': False},
                {'id': 'ley23775-juridico', 'kind': 'scope', 'status': 'open',
                 'summary': 'Cómo presentar Malvinas, las islas del Atlántico Sur y la Antártida requiere criterio jurídico y decisión editorial.',
                 'sourceIds': ['ley-23775-1990-actualizada'], 'blocksCorroboration': False, 'decisionRef': 'D-11'},
            ],
            'sensitivity': {'indigenousContent': False, 'consultation': {'status': 'not_started'}, 'terminologyNotes': []},
            'uncertaintyDetail': [
                {'kind': 'indirect_source', 'note': 'Las fechas de implementación provienen de una página institucional de la Legislatura provincial, no de los decretos.'},
            ],
            'humanReview': [
                'Leer la Ley 26.552 y los decretos 1491/90 y 1381/91; verificar la asunción de las primeras autoridades.',
                'Revisión jurídica del tratamiento de Malvinas, islas del Atlántico Sur y Antártida (D-11).',
            ],
        },
    },
    # ───────────────────────────── 6. Ordenanza de Intendentes ─────────────────────────────
    {
        'id': 'ordenanza-intendentes-1782',
        'title': 'Real Ordenanza de Intendentes del Virreinato del Río de la Plata (1782) y su reforma de 1783',
        'actDate': legacy(d(1782, 1, 28, label='28 de enero de 1782')),
        'effectDate': legacy(d(1783, 11, 25, label='25 de noviembre de 1783 (entrada en vigencia, con la reforma del 5 de agosto)')),
        'nature': 'legal_act',
        'periodIds': ['virreinato'],
        'category': 'point_event',
        'summary': ('La Real Ordenanza del 28 de enero de 1782 dividió el virreinato en ocho intendencias; la Real Orden del 5 de agosto de 1783 cambió la lista '
                    'antes de aplicarla y el régimen entró en vigencia el 25 de noviembre de 1783. Fue una división administrativa, no un control efectivo.'),
        'uncertainty': {
            'level': 'low', 'kinds': [],
            'note': 'La contradicción entre la lista del artículo I y las intendencias que se aplicaron se explica por la reforma de 1783; la fecha de la creación del virreinato no se trata aquí.',
        },
        'location': {'status': 'unlocated', 'reason': 'Es una reorganización administrativa de todo el virreinato; no hay un punto del acontecimiento.',
                     'namedPlaces': [place('El Pardo (lugar de la Real Ordenanza)', 'signing', NO_COORDS + ' Es un sitio de la Península; no se dibuja en este atlas.')]},
        'sourceIds': ['comadran-ruiz', 'salinas-de-vico-2006', 'ordenanza-intendentes-1782'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('La fecha de la Ordenanza, la lista de ocho intendencias del artículo I, la Real Orden de 1783 y su cambio de lista, y la entrada en vigencia '
                          'el 25 de noviembre de 1783 figuran en un estudio académico especializado y coinciden con la transcripción del texto leída en la Fase 4C.'),
                'reservations': [
                    'La transcripción de Wikisource no se cotejó con la edición de 1782.',
                    'Algunas fuentes llaman Real Cédula a la Real Orden del 5 de agosto de 1783.',
                    'Una búsqueda mencionó una Real Cédula de 1785 como reforma definitiva: no se encontró en las fuentes leídas y no se adopta.',
                ],
            },
            'natureDetail': 'legal_act',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'Real Ordenanza de Intendentes', 'date': d(1782, 1, 28), 'status': 'verified_academic', 'sourceId': 'comadran-ruiz',
                     'note': 'Comadrán Ruiz, apartado IV: «dio en El Pardo el 28 de enero de 1782»; la transcripción de la Fase 4C coincide.'},
                    {'kind': 'act', 'milestone': 'Real Orden de reforma (17 declaraciones)', 'date': d(1783, 8, 5), 'status': 'verified_academic', 'sourceId': 'comadran-ruiz',
                     'note': 'Expedida en San Ildefonso; Salinas de Vico (2006, p. 428) la llama Real Cédula.'},
                    {'kind': 'validity', 'milestone': 'bando del virrey Vértiz', 'date': d(1783, 11, 25), 'status': 'verified_academic', 'sourceId': 'comadran-ruiz',
                     'note': 'Apartado IV y V: el régimen así estructurado «entró en vigencia el 25 de noviembre de 1783».'},
                    {'kind': 'implementation', 'milestone': 'Sobremonte toma posesión (Córdoba del Tucumán)', 'date': d(1784, 10, 10), 'status': 'verified_academic', 'sourceId': 'salinas-de-vico-2006', 'note': 'p. 428.'},
                ],
            },
            'details': [
                ('Qué dice la Ordenanza. Según Comadrán Ruiz (apartado IV), dada en El Pardo el 28 de enero de 1782, divide el territorio del virreinato en ocho '
                 'intendencias y dos gobernaciones militares; el artículo I lista, además de Buenos Aires, a Asunción, San Miguel de Tucumán, Santa Cruz de la Sierra, La '
                 'Paz, Mendoza, La Plata y Potosí. Las antiguas provincias pasan a llamarse «partidos».'),
                ('Por qué esa lista no es la que se aplicó. Antes de aplicarse, la Real Orden del 5 de agosto de 1783, con 17 declaraciones, la modificó: Cochabamba '
                 'reemplazó a Santa Cruz de la Sierra como capital de su intendencia; Mendoza dejó de ser intendencia y Cuyo pasó a Córdoba del Tucumán, mientras el '
                 'resto del Tucumán formó la intendencia de Salta del Tucumán (Comadrán Ruiz, apartado IV). Salinas de Vico (2006, p. 428) confirma que esa disposición '
                 '«dejó sin efecto aquellas primeras especulaciones sobre la organización del territorio». Las capas del IGN rotuladas «1782» muestran la configuración de '
                 '1783, no la del artículo I: la contradicción es aparente y está resuelta.'),
                ('Entrada en vigencia y aplicación. El régimen, ya con las reformas, entró en vigencia el 25 de noviembre de 1783 por un bando del virrey Vértiz '
                 '(Comadrán Ruiz, apartados IV y V). Los intendentes se designaron por Real Cédula del 22 de agosto de 1783; Sobremonte tomó posesión de la intendencia '
                 'de Córdoba del Tucumán el 10 de octubre de 1784 (Salinas de Vico, 2006, p. 428). La fecha de una norma y la de su aplicación son, otra vez, distintas.'),
                ('Qué muestra y qué no. Es una división administrativa trazada por la Corona. No dice qué espacios controlaba cada intendencia: en el Chaco, por ejemplo, '
                 'hubo marcada autonomía indígena entre los siglos XVII y XIX (Ceriani Cernadas y Lavazza, 2013, pp. 145-146).'),
            ],
            'actors': ['Corona española (Carlos III; José de Gálvez)', 'Virrey Juan José de Vértiz', 'Intendentes designados en 1783 (Sanz, Mestre, Sobremonte, entre otros)'],
            'tags': ['norma', 'administracion_colonial', 'virreinato', 'siglo_xviii'],
            'sourceLinks': [
                link('comadran-ruiz', 'apartados IV y V', 'la fecha de la Ordenanza, la lista de ocho intendencias, la Real Orden de 1783, sus cambios y la entrada en vigencia', 'partial_text', 'academic_support'),
                link('salinas-de-vico-2006', 'p. 428', 'la Real Cédula/Orden de 1783 como modificación previa a la aplicación y la toma de posesión de Sobremonte', 'partial_text', 'academic_support'),
                link('ordenanza-intendentes-1782', 'introducción, artículo I y declaraciones de 1783 (lectura de la Fase 4C)', 'el texto de la lista de intendencias y las modificaciones', 'partial_text', 'primary_text'),
            ],
            'mapRelation': ('Relación con las capas del IGN rotuladas «1782»: coinciden con la configuración posterior a la Real Orden de 1783, no con el artículo I. '
                            'Este atlas no usa esas capas ni corrige sus rótulos.'),
            'doesNotAllow': ('No permite concluir que la Corona controlara los distritos ni trazar sus límites; las capitales de intendencia no dicen nada sobre el control en el '
                             'interior. No permite hablar de «Argentina» antes de su formación política.'),
            'issues': [
                {'id': 'ordenanza-lista', 'kind': 'text_variant', 'status': 'apparent_resolved',
                 'summary': 'La lista del artículo I (Tucumán, Santa Cruz, Mendoza) no coincide con las intendencias de las capas del IGN «1782» (Córdoba, Salta, Cochabamba): se explica por la Real Orden del 5 de agosto de 1783, anterior a la aplicación (Comadrán Ruiz; Salinas de Vico).',
                 'sourceIds': ['comadran-ruiz', 'salinas-de-vico-2006', 'ordenanza-intendentes-1782'], 'blocksCorroboration': False},
                {'id': 'ordenanza-orden-cedula', 'kind': 'denomination', 'status': 'apparent_resolved',
                 'summary': 'La norma de 1783 se llama «Real Orden» (Comadrán Ruiz) o «Real Cédula» (Salinas de Vico, 4C): es el mismo acto del 5 de agosto de 1783.',
                 'sourceIds': ['comadran-ruiz', 'salinas-de-vico-2006'], 'blocksCorroboration': False},
            ],
            'sensitivity': {'indigenousContent': False, 'consultation': {'status': 'not_started'}, 'terminologyNotes': []},
            'uncertaintyDetail': [{'kind': 'limited_source_reading', 'note': 'La copia de Comadrán Ruiz tiene omisiones y no trae paginación; la transcripción de la Ordenanza no se cotejó con la edición.'}],
            'humanReview': ['Cotejar la transcripción con la edición de 1782 y el texto de la Real Orden de 1783.', 'Ubicar el año de edición de la obra de Comadrán Ruiz.'],
        },
    },
    # ───────────────────────────── 7. Pacto de San José de Flores ─────────────────────────────
    {
        'id': 'pacto-flores-1859',
        'title': 'Pacto de San José de Flores (10 de noviembre de 1859)',
        'actDate': legacy(d(1859, 11, 10, label='10 de noviembre de 1859 (firma); se lo cita también como «del 11»')),
        'nature': 'treaty',
        'periodIds': ['independencia'],
        'category': 'point_event',
        'summary': ('El convenio de paz entre la Confederación Argentina y el Estado de Buenos Aires, mediado por el Paraguay, declara a Buenos Aires parte integrante de '
                    'la Confederación. Se firma el 10 de noviembre de 1859; los textos de 1860 lo llaman «el Convenio del 11 de Noviembre».'),
        'uncertainty': {
            'level': 'medium', 'kinds': [],
            'note': 'El colofón dice «diez días del mes de noviembre» y los textos de 1860 hablan del convenio «del 11 de noviembre»; una fuente de cátedra lo explica como firma y ratificación, sin documento que lo confirme.',
        },
        'location': {'status': 'unlocated', 'reason': 'Las fuentes nombran San José de Flores, pero no se incorporó una fuente de coordenadas con licencia verificada.',
                     'namedPlaces': [place('San José de Flores', 'signing', NO_COORDS)]},
        'sourceIds': ['pacto-flores-1859', 'pacto-flores-1859-educar', 'moreno-2017'],
        'license': LICENSE_TEXT, 'validation': PENDING,
        'editorial': {
            'schemaVersion': 1,
            'corroboration': {
                'grade': 'corroborated',
                'basis': ('El texto del pacto está leído en dos transcripciones de distinta procedencia que coinciden en el colofón del 10 de noviembre de 1859 y en los firmantes '
                          '(mediador y comisionados); el convenio de 1860, leído en la Fase 4C, lo cita como «el Convenio del 11 de Noviembre».'),
                'reservations': [
                    'La explicación de las dos fechas (firma el 10, ratificación el 11) proviene de un material de cátedra sin documento de ratificación.',
                    'La carátula de educ.ar da una tercera fecha (19 de noviembre) y atribuye la firma a los gobernadores: no coincide con el texto.',
                    'Los artículos 5 a 14 del pacto no se leyeron.',
                ],
            },
            'natureDetail': 'treaty',
            'periodRelation': 'within',
            'dates': {
                'facets': [
                    {'kind': 'act', 'milestone': 'firma', 'date': d(1859, 11, 10), 'status': 'verified_transcription', 'sourceId': 'pacto-flores-1859-educar',
                     'note': 'Colofón: «Fecho en San José de Flores a los diez días del mes de Noviembre del año 1859»; el mismo colofón figura en la copia de la Biblioteca Digital.'},
                    {'kind': 'validity', 'milestone': 'ratificación por los gobiernos', 'date': d(1859, 11, 11), 'status': 'verified_academic', 'sourceId': 'moreno-2017',
                     'note': 'Moreno (2017) dice que fue «ratificado por los respectivos gobiernos al día siguiente»; es material de cátedra y no cita el documento.'},
                ],
            },
            'details': [
                ('Qué dice el texto. El pacto declara que Buenos Aires es parte integrante de la Confederación Argentina; lo firman el ministro mediador del Paraguay '
                 '(Francisco S. López) y los comisionados de la Confederación (Tomás Guido, Juan E. Pedernera y Daniel Aráoz) y de Buenos Aires (Carlos Tejedor y Juan '
                 'Bautista Peña). El colofón dice que se hizo en San José de Flores «a los diez días del mes de Noviembre del año 1859».'),
                ('Las dos fechas. Los textos de 1860 (convenio de unión del 6 de junio y ley aprobatoria) llaman al pacto «el Convenio del 11 de Noviembre»; Moreno (2017, '
                 'apartado III) lo explica como firma el día 10 y ratificación por los gobiernos el día siguiente. La explicación es verosímil pero no está confirmada por un '
                 'documento de ratificación; por eso la interfaz debería mostrar la firma del 10 y aclarar que se lo cita como «del 11».'),
                ('Una carátula equivocada. El archivo de educ.ar titula su copia «19 de noviembre de 1859» y dice que lo firmaron «los gobernadores Justo José de Urquiza y '
                 'Felipe Llavallol»; el texto que reproduce, tomado de la Historia de la Nación Argentina, dice otra cosa. Se la deja registrada para no repetir el error.'),
            ],
            'actors': ['Confederación Argentina (presidente Urquiza)', 'Estado de Buenos Aires', 'Mediación del Paraguay (Francisco S. López)'],
            'tags': ['tratado', 'organizacion_nacional', 'siglo_xix'],
            'sourceLinks': [
                link('pacto-flores-1859-educar', 'artículos y colofón; carátula', 'la firma del 10 de noviembre de 1859, los firmantes y el lugar; la carátula discordante del 19 de noviembre', 'full_text', 'primary_text'),
                link('pacto-flores-1859', 'colofón del pacto y convenio de 1860 (lectura de la Fase 4C)', 'el mismo colofón y la mención del «Convenio del 11 de Noviembre» en los textos de 1860', 'partial_text', 'primary_text'),
                link('moreno-2017', 'apartado III', 'la explicación de la firma el 10 y la ratificación el 11 de noviembre', 'partial_text', 'academic_support'),
            ],
            'mapRelation': NO_MAP,
            'doesNotAllow': ('No permite afirmar que la unión se cumpliera: el conflicto continuó hasta Pavón (1861). No permite atribuir a un Estado el control de los espacios '
                             'al sur de la frontera, donde había organizaciones indígenas con política propia.'),
            'issues': [
                {'id': 'flores-fecha', 'kind': 'date_discrepancy', 'status': 'open',
                 'summary': 'Las transcripciones dan la firma el 10 de noviembre y los textos de 1860 llaman al pacto «del 11»; una fuente de cátedra lo explica como ratificación, sin documento. No hay una fecha única para mostrar.',
                 'sourceIds': ['pacto-flores-1859', 'pacto-flores-1859-educar', 'moreno-2017'], 'blocksCorroboration': False, 'decisionRef': 'D-02'},
                {'id': 'flores-caratula', 'kind': 'date_discrepancy', 'status': 'apparent_resolved',
                 'summary': 'La carátula de educ.ar (19 de noviembre; firmado por los gobernadores) contradice el texto que reproduce; prevalece el texto.',
                 'sourceIds': ['pacto-flores-1859-educar'], 'blocksCorroboration': False},
            ],
            'sensitivity': {'indigenousContent': False, 'consultation': {'status': 'not_started'}, 'terminologyNotes': []},
            'uncertaintyDetail': [{'kind': 'date_discrepancy', 'note': 'Firma el 10 y mención del 11 de noviembre en el mismo corpus documental.'}],
            'humanReview': ['Buscar el instrumento de ratificación o canje para decidir qué fecha mostrar (D-02).', 'Leer los artículos 5 a 14.'],
        },
    },
]

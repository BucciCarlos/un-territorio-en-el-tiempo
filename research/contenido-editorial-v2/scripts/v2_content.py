"""Contenido redactado a mano de la consolidación 4C.1 (Fase 5H): todo lo que NO sale de convertir automáticamente 4C o los
ejemplos de 5C. Cada texto cita sus fuentes con localizador; lo que no tiene fuente no se escribe."""


def L(sid, locator, soporta, lectura, rol):
    return {'sourceId': sid, 'locator': locator, 'soporta': soporta, 'lectura': lectura, 'rol': rol}


# ───────────────────────── Pacto de San José de Flores (discrepancia conservada, no resuelta) ─────────────────────────
FLORES = {
    'title': 'Pacto de San José de Flores (noviembre de 1859)',
    'actDate': {'year': 1859, 'month': 11, 'precision': 'year', 'label': 'noviembre de 1859 (las fuentes lo fechan el 10 y lo citan «del 11»)'},
    'summary': ('El convenio de paz entre la Confederación Argentina y el Estado de Buenos Aires, mediado por el Paraguay, declara a Buenos Aires parte '
                'integrante de la Confederación. Su colofón dice 10 de noviembre de 1859 y los textos de 1860 lo llaman «el Convenio del 11 de '
                'Noviembre»: la discrepancia no está resuelta.'),
    'uncertainty': {'level': 'medium', 'kinds': [],
                    'note': ('El colofón dice «diez días del mes de noviembre» y los textos de 1860 hablan del convenio «del 11 de noviembre»; una fuente de '
                             'cátedra propone una explicación (firma y ratificación) que ningún documento leído confirma. Por eso solo se muestra el mes.')},
    'fecha_acto': {
        'fecha': '1859-11', 'tipo': 'acto', 'estado': 'discrepancia_entre_fuentes', 'fuente': 'pacto-flores-1859-educar',
        'alternativas': [
            {'fecha': '1859-11-10', 'fuente': 'pacto-flores-1859-educar',
             'base': 'Colofón: «Fecho en San José de Flores a los diez días del mes de Noviembre del año 1859»; el mismo colofón figura en la copia de la Biblioteca Digital.'},
            {'fecha': '1859-11-11', 'fuente': 'pacto-flores-1859',
             'base': 'Los textos de 1860 (convenio de unión y ley aprobatoria) llaman al pacto «el Convenio del 11 de Noviembre» y «el Pacto de once de Noviembre».'},
        ],
        'nota': 'No se resolvió y no se elige una fecha: ver incidencia flores-fecha (D-02). La explicación de Moreno (2017: firma el 10, ratificación el 11) es una hipótesis no confirmada por un documento.'},
    'details': [
        ('Qué dice el texto. El pacto declara que Buenos Aires es parte integrante de la Confederación Argentina; lo firman el ministro mediador del Paraguay '
         '(Francisco S. López) y los comisionados de la Confederación (Tomás Guido, Juan E. Pedernera y Daniel Aráoz) y de Buenos Aires (Carlos Tejedor y Juan '
         'Bautista Peña). El colofón dice que se hizo en San José de Flores «a los diez días del mes de Noviembre del año 1859».'),
        ('Las dos fechas. Los textos de 1860 (convenio de unión del 6 de junio y ley aprobatoria del 8 de junio) llaman al pacto «el Convenio del 11 de Noviembre». '
         'Moreno (2017, apartado III), en un material de cátedra, dice que se firmó el 10 y que los gobiernos lo ratificaron al día siguiente; ningún documento de '
         'ratificación se leyó. Este registro conserva la discrepancia: no muestra un día y deja las dos alternativas con su fundamento.'),
        ('Una carátula equivocada. El archivo de educ.ar titula su copia «19 de noviembre de 1859» y dice que lo firmaron «los gobernadores Justo José de Urquiza y '
         'Felipe Llavallol»; el texto que reproduce, tomado de la Historia de la Nación Argentina, dice otra cosa. Se la deja registrada para no repetir el error.'),
    ],
    'consecuencias': [
        {'tipo': 'politica',
         'texto': 'El pacto no puso fin al conflicto entre Buenos Aires y la Confederación: tuvo todavía una última instancia, con sangriento desenlace en la batalla de Pavón, en septiembre de 1861.',
         'fuentes': [L('moreno-2017', 'apartado V (conclusión)', 'Pavón (septiembre de 1861) como desenlace posterior al pacto', 'parcial', 'apoyo_academico')]}],
    'incidencias': [
        {'id': 'flores-fecha', 'tipo': 'discrepancia_de_fechas', 'estado': 'abierta',
         'resumen': 'Las transcripciones dan la firma el 10 de noviembre y los textos de 1860 llaman al pacto «del 11»; una fuente de cátedra lo explica como firma y ratificación, sin documento. No hay una fecha única que mostrar y no se elige una.',
         'fuentes': ['pacto-flores-1859', 'pacto-flores-1859-educar', 'moreno-2017'], 'bloqueaCorroboracion': False, 'decision': 'D-02'},
        {'id': 'flores-caratula', 'tipo': 'discrepancia_de_fechas', 'estado': 'aparente_resuelta',
         'resumen': 'La carátula de educ.ar (19 de noviembre; firmado por los gobernadores) contradice el texto que reproduce; prevalece el texto.',
         'fuentes': ['pacto-flores-1859-educar'], 'bloqueaCorroboracion': False}],
    'detalleIncertidumbre': [{'tipo': 'discrepancia_de_fechas', 'nota': 'Firma el 10 y mención del 11 de noviembre en el mismo corpus documental; sin resolver.'}],
}

# ───────────────────────── Consecuencias documentadas (solo las que tienen fuente leída) ─────────────────────────
CONSECUENCIAS = {
    'alzamiento-diaguita-1630': [
        {'tipo': 'indigena',
         'texto': ('Tras el alzamiento, el poder colonial recurrió a la militarización del espacio, a las reducciones y a las primeras «desnaturalizaciones» '
                   '(traslados forzados de grupos lejos de sus tierras), que se generalizaron en las campañas de 1659 y de 1665-1666.'),
         'fuentes': [L('giudicelli-2018', 'pp. 137-138', 'las primeras desnaturalizaciones (malfines y abaucanes) y su generalización en 1659 y 1665-1666', 'parcial', 'apoyo_academico')]}],
    'ordenanza-intendentes-1782': [
        {'tipo': 'territorial',
         'texto': ('Antes de aplicarse, la Real Orden de 1783 reorganizó la lista de intendencias: Cochabamba reemplazó a Santa Cruz de la Sierra como capital de su '
                   'intendencia; Mendoza dejó de serlo y Cuyo pasó a Córdoba del Tucumán, mientras el resto del Tucumán formó la de Salta del Tucumán.'),
         'fuentes': [L('comadran-ruiz', 'apartado IV', 'los cambios de la Real Orden de 1783 respecto del artículo I', 'parcial', 'apoyo_academico')]}],
    'pacto-flores-1859': FLORES['consecuencias'],
    'ley-14037-1951': [
        {'tipo': 'politica',
         'texto': ('La ley no organizó las provincias: encargó convenciones constituyentes y elecciones. En el Chaco, las autoridades electas asumieron el 4 de junio de 1953, '
                   'casi dos años después de la sanción; en La Pampa, el primer gobernador electo asumió ese mismo día.'),
         'fuentes': [L('leoni-1996', 'pp. 93-95', 'el período de transición, la constitución de 1951 y la asunción del 4/6/1953 en el Chaco', 'parcial', 'apoyo_academico'),
                     L('zink-2007', 'p. 3 del PDF', 'la asunción de Ananía el 4/6/1953', 'parcial', 'apoyo_academico')]},
        {'tipo': 'politica',
         'texto': 'En 1956 se dejaron sin efecto las constituciones de Chaco, La Pampa y Misiones, y en 1957 se convocó a nuevas convenciones constituyentes.',
         'fuentes': [L('ruffini-2012', 'p. 89', 'las constituciones dejadas sin efecto en 1956 y las convenciones de 1957', 'parcial', 'apoyo_academico')]}],
    'ley-14408-1955': [
        {'tipo': 'politica',
         'texto': 'Pocos meses después de la ley, el 16 de septiembre de 1955, un golpe de Estado quebró el orden constitucional; en abril de 1957 se convocó a convenciones constituyentes para las nuevas provincias.',
         'fuentes': [L('ruffini-2012', 'pp. 80 y 89', 'el golpe del 16/9/1955 y la convocatoria de 1957', 'parcial', 'apoyo_academico')]}],
    'ley-23775-1990': [
        {'tipo': 'territorial',
         'texto': ('El párrafo del artículo 1 que fijaba los límites no entró en vigor: fue observado por el decreto 905/90; el párrafo que describe qué comprende la provincia '
                   'se incorporó recién con la Ley 26.552 (B.O. 11/12/2009), según el texto actualizado.'),
         'fuentes': [L('decreto-905-1990', 'considerandos y art. 1', 'la observación del párrafo de límites', 'texto_completo', 'texto_primario'),
                     L('ley-23775-1990-actualizada', 'art. 1 y marcas «párrafo observado» y «párrafo incorporado»', 'el párrafo incorporado en 2009', 'texto_completo', 'texto_primario')]}],
}

# ───────────────────────── Incidencias y notas de los acontecimientos originales (todas salen de 4C o de 5C) ─────────────────────────
INCIDENCIAS_ORIGINALES = {
    'ley-1532-1884': [
        {'id': 'ley1532-chubut', 'tipo': 'variante_de_texto', 'estado': 'abierta',
         'resumen': ('La transcripción de educ.ar (Registro Nacional 1882/84, p. 857) define la gobernación del Chubut con el paralelo 42º al norte y también al sur, '
                     'y la de Santa Cruz parte del 46º: probable errata de la fuente. No se corrige; falta cotejar otra edición.'),
         'fuentes': ['ley-1532-1884'], 'bloqueaCorroboracion': False}],
    'ley-14408-1955': [
        {'id': 'ley14408-sancion', 'tipo': 'discrepancia_de_fechas', 'estado': 'abierta',
         'resumen': 'El texto dice «a 15 de junio de 1955»; los metadatos de la página anotan el 16. No se pudo decidir.',
         'fuentes': ['ley-14408-1955'], 'bloqueaCorroboracion': False},
        {'id': 'ley14408-promulgacion', 'tipo': 'discrepancia_de_fechas', 'estado': 'abierta',
         'resumen': 'La promulgación (28/6/1955) consta solo en fuentes de prensa que no se registraron; el Boletín Oficial figura el 30/6/1955 en los metadatos oficiales. No se leyó el decreto.',
         'fuentes': ['ley-14408-1955'], 'bloqueaCorroboracion': False}],
    'acuerdo-san-nicolas-1852': [
        {'id': 'sannicolas-articulos', 'tipo': 'variante_de_texto', 'estado': 'abierta',
         'resumen': 'Los resúmenes secundarios discrepan en la cantidad de artículos (18 o 19 más uno adicional); los artículos 11 a 17 no se leyeron.',
         'fuentes': ['acuerdo-san-nicolas-1852'], 'bloqueaCorroboracion': False}],
    'ley-28-1862': [
        {'id': 'ley28-numeracion', 'tipo': 'denominacion', 'estado': 'abierta',
         'resumen': 'La numeración de la ley a veces se cita como 5722: falta verificar que corresponde a la misma norma y contrastar con el Registro Nacional.',
         'fuentes': ['ley-28-1862'], 'bloqueaCorroboracion': False}],
}
# Erratas de 5C que modifican cada acontecimiento (códigos E-01…E-09 de research/revision-editorial/verificacion-hechos.md §5)
ERRATAS = {
    'alzamiento-diaguita-1630': ['E-05'],
    'ley-947-1878': ['E-03', 'E-04', 'E-09'],
    'ley-14037-1951': ['E-06', 'E-07'],
    'ley-23775-1990': ['E-01', 'E-02'],
    'ordenanza-intendentes-1782': ['E-08'],
}
GRAND = {'alzamiento-diaguita-1630': 'gp-2', 'ordenanza-intendentes-1782': 'gp-2', 'pacto-pilar-1820': 'gp-3', 'tratado-cuadrilatero-1822': 'gp-3',
         'ley-fundamental-1825': 'gp-3', 'acuerdo-san-nicolas-1852': 'gp-4', 'constitucion-1853': 'gp-4', 'pacto-flores-1859': 'gp-4', 'ley-28-1862': 'gp-5',
         'ley-947-1878': 'gp-5', 'ley-1532-1884': 'gp-5', 'ley-14037-1951': 'gp-6', 'ley-14408-1955': 'gp-6', 'ley-23775-1990': 'gp-7',
         'salinas-grandes-1841': 'gp-3'}
ORDER = ['alzamiento-diaguita-1630', 'ordenanza-intendentes-1782', 'pacto-pilar-1820', 'tratado-cuadrilatero-1822', 'ley-fundamental-1825', 'acuerdo-san-nicolas-1852',
         'constitucion-1853', 'pacto-flores-1859', 'ley-28-1862', 'ley-947-1878', 'ley-1532-1884', 'ley-14037-1951', 'ley-14408-1955', 'ley-23775-1990']

# ───────────────────────── Períodos ─────────────────────────
CONICET_LINK = L('conicet-deptos-censales', 'metadatos del corte censal (paquete de datos de la Fase 3B)', 'qué contiene la capa de divisiones censales', 'texto_completo', 'contexto')
GENERIC_LOC = 'citas en el texto del párrafo (Fase 4C)'
GENERIC_SUP = 'las afirmaciones del párrafo que citan esta fuente'

INDEPENDENCIA = {
    'summary': ('Después de 1810 las provincias tuvieron formas de organización diversas: pactos entre gobiernos provinciales (1820, 1822, 1825), el Acuerdo de San Nicolás (1852), '
                'la Constitución de 1853 y el Pacto de San José de Flores (1859). Son textos de gobiernos: no hablan por los pueblos indígenas, que mantenían su propia organización.'),
    'contexto': [
        ('Los textos de 1820, 1822 y 1825 muestran gobiernos provinciales que firman pactos entre sí, se reconocen «libertad, independencia, representación y derechos» '
         '(Cuadrilátero, artículo 1) y acuerdan que las provincias «se regirán interinamente por sus propias instituciones» hasta una constitución (Ley fundamental de 1825). '
         'En 1852 el Acuerdo de San Nicolás llama a un Congreso Constituyente y designa a Urquiza Director Provisorio; la Constitución de 1853 atribuye al Congreso fijar los '
         'límites del territorio y de las provincias, organizar los territorios nacionales y «conservar el trato pacífico con los indios» (expresión de época); el Pacto de San '
         'José de Flores (1859) declara la incorporación de Buenos Aires a la Confederación, y las fuentes lo fechan el 10 de noviembre y lo citan «del 11». '
         'Para Chiaramonte (1997, según una reseña), la revolución de 1810 devolvió la soberanía a las ciudades y provincias y la idea de una nación ya existente en 1810 es un '
         '«mito de los orígenes»: es una interpretación influyente, no unánime.'),
        ('Estos textos son de gobiernos y no hablan por los pueblos indígenas. El Gran Chaco, por ejemplo, mantuvo entre los siglos XVII y XIX una marcada autonomía de los '
         'pueblos que lo habitaban (Ceriani Cernadas y Lavazza, 2013, p. 145), y cualquier mapa de jurisdicciones de estos años atribuye a un Estado espacios que él no controlaba.'),
    ],
    'sources': ['pacto-pilar-1820', 'tratado-cuadrilatero-1822', 'ley-fundamental-1825', 'acuerdo-san-nicolas-1852', 'constitucion-1853', 'pacto-flores-1859', 'chiaramonte-1997'],
    'extra_links': [L('ceriani-lavazza-2013', 'p. 145 (lectura de la Fase 4C)', 'la marcada autonomía indígena del Chaco', 'parcial', 'apoyo_academico')],
    'retenido': {
        'parrafo': ('En la Pampa y el norte de la Patagonia, los pueblos indígenas formaban redes políticas propias: según De Jong y Ratto (2008), en junio de 1841 una coalición de '
                    '37 caciques encabezada por Calfucurá se asentó en Salinas Grandes y abrió relaciones con Buenos Aires; De Jong (2022) describe estos territorios como '
                    '«localizados pero no delimitados».'),
        'fuentes': [L('dejong-ratto-2008', 'apartado «Emergencia del cacicazgo de Calfucurá en Salinas Grandes» y resumen (sin paginación)', 'junio de 1841, los 37 caciques y el asentamiento', 'parcial', 'apoyo_academico'),
                    L('dejong-2022', 'resumen y frases de la página del capítulo (lectura de la Fase 4C)', 'territorios «localizados pero no delimitados»', 'resumen', 'contexto')],
        'eventoId': 'salinas-grandes-1841',
        'motivo': 'Hecho retenido como condicionado: fecha y cifra provienen de un solo grupo de investigación y de un legajo no consultado (ver excluded.review.json).',
    },
    'limits': ('No permite hablar de un Estado argentino unificado antes de 1853–1861, ni afirmar que los pactos se cumplieran (el Pacto de Flores no puso fin al conflicto: Pavón, 1861) '
               'ni que las provincias ejercieran control sobre todo su espacio. No permite reducir la historia indígena a una resistencia a la expansión estatal ni trazar territorios de pueblos o cacicazgos.'),
    'limits_links': [L('moreno-2017', 'apartado V (conclusión)', 'Pavón (1861) como desenlace posterior al Pacto de Flores', 'parcial', 'apoyo_academico')],
}

CORTE_1947 = {
    'summary': ('En 1947 los territorios nacionales seguían existiendo; Los Andes se había disuelto en 1943. La capa del censo de 1947 muestra una subdivisión más fina, incluida una zona '
                'militar en Chubut y Santa Cruz, pero no dice qué unidades eran provincias o territorios.'),
    'contexto': [
        ('El territorio de Los Andes, creado en 1900, se disolvió en 1943 (Ruffini, 2012). Hasta 1951 el régimen de territorios nacionales de la Ley 1532 seguía vigente para el '
         'Chaco y La Pampa: ese año el Congreso los declaró provincias (Ley 14.037) y, en el Chaco, las autoridades electas asumieron en 1953 (Leoni de Rosciani, 1996). '
         'Una zona militar en Chubut y Santa Cruz (Zona Militar de Comodoro Rivadavia, 1944–1955) figura en fuentes secundarias.')],
    'sources': ['ruffini-2012'],
    'extra_links': [L('leoni-1996', 'pp. 93-95', 'la declaración de provincias en 1951 y la asunción de las autoridades en 1953', 'parcial', 'apoyo_academico'),
                    L('ley-14037-1951', 'Diario de Sesiones de Diputados, pp. 1199-1201 y 1203', 'la declaración de provincias de Chaco y La Pampa en julio de 1951', 'parcial', 'texto_primario')],
}

CORTE_1960 = {
    'summary': ('Entre 1951 y 1955 se declararon provincias los territorios nacionales (Leyes 14.037 y 14.408), pero el golpe de 1955 y las convenciones de 1957 muestran que la ley y la '
                'organización efectiva son etapas distintas. La capa de 1960 no distingue provincias y territorios.'),
    'contexto': [
        ('La Ley 14.037 (sancionada el 20 de julio de 1951) declaró provincias a Chaco y La Pampa; no las organizó: encargó convenciones constituyentes y elecciones, y las primeras '
         'autoridades electas asumieron el 4 de junio de 1953 (Leoni de Rosciani, 1996; Zink, 2007). Misiones se transformó en 1953 y, por la Ley 14.408 de junio de 1955, '
         'se decidió la provincialización de Formosa, Neuquén, Río Negro, Chubut y Santa Cruz (Ruffini, 2012). El 16 de septiembre de 1955 un golpe de Estado quebró el orden '
         'constitucional; en 1956 las constituciones de Chaco, La Pampa y Misiones quedaron sin efecto y en 1957 se convocó a convenciones constituyentes. Tierra del Fuego '
         'figura como territorio hasta la Ley 23.775 de 1990; cómo y cuándo se separó entre 1955 y 1990 no se verificó.')],
    'sources': ['ley-14037-1951', 'ley-14408-1955', 'ruffini-2012'],
    'extra_links': [L('leoni-1996', 'pp. 93-95', 'transición y asunción de las autoridades del Chaco', 'parcial', 'apoyo_academico'),
                    L('zink-2007', 'p. 3 del PDF', 'asunción del primer gobernador electo de La Pampa', 'parcial', 'apoyo_academico')],
}

# ───────────────────────── Candidatos excluidos: motivos de 4C + actualización de 5C ─────────────────────────
EXCLUDED_UPDATES = {
    'Creación del Virreinato (1776)': ' 5C: Comadrán Ruiz menciona la Real Cédula del 1.º de septiembre de 1776 como la que fijó el ámbito del virreinato; con las otras fechas citadas son cuatro variantes sin resolver; la norma no se leyó.',
    'Zona Militar de Comodoro Rivadavia (1944–1955)': '',
    'Gobernación de la Patagonia (Ley 954, 1878) y Territorio del Gran Chaco (1872)': ' 5C: solo transcripciones secundarias; una remite a una «ley de 11 de octubre de 1872» en su artículo 2 (posible errata); falta el Registro Nacional.',
    'Campañas militares de 1879–1884 y su relato': ' 5C: la Ley 947 y la Ley 215 se leyeron como textos del Estado; siguen sin fuente leída sobre el desarrollo y las consecuencias para los pueblos.',
}
NEW_CANDIDATES = [
    {'title': 'Ley 215 (1867)', 'motivo': 'Candidata (5C): su texto (arts. 1 a 6, transcripción de educ.ar tomada de Guerin, 1980) es clave para entender la Ley 947, pero la fecha difiere (13 o 23 de agosto), falta la edición original y la numeración debe cotejarse.'},
    {'title': 'Masacre de Napalpí (1924) y sentencia del juicio por la verdad (2022)', 'motivo': 'Candidata (5C) sobre el Chaco como territorio nacional con voces qom y moqoit; la sentencia no se leyó.'},
    {'title': 'Caso Lhaka Honhat (Corte IDH, 2020)', 'motivo': 'Candidata (5C) para la continuidad indígena actual en Salta; la sentencia no se leyó.'},
]

# ───────────────────────── Afirmaciones descartadas por 5C (también en excluded.review.json) ─────────────────────────
DISCARDED = [
    {'id': 'E-01', 'afirmacion': 'El alcance territorial de la Ley 23.775 descrito con el párrafo del artículo 1 que fijaba límites y enumeraba islas.', 'motivo': 'Ese párrafo fue observado por el decreto 905/90 y no se promulgó; el párrafo que describe qué comprende la provincia es de 2009 (Ley 26.552).'},
    {'id': 'E-02', 'afirmacion': 'Ley 23.775 promulgada el 10 de mayo de 1990 por el decreto 905/90, sin más.', 'motivo': 'La promulgación fue parcial; publicación el 15/5/1990 (B.O. 26884).'},
    {'id': 'E-03', 'afirmacion': 'La Ley 947 condiciona el gasto a «remover» (o «haber removido») a los pueblos indígenas.', 'motivo': 'La palabra no está en el texto: la ley dice «sometimiento o desalojo»; «indios bárbaros» solo se cita como expresión de época.'},
    {'id': 'E-04', 'afirmacion': 'Ley 947 del 5 de octubre de 1878 como fecha firme de sanción.', 'motivo': 'Dos transcripciones: 4 (Registro Nacional vía educ.ar) y 5 (Wikisource); solo se muestra el mes.'},
    {'id': 'E-05', 'afirmacion': 'Iglesias y Moralejo como único respaldo del Gran Alzamiento Diaguita.', 'motivo': 'Solo se había leído el resumen y su licencia es CC BY-NC-ND (año 2022); el hecho se apoya en Ferrari Bisceglia y Boixadós, Giudicelli y Montes.'},
    {'id': 'E-06', 'afirmacion': 'Los nombres «Presidente Perón» y «Eva Perón» atribuidos a la Ley 14.037 o a las primeras constituciones sin verificar.', 'motivo': 'El artículo que proponía los nombres se retiró en Diputados; el Chaco lo adoptó en su constitución (Leoni de Rosciani); lo de La Pampa no está leído.'},
    {'id': 'E-07', 'afirmacion': 'Sanción de la Ley 14.037 el 19–20 de julio, o el 21 de julio.', 'motivo': 'El Diario de Sesiones cierra la sesión a las 4:15 del 20 de julio; el 21 no tiene respaldo.'},
    {'id': 'E-08', 'afirmacion': '«Real Cédula del 5 de agosto de 1783» sin aclarar.', 'motivo': 'Comadrán Ruiz la llama Real Orden (San Ildefonso, 17 declaraciones); otras fuentes, Real Cédula.'},
    {'id': 'E-09', 'afirmacion': 'La ley de 1867 de la Ley 947 como «del 23 de agosto».', 'motivo': 'La otra transcripción dice 13 de agosto; ambas fechas quedan registradas.'},
]

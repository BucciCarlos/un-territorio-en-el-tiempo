"""Cuatro períodos de ejemplo (Fase 5C) con la narrativa en tres secciones del contrato propuesto.

Parten de los períodos de la Fase 4C (que a su vez parten de los de 3A) y reescriben solo lo que la verificación de
5C corrigió o precisó. Las secciones «qué muestra la fuente» se conservan de 4C."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
P4C = {p['id']: p for p in json.loads((ROOT / 'research/contenido-editorial/periods.review.json').read_text(encoding='utf-8'))}


def link(sid, locator, supports, depth, role):
    return {'sourceId': sid, 'locator': locator, 'supports': supports, 'readingDepth': depth, 'role': role}


def sec(paragraphs, links, status='drafted'):
    return {'paragraphs': paragraphs, 'sourceLinks': links, 'status': status}


PERIODS = {
    'colonizacion-temprana': {
        'summary': ('Desde el siglo XVI el espacio quedó incluido en jurisdicciones coloniales de la monarquía hispánica, pero en amplias zonas esa inclusión fue '
                    'nominal: el Chaco fue un territorio de frontera con marcada autonomía indígena y desde 1630 un alzamiento diaguito-calchaquí enfrentó el '
                    'dominio colonial en el Noroeste.'),
        'eventIds': ['alzamiento-diaguita-1630'],
        'context': sec([
            ('Entre los siglos XVII y XIX el Gran Chaco fue un complejo territorio fronterizo, con marcada autonomía de grupos de la familia guaycurú (abipones, '
             'tobas, pilagás, mbayás y payaguás) y de la familia mataguaya (wichí, nivaclé, chorote), y también un espacio de intercambio, conflicto y '
             'desplazamientos (Ceriani Cernadas y Lavazza, 2013, p. 145, que sintetizan a Lucaioli, 2010). Los nombres son los de la bibliografía, no '
             'necesariamente autodenominaciones.'),
            ('Misiones franciscanas y jesuitas estuvieron presentes en el Chaco hasta la expulsión de los jesuitas en 1767 (Ceriani Cernadas y Lavazza, 2013, p. 146).'),
            ('En el Noroeste, desde 1630 grupos diaguito-calchaquíes y comunidades encomendadas de La Rioja y San Juan Bautista de la Rivera se alzaron contra el '
             'dominio colonial en el llamado Gran Alzamiento Diaguita; los autores cierran la guerra en 1637, 1640 o 1643 (Ferrari Bisceglia y Boixadós, 2022; '
             'Giudicelli, 2018; Montes, 1998). La documentación disponible es sobre todo colonial.'),
        ], [
            link('ceriani-lavazza-2013', 'pp. 145-146 (lectura de la Fase 4C)', 'la autonomía indígena del Chaco y las misiones hasta 1767', 'partial_text', 'academic_support'),
            link('ferrari-boixados-2022', 'pp. 273-275, 277, 292', 'la composición del alzamiento y su cronología', 'partial_text', 'academic_support'),
            link('giudicelli-2018', 'pp. 133 y 135-136', 'el detonante de 1630, la extensión regional y el cierre en 1640', 'partial_text', 'academic_support'),
            link('montes-1998', 'p. 58', 'el intervalo 1630-1643 en tres períodos', 'partial_text', 'academic_support'),
        ]),
        'map': None,   # se conserva el texto de 4C
        'limits': [
            ('No permite delimitar jurisdicciones coloniales ni fronteras, ni decir que un espacio «era colonial» por estar dentro de una gobernación: la '
             'jurisdicción nominal no es control. No permite dibujar territorios indígenas: Giudicelli (2018, p. 135) advierte que la delimitación del «valle de '
             'Calchaquí» responde a una lógica colonial y que sería imprudente fijar fronteras étnicas. No resume la historia colonial.'),
        ],
        'limits_links': [link('giudicelli-2018', 'p. 135', 'la delimitación colonial del valle y la imprudencia de fijar fronteras étnicas', 'partial_text', 'academic_support')],
    },
    'virreinato': {
        'summary': ('La Real Ordenanza de Intendentes (28 de enero de 1782) dividió el virreinato en ocho intendencias; la Real Orden del 5 de agosto de 1783 cambió esa lista '
                    'antes de aplicarla (vigente desde el 25 de noviembre de 1783). Fue una división administrativa de la Corona: no mide el control real.'),
        'eventIds': ['ordenanza-intendentes-1782'],
        'context': sec([
            ('La Real Ordenanza de Intendentes, dada en El Pardo el 28 de enero de 1782, manda dividir «por ahora» el distrito del virreinato en ocho intendencias '
             '(artículo I): además de Buenos Aires, Asunción, San Miguel de Tucumán, Santa Cruz de la Sierra, La Paz, Mendoza, La Plata y Potosí; las antiguas '
             'provincias pasan a llamarse «partidos» (Comadrán Ruiz, apartado IV).'),
            ('Antes de aplicarse, la Real Orden del 5 de agosto de 1783 (17 declaraciones; algunas fuentes la llaman Real Cédula) cambió la lista: Cochabamba pasó a ser '
             'capital de su intendencia en lugar de Santa Cruz de la Sierra, Mendoza dejó de serlo y Cuyo se integró a Córdoba del Tucumán, mientras el resto del '
             'Tucumán formó la de Salta del Tucumán. El régimen entró en vigencia el 25 de noviembre de 1783 por un bando del virrey Vértiz (Comadrán Ruiz, '
             'apartados IV y V) y el intendente de Córdoba, Sobremonte, tomó posesión de su provincia el 10 de octubre de 1784 (Salinas de Vico, 2006, p. 428).'),
            ('La creación del virreinato se atribuye a 1776, pero este atlas no la trata como acontecimiento: las fuentes secundarias discrepan en el día y Comadrán '
             'Ruiz menciona una Real Cédula del 1.º de septiembre de 1776 como la que fijó su ámbito; falta leer la norma.'),
        ], [
            link('comadran-ruiz', 'apartados IV y V', 'la lista del artículo I, la reforma de 1783, la entrada en vigencia y la Real Cédula de 1776', 'partial_text', 'academic_support'),
            link('salinas-de-vico-2006', 'p. 428', 'la toma de posesión de Sobremonte y la Real Cédula/Orden de 1783', 'partial_text', 'academic_support'),
            link('ordenanza-intendentes-1782', 'artículo I (lectura de la Fase 4C)', 'el «por ahora» y la lista de ocho intendencias', 'partial_text', 'primary_text'),
        ]),
        'map': None,
        'limits': None,
        'limits_links': [link('ceriani-lavazza-2013', 'pp. 145-146 (lectura de la Fase 4C)', 'la marcada autonomía indígena del Chaco', 'partial_text', 'academic_support')],
    },
    'corte-1895': {
        'summary': ('Entre 1878 y 1884 el Estado fijó por ley una línea de fronteras que se financiaba con tierras aún no ocupadas, vinculada al sometimiento o desalojo de los pueblos '
                    'indígenas de la Pampa, y organizó nueve gobernaciones. La capa de 1895 muestra un territorio más subdividido en el censo; no mide cuánto controlaba el Estado.'),
        'eventIds': ['ley-947-1878'],
        'context': sec([
            ('La Ley 947 (octubre de 1878; el día, 4 o 5, difiere según la transcripción) autorizó gastar hasta 1.600.000 pesos fuertes para ejecutar la ley de 1867 sobre '
             'la línea de fronteras en los ríos Negro y Neuquén, vinculándola al sometimiento o desalojo de los «indios bárbaros de la Pampa» (expresión de época), y '
             'declaró los límites de las tierras nacionales fuera de las provincias. Se financiaba con el producido de tierras públicas que se conquistaran y con títulos '
             'amortizables con lotes de tierra (arts. 2 y 5 a 10). La ley de 1867 preveía acuerdos con las «tribus» que se sometieran y una «expedición general hasta '
             'someterlas y arrojarlas al Sud de los Ríos Negro y Neuquén» contra quienes se resistieran (arts. 2 a 4).'),
            ('La Ley 1532 (16 de octubre de 1884) dividió los territorios nacionales, «para los efectos de la administración», en nueve gobernaciones con gobernadores '
             'designados por el Poder Ejecutivo, y fijó los 60.000 habitantes para pedir ser provincia (lectura de la Fase 4C, arts. 1 a 7). Navarro Floria (2002) sostiene '
             'que la conquista del sur no fue el resultado necesario de la formación del Estado y que la opción militar se impuso tarde. Según Ceriani Cernadas y Lavazza '
             '(2013, p. 146), la ocupación efectiva del Chaco se produjo con campañas militares entre 1884 y 1911.'),
            ('Antes de 1878 los pueblos de la Pampa y la Patagonia tuvieron política propia, con redes, tratados y alianzas con el Estado y entre sí (De Jong y Ratto, 2008). '
             'Los documentos de estas décadas son sobre todo estatales; la voz de los cacicazgos llega en parte por cartas escritas con secretarios indígenas, que esta '
             'fase no consultó (Vezub y de Jong, 2019, p. 8). Las campañas de 1879-1884 no se narran porque no hay fuente leída sobre su desarrollo ni sus consecuencias.'),
        ], [
            link('ley-947-1878-rn', 'arts. 1 a 3 y 19; cláusula de sanción', 'el crédito, el vínculo con el sometimiento o desalojo y los límites', 'full_text', 'primary_text'),
            link('ley-947-1878', 'arts. 2 y 5 a 10', 'el esquema de financiación con tierras', 'full_text', 'primary_text'),
            link('ley-215-1867-educar', 'arts. 2 a 4', 'el plan de 1867', 'partial_text', 'primary_text'),
            link('ley-1532-1884', 'arts. 1 a 7 (lectura de la Fase 4C)', 'las nueve gobernaciones y los 60.000 habitantes', 'partial_text', 'primary_text'),
            link('navarro-floria-2002', 'resumen (lectura de la Fase 4C)', 'la lectura crítica de la conquista del sur', 'abstract_only', 'context'),
            link('ceriani-lavazza-2013', 'p. 146 (lectura de la Fase 4C)', 'la ocupación efectiva del Chaco entre 1884 y 1911', 'partial_text', 'academic_support'),
            link('dejong-ratto-2008', 'resumen', 'la política indígena anterior a 1878', 'partial_text', 'academic_support'),
            link('vezub-dejong-2019', 'p. 8', 'las cartas de caciques escritas por secretarías', 'partial_text', 'context'),
        ]),
        'map': None,
        'limits': None,
        'limits_links': [link('ceriani-lavazza-2013', 'p. 146 (lectura de la Fase 4C)', 'la ocupación efectiva del Chaco entre 1884 y 1911', 'partial_text', 'academic_support')],
    },
    'actualidad': {
        'summary': ('En 1990 la Ley 23.775 declaró provincia al último territorio nacional, aunque el Poder Ejecutivo observó (vetó) el párrafo que fijaba sus límites. '
                    'El contorno actual del país es una referencia contemporánea, no una frontera histórica.'),
        'eventIds': ['ley-23775-1990'],
        'context': sec([
            ('La Ley 23.775 (sancionada el 26 de abril de 1990) declaró provincia al Territorio Nacional de la Tierra del Fuego, Antártida e Islas del Atlántico Sur. '
             'El Poder Ejecutivo la promulgó parcialmente el 10 de mayo de 1990 con el decreto 905/90, que observó el párrafo del artículo 1 que fijaba los límites de la '
             'provincia y enumeraba islas y sectores antárticos, y anunció un texto sustitutivo; el párrafo que describe qué comprende la provincia se incorporó recién con la '
             'Ley 26.552 (B.O. 11/12/2009), según el texto actualizado.'),
            ('La ley previó una convención constituyente en Ushuaia, una constitución provincial y elecciones posteriores. La convocatoria a la convención es del 3 de agosto '
             'de 1990, la constitución se sancionó el 17 de mayo de 1991 y la primera Legislatura se constituyó el 17 de diciembre de 1991 (Legislatura de Tierra del Fuego).'),
            ('La continuidad de los pueblos y comunidades indígenas hasta hoy es parte de esta historia; este paquete no incluye datos sobre ella (el Censo 2022 del INDEC y '
             'los registros del INAI están pendientes de verificación e incorporación).'),
        ], [
            link('ley-23775-1990-actualizada', 'arts. 1, 4, 10 y 11 y marcas de observación e incorporación', 'el contenido de la ley, la promulgación parcial y el párrafo de 2009', 'full_text', 'primary_text'),
            link('decreto-905-1990', 'considerandos y arts. 1 a 3', 'la observación del párrafo de límites', 'full_text', 'primary_text'),
            link('legislatura-tdf-2021', 'apartado sobre decretos y constitución', 'las fechas de convocatoria, constitución y primera Legislatura', 'partial_text', 'institutional_metadata'),
            link('constitucion-tdf-1991', 'carátula', 'la sanción de la constitución el 17 de mayo de 1991', 'partial_text', 'primary_text'),
        ]),
        'map': None,
        'limits': [
            ('El contorno actual no es una frontera histórica y no debe usarse para decir que el Estado actual existía antes de su formación. No permite concluir cuándo '
             'asumió el primer gobierno de la provincia de Tierra del Fuego (no se verificó) ni el criterio sobre Malvinas, islas del Atlántico Sur y Antártida: el '
             'párrafo de 1990 que las delimitaba fue observado y el criterio requiere decisión jurídica y editorial.'),
        ],
        'limits_links': [link('decreto-905-1990', 'art. 1', 'la observación del párrafo de límites', 'full_text', 'primary_text')],
    },
}


def build_period(pid):
    """Devuelve el período en el formato propuesto (HistoricalPeriod + `editorial`)."""
    base = json.loads(json.dumps(P4C[pid]))
    n4c = base.pop('narrative')
    base.pop('eventIds', None)
    spec = PERIODS[pid]
    map_text = n4c['queMuestraLaFuente']
    limits_text = spec['limits'] or [n4c['queNoPermiteConcluir']]
    map_links = [{'sourceId': 'conicet-deptos-censales', 'locator': 'metadatos del corte censal (paquete de datos de la Fase 3B)',
                  'supports': 'qué contiene la capa de divisiones censales', 'readingDepth': 'full_text', 'role': 'context'}] if pid == 'corte-1895' else []
    narrative = {
        'context': spec['context'],
        'whatMapShows': sec([map_text], map_links),
        'whatItDoesNotAllow': sec(limits_text, spec['limits_links'] or []),
    }
    ids = []
    for s in (narrative['context'], narrative['whatMapShows'], narrative['whatItDoesNotAllow']):
        for l in s['sourceLinks']:
            if l['sourceId'] not in ids:
                ids.append(l['sourceId'])
    base['summary'] = spec['summary']
    base['summaryStatus'] = 'drafted'
    base['sourceIds'] = ids
    base['editorial'] = {'schemaVersion': 1, 'narrative': narrative, 'eventIds': spec['eventIds']}
    return base

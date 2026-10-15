#!/usr/bin/env python3
"""Genera ejemplos/*.json (contrato v2 en el idioma y la forma del paquete 4C/5D) y fuentes-complementarias.json.

La autoría del contenido está en ej_sources.py / ej_events.py / ej_periods.py (estructura de trabajo); este script la
convierte al contrato propuesto (contrato/editorial.v2.types.ts): campos en español, `editorial` del evento con las
extensiones C-01…C-10, `narrativa` estructurada en los períodos y `editorial` v2 en las fuentes.
Uso (desde la raíz del proyecto): python3 research/revision-editorial/scripts/build_ejemplos.py"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ej_events  # noqa: E402
import ej_periods  # noqa: E402
import ej_sources  # noqa: E402

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / 'ejemplos'
OUT.mkdir(exist_ok=True)

LECTURA = {'full_text': 'texto_completo', 'partial_text': 'parcial', 'abstract_only': 'resumen', 'tool_summary': 'resumen_herramienta', 'citation_only': 'solo_cita'}
ROL = {'primary_text': 'texto_primario', 'academic_support': 'apoyo_academico', 'institutional_metadata': 'metadato_institucional', 'context': 'contexto',
       'contrast': 'contraste', 'indigenous_authored': 'autoria_indigena', 'indigenous_mediated': 'autoria_indigena_mediada'}
ESTADO_FECHA = {'verified_primary': 'verificada_primaria', 'verified_transcription': 'verificada_transcripcion', 'verified_academic': 'verificada_academica',
                'verified_institutional': 'verificada_institucional', 'secondary_only': 'solo_secundaria', 'source_discrepancy': 'discrepancia_entre_fuentes',
                'not_found': 'no_encontrada', 'not_applicable': 'no_aplica'}
FACETA = {'act': 'acto', 'promulgation': 'promulgacion', 'publication': 'publicacion', 'validity': 'vigencia', 'implementation': 'implementacion'}
INC_TIPO = {'date_discrepancy': 'discrepancia_de_fechas', 'text_variant': 'variante_de_texto', 'denomination': 'denominacion', 'scope': 'alcance',
            'source_gap': 'falta_de_fuente', 'licence': 'licencia', 'sensitivity': 'sensibilidad'}
INC_ESTADO = {'apparent_resolved': 'aparente_resuelta', 'real': 'real', 'open': 'abierta'}
LUGAR = {'signing': 'firma', 'session': 'sesion', 'event_site': 'sitio_del_hecho', 'region': 'region', 'case_study': 'caso_de_estudio'}
AUTORIA = {'state': 'estado', 'academic': 'academica', 'institutional': 'institucional', 'indigenous_authored': 'autoria_indigena',
           'indigenous_mediated': 'autoria_indigena_mediada', 'mixed': 'mixta'}
USO = {'cited_only': 'solo_cita', 'text_reproduced': 'texto_reproducido', 'data_reused': 'datos_reutilizados'}
CANAL = {'local_text': 'texto_local', 'local_html': 'html_local', 'tool_summary': 'resumen_herramienta', 'record_only': 'solo_registro'}
INCERT = {'limited_source_reading': 'lectura_limitada', 'date_discrepancy': 'discrepancia_de_fechas', 'indirect_source': 'fuente_indirecta'}
CONSULTA = {'not_started': 'no_iniciada', 'planned': 'planificada', 'in_progress': 'en_curso', 'completed': 'realizada'}
GRAND = {'alzamiento-diaguita-1630': 'gp-2', 'ordenanza-intendentes-1782': 'gp-2', 'salinas-grandes-1841': 'gp-3', 'pacto-flores-1859': 'gp-4',
         'ley-947-1878': 'gp-5', 'ley-14037-1951': 'gp-6', 'ley-23775-1990': 'gp-7'}


def iso(d):
    s = f"{d['year']:04d}"
    if d.get('month'):
        s += f"-{d['month']:02d}"
    if d.get('day'):
        s += f"-{d['day']:02d}"
    return s


def link_es(l):
    return {'sourceId': l['sourceId'], 'locator': l['locator'], 'soporta': l['supports'], 'lectura': LECTURA[l['readingDepth']], 'rol': ROL[l['role']]}


def facet_es(f):
    out = {'fecha': iso(f['date']) if f['date'] else None, 'tipo': FACETA[f['kind']], 'estado': ESTADO_FECHA[f['status']]}
    if f.get('sourceId'):
        out['fuente'] = f['sourceId']
    if f.get('milestone'):
        out['hito'] = f['milestone']
    if f.get('alternatives'):
        out['alternativas'] = [{'fecha': iso(a['date']), 'fuente': a['sourceId'], 'base': a['basis']} for a in f['alternatives']]
    if f.get('note'):
        out['nota'] = f['note']
    return out


def event_v2(ev):
    ed = ev['editorial']
    sources = {s['id']: s for s in ej_sources.SOURCES}
    links = [link_es(l) for l in ed['sourceLinks']]
    main = next((l for l in ed['sourceLinks'] if l['role'] == 'primary_text'), ed['sourceLinks'][0])
    # fechas: la primera faceta de cada clase va a `fechas`; las siguientes, a `hitos`.
    fechas, hitos = {}, []
    for f in ed['dates']['facets']:
        key = FACETA[f['kind']]
        if key not in fechas:
            fechas[key] = facet_es(f)
        else:
            h = facet_es(f)
            h['faceta'] = key
            hitos.append(h)
    iv = ed['dates'].get('interval')
    if iv:
        alts = [{'fecha': a['label'].replace('–', '/'), 'fuente': a['sourceId'], 'base': a['basis']} for a in iv['alternatives']]
        fechas['intervalo'] = {'fecha': f"{iv['start']['year']}/{iv['end']['year']}", 'tipo': 'intervalo', 'estado': 'discrepancia_entre_fuentes',
                               'fuente': alts[0]['fuente'], 'extremos': {'divergent': 'divergentes', 'documented': 'documentados', 'bibliographic_convention': 'convencion_bibliografica'}[iv['endpoints']],
                               'alternativas': alts, 'nota': 'Los autores leídos no coinciden en el cierre; ver incidencia diaguita-cierre.'}
    places = ev['location'].get('namedPlaces', [])
    ubic = {'estado': 'lugar_nombrado_sin_coordenadas' if places else 'no_ubicable_en_punto', 'coordenadas': None,
            'requisitoParaUbicar': places[0]['requirementToLocate'] if places else 'Una fuente que localice un punto concreto; la norma o el proceso no lo son.'}
    if places:
        ubic['lugarDocumentado'] = places[0]['name']
        ubic['lugares'] = [{'nombre': p['name'], 'funcion': LUGAR[p['role']], 'coordenadasPendientes': True, 'requisitoParaUbicar': p['requirementToLocate']} for p in places]
    estado = 'solida' if ed['corroboration']['grade'] == 'corroborated' else 'condicionada'
    editorial = {
        'estado': estado,
        'motivoEstado': ed['corroboration']['basis'],
        'categoriaHecho': ed['tags'],
        'explicacionAmpliada': '\n\n'.join(ed['details']),
        'actores': ed['actors'],
        'fechas': fechas,
        **({'hitos': hitos} if hitos else {}),
        'fuentePrincipal': {'sourceId': main['sourceId'], 'locator': main['locator']},
        'fuentes': links,
        'tipoEvidencia': {'nivel': sources[main['sourceId']]['evidence'], 'lectura': LECTURA[main['readingDepth']]},
        'ubicacion': ubic,
        'asociacionConCapas': ed['mapRelation'],
        'queNoPermiteConcluir': ed['doesNotAllow'],
        'revisionHumana': ed['humanReview'],
        'corroboracion': {'grado': 'corroborado' if estado == 'solida' else 'condicionado', 'base': ed['corroboration']['basis'], 'reservas': ed['corroboration']['reservations']},
        'incidencias': [{'id': i['id'], 'tipo': INC_TIPO[i['kind']], 'estado': INC_ESTADO[i['status']], 'resumen': i['summary'], 'fuentes': i['sourceIds'],
                         'bloqueaCorroboracion': i['blocksCorroboration'], **({'decision': i['decisionRef']} if i.get('decisionRef') else {})} for i in ed['issues']],
        'sensibilidad': {'contenidoIndigena': ed['sensitivity']['indigenousContent'],
                         'consulta': {'estado': CONSULTA[ed['sensitivity']['consultation']['status']]},
                         'notasTerminologia': ed['sensitivity']['terminologyNotes']},
        'detalleIncertidumbre': [{'tipo': INCERT[u['kind']], 'nota': u['note']} for u in ed['uncertaintyDetail']],
    }
    out = {k: v for k, v in ev.items() if k not in ('editorial',)}
    out['location'] = {'status': 'unlocated', 'reason': ev['location']['reason']}
    out.update({'grandPeriodId': GRAND[ev['id']], 'provisional': True, 'reviewStatus': 'en_revision',
                'cartographicRelation': {'status': 'none', 'reason': ed['mapRelation']}, 'editorial': editorial})
    return out


def source_v2(s):
    s = {k: v for k, v in s.items() if v is not None}
    e = s['editorial']
    s['editorial'] = {'cita': e['citation'], 'lectura': LECTURA[e['readingDepth']], 'lecturaDetalle': e['readingDetail'], 'autoria': AUTORIA[e['authorship']],
                      'grupoIndependencia': e['independenceGroup'], 'licenciaObra': e['workLicense'], 'usoEnAtlas': USO[e['useBasis']], 'canalDeAcceso': CANAL[e['accessChannel']]}
    return s


def period_v2(pid):
    p = ej_periods.build_period(pid)
    ed = p.pop('editorial')
    n = ed['narrative']

    def sec(s):
        return None if s is None else {'parrafos': s['paragraphs'], 'fuentes': [link_es(l) for l in s['sourceLinks']], 'estado': s['status']}
    narrativa = {'contexto': sec(n['context']), 'queMuestraLaFuente': sec(n['whatMapShows']), 'queNoPermiteConcluir': sec(n['whatItDoesNotAllow'])}
    p['narrative'] = {'contexto': '\n\n'.join(n['context']['paragraphs']) if n['context'] else None,
                      'queMuestraLaFuente': '\n\n'.join(n['whatMapShows']['paragraphs']), 'queNoPermiteConcluir': '\n\n'.join(n['whatItDoesNotAllow']['paragraphs'])}
    p['narrativa'] = narrativa
    p['eventIds'] = ed['eventIds']
    return p


def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


sources = [source_v2(s) for s in ej_sources.SOURCES]
extra = [source_v2(s) for s in ej_sources.EXTRA_SOURCES]
events = [event_v2(e) for e in ej_events.EVENTS]
periods = [period_v2(pid) for pid in ('colonizacion-temprana', 'virreinato', 'corte-1895', 'actualidad')]

# Propuesta para `excluded.json` (5D) si la revisión humana aprueba promover los cuatro corroborados.
excluded = {
    'note': ('Propuesta 5C. Condicionados: el hecho central todavía no tiene respaldo suficiente. Excluidos: candidatos no incluidos como acontecimiento. '
             'Los cuatro acontecimientos que 5C propone promover figuran en `events.example.json` y NO se promueven sin aprobación humana.'),
    'conditioned': [{
        'id': 'salinas-grandes-1841', 'title': 'Calfucurá y una coalición de 37 caciques se asientan en Salinas Grandes (junio de 1841)', 'date': 'junio de 1841',
        'motivo': ('La fecha y la cifra provienen de un único grupo de investigación y de un legajo de archivo (AGN, Sala X, 26.1.2) que no se consultó; '
                   'falta una segunda línea de investigación independiente y consultar a organizaciones indígenas.'),
        'faltante': ['Cotejar con el legajo AGN, Sala X, 26.1.2 o con otra línea de investigación', 'Leer la correspondencia de Calfucurá (Lobos, 2015)', 'Consulta a organizaciones mapuche, ranquel y tehuelche'],
    }],
    'excludedCandidates': [
        {'title': 'Creación del Virreinato (1776)', 'motivo': 'Las fuentes dan fechas distintas (1, 6 u 8 de agosto; Comadrán Ruiz menciona la Real Cédula del 1.º de septiembre de 1776); no se leyó la norma. Ver research/revision-editorial/verificacion-hechos.md.'},
        {'title': 'Gobernación de la Patagonia (Ley 954, 1878)', 'motivo': 'Solo transcripciones secundarias (una remite a la ley de 1872 en su artículo 2, posible errata); falta el Registro Nacional.'},
        {'title': 'Ley 215 (1867)', 'motivo': 'Candidata: su texto (arts. 1 a 6, transcripción de educ.ar) es clave para entender la Ley 947, pero la fecha difiere (13 o 23 de agosto) y falta la edición original.'},
        {'title': 'Masacre de Napalpí (1924) y sentencia del juicio por la verdad (2022)', 'motivo': 'Candidata sobre el Chaco como territorio nacional con voces qom y moqoit; no se leyó la sentencia.'},
        {'title': 'Los Andes (1900–1943)', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Zona Militar de Comodoro Rivadavia', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Ley 14.294', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Caseros, Cepeda y Pavón', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Congreso de Tucumán', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Relato de las campañas de 1879–1884', 'motivo': 'Sin fuente leída sobre su desarrollo ni sus consecuencias; ver revision-indigena.md.'},
        {'title': 'Guerras Calchaquíes', 'motivo': 'Solo se trata el Gran Alzamiento Diaguita; ver verificacion-hechos.md.'},
        {'title': 'Incorporación inca del Noroeste', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
        {'title': 'Fundaciones de ciudades', 'motivo': 'Ver research/contenido-editorial/pendientes-historiograficos.md §3'},
    ],
}

dump(OUT / 'sources.example.json', sources)
dump(OUT / 'events.example.json', events)
dump(OUT / 'periods.example.json', periods)
dump(OUT / 'excluded.example.json', excluded)
dump(OUT / 'sources.restricted-demo.json', [extra[0]])
used = {sid for e in events for sid in e['sourceIds']} | {sid for p in periods for sid in p['sourceIds']}
inventory = []
for s in sources + extra:
    s = json.loads(json.dumps(s))
    s['editorial']['usadaEnEjemplos'] = s['id'] in used
    inventory.append(s)
dump(BASE / 'fuentes-complementarias.json', inventory)
print(f'{len(sources)} fuentes de ejemplo, {len(extra)} adicionales, {len(events)} acontecimientos, {len(periods)} períodos, '
      f'{sum(1 for e in events if e["editorial"]["estado"] == "solida")} sólidos y {sum(1 for e in events if e["editorial"]["estado"] != "solida")} condicionados')

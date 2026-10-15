#!/usr/bin/env python3
"""Validaciones reproducibles de estructura y gates de Fase 6G; no valida verdad histórica."""
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
MASTER = json.loads((OUT / 'cronologia-maestra.json').read_text(encoding='utf-8'))
PACKAGES = {
    '6C': ('research/ampliacion-concurso/6C-origenes-colonias/eventos.candidatos.json', 'research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv', 'events'),
    '6D': ('research/ampliacion-concurso/6D-conflictos-territorio/eventos.candidatos.json', 'research/ampliacion-concurso/6D-conflictos-territorio/fuentes.csv', 'events'),
    '6E': ('research/ampliacion-concurso/6E-malvinas/cronologia.candidata.json', 'research/ampliacion-concurso/6E-malvinas/fuentes.csv', 'eventos'),
    '6F': ('research/ampliacion-concurso/6F-simbolos-cultura/eventos.candidatos.json', 'research/ampliacion-concurso/6F-simbolos-cultura/fuentes.csv', 'eventos'),
    '5H': ('research/contenido-editorial-v2/events.review.json', 'research/contenido-editorial-v2/sources.review.json', None),
}

def read_json(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))

def rows_for(pkg, key):
    data = read_json(PACKAGES[pkg][0])
    return data.get(key, []) if key else data

def source_ids(pkg):
    source_path = ROOT / PACKAGES[pkg][1]
    if source_path.suffix == '.csv':
        with source_path.open(encoding='utf-8-sig', newline='') as handle:
            rows = list(csv.DictReader(handle))
    else:
        data = json.loads(source_path.read_text(encoding='utf-8'))
        if isinstance(data, list): rows = data
        elif isinstance(data, dict): rows = data.get('sources', data.get('fuentes', []))
        else: rows = []
    ids = {str(r.get('id')) for r in rows if isinstance(r, dict) and r.get('id') is not None}
    # 6D nested source IDs are also authoritative citations in its event records.
    event_data = read_json(PACKAGES[pkg][0])
    event_collections = [event_data] if isinstance(event_data, list) else [event_data.get(key, []) for key in ('events', 'eventos')]
    for collection in event_collections:
        for event in collection:
            for src in event.get('sources', event.get('fuentes', [])):
                if isinstance(src, dict) and src.get('id'): ids.add(src['id'])
    return ids

errors = []
scenes = MASTER['scenes']
ids = [x['id'] for x in scenes]
if len(ids) != len(set(ids)): errors.append('IDs duplicados en escenas principales')
if len(scenes) != MASTER['design']['masterSceneCount']: errors.append('Cantidad de escenas no coincide con masterSceneCount')
if len(scenes) < 12 or len(scenes) > 20: errors.append('Cantidad principal fuera del rango orientativo 12–20')
if len(MASTER['malvinasNestedScenes']) != 10: errors.append('El storyboard debe conservar las diez escenas de 6E')
if MASTER.get('publicationEligible') is not False or MASTER.get('publicationApproved') is not False: errors.append('El paquete 6G debe seguir no publicable')
if MASTER['design']['culturalLayer']['defaultEnabled'] is not False: errors.append('Hitos culturales debe estar desactivada por defecto')
for scene in scenes:
    if scene.get('review', {}).get('publication') != 'not_approved': errors.append(f"Escena {scene['id']} perdió gate no aprobado")
    if 'coordinates' in scene.get('map', {}) or 'geometry' in scene.get('map', {}): errors.append(f"Escena {scene['id']} incluye coordenadas/geometría no autorizadas")
    for ref in scene.get('eventRefs', []):
        pkg, eid = ref['package'], ref['id']
        if pkg not in PACKAGES: errors.append(f"Paquete desconocido: {pkg} ({eid})"); continue
        event_rows = rows_for(pkg, PACKAGES[pkg][2])
        if pkg == '5H': event_rows = rows_for(pkg, None)
        if not any(event.get('id') == eid for event in event_rows): errors.append(f"Evento no encontrado: {pkg}:{eid}")
        elif pkg != '5H':
            original = next(event for event in event_rows if event.get('id') == eid)
            if original.get('publicable') is not False: errors.append(f"El evento origen no conserva publicable=false: {pkg}:{eid}")
        else:
            original = next(event for event in event_rows if event.get('id') == eid)
            if not (original.get('provisional') is True and original.get('reviewStatus') == 'en_revision' and original.get('validation', {}).get('status') == 'pending'):
                errors.append(f"El candidato 5H perdió sus gates de revisión: {pkg}:{eid}")
        known_sources = source_ids(pkg)
        for sid in ref.get('sourceIds', []):
            if sid not in known_sources: errors.append(f"Fuente no encontrada: {pkg}:{eid}:{sid}")
    for ref in scene.get('documentRefs', []):
        if ref['package'] != '6F': errors.append(f"Paquete documental desconocido en {scene['id']}: {ref['package']}")
        for sid in ref.get('sourceIds', []):
            if sid not in source_ids('6F'): errors.append(f"Fuente documental no encontrada: {scene['id']}:{sid}")
# The nested Malvinas sequence must map to the ten source scenes without becoming extra top-level events.
if [x['sourceScene'] for x in MASTER['malvinasNestedScenes']] != [f'6E#{i}' for i in range(1, 11)]: errors.append('Secuencia de escenas anidadas 6E incompleta o fuera de orden')
malvinas_ids = {e.get('id') for e in read_json(PACKAGES['6E'][0]).get('eventos', [])}
for scene in MASTER['malvinasNestedScenes']:
    for eid in scene['eventIds']:
        if eid not in malvinas_ids: errors.append(f"Evento anidado 6E no encontrado: {scene['id']}:{eid}")
    for ref in scene.get('eventRefs', []):
        if ref['id'] not in malvinas_ids: errors.append(f"Referencia de subescena 6E no encontrada: {scene['id']}:{ref['id']}")
        for sid in ref.get('sourceIds', []):
            if sid not in source_ids('6E'): errors.append(f"Fuente de subescena no encontrada: {scene['id']}:{sid}")
    if scene.get('review', {}).get('publication') != 'not_approved': errors.append(f"Subescena {scene['id']} perdió gate no aprobado")
with (OUT / 'matriz-consolidacion.csv').open(encoding='utf-8', newline='') as handle:
    matrix = list(csv.DictReader(handle))
if len(matrix) != 131: errors.append(f"La matriz debe conservar 131 filas candidatas; contiene {len(matrix)}")
for row in matrix:
    if row.get('publicable_origen') != 'false': errors.append(f"La matriz alteró el gate de origen: {row.get('paquete')}:{row.get('id_origen')}")
    if row['paquete'] in PACKAGES:
        original_rows = rows_for(row['paquete'], PACKAGES[row['paquete']][2])
        if not any(x.get('id') == row['id_origen'] and x.get('publicable') is False for x in original_rows):
            errors.append(f"La matriz no refleja el gate original: {row['paquete']}:{row['id_origen']}")
counts = {pkg: sum(row['paquete'] == pkg for row in matrix) for pkg in ('6C', '6D', '6E', '6F')}
if counts != {'6C': 23, '6D': 48, '6E': 51, '6F': 9}: errors.append(f'Conteos brutos inesperados: {counts}')

print('Validación estructural 6G (no sustituye revisión histórica, jurídica ni de derechos)')
print(f"Escenas principales: {len(scenes)}; escenas anidadas Malvinas: {len(MASTER['malvinasNestedScenes'])}")
print(f"Aprobación de publicación del paquete: {MASTER['publicationApproved']}; elegibilidad: {MASTER['publicationEligible']}")
print(f"Capa cultural por defecto: {MASTER['design']['culturalLayer']['defaultEnabled']}")
print(f"Matriz bruta: {len(matrix)} filas ({counts})")
if errors:
    print(f'FAIL: {len(errors)} incidencia(s)')
    for e in errors: print('-', e)
    sys.exit(1)
print('PASS: IDs, referencias, estados, orden 6E, conteo y ausencia de geometría/coordenadas añadidas.')
print('Alcance del PASS: sintaxis, integridad de referencias y preservación de gates; no verifica hechos ni licencias.')

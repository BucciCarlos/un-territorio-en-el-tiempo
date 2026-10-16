"""Auditoría sin dependencias: no geocodifica, no exporta puntos ni polígonos."""
import argparse
import csv
import hashlib
import io
import json
import math
import re
from collections import Counter, defaultdict
from decimal import Decimal, InvalidOperation
from pathlib import Path

LAT = 'comunidad_latitud_decimales'
LON = 'comunidad_longitud_decimales'
FIELDS = ['comunidad_id', 'comunidad_nombre', 'comunidad_pueblo', 'comunidad_pueblo_referencia', 'provincia_id', 'comunidad_provincia', 'departamento_id', 'comunidad_departamento', 'localidad_id', 'comunidad_localidad_censal', 'comunidad_localidad', 'comunidad_barrio_paraje', 'comunidad_zona', 'comunidad_latitud', 'comunidad_longitud', 'personeria_juridica_estado', 'personeria_tipo_inscripcion', 'personeria_numero_inscripcion', 'personeria_fecha_inscripcion', 'personeria_registro_inscripcion', 'relevamiento_estado', 'relevamiento_fecha', 'relevamiento_resolucion_inai', 'relevamiento_fecha_resolucion', 'comunidad_latitud_decimales', 'comunidad_longitud_decimales']
NULLS = {'', 'null', 'none', 'nan', 's/d', 'sin dato', 'na', 'n/a'}
DATE = '2024-02-23'
URL = 'https://datos.jus.gob.ar/dataset/32967733-0d1b-4246-a8ef-e9b84ad33b1f/resource/f9b57566-3e7c-4449-b984-49a26897eb77/download/listado-comunidades-indigenas-20240223.csv'
EXPECTED_SHA256 = 'e61e9b0ada3b19a23015f8a4cf50c8da1af506a416c150711ddf8b32f9769a7b'


def coordinates(row):
    """Solo columnas decimales. La ventana argentina es un control, no un geocoder."""
    raw = [row.get(LON, '').strip(), row.get(LAT, '').strip()]
    if any(v.lower() in NULLS for v in raw):
        return None, 'sin_coordenadas'
    try:
        lon, lat = [float(Decimal(v)) for v in raw]
    except (InvalidOperation, ValueError, OverflowError):
        return None, 'no_numericas'
    if not all(math.isfinite(v) for v in (lon, lat)):
        return None, 'no_finitas'
    if not (-180 <= lon <= 180 and -90 <= lat <= 90):
        return None, 'fuera_rango_global'
    if not (-74 <= lon <= -53 and -56 <= lat <= -21):
        return None, 'fuera_ventana_control_argentina'
    return (lon, lat), 'utilizables'


def audit(blob):
    reader = csv.DictReader(io.StringIO(blob.decode('utf-8-sig'), newline=''))
    fields = reader.fieldnames or []
    if fields != FIELDS:
        raise ValueError('Se esperaban las 26 columnas del corte INAI 20240223.')
    rows = list(reader)
    if not rows or any(None in r or any(v is None for v in r.values()) for r in rows):
        raise ValueError('CSV vacío o filas con cantidad de columnas inconsistente.')
    reasons = Counter()
    provinces = defaultdict(Counter)
    points = defaultdict(list)
    row_counts = Counter(tuple(r[f] for f in fields) for r in rows)
    ids = Counter(r['comunidad_id'] for r in rows)
    identities = Counter((r['comunidad_nombre'].strip().casefold(), r['comunidad_provincia'].strip().casefold()) for r in rows)
    identity_ids = defaultdict(list)
    for row in rows:
        identity_ids[(row['comunidad_nombre'].strip().casefold(), row['comunidad_provincia'].strip().casefold())].append(row['comunidad_id'])
        point, reason = coordinates(row)
        reasons[reason] += 1
        province = row['comunidad_provincia'].strip() or 'SIN_PROVINCIA'
        provinces[province]['total'] += 1
        provinces[province][reason] += 1
        if point is not None:
            points[point].append(row['comunidad_id'])
    shared = [v for v in points.values() if len(v) > 1]
    return {
        'schemaVersion': 1, 'publicable': False, 'publicationApproved': False,
        'source': {'url': URL, 'datasetDate': DATE, 'retrievedDate': '2026-10-16',
                   'sha256': hashlib.sha256(blob).hexdigest(), 'bytes': len(blob),
                   'license': 'CC-BY-4.0', 'encoding': 'UTF-8 con BOM admitido', 'delimiter': ','},
        'columnCount': len(fields), 'columns': fields, 'physicalLines': len(blob.splitlines()), 'total': len(rows),
        'sexagesimalAudit': {c: {'nonempty': sum(bool(r[c].strip()) for r in rows),
            'zeroMinutesAndSeconds': sum(bool(re.search(r"°\s*0['′]\s*0[\"″]", r[c])) for r in rows)}
            for c in ('comunidad_latitud', 'comunidad_longitud')},
        'coordinateStatus': dict(sorted(reasons.items())),
        'rowsWithoutEitherDecimal': sum(any(r[c].strip().lower() in NULLS for c in (LAT, LON)) for r in rows),
        'rowsWithoutBothDecimals': sum(all(r[c].strip().lower() in NULLS for c in (LAT, LON)) for r in rows),
        'duplicates': {
            'identicalRowExtraCount': sum(n-1 for n in row_counts.values()),
            'repeatedIdExtraCount': sum(n-1 for n in ids.values()),
            'emptyIdCount': ids[''],
            'sameNormalizedNameProvinceGroups': sum(n > 1 for n in identities.values()),
            'sameNormalizedNameProvinceExtraCount': sum(n-1 for n in identities.values()),
            'sharedPointGroups': len(shared), 'rowsAtSharedPoints': sum(map(len, shared)),
            'sharedPointExtraCount': sum(len(v)-1 for v in shared),
            'sharedPointGroupSizes': dict(sorted(Counter(map(len, shared)).items())),
            'sharedPointRecordIds': sorted(sorted(v) for v in shared),
            'sameNameProvinceRecordIds': sorted(sorted(v) for v in identity_ids.values() if len(v)>1),
            'distinctUsablePoints': len(points),
            'interpretation': 'Un punto compartido o nombre coincidente no demuestra duplicación de una comunidad; no deduplicar automáticamente.'},
        'provinces': {k: dict(sorted(v.items())) for k, v in sorted(provinces.items())},
        'uncertainties': [
            'Cobertura administrativa del registro y relevamiento, no censo exhaustivo de pueblos o comunidades.',
            'Corte 2024-02-23: no expresa situación actual ni presencia precolonial.',
            'Precisión instrumental y datum no declarados en los metadatos consultados; decimales no equivalen a exactitud métrica.',
            'Puntos de referencia de comunidades: no centroides legales ni límites catastrales.',
            'Puntos compartidos y nombres coincidentes requieren revisión; no se alteran coordenadas.',
            'La ventana de control argentina no comprueba pertenencia a provincia ni exactitud de campo.',
            'Ausencia de coordenadas significa falta de información espacial en este archivo, no ausencia de comunidad.'
        ],
        'granularPublication': 'pendiente_revision_humana_y_comunitaria; preferir resumen provincial sin centroides',
    }


def selected_quilmes(blob):
    if hashlib.sha256(blob).hexdigest() != EXPECTED_SHA256:
        raise ValueError('Quilmes: bytes distintos del corte auditado.')
    rows = list(csv.DictReader(io.StringIO(blob.decode('utf-8-sig'))))
    selected = [(i, r) for i, r in enumerate(rows, 2) if r['comunidad_id'] == '90002']
    if len(selected) != 1 or selected[0][1]['comunidad_nombre'] != 'Comunidad India Quilmes':
        raise ValueError('Identidad Quilmes ambigua o ausente.')
    line, row = selected[0]
    point, reason = coordinates(row)
    if reason != 'utilizables':
        raise ValueError('Quilmes sin coordenadas utilizables.')
    # Selección mínima sin datos personales ni expediente jurídico completo.
    return {'sourceId': 'inai-20240223', 'recordId': '90002', 'csvRecordNumberIncludingHeader': line,
            'name': row['comunidad_nombre'], 'province': row['comunidad_provincia'],
            'original': {'format': 'decimal', 'lat': row[LAT], 'lon': row[LON]},
            'decimal': list(point), 'datasetDate': DATE}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    blob = args.csv.read_bytes()
    if hashlib.sha256(blob).hexdigest() != EXPECTED_SHA256:
        parser.error('El hash no coincide con el corte auditado. Revisar antes de sustituir evidencia.')
    result = audit(blob)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'total': result['total'], 'coordinateStatus': result['coordinateStatus'], 'duplicates': result['duplicates']}, ensure_ascii=False))

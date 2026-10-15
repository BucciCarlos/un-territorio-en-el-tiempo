"""Consulta de contexto documentado, no padrón exhaustivo ni estado cartográfico.

Uso: python3 consultar_fecha.py YYYY-MM-DD
No escribe archivos. No requiere bibliotecas externas.
"""
import calendar
import csv
import datetime as dt
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent


def read(name):
    with (ROOT / name).open(encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def ids(cell):
    return cell.split('|') if cell else []


def bounds(value):
    """Intervalo de incertidumbre de una fecha parcial, sin añadir precisión."""
    if not value:
        return None
    if len(value) == 4:
        y = int(value)
        return dt.date(y, 1, 1), dt.date(y, 12, 31)
    if len(value) == 7:
        y, m = map(int, value.split('-'))
        return dt.date(y, m, 1), dt.date(y, m, calendar.monthrange(y, m)[1])
    if len(value) == 10:
        d = dt.date.fromisoformat(value)
        return d, d
    raise ValueError('Fecha no admitida: '+value)


def query(value):
    date = dt.date.fromisoformat(value)
    if not 1500 <= date.year <= 1869:
        raise ValueError('Consulta fuera del alcance 1500–1869')
    matrix = [r for r in read('matriz-temporal-capas.csv')
              if int(r['ventana_desde']) <= date.year <= int(r['ventana_hasta'])]
    events = read('cronologia-jurisdicciones.csv')
    relevant = set(i for r in matrix for i in ids(r['acontecimiento_ids']))
    selected = []
    for row in events:
        a, b = bounds(row['fecha_juridica_o_historica'])
        if row['id'] in relevant and a <= date:
            selected.append(dict(row, relacion_temporal=('no_posterior_a_consulta' if b <= date else 'posible_dentro_del_anio_o_mes_no_resuelta')))
    entity_ids = set(i for r in matrix for i in ids(r['entidad_ids']))
    entity_ids.update(i for r in selected for i in ids(r['entidad_ids']))
    candidate_ids = set(i for r in matrix for i in ids(r['candidato_ids']))
    selected_events = {r['id'] for r in selected}
    entities = []
    for r in read('entidades-historicas.csv'):
        if r['id'] not in entity_ids:
            continue
        start, end = bounds(r['fecha_creacion']), bounds(r['fecha_transformacion_o_fin'])
        # No declarar vigencia cuando faltan extremos o una fase cambió de función.
        if start and date < start[0]:
            state = 'posterior_a_fecha_consultada_solo_contexto_de_ventana'
        elif end and date > end[1]:
            state = 'etapa_terminada_o_transformada_segun_registro'
        elif (start and start[0] <= date <= start[1] and start[0] != start[1]) or (end and end[0] <= date <= end[1] and end[0] != end[1]):
            state = 'transicion_dentro_de_intervalo_impreciso'
        else:
            state = 'contexto_posiblemente_contemporaneo_vigencia_completa_no_certificada'
        entities.append(dict(r, interpretacion_consulta=state))
    return dict(fecha_consultada=value, publicable=False,
                advertencia='Selección documental no exhaustiva. No es padrón de jurisdicciones vigentes ni capa política. Vacío no demuestra ausencia.',
                ventanas=matrix, acontecimientos=selected,
                entidades_de_contexto=entities,
                transformaciones=[r for r in read('transformaciones-territoriales.csv') if r['acontecimiento_id'] in selected_events],
                candidatos=[r for r in read('candidatos-geometria.csv') if r['id'] in candidate_ids],
                geometria_disponible=[],
                fuentes_ids=sorted(set(i for r in selected+entities for i in ids(r['fuente_ids']))))


if __name__ == '__main__':
    try:
        result = query(sys.argv[1])
    except (IndexError, ValueError) as e:
        raise SystemExit('Uso: python3 consultar_fecha.py YYYY-MM-DD (1500–1869). '+str(e))
    print(json.dumps(result, ensure_ascii=False, indent=2))

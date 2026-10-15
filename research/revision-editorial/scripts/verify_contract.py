#!/usr/bin/env python3
"""Verificación estática del contrato editorial v2: (1) las enumeraciones del TypeScript y del JSON Schema coinciden;
(2) los ejemplos cumplen el esquema; (3) el esquema rechaza las mutaciones inválidas (pruebas negativas).
Las reglas ENTRE campos están en contrato/validateEditorialV2.ts y se prueban con scripts/verify_contract.cjs.
Uso (desde la raíz del proyecto): python3 research/revision-editorial/scripts/verify_contract.py"""
import copy
import json
import re
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

BASE = Path(__file__).resolve().parents[1]
schema = json.loads((BASE / 'contrato/editorial.v2.schema.json').read_text(encoding='utf-8'))
ts = (BASE / 'contrato/editorial.v2.types.ts').read_text(encoding='utf-8')
load = lambda p: json.loads((BASE / p).read_text(encoding='utf-8'))  # noqa: E731
fails = []


def check(cond, msg):
    print(('OK    ' if cond else 'FALLA ') + msg)
    if not cond:
        fails.append(msg)


def validator(name):
    return Draft202012Validator({'$schema': schema['$schema'], '$defs': schema['$defs'], '$ref': f'#/$defs/{name}'})


# 1 ── paridad de enumeraciones TS ↔ JSON Schema
PARITY = ['EstadoFecha', 'Lectura', 'RolFuente', 'AutoriaFuente', 'TipoIncidencia', 'EstadoIncidencia', 'EstadoConsulta']
for name in PARITY:
    m = re.search(rf"export type {name} =\s*((?:\s*\|?\s*'[a-z_]+')+)\s*;", ts)
    tset = set(re.findall(r"'([a-z_]+)'", m.group(1))) if m else None
    sset = set(schema['$defs'][name]['enum'])
    check(tset is not None and tset == sset, f'enumeración {name}: TS y JSON Schema coinciden ({len(sset)} valores)')

# 2 ── ejemplos contra el esquema
events = load('ejemplos/events.example.json')
periods = load('ejemplos/periods.example.json')
sources = load('ejemplos/sources.example.json')
inventory = load('fuentes-complementarias.json')
excluded = load('ejemplos/excluded.example.json')
for e in events:
    errs = sorted(validator('EventV2').iter_errors(e), key=lambda x: list(x.path))
    check(not errs, f'evento {e["id"]} cumple EventV2' + ('' if not errs else f': {errs[0].message[:120]} @ {list(errs[0].path)}'))
for p in periods:
    errs = list(validator('PeriodExtrasV2').iter_errors(p))
    check(not errs, f'período {p["id"]} cumple PeriodExtrasV2' + ('' if not errs else f': {errs[0].message[:120]}'))
for s in inventory:
    errs = list(validator('SourceEditorialV2').iter_errors(s.get('editorial', {})))
    check(not errs and s.get('title') and s.get('license', {}).get('name'), f'fuente {s["id"]} cumple SourceEditorialV2')
check(not list(validator('ExcludedV2').iter_errors(excluded)), 'excluded.example.json cumple ExcludedV2')
check({s['id'] for s in sources} <= {s['id'] for s in inventory}, 'todas las fuentes de ejemplo están en el inventario fuentes-complementarias.json')
check(all(not (s['license'].get('status') == 'restricted') for s in sources), 'ninguna fuente de los ejemplos tiene licencia restringida')

# 3 ── pruebas negativas del esquema: cada mutación DEBE ser rechazada
base_event = next(e for e in events if e['id'] == 'ley-947-1878')


def mutate(fn):
    e = copy.deepcopy(base_event)
    fn(e)
    return e


NEG = {
    'lectura fuera del vocabulario': lambda e: e['editorial']['fuentes'][0].__setitem__('lectura', 'casi_completa'),
    'rol fuera del vocabulario': lambda e: e['editorial']['fuentes'][0].__setitem__('rol', 'autoridad'),
    'fecha con formato libre': lambda e: e['editorial']['fechas']['acto'].__setitem__('fecha', '4 de octubre de 1878'),
    'estado de fecha inventado': lambda e: e['editorial']['fechas']['acto'].__setitem__('estado', 'confirmada'),
    'lugar con coordenadas': lambda e: e['editorial'].setdefault('ubicacion', {}).setdefault('lugares', []).append({'nombre': 'Salinas Grandes', 'funcion': 'sitio_del_hecho', 'coordenadasPendientes': True, 'requisitoParaUbicar': 'Una fuente de coordenadas', 'coordenadas': [-37, -63]}),
    'ubicación con coordenadas': lambda e: e['editorial']['ubicacion'].__setitem__('coordenadas', [-37.0, -63.0]),
    'coordenadasPendientes en false': lambda e: e['editorial'].setdefault('ubicacion', {}).setdefault('lugares', []).append({'nombre': 'Ushuaia', 'funcion': 'sesion', 'coordenadasPendientes': False, 'requisitoParaUbicar': 'Una fuente de coordenadas'}),
    'incidencia sin estado': lambda e: e['editorial']['incidencias'][0].pop('estado'),
    'decisión con formato inválido': lambda e: e['editorial']['incidencias'][0].__setitem__('decision', 'decisión 3'),
    'consulta con estado inventado': lambda e: e['editorial']['sensibilidad']['consulta'].__setitem__('estado', 'hecha'),
    'consulta realizada sin registro bien formado': lambda e: e['editorial']['sensibilidad']['consulta'].update({'estado': 'realizada', 'registro': {'quien': 'ok'}}),
    'estado editorial inventado': lambda e: e['editorial'].__setitem__('estado', 'dudosa'),
    'validación «validated»': lambda e: e['validation'].__setitem__('status', 'validated'),
    'resumen demasiado largo': lambda e: e.__setitem__('summary', 'x' * 400),
    'sin gran período': lambda e: e.pop('grandPeriodId'),
    'relación con geometría': lambda e: e['cartographicRelation'].__setitem__('status', 'documented'),
    'campo editorial desconocido': lambda e: e['editorial'].__setitem__('veredicto', 'verdadero'),
    'sin corroboración': lambda e: e['editorial'].pop('corroboracion'),
    'ubicación 3A «documented»': lambda e: e['location'].__setitem__('status', 'documented'),
}
for name, fn in NEG.items():
    errs = list(validator('EventV2').iter_errors(mutate(fn)))
    check(len(errs) > 0, f'el esquema rechaza: {name}')
bad_period = copy.deepcopy(periods[0])
bad_period['narrativa'].pop('queNoPermiteConcluir')
check(len(list(validator('PeriodExtrasV2').iter_errors(bad_period))) > 0, 'el esquema rechaza: período sin «qué no permite concluir»')

print(f'\n{"TODO OK" if not fails else str(len(fails)) + " FALLAS"}')
sys.exit(1 if fails else 0)

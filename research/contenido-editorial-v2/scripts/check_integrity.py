#!/usr/bin/env python3
"""Integridad del paquete 4C.1: IDs, referencias, trazabilidad con 4C, esquema, enumeraciones TS↔JSON Schema, huellas de las entradas,
localizadores (verificados por el comprobador de 5C) y ausencia de geometrías. Solo lectura de 4C y 5C.
Uso (desde la raíz del proyecto): python3 research/contenido-editorial-v2/scripts/check_integrity.py"""
import hashlib, json, re, subprocess, sys
from pathlib import Path
from jsonschema import Draft202012Validator

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parents[1]
jl = lambda p: json.loads(Path(p).read_text(encoding='utf-8'))  # noqa: E731
EV, PE, SO, EX = (jl(OUT / f'{n}.review.json') for n in ('events', 'periods', 'sources', 'excluded'))
E4, P4, S4 = (jl(ROOT / f'research/contenido-editorial/{n}.review.json') for n in ('events', 'periods', 'sources'))
schema = jl(OUT / 'contrato/editorial.v2.schema.json')
ts = (OUT / 'contrato/editorial.v2.types.ts').read_text(encoding='utf-8')
fails = []


def check(cond, msg):
    print(('OK    ' if cond else 'FALLA ') + msg)
    if not cond:
        fails.append(msg)


def V(name):
    return Draft202012Validator({'$schema': schema['$schema'], '$defs': schema['$defs'], '$ref': f'#/$defs/{name}'})


# 1 ── enumeraciones TS ↔ JSON Schema
for name in ['EstadoFecha', 'Lectura', 'RolFuente', 'AutoriaFuente', 'TipoIncidencia', 'EstadoIncidencia', 'EstadoConsulta', 'UsoValor', 'EstadoRevision']:
    m = re.search(rf"export type {name} =\s*((?:\s*\|?\s*'[a-z_]+')+)\s*;", ts)
    check(m is not None and set(re.findall(r"'([a-z_]+)'", m.group(1))) == set(schema['$defs'][name]['enum']), f'enumeración {name}: TS y JSON Schema coinciden')

# 2 ── esquema
for e in EV:
    errs = list(V('EventV2').iter_errors(e))
    check(not errs, f'evento {e["id"]} cumple EventV2' + (f': {errs[0].message[:110]} @ {list(errs[0].path)}' if errs else ''))
for c in EX['conditioned']:
    errs = list(V('EventV2').iter_errors(c['registro']))
    check(not errs, f'registro retenido {c["id"]} cumple EventV2' + (f': {errs[0].message[:110]} @ {list(errs[0].path)}' if errs else ''))
for p in PE:
    errs = list(V('PeriodExtrasV2').iter_errors(p))
    check(not errs, f'período {p["id"]} cumple PeriodExtrasV2' + (f': {errs[0].message[:110]} @ {list(errs[0].path)}' if errs else ''))
bad = [s['id'] for s in SO if list(V('SourceEditorialV2').iter_errors(s.get('editorial', {}))) or not s.get('title') or not s.get('license', {}).get('name')]
check(not bad, f'las {len(SO)} fuentes cumplen SourceEditorialV2' + (f' (fallan: {bad})' if bad else ''))
check(not list(V('ExcludedV2').iter_errors(EX)), 'excluded.review.json cumple ExcludedV2')

# 3 ── IDs
for nombre, lista in (('acontecimientos', [e['id'] for e in EV]), ('períodos', [p['id'] for p in PE]), ('fuentes', [s['id'] for s in SO])):
    check(len(lista) == len(set(lista)), f'ids de {nombre} únicos ({len(lista)})')
ev_ids, cond_ids = {e['id'] for e in EV}, {c['id'] for c in EX['conditioned']}
check(ev_ids | cond_ids == {e['id'] for e in E4} and not ev_ids & cond_ids, 'los 15 ids de acontecimientos de 4C están, sin repetirse, en events.review.json o en excluded.conditioned')
check({e['id'] for e in E4 if e['editorial']['estado'] == 'solida'} <= ev_ids, 'los 10 acontecimientos sólidos de 4C se conservan')
check(len(EV) == 14 and cond_ids == {'salinas-grandes-1841'}, '14 acontecimientos candidatos; Salinas Grandes sigue retenido')
check([p['id'] for p in PE] == [p['id'] for p in P4], 'los 15 períodos conservan sus ids y su orden')
check({s['id'] for s in S4} <= {s['id'] for s in SO}, 'las 23 fuentes de 4C conservan su id')
check(sum(1 for e in EV if e['editorial']['candidatoProvisional']) == 4, 'exactamente 4 candidatos provisionales promovidos desde condicionado')

# 4 ── referencias
known = {s['id'] for s in SO} | {s['id'] for s in jl(ROOT / 'frontend/public/data/sources.json')}
ref_errs = []
for e in EV + [c['registro'] for c in EX['conditioned']]:
    for sid in e['sourceIds']:
        if sid not in known: ref_errs.append((e['id'], sid))
    for l in e['editorial']['fuentes']:
        if l['sourceId'] not in e['sourceIds']: ref_errs.append((e['id'], 'enlace', l['sourceId']))
check(not ref_errs, 'todas las fuentes de los acontecimientos existen y tienen enlace con localizador' + (f': {ref_errs[:3]}' if ref_errs else ''))
pe_err = []
for p in PE:
    for eid in p['eventIds']:
        if p['id'] not in next(e for e in EV if e['id'] == eid)['periodIds']: pe_err.append((p['id'], eid))
for e in EV:
    for pid in e['periodIds']:
        if e['id'] not in next(p for p in PE if p['id'] == pid)['eventIds']: pe_err.append((pid, e['id']))
check(not pe_err, 'período ↔ acontecimiento es coherente en los dos sentidos' + (f': {pe_err}' if pe_err else ''))
check(all(e['grandPeriodId'] in {f'gp-{i}' for i in range(1, 8)} for e in EV), 'cada acontecimiento tiene gran período de 5D (gp-1…gp-7)')

# 5 ── trazabilidad con 4C: lo que no se corrigió se conserva igual
E4by = {e['id']: e for e in E4}
CAMBIADOS = {'alzamiento-diaguita-1630', 'ley-947-1878', 'ley-14037-1951', 'ley-23775-1990', 'ordenanza-intendentes-1782', 'pacto-flores-1859'}
same = [e['id'] for e in EV if e['id'] not in CAMBIADOS and all(e[k] == E4by[e['id']][k] for k in ('title', 'actDate', 'summary', 'periodIds', 'nature', 'uncertainty', 'sourceIds')[:6])]
check(len(same) == len([e for e in EV if e['id'] not in CAMBIADOS]), f'los {len(same)} acontecimientos no corregidos conservan título, fecha, resumen, períodos, naturaleza e incertidumbre de 4C (salvo fuentes agregadas)')
lost = []
for e in EV:
    r4 = E4by[e['id']]['editorial']['fuentes']
    tr = e['editorial']['trazabilidad']
    for f in r4:
        k = (f['sourceId'], f['locator'])
        if k not in {(x['sourceId'], x['locator']) for x in tr['fuentes4CConservadas']} | {(x['sourceId'], x['locator']) for x in tr['fuentes4CRetiradas']}: lost.append((e['id'], k))
check(not lost, 'cada enlace de fuente con localizador de 4C está conservado o retirado con motivo' + (f': {lost[:2]}' if lost else ''))
orig10 = [e for e in EV if E4by[e['id']]['editorial']['estado'] == 'solida']
check(all({(f['sourceId'], f['locator']) for f in E4by[e['id']]['editorial']['fuentes']} <= {(f['sourceId'], f['locator']) for f in e['editorial']['fuentes']} for e in orig10),
      'los diez originales conservan todos sus enlaces de 4C literalmente')

# 6 ── huellas de las entradas
h = jl(OUT / 'trazabilidad/inputs.sha256.json')
mal = []
for k, v in h.items():
    base = {'4C': ROOT / 'research/contenido-editorial', '5C': ROOT / 'research/revision-editorial'}[k[:2]]
    if hashlib.sha256((base / k[3:]).read_bytes()).hexdigest() != v: mal.append(k)
check(not mal, f'las huellas SHA-256 de las {len(h)} entradas coinciden (si no, 4C o 5C cambiaron: hay que reconstruir)' + (f': {mal}' if mal else ''))

# 7 ── sin geometrías ni coordenadas en los textos serializados
raw = ''.join((OUT / f'{n}.review.json').read_text(encoding='utf-8') for n in ('events', 'periods', 'sources', 'excluded'))
check(not re.search(r'"(coordinates|geometry|features|bbox)"|"type": "(Feature|Polygon|MultiPolygon|Point)"', raw), 'ningún JSON del paquete contiene geometrías GeoJSON')
check(all(e['editorial']['ubicacion']['coordenadas'] is None for e in EV) and '"coordenadas": [' not in raw, 'todas las `coordenadas` son null')
check(not re.search(r'anida|by-nc-nd', ''.join(json.dumps({k: v for k, v in s.items() if k != 'editorial'}) for s in SO), re.I), 'ningún id, título, URL ni licencia de uso lleva un marcador restringido (la licencia de la obra va en editorial.licenciaObra)')

# 8 ── localizadores: comprobador de 5C (solo lectura)
r = subprocess.run([sys.executable, str(ROOT / 'research/revision-editorial/scripts/check_locators.py')], capture_output=True, text=True)
check(r.returncode == 0, 'localizadores de 5C (pasajes verificados en copia local): ' + r.stdout.strip().splitlines()[-1])
print(f'\n{"TODO OK" if not fails else str(len(fails)) + " FALLAS"}')
sys.exit(1 if fails else 0)

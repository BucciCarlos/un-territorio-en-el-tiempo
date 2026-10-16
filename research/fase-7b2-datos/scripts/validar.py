"""Validación de preparación; aprobarla nunca aprueba una integración o publicación."""
import argparse
import json
import math
import re
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = {'A', 'B', 'C', 'D', 'E'}


def load(name):
    return json.loads((ROOT / name).read_text())


def decimal_coordinate(original, allow_seconds_60=False):
    if original.get('format') == 'decimal':
        return [float(original['lon']), float(original['lat'])]
    if original.get('format') != 'DMS':
        raise ValueError('Formato original desconocido.')
    def axis(text, hemispheres, maximum):
        match = re.fullmatch(r'([NSEW])(\d+(?:\.\d+)?)(?: (\d+(?:\.\d+)?))?(?: (\d+(?:\.\d+)?))?', text)
        if not match or match[1] not in hemispheres:
            raise ValueError('DMS inválido.')
        degrees, minutes, seconds = [float(v or 0) for v in match.groups()[1:]]
        valid_seconds = 0 <= seconds < 60 or (allow_seconds_60 and seconds == 60)
        if not (0 <= degrees <= maximum and 0 <= minutes < 60 and valid_seconds):
            raise ValueError('DMS fuera de rango.')
        value = degrees + minutes / 60 + seconds / 3600
        if value > maximum:
            raise ValueError('DMS fuera de rango.')
        return (-1 if match[1] in 'SW' else 1) * value
    return [axis(original['lon'], 'EW', 180), axis(original['lat'], 'NS', 90)]


def valid_coordinate(point):
    return (isinstance(point, list) and len(point) == 2
            and all(type(x) in (int, float) and math.isfinite(x) for x in point)
            and -180 <= point[0] <= 180 and -90 <= point[1] <= 90)


def valid_date(value):
    try:
        return isinstance(value, str) and date.fromisoformat(value) <= date(2026, 10, 16)
    except ValueError:
        return False


def integration_blockers(record, sources):
    result = list(record.get('integration', {}).get('blockers', []))
    for key in ('source', 'coordinate', 'license', 'period'):
        if record.get('verification', {}).get(key) is not True:
            result.append(f'{key}_no_verificado')
    if record.get('verification', {}).get('humanApproval') != 'aprobada':
        result.append('aprobacion_humana_pendiente')
    geo = record.get('geography', {})
    if geo.get('decimal') is None:
        result.append('sin_coordenada_exportable')
    if geo.get('uncertaintyMeters') is None:
        result.append('incertidumbre_no_cuantificada_no_crear_radio')
    if record.get('r2', {}).get('findings'):
        result.append('contraste_r2_requiere_revision')
    if any(not sources.get(s, {}).get('licenseVerified') for s in record.get('sourceIds', [])):
        result.append('derechos_por_fuente_pendientes')
    return sorted(set(result))


def validate(catalog, sources_doc, observations_doc, findings_doc):
    errors = []
    def check(condition, message):
        if not condition: errors.append(message)
    check(catalog.get('schemaVersion') == 1, 'schemaVersion inválido')
    check(catalog.get('status') == 'preparacion_independiente_7b2a', 'estado de preparación inválido')
    check(catalog.get('publicable') is False and catalog.get('publicationApproved') is False, 'catálogo promovido')
    check(valid_date(catalog.get('created')), 'fecha catálogo inválida')
    check(set(catalog.get('categories', {})) == CATEGORIES, 'categorías incompletas')
    sources = {}
    for s in sources_doc.get('sources', []):
        sid = s.get('id')
        check(bool(sid) and sid not in sources, 'fuente duplicada o sin id')
        sources[sid] = s
        check(all(isinstance(s.get(k), str) and s[k].strip() for k in ['cita','url','license','licenseScope','aporta']), f'{sid}: referencia o licencia incompleta')
        check(urlparse(s.get('url','')).scheme in ('https','http') and bool(urlparse(s.get('url','')).netloc), f'{sid}: URL inválida')
        check(type(s.get('licenseVerified')) is bool, f'{sid}: estado licencia ausente')
        check(valid_date(s.get('accessed')), f'{sid}: fecha fuente inválida')
    obs = {}
    for o in observations_doc.get('observations', []):
        oid = o.get('id')
        check(bool(oid) and oid not in obs, 'observación duplicada o sin id')
        obs[oid] = o
        check(o.get('sourceId') in sources, f'{oid}: fuente de coordenada desconocida')
        check(bool(o.get('locator')) and valid_date(o.get('accessed')), f'{oid}: evidencia sin localizador o fecha')
        try:
            check(valid_coordinate(decimal_coordinate(o.get('original',{}),o.get('carrySeconds60',False))), f'{oid}: original fuera de rango')
        except (ValueError, KeyError, TypeError):
            check(False, f'{oid}: original inválido')
    findings = {f['id']: f for f in findings_doc['findings']}
    ids, names, points = set(), set(), set()
    required = {'id','name','category','editorialStatus','approved','publicable','publicationApproved','sourceIds','geography','period','verification','protection','r2','integration'}
    check(isinstance(catalog.get('records'),list) and bool(catalog['records']), 'catálogo vacío o records ausente')
    for r in catalog.get('records', []):
        rid = r.get('id','?')
        if not required <= r.keys():
            check(False, f'{rid}: registro incompleto'); continue
        check(rid not in ids and bool(rid), f'{rid}: id duplicado'); ids.add(rid)
        name = r['name'].strip().casefold()
        check(bool(name) and name not in names, f'{rid}: nombre duplicado o vacío'); names.add(name)
        check(r['category'] in CATEGORIES, f'{rid}: categoría inválida')
        check(r['editorialStatus'] == 'candidato' and all(r[k] is False for k in ['approved','publicable','publicationApproved']), f'{rid}: promoción editorial no autorizada')
        check(r['verification'].get('humanApproval') == 'pendiente', f'{rid}: aprobación humana inventada')
        check(all(type(r['verification'].get(k)) is bool for k in ['source','coordinate','license','period']), f'{rid}: estados de verificación incompletos')
        refs = r['sourceIds']
        check(bool(refs) and len(refs) == len(set(refs)) and all(s in sources for s in refs), f'{rid}: referencia bibliográfica ausente, repetida o desconocida')
        if r['verification']['license']:
            core = [s for s in refs if s != 'tilcara-oficial']
            check(bool(core) and all(sources.get(s,{}).get('licenseVerified') is True for s in core), f'{rid}: licencia falsamente verificada')
        g = r['geography']; point = g.get('decimal'); o = obs.get(g.get('observationId'))
        check(g.get('precisionDeclared') is None and g.get('uncertaintyMeters') is None, f'{rid}: precisión métrica inventada')
        check(bool(g.get('nature')) and bool(g.get('regionDescription')) and bool(g.get('datum')), f'{rid}: naturaleza o metadatos espaciales incompletos')
        if point is not None:
            check(valid_coordinate(point), f'{rid}: coordenada inválida')
            if valid_coordinate(point):
                check(tuple(point) not in points, f'{rid}: punto duplicado'); points.add(tuple(point))
            check(o is not None, f'{rid}: coordenada sin evidencia')
            if o:
                check(o.get('entityId') == rid and o.get('category') == r['category'], f'{rid}: evidencia asignada a otra entidad/categoría')
                check(o['sourceId'] in refs and g.get('original') == o['original'], f'{rid}: original sin respaldo')
                check(g.get('nature') == o['nature'] and g.get('datum') == o['datum'], f'{rid}: naturaleza o datum alterados')
                try:
                    expected = decimal_coordinate(o['original'],o.get('carrySeconds60',False))
                    check(valid_coordinate(point) and all(abs(a-b)<1e-11 for a,b in zip(point,expected)), f'{rid}: coordenada inventada o desplazada')
                except (ValueError, TypeError): check(False,f'{rid}: conversión inválida')
                check(g.get('sourceResolutionArcSeconds') == o.get('resolutionArcSeconds'), f'{rid}: precisión angular alterada')
                if o.get('carrySeconds60'):
                    check('UNESCO-936-DMS' in r['integration']['blockers'], f'{rid}: DMS no canónico sin bloqueo')
        else:
            check(g.get('original') is None and g.get('conversion') is None and g.get('observationId') is None and bool(g.get('missingReason')), f'{rid}: punto incompleto o inferido')
        check(r['verification']['coordinate'] == (point is not None), f'{rid}: estado coordenada inconsistente')
        if r['category'] == 'D':
            check(g.get('nature') == 'referencia_comunidad_contemporanea_no_catastro' and r['period'].get('datasetDate') == '2024-02-23', f'{rid}: comunidad retroproyectada como asentamiento antiguo')
        if r['category'] == 'E': check(point is None, f'{rid}: referencia no territorial lleva punto')
        if r['protection'].get('policy') == 'retener_coordenada': check(point is None, f'{rid}: expone punto retenido')
        check(r['protection'].get('humanReview') == 'pendiente', f'{rid}: revisión patrimonial inventada')
        if r['protection'].get('sensitive'):
            check(r['integration']['status'] == 'bloqueado' and bool(r['integration']['blockers']), f'{rid}: sensibilidad sin bloqueo')
        p = r['period']
        check(bool(p.get('label')) and bool(p.get('locator')) and p.get('sourceId') in refs, f'{rid}: período sin fuente')
        check(r['verification']['period'] == p.get('verified'), f'{rid}: período falsamente verificado')
        for interval in p.get('intervals', []):
            era = interval.get('era'); check(era in ('CE','cal_BP','14C_BP','ISO'), f'{rid}: escala temporal inválida')
            check(bool(interval.get('meaning')), f'{rid}: intervalo sin naturaleza')
            if era == 'ISO': check(valid_date(interval.get('date')),f'{rid}: fecha inválida')
            else:
                a,b=interval.get('start'),interval.get('end')
                check(type(a) is int and type(b) is int and (a<=b if era=='CE' else a>=b), f'{rid}: intervalo invertido o incompleto')
        for fid in r['r2']['findings']:
            check(fid in findings and rid in findings[fid]['affected'] and fid in r['integration']['blockers'], f'{rid}: discrepancia sin trazabilidad o bloqueo')
        check(r['integration']['status'] == 'bloqueado' and bool(integration_blockers(r,sources)), f'{rid}: registro incompleto habilitado')
    for f in findings.values():
        check(all(rid in ids for rid in f['affected']), f'{f["id"]}: entidad de discrepancia desconocida')
        check(all(s in sources for s in f['sourceIds']), f'{f["id"]}: fuente de discrepancia desconocida')
    return errors


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--integration-check', action='store_true')
    args = parser.parse_args()
    c,s,o,f = [load(n) for n in ['catalogo-candidato.json','fuentes.json','evidencia/coordenadas-fuente.json','discrepancias-r2.json']]
    errors = validate(c,s,o,f)
    if errors:
        print('\n'.join(errors)); raise SystemExit(1)
    if args.integration_check:
        source_map={x['id']:x for x in s['sources']}
        blocked={r['id']:integration_blockers(r,source_map) for r in c['records'] if integration_blockers(r,source_map)}
        print(json.dumps({'integration':'BLOQUEADA','blocked':blocked},ensure_ascii=False,indent=2)); raise SystemExit(2 if blocked else 0)
    print(f'Preparación íntegra: {len(c["records"])} candidatos; todos no aprobados y no publicables.')

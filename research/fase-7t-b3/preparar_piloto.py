#!/usr/bin/env python3
"""Extiende el piloto externo B2; no modifica configuración, geometrías originales ni aprobaciones."""
import argparse
import copy
import csv
import hashlib
import importlib.util
import json
import os
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
BASE = 'https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer'
BASE_SHA = 'd288ae25388c09644f00fca8f18880e64d4861682ec356348d678570e13d1f63'
SELECT = {2: 'Estado de Buenos Aires', 4: 'Confederación Argentina'}

def external(path):
    p = Path(path).expanduser().resolve()
    if p == REPO or REPO in p.parents:
        raise ValueError('Toda geometría, copia de base y salida deben permanecer fuera del repositorio.')
    return p

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True)
    parser.add_argument('--base', required=True, help='Archivo B2 configurado; se archiva antes de extenderlo')
    parser.add_argument('--activate', action='store_true', help='Reemplaza atómicamente el contenido del archivo configurado, sin reiniciar Vite')
    args = parser.parse_args()
    out, active = external(args.out), external(args.base)
    out.mkdir(parents=True, exist_ok=True)
    archived = out / 'base-preview.json'
    if not archived.exists():
        if sha(active) != BASE_SHA:
            raise ValueError('La base no coincide con B2 revisado; no sobrescribir cambios ajenos.')
        archived.write_bytes(active.read_bytes())
    if sha(archived) != BASE_SHA:
        raise ValueError('Cambió la base archivada; detener la preparación.')
    spec = importlib.util.spec_from_file_location('b2', REPO / 'research/fase-7t-b2/preparar_piloto.py')
    b2 = importlib.util.module_from_spec(spec); spec.loader.exec_module(b2)
    acquisition = json.loads((out / 'acquisition.json').read_text())
    for item in acquisition['acquisitions']:
        if sha(out / item['file']) != item['sha256']:
            raise ValueError('Adquisición local alterada: ' + item['file'])
    original = json.loads((out / 'layer-11-original.geojson').read_text())
    if {f['properties']['OBJECTID'] for f in original['features']} != {1, 2, 4, 5}:
        raise ValueError('Inventario de 1852 inesperado; requiere nueva revisión.')
    selected = []
    rows = []
    for f in original['features']:
        oid, name = f['properties']['OBJECTID'], f['properties']['Detalle']
        if oid in SELECT and SELECT[oid] != name:
            raise ValueError('Identidad nominal inesperada')
        use = oid in SELECT
        reason = ('Referencia documental nominal parcial; no certifica contorno en una fecha, reclamación específica ni control efectivo.' if use else
                  'Extensión austral/insular atribuida a Buenos Aires: alcance y fecha no acreditados, no inferir control.' if oid == 1 else
                  'Polígono adicional atribuido a Confederación en el nordeste/Chaco: alcance, relación con el otro polígono y fecha pendientes; no inferir control ni ausencia indígena.')
        rows.append({'layer': 11, 'objectid': oid, 'name': name, 'selected': use, 'reason': reason})
        if use: selected.append(f)
    for f in json.loads((out / 'layer-9-original.geojson').read_text())['features']:
        rows.append({'layer': 9, 'objectid': f['properties']['OBJECTID'], 'name': 'Segmento sin nombre/fecha individual', 'selected': False,
                     'reason': 'No hay semántica por segmento; incluye líneas fuera de las dos organizaciones. No se presupone frontera de 1852. Se usan contornos de 11/2 y 11/4.'})
    for layer in [5, 7, 8]:
        for f in json.loads((out / f'layer-{layer}-attributes.json').read_text())['features']:
            p = f['attributes']; oid = p.get('OBJECTID_1', p.get('OBJECTID')); name = p.get('Nombre', p.get('FNA', ''))
            reason = ('Anacronismo comprobado: Territorio de Los Andes creado por ley 3906 en 1900.' if 'Andes' in name else
                      'Extensión hasta latitud -90 en capa 7/9: no asumir territorio/contorno de 1884; anotación y delimitaciones requieren cotejo.' if 'Fuego' in name else
                      'Nombre administrativo examinado; fecha de los bordes y correspondencia con ley 1532/otras delimitaciones no verificadas en esta fase. No se adquirió geometría.')
            rows.append({'layer': layer, 'objectid': oid, 'name': name, 'selected': False, 'reason': reason})
    for f in json.loads((out / 'layer-4-attributes.json').read_text())['features']:
        rows.append({'layer': 4, 'objectid': f['attributes']['OBJECTID'], 'name': 'Segmento 1884 sin tipología ni fecha individual', 'selected': False,
                     'reason': 'Sin asignación temporal/semántica por segmento; no adquirido ni incorporado.'})
    preview = json.loads(archived.read_text())
    catalog = preview['catalog']
    template = copy.deepcopy(catalog['layers'][0])
    precision = copy.deepcopy(template['precision'])
    precision['note'] = 'Derivado visual IGN 11/2 y 11/4: Douglas–Peucker 0,005 grados, vértices y anillos de origen. Topología, exactitud histórica y vigencia no certificadas.'
    evidence = [{'sourceId': 'ign:11', 'locator': 'OBJECTID 2 y 4; metadatos y respuesta vectorial oficial preservados con SHA-256',
                 'supports': 'Identidad nominal y reproducción del documento IGN titulado 1852, no vigencia de todos sus bordes ni control efectivo'},
                {'sourceId': '6S:T28-T34', 'locator': 'cronologia-jurisdicciones.csv T28–T34; fuentes S41/S55/S56/S57',
                 'supports': 'Secesión de septiembre de 1852, organizaciones diferenciadas y cambios posteriores; no valida geometrías IGN'}]
    catalog['sources'].extend([
        {'id': 'ign:11', 'title': 'IGN ANIDA, Confederación Argentina y Estado de Buenos Aires (1852), capa 11, OBJECTID 2 y 4',
         'url': BASE + '/11', 'license': template['license'], 'documentDate': {'label': 'Revisión/elaboración de las formas no identificada', 'precision': 'unknown', 'earliest': None, 'latest': None}},
        {'id': '6S:T28-T34', 'title': 'Investigación 6S: secesión de septiembre de 1852, Constitución 1853 y cambios de 1854–1860; fuentes S41/S55/S56/S57',
         'url': None, 'license': {'name': 'Consulta documental interna; no concede derechos sobre los vectores IGN', 'status': 'pending'},
         'documentDate': {'label': 'Documentación reunida en 6S; no fecha de geometría', 'precision': 'unknown', 'earliest': None, 'latest': None}}])
    gid, lid = 'ign-local-11', 'ign-jurisdicciones-11'
    geometry = copy.deepcopy(catalog['geometries'][0])
    geometry.update(id=gid, resource={'href': 'external/layer-11-subset.geojson', 'format': 'geojson'}, precision=precision, evidence=evidence,
                    interpretation='Dos contornos documentales nominales parciales; no frontera nacional, provincias interiores ni control efectivo acreditado')
    catalog['geometries'].append(geometry)
    template.update(id=lid, title='Dos organizaciones nominales: referencia parcial IGN', geometryIds=[gid], precision=precision, evidence=evidence,
                    interpretation={'represents': 'Contornos del documento IGN asociados a Confederación Argentina y Estado de Buenos Aires tras la secesión de septiembre de 1852; referencia parcial nominal',
                                    'doesNotRepresent': 'No demuestra control efectivo, vigencia jurídica de cada borde, límites provinciales interiores ni territorio nacional contemporáneo. No delimita pueblos indígenas.'})
    catalog['layers'].append(template)
    preview['snapshots'].append({'id': 'ign-referencia-11', 'seriesId': 'jurisdicciones-nominales-parcial',
        'cartographicDate': b2.period(1852, 1852, '1852 · dos organizaciones nominales (secesión de septiembre)'), 'layerIds': [lid],
        'allowEarlierReference': True, 'referenceOnly': True, 'limitations': [
            'Subconjunto del documento IGN: OBJECTID 2 y 4; excluidos los polígonos adicionales 1 y 5. No es un contorno nacional completo.',
            'El título 1852 no fecha cada borde. La división política corresponde a la secesión de septiembre, no al comienzo del año. El inspector anual muestra un documento del año, no una instantánea de enero.',
            'No se muestra este documento en un día/mes concreto de 1852: desde 1853 solo referencia anterior. No acredita continuidad jurídica después de los cambios de 1859–1860.',
            'Extensiones nominales pueden involucrar territorios reclamados o de presencia indígena: no interpretar la forma como ocupación/control estatal ni ausencia de pueblos indígenas.',
            'No se agregan provincias internas ni segmentos sin tipología; las líneas son los contornos de los polígonos fuente seleccionados.',
            'Licencia de redistribución/adaptación de estos vectores no acreditada. SOLO investigación local, NO APROBADO.']})
    simplified = [b2.simplify_feature(f) for f in selected]
    preview['geometries'][gid] = {'type': 'FeatureCollection', 'features': simplified}
    path = out / 'preview.json'
    path.write_text(json.dumps(preview, ensure_ascii=False, separators=(',', ':')))
    with (out / 'selection.csv').open('w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['layer', 'objectid', 'name', 'selected', 'reason'], lineterminator='\n'); w.writeheader(); w.writerows(rows)
    def vertices(x):
        if isinstance(x, list) and x and isinstance(x[0], (int, float)): return 1
        return sum(vertices(i) for i in x) if isinstance(x, list) else 0
    summary = {**acquisition, 'baseSHA256': sha(archived), 'previewSHA256': sha(path), 'previewBytes': path.stat().st_size,
               'selected': [{'layer': 11, 'ids': sorted(SELECT), 'originalVertices': sum(vertices(f['geometry']['coordinates']) for f in selected),
                             'derivedVertices': sum(vertices(f['geometry']['coordinates']) for f in simplified)}],
               'transformation': 'Mismo simplificador visual B2, Douglas–Peucker 0.005 grados; sin certificación topológica ni deslinde histórico',
               'activationFile': str(active), 'publicable': False}
    if args.activate:
        if sha(active) not in {BASE_SHA, sha(path)}:
            raise ValueError('El archivo activo tiene cambios ajenos: no sobrescribir.')
        # Conserva nombre/ruta real configurada en Vite: no modifica .env ni reinicia el servicio.
        temporary = active.with_suffix('.b3.tmp')
        temporary.write_bytes(path.read_bytes()); os.replace(temporary, active)
        summary['activatedSHA256'] = sha(active)
    (out / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2))
    print(json.dumps(summary, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()

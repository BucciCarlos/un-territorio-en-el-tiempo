#!/usr/bin/env python3
"""Valida forma de los entregables 6R sin modificar archivos."""
import csv, json, pathlib, sys
root=pathlib.Path(__file__).resolve().parent
required=['INFORME-6R.md','cronologia-fundaciones.csv','emplazamientos-historicos.csv','relaciones-y-traslados.csv','expediciones-documentadas.csv','fuentes-bibliograficas.csv','georreferenciacion-validada.geojson','controversias-historiograficas.md','propuesta-escenas-cartograficas.md','prioridades-integracion.md']
errors=[]
for name in required:
    if not (root/name).is_file(): errors.append('falta '+name)
def read_csv(name):
    with (root/name).open(encoding='utf-8-sig',newline='') as f: return list(csv.DictReader(f))
try:
    ev=read_csv('cronologia-fundaciones.csv')
    ids=[x['id'] for x in ev]
    if len(ids)!=len(set(ids)): errors.append('IDs duplicados en cronología')
    for ident in ('sancti-spiritu-1527','el-barco-1550','santiago-del-estero-1553'):
        if ident not in ids: errors.append('falta ID heredado '+ident)
    if any(x['publicable']!='false' for x in ev): errors.append('hay evento con publicable distinto de false')
    for row in ev:
        if bool(row['lat']) != bool(row['lon']): errors.append('par de coordenadas incompleto: '+row['id'])
    for name in ('emplazamientos-historicos.csv','relaciones-y-traslados.csv','expediciones-documentadas.csv','fuentes-bibliograficas.csv'):
        if not read_csv(name): errors.append('CSV vacío: '+name)
    gj=json.loads((root/'georreferenciacion-validada.geojson').read_text(encoding='utf-8'))
    if gj.get('type')!='FeatureCollection': errors.append('GeoJSON no es FeatureCollection')
    for feature in gj.get('features',[]):
        if feature.get('geometry',{}).get('type')!='Point': errors.append('geometría distinta de Point')
        if feature.get('properties',{}).get('publicable') is not False: errors.append('GeoJSON debe quedar publicable=false')
        coords=feature.get('geometry',{}).get('coordinates',[])
        if len(coords)!=2 or not all(isinstance(x,(float,int)) for x in coords): errors.append('coordenada no válida')
except Exception as ex:
    errors.append(str(ex))
if errors:
    print('\n'.join(errors)); sys.exit(1)
print('6R: estructura, IDs heredados, estado editorial y puntos válidos.')

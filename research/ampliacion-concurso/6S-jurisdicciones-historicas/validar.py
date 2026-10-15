"""Validación local sin red. Sólo escribe su informe dentro de 6S.

Uso: python3 -B validar.py
Comprueba coherencia de estructura, no sustituye revisión de historia o derechos.
"""
import copy
import hashlib
import json
from collections import Counter
from pathlib import Path
from consultar_fecha import read, ids, bounds, query

ROOT = Path(__file__).resolve().parent
FILES = {
    'sources':'fuentes-y-documentos.csv', 'entities':'entidades-historicas.csv',
    'events':'cronologia-jurisdicciones.csv', 'relations':'transformaciones-territoriales.csv',
    'candidates':'candidatos-geometria.csv', 'layers':'matriz-temporal-capas.csv',
}


def validate(data):
    errors = []
    index = {}
    for table, rows in data.items():
        index[table] = {r['id']:r for r in rows}
        if len(index[table]) != len(rows): errors.append('ID duplicado en '+table)
        for row in rows:
            if 'publicable' in row and row['publicable'] != 'false': errors.append('Aprobación no autorizada '+row['id'])
    references = {
        'fuente_ids':'sources','entidad_ids':'entities','anterior_ids':'entities',
        'sucesora_ids':'entities','origen_ids':'entities','destino_ids':'entities',
        'acontecimiento_id':'events','acontecimiento_ids':'events','candidato_ids':'candidates',
    }
    for table,rows in data.items():
        for row in rows:
            for field,target in references.items():
                for ref in ids(row.get(field,'')):
                    if ref not in index[target]: errors.append('Referencia rota '+row['id']+'.'+field+': '+ref)
    dates = []
    for r in data['events']:
        try:
            interval = bounds(r['fecha_juridica_o_historica'])
            dates.append(interval[0])
            if not 1500 <= interval[0].year <= 1869: errors.append('Fecha fuera del corte '+r['id'])
            if r['fecha_hasta'] and bounds(r['fecha_hasta'])[1] < interval[0]: errors.append('Intervalo invertido '+r['id'])
        except ValueError:
            errors.append('Fecha inválida '+r['id'])
    if dates != sorted(dates): errors.append('Cronología fuera de orden (por inicio posible)')
    for r in data['entities']:
        try:
            a,b = bounds(r['fecha_creacion']),bounds(r['fecha_transformacion_o_fin'])
            if a and b and a[0] > b[1]: errors.append('Entidad termina antes de crearse '+r['id'])
        except ValueError:
            errors.append('Fecha inválida '+r['id'])
        if r['geometria_disponible'] != 'false' or r['geometria_id']: errors.append('Geometría no respaldada '+r['id'])
    for r in data['relations']:
        if r['operacion_geometrica'] != 'ninguna': errors.append('Operación espacial inferida '+r['id'])
        event = index['events'].get(r['acontecimiento_id'])
        if not event: continue
        event_time = bounds(event['fecha_juridica_o_historica'])
        for ref in ids(r['origen_ids']):
            ent = index['entities'].get(ref)
            if not ent: continue
            a,b = bounds(ent['fecha_creacion']),bounds(ent['fecha_transformacion_o_fin'])
            if a and a[0] > event_time[1]: errors.append('Origen aún no creado '+r['id'])
            if b and b[1] < event_time[0]: errors.append('Origen ya transformado '+r['id'])
    for r in data['candidates']:
        if r['clase'] not in ('A','B','C','D'): errors.append('Clase inválida '+r['id'])
        if not r['bloqueo'] or not r['atribucion'] or not r['derechos_estado']: errors.append('Derechos o reservas ausentes '+r['id'])
        if r['geometria_verificada'] != 'false' or r['archivo_geometria'] or r['geometria_desde'] or r['geometria_hasta']:
            errors.append('Geometría/período sin verificación '+r['id'])
        if r['clase'] == 'A': errors.append('No hay candidato A verificado en esta fase '+r['id'])
        if r['archivo_documental'] and not (ROOT/r['archivo_documental']).is_file(): errors.append('Archivo ausente '+r['id'])
    for r in data['sources']:
        if not r['url'] or not r['lectura'] or not r['derechos']: errors.append('Fuente incompleta '+r['id'])
        if not r['url'].startswith('http') and not (ROOT/r['url']).is_file(): errors.append('Fuente local ausente '+r['id'])
        if r['evidencia_local'] and not (ROOT/r['evidencia_local']).is_file(): errors.append('Evidencia ausente '+r['id'])
    last = 1499
    for r in data['layers']:
        a,b = int(r['ventana_desde']),int(r['ventana_hasta'])
        if a != last+1 or a > b: errors.append('Hueco/solapamiento de ventanas narrativas '+r['id'])
        last = b
        if r['geometria_id'] or r['geometria_desde'] or r['geometria_hasta']: errors.append('Capa histórica inferida '+r['id'])
    if last != 1869: errors.append('Ventanas no llegan a 1869')
    return errors


def main():
    data={k:read(v) for k,v in FILES.items()}
    errors=validate(data)
    # Pruebas negativas: el validador debe rechazar fallas relevantes, sin escribirlas.
    mutations=[('referencia_rota','relations',0,'origen_ids','E-INEXISTENTE'),
               ('aprobacion','events',0,'publicable','true'),
               ('fecha','events',0,'fecha_juridica_o_historica','1534-02-31'),
               ('geometria','candidates',0,'archivo_geometria','inventado.geojson')]
    negative={}
    for name,table,num,field,value in mutations:
        changed=copy.deepcopy(data);changed[table][num][field]=value
        negative[name]=bool(validate(changed))
        if not negative[name]: errors.append('Prueba negativa no detectada: '+name)
    queries={}
    for date,expected in [('1500-01-01','M01'),('1563-08-29','M03'),('1782-06-01','M06'),('1783-08-05','M07'),('1814-10-08','M08'),('1820-03-01','M10'),('1858-10-01','M13'),('1869-09-15','M15')]:
        r=query(date)
        queries[date]=[x['id'] for x in r['ventanas']]
        if queries[date] != [expected] or r['geometria_disponible'] or r['publicable']:
            errors.append('Consulta no conservadora '+date)
    before={r['id'] for r in query('1814-09-09')['acontecimientos']}
    after={r['id'] for r in query('1814-09-10')['acontecimientos']}
    if 'T14' in before or 'T14' not in after: errors.append('Fecha jurídica diaria no respetada')
    uncertain={r['id']:r['relacion_temporal'] for r in query('1820-03-01')['acontecimientos']}
    if uncertain.get('T24') != 'posible_dentro_del_anio_o_mes_no_resuelta': errors.append('Precisión anual inventada')
    for name in ('INFORME-6S.md','derechos-y-licencias.md','reconstrucciones-viables.md','prioridades-integracion-6Q.md'):
        if not (ROOT/name).is_file(): errors.append('Entregable ausente '+name)
    manifest={str(p.relative_to(ROOT)):{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
              for p in sorted((ROOT/'evidencias').rglob('*')) if p.is_file()}
    (ROOT/'manifest-evidencias.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    result=dict(resultado='OK' if not errors else 'FALLO', errores=errors,
                registros={k:len(v) for k,v in data.items()},
                clases=dict(sorted(Counter(r['clase'] for r in data['candidates']).items())),
                geometria_verificada=0, pruebas_negativas=negative, consultas=queries,
                archivos_evidencia=len(manifest),
                alcance='Coherencia estructural local; no valida historia ni concede derechos. Disponibilidad remota según estados de consulta, no monitor continuo.')
    (ROOT/'resultado-validacion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False,indent=2))
    if errors: raise SystemExit(1)


if __name__=='__main__':main()

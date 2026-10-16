"""Proyección documental sin puntos ni escenas activadas; no importa al frontend."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def project(catalog, sources):
    source_map={s['id']:s for s in sources['sources']}
    return {'schemaVersion':1,'status':'localizaciones_en_revision_local',
            'publicable':False,'publicationApproved':False,'places':[
                {'id':r['id'],'name':r['name'],'sceneIds':[], 'hypotheses':[
                    {'id':r['id']+'-contexto','kind':'region_aproximada','status':'propuesta',
                     'regionDescription':r['geography']['regionDescription'],
                     'reasoning':'Referencia contextual de preparación; bloqueada para integración. Consultar metadatos y discrepancias en catalogo-candidato.json. No declara territorio étnico ni punto exacto.',
                     'sources':[{'id':s['id'],'cita':s['cita'],'url':s['url'],
                                 'licencia':s['license']+'; '+s['licenseScope'],'aporta':s['aporta']}
                                for sid in r['sourceIds'] for s in [source_map[sid]]],
                     'review':'sin_revisar'}]}
                for r in catalog['records']]}

if __name__=='__main__':
    c=json.loads((ROOT/'catalogo-candidato.json').read_text())
    s=json.loads((ROOT/'fuentes.json').read_text())
    (ROOT/'propuesta-7a.json').write_text(json.dumps(project(c,s),ensure_ascii=False,indent=2)+'\n')

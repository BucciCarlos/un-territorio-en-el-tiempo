"""E17 — Asocia expresamente 6E:p1983 a scene:s20 (E16-D4) y alinea en 6G los títulos/fuentes de las unidades integradas en E15-I.
Edita solo las filas/objetos nombrados; conserva CRLF y formato. Idempotente. p1983 sigue retenido (6L grupo C)."""
import csv, io, json, sys
R='research/ampliacion-concurso/6G-direccion-narrativa/'
ev=json.load(open('frontend/public/data/narrative/eventos.json',encoding='utf8'))['events']
NEW={ # (paquete,id) -> (titulo, source_ids, escena or None)
 ('6E','p1983'):(ev['6E:p1983']['title'],['alonso-2018','fontana-1986','rodriguez-2024','ley-22847-1983','ley-22972-1983','dine-elecciones-1983','cn-disp-transitoria-1-1994','NAM'],'s20'),
 ('6D','h04-mayo'):(ev['6D:h04-mayo']['title'],['mayo-miembros','agn-nacional','acta-25-mayo-1810','circular-27-mayo-1810','mhn-catalogo'],None),
 ('6D','h28-dos-organizaciones'):(ev['6D:h28-dos-organizaciones']['title'],['agn-ba'],None),
 ('6D','h32-conquista'):(ev['6D:h32-conquista']['title'],['pehuenches-conicet','vezub-dejong-2019','ley-947-1878','navarro-floria-2002'],None),
 ('6C','virreinato-1776'):(ev['6C:virreinato-1776']['title'],['S08','S18','S11','rc-virreinato-1776','comadran-ruiz'],None),
 ('6C','mayo-1810-threshold'):(None,['S08'],None),
}
p=R+'matriz-consolidacion.csv'; raw=open(p,encoding='utf8',newline='').read()
lines=raw.split('\r\n'); out=[]; changed=0
for ln in lines:
    cells=next(csv.reader([ln])) if ln else []
    k=(cells[0],cells[1]) if len(cells)>1 else None
    if k in NEW:
        t,s,sc=NEW[k]
        n=list(cells)
        if t: n[2]=t
        n[4]=';'.join(s)
        if sc: n[6]=sc
        if n!=cells:
            b=io.StringIO(); csv.writer(b,lineterminator='').writerow(n); ln=b.getvalue(); changed+=1
    out.append(ln)
open(p,'w',encoding='utf8',newline='').write('\r\n'.join(out))
m=R+'cronologia-maestra.json'; raw=open(m,encoding='utf8').read(); j=json.loads(raw)
assert json.dumps(j,ensure_ascii=False,indent=2)+'\n'==raw
for s in j['scenes']+j.get('malvinasNestedScenes',[]):
    for r in s.get('eventRefs',[]):
        k=(r['package'],r['id'])
        if k in NEW and r['sourceIds']!=NEW[k][1]: r['sourceIds']=NEW[k][1]; changed+=1
s20=next(s for s in j['scenes'] if s['id']=='s20')
if not any(r['package']=='6E' and r['id']=='p1983' for r in s20['eventRefs']):
    i=[r['id'] for r in s20['eventRefs']].index('p1989')
    s20['eventRefs'].insert(i,{'package':'6E','id':'p1983','sourceIds':NEW[('6E','p1983')][1],'tier':'secondary'}); changed+=1
open(m,'w',encoding='utf8').write(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
print('cambios',changed)

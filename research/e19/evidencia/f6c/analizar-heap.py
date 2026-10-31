"""Cuenta documentos por rol y tamaño de subgrafos JSON propios. No calcula dominadores ni memoria retenida exclusiva."""
import json,sys,hashlib
from pathlib import Path
result=[]
for fn in sys.argv[1:]:
 p=Path(fn);d=json.loads(p.read_text());meta=d['snapshot']['meta'];nf=meta['node_fields'];ef=meta['edge_fields'];ns=len(nf);es=len(ef);nodes=d['nodes'];edges=d['edges'];strings=d['strings'];nt=meta['node_types'][0];et=meta['edge_types'][0];ni={k:nf.index(k)for k in nf};ei={k:ef.index(k)for k in ef};starts=[];offset=0
 for a in range(0,len(nodes),ns):starts.append(offset);offset+=nodes[a+ni['edge_count']]*es
 def name(a):return strings[nodes[a+ni['name']]]
 def own(a):
  for e in range(starts[a//ns],starts[a//ns]+nodes[a+ni['edge_count']]*es,es):
   kind=et[edges[e+ei['type']]];key=edges[e+ei['name_or_index']];target=edges[e+ei['to_node']]
   if kind=='property':yield strings[key],target
 def json_size(start):
  seen=set();stack=[start];size=0
  while stack:
   a=stack.pop()
   if a in seen:continue
   seen.add(a);size+=nodes[a+ni['self_size']]
   for e in range(starts[a//ns],starts[a//ns]+nodes[a+ni['edge_count']]*es,es):
    kind=et[edges[e+ei['type']]];key=edges[e+ei['name_or_index']];target=edges[e+ei['to_node']]
    if kind=='element' or kind=='property' and strings[key] not in ['__proto__','constructor'] or kind=='internal' and (strings[key] in ['elements','properties'] or nt[nodes[a+ni['type']]]=='array' and strings[key].isdigit()):
     stack.append(target)
  return {'bytesDeSubgrafoPropio':size,'nodos':len(seen)}
 docs=[]
 for a in range(0,len(nodes),ns):
  if nt[nodes[a+ni['type']]]!='object' or name(a)!='Object':continue
  props=dict(own(a))
  if 'role' in props and any(k in props for k in ['features','arcos','asentamientos','estados']):
   role=name(props['role']);doc={'rol':role,'heapNodeId':nodes[a+ni['id']],'campos':{}}
   for k in ['features','arcos','asentamientos','organizaciones','estados']:
    if k in props:doc['campos'][k]=json_size(props[k])
   docs.append(doc)
 result.append({'archivo':str(p),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'documentos':docs,'limite':'Tamaño aproximado de subgrafos de propiedades/elementos; puede incluir referencias compartidas. No es tamaño retenido exclusivo ni RAM nativa SVG. Snapshots temporales excluidos del repositorio.'})
print(json.dumps(result,indent=2))

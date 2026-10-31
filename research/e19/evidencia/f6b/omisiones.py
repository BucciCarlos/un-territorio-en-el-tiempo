import json,re,collections,subprocess
from pathlib import Path
O=Path(__file__).resolve().parent;R=O.parents[3];out=[]
for f in sorted((R/'frontend/tests').glob('e19-historia-*.test.ts')):
 period=f.name.removeprefix('e19-historia-').removesuffix('.test.ts');p=json.loads((R/f'research/e19/propuestas/{period}.json').read_text())
 baseline=subprocess.check_output(['git','show',f'HEAD:{f.relative_to(R)}'],cwd=R,text=True)
 for line,s in enumerate(baseline.splitlines(),1):
  m=re.search(r"\{ i: (\d+), noVerificable: '(.*?)' \}",s)
  if not m:continue
  i=int(m[1]);category='historica';action='Conservar omisión en el ensayo del motor y limitación explícita; no inventar punto, geometría o entidad.';covered=[]
  if period=='1914-2026' and i==20:category='obsoleta';action='Resolver: convertir en prueba ordinaria de los controles documentados/supresión y tramos1982 implementados en F6A.';covered=['frontend/tests/e19-f6a-regresiones.test.tsx','frontend/tests/e19-f6-anual.test.ts']
  if period=='1914-2026' and i in[24,36]:category='editorial';action='No esperar resultado cartográfico: cobertura en ensayos de composición/filtración pública. Puede eliminarse skip cambiando a aserción real de publicación o referenciar cobertura separada.';covered=['frontend/tests/e19-publico-territorios.test.ts','frontend/tests/e19-publico-visor.test.tsx','frontend/tests/publico-e7p3.test.tsx']
  if period=='1914-2026' and i in[25,32,33]:category='obsoleta';action='La representación requerida es TX/ficha o tabla, no geometría. Se puede convertir a prueba ordinaria de existencia y precisión documental en su subsistema, manteniendo prohibición de objeto espacial.'
  resuelta=not bool(re.search(rf'\{{ i: {i}, noVerificable:',f.read_text()))
  out.append(dict(estadoFinal='resuelta' if resuelta else 'pendiente_legitima',archivo=str(f.relative_to(R)),linea=line,indice=i,expectativa=p.get('expectativasPrueba',p.get('expectativasDePrueba'))[i],motivoActual=m[2],categoria=category,accionRecomendada=action,coberturaAlternativa=covered))
assert len(out)==15
result={'total':len(out),'categorias':dict(collections.Counter(r['categoria']for r in out)),'estadoFinal':dict(collections.Counter(r['estadoFinal']for r in out)),'nota':'Clasificación focal previa a cambiosF6B. Ninguna omisión técnica habilita inventar evidencia; obsoleta indica ensayo situado en subsistema equivocado o reparaciónF6A que ya cubre el comportamiento.','omisiones':out}
(O/'omisiones-15.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
md=['# Las15 omisiones heredadas','','No se ejecutaron nuevas pruebas desde este agente; estas filas proceden de los arrays COBERTURA de los ensayos actuales.','', '|Archivo / índice|Categoría|Motivo actual|Acción|','|---|---|---|---|']
for r in out:md.append('|'+f"{r['archivo']}:{r['linea']} #{r['indice']}|{r['categoria']} ({r['estadoFinal']})|{r['motivoActual']}|{r['accionRecomendada']}".replace('|','|')+'|')
(O/'omisiones-15.md').write_text('\n'.join(md)+'\n');print(result['categorias'])

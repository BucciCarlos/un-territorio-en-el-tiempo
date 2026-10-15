#!/usr/bin/env python3
"""Pruebas negativas en memoria; no mutan insumos ni dictámenes."""
import copy,csv,importlib.util,json,unittest,io
from pathlib import Path
P=Path(__file__).resolve().parents[1]; ROOT=P.parents[2]
spec=importlib.util.spec_from_file_location('validador6k',P/'scripts/validar_6k.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
g=json.loads((ROOT/'research/ampliacion-concurso/6G-direccion-narrativa/cronologia-maestra.json').read_text());SCENES=g['scenes']+g['malvinasNestedScenes'];GEO=json.loads((ROOT/'research/ampliacion-concurso/6I-georreferenciacion/escenas-geograficas.json').read_text())
ROWS=list(csv.DictReader(io.StringIO((P/'auditoria-escenas.csv').read_text())))
class Rechazos(unittest.TestCase):
 def mutate(self,key,value):
  rows=copy.deepcopy(ROWS);rows[0][key]=value
  with self.assertRaises(ValueError): v.validar_filas(rows,SCENES,GEO)
 def test_publicable(self): self.mutate('publicable','true')
 def test_aprobacion(self): self.mutate('aprobacion_humana','aprobada')
 def test_clase(self): self.mutate('clasificacion','aprobada')
 def test_prioridad(self): self.mutate('prioridad','sin_prioridad')
 def test_precision(self): self.mutate('clase_geografica_principal_6i','emplazamiento_comprobado')
 def test_destino(self): self.mutate('destinos_6i','punto_inventado')
 def test_referencia(self): self.mutate('referencias_eventos','6C:inventado')
 def test_fecha(self): self.mutate('fecha_6g','1527-05-09')
 def test_decision_vacia(self): self.mutate('decision_humana_propuesta','')
 def test_escena_duplicada(self): self.mutate('id','s02')
 def test_escena_faltante(self):
  with self.assertRaises(ValueError): v.validar_filas(ROWS[:-1],SCENES,GEO)
 def test_fuente_sin_ficha(self):
  s=json.loads((P/'trazabilidad-fuentes.json').read_text());s['fuentes'][0]['fichaDeclarada']=None
  with self.assertRaises(ValueError): v.validar_fuentes(s,SCENES)
 def test_lectura_promovida(self):
  s=json.loads((P/'trazabilidad-fuentes.json').read_text());s['fuentes'][0]['lecturaNueva6K']=True
  with self.assertRaises(ValueError): v.validar_fuentes(s,SCENES)
 def test_csv_modificacion_ajena(self):
  raw=list(csv.reader(io.StringIO((ROOT/'research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv').read_text())));fixed=list(csv.reader(io.StringIO((P/'fuentes-6C-reconstruidas.propuesta.csv').read_text())));fixed[1][5]='lectura_integral_inventada'
  with self.assertRaises(ValueError): v.validar_bibliografia(raw,fixed,json.loads((P/'incidencias-bibliograficas.json').read_text()))
 def test_registro_historico_modificado(self):
  t=json.loads((P/'trazabilidad-eventos.json').read_text());t['eventos'][0]['registroOriginal']['id']='inventado'
  with self.assertRaises(ValueError): v.validar_traza(t,SCENES)
if __name__=='__main__': unittest.main(verbosity=2)

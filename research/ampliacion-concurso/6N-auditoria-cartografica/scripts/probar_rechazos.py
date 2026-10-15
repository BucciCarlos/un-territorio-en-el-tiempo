#!/usr/bin/env python3
"""Pruebas en memoria; no toca insumos ni frontend."""
import copy,importlib.util,unittest
from pathlib import Path
P=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('v6n',P/'scripts/validar_6n.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
M=v.rows(P/'matriz-capas-historicas.csv');S={r['id'] for r in v.rows(P/'fuentes.csv')};O=v.load(P/'observaciones.json')
class Rechazos(unittest.TestCase):
 def mutate_matrix(self,id,key,value):
  m=copy.deepcopy(M);next(r for r in m if r['id']==id)[key]=value
  with self.assertRaises(ValueError):v.validar_matriz(m,S)
 def test_publicable(self):self.mutate_matrix('COL','publicable','true')
 def test_approved(self):self.mutate_matrix('COL','aprobacion_humana','aprobada')
 def test_missing_source(self):self.mutate_matrix('COL','fuente_candidata','inventada')
 def test_empty_precision(self):self.mutate_matrix('COL','precision','')
 def test_integration_yes(self):self.mutate_matrix('COL','integracion_inmediata','si')
 def test_1884_enabled(self):self.mutate_matrix('TN1884','integracion_inmediata','tecnica_existente_revision_pendiente')
 def test_indigenous_promoted(self):self.mutate_matrix('IND-PRE','integracion_inmediata','tras_preparacion_tecnica')
 def test_missing_period(self):
  with self.assertRaises(ValueError):v.validar_matriz(M[:-1],S)
 def test_missing_observation(self):
  d=copy.deepcopy(O);d['observaciones'].pop()
  with self.assertRaises(ValueError):v.validar_mejoras(d)
 def test_missing_cost(self):
  d=copy.deepcopy(O);d['observaciones'][0]['coste_estimado']=''
  with self.assertRaises(ValueError):v.validar_mejoras(d)
 def test_missing_evidence(self):
  d=copy.deepcopy(O);d['observaciones'][0]['evidencia']=''
  with self.assertRaises(ValueError):v.validar_mejoras(d)
 def test_missing_risk(self):
  d=copy.deepcopy(O);d['observaciones'][0]['riesgo']=''
  with self.assertRaises(ValueError):v.validar_mejoras(d)
 def test_priority(self):
  d=copy.deepcopy(O);d['observaciones'][0]['prioridad']='P9'
  with self.assertRaises(ValueError):v.validar_mejoras(d)
 def test_hgis_license_promoted(self):
  d=v.load(P/'recursos/hgis-provinces.json');d['data']['latestVersion']['termsOfUse']='https://creativecommons.org/licenses/by-sa/4.0/'
  with self.assertRaises(ValueError):v.validar_hgis([d])
 def test_feature_collection(self):self.assertFalse(v.sin_features({'type':'FeatureCollection','features':[]}))
 def test_feature_embedded(self):self.assertFalse(v.sin_features({'layers':[{'featureSet':{'features':[{'geometry':{'rings':[]}}]}}]}))
if __name__=='__main__':unittest.main(verbosity=2)

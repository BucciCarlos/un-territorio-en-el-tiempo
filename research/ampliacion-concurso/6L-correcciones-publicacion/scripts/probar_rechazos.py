#!/usr/bin/env python3
"""Casos negativos en memoria. No escribe aprobaciones ni toca los originales."""
import copy,importlib.util,json,unittest
from pathlib import Path
P=Path(__file__).resolve().parents[1];ROOT=P.parents[2]
spec=importlib.util.spec_from_file_location('v6l',P/'scripts/validar_6l.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
D=v.rd(P/'textos-corregidos.json');S=v.rd(ROOT/'frontend/public/data/narrative/story.json');R=v.rows(P/'planilla-aprobacion-humana.csv');SEL=v.rd(P/'seleccion-publica.propuesta.json')
class Rechazos(unittest.TestCase):
 def test_escena_faltante(self):
  d=copy.deepcopy(D);d['escenas'].pop()
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_escena_duplicada(self):
  d=copy.deepcopy(D);d['escenas'][0]['id']='s02'
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_publicable(self):
  d=copy.deepcopy(D);d['publicable']=True
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_approval(self):
  d=copy.deepcopy(D);d['escenas'][0]['publicationApproved']=True
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_original_alterado(self):
  d=copy.deepcopy(D);d['escenas'][1]['actual']['lead']='inventado'
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_s13_sustituida(self):
  d=copy.deepcopy(D);next(s for s in d['escenas'] if s['id']=='s13')['propuesto']={'lead':'sustituto'}
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_b_promovida(self):
  d=copy.deepcopy(D);d['escenas'][0]['grupo']='A'
  with self.assertRaises(ValueError):v.validar_escenas(d,S)
 def test_decision_inventada(self):
  r=copy.deepcopy(R);r[0]['decision_autor']='aprobado'
  with self.assertRaises(ValueError):v.validar_planilla(r)
 def test_responsable_inventado(self):
  r=copy.deepcopy(R);r[0]['responsable']='auditor'
  with self.assertRaises(ValueError):v.validar_planilla(r)
 def test_unidad_ausente(self):
  with self.assertRaises(ValueError):v.validar_planilla(R[:-1])
 def test_s04_resuelta_sin_fuente(self):
  r=copy.deepcopy(R);next(x for x in r if x['id']=='bib:S04')['grupo']='A'
  with self.assertRaises(ValueError):v.validar_planilla(r)
 def test_denegacion_default(self):self.assertFalse(v.admisible({'id':'s06','grupo':'A','bloqueo':False},SEL,None,'abc'))
 def test_aprobacion_padre_no_hijo(self):
  sel=copy.deepcopy(SEL);sel['escenasSeleccionadas']=['s06']
  self.assertFalse(v.admisible({'id':'6D:h04-mayo','grupo':'A','bloqueo':False},sel,{'id':'s06','sha256':'abc'},'abc'))
 def test_fecha_no_selecciona(self):self.assertFalse(v.admisible({'id':'6E:h1841','grupo':'A','bloqueo':False,'agregadoPorFecha':True},SEL,None,'abc'))
 def test_exclusion_no_flag(self):
  sel=copy.deepcopy(SEL);sel['escenasSeleccionadas']=['s13']
  self.assertFalse(v.admisible({'id':'s13','grupo':'A','bloqueo':False},sel,{'id':'s13','sha256':'abc'},'abc'))
 def test_hash_distinto(self):
  sel=copy.deepcopy(SEL);sel['escenasSeleccionadas']=['s06']
  self.assertFalse(v.admisible({'id':'s06','grupo':'A','bloqueo':False},sel,{'id':'s06','sha256':'viejo'},'nuevo'))
 def test_revisiones_ausentes(self):
  sel=copy.deepcopy(SEL);sel['escenasSeleccionadas']=['s06']
  self.assertFalse(v.admisible({'id':'s06','grupo':'A','bloqueo':False},sel,{'id':'s06','sha256':'abc','responsable':'ejemplo','fecha':'2026-10-15','version':'1','evidencia':'x'},'abc'))
 def test_grupo_b_denegado(self):
  sel=copy.deepcopy(SEL);sel['escenasSeleccionadas']=['s01']
  self.assertFalse(v.admisible({'id':'s01','grupo':'B','bloqueo':False},sel,{'id':'s01','sha256':'abc'},'abc'))
if __name__=='__main__':unittest.main(verbosity=2)

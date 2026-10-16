import copy
import csv
import io
import json
import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from inai import audit, coordinates, selected_quilmes, LAT, LON
from validar import load, validate, decimal_coordinate, integration_blockers
from proponer_7a import project

class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.c,self.s,self.o,self.f=[load(n) for n in ['catalogo-candidato.json','fuentes.json','evidencia/coordenadas-fuente.json','discrepancias-r2.json']]
    def errors(self):return validate(self.c,self.s,self.o,self.f)
    def test_catalog_integrity(self):self.assertEqual(self.errors(),[])
    def test_invented_or_shifted_point_rejected(self):
        self.c['records'][0]['geography']['decimal'][0]+=0.01;self.assertTrue(self.errors())
    def test_invalid_global_coordinate_rejected(self):
        self.c['records'][0]['geography']['decimal']=[-190,95];self.assertTrue(self.errors())
    def test_nan_rejected(self):
        self.c['records'][0]['geography']['decimal']=[float('nan'),-24];self.assertTrue(self.errors())
    def test_missing_original_rejected(self):
        self.c['records'][0]['geography']['original']=None;self.assertTrue(self.errors())
    def test_record_duplicate_rejected(self):
        self.c['records'].append(copy.deepcopy(self.c['records'][0]));self.assertTrue(self.errors())
    def test_point_duplicate_rejected(self):
        self.c['records'][1]['geography']['decimal']=self.c['records'][0]['geography']['decimal'];self.assertTrue(self.errors())
    def test_missing_bibliography_rejected(self):
        self.c['records'][0]['sourceIds']=[];self.assertTrue(self.errors())
    def test_missing_license_rejected(self):
        del self.s['sources'][0]['license'];self.assertTrue(self.errors())
    def test_false_license_verification_rejected(self):
        self.c['records'][0]['verification']['license']=True;self.assertTrue(self.errors())
    def test_future_source_date_rejected(self):
        self.s['sources'][0]['accessed']='2027-01-01';self.assertTrue(self.errors())
    def test_angular_precision_cannot_be_upgraded(self):
        self.c['records'][0]['geography']['sourceResolutionArcSeconds']=1;self.assertTrue(self.errors())
    def test_invented_metric_accuracy_rejected(self):
        self.c['records'][0]['geography']['uncertaintyMeters']=1000;self.assertTrue(self.errors())
    def test_sensitive_site_has_no_point(self):
        r=next(r for r in self.c['records'] if r['id']=='arroyo-seco-2')
        self.assertIsNone(r['geography']['decimal']);self.assertIsNone(r['geography']['original'])
        r['geography']['decimal']=[-60,-38];self.assertTrue(self.errors())
    def test_incomplete_record_rejected(self):
        del self.c['records'][0]['period'];self.assertTrue(self.errors())
    def test_community_cannot_become_ancient_site(self):
        r=next(r for r in self.c['records'] if r['category']=='D');r['category']='B';self.assertTrue(self.errors())
    def test_contemporary_dataset_date_required(self):
        r=next(r for r in self.c['records'] if r['category']=='D');r['period']['datasetDate']='1500-01-01';self.assertTrue(self.errors())
    def test_dates_have_explicit_scale_and_order(self):
        r=next(r for r in self.c['records'] if r['id']=='arroyo-seco-2');r['period']['intervals'][0]['end']=15000;self.assertTrue(self.errors())
    def test_unlicensed_coordinate_keeps_block(self):
        sm={s['id']:s for s in self.s['sources']}
        self.assertTrue(all(integration_blockers(r,sm) for r in self.c['records']))
    def test_r2_discrepancy_cannot_lose_block(self):
        self.c['records'][0]['integration']['blockers'].remove('R2-LIC-UNESCO');self.assertTrue(self.errors())
    def test_no_automatic_publication(self):
        self.c['records'][0]['publicable']=True;self.assertTrue(self.errors())
    def test_noncanonical_dms_requires_explicit_carry(self):
        with self.assertRaises(ValueError):decimal_coordinate({'format':'DMS','lat':'S47 8 60','lon':'W70 40 0'})
        self.assertEqual(decimal_coordinate({'format':'DMS','lat':'S47 8 60','lon':'W70 40 0'},True)[1],-47.15)
    def test_projection_stays_documentary_and_reproducible(self):
        pkg=project(self.c,self.s);self.assertEqual(pkg,load('propuesta-7a.json'))
        self.assertTrue(all(not p['sceneIds'] and all('coordinates' not in h for h in p['hypotheses']) for p in pkg['places']))
    def test_no_link_between_current_and_historical_quilmes(self):
        old=next(r for r in self.c['records'] if r['id']=='quilmes-asentamiento-historico')
        self.assertIsNone(old['geography']['observationId']);self.assertNotIn('inai-20240223',old['sourceIds'])

class InaiTests(unittest.TestCase):
    def row(self,lat='',lon='',**kw):return {LAT:lat,LON:lon,**kw}
    def test_only_decimal_fields_used(self):
        point,reason=coordinates(self.row(comunidad_latitud='-26° 0\' 0" S',comunidad_longitud='-66° 0\' 0" W',comunidad_provincia='Tucumán'))
        self.assertIsNone(point);self.assertEqual(reason,'sin_coordenadas')
    def test_nulls_partial_null_and_invalid_numbers(self):
        for lat,lon in [('', '-66'),('null','-66'),('-26',''),('abc','-66'),('Infinity','-66'),('-95','-66'),('-26','-200'),('-10','20')]:
            with self.subTest(lat=lat,lon=lon):self.assertIsNone(coordinates(self.row(lat,lon))[0])
    def test_coordinate_order(self):self.assertEqual(coordinates(self.row('-26.343906','-66.011780'))[0],(-66.011780,-26.343906))
    def test_wrong_schema_rejected(self):
        with self.assertRaises(ValueError):audit(b'lat,lon\n-26,-66\n')
    def test_26_columns_with_wrong_names_rejected(self):
        fields=load('inai/cobertura-20240223.json')['columns'];fields[2]='pueblo_nombre'
        with self.assertRaises(ValueError):audit((','.join(fields)+'\n').encode())
    def test_truncated_record_rejected(self):
        fields=load('inai/cobertura-20240223.json')['columns']
        with self.assertRaises(ValueError):audit((','.join(fields)+'\nuno,dos\n').encode())
    def fixture(self):
        fields=load('inai/cobertura-20240223.json')['columns'];stream=io.StringIO();writer=csv.DictWriter(stream,fieldnames=fields);writer.writeheader()
        base=dict.fromkeys(fields,'');base.update(comunidad_id='synthetic-1',comunidad_nombre='Comunidad sintética',comunidad_provincia='Provincia sintética',**self.row('-26.123','-66.456'))
        base['comunidad_latitud'] = "-26° 10' 0\" S"
        base['comunidad_longitud'] = "-66° 0' 0\" W"
        writer.writerow(base);writer.writerow(base);base.update(comunidad_id='synthetic-2',comunidad_nombre='Otra sintética');writer.writerow(base)
        base.update(comunidad_id='synthetic-3',**self.row());writer.writerow(base)
        return stream.getvalue().encode()
    def test_duplicates_and_shared_points_distinguished(self):
        result=audit(self.fixture());self.assertEqual(result['total'],4)
        self.assertEqual(result['duplicates']['identicalRowExtraCount'],1)
        self.assertEqual(result['duplicates']['repeatedIdExtraCount'],1)
        self.assertEqual(result['duplicates']['sharedPointGroups'],1)
        self.assertEqual(result['duplicates']['rowsAtSharedPoints'],3)
        self.assertEqual(result['coordinateStatus'],{'sin_coordenadas':1,'utilizables':3})
    def test_sexagesimal_truncation_count_is_not_substring_match(self):
        result=audit(self.fixture())
        self.assertEqual(result['sexagesimalAudit']['comunidad_latitud']['zeroMinutesAndSeconds'],0)
        self.assertEqual(result['sexagesimalAudit']['comunidad_longitud']['zeroMinutesAndSeconds'],4)
    def test_selected_quilmes_requires_verified_snapshot(self):
        with self.assertRaises(ValueError):selected_quilmes(self.fixture())
    def test_coverage_conservation(self):
        d=load('inai/cobertura-20240223.json');self.assertEqual(sum(d['coordinateStatus'].values()),d['total'])
        self.assertEqual(sum(p['total'] for p in d['provinces'].values()),d['total'])
        self.assertEqual(sum(p.get('utilizables',0) for p in d['provinces'].values()),1020)
        self.assertEqual(d['duplicates']['distinctUsablePoints']+d['duplicates']['sharedPointExtraCount'],1020)

if __name__=='__main__':unittest.main()

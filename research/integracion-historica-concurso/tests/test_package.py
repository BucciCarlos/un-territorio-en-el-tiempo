import json
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).parents[1]
PKG = ROOT / "paquete"

def load(name):
    return json.loads((PKG / name).read_text(encoding="utf-8"))

def validate_event(e, period_ids):
    errors = []
    if not e.get("publicationEligible") or e.get("gates", {}).get("publicationApproval") != "approved":
        errors.append("event-not-approved")
    if e["presentationEvent"].get("grandPeriodId") not in period_ids:
        errors.append("period-incompatible")
    if e["presentationEvent"].get("validation", {}).get("status") == "validated":
        errors.append("validation-falsely-promoted")
    return errors

def validate_layer(layer):
    errors = []
    if layer.get("historical") and layer.get("category") != "jurisdiccion_administrativa":
        errors.append("historical-category-invalid")
    if layer.get("historical") and (not layer.get("nominalJurisdictions") or layer.get("effectiveControlRepresented")):
        errors.append("historical-control-misrepresented")
    if layer.get("historical") and layer.get("publicActivation"):
        errors.append("historical-layer-not-approved")
    if layer.get("category") == "referencia_contemporanea" and layer.get("historical"):
        errors.append("contemporary-period-invalid")
    if layer.get("category") == "referencia_contemporanea" and not layer.get("attributionRequired"):
        errors.append("attribution-missing")
    return errors

class PackageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.events = load("events-review.json")
        cls.layers = load("layers.json")
        cls.periods = json.loads((ROOT / "inputs/periods-5h.json").read_text())
        cls.period_ids = {p["id"] for p in cls.periods}

    def test_fourteen_preserved_and_none_eligible(self):
        self.assertEqual(len(self.events), 14)
        self.assertEqual(sum(e["publicationEligible"] for e in self.events), 0)
        self.assertTrue(all(e["gates"]["editorialReview"] == "pending" for e in self.events))
        self.assertTrue(all(e["gates"]["historicalSpecialistReview"] == "pending" for e in self.events))
        self.assertTrue(all(e["gates"]["documentaryCorroboration"] == "corroborada" for e in self.events))
        self.assertTrue(all(e["gates"]["rightsAuthorization"] == "pending" for e in self.events))
        self.assertTrue(all(e["gates"]["cartographicAuthorization"] == "no_associated_cartography" for e in self.events))

    def test_salinas_remains_excluded_and_four_promoted_candidates_keep_flags(self):
        ids = {e["id"] for e in self.events}
        self.assertNotIn("salinas-grandes-1841", ids)
        excluded = json.loads((ROOT / "inputs/excluded-5h.json").read_text())
        self.assertEqual(len(excluded["excludedCandidates"]), 15)
        for event_id in ["alzamiento-diaguita-1630", "ley-947-1878", "ley-14037-1951", "ley-23775-1990"]:
            event = next(e for e in self.events if e["id"] == event_id)
            self.assertTrue(event["presentationEvent"]["provisional"])
            self.assertEqual(event["presentationEvent"]["validation"]["status"], "pending")

    def test_nc_nd_is_not_reproduction_or_transformation_permission(self):
        sources = json.loads((ROOT / "inputs/sources-5h.json").read_text())
        matches = [s for s in sources if "NC-ND" in json.dumps(s.get("editorial", {}).get("licenciaObra", {}))]
        self.assertTrue(matches)
        for source in matches:
            uses = source["editorial"]["usos"]
            self.assertEqual(uses["reproduccionTextoProtegido"], "no")
            self.assertEqual(uses["transformacionRedistribucionCartografia"], "no_aplica")

    def test_suplementary_events_rejected_without_approval(self):
        self.assertIn("event-not-approved", validate_event(self.events[0], self.period_ids))

    def test_period_mismatch_rejected(self):
        e = json.loads(json.dumps(self.events[0]))
        e["presentationEvent"]["grandPeriodId"] = "period-does-not-exist"
        self.assertIn("period-incompatible", validate_event(e, self.period_ids))

    def test_no_published_revalidation(self):
        self.assertFalse(any(e["presentationEvent"]["validation"]["status"] == "validated" for e in self.events))

    def test_historical_layer_requires_nominal_and_no_effective_control(self):
        layer = self.layers[0]
        self.assertTrue(layer["historical"] and layer["nominalJurisdictions"])
        self.assertFalse(layer["effectiveControlRepresented"] or layer["publicActivation"])

    def test_invalid_historical_activation_rejected(self):
        layer = json.loads(json.dumps(self.layers[0]))
        layer["publicActivation"] = True
        self.assertIn("historical-layer-not-approved", validate_layer(layer))

    def test_georef_is_contemporary_and_territories_separate(self):
        layer = self.layers[1]
        self.assertFalse(layer["historical"])
        self.assertEqual(layer["category"], "referencia_contemporanea")
        self.assertTrue(any("separate features" in x for x in layer["caveats"]))

    def test_missing_attribution_is_rejected(self):
        layer = json.loads(json.dumps(self.layers[1]))
        layer.pop("attributionRequired")
        self.assertIn("attribution-missing", validate_layer(layer))

    def test_invalid_historical_geojson_rejected_by_5g_validator(self):
        geo = json.loads((ROOT / "inputs/territorios-1884.geojson").read_text())
        del geo["features"][0]["properties"]["base_legal"]
        validator = ROOT.parents[1] / "research/cartografia-historica-3/scripts/validar_contrato.py"
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "invalid.geojson"
            path.write_text(json.dumps(geo), encoding="utf-8")
            result = subprocess.run(["python3", "-I", str(validator), str(path)], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("base_legal", result.stdout)

    def test_priority_is_review_order_not_approval(self):
        manifest = load("manifest.json")
        prioritized = [e for e in self.events if e["reviewPriority"] is not None]
        self.assertEqual(len(prioritized), 7)
        self.assertEqual(manifest["eventsPublicationEligible"], 0)
        self.assertTrue(all(not e["publicationEligible"] for e in prioritized))

if __name__ == "__main__":
    unittest.main()

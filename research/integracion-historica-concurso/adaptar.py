#!/usr/bin/env python3
"""Build an isolated 5D-shaped review package from frozen 5H/5G inputs."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).parent
INP = ROOT / "inputs"
OUT = ROOT / "paquete"
OUT.mkdir(exist_ok=True)

def read(name):
    return json.loads((INP / name).read_text(encoding="utf-8"))

events = read("events-5d-simulacion.json")
sources = read("sources-5h.json")
assert len(events) == 14
by_id = {e["id"]: e for e in events}
assert len(by_id) == len(events)

# This is a review ordering only. No event is eligible for publication.
priority = ["ordenanza-intendentes-1782", "pacto-pilar-1820", "tratado-cuadrilatero-1822",
            "acuerdo-san-nicolas-1852", "constitucion-1853", "ley-28-1862", "ley-1532-1884"]
priority = [x for x in priority if x in by_id]
rows = []
for e in events:
    editorial = e.get("editorial", {})
    rows.append({
        "id": e["id"], "title": e["title"], "actDate": e["actDate"],
        "grandPeriodId": e["grandPeriodId"], "presentationEvent": e,
        "gates": {
            "documentaryCorroboration": editorial.get("estadoEditorial", {}).get("corroboracionDocumental", "unknown"),
            "editorialReview": "pending", "historicalSpecialistReview": "pending",
            "cartographicAuthorization": "no_associated_cartography",
            "rightsAuthorization": "pending", "publicationApproval": "not_approved"
        },
        "integrationStatus": "review_candidate_only",
        "publicationEligible": False,
        "reviewPriority": priority.index(e["id"])+1 if e["id"] in priority else None
    })
(OUT / "events-review.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
(OUT / "sources-review.json").write_text(json.dumps(sources, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

# Preserve source geometry and segment provenance verbatim; catalog them as inactive layers.
layers = [
    {"id":"gobernaciones-nominales-1884", "file":"../inputs/territorios-1884.geojson", "status":"review_only_provisional",
     "category":"jurisdiccion_administrativa", "historical":True, "nominalJurisdictions":True,
     "effectiveControlRepresented":False, "recommendedScale":"national_only", "publicActivation":False,
     "provenanceSegments":"../inputs/segmentos-1884.geojson", "caveats":["Six of nine legal governorates only.","Most geometry is approximate from current cartography; segment verification is partial, Neuquén 0%.","Chubut 42/46 degree transcription discrepancy unresolved; ice boundary undemarcated."]},
    {"id":"provincias-actuales-georef", "file":"../inputs/provincias-georef.geojson", "status":"reference_only_pending_decision",
     "category":"referencia_contemporanea", "historical":False, "license":"CC BY 4.0", "attributionRequired":True,
     "modifiedNoticeRequired":True, "publicActivation":False,
     "caveats":["Contemporary reference only; never historical.","Province 94 territories remain separate features: mainland Tierra del Fuego, Malvinas, Georgias, Sandwich, Antarctica.","Territorial status and labeling need human/legal decision."]}
]
(OUT / "layers.json").write_text(json.dumps(layers, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

manifest = {"package":"fase6b-review-adapter", "sourcePhases":["5H","5G","5D"],
            "events":len(rows), "eventsPublicationEligible":0, "priorityReviewIds":priority,
            "excludedHistoricalLayers": ["OHM pre-1884 candidates (rejected or pending; not packaged)"],
            "inputSha256":{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(INP.iterdir()) if p.is_file()}}
(OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

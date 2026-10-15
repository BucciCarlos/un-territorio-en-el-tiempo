#!/usr/bin/env python3
"""Genera events.review.json, sources.review.json y periods.review.json (en research/contenido-editorial/)
y los valida con una réplica de las reglas del contrato 3A (frontend/src/domain/validate.ts).
Solo lee el frontend y data/; solo escribe en research/contenido-editorial/.

Uso: python3 research/contenido-editorial/scripts/build_review_package.py
"""
import copy
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(OUT, "..", ".."))
sys.path.insert(0, HERE)
from content_events import EVENTS
from content_periods import PERIODS
from content_sources import ACC, SOURCES

FRONT = os.path.join(ROOT, "frontend", "public", "data")
CATEGORIES = {"administrative_jurisdiction", "territorial_control", "cultural_presence", "claimed_or_disputed", "point_event"}
NATURES = {"legal_act", "treaty", "foundation", "military", "political", "other"}
KINDS = {"approximate_boundary", "imprecise_period", "conflicting_sources", "retrospective_reconstruction", "nominal_not_effective"}
RESTRICTED = [re.compile(p, re.I) for p in (r"anida", r"\bby-nc-nd\b", r"\bnc-nd\b", r"sin\s+obras?\s+derivadas?", r"no\s*derivatives?")]
PROJECT_LICENSE = {"name": "Texto del proyecto — licencia por definir", "status": "pending"}
VALIDATION_PENDING = {"status": "pending"}


def load(name):
    with open(os.path.join(FRONT, name), encoding="utf-8") as f:
        return json.load(f)


def write(name, obj):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def build():
    # fuentes
    sources = []
    for s in SOURCES:
        d = copy.deepcopy(s)
        d["accessedOn"] = ACC
        sources.append(d)
    # eventos
    events = []
    for e in EVENTS:
        d = copy.deepcopy(e)
        d["category"] = "point_event"
        d["license"] = PROJECT_LICENSE
        d["validation"] = VALIDATION_PENDING
        events.append(d)
    # períodos: se parte del paquete actual de 3A y se reemplazan solo los campos editoriales
    base = load("periods.json")
    periods = []
    for p in base:
        d = copy.deepcopy(p)
        e = PERIODS[p["id"]]
        d["summary"] = e["summary"]
        d["summaryStatus"] = "drafted" if e["summary"] else "pending"
        d["coverageNote"] = e["coverageNote"]
        d["sourceIds"] = e["sourceIds"]
        d["uncertainty"] = e["uncertainty"]
        d["license"] = PROJECT_LICENSE
        d["validation"] = VALIDATION_PENDING
        d["narrative"] = e["narrative"]
        d["eventIds"] = e["eventIds"]
        periods.append(d)
    return sources, events, periods


def validate(sources, events, periods):
    """Réplica de las reglas de validate.ts relevantes para eventos, períodos y fuentes + reglas editoriales propias."""
    errs, warns = [], []
    err = lambda w, m: errs.append(f"{w}: {m}")
    warn = lambda w, m: warns.append(f"{w}: {m}")
    base_sources = load("sources.json")
    src_ids = {s["id"] for s in base_sources} | {s["id"] for s in sources}
    period_ids = {p["id"] for p in load("periods.json")}
    ev_ids = [e["id"] for e in events]
    if len(set(ev_ids)) != len(ev_ids):
        err("events", "ids repetidos")
    if len({s["id"] for s in sources}) != len(sources):
        err("sources", "ids repetidos")
    if {s["id"] for s in sources} & {s["id"] for s in base_sources}:
        err("sources", "colisión con ids existentes en 3A")
    if not (10 <= len(events) <= 15):
        err("events", f"se pedían 10 a 15 acontecimientos y hay {len(events)}")

    blob = json.dumps([sources, events, periods], ensure_ascii=False)
    for p in RESTRICTED:
        if p.search(blob):
            err("restringidos", f"el paquete contiene un marcador restringido: {p.pattern}")
    if '"synthetic"' in blob:
        err("sinteticos", "marca synthetic en un paquete editorial")

    def check_uncertainty(w, u):
        if u["level"] != "low" and not (u.get("note") or "").strip():
            err(w, "incertidumbre no baja sin nota")
        for k in u["kinds"]:
            if k not in KINDS:
                err(w, f"kind inválido {k}")
        if "conflicting_sources" in u["kinds"] and len(u.get("conflictingSourceIds", [])) < 2:
            err(w, "conflicting_sources exige 2 fuentes")

    for s in sources:
        w = f"sources/{s['id']}"
        if not s["title"].strip() or not s["license"].get("name"):
            err(w, "sin título o licencia")
        if s["license"]["status"] == "verified" and not (s["license"].get("url") or s.get("url")):
            warn(w, "licencia verificada sin URL")
        if s["license"]["status"] == "restricted":
            err(w, "licencia restringida")
        if s["evidence"] not in {"primary_document", "academic", "secondary", "institutional", "unverified"}:
            err(w, "evidencia inválida")
        if "editorial" not in s or "lectura" not in s["editorial"]:
            err(w, "falta declarar qué se leyó")
        if not s.get("url"):
            warn(w, "sin URL")

    used = set()
    for e in events:
        w = f"events/{e['id']}"
        ed = e["editorial"]
        if e["category"] != "point_event":
            err(w, "categoría")
        if e["nature"] not in NATURES:
            err(w, "nature inválida")
        if e["actDate"]["year"] is None:
            err(w, "sin año")
        if not e["periodIds"]:
            err(w, "sin período")
        for pid in e["periodIds"]:
            if pid not in period_ids:
                err(w, f"período inexistente {pid}")
        if not e["sourceIds"]:
            err(w, "sin fuentes")
        for sid in e["sourceIds"]:
            used.add(sid)
            if sid not in src_ids:
                err(w, f"fuente inexistente {sid}")
        listed = {f["sourceId"] for f in ed["fuentes"]}
        if set(e["sourceIds"]) != listed:
            err(w, f"sourceIds y editorial.fuentes no coinciden: {set(e['sourceIds']) ^ listed}")
        for f in ed["fuentes"]:
            if not f.get("locator") or not f.get("soporta"):
                err(w, "fuente sin localizador o sin lo que respalda")
        if ed["fuentePrincipal"]["sourceId"] not in e["sourceIds"]:
            err(w, "fuente principal fuera de sourceIds")
        check_uncertainty(w, e["uncertainty"])
        if e["location"]["status"] != "unlocated" or not e["location"].get("reason"):
            err(w, "toda ubicación debe ser «unlocated» con motivo (no se inventan coordenadas)")
        if ed["ubicacion"]["coordenadas"] is not None:
            err(w, "coordenadas presentes")
        if e["validation"]["status"] == "validated":
            err(w, "no puede estar validado sin revisión humana")
        if ed["estado"] not in {"solida", "condicionada"}:
            err(w, "estado editorial inválido")
        if not ed["revisionHumana"]:
            err(w, "sin tareas de revisión humana")
        if "ninguna capa ni geometría" not in ed["asociacionConCapas"]:
            err(w, "debe declarar que no se asocia a geometrías")
        for k in ("explicacionAmpliada", "actores", "fechas", "queNoPermiteConcluir", "tipoEvidencia", "categoriaHecho"):
            if not ed.get(k):
                err(w, f"falta {k}")
        if "acto" not in ed["fechas"] and "intervalo" not in ed["fechas"]:
            err(w, "sin fecha del acto ni intervalo documentado")
        for kf, v in ed["fechas"].items():
            if v["estado"] is None:
                err(w, f"fecha {kf} sin estado")
        if len(e["summary"]) > 340:
            warn(w, f"resumen largo ({len(e['summary'])} caracteres)")
        if e["uncertainty"]["level"] == "low" and ed["estado"] == "condicionada":
            warn(w, "condicionada con incertidumbre baja")
    for s in sources:
        if s["id"] not in used and s["id"] not in {sid for p in periods for sid in p["sourceIds"]}:
            warn(f"sources/{s['id']}", "no la usa ningún acontecimiento ni período")

    ev_by_id = {e["id"]: e for e in events}
    for p in periods:
        w = f"periods/{p['id']}"
        check_uncertainty(w, p["uncertainty"])
        if p["summary"] is None and p["summaryStatus"] != "pending":
            err(w, "resumen vacío con estado distinto de pending")
        if p["summary"] is not None and not p["sourceIds"]:
            err(w, "resumen sin fuentes")
        if p["summaryStatus"] == "validated":
            err(w, "no validado")
        for sid in p["sourceIds"]:
            if sid not in src_ids:
                err(w, f"fuente inexistente {sid}")
        n = p["narrative"]
        for k in ("queMuestraLaFuente", "queNoPermiteConcluir"):
            if not (n.get(k) or "").strip():
                err(w, f"narrativa sin {k}")
        if p["summary"] is not None and not (n.get("contexto") or "").strip():
            err(w, "resumen sin contexto")
        for eid in p["eventIds"]:
            if eid not in ev_by_id or p["id"] not in ev_by_id[eid]["periodIds"]:
                err(w, f"eventId {eid} inconsistente")
        for e in events:
            if p["id"] in e["periodIds"] and e["id"] not in p["eventIds"]:
                err(w, f"falta listar el acontecimiento {e['id']}")
        if re.search(r"(?i)territorio vac[ií]o|tierras? vac[ií]as?|desierto vac[ií]o|espacio vac[ií]o", json.dumps(p, ensure_ascii=False)):
            err(w, "usa «vacío» para referirse a un espacio")
    # conjunto del paquete
    if re.search(r"(?i)territorio vac[ií]o|tierras? vac[ií]as?|desierto vac[ií]o|espacio vac[ií]o", blob):
        err("global", "aparece «vacío» aplicado a un espacio")
    if sum(1 for e in events if e["editorial"]["estado"] == "solida") < 5:
        err("global", "muy pocos acontecimientos sólidos")
    return errs, warns


def main():
    sources, events, periods = build()
    errs, warns = validate(sources, events, periods)
    for w in warns:
        print("AVISO", w)
    for e in errs:
        print("ERROR", e)
    if errs:
        sys.exit(1)
    write("sources.review.json", sources)
    write("events.review.json", events)
    write("periods.review.json", periods)
    print(f"OK: {len(sources)} fuentes, {len(events)} acontecimientos, {len(periods)} períodos; avisos: {len(warns)}")


if __name__ == "__main__":
    main()

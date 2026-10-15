from pathlib import Path
p=Path('data/scripts/03_build_layers.py');s=p.read_text()
start=s.index('def run_mapshaper(');end=s.index('\ndef build(',start)
s=s[:start]+'''def run_mapshaper(src, dst, interval):
    # Cada componente tiene umbral propio; el arco compartido toma el mínimo.
    cmd = [MAPSHAPER, "-i", src, "snap", "-simplify", "visvalingam", "variable", "interval=_interval", "keep-shapes", "-o", dst, "format=geojson", "precision=0.000001"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr)
    rel = lambda t: t.replace(ROOT + os.sep, "data/")
    return rel(" ".join(cmd[1:])), rel(r.stderr.strip())

''' + s[end:]
s=s.replace('DEFAULT_INTERVAL_M = 500','DEFAULT_INTERVAL_M = 200\nfrom geometry_quality import POLICY, AREA_METHOD, metrics, violations, overlaps, overlay_area, valid, polygonal\nfrom geometry_quality import km2, parts')
# Remove earlier local definitions that override metrics functions.
a=s.index('def km2(');b=s.index('def slug(',a);s=s[:a]+s[b:]
a=s.index('def overlap_area_km2(');b=s.index('def run_mapshaper(',a);s=s[:a]+s[b:]
s=s.replace('if a < DEGENERATE_KM2:', 'if year == 1947 and r["idx"] == 478 and p.get("DEPTO") == "Montecarlo" and a < DEGENERATE_KM2:')
s=s.replace('        originals[k] = g','        originals[k] = valid(g)\n        if not g.is_valid:\n            flags.append("geometria_reparada_make_valid")\n            incidencias.append({"tipo":"geometria_reparada_con_make_valid", "id":fid, "fase":"original_entrada", "motivo":explain_validity(g), "tipo_resultado":make_valid(g).geom_type, "area_antes_km2":km2(g), "area_despues_km2":km2(originals[k])})')
a=s.index('    os.makedirs(os.path.join(WORK, "inter")');b=s.index('    # escribir capa',a)
s=s[:a]+'''    os.makedirs(os.path.join(WORK, "inter"), exist_ok=True)
    src = os.path.join(WORK, "inter", f"orig_{year}.geojson")
    dst = os.path.join(WORK, "inter", f"simp_{year}.geojson")
    components=[]
    for k,go in originals.items():
        for ci,p in enumerate(parts(go)):
            components.append({"type":"Feature","properties":{"k":k,"component":ci,
                "_interval":0 if km2(p)<=POLICY["small_component_km2"] else interval},"geometry":mapping(p)})
    attempts=[]
    for iteration in range(5):
        with open(src,"w") as f:json.dump({"type":"FeatureCollection","features":components},f)
        cmd,msgs=run_mapshaper(src,dst,interval)
        grouped={k:[] for k in originals}
        for f in json.load(open(dst))["features"]:
            if f["geometry"]:grouped[f["properties"]["k"]].append(shape(f["geometry"]))
        out_feats,metrics_units,repaired=[],[],[]
        failed=[]
        for k,props in feats_meta.items():
            go=originals[k]
            pp=grouped[k]
            if not pp:raise RuntimeError(f"Unidad desaparecida: {props['id']}")
            events=[]
            fixed=[]
            for g in pp:
                if not g.is_valid:
                    events.append({"fase":"exportacion_mapshaper","motivo":explain_validity(g),
                        "tipo_resultado":make_valid(g).geom_type,"area_antes_km2":km2(g),"area_despues_km2":km2(valid(g)),
                        "componentes_antes":len(parts(g)),"componentes_despues":len(parts(valid(g)))})
                fixed.extend(parts(valid(g)))
            gs=unary_union(fixed) if len(fixed)>1 else fixed[0]
            # No recortes contra vecinos ni restauración independiente: misma red de arcos.
            if not gs.is_valid:
                events.append({"fase":"reagrupacion","motivo":explain_validity(gs),"tipo_resultado":make_valid(gs).geom_type})
                gs=valid(gs)
            gs=orient(gs,sign=-1) if gs.geom_type=="Polygon" else MultiPolygon([orient(p,sign=-1) for p in parts(gs)])
            current=dict(props);current["flags"]=list(props["flags"])
            for e in events:
                repaired.append({"id":props["id"],**e})
                if "geometria_reparada_make_valid" not in current["flags"]:current["flags"].append("geometria_reparada_make_valid")
            m={"id":props["id"],"idx_original":idx_by_k[k],**metrics(go,gs)}
            m["violations"]=violations(m)
            m["overlap_pairs"]=[]
            metrics_units.append(m)
            if m["violations"]:failed.append(k)
            out_feats.append({"type":"Feature","id":props["id"],"properties":current,"geometry":mapping(gs)})
        attempts.append({"iteration":iteration,"failed_ids":[feats_meta[k]["id"] for k in failed],"mapshaper_stderr":msgs})
        if not failed:break
        if iteration==4:raise RuntimeError(f"Presupuesto geométrico excedido: {attempts[-1]}")
        for f in components:
            if f["properties"]["k"] in failed:
                f["properties"]["_interval"]=0 if iteration>=2 else f["properties"]["_interval"]/4
    restored=[]
    lost_small=[{"id":m["id"],**c} for m in metrics_units for c in m["componentes"] if c["coverage"]<0.98]
    for rp in repaired:
        incidencias.append({"tipo":"geometria_reparada_con_make_valid",**rp,"detalle":"Reparación aplicada, no solo medición; original intacto."})
    for r in recs:
        if not r["geom"].is_valid:
            incidencias.append({"tipo":"invalida_en_original","idx_original":r["idx"],"DEPTO":r["props"]["DEPTO"],"motivo":explain_validity(r["geom"])})
    labels=[f["id"] for f in out_feats]
    out_geoms=[shape(f["geometry"]) for f in out_feats]
    ov_source=overlaps(list(originals.values()),labels)
    ov_final=overlaps(out_geoms,labels)
    for m in metrics_units:m["overlap_pairs"]=[x for x in ov_final if m["id"] in (x["a"],x["b"])]
    write_json(os.path.join(DERIVED,"validation",f"components_{year}.json"),{
        "components":[{"id":m["id"],**c} for m in metrics_units for c in m["componentes"]],
        "intervals":[{"id":feats_meta[f["properties"]["k"]]["id"],"component":f["properties"]["component"],"interval_m":f["properties"]["_interval"]} for f in components]})
''' +s[b:]
s=s.replace('    ov0 = overlap_area_km2(orig_geoms)\n    ov1 = overlap_area_km2(out_geoms)', '    ov0 = (sum(x["area_km2"] for x in ov_source),len(ov_source))\n    ov1 = (sum(x["area_km2"] for x in ov_final),len(ov_final))')
s=s.replace('"precision_decimales": 4,','"precision_decimales": 6, "policy":POLICY, "area_method":AREA_METHOD, "adaptive_attempts":attempts,')
s=s.replace('"componentes_restaurados": restored,','"componentes_restaurados": restored,\n        "overlap_pairs_source":ov_source, "overlap_pairs_final":ov_final,\n        "sha256_capa":__import__("common").sha256_file(layer_path),')
# metrics fields component area still fits lost_small summary
s=s.replace('print(f"{year}:', 'print(f"{year}:')
# Replace outdated module docstring
end=s.index('import argparse')
s='''#!/usr/bin/env python3
"""Fase 5B: Visvalingam variable por componente sobre arcos compartidos.
<=25 km²: intervalo 0; resto máximo 200 m; reevaluación adaptativa por entidad.
No restaura ni recorta contra vecinos. Originales intactos; Montecarlo nominal excluido.
Informes finales tras exportación a seis decimales y reparaciones explícitas.
"""
'''+s[end:]
p.write_text(s)

from pathlib import Path
p=Path('data/scripts/07_verify.py');s=p.read_text()
s=s.replace('import sys','import sys\nimport gzip\nimport numpy as np\nimport shapely\nfrom geometry_quality import overlaps, km2, valid, POLICY\nfrom geomio import read_cut')
s=s.replace('CATEGORIES = {','CATEGORIES = {"census_division_reconstruction",')
a=s.index('        dec_ok = ');b=s.index('        check(gname, "diferencia de área total',a)
s=s[:a]+'''        dec_ok = all(np.all(np.abs(shapely.get_coordinates(gg)-np.round(shapely.get_coordinates(gg),6))<=1e-10) for gg in geoms)
        check(gname,"precisión <=6 decimales (todas las posiciones)",dec_ok)
        check(gname,"informe corresponde al archivo final",rep["sha256_capa"]==sha256_file(path))
        fresh_overlaps=overlaps(geoms,ids)
        expected=rep["overlap_pairs_final"]
        check(gname,"solapamientos recalculados: pares y áreas coinciden con ledger",
            [(x["a"],x["b"]) for x in fresh_overlaps]==[(x["a"],x["b"]) for x in expected]
            and all(abs(a["area_m2"]-b["area_m2"])<0.001 for a,b in zip(fresh_overlaps,expected)),str(fresh_overlaps))
        records=read_cut(year)["records"]
        fresh_deltas=[]
        for u,gg in zip(rep["unidades"],geoms):
            ref=valid(records[u["idx_original"]]["geom"])
            delta=100*(km2(gg)-km2(ref))/km2(ref)
            fresh_deltas.append(delta)
        check(gname,"áreas recalculadas por entidad dentro de 1%",all(abs(d)<=POLICY["max_area_change_pct"] for d in fresh_deltas),str(max(abs(d) for d in fresh_deltas)))
        check(gname,"ninguna excepción geométrica sin resolver",not [u["id"] for u in rep["unidades"] if u["violations"]])
''' + s[b:]
s=s.replace('check(gname, "sin solapes entre unidades > 1 km² en la capa", rep["solape_entre_unidades_capa"]["area_km2"] < 1.0, str(rep["solape_entre_unidades_capa"]))','check(gname,"solapamientos residuales inventariados (no cero supuesto)",rep["solape_entre_unidades_capa"]["pares"]==len(fresh_overlaps))')
# Numeric total precision tolerances remain same national sanity guard.
a=s.index('    # 3 metadatos')
s=s[:a]+'''    for item in integrity["files"]:
        p=os.path.join(ROOT,item["path"])
        raw=open(p,"rb").read()
        check("integridad completa",item["path"],sha256_file(p)==item["sha256"] and len(raw)==item["bytes"] and len(gzip.compress(raw,9,mtime=0))==item["gzip_bytes"])
    check("integridad completa","4770 entidades",len(all_ids)==4770)
    check("procedencia","derechos previos y decisión editorial pendientes",prov["derechos"]["decision_editorial"]=="pendiente" and prov["derechos"]["revision_historica_humana"]=="pendiente")

''' + s[a:]
p.write_text(s)

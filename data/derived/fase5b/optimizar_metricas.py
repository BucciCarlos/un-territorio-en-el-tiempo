from pathlib import Path
p=Path('data/scripts/geometry_quality.py');s=p.read_text()
a=s.index('def metrics(')
s=s[:a]+'''def distances_to_boundary(coords,g):
    lines=[]
    for p in parts(g):
        for ring in [p.exterior,*p.interiors]:
            c=np.asarray(ring.coords)
            lines.extend(shapely.linestrings(np.stack([c[:-1],c[1:]],axis=1)))
    lines=np.asarray(lines,dtype=object)
    points=shapely.points(coords)
    nearest=STRtree(lines).nearest(points)
    return shapely.distance(points,lines[nearest])

''' + s[a:]
s=s.replace('forward=float(np.max(shapely.distance(sample,g.boundary)))','forward=float(np.max(distances_to_boundary(coords[::stride],g)))')
s=s.replace('back=float(np.max(shapely.distance(shapely.points(shapely.get_coordinates(g.boundary)),ref.boundary)))','back=float(np.max(distances_to_boundary(shapely.get_coordinates(g.boundary),ref)))')
s=s.replace("'precision_decimals':6,", "'precision_decimals':6,'max_sampled_displacement_m':500.0,")
s=s.replace("    return v\n", "    if m.get('sampled_boundary_displacement_upper_scale_m',0)>500:v.append('sampled_displacement')\n    return v\n")
p.write_text(s)
p=Path('data/scripts/03_build_layers.py');s=p.read_text().replace('    for iteration in range(5):','    for iteration in range(5):\n        print(f"{year}: ensayo adaptativo {iteration}",flush=True)')
s=s.replace('    restored=[]','    restored=[]')
s=s.replace('"min_restaurar_km2": MIN_RESTORE_KM2,','"restauracion_independiente": False,')
p.write_text(s)
p=Path('data/requirements.txt');s=p.read_text();s+='numpy==2.5.4\n' if 'numpy==' not in s else '';p.write_text(s)

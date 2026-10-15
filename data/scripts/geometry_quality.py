"""Métricas Fase 5B: overlays lineales lon/lat; área igual densificada.
No usa el área geodésica de una cinta GEOS como sustituto de su área planar.
"""
import numpy as np
import shapely
from pyproj import Geod, Transformer
from shapely.geometry import Polygon, MultiPolygon
from shapely.geometry.polygon import orient
from shapely.ops import transform
from shapely.strtree import STRtree
from shapely.validation import make_valid
GEOD=Geod(ellps='WGS84')
CEA=Transformer.from_crs(4326,6933,always_xy=True)
AREA_METHOD='GEOS segmentos lon/lat; densificación 0.001 grados; EPSG:6933; solo polígonos'
POLICY={'max_area_change_pct':1.0,'max_symmetric_difference_pct':2.0,'min_component_coverage':0.98,
        'component_noise_m2':1.0,'small_component_km2':25.0,'max_interval_m':200,
        'precision_decimals':6,'max_sampled_displacement_m':500.0,'max_small_boundary_m':2.0,'overlap_reporting_m2':1.0}
def parts(g):
    if g is None or g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    if hasattr(g,'geoms'):return [p for child in g.geoms for p in parts(child)]
    return []
def polygonal(g):
    pp=parts(g)
    if not pp:return Polygon()
    return pp[0] if len(pp)==1 else MultiPolygon(pp)
def valid(g):return polygonal(make_valid(g)) if not g.is_valid else g
def km2(g):return sum(abs(GEOD.geometry_area_perimeter(orient(p,sign=1))[0]) for p in parts(g))/1e6
def overlay_area(g):
    return sum(transform(CEA.transform,shapely.segmentize(p,0.001)).area for p in parts(g))/1e6

def overlaps(geoms,labels):
    tree=STRtree(geoms); out=[]
    for i,g in enumerate(geoms):
        for jj in tree.query(g,predicate='intersects'):
            j=int(jj)
            if j<=i:continue
            inter=g.intersection(geoms[j])
            if inter.area<=1e-15:continue
            a=overlay_area(inter)
            if a*1e6>1:
                out.append({'a':labels[i],'b':labels[j],'area_km2':a,'area_m2':a*1e6,
                    'bbox':list(inter.bounds),'point':list(inter.representative_point().coords)[0]})
    return sorted(out,key=lambda x:(x['a'],x['b']))

def distances_to_boundary(coords,g):
    lines=[]
    for p in parts(g):
        for ring in [p.exterior,*p.interiors]:
            c=np.asarray(ring.coords)
            lines.extend(shapely.linestrings(np.stack([c[:-1],c[1:]],axis=1)))
    lines=np.asarray(lines,dtype=object)
    points=shapely.points(coords)
    nearest=STRtree(lines).nearest(points)
    return shapely.distance(points,lines[nearest])

def metrics(ref,g):
    a0,a1=km2(ref),km2(g)
    # Las áreas de diferencias usan el mismo modelo de aristas que GEOS.
    planar0=overlay_area(ref)
    lost=overlay_area(ref.difference(g));added=overlay_area(g.difference(ref))
    comps=[]
    for i,p in enumerate(parts(ref)):
        a=overlay_area(p);retained=max(0.0,min(1.0,1-overlay_area(p.difference(g))/a)) if a else 1.0
        comps.append({'component':i,'area_km2':a,'coverage':retained,'bbox':list(p.bounds),
                      'point':list(p.representative_point().coords)[0],
                      'status':'noise_below_1m2' if a<1e-6 else ('retained' if retained>=0.98 else 'lost_or_deformed')})
    result={'area_original_km2':a0,'area_capa_km2':a1,'dif_absoluta_km2':a1-a0,
        'dif_pct':100*(a1-a0)/a0 if a0 else None,
        'lost_km2':lost,'added_km2':added,'symmetric_difference_pct':100*(lost+added)/planar0 if planar0 else 0,
        'source_coverage':1-lost/planar0 if planar0 else 1,
        'componentes_original':len(parts(ref)),'componentes_capa':len(parts(g)),
        'componentes':comps,'valid':g.is_valid,'vertices_original':int(shapely.get_num_coordinates(ref)),
        'vertices_capa':int(shapely.get_num_coordinates(g))}
    # Distancia en LAEA local para unidades pequeñas; no usar EPSG:6933 como distancia.
    if a0<=25:
        c=ref.centroid
        tr=Transformer.from_crs(4326,f'+proj=laea +lat_0={c.y} +lon_0={c.x} +datum=WGS84 +units=m',always_xy=True)
        result['boundary_hausdorff_local_m']=transform(tr.transform,ref.boundary).hausdorff_distance(transform(tr.transform,g.boundary))
    else:
        # Cota de distancia: Hausdorff de los vértices muestreados a líneas completas,
        # en grados por 111700 m/grado; diagnóstico, no máximo garantizado del borde.
        coords=shapely.get_coordinates(ref.boundary); stride=max(1,len(coords)//200)
        sample=shapely.points(coords[::stride])
        forward=float(np.max(distances_to_boundary(coords[::stride],g)))
        back=float(np.max(distances_to_boundary(shapely.get_coordinates(g.boundary),ref)))
        result['sampled_boundary_displacement_upper_scale_m']=max(forward,back)*111700
        result['displacement_method']='muestra <=~200 vértices fuente + todos los de salida a límites completos; grados *111700; no máximo continuo'
    return result

def violations(m):
    v=[]
    if abs(m['dif_pct'])>POLICY['max_area_change_pct']:v.append('area')
    if m['symmetric_difference_pct']>POLICY['max_symmetric_difference_pct']:v.append('shape')
    if any(c['area_km2']>=1e-6 and c['coverage']<0.98 for c in m['componentes']):v.append('component')
    if m.get('boundary_hausdorff_local_m',0)>2:v.append('small_boundary')
    if m.get('sampled_boundary_displacement_upper_scale_m',0)>500:v.append('sampled_displacement')
    return v

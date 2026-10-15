"""Distingue huecos nuevos de deriva de bordes de huecos ya presentes en la fuente."""
from pyproj import Transformer
from shapely.geometry import Polygon
from shapely.ops import transform
from geometry_quality import parts,overlay_area
HOLE_POLICY={'reporting_m2':1,'existing_hole_mutual_coverage':0.98,
             'max_existing_hole_symmetric_difference_pct':2,'max_existing_hole_boundary_m':2}

def classify_holes(u0,u1):
    source=[];source_report=[]
    for p in parts(u0):
        for ring in p.interiors:
            h=Polygon(ring);area=overlay_area(h)
            if area>=1e-6:source.append((h,area))
            if area>0.01:source_report.append({'area_km2':area,'filled_km2':overlay_area(h.intersection(u1)),'bbox':list(h.bounds)})
    new=[];transformed=[]
    for p in parts(u1):
        for ring in p.interiors:
            h=Polygon(ring);loss=overlay_area(h.intersection(u0))
            if loss<=1e-6:continue
            area=overlay_area(h);matched=None
            for original,oa in source:
                if not h.intersects(original):continue
                inter=overlay_area(h.intersection(original))
                if inter/area>=0.98 and inter/oa>=0.98:
                    c=original.centroid
                    tr=Transformer.from_crs(4326,f'+proj=laea +lat_0={c.y} +lon_0={c.x} +datum=WGS84 +units=m',always_xy=True)
                    shift=transform(tr.transform,h.boundary).hausdorff_distance(transform(tr.transform,original.boundary))
                    sym=overlay_area(h.symmetric_difference(original))
                    matched={'source_hole_area_km2':oa,'final_hole_area_km2':area,
                        'expanded_into_source_coverage_km2':loss,'filled_source_void_km2':overlay_area(original.difference(h)),
                        'symmetric_difference_pct':100*sym/oa,'boundary_hausdorff_local_m':shift,
                        'bbox':list(h.bounds),'classification':'existing_hole_boundary_drift',
                        'accepted':100*sym/oa<=2 and shift<=2}
                    break
            if matched:transformed.append(matched)
            else:new.append({'area_km2':loss,'bbox':list(h.bounds),'classification':'new_or_substantially_changed_closed_hole'})
    return new,source_report,transformed

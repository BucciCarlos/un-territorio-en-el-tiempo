import type { GeoProjection } from 'd3-geo';
import type { Feature, Polygon, MultiPolygon, Position } from 'geojson';

/** Generalización de PANTALLA para el visor, nunca fuente ni exportación histórica.
 * Conserva cada entidad y su componente mayor. Omite componentes de multipolígonos
 * menores de 6 px o 36 px² de la proyección base; el mapa físico ya ofrece el contexto costero.
 * La escala del gesto transforma este dibujo estable: no vuelve a procesar la fuente.
 */
export const DISPLAY_TOLERANCE = 1;
export const MIN_COMPONENT_SPAN = 6;
export const MIN_COMPONENT_AREA = 36;
export function territorialDisplay(feature: Feature, projection: GeoProjection): Feature {
  const g = feature.geometry;
  if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') return feature;
  const simplify = (ring: Position[]): Position[] => {
    if (ring.length < 6) return ring;
    const points = ring.map(p => projection(p as [number, number]));
    if (points.some(p => !p || !p.every(Number.isFinite))) return ring;
    const keep = new Set([0, ring.length - 1]), stack = [[0, ring.length - 1]];
    while (stack.length) {
      const [a,b] = stack.pop()!;
      const [ax,ay] = points[a!]!, [bx,by] = points[b!]!;
      const dx=bx-ax,dy=by-ay,den=dx*dx+dy*dy;
      let error=DISPLAY_TOLERANCE**2, at=-1;
      for(let i=a!+1;i<b!;i++) {
        const [x,y]=points[i]!, t=den?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/den)):0;
        const d=(x-ax-t*dx)**2+(y-ay-t*dy)**2;
        if(d>error){error=d;at=i;}
      }
      if(at>=0){keep.add(at);stack.push([a!,at],[at,b!]);}
    }
    const result=[...keep].sort((a,b)=>a-b).map(i=>ring[i]!);
    return result.length>=4?result:ring;
  };
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const dimensions = polys.map(poly => {
    const points=poly[0]!.map(p=>projection(p as [number,number])).filter((p):p is [number,number]=>!!p&&p.every(Number.isFinite));
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const [x,y]of points){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
    let area=0;
    for(let i=1;i<points.length;i++)area+=points[i-1]![0]*points[i]![1]-points[i]![0]*points[i-1]![1];
    return {width:maxX-minX,height:maxY-minY,area:Math.abs(area/2)};
  });
  let largest=0;
  for(let i=1;i<dimensions.length;i++)if(dimensions[i]!.width*dimensions[i]!.height>dimensions[largest]!.width*dimensions[largest]!.height)largest=i;
  const coordinates=polys.filter((_,i)=>i===largest||(Math.max(dimensions[i]!.width,dimensions[i]!.height)>=MIN_COMPONENT_SPAN&&dimensions[i]!.area>=MIN_COMPONENT_AREA)).map(poly=>poly.map(simplify));
  const geometry: Polygon | MultiPolygon = g.type==='Polygon' ? {...g,coordinates:coordinates[0]!} : {...g,coordinates};
  return {...feature,geometry};
}

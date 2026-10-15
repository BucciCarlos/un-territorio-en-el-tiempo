import type { Feature, FeatureCollection, Geometry, Position } from 'geojson';

/**
 * Preparación de geometrías para d3-geo (solo para DIBUJAR; no altera los datos publicados).
 *
 * 1. Orientación: d3-geo interpreta los polígonos sobre la esfera y exige el anillo
 *    exterior en sentido HORARIO (huecos antihorarios). GeoJSON (RFC 7946) usa la
 *    convención contraria y las fuentes de shapefile traen mezcla. Se orienta con
 *    el área firmada en el plano lon/lat (válido para geometrías que no cruzan el
 *    antimeridiano; sí incluye las que llegan al polo, como el Sector Antártico).
 * 2. Densificación: d3 une vértices por círculo máximo. La fuente define sus aristas
 *    en el plano lon/lat (siguen paralelos y meridianos), así que las aristas largas
 *    se subdividen linealmente en lon/lat para respetar esa semántica. Sin esto, una
 *    arista de 49° de longitud sobre un paralelo se curva varios grados hacia el polo.
 */

export const MAX_EDGE_DEGREES = 1;

export const signedArea = (ring: Position[]): number => {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i]!;
    const [x2, y2] = ring[i + 1]!;
    a += x1! * y2! - x2! * y1!;
  }
  return a / 2; // > 0: antihorario (eje y hacia arriba)
};

const orient = (ring: Position[], clockwise: boolean): Position[] => {
  const isClockwise = signedArea(ring) < 0;
  return isClockwise === clockwise ? ring : [...ring].reverse();
};

export function densifyRing(ring: Position[], maxStep = MAX_EDGE_DEGREES): Position[] {
  const out: Position[] = [ring[0]!];
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1]!;
    const b = ring[i]!;
    const span = Math.max(Math.abs(b[0]! - a[0]!), Math.abs(b[1]! - a[1]!));
    const n = Math.ceil(span / maxStep);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      out.push([a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t]);
    }
    out.push(b);
  }
  return out;
}

const fixPolygon = (rings: Position[][], densify: boolean): Position[][] =>
  rings.map((r, i) => orient(densify ? densifyRing(r) : r, i === 0));

export function rewindGeometry(g: Geometry, densify = false): Geometry {
  switch (g.type) {
    case 'Polygon':
      return { ...g, coordinates: fixPolygon(g.coordinates, densify) };
    case 'MultiPolygon':
      return { ...g, coordinates: g.coordinates.map((p) => fixPolygon(p, densify)) };
    case 'GeometryCollection':
      return { ...g, geometries: g.geometries.map((x) => rewindGeometry(x, densify)) };
    default:
      return g;
  }
}

/** Orienta y densifica. Conserva `id` y `properties` tal cual. */
export const prepareForD3 = (fc: FeatureCollection): FeatureCollection => ({
  ...fc,
  features: fc.features.map((f): Feature => ({ ...f, geometry: f.geometry ? rewindGeometry(f.geometry, true) : f.geometry })),
});

/** Solo orientación (sin densificar). */
export const rewindForD3 = (fc: FeatureCollection): FeatureCollection => ({
  ...fc,
  features: fc.features.map((f): Feature => ({ ...f, geometry: f.geometry ? rewindGeometry(f.geometry) : f.geometry })),
});

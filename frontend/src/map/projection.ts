import { geoConicConformal, geoGraticule, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { Feature, MultiPoint } from 'geojson';

/**
 * Encuadre inicial: una caja de latitud/longitud que deja ver el Cono Sur
 * continental y las Malvinas. Es solo la cámara inicial: NO es una frontera y no
 * se dibuja, y NO oculta datos (lo que queda fuera se anuncia y se puede ver con
 * «Ver todo»).
 */
export const FRAMING_BOX = { west: -76, east: -52, south: -57, north: -20 } as const;

/** Puntos a lo largo del borde de la caja (una conforme cónica curva los lados). */
const framingFeature = (): Feature<MultiPoint> => {
  const { west, east, south, north } = FRAMING_BOX;
  const pts: Array<[number, number]> = [];
  for (let lon = west; lon <= east; lon += 2) pts.push([lon, south], [lon, north]);
  for (let lat = south; lat <= north; lat += 2) pts.push([west, lat], [east, lat]);
  return { type: 'Feature', properties: {}, geometry: { type: 'MultiPoint', coordinates: pts } };
};

/**
 * Cónica conforme (meridiano central −64°, paralelos estándar −30° y −55°).
 * Elegida porque, a diferencia de Mercator, el polo sur es un punto finito: el
 * Sector Antártico (que llega a lat −90°) se proyecta sin recortarse.
 */
export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Márgenes del encuadre. En pantallas angostas se reserva arriba el espacio de las etiquetas
 * superpuestas (rótulo de la capa y aviso de «fuera de encuadre») para que no tapen geometrías.
 */
export const mapPadding = (width: number, height = 10_000): Padding =>
  width < 600
    ? { top: Math.min(104, Math.round(height * 0.38)), right: 12, bottom: 24, left: 12 }
    : { top: 32, right: 32, bottom: 32, left: 32 };

export function makeProjection(width: number, height: number, pad: number | Padding = 24): GeoProjection {
  const p: Padding = typeof pad === 'number' ? { top: pad, right: pad, bottom: pad, left: pad } : pad;
  return geoConicConformal()
    .parallels([-30, -55])
    .rotate([64, 0])
    .center([0, -38])
    .fitExtent(
      [
        [p.left, p.top],
        [Math.max(p.left + 1, width - p.right), Math.max(p.top + 1, height - p.bottom)],
      ],
      framingFeature(),
    );
}

export const makePath = (projection: GeoProjection): GeoPath => geoPath(projection).pointRadius(4);

/** Retícula de latitud/longitud: se calcula, no es un dato histórico. */
export function graticulePaths(projection: GeoProjection): { minor: string; major: string } {
  const path = geoPath(projection);
  const extent: [[number, number], [number, number]] = [
    [-160, -90],
    [40, -5],
  ];
  const minor = geoGraticule().extent(extent).step([5, 5])();
  const major = geoGraticule().extent(extent).step([10, 10])();
  return { minor: path(minor) ?? '', major: path(major) ?? '' };
}

export const MAJOR_PARALLELS = [-50, -40, -30] as const;
export const MAJOR_MERIDIANS = [-70, -60] as const;

export const fmtLat = (lat: number) => `${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}`;
export const fmtLon = (lon: number) => `${Math.abs(lon)}° ${lon < 0 ? 'O' : 'E'}`;

export type Bounds = [[number, number], [number, number]];

export const unionBounds = (list: Bounds[]): Bounds | null => {
  const ok = list.filter((b) => b.every((p) => p.every(Number.isFinite)));
  if (ok.length === 0) return null;
  return [
    [Math.min(...ok.map((b) => b[0][0])), Math.min(...ok.map((b) => b[0][1]))],
    [Math.max(...ok.map((b) => b[1][0])), Math.max(...ok.map((b) => b[1][1]))],
  ];
};

/** Transformación (k, x, y) que encuadra `b` dentro de un viewport w×h con margen. */
export function fitTransform(b: Bounds, w: number, h: number, margin = 0.88, maxK = 60, region?: { left: number; right: number }) {
  // `region`: franjas del viewport tapadas por otros elementos (columna de texto, cajón de detalle). El encuadre usa la zona libre.
  const left = region?.left ?? 0;
  const freeW = w - left - (region?.right ?? 0);
  const bw = Math.max(1e-6, b[1][0] - b[0][0]);
  const bh = Math.max(1e-6, b[1][1] - b[0][1]);
  const k = Math.min(maxK, margin * Math.min(freeW / bw, h / bh));
  const cx = (b[0][0] + b[1][0]) / 2;
  const cy = (b[0][1] + b[1][1]) / 2;
  return { k, x: left + freeW / 2 - k * cx, y: h / 2 - k * cy };
}

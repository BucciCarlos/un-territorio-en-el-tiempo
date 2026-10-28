import { useMemo, useState } from 'react';
import { geoPath, type GeoProjection } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import type { CensusUnitProperties } from '../domain/census';
import { censusClass, CENSUS_BLUE, type CensusIndicator } from './censusStyle';
export interface CensusMapView {
  layerId: string; fc: FeatureCollection | null; status: 'loading' | 'ready' | 'error'; error?: string;
  selectedId: string | null; indicator: CensusIndicator; focusRequest: { id: string | null; nonce: number } | null;
  onSelect: (id: string | null) => void; onOpen: () => void; onRetry: () => void;
  /** E11-F: unidades cuya forma no se dibuja (geometría 3B gravemente deformada); siguen en el listado y no se resaltan. */
  omitted?: ReadonlySet<string>;
}
/** Solo un grupo; usa la proyección y transformación del SVG principal.
 *  7T-D: la malla de unidades estadísticas NO se dibuja (ni relleno ni trazo): son subdivisiones menores que no explican la organización política principal. Las unidades
 *  siguen en el DOM como áreas de consulta (título, clic y teclado desde «Unidades y fuentes»): una unidad se ve solo mientras se la señala o está seleccionada. */
export function CensusLayer({ view, projection }: { view: CensusMapView; projection: GeoProjection }) {
  const [hover, setHover] = useState<string | null>(null);
  const shapes = useMemo(() => { const path = geoPath(projection); return (view.fc?.features ?? []).map((f) => ({ id: String(f.properties?.id), props: f.properties as CensusUnitProperties, d: view.omitted?.has(String(f.properties?.id)) ? '' : path(f) ?? '' })); }, [view.fc, view.omitted, projection]);
  const selected = shapes.find((s) => s.id === view.selectedId && s.d !== '');
  return <g data-testid="census-layer" data-layer-id={view.layerId} data-category="census_division_reconstruction" data-indicator={view.indicator} onPointerLeave={() => setHover(null)}>
    {shapes.map((s) => <path key={s.id} d={s.d} className="shape shape--census" data-geometry-omitted={view.omitted?.has(s.id) || undefined} data-unit-id={s.id} data-feature-id={s.id} data-marco={s.props.marco} data-approx={s.props.flags.includes('poligono_aproximado_segun_autor') || undefined}
      style={{ fill: s.id === hover ? CENSUS_BLUE : 'transparent', stroke: s.id === hover ? '#f4d58a' : 'none', strokeWidth: s.id === hover ? 1.4 : 0 }} vectorEffect="non-scaling-stroke"
      onPointerMove={() => setHover(s.id)} onClick={() => view.onSelect(view.selectedId === s.id ? null : s.id)}>
      <title>{s.props.nombre} · {s.props.anio} · {censusClass(s.props, view.indicator).label}. Unidad estadística, no frontera política.</title>
    </path>)}
    {selected && <path d={selected.d} className="shape-selected" vectorEffect="non-scaling-stroke" data-testid="selected-shape" pointerEvents="none" />}
  </g>;
}

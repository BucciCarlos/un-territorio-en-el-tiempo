import { geoPath, type GeoProjection } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import type { TerritorialPlan } from '../temporal/territory';
import { useBuildKind } from '../story/buildMode';

export interface TerritorialDrawing { plan: TerritorialPlan; fc: FeatureCollection; geometryId: string }
export function TerritorialLayer({ drawings, projection }: { drawings: TerritorialDrawing[]; projection: GeoProjection }) {
  const kind = useBuildKind();
  if (__BUILD_MODE__ === 'public' || kind === 'public' || !drawings.length) return null;
  const path = geoPath(projection);
  return <g data-testid="territorial-layer" pointerEvents="none" fill="none">
    {[...drawings].sort((a,b) => Number(a.plan.layer.kind === 'historical-boundary') - Number(b.plan.layer.kind === 'historical-boundary')).map(({ plan, fc, geometryId }) =>
      <g key={plan.snapshot.id + plan.layer.id + geometryId} data-layer-id={plan.layer.id} data-category={plan.layer.kind} data-temporal-mode={plan.temporalMode}>
        {fc.features.map((f, i) => <path key={i} d={path(f) ?? ''} fill="none" stroke={plan.layer.kind === 'historical-boundary' ? '#fff1d2' : '#c4e1ef'}
          strokeWidth={plan.layer.kind === 'historical-boundary' ? 1.8 : 1.1} strokeOpacity={plan.temporalMode === 'earlier-reference' ? 0.65 : 0.95}
          strokeDasharray={plan.temporalMode === 'earlier-reference' ? '5 3' : plan.layer.kind === 'documented-control' ? '2 2' : undefined} vectorEffect="non-scaling-stroke">
          <title>{plan.layer.title} · Cartografía: {plan.snapshot.cartographicDate.label} · {plan.layer.interpretation.represents}</title>
        </path>)}
      </g>)}
  </g>;
}

export function TerritorialLegend({ drawings }: { drawings: TerritorialDrawing[] }) {
  const kind = useBuildKind();
  if (__BUILD_MODE__ === 'public' || kind === 'public' || !drawings.length) return null;
  return <div data-testid="territorial-legend">
    <strong>Cartografía territorial · NO APROBADA · revisión local</strong>
    {[...new Map(drawings.map(({ plan }) => [plan.snapshot.id + ':' + plan.layer.id, plan])).values()].map(plan => <p key={plan.snapshot.id + plan.layer.id}>
      Fecha del relato: {plan.storyDate}. Cartografía: {plan.snapshot.cartographicDate.label}.
      {' '}{plan.temporalMode === 'earlier-reference' ? 'Referencia histórica anterior; vigencia no acreditada.' : 'Geometría respaldada para el período.'}
      {' '}Intervalo geométrico documentado: {plan.geometries.map(g => g.validity ? `${g.validity.start.label} – ${g.validity.end.label}` : 'no acreditado').join('; ')}.
      {' '}{plan.layer.title}: {plan.layer.interpretation.represents}. Fuente: {plan.sources.join('; ')}.
      {' '}{[...new Set(plan.warnings)].join(' ')}
    </p>)}
  </div>;
}

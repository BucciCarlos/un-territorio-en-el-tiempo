import { geoPath, type GeoProjection } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import type { TerritorialPlan } from '../temporal/territory';
import { useBuildKind } from '../story/buildMode';

export interface TerritorialDrawing { plan: TerritorialPlan; fc: FeatureCollection; geometryId: string }
const featureName = (properties: Record<string, unknown> | null) => {
  const name = properties?.Nombre ?? properties?.Detalle;
  return typeof name === 'string' ? name : '';
};
export function TerritorialLayer({ drawings, projection, scale = 1 }: { drawings: TerritorialDrawing[]; projection: GeoProjection; scale?: number }) {
  const kind = useBuildKind();
  if (__BUILD_MODE__ === 'public' || kind === 'public' || !drawings.length) return null;
  const path = geoPath(projection);
  return <g data-testid="territorial-layer" pointerEvents="none" fill="none">
    {[...drawings].sort((a,b) => Number(a.plan.layer.kind === 'historical-boundary') - Number(b.plan.layer.kind === 'historical-boundary')).map(({ plan, fc, geometryId }) =>
      <g key={plan.snapshot.id + plan.layer.id + geometryId} data-layer-id={plan.layer.id} data-category={plan.layer.kind} data-temporal-mode={plan.temporalMode}>
        {fc.features.map((f, i) => <path key={i} data-source-id={String(f.properties?.OBJECTID ?? i)} data-name={featureName(f.properties)} d={path(f) ?? ''} fill="none" stroke={plan.layer.kind === 'historical-boundary' ? '#fff1d2' : '#c4e1ef'}
          strokeWidth={plan.layer.kind === 'historical-boundary' ? 1.8 : 1.1} strokeOpacity={plan.temporalMode !== 'supported' ? 0.75 : 0.95}
          strokeDasharray={plan.temporalMode !== 'supported' ? '5 3' : plan.layer.kind === 'documented-control' ? '2 2' : undefined} vectorEffect="non-scaling-stroke">
          <title>{featureName(f.properties) || plan.layer.title} · Cartografía: {plan.snapshot.cartographicDate.label} · {plan.layer.interpretation.represents}</title>
        </path>)}
      </g>)}
    <g data-testid="territorial-labels" fill="#d9ecf5" fontSize={10 / scale} fontFamily="sans-serif" textAnchor="middle" paintOrder="stroke" stroke="#123449" strokeWidth={3 / scale}>
      {drawings.flatMap(({ fc, geometryId }) => fc.features.map((f,i) => {
        const name = featureName(f.properties), center = path.centroid(f);
        return name && center.every(Number.isFinite) ? <text key={geometryId + ':' + i} x={center[0]} y={center[1]}>{name.replace(/^Intendencia (de |del )/, '').replace('Provincia de ', '')}</text> : null;
      }))}
    </g>
  </g>;
}

export function TerritorialLegend({ drawings }: { drawings: TerritorialDrawing[] }) {
  const kind = useBuildKind();
  if (__BUILD_MODE__ === 'public' || kind === 'public' || !drawings.length) return null;
  return <div className="sx-territorial-legend" data-testid="territorial-legend">
    <strong>Cartografía territorial · NO APROBADA · revisión local</strong>
    {[...new Map(drawings.map(({ plan }) => [plan.snapshot.id + ':' + plan.layer.id, plan])).values()].map(plan => <div key={plan.snapshot.id + plan.layer.id}>
      <p>
      Fecha del relato: {plan.storyDate}. Cartografía: {plan.snapshot.cartographicDate.label}.
      {plan.consultationDate && <> Consulta de investigación: {plan.consultationDate} (inspector local; no cambia la fecha del relato).</>}
      {' '}{plan.temporalMode === 'earlier-reference' ? 'Referencia histórica anterior; vigencia no acreditada.' : plan.temporalMode === 'documentary-reference' ? 'Referencia documental del año; vigencia no acreditada.' : 'Geometría respaldada para el período.'}
      </p>
      <details><summary>Jurisdicciones, fuente y limitaciones</summary>
        <p>Intervalo geométrico documentado: {plan.geometries.map(g => g.validity ? `${g.validity.start.label} – ${g.validity.end.label}` : 'no acreditado').join('; ')}.</p>
        <p>{plan.layer.title}: {plan.layer.interpretation.represents}. Fuente: {plan.sources.join('; ')}.</p>
        <p>{[...new Set(plan.warnings)].join(' ')}</p>
      </details>
    </div>)}
  </div>;
}

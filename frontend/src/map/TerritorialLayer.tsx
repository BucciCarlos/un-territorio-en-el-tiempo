import { useMemo } from 'react';
import { territorialDisplay } from './territorialDisplay';
import { geoPath, type GeoProjection } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import type { TerritorialPlan } from '../temporal/territory';
import { useBuildKind } from '../story/buildMode';

/** Paleta suave para distinguir unidades de una consulta documental explícita (no codifica vigencia, categoría jurídica ni soberanía). */
const DOC_TINTS = ['#8fb8cf', '#deb87c', '#c496b2', '#9bc4a0', '#d0a58f', '#a9a6d4'];
export interface TerritorialDrawing { plan: TerritorialPlan; fc: FeatureCollection; geometryId: string }
const featureName = (properties: Record<string, unknown> | null) => {
  const name = properties?.Nombre ?? properties?.Detalle;
  return typeof name === 'string' ? name : '';
};
/** Texto y posición (en coordenadas proyectadas) de los rótulos que dibuja `TerritorialLayer`; permite reservar su lugar a otras capas de rótulos sin duplicar la lógica. */
export function territorialLabelPoints(drawings: TerritorialDrawing[], projection: GeoProjection): Array<{ text: string; at: [number, number] }> {
  const path = geoPath(projection);
  return drawings.flatMap(({ fc, plan }) => fc.features.flatMap((f) => {
    const name = featureName(f.properties);
    const c = path.centroid(territorialDisplay(f, projection));
    if (!name || !c.every(Number.isFinite)) return [];
    const a = plan.snapshot.cartographicDate.earliest?.year, b = plan.snapshot.cartographicDate.latest?.year;
    return [{ text: name.replace(/^Intendencia (de |del )/, '').replace('Provincia de ', '') + (plan.temporalMode === 'earlier-reference' ? ` · ref. ${a === b ? a : `${a}–${b}`}` : ''), at: [c[0], c[1]] as [number, number] }];
  }));
}
export function TerritorialLayer({ drawings, projection, scale = 1, currentReferenceEnabled = false }: { drawings: TerritorialDrawing[]; projection: GeoProjection; scale?: number; currentReferenceEnabled?: boolean }) {
  const kind = useBuildKind();
  const hidden = __BUILD_MODE__ === 'public' || kind === 'public';
  // El zoom cambia scale, no la proyección: no recalcular 50.000 vértices/centroides por cuadro.
  const prepared = useMemo(() => {
    if (hidden) return [];
    const path = geoPath(projection);
    return drawings.filter(d => !(currentReferenceEnabled && d.plan.temporalMode === 'earlier-reference')).sort((a,b) => Number(a.plan.layer.kind === 'historical-boundary') - Number(b.plan.layer.kind === 'historical-boundary')).map(drawing => ({
      ...drawing, shapes: drawing.fc.features.map(f => ({properties:f.properties,d:path(territorialDisplay(f,projection)) ?? '',center:path.centroid(f)})),
    }));
  }, [drawings, projection, hidden, currentReferenceEnabled]);
  if (hidden || !prepared.length) return null;
  return <g data-testid="territorial-layer" pointerEvents="none" fill="none">
    {prepared.map(({ plan, shapes, geometryId }) =>
      <g key={plan.snapshot.id + plan.layer.id + geometryId} data-layer-id={plan.layer.id} data-category={plan.layer.kind} data-temporal-mode={plan.temporalMode} data-explicit={plan.explicit ? 'true' : undefined}>
        {shapes.map((f, i) => <path key={i} data-source-id={String(f.properties?.OBJECTID ?? i)} data-name={featureName(f.properties)} d={f.d} fill={plan.explicit ? DOC_TINTS[i % DOC_TINTS.length] : 'none'} fillOpacity={plan.explicit ? 0.2 : undefined} stroke={plan.layer.kind === 'historical-boundary' ? '#fff1d2' : '#9cbece'}
          strokeWidth={plan.layer.kind === 'historical-boundary' ? 1.8 : plan.geometries.every(g => g.quality === 'contextual') ? 0.9 : 1.1} strokeOpacity={plan.temporalMode !== 'supported' ? 0.55 : 0.95}
          strokeDasharray={plan.temporalMode !== 'supported' ? '5 3' : plan.layer.kind === 'documented-control' ? '2 2' : undefined} vectorEffect="non-scaling-stroke">
          <title>{featureName(f.properties) || plan.layer.title} · Cartografía: {plan.snapshot.cartographicDate.label} · {plan.layer.interpretation.represents}</title>
        </path>)}
      </g>)}
    <g data-testid="territorial-labels" fill="#d9ecf5" fontSize={10 / scale} fontFamily="sans-serif" textAnchor="middle" paintOrder="stroke" stroke="#123449" strokeWidth={3 / scale}>
      {prepared.flatMap(({ shapes, geometryId, plan }) => shapes.map((f,i) => {
        const name = featureName(f.properties), center = f.center;
        const a=plan.snapshot.cartographicDate.earliest?.year,b=plan.snapshot.cartographicDate.latest?.year;
        const date = a===b ? String(a) : `${a}–${b}`;
        return name && center.every(Number.isFinite) ? <text key={geometryId + ':' + i} x={center[0]} y={center[1]}>{name.replace(/^Intendencia (de |del )/, '').replace('Provincia de ', '')}{plan.temporalMode==='earlier-reference' ? ` · ref. ${date}` : ''}</text> : null;
      }))}
    </g>
  </g>;
}

export function TerritorialLegend({ drawings, currentReferenceEnabled = false }: { drawings: TerritorialDrawing[]; currentReferenceEnabled?: boolean }) {
  const kind = useBuildKind();
  if (__BUILD_MODE__ === 'public' || kind === 'public' || !drawings.length) return null;
  return <div className="sx-territorial-legend" data-testid="territorial-legend">
    <strong>Cartografía territorial · NO APROBADA · revisión local</strong>
    <span className="sx-territorial-generalization">Dibujo generalizado; detalle costero menor omitido. No sirve para medir límites.</span>
    {[...new Map(drawings.map(({ plan }) => [plan.snapshot.id + ':' + plan.layer.id, plan])).values()].map(plan => <div key={plan.snapshot.id + plan.layer.id}>
      <p>
      {plan.explicit ? <>Consulta documental explícita (no depende de la fecha del relato). Cartografía: {plan.snapshot.cartographicDate.label}.</> : <>Fecha del relato: {plan.storyDate}. Cartografía: {plan.snapshot.cartographicDate.label}.</>}
      {plan.consultationDate && <> Consulta de investigación: {plan.consultationDate} (inspector local; no cambia la fecha del relato).</>}
      {' '}{plan.explicit ? 'Referencia documental consultada a pedido; vigencia no acreditada.' : plan.temporalMode === 'earlier-reference' ? 'Referencia histórica anterior; vigencia no acreditada.' : plan.temporalMode === 'documentary-reference' ? 'Referencia documental del año; vigencia no acreditada.' : 'Geometría respaldada para el período.'}
      </p>
      {currentReferenceEnabled && plan.temporalMode==='earlier-reference' && <p>Se muestran divisiones actuales; esta referencia anterior no se superpone. Se conserva aquí para consulta documental.</p>}
      <details><summary>Jurisdicciones, fuente y limitaciones</summary>
        <p>Intervalo geométrico documentado: {plan.geometries.map(g => g.validity ? `${g.validity.start.label} – ${g.validity.end.label}` : 'no acreditado').join('; ')}.</p>
        <p>{plan.layer.title}: {plan.layer.interpretation.represents}. Fuente: {plan.sources.join('; ')}.</p>
        <p>{[...new Set(plan.warnings)].join(' ')}</p>
      </details>
    </div>)}
  </div>;
}

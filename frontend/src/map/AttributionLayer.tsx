import type { AttributionDoc } from '../domain/jurisdictions';
import type { buildAttributionPaths } from './attributionPaths';

type Built = ReturnType<typeof buildAttributionPaths>;

/**
 * Atribución administrativa del corte (R2-B2). Rellenos por categoría y líneas SOLO entre jurisdicciones distintas.
 * Son reconstrucciones retrospectivas dentro del contorno actual: no se traza el contorno exterior (no es una frontera de época) ni se sugiere control efectivo.
 * Sin eventos de puntero: la consulta de unidades sigue en la capa censal.
 */
export function AttributionLayer({ doc, built, use, parcial }: { doc: AttributionDoc; built: Built; use?: { uso: 'observacion_exacta' | 'referencia_condicionada'; fecha: string }; parcial?: string | null }) {
  const cat = new Map(doc.features.map((f) => [f.properties.id, f.properties.categoria]));
  return (
    <g data-testid="attribution-layer" data-layer-role="administrative_attribution" data-corte={doc.corte} data-uso={use?.uso} data-fecha-consulta={use?.fecha} data-boundaries="retrospective" data-contrato={parcial ?? undefined} data-grupos={built.groups.filter((g) => g.d).length} pointerEvents="none" aria-hidden="true">
      {built.groups.map((g) => g.d && <path key={g.id} d={g.d} className="sx-attr__fill" fillRule="evenodd" data-cat={cat.get(g.id)} data-group={g.id} />)}
      {built.arcs.abierta && <path d={built.arcs.abierta} className="sx-attr__arc sx-attr__arc--abierta" vectorEffect="non-scaling-stroke" data-arc="abierta" />}
      {built.arcs.territorial && <path d={built.arcs.territorial} className="sx-attr__arc sx-attr__arc--territorial" vectorEffect="non-scaling-stroke" data-arc="territorial" />}
      {built.arcs.firme && <path d={built.arcs.firme} className="sx-attr__arc sx-attr__arc--firme" vectorEffect="non-scaling-stroke" data-arc="firme" />}
    </g>
  );
}

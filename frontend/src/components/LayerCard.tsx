import type { CensusCutMeta, CensusViewerMetadata } from '../domain/census';
import type { HistoricalLayer, SourceReference } from '../domain/types';
import { CensusWarnings } from './CensusInfo';
import { CATEGORY_VISUALS, DERIVATION_LABEL } from '../domain/visualContract';
import { CategoryGlyph } from './CategoryGlyph';
import { StatusBadge, ValidationBadge } from './Badges';
import { SourceList } from './SourceList';
import { UncertaintyBlock } from './UncertaintyBlock';

interface Props {
  layer: HistoricalLayer;
  visible: boolean;
  onToggle: (visible: boolean) => void;
  sources: SourceReference[];
  candidates: SourceReference[];
  geometryMessage?: string;
  census?: { cut: CensusCutMeta; catalog: CensusViewerMetadata['advertencias'] };
}

export function LayerCard({ layer, visible, onToggle, sources, candidates, geometryMessage, census }: Props) {
  const v = CATEGORY_VISUALS[layer.category];
  const checkId = `layer-toggle-${layer.id}`;
  return (
    <li className="card layer" data-layer-id={layer.id} data-category={layer.category}>
      <div className="layer__head">
        <CategoryGlyph category={layer.category} />
        <label htmlFor={checkId} className="layer__label">
          <input
            id={checkId}
            type="checkbox"
            checked={visible}
            onChange={(e) => onToggle(e.target.checked)}
          />
          <span>{layer.title}</span>
        </label>
      </div>
      <p className="layer__cat">
        <strong>{v.label}</strong> · {v.question}
      </p>
      <p>
        <StatusBadge status={layer.dataStatus} /> <ValidationBadge status={layer.validation.status} />
      </p>
      {layer.validation.reviewedBy && layer.validation.status !== 'validated' && (
        <p className="notice notice--info" data-testid="review-note">{layer.validation.reviewedBy}</p>
      )}
      {census && <CensusWarnings cut={census.cut} catalog={census.catalog} />}
      {layer.role === 'contemporary_reference' && (
        <p className="notice notice--info">Referencia geográfica contemporánea. No es una frontera histórica.</p>
      )}
      {geometryMessage && <p className="notice notice--error" role="alert">{geometryMessage}</p>}
      <dl className="layer__facts">
        <dt>Representa</dt>
        <dd>{layer.represents}</dd>
        <dt>No representa</dt>
        <dd>{layer.doesNotRepresent}</dd>
        <dt>Origen de la geometría</dt>
        <dd>{DERIVATION_LABEL[layer.derivation]}</dd>
      </dl>
      <UncertaintyBlock uncertainty={layer.uncertainty} />
      <details className="layer__sources">
        <summary>
          Fuentes y licencia ({sources.length} incorporadas{candidates.length > 0 ? `, ${candidates.length} en evaluación` : ''})
        </summary>
        <p className="muted">Licencia de la capa: {layer.license.name}{layer.license.status === 'pending' ? ' (sin confirmar)' : ''}.</p>
        <h4>Incorporadas</h4>
        <SourceList sources={sources} empty="Ninguna: la capa no tiene datos incorporados." />
        {candidates.length > 0 && (
          <>
            <h4>En evaluación (no respaldan datos todavía)</h4>
            <SourceList sources={candidates} empty="" />
          </>
        )}
      </details>
    </li>
  );
}

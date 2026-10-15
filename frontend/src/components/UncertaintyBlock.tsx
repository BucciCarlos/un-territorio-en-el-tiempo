import type { Uncertainty } from '../domain/types';
import { UNCERTAINTY_VISUALS } from '../domain/visualContract';
import { CertaintyBadge } from './Badges';

export function UncertaintyBlock({ uncertainty }: { uncertainty: Uncertainty }) {
  return (
    <div className="uncertainty">
      <p>
        <CertaintyBadge level={uncertainty.level} />
      </p>
      {uncertainty.kinds.length > 0 && (
        <ul className="chips">
          {uncertainty.kinds.map((k) => (
            <li key={k} className="chip" title={UNCERTAINTY_VISUALS[k].description}>
              {k === 'conflicting_sources' && <span aria-hidden="true">≠ </span>}
              {UNCERTAINTY_VISUALS[k].label}
            </li>
          ))}
        </ul>
      )}
      {uncertainty.note && <p className="muted">{uncertainty.note}</p>}
    </div>
  );
}

import { HISTORICAL_CATEGORIES } from '../domain/types';
import { CATEGORY_VISUALS, UNCERTAINTY_VISUALS } from '../domain/visualContract';
import type { UncertaintyKind } from '../domain/types';
import { CategoryGlyph } from './CategoryGlyph';

export function Legend() {
  return (
    <section className="legend" aria-labelledby="legend-h">
      <h3 id="legend-h">Leyenda</h3>
      <p className="muted">Cada categoría tiene su propio símbolo, trama y trazo: no se mezclan en una sola capa de «territorio».</p>
      <ul className="legend__list">
        {HISTORICAL_CATEGORIES.map((c) => (
          <li key={c}>
            <CategoryGlyph category={c} />
            <span>
              <strong>{CATEGORY_VISUALS[c].label}</strong>
              <br />
              <span className="muted">{CATEGORY_VISUALS[c].natureNote}</span>
            </span>
          </li>
        ))}
      </ul>
      <h4>Límites provinciales actuales y divisiones del corte</h4>
      <p className="muted" data-testid="province-reference">
        La <strong>línea gruesa oscura</strong> marca los límites provinciales de HOY, solo como referencia: se derivan de las unidades de cada corte según la provincia ACTUAL a la
        que la base las asigna y <strong>no son los límites de la época</strong>. Las <strong>líneas finas grises</strong> son las divisiones internas del corte (departamentos, partidos,
        secciones…): detalle estadístico, no jurisdicción.
      </p>
      <h4>Incertidumbre</h4>
      <ul className="legend__list">
        {(Object.keys(UNCERTAINTY_VISUALS) as UncertaintyKind[]).map((k) => (
          <li key={k}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <line x1="1" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" strokeDasharray={UNCERTAINTY_VISUALS[k].strokeDasharray} />
            </svg>
            <span>
              <strong>{UNCERTAINTY_VISUALS[k].label}</strong>
              <br />
              <span className="muted">{UNCERTAINTY_VISUALS[k].description} {UNCERTAINTY_VISUALS[k].encoding}.</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

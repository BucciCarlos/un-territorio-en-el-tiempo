import type { HistoricalCategory } from '../domain/types';
import { CATEGORY_VISUALS } from '../domain/visualContract';
import { patternId } from './SvgDefs';

/** Símbolo de leyenda. Codifica la categoría por forma/trama/trazo, no solo por color. */
export function CategoryGlyph({ category, size = 20 }: { category: HistoricalCategory; size?: number }) {
  const v = CATEGORY_VISUALS[category];
  const common = { style: { stroke: v.colorVar }, strokeWidth: 1.6, strokeDasharray: v.strokeDasharray === 'none' ? undefined : v.strokeDasharray } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="glyph" data-glyph={v.glyph}>
      {v.glyph === 'diamond' ? (
        <path d="M10 2 18 10 10 18 2 10Z" style={{ fill: v.colorVar, stroke: 'var(--bg-raised)' }} strokeWidth="1.5" />
      ) : v.glyph === 'divided-square' ? (
        <g>
          <rect x="2.5" y="2.5" width="15" height="15" rx="2" fill={`url(#${patternId(category)})`} {...common} />
          <path d="M10 2.5V17.5M2.5 10H17.5" style={{ stroke: v.colorVar }} strokeWidth="1" />
        </g>
      ) : v.glyph === 'dotted-circle' ? (
        <circle cx="10" cy="10" r="7.5" fill={`url(#${patternId(category)})`} {...common} />
      ) : (
        <rect x="2.5" y="2.5" width="15" height="15" rx="2" fill={`url(#${patternId(category)})`} {...common} />
      )}
    </svg>
  );
}

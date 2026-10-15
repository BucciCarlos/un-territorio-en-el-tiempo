import { CATEGORY_VISUALS } from '../domain/visualContract';
import type { HistoricalCategory } from '../domain/types';

export const patternId = (c: HistoricalCategory) => `pat-${c}`;

/** Tramas compartidas por mapa y leyenda. Se montan una sola vez. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(CATEGORY_VISUALS) as HistoricalCategory[]).map((c) => {
          const v = CATEGORY_VISUALS[c];
          const stroke = { stroke: v.colorVar, strokeWidth: 1.2, fill: 'none' } as const;
          switch (v.pattern) {
            case 'hatch-diagonal':
              return (
                <pattern key={c} id={patternId(c)} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="7" height="7" style={{ fill: v.colorVar, opacity: 0.12 }} />
                  <line x1="0" y1="0" x2="0" y2="7" style={stroke} />
                </pattern>
              );
            case 'cross-hatch':
              return (
                <pattern key={c} id={patternId(c)} width="8" height="8" patternUnits="userSpaceOnUse">
                  <rect width="8" height="8" style={{ fill: v.colorVar, opacity: 0.1 }} />
                  <path d="M0 0L8 8M8 0L0 8" style={stroke} />
                </pattern>
              );
            case 'dots':
              return (
                <pattern key={c} id={patternId(c)} width="7" height="7" patternUnits="userSpaceOnUse">
                  <rect width="7" height="7" style={{ fill: v.colorVar, opacity: 0.1 }} />
                  <circle cx="3.5" cy="3.5" r="1.3" style={{ fill: v.colorVar }} />
                </pattern>
              );
            case 'tessera':
              return (
                <pattern key={c} id={patternId(c)} width="10" height="10" patternUnits="userSpaceOnUse">
                  <rect width="10" height="10" style={{ fill: v.colorVar, opacity: 0.1 }} />
                  <path d="M0 0H10M0 0V10" style={{ ...stroke, strokeWidth: 0.6, opacity: 0.55 }} />
                </pattern>
              );
            default:
              return (
                <pattern key={c} id={patternId(c)} width="4" height="4" patternUnits="userSpaceOnUse">
                  <rect width="4" height="4" style={{ fill: v.colorVar, opacity: 0.16 }} />
                </pattern>
              );
          }
        })}
      </defs>
    </svg>
  );
}

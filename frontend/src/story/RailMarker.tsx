import type { RailTheme } from './railThemes';

/** Motivos geométricos mínimos; viewBox y trazos permanecen dentro del dibujo de 7/9 px. */
const PATH: Record<Exclude<RailTheme, 'generic'>, string> = {
  census: 'M1.5 1.5H10.5V10.5H1.5Z M6 1.5V10.5 M1.5 6H10.5',
  conflict: 'M2 2L10 10 M10 2L2 10 M1.5 7.5H4.5 M7.5 7.5H10.5',
  agreement: 'M5 3.5H3.5A2.5 2.5 0 0 0 3.5 8.5H5 M7 3.5H8.5A2.5 2.5 0 0 1 8.5 8.5H7 M4 6H8',
  law: 'M2.5 1.5H7.5L10 4V10.5H2.5Z M5 6H8 M5 8.5H8',
  change: 'M6 10.5V6 M6 6L2 2 M6 6L10 2 M1.5 4V1.5H4 M8 1.5H10.5V4',
  settlement: 'M1.5 10H10.5 M3 10V5H9V10 M1.5 4L6 1.5L10.5 4 M6 6V10',
  exploration: 'M2 10L10 2 M3 2H10V9',
};

export function RailMarker({ theme }: { theme?: RailTheme }) {
  return <i className="sx-tick__mark" aria-hidden="true">
    {theme && theme !== 'generic' && <svg className="rail-glyph" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d={PATH[theme]} />
    </svg>}
  </i>;
}

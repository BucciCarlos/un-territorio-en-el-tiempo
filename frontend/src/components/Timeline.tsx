import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import type { HistoricalPeriod } from '../domain/types';
import { useElementSize } from '../state/hooks';

type GroupKey = 'span' | 'snapshot' | 'present';
const GROUP_LABEL: Record<GroupKey, string> = {
  span: 'Períodos generales · sin cartografía verificada',
  snapshot: 'Cortes censales · reconstrucciones retrospectivas',
  present: 'Hoy',
};
const GROUP_SHORT: Record<GroupKey, string> = {
  span: 'Sin cartografía verificada',
  snapshot: 'Cortes censales',
  present: '',
};

/** Medidas de la regla (px). */
const SPAN_STEP = 76; // separación entre períodos generales (NO es una escala de tiempo)
const BREAK = 38; // ruptura de la regla entre grupos
const SNAP_PAD = 26; // margen interior del grupo de cortes
const PRESENT_W = 72;
const MIN_PX_PER_YEAR = 5; // 9 años (2001–2010) = 45 px ≥ área táctil de 44 px
const MAX_PX_PER_YEAR = 9;

export interface CutInfo {
  entities: number;
  /** Rótulo corto obligatorio del corte («División estadística reconstruida · no es control ni jurisdicción»). */
  label: string;
}

interface Props {
  periods: HistoricalPeriod[];
  selectedId: string;
  onSelect: (id: string) => void;
  reducedMotion: boolean;
  /** Datos de los cortes censales por id de período (para el rótulo de «ahora»). */
  cuts?: Record<string, CutInfo>;
}

interface Placed {
  p: HistoricalPeriod;
  i: number;
  /** Posición del centro de la parada dentro de su grupo. */
  x: number;
}
interface Group {
  key: GroupKey;
  left: number;
  width: number;
  items: Placed[];
  ticks: Array<{ x: number; major: boolean }>;
}

/**
 * Geometría de la regla. Los cortes censales (fechas exactas de relevamiento) se ubican A ESCALA de año;
 * los períodos generales (fechas aproximadas) van equiespaciados y separados por una ruptura de la regla,
 * porque su duración no es comparable. La escala solo ordena en el tiempo: NO interpola ni sugiere una
 * evolución continua entre cortes.
 */
export function layoutRuler(periods: HistoricalPeriod[], availableWidth: number): { groups: Group[]; width: number; pxPerYear: number } {
  const kindOf = (p: HistoricalPeriod): GroupKey => (p.kind === 'snapshot' ? 'snapshot' : p.kind === 'present' ? 'present' : 'span');
  const buckets: Array<{ key: GroupKey; items: Array<{ p: HistoricalPeriod; i: number }> }> = [];
  periods.forEach((p, i) => {
    const key = kindOf(p);
    const last = buckets[buckets.length - 1];
    if (last && last.key === key) last.items.push({ p, i });
    else buckets.push({ key, items: [{ p, i }] });
  });
  const years = buckets.find((b) => b.key === 'snapshot')?.items.map(({ p }) => p.start.year ?? 0).filter(Boolean) ?? [];
  const y0 = Math.min(...years);
  const span = years.length > 1 ? Math.max(...years) - y0 : 1;
  const fixed =
    buckets.reduce((n, b) => n + (b.key === 'span' ? b.items.length * SPAN_STEP : b.key === 'present' ? PRESENT_W : 2 * SNAP_PAD), 0) +
    BREAK * Math.max(0, buckets.length - 1);
  const pxPerYear = Math.min(MAX_PX_PER_YEAR, Math.max(MIN_PX_PER_YEAR, (availableWidth - fixed) / span));

  let cursor = 0;
  const groups: Group[] = buckets.map((b, bi) => {
    if (bi > 0) cursor += BREAK;
    let width: number;
    let items: Placed[];
    let ticks: Group['ticks'] = [];
    if (b.key === 'snapshot') {
      width = 2 * SNAP_PAD + span * pxPerYear;
      items = b.items.map(({ p, i }) => ({ p, i, x: SNAP_PAD + ((p.start.year ?? y0) - y0) * pxPerYear }));
      for (let y = Math.ceil(y0 / 10) * 10; y <= y0 + span; y += 10) ticks.push({ x: SNAP_PAD + (y - y0) * pxPerYear, major: y % 50 === 0 });
    } else if (b.key === 'present') {
      width = PRESENT_W;
      items = b.items.map(({ p, i }) => ({ p, i, x: PRESENT_W / 2 }));
    } else {
      width = b.items.length * SPAN_STEP;
      items = b.items.map(({ p, i }, n) => ({ p, i, x: SPAN_STEP * (n + 0.5) }));
    }
    const g: Group = { key: b.key, left: cursor, width, items, ticks };
    cursor += width;
    return g;
  });
  return { groups, width: cursor, pxPerYear };
}

/**
 * Regla temporal: grupo de opciones (radiogroup) con foco itinerante.
 * - Teclado: ← → ↑ ↓ cambian de período; Inicio/Fin saltan a los extremos.
 * - Táctil: la regla se desplaza horizontalmente; cada parada ofrece ≥ 44 px de área.
 * - Distingue períodos generales (anillos, sin mapa) de cortes censales (rombos dorados, con mapa).
 */
export function Timeline({ periods, selectedId, onSelect, reducedMotion, cuts }: Props) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const first = useRef(true);
  const [scroller, { width: boxW }] = useElementSize<HTMLDivElement>();
  const index = Math.max(0, periods.findIndex((p) => p.id === selectedId));
  const selected = periods[index];
  const { groups, width: trackW } = useMemo(() => layoutRuler(periods, Math.max(0, boxW - 24)), [periods, boxW]);

  useEffect(() => {
    // Se centra la parada dentro de la regla (no scrollIntoView: eso movería la página).
    const box = scroller.current;
    const g = groups.find((gr) => gr.items.some((it) => it.p.id === selectedId));
    const it = g?.items.find((x) => x.p.id === selectedId);
    if (!box || !g || !it || !box.scrollTo) return;
    const left = g.left + it.x - box.clientWidth / 2;
    box.scrollTo({ left, behavior: reducedMotion || first.current ? 'auto' : 'smooth' });
    first.current = false;
  }, [selectedId, reducedMotion, groups]);

  const go = (i: number, focus: boolean) => {
    const p = periods[Math.min(periods.length - 1, Math.max(0, i))];
    if (!p) return;
    onSelect(p.id);
    if (focus) refs.current[p.id]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: index + 1, ArrowDown: index + 1, PageDown: index + 1,
      ArrowLeft: index - 1, ArrowUp: index - 1, PageUp: index - 1,
      Home: 0, End: periods.length - 1,
    };
    const next = map[e.key];
    if (next !== undefined) {
      e.preventDefault();
      go(next, true);
    }
  };

  const nowKind = !selected ? '' : selected.kind === 'snapshot' ? 'Corte censal' : selected.kind === 'present' ? 'Presente' : 'Período general';
  const nowCut = selected ? cuts?.[selected.id] : undefined;

  return (
    <nav className="timeline" id="timeline" aria-label="Línea de tiempo">
      <div className="timeline__top">
        <p className="timeline__now" aria-hidden="true" data-kind={selected?.kind}>
          <span className="timeline__now-kind">{nowKind}</span>
          <strong className="timeline__now-label">{selected?.shortLabel}</strong>
          <span className="timeline__now-meta">
            {nowCut ? (
              <>
                <span className="timeline__now-long">{nowCut.entities.toLocaleString('es-AR')} unidades · reconstrucción retrospectiva</span>
                <span className="timeline__now-label-full">
                  <span className="timeline__now-count">{nowCut.entities.toLocaleString('es-AR')} unidades · </span>
                  {nowCut.label}
                </span>
              </>
            ) : selected?.kind === 'span' ? (
              'sin cartografía verificada'
            ) : selected?.kind === 'present' ? (
              'sin cartografía de referencia incorporada'
            ) : (
              ''
            )}
          </span>
        </p>
        <div className="timeline__steps">
          <button type="button" className="timeline__step" onClick={() => go(index - 1, false)} disabled={index === 0} aria-label="Período anterior">
            ‹
          </button>
          <button type="button" className="timeline__step" onClick={() => go(index + 1, false)} disabled={index === periods.length - 1} aria-label="Período siguiente">
            ›
          </button>
        </div>
      </div>
      <div className="timeline__scroller" ref={scroller}>
        <div className="timeline__track" style={{ width: trackW }} role="radiogroup" aria-label="Períodos históricos y cortes censales, en orden cronológico" onKeyDown={onKey}>
          {groups.map((g, gi) => (
            <div
              key={g.key}
              className={`timeline__group timeline__group--${g.key}`}
              data-group={g.key}
              style={{ left: g.left, width: g.width }}
            >
              <span className="timeline__group-label">
                <span aria-hidden="true">{GROUP_SHORT[g.key]}</span>
                <span className="sr-only">{GROUP_LABEL[g.key]}</span>
              </span>
              {gi > 0 && <span className="timeline__break" aria-hidden="true" />}
              {g.ticks.map((t) => (
                <span key={t.x} className={`timeline__tick${t.major ? ' timeline__tick--major' : ''}`} style={{ left: t.x }} aria-hidden="true" />
              ))}
              {g.items.map(({ p, i, x }) => {
                const isSel = p.id === selectedId;
                const imprecise = p.uncertainty.kinds.includes('imprecise_period');
                const hasMap = p.layerIds.length > 0 && p.categories.includes('census_division_reconstruction');
                return (
                  <button
                    key={p.id}
                    ref={(el) => {
                      refs.current[p.id] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSel}
                    tabIndex={isSel ? 0 : -1}
                    className={`stop stop--${p.kind}`}
                    style={{ left: x }}
                    data-imprecise={imprecise}
                    data-validation={p.validation.status}
                    data-has-map={hasMap}
                    onClick={() => go(i, false)}
                    title={imprecise ? `${p.title} (fechas aproximadas)` : p.title}
                  >
                    <span className="stop__mark" aria-hidden="true" />
                    <span className="stop__label">{p.shortLabel}</span>
                    <span className="stop__title">{p.title}</span>
                    {imprecise && <span className="sr-only"> (fechas aproximadas)</span>}
                    {p.kind === 'span' && <span className="sr-only"> (período general, sin cartografía verificada)</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="timeline__caption">
        Los cortes censales están a escala de año; los períodos generales no (sus fechas son aproximadas). Los cortes son fechas de relevamiento, no una cronología cartográfica continua: entre uno y otro no se interpola ningún límite.
      </p>
    </nav>
  );
}

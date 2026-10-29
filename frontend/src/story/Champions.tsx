import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { NarrativeEventsPackage } from '../domain/narrativeEvents';
import { EventBody, EventNotes, STATE_LABEL } from './EventViews';
import { useBuildKind } from './buildMode';
import { resolveReadingIndex, starsLit, titlesText, type Champion } from './champions';

/** Puntos de una estrella de cinco puntas (vectorial propio; no es el escudo de ninguna asociación ni un logotipo). */
const STAR_POINTS = Array.from({ length: 10 }, (_, k) => {
  const r = k % 2 === 0 ? 11 : 4.7;
  const a = (-90 + k * 36) * (Math.PI / 180);
  return `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

interface StarsProps {
  champions: Champion[];
  /** Campeonato activo (−1: ninguno todavía). */
  idx: number;
  onSelect: (i: number) => void;
  style: CSSProperties;
}

/**
 * Las tres estrellas de «Campeones del mundo», sueltas sobre el mapa (sin cápsula ni recuadro): «tres estrellas sobre Argentina, como símbolo de los tres
 * títulos». Posición ESTABLE en la composición (no son una localización ni siguen el zoom). Encendida = dorado con brillo; apagada = solo contorno. El estado
 * no depende del color: además de la forma (relleno vs. contorno) hay un texto «n de 3 títulos» (lectores de pantalla) y nombres accesibles.
 */
export const ChampionStars = forwardRef<HTMLDivElement, StarsProps>(function ChampionStars({ champions, idx, onSelect, style }, ref) {
  const lit = starsLit(idx, champions.length);
  const label = titlesText(lit, champions.length);
  return (
    <div className="sx-champ" ref={ref} style={style} data-testid="champions" data-count={lit}>
      <div className="sx-champ__bar" role="group" aria-label={`Campeones del mundo: ${label}`}>
        <svg width="0" height="0" aria-hidden="true" focusable="false" className="sx-champ__defs">
          <defs>
            <linearGradient id="sx-star-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff0b8" />
              <stop offset="55%" stopColor="#f0c95c" />
              <stop offset="100%" stopColor="#c9962f" />
            </linearGradient>
          </defs>
        </svg>
        <ol className="sx-champ__stars">
          {champions.map((c, i) => {
            const on = i <= idx;
            return (
              <li key={c.key} data-star-slot={i}>
                <button
                  type="button"
                  className="sx-star"
                  data-lit={on}
                  data-testid={`star-${c.year}`}
                  aria-current={i === idx ? 'step' : undefined}
                  aria-label={`Mundial ${c.year}: ${on ? 'título alcanzado' : 'todavía no alcanzado'}. Ir a su lectura`}
                  onClick={() => onSelect(i)}
                >
                  <svg viewBox="0 0 24 24" className="sx-star__svg" aria-hidden="true" focusable="false">
                    <polygon points={STAR_POINTS} className="sx-star__shape" />
                  </svg>
                  <span className="sx-star__year" aria-hidden="true">{c.year}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="sx-champ__count sx-sr" role="status" data-testid="champions-count">{label}</p>
      </div>
    </div>
  );
});

interface ViewProps {
  champions: Champion[];
  pkg: NarrativeEventsPackage;
  idx: number;
  onIdx: (i: number) => void;
  /** Pedido de desplazamiento al campeonato `i` (selección manual desde las estrellas); `n` distingue pedidos repetidos. */
  request: { i: number; n: number } | null;
  reducedMotion: boolean;
}

/**
 * Lectura de los tres campeonatos. El desplazamiento del propio panel (su contenedor, no la página) decide el campeonato activo y,
 * con él, cuántas estrellas se encienden. Selección manual y desplazamiento comparten UN solo estado (`idx`): mientras la selección
 * manual se está desplazando, el desplazamiento no la contradice; en cuanto la persona vuelve a desplazar (rueda, tacto, teclado o
 * barra), el desplazamiento retoma el control.
 */
export function ChampionsView({ champions, pkg, idx, onIdx, request, reducedMotion }: ViewProps) {
  const rootRef = useRef<HTMLElement>(null);
  const headRefs = useRef<Array<HTMLElement | null>>([]);
  const lock = useRef(false);
  const idxRef = useRef(idx);
  idxRef.current = idx;
  const onIdxRef = useRef(onIdx);
  onIdxRef.current = onIdx;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const scroller = () => rootRef.current?.closest<HTMLElement>('[data-champ-scroller], .sx-drawer__body') ?? null;
  const headerH = () => rootRef.current?.querySelector<HTMLElement>('.champ-head')?.getBoundingClientRect().height ?? 0;

  const tops = useCallback(() => {
    const root = scroller();
    if (!root) return [];
    const base = root.getBoundingClientRect().top;
    return headRefs.current.map((h) => (h ? h.getBoundingClientRect().top - base + root.scrollTop : Number.POSITIVE_INFINITY));
  }, []);

  const compute = useCallback(() => {
    const root = scroller();
    if (!root || lock.current) return;
    const next = resolveReadingIndex({ tops: tops(), scrollTop: root.scrollTop, clientHeight: root.clientHeight, scrollHeight: root.scrollHeight, current: idxRef.current });
    if (next !== idxRef.current) onIdxRef.current(next);
  }, [tops]);

  /** Lleva el panel hasta el campeonato `i` (selección manual): el desplazamiento queda bloqueado para no contradecirla. */
  const goTo = useCallback((i: number, instant: boolean) => {
    const root = scroller();
    if (!root) return;
    const t = tops()[i];
    if (t === undefined || !Number.isFinite(t)) return;
    lock.current = true;
    const top = Math.max(0, Math.round(t - headerH() - 12));
    if (typeof root.scrollTo === 'function') root.scrollTo({ top, behavior: instant || reducedRef.current ? 'auto' : 'smooth' });
    else root.scrollTop = top;
  }, [tops]);

  // Al abrir el panel: se muestra la sección elegida o leída hasta ahora (estado coherente), sin animar.
  useLayoutEffect(() => {
    const root = scroller();
    if (!root) return;
    if (idxRef.current >= 0) goTo(idxRef.current, true);
    else root.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pedidos de selección manual hechos desde las estrellas
  // Un pedido ya atendido antes de abrir el panel no se repite al montarlo (al abrir se muestra la sección sin animar)
  const lastRequest = useRef<number>(request?.n ?? -1);
  useEffect(() => {
    if (!request || request.n === lastRequest.current) return;
    lastRequest.current = request.n;
    goTo(request.i, false);
  }, [request, goTo]);

  // Desplazamiento del panel: una sola lógica, con rAF (un cálculo por cuadro como máximo) y oyentes pasivos
  useEffect(() => {
    const root = scroller();
    if (!root) return;
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };
    // La persona toma el control: rueda, tacto, teclas de desplazamiento o arrastre de la barra (pulsar sobre el propio contenedor)
    const release = () => {
      lock.current = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) && !(e.target as HTMLElement).closest('button')) release();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.target === root) release();
    };
    root.addEventListener('scroll', schedule, { passive: true });
    root.addEventListener('wheel', release, { passive: true });
    root.addEventListener('touchstart', release, { passive: true });
    root.addEventListener('keydown', onKey);
    root.addEventListener('pointerdown', onPointer);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    ro?.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('scroll', schedule);
      root.removeEventListener('wheel', release);
      root.removeEventListener('touchstart', release);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('pointerdown', onPointer);
      ro?.disconnect();
    };
  }, [compute]);

  const lit = starsLit(idx, champions.length);
  const review = useBuildKind() === 'review';
  return (
    <section ref={rootRef} className="champ" data-testid="champions-view" aria-labelledby="champ-title">
      <header className="champ-head">
        <h2 className="champ-head__title" id="champ-title">Campeones del mundo</h2>
        <p className="champ-head__count" data-testid="champions-view-count">{titlesText(lit, champions.length)}</p>
        <nav className="champ-head__nav" aria-label="Ir a un campeonato">
          {champions.map((c, i) => (
            <button
              key={c.key}
              type="button"
              className="champ-chip"
              aria-pressed={i === idx}
              data-testid={`champ-year-${c.year}`}
              onClick={() => {
                onIdx(i);
                goTo(i, false);
              }}
            >
              {c.year}
            </button>
          ))}
        </nav>
      </header>
      <div className="champ-intro" data-testid="champions-intro">
        <div className="notice notice--info" data-testid="cultural-note">
          <p>Capa opcional, <strong>fuera de la historia territorial</strong>: no cambia el recorrido ni el mapa.</p>
          <details className="champ-notes champ-notes--ctx"><summary>Contexto y reserva</summary><p>No tiene relación territorial. {pkg.cultural.contexto}</p></details>
        </div>
        <p className="champ-intro__hint">Desplazá este panel: las estrellas se encienden al llegar a cada campeonato.</p>
      </div>
      {champions.map((c, i) => (
        <article key={c.key} className="champ-article" data-champion-year={c.year} data-active={i === idx} data-cultural-key={c.key}>
          <h3 className="champ-article__title" ref={(el) => { headRefs.current[i] = el; }} id={`champ-${c.year}`}>
            <span className="champ-article__year">{c.year}</span> <span>{c.record.title.replace(/ de \d{4}$/, '')}</span>
          </h3>
          <p className="story-badges">
            {__BUILD_MODE__ !== 'public' && review && <><span className="badge badge--neutral">{STATE_LABEL[c.record.state]}</span> <span className="badge badge--warn">En revisión · no aprobado</span></>}
          </p>
          <EventBody rec={c.record} />
          <details className="champ-notes"><summary>Fuentes y notas</summary><EventNotes rec={c.record} pkg={pkg} /></details>
        </article>
      ))}
    </section>
  );
}

/** Panel compacto de lectura sobre el mapa (zona libre del Atlántico en pantallas anchas; franja inferior en las angostas). Aparece solo al activar la capa. */
export const ChampionsPanel = forwardRef<HTMLElement, ViewProps & { style: CSSProperties }>(function ChampionsPanel({ style, ...view }, ref) {
  return (
    <aside className="sx-champ-panel" ref={ref} style={style} data-testid="champions-panel" aria-label="Campeones del mundo: lectura de los tres campeonatos">
      <div className="sx-champ-panel__body" data-champ-scroller tabIndex={0}>
        <ChampionsView {...view} />
      </div>
    </aside>
  );
});

import { memo, forwardRef, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { shortYear, type Scene } from './scenes';
import type { TimelineEntry } from '../temporal/model';
import { RailMarker } from './RailMarker';
import { RAIL_CHANGE_DESCRIPTION, RAIL_THEME_LABEL, railGlyphTheme, railSceneTheme, type RailTheme } from './railThemes';
import './rail.css';
/** Distancia (px) a partir de la cual un gesto con el mouse deja de ser un clic y pasa a ser un arrastre. */
export const DRAG_THRESHOLD = 6;
/** Arrastre horizontal de la regla con el mouse (mantener pulsado y mover). El dedo ya desplaza la regla de forma nativa (`touch-action: pan-x`).
 *  Un arrastre nunca activa un hito: el clic que lo cierra se descarta. Con un gesto sin desplazamiento (≤ umbral) el clic pasa tal cual. */
function useDragScroll(onDragStart: () => void) {
  const state = useRef<{ id: number; x0: number; left0: number; dragging: boolean; el: HTMLElement } | null>(null);
  const swallow = useRef(false);
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      e.stopPropagation(); // la regla no es el mapa: el gesto no llega a él
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      state.current = { id: e.pointerId, x0: e.clientX, left0: e.currentTarget.scrollLeft, dragging: false, el: e.currentTarget };
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const st = state.current;
      if (!st || st.id !== e.pointerId) return;
      const dx = e.clientX - st.x0;
      if (!st.dragging) {
        if (Math.abs(dx) <= DRAG_THRESHOLD) return;
        st.dragging = true;
        st.el.setPointerCapture?.(e.pointerId);
        st.el.setAttribute('data-dragging', 'true');
        onDragStart();
      }
      st.el.scrollLeft = st.left0 - dx;
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      const st = state.current;
      if (!st || st.id !== e.pointerId) return;
      state.current = null;
      st.el.removeAttribute('data-dragging');
      if (!st.dragging) return;
      st.el.releasePointerCapture?.(e.pointerId);
      swallow.current = true; // el «click» que el navegador emite al soltar no es una elección
      setTimeout(() => { swallow.current = false; }, 0);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => {
      const st = state.current;
      if (st?.id === e.pointerId) { state.current = null; st.el.removeAttribute('data-dragging'); }
    },
    onClickCapture: (e: ReactMouseEvent<HTMLElement>) => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation(); } },
  };
}
interface Props { scenes: Scene[]; entries?: TimelineEntry[]; activeIndex: number; onGo: (index: number) => void }
/** Una sola secuencia temporal. Los intervalos de escena pueden superponerse; el espaciado no mide duración. */
export const Rail = memo(forwardRef<HTMLElement, Props>(function Rail({ scenes, entries, activeIndex, onGo }, ref) {
  const glyphs = useMemo(() => {
    const themes = new Map<string, RailTheme>();
    for (const scene of scenes) {
      const theme = railGlyphTheme(railSceneTheme(scene), scene.kind === 'nested' ? 7 : 9);
      if (theme !== 'generic') themes.set(scene.id, theme);
    }
    for (const entry of entries ?? []) if (entry.kind === 'census') themes.set(entry.periodId, 'census');
    return themes;
  }, [scenes, entries]);
  const items = useMemo(() => entries ? entries.map((entry, index) => {
    const scene = entry.kind === 'scene' ? scenes.find((s) => s.id === entry.sceneId) : undefined;
    // El epílogo es un hito editorial propio (no escena ni censo): cierra la regla en su propio tramo «Epílogo».
    if (entry.kind === 'epilogue') return {
      id: entry.id, index, chapterId: 'cierre', chapterTitle: 'Epílogo', chapterShort: 'Epílogo', chapterOrder: 100, chapterCount: 7,
      roman: '◇', tone: 7, title: entry.title, position: 'Epílogo editorial', dateLine: entry.anchor.label, kind: 'master', correction: null, entryKind: 'epilogue',
    };
    return scene ? { ...scene, index, entryKind: 'scene' } : {
      id: entry.kind === 'census' ? entry.periodId : entry.id, index, chapterId: 'censos', chapterTitle: 'Censos nacionales', chapterShort: 'Censos', chapterOrder: 0, chapterCount: 7,
      roman: '◷', tone: 6, title: entry.title, position: 'Estación censal', dateLine: entry.anchor.label, kind: 'master', correction: null, entryKind: 'census',
    };
  }) : scenes.map((s) => ({ ...s, entryKind: 'scene' })), [scenes, entries]);
  const activeTick = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { activeTick.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' }); }, [activeIndex]);
  /* Agrupación de la regla.
     · Con la cronología unificada (historia + censos + hilo de Malvinas) los segmentos son los capítulos principales, cada uno UNA vez y en orden (I, II, III…).
       Los cortes censales, el hilo de Malvinas y los hitos de un capítulo anterior que caen dentro del tramo de otro se muestran como TRAMOS rotulados dentro de
       ese segmento («Censos», «Malvinas», «Pactos»), sin cortar la línea ni repetir numerales, incluso en una selección pública reducida.
     · Sin cronología unificada (solo escenas) se conserva el agrupamiento por capítulo. */
  const segments = useMemo(() => {
    type Item = (typeof items)[number];
    type Run = { key: string; kind: 'main' | 'thread' | 'census' | 'other'; caption: string; tone: number; items: Item[] };
    type Seg = { key: string; head: Item; first: boolean; order: number; runs: Run[]; count: number; lastYear: number };
    const yearOf = (it: Item) => { const y = Number(shortYear(it.dateLine)); return Number.isFinite(y) ? y : 0; };
    const out: Seg[] = [];
    const seen = new Set<string>();
    const open = (it: Item, order: number): Seg => {
      const seg: Seg = { key: `${it.chapterId}:${it.id}`, head: it, first: !seen.has(it.chapterId), order, runs: [], count: 0, lastYear: yearOf(it) };
      seen.add(it.chapterId);
      out.push(seg);
      return seg;
    };
    if (!entries) {
      for (const it of items) {
        const last = out.at(-1);
        const seg = last && last.head.chapterId === it.chapterId ? last : open(it, it.chapterOrder);
        if (!seg.runs.length) seg.runs.push({ key: seg.key, kind: 'main', caption: '', tone: it.tone, items: [] });
        seg.runs[0]!.items.push(it);
        seg.count++;
      }
      return out;
    }
    const firstMain = items.find((it) => it.entryKind === 'scene' && it.chapterId !== 'cap-7');
    for (const it of items) {
      const census = it.entryKind === 'census';
      const thread = !census && it.chapterId === 'cap-7';
      const y = yearOf(it);
      let seg = out.at(-1);
      if (!census && !thread) {
        if (!seg || it.chapterOrder > seg.order) seg = open(it, it.chapterOrder);
      } else if (!seg) {
        const head = firstMain ?? { ...it, chapterId: 'historia', chapterTitle: 'Historia', chapterShort: 'Historia', roman: '', chapterOrder: 0 };
        seg = open(head, head.chapterOrder);
      }
      const kind: Run['kind'] = census ? 'census' : thread ? 'thread' : it.chapterId === seg.head.chapterId ? 'main' : 'other';
      const caption = census ? 'Censos' : thread ? 'Malvinas' : kind === 'other' ? it.chapterShort : '';
      const key = kind === 'other' ? `other:${it.chapterId}` : kind;
      let run = seg.runs.at(-1);
      if (!run || run.key !== key) { run = { key, kind, caption, tone: census ? 6 : it.tone, items: [] }; seg.runs.push(run); }
      run.items.push(it);
      seg.count++;
      seg.lastYear = Math.max(seg.lastYear, y);
    }
    return out;
  }, [items, entries]);
  // Nombre completo de lo que se señala o enfoca (la regla es angosta; el nombre nunca queda cortado): se muestra sobre la regla al pasar el cursor o enfocar.
  const [tip, setTip] = useState<{ text: string; x: number } | null>(null);
  const showTip = (text: string, el: Element) => { const r = el.getBoundingClientRect(); setTip({ text, x: r.left + r.width / 2 }); };
  const tipProps = (text: string) => ({
    onMouseEnter: (e: { currentTarget: Element }) => showTip(text, e.currentTarget),
    onFocus: (e: { currentTarget: Element }) => showTip(text, e.currentTarget),
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  });
  const railRef = useRef<HTMLElement | null>(null);
  const drag = useDragScroll(() => setTip(null));
  const setRefs = (el: HTMLElement | null) => { railRef.current = el; if (typeof ref === 'function') ref(el); else if (ref) (ref as { current: HTMLElement | null }).current = el; };
  const vw = typeof window === 'undefined' ? 1200 : window.innerWidth;
  const tipHalf = Math.min(300, vw * 0.45);
  return <nav className="sx-rail" id="timeline" ref={setRefs} aria-label="Línea de tiempo histórica y censal" data-testid="rail" data-unified={entries ? 'true' : undefined} {...drag}>
    {tip && <div className="sx-rail__tip" role="presentation" aria-hidden="true" data-testid="rail-tip" style={{ left: Math.max(tipHalf + 8, Math.min(vw - tipHalf - 8, tip.x)), bottom: (typeof window === 'undefined' ? 0 : window.innerHeight) - (railRef.current?.getBoundingClientRect().top ?? 0) + 6, maxWidth: tipHalf * 2 }}>{tip.text}</div>}
    <div role="radiogroup" aria-label="Períodos históricos y cortes censales"><ol className="sx-rail__list">
    {segments.map((segment) => { const head = segment.head; const all = segment.runs.flatMap((r) => r.items); const last = all.at(-1)!; const active = activeIndex >= all[0]!.index && activeIndex <= last.index;
      const headW = head.chapterShort.length * 8 + 44;
      const runW = (r: (typeof segment.runs)[number]) => Math.max(r.items.length * 44, r.caption ? r.caption.length * 6.6 + 16 : 0);
      return <li className="sx-seg" key={segment.key} data-active={active} data-passed={activeIndex > last.index} data-chapter={head.chapterId} data-tone={head.tone}
        style={{ minWidth: Math.max(headW, segment.runs.reduce((n, r) => n + runW(r), 0)), flexGrow: 1.5 + segment.count * 0.8, ['--fill' as string]: activeIndex > last.index ? 1 : active ? (all.findIndex((x) => x.index === activeIndex) + 1) / all.length : 0 }}>
        <button type="button" className="sx-seg__head" onClick={() => onGo(head.index)} data-testid={segment.first ? `rail-${head.chapterId}` : undefined} title={head.chapterTitle} aria-label={head.chapterOrder === 0 || head.entryKind === 'epilogue' ? head.chapterTitle : `Capítulo ${head.chapterOrder}: ${head.chapterTitle}`} {...tipProps(head.chapterOrder === 0 || head.entryKind === 'epilogue' ? head.chapterTitle : `Capítulo ${head.chapterOrder} de ${head.chapterCount}: ${head.chapterTitle}`)}><span className="sx-seg__num" aria-hidden="true">{head.roman}</span><span className="sx-seg__label">{head.chapterShort}</span></button>
        <ol className="sx-seg__ticks">{segment.runs.map((run) => <li className="sx-run" key={run.key + ':' + run.items[0]!.id} data-run={run.kind} data-tone={run.tone} style={{ minWidth: runW(run), flexGrow: run.items.length }}>
          <p className="sx-run__cap" aria-hidden="true">{run.caption}</p>
          <ol>{run.items.map((item) => <li key={item.id}><button type="button" className="sx-tick" ref={item.index === activeIndex ? activeTick : undefined}
          onClick={() => onGo(item.index)} role="radio" tabIndex={item.index === activeIndex ? 0 : -1} aria-checked={item.index === activeIndex} aria-label={item.entryKind === 'census' ? `Corte censal ${item.dateLine}: división estadística reconstruida` : item.entryKind === 'epilogue' ? `Epílogo, ${item.dateLine}: ${item.title}` : `${item.dateLine}: ${item.title}`} onKeyDown={(e) => {
            const radios = Array.from(e.currentTarget.closest('[role="radiogroup"]')!.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
            const at = radios.indexOf(e.currentTarget);
            const next = e.key === 'Home' ? 0 : e.key === 'End' ? radios.length - 1 : e.key === 'ArrowRight' ? Math.min(radios.length - 1, at + 1) : e.key === 'ArrowLeft' ? Math.max(0, at - 1) : -1;
            if (next >= 0) { e.preventDefault(); e.stopPropagation(); radios[next]!.click(); radios[next]!.focus(); }
          }} aria-current={item.index === activeIndex ? 'step' : undefined} data-testid={`rail-${item.id}`} data-active={item.index === activeIndex} data-nested={item.kind === 'nested'} data-entry-kind={item.entryKind}
          data-rail-glyph={glyphs.get(item.id)} aria-description={glyphs.get(item.id) === 'change' ? RAIL_CHANGE_DESCRIPTION : glyphs.has(item.id) ? RAIL_THEME_LABEL[glyphs.get(item.id)!] : undefined}
          data-pending={item.correction && item.correction.grupo !== 'A' ? item.correction.grupo : undefined} title={`${item.position} · ${item.title}${glyphs.get(item.id) === 'change' ? ' · ' + RAIL_CHANGE_DESCRIPTION : ''}`} {...tipProps(`${item.dateLine} · ${item.title} (${item.position})${glyphs.get(item.id) === 'change' ? ' · ' + RAIL_CHANGE_DESCRIPTION : ''}`)}>
          <RailMarker theme={glyphs.get(item.id)} /><span className="sx-tick__year" aria-hidden="true">{shortYear(item.dateLine)}</span><span className="sx-sr">{item.dateLine}: {item.title}</span>
        </button></li>)}</ol>
        </li>)}</ol>
      </li>;
    })}
  </ol></div></nav>;
}));

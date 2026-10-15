import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { shortYear, type Scene } from './scenes';
import type { TimelineEntry } from '../temporal/model';
interface Props { scenes: Scene[]; entries?: TimelineEntry[]; activeIndex: number; onGo: (index: number) => void }
/** Una sola secuencia temporal. Los intervalos de escena pueden superponerse; el espaciado no mide duración. */
export const Rail = forwardRef<HTMLElement, Props>(function Rail({ scenes, entries, activeIndex, onGo }, ref) {
  const items = useMemo(() => entries ? entries.map((entry, index) => {
    const scene = entry.kind === 'scene' ? scenes.find((s) => s.id === entry.sceneId) : undefined;
    return scene ? { ...scene, index, entryKind: 'scene' } : {
      id: entry.kind === 'census' ? entry.periodId : entry.id, index, chapterId: 'censos', chapterTitle: 'Censos nacionales', chapterShort: 'Censos', chapterOrder: 0, chapterCount: 7,
      roman: '◷', tone: 6, title: entry.title, position: 'Estación censal', dateLine: entry.anchor.label, kind: 'master', correction: null, entryKind: 'census',
    };
  }) : scenes.map((s) => ({ ...s, entryKind: 'scene' })), [scenes, entries]);
  const activeTick = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { activeTick.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' }); }, [activeIndex]);
  const segments = useMemo(() => {
    const out: Array<{ key: string; items: typeof items; first: boolean }> = [];
    const seen = new Set<string>();
    for (const item of items) {
      const last = out.at(-1);
      if (last?.items[0]?.chapterId === item.chapterId) last.items.push(item);
      else { out.push({ key: item.chapterId + ':' + item.id, items: [item], first: !seen.has(item.chapterId) }); seen.add(item.chapterId); }
    }
    return out;
  }, [items]);
  return <nav className="sx-rail" id="timeline" ref={ref} aria-label="Línea de tiempo histórica y censal" data-testid="rail"><div role="radiogroup" aria-label="Períodos históricos y cortes censales"><ol className="sx-rail__list">
    {segments.map((segment) => { const head = segment.items[0]!; const last = segment.items.at(-1)!; const active = activeIndex >= head.index && activeIndex <= last.index;
      return <li className="sx-seg" key={segment.key} data-active={active} data-passed={activeIndex > last.index} data-chapter={head.chapterId} data-tone={head.tone}
        style={{ minWidth: Math.max(68, segment.items.length * 44), flexGrow: 1.5 + segment.items.length * 0.8, ['--fill' as string]: activeIndex > last.index ? 1 : active ? (activeIndex - head.index + 1) / segment.items.length : 0 }}>
        <button type="button" className="sx-seg__head" onClick={() => onGo(head.index)} data-testid={segment.first ? `rail-${head.chapterId}` : undefined} title={head.chapterTitle}><span className="sx-seg__num" aria-hidden="true">{head.roman}</span><span className="sx-seg__label">{head.chapterShort}</span></button>
        <ol className="sx-seg__ticks">{segment.items.map((item) => <li key={item.id}><button type="button" className="sx-tick" ref={item.index === activeIndex ? activeTick : undefined}
          onClick={() => onGo(item.index)} role="radio" tabIndex={item.index === activeIndex ? 0 : -1} aria-checked={item.index === activeIndex} aria-label={item.entryKind === 'census' ? `Corte censal ${item.dateLine}: división estadística reconstruida` : `${item.dateLine}: ${item.title}`} onKeyDown={(e) => {
            const radios = Array.from(e.currentTarget.closest('[role="radiogroup"]')!.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
            const at = radios.indexOf(e.currentTarget);
            const next = e.key === 'Home' ? 0 : e.key === 'End' ? radios.length - 1 : e.key === 'ArrowRight' ? Math.min(radios.length - 1, at + 1) : e.key === 'ArrowLeft' ? Math.max(0, at - 1) : -1;
            if (next >= 0) { e.preventDefault(); e.stopPropagation(); radios[next]!.click(); radios[next]!.focus(); }
          }} aria-current={item.index === activeIndex ? 'step' : undefined} data-testid={`rail-${item.id}`} data-active={item.index === activeIndex} data-nested={item.kind === 'nested'} data-entry-kind={item.entryKind}
          data-pending={item.correction && item.correction.grupo !== 'A' ? item.correction.grupo : undefined} title={`${item.position} · ${item.title}`}>
          <i className="sx-tick__mark" aria-hidden="true" /><span className="sx-tick__year" aria-hidden="true">{shortYear(item.dateLine)}</span><span className="sx-sr">{item.dateLine}: {item.title}</span>
        </button></li>)}</ol>
      </li>;
    })}
  </ol></div></nav>;
});

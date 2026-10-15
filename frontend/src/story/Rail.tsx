import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { shortYear, type Scene } from './scenes';

interface Props {
  scenes: Scene[];
  activeIndex: number;
  onGo: (index: number) => void;
}

interface Segment {
  chapterId: string;
  head: Scene;
  items: Scene[];
}

/**
 * Línea de tiempo integrada a la escena: siete segmentos (capítulos 6G) con sus escenas como rombos; los pasos de Malvinas son
 * rombos menores. El espaciado NO representa duración: cada capítulo crece con la cantidad de escenas que cuenta.
 */
export const Rail = forwardRef<HTMLElement, Props>(function Rail({ scenes, activeIndex, onGo }, ref) {
  const segments = useMemo(() => {
    const out: Segment[] = [];
    for (const s of scenes) {
      const last = out[out.length - 1];
      if (last && last.chapterId === s.chapterId) last.items.push(s);
      else out.push({ chapterId: s.chapterId, head: s, items: [s] });
    }
    return out;
  }, [scenes]);
  const active = scenes[activeIndex];
  const activeTick = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    activeTick.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [activeIndex]);

  return (
    <nav className="sx-rail" id="timeline" ref={ref} aria-label="Línea de tiempo de la historia" data-testid="rail">
      <ol className="sx-rail__list">
        {segments.map((seg) => {
          const isActiveSeg = !!active && active.chapterId === seg.chapterId;
          const firstIdx = seg.items[0]!.index;
          const lastIdx = seg.items.at(-1)!.index;
          const passed = activeIndex > lastIdx;
          // Avance dentro del capítulo: 0 al abrirlo, 1 en su última escena (no es una escala de tiempo).
          const fill = passed ? 1 : isActiveSeg ? Math.max(0.05, (activeIndex - firstIdx + 1) / seg.items.length) : 0;
          const weight = 1.5 + seg.items.length * 0.8;
          return (
            <li
              key={seg.chapterId}
              className="sx-seg"
              data-active={isActiveSeg}
              data-passed={passed}
              data-chapter={seg.chapterId}
              data-tone={seg.head.tone}
              style={{ flexGrow: weight, ['--fill' as string]: fill }}
            >
              <button
                type="button"
                className="sx-seg__head"
                onClick={() => onGo(firstIdx)}
                data-testid={`rail-${seg.chapterId}`}
                title={seg.head.chapterTitle}
              >
                <span className="sx-seg__num" aria-hidden="true">{seg.head.roman}</span>
                <span className="sx-seg__label">{seg.head.chapterShort}</span>
                <span className="sx-sr">Capítulo {seg.head.chapterOrder} de {seg.head.chapterCount}: {seg.head.chapterTitle}</span>
              </button>
              <ol className="sx-seg__ticks">
                {seg.items.map((it) => {
                  const isActive = active?.id === it.id;
                  return (
                    <li key={it.id}>
                      <button
                        type="button"
                        className="sx-tick"
                        ref={isActive ? activeTick : undefined}
                        onClick={() => onGo(it.index)}
                        aria-current={isActive ? 'step' : undefined}
                        data-testid={`rail-${it.id}`}
                        data-active={isActive}
                        data-nested={it.kind === 'nested'}
                        data-pending={it.correction && it.correction.grupo !== 'A' ? it.correction.grupo : undefined}
                        title={`${it.position} · ${it.title}${it.correction?.grupo === 'B' ? ' (pendiente de revisión)' : it.correction?.grupo === 'C' ? ' (excluida de la propuesta)' : ''}`}
                      >
                        <i className="sx-tick__mark" aria-hidden="true" />
                        <span className="sx-tick__year" aria-hidden="true">{shortYear(it.dateLine)}</span>
                        <span className="sx-sr">{it.position}: {it.title}{it.correction?.grupo === 'B' ? '. Pendiente de revisión especializada' : it.correction?.grupo === 'C' ? '. Excluida de la propuesta' : ''}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

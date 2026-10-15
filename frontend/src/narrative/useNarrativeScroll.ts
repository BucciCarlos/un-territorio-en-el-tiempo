import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { PageLayout } from '../state/hooks';
import { pickActiveStep, scrollProgress } from './spy';

export interface NarrativeScrollState {
  activeStepId: string | null;
  /** La primera pantalla (portada) sigue a la vista. */
  heroVisible: boolean;
  progress: number;
}

/**
 * Escucha el desplazamiento NATURAL de la página (listener pasivo, sin bloquear la rueda ni el tacto)
 * y calcula qué paso del recorrido está leyéndose. Devuelve además `scrollToStep` para saltar a un paso
 * (p. ej. al elegir un período en la regla temporal), que suspende el seguimiento mientras dura el salto
 * para no cargar cortes intermedios.
 */
export function useNarrativeScroll(opts: {
  layout: PageLayout;
  stageRef: RefObject<HTMLElement>;
  reducedMotion: boolean;
  enabled: boolean;
}): NarrativeScrollState & { scrollToStep: (id: string) => boolean; scrollToTop: (instant?: boolean) => void } {
  const { layout, stageRef, reducedMotion, enabled } = opts;
  const [state, setState] = useState<NarrativeScrollState>({ activeStepId: null, heroVisible: true, progress: 0 });
  const suppressUntil = useRef(0);
  const frame = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>();

  const readingLine = useCallback((): number => {
    const vh = window.innerHeight;
    // Se lee en el centro de la zona libre (sobre la regla temporal fija al pie).
    if (layout === 'overlay') return (vh - (document.querySelector('.dock')?.getBoundingClientRect().height ?? 166)) / 2 + 10;
    const stageBottom = stageRef.current?.getBoundingClientRect().bottom ?? 0;
    return stageBottom + (vh - stageBottom) * 0.5;
  }, [layout, stageRef]);

  const compute = useCallback(() => {
    frame.current = 0;
    if (!enabled || performance.now() < suppressUntil.current) return;
    const vh = window.innerHeight;
    const boxes = [...document.querySelectorAll<HTMLElement>('[data-step-id]')]
      .map((el) => ({ id: el.dataset.stepId!, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height > 0) // sin diseño (p. ej. pruebas en jsdom) no hay paso que seguir
      .map(({ id, r }) => ({ id, anchor: (r.top + r.bottom) / 2 }));
    const activeStepId = pickActiveStep(boxes, readingLine());
    const heroVisible = layout === 'overlay' ? window.scrollY < vh * 0.4 : window.scrollY < 8;
    const progress = scrollProgress(window.scrollY, vh, document.documentElement.scrollHeight);
    setState((s) =>
      s.activeStepId === activeStepId && s.heroVisible === heroVisible && Math.abs(s.progress - progress) < 0.004
        ? s
        : { activeStepId, heroVisible, progress },
    );
  }, [enabled, layout, readingLine]);

  useEffect(() => {
    if (!enabled) return;
    const schedule = () => {
      if (!frame.current) frame.current = requestAnimationFrame(compute);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
      clearTimeout(settle.current);
    };
  }, [enabled, compute]);

  const scrollWindow = useCallback(
    (top: number, instant = false) => {
      if (typeof window.scrollTo !== 'function') return;
      // Durante el salto no se siguen pasos intermedios; al terminar se recalcula.
      const ms = reducedMotion || instant ? 120 : 900;
      suppressUntil.current = performance.now() + ms;
      clearTimeout(settle.current);
      settle.current = setTimeout(() => {
        suppressUntil.current = 0;
        compute();
      }, ms + 40);
      try {
        window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : instant ? 'instant' : 'smooth' });
      } catch {
        /* entornos sin desplazamiento (pruebas) */
      }
    },
    [compute, reducedMotion],
  );

  const scrollToStep = useCallback(
    (id: string): boolean => {
      const el = document.querySelector<HTMLElement>(`[data-step-id="${CSS.escape(id)}"]`);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const mid = r.top + window.scrollY + r.height / 2;
      scrollWindow(mid - readingLine() + 4);
      return true;
    },
    [readingLine, scrollWindow],
  );
  const scrollToTop = useCallback((instant?: boolean) => scrollWindow(0, instant === true), [scrollWindow]);

  return { ...state, scrollToStep, scrollToTop };
}

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SOBRE_ESTE_ATLAS } from './sobreEsteAtlas';

/** Contenido de la declaración pública «Sobre este atlas» (texto aprobado, sin variantes entre revisión y publicación). */
export function SobreEsteAtlasContent({ headingRef }: { headingRef?: React.Ref<HTMLHeadingElement> }) {
  return (
    <>
      <h2 className="sx-about__title" id="sx-about-title" tabIndex={-1} ref={headingRef}>{SOBRE_ESTE_ATLAS.title}</h2>
      {SOBRE_ESTE_ATLAS.paragraphs.map((p, i) => <p key={i} className="sx-about__p" data-testid={`about-p${i + 1}`}>{p}</p>)}
    </>
  );
}

/** Diálogo modal: foco atrapado, Escape y clic fuera lo cierran, el resto de la interfaz queda inerte y el foco vuelve al botón que lo abrió. */
function AboutDialog({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const roots = [...document.querySelectorAll<HTMLElement>('.sx')];
    const previous = roots.map((r) => r.inert);
    roots.forEach((r) => { r.inert = true; });
    heading.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab') { e.stopPropagation(); return; }
      const list = [...(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? [])];
      const first = list[0];
      const last = list[list.length - 1];
      if (!first) { e.preventDefault(); return; }
      const active = document.activeElement;
      if (!panel.current?.contains(active) || active === heading.current || (e.shiftKey && active === first) || (!e.shiftKey && active === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', key, true);
    return () => { roots.forEach((r, i) => { r.inert = previous[i] ?? false; }); document.removeEventListener('keydown', key, true); };
  }, [onClose]);
  return createPortal(
    <div className="sx-about-overlay" data-testid="about-overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onClose(); } }}>
      <section ref={panel} className="sx-about" role="dialog" aria-modal="true" aria-labelledby="sx-about-title" data-testid="about-dialog">
        <SobreEsteAtlasContent headingRef={heading} />
        <p className="sx-about__actions">
          <button type="button" className="sx-about__close" onClick={onClose} data-testid="about-close">Cerrar</button>
        </p>
      </section>
    </div>,
    document.body,
  );
}

/** Botón que abre «Sobre este atlas». Cada instancia gestiona su propio diálogo y devuelve el foco a su botón al cerrar. */
export function SobreEsteAtlasButton({ className = 'sx-link', children = SOBRE_ESTE_ATLAS.title, testid = 'about-open' }: { className?: string; children?: ReactNode; testid?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }, []);
  return (
    <>
      <button type="button" ref={trigger} className={className} onClick={() => setOpen(true)} aria-haspopup="dialog" data-testid={testid}>{children}</button>
      {open && <AboutDialog onClose={close} />}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { DocumentoTerritorial } from '../temporal/territory';

/**
 * Consulta documental independiente (E5-A, solo vista de revisión). Muestra, a pedido, un documento cartográfico de referencia (IGN) sin depender de la fecha del
 * relato ni del estado que resuelve el motor temporal: no cambia la escena, no persiste al cambiar de selección y siempre se rotula como referencia, no frontera vigente.
 */
export function DocRefControl({ docs, selected, onSelect }: { docs: DocumentoTerritorial[]; selected: string | null; onSelect: (id: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  if (!docs.length) return null;
  const current = docs.find((d) => d.id === selected);
  return (
    <div className="sx-docref" ref={box} data-testid="docref">
      <button type="button" className="sx-tog sx-ctl--toggle" aria-haspopup="true" aria-expanded={open} aria-pressed={!!current} onClick={() => setOpen(!open)} data-testid="docref-toggle"
        title="Consultar un documento cartográfico de época como referencia: no es la frontera vigente en ninguna fecha.">
        <span className="sx-tog__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 4h10l4 4v12H5zM15 4v4h4M8 13h8M8 17h6" /></svg></span>
        <span className="sx-tog__label"><span className="sx-long">{current ? `Referencia: ${current.label.split(' · ')[0]}` : 'Referencias de época'}</span><span className="sx-short" aria-hidden="true">{current ? current.label.split(' · ')[0]!.slice(0, 9) : 'Épocas'}</span></span>
        <span className="sx-ctl__mark" aria-hidden="true" />
      </button>
      {open && (
        <div className="sx-docref__menu" role="group" aria-label="Documentos cartográficos de referencia" data-testid="docref-menu">
          <p className="sx-docref__note">Documentos del IGN en revisión local. Son referencias cartográficas, <strong>no fronteras vigentes</strong> ni control efectivo; no cambian la fecha del relato.</p>
          <ul>
            {docs.map((d) => (
              <li key={d.id}><button type="button" aria-pressed={selected === d.id} onClick={() => { onSelect(selected === d.id ? null : d.id); setOpen(false); }} data-testid={`docref-${d.id}`}>{d.label}</button></li>
            ))}
            <li><button type="button" onClick={() => { onSelect(null); setOpen(false); }} disabled={!selected} data-testid="docref-none">Ocultar la referencia</button></li>
          </ul>
        </div>
      )}
    </div>
  );
}

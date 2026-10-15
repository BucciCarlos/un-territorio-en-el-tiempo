/** Portada: título, qué es y una invitación breve. Sin bloques metodológicos (las advertencias viven junto al mapa). */
export function Hero({ lead, onStart, tabbable = true }: { lead: string | null; onStart: () => void; tabbable?: boolean }) {
  return (
    <div className="hero">
      <p className="hero__eyebrow">Atlas histórico interactivo</p>
      <h1 className="hero__title">
        Un territorio <em>en el tiempo</em>
      </h1>
      <p className="hero__sub">Cómo se formó la Argentina</p>
      {lead && <p className="hero__lead">{lead}</p>}
      <button type="button" className="hero__cta" onClick={onStart} tabIndex={tabbable ? 0 : -1}>
        <span>Empezar el recorrido</span>
        <span className="hero__cta-arrow" aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

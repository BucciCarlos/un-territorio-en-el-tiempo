/**
 * Iconografía discreta de acontecimientos (piloto 7T-D): hasta tres símbolos, asignados SOLO a partir de un tipo ya registrado en el acontecimiento
 * (`history.kind`) o de la clase de su ubicación; nunca por palabras del título.
 *  · político-territorial → bandera (pactos, transiciones, jurisdicciones, organización constitucional…)
 *  · sitio histórico con emplazamiento comprobado → monumento
 *  · batalla o enfrentamiento → espadas cruzadas: el catálogo actual NO trae ningún acontecimiento con ese tipo; el símbolo queda listo, no se usa
 *    hasta que una revisión humana lo clasifique (un hecho militar no es automáticamente una batalla).
 * Solo se dibujan para los acontecimientos de la escena en curso; los de escenas anteriores conservan el punto simple.
 */
export type EventIconKind = 'politico' | 'sitio' | 'batalla';

const POLITICAL = new Set(['pacto', 'political-transition', 'separacion_institucional', 'organizacion_constitucional', 'reincorporacion_pactada', 'jurisdiction', 'administrative-reform', 'plan_legal', 'declaracion_juridica']);
const BATTLE = new Set(['batalla', 'combate', 'enfrentamiento_armado']);

export const EVENT_ICON_LABEL: Record<EventIconKind, string> = { politico: 'Acontecimiento político-territorial', sitio: 'Sitio histórico con emplazamiento identificado', batalla: 'Batalla o enfrentamiento' };

export function eventIconFor(kind: string | undefined, clase: string): EventIconKind | null {
  if (kind && BATTLE.has(kind)) return 'batalla';
  if (kind && POLITICAL.has(kind)) return 'politico';
  if (clase === 'emplazamiento_comprobado') return 'sitio';
  return null;
}

const PATH: Record<EventIconKind, string> = {
  politico: 'M-3.5 7.5 V-7.5 M-3.5 -7 H6.5 L3.5 -3.2 L6.5 0.6 H-3.5',
  sitio: 'M-5 7 H5 M-3.2 7 V-2 M3.2 7 V-2 M0 7 V-2 M-5.5 -2.8 H5.5 L0 -8 Z',
  batalla: 'M-6 -6 L6 6 M6 -6 L-6 6 M-6.5 -2.5 L-2.5 -6.5 M6.5 -2.5 L2.5 -6.5',
};

export function EventGlyph({ kind }: { kind: EventIconKind }) {
  return (
    <g className="sx-evicon" data-icon={kind}>
      <title>{EVENT_ICON_LABEL[kind]}</title>
      <circle className="sx-evicon__bg" r={9.5} />
      <path className="sx-evicon__mark" d={PATH[kind]} />
    </g>
  );
}

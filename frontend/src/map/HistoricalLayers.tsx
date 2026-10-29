import type { HistoricalLayout } from './historicalLayout';

/**
 * E18 · Capas 2, 3 y 5 del mapa histórico, en coordenadas de pantalla (tamaño fijo con cualquier zoom):
 *  · vínculos esquemáticos (debajo): arcos sin itinerario; punteado = vínculo de red, trazo continuo con punta = traslado,
 *    discontinuo con punta = separación o cambio de dependencia;
 *  · organizaciones de época: halo discontinuo en la sede documentada y rótulo en versalitas (NUNCA un límite);
 *  · asentamientos vigentes en la fecha (punto pequeño), en transición o anteriores de su secuencia (atenuados); las regiones documentadas
 *    sin sitio conocido solo se rotulan.
 * Los marcadores de acontecimientos de la escena (capa 4) se dibujan después, encima. Sin eventos de puntero ni foco: la información
 * accesible está en el texto de la escena y en la leyenda.
 */
export function HistoricalLayers({ layout }: { layout: HistoricalLayout }) {
  const { links, seats, cities } = layout;
  if (!links.length && !seats.length && !cities.length) return null;
  return (
    <g className="sx-hist" data-testid="historical-layers" aria-hidden="true" pointerEvents="none">
      {links.length > 0 && (
        <g className="sx-hlinks" data-capa="vinculos">
          {links.map((l) => (
            <g key={l.conn.id} className="sx-hlink" data-testid={`hlink-${l.conn.id}`} data-tipo={l.conn.tipo} data-enfasis={l.conn.enfasis}>
              <path className="sx-hlink__curve" d={l.d} />
              {l.head && <path className="sx-hlink__head" d={l.head} />}
              {l.label && <text className="sx-hlink__year" x={l.label.x} y={l.label.y} textAnchor="middle">{l.label.text}</text>}
            </g>
          ))}
        </g>
      )}
      {seats.length > 0 && (
        <g className="sx-horgs" data-capa="organizaciones">
          {seats.map((s) => (
            <g key={s.sede} className="sx-horg" data-testid={`horg-${s.sede}`} data-entidades={s.orgs.map((o) => o.entidad).join(' ')} data-plan={s.orgs.every((o) => o.plan) ? 'true' : undefined} data-estado={s.orgs.every((o) => o.estado === 'transicion') ? 'transicion' : 'vigente'}>
              <circle className="sx-horg__halo" cx={s.x} cy={s.y} r={s.r} />
              {s.label && (
                <text className="sx-horg__label" x={s.label.x} y={s.label.y} textAnchor={s.label.anchor}>
                  {s.label.lines.map((line, i) => <tspan key={i} x={s.label!.x} dy={i ? 12 : 0} data-estado={s.label!.estados[i]}>{line}</tspan>)}
                </text>
              )}
            </g>
          ))}
        </g>
      )}
      {cities.length > 0 && (
        <g className="sx-hcities" data-capa="asentamientos">
          {cities.map((m) => {
            const region = m.city.clase === 'region_documentada';
            return (
              <g key={m.key} className="sx-hcity" data-testid={`hcity-${m.key}`} data-asentamiento={m.city.asentamiento} data-state={m.city.estado} data-class={m.city.clase} data-under-event={m.city.bajoAcontecimiento ? 'true' : undefined}>
                {!region && (m.city.clase === 'emplazamiento_comprobado'
                  ? <rect className="sx-hcity__dot" x={m.x - 3} y={m.y - 3} width={6} height={6} transform={`rotate(45 ${m.x} ${m.y})`} />
                  : <circle className="sx-hcity__dot" cx={m.x} cy={m.y} r={m.city.estado === 'vigente' ? 2.6 : 2.4} />)}
                {m.label && <text className="sx-hcity__label" x={m.label.x} y={m.label.y} textAnchor={m.label.anchor}>{m.label.lines[0]}</text>}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

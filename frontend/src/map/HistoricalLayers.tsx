import type { HistoricalLayout } from './historicalLayout';

/**
 * E18/E19 · Capas del mapa histórico en coordenadas de pantalla (tamaño fijo con cualquier zoom). E19 separa MARCAS y RÓTULOS:
 *  · `marcas` (debajo de los acontecimientos): capa 2, vínculos esquemáticos sin itinerario (punteado = red, continuo con punta = traslado,
 *    discontinuo con punta = separación o dependencia); capa 3, sedes (aro pequeño fijo en pantalla: NUNCA un área ni un límite) y asentamientos
 *    vigentes, en transición o anteriores de su secuencia;
 *  · `rotulos` (capa 6, encima de todo): nombres y años, colocados por prioridad; un rótulo omitido por densidad no borra su marca.
 * Sin eventos de puntero ni foco: la información accesible está en el texto de la escena y en la leyenda.
 */
export function HistoricalLayers({ layout, part = 'todo' }: { layout: HistoricalLayout; part?: 'marcas' | 'rotulos' | 'todo' }) {
  const { links, seats, cities } = layout;
  if (!links.length && !seats.length && !cities.length) return null;
  const marcas = part !== 'rotulos', rotulos = part !== 'marcas';
  if (part === 'rotulos' && !links.some((l) => l.label) && !seats.some((s) => s.label) && !cities.some((c) => c.label)) return null;
  return (
    <g className={part === 'rotulos' ? 'sx-hist sx-hist--rotulos' : 'sx-hist'} data-testid={part === 'rotulos' ? 'historical-labels' : 'historical-layers'} data-capa-visual={part === 'rotulos' ? '6' : '2-3'} aria-hidden="true" pointerEvents="none">
      {links.length > 0 && (
        <g className="sx-hlinks" data-capa="vinculos">
          {links.map((l) => (
            <g key={l.conn.id} className="sx-hlink" data-testid={marcas ? `hlink-${l.conn.id}` : undefined} data-tipo={l.conn.tipo} data-enfasis={l.conn.enfasis}>
              {marcas && <path className="sx-hlink__curve" d={l.d} />}
              {marcas && l.head && <path className="sx-hlink__head" d={l.head} />}
              {rotulos && l.label && <text className="sx-hlink__year" x={l.label.x} y={l.label.y} textAnchor="middle">{l.label.text}</text>}
            </g>
          ))}
        </g>
      )}
      {seats.length > 0 && (
        <g className="sx-horgs" data-capa="organizaciones">
          {seats.map((s) => (
            <g key={s.sede} className="sx-horg" data-testid={marcas ? `horg-${s.sede}` : undefined} data-codigo="SE" data-entidades={s.orgs.map((o) => o.entidad).join(' ')} data-plan={s.orgs.every((o) => o.plan) ? 'true' : undefined} data-sede={s.orgs.every((o) => o.sedeEstado === 'posible') ? 'posible' : undefined} data-estado={s.orgs.every((o) => o.estado === 'transicion') ? 'transicion' : 'vigente'}>
              {marcas && <circle className="sx-horg__halo" cx={s.x} cy={s.y} r={s.r} data-radio-px={s.r} />}
              {rotulos && s.label && (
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
              <g key={m.key} className="sx-hcity" data-testid={marcas ? `hcity-${m.key}` : undefined} data-asentamiento={m.city.asentamiento} data-state={m.city.estado} data-class={m.city.clase} data-continuidad={m.city.continuidad ?? undefined} data-identidad={m.city.identidad} data-vigencia={m.city.vigencia?.estado} data-under-event={m.city.bajoAcontecimiento ? 'true' : undefined}>
                {marcas && !region && (m.city.clase === 'emplazamiento_comprobado'
                  ? <rect className="sx-hcity__dot" x={m.x - 3} y={m.y - 3} width={6} height={6} transform={`rotate(45 ${m.x} ${m.y})`} />
                  : <circle className="sx-hcity__dot" cx={m.x} cy={m.y} r={m.city.estado === 'vigente' ? 2.6 : 2.4} />)}
                {rotulos && m.label && <text className="sx-hcity__label" x={m.label.x} y={m.label.y} textAnchor={m.label.anchor}>{m.label.lines[0]}</text>}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

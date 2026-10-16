import type { PlacedMarker, PlacedTag } from './placesLayout';

/**
 * Capa de localizaciones históricas (7A y 7B-1). Cada elemento se dibuja según su CLASE, nunca según un dato libre:
 *   · referencia contemporánea → círculo hueco de línea continua, con su rótulo «· actual» (un lugar de HOY que orienta: no es el sitio histórico);
 *   · sitio verificado → rombo relleno; coordenada propuesta → anillo discontinuo (punteado si está en disputa) y, solo si la fuente declara el radio,
 *     un círculo de incertidumbre;
 *   · región aproximada y emplazamiento desconocido → no se dibujan como punto ni polígono: se muestran como FICHAS de región (rótulos de texto) y en el cajón.
 * Las fichas del estado actual se destacan y las de los otros estados de la secuencia quedan tenues: dan continuidad sin trazar ningún recorrido.
 * No hay líneas, flechas ni rutas. Todo es decorativo para lectores de pantalla: la información accesible está en el cajón «Mapa y límites».
 */
export function PlacesLayer({ markers, tags, pxPerMeter, compact = false }: { markers: PlacedMarker[]; tags: PlacedTag[]; pxPerMeter: (lat: number) => number; compact?: boolean }) {
  if (markers.length === 0 && tags.length === 0) return null;
  return (
    <g className="sx-places" data-testid="story-places" aria-hidden="true">
      {tags.map(({ tag, x, y, lines }) => (
        <g key={tag.placeId} className="sx-regiontag" data-compact={compact || undefined} data-testid={`region-tag-${tag.placeId}`} data-current={tag.current} data-past={tag.past} data-order={tag.order} transform={`translate(${x} ${y})`}>
          {tag.current ? (
            <>
              <text className="sx-regiontag__title" y={lines.length === 0 ? 5 : compact ? -10 : -3} textAnchor="middle">{tag.title}</text>
              {lines.length > 0 && (
                <text className="sx-regiontag__sub" y={compact ? 6 : 14} textAnchor="middle">
                  {lines.map((l, i) => <tspan key={i} x={0} dy={i ? 12 : 0}>{l}</tspan>)}
                </text>
              )}
            </>
          ) : (
            <text className="sx-regiontag__ghost" y={4} textAnchor="middle">{tag.short} · {tag.interval}</text>
          )}
        </g>
      ))}
      {markers.map(({ glyph: g, p, label }) => {
        const r = g.uncertaintyMeters ? Math.max(6, g.uncertaintyMeters * pxPerMeter(g.at![1])) : 0;
        const ref = g.kind === 'referencia_contemporanea';
        return (
          <g key={`${g.placeId}:${g.hypothesisId}`} className="sx-place" data-testid={`place-${g.placeId}-${g.hypothesisId}`} data-place={g.placeId} data-kind={g.kind} data-status={g.status} transform={`translate(${p[0]} ${p[1]})`}>
            {r > 0 && <circle className="sx-place__unc" r={r} />}
            {g.kind === 'sitio_verificado' ? <rect className="sx-place__dot sx-place__dot--site" x={-4.5} y={-4.5} width={9} height={9} transform="rotate(45)" /> : <circle className={`sx-place__dot ${ref ? 'sx-place__dot--ref' : 'sx-place__dot--hyp'}`} r={ref ? 4.2 : 5} />}
            {label && (
              <text className="sx-place__label" x={label.dx} y={label.dy} textAnchor={label.anchor}>
                {g.label}{ref && <><tspan className="sx-place__sep">{' · '}</tspan><tspan className="sx-place__now">actual</tspan></>}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

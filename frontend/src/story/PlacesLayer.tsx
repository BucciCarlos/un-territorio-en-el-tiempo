import type { PlaceGlyph } from '../domain/places';

/**
 * Capa de localizaciones históricas (7A): el soporte para dibujarlas, sin datos todavía. Cada hipótesis se dibuja según su CLASE, nunca según un dato libre:
 *   · sitio verificado → rombo relleno (el mismo rombo que ya usa el atlas para un emplazamiento identificado);
 *   · coordenada propuesta → anillo discontinuo hueco, más un círculo de incertidumbre SOLO si la fuente declara el radio;
 *   · en disputa → anillo punteado; región aproximada y emplazamiento desconocido → no se dibujan (se listan en el cajón): no se inventa un punto ni un polígono.
 * Solo existe en la vista local de revisión y es decorativa para lectores de pantalla (la información accesible está en el cajón cuando haya datos).
 */
export function PlacesLayer({ glyphs, at, pxPerMeter }: { glyphs: PlaceGlyph[]; at: (lonlat: [number, number]) => [number, number] | null; pxPerMeter: (lat: number) => number }) {
  const drawn = glyphs.flatMap((g) => {
    const p = g.at ? at(g.at) : null;
    return p ? [{ g, p }] : [];
  });
  if (drawn.length === 0) return null;
  return (
    <g className="sx-places" data-testid="story-places" aria-hidden="true">
      {drawn.map(({ g, p }) => {
        const r = g.uncertaintyMeters ? Math.max(6, g.uncertaintyMeters * pxPerMeter(g.at![1])) : 0;
        return (
          <g key={`${g.placeId}:${g.hypothesisId}`} className="sx-place" data-testid={`place-${g.placeId}-${g.hypothesisId}`} data-place={g.placeId} data-kind={g.kind} data-status={g.status} transform={`translate(${p[0]} ${p[1]})`}>
            {r > 0 && <circle className="sx-place__unc" r={r} />}
            {g.kind === 'sitio_verificado' ? <rect className="sx-place__dot sx-place__dot--site" x={-4.5} y={-4.5} width={9} height={9} transform="rotate(45)" /> : <circle className="sx-place__dot sx-place__dot--hyp" r={5} />}
          </g>
        );
      })}
    </g>
  );
}

import type { CapasHistoricas, CategoriaLeyenda } from '../../domain/territorios';

/** Filas de la leyenda para las capas históricas (E18): solo las categorías presentes en la escena. Cada estilo es distinto del de una
 *  delimitación reconstruida (atribución censal): ninguna sede ni vínculo usa la línea blanca continua de un límite. */
const ROWS: Record<Exclude<CategoriaLeyenda, 'sin_ubicar'>, { sw: string; strong: string; long: string; short: string; mobile?: boolean }> = {
  organizacion: { sw: 'sx-sw--horg', strong: 'Organización de época', long: ': sede documentada (halo y rótulo); sin límites trazados: no indica extensión ni control efectivo', short: ': sede, sin límites', mobile: true },
  organizacion_plan: { sw: 'sx-sw--horg-plan', strong: 'Organización proyectada', long: ': plan con sede prevista, no instalada', short: ': plan no instalado' },
  ciudad_vigente: { sw: 'sx-sw--hcity', strong: 'Ciudad existente en la fecha', long: ': desde su fundación o primera referencia; punto de la ciudad actual (◇ emplazamiento histórico comprobado)', short: ': punto de la ciudad actual' },
  ciudad_atenuada: { sw: 'sx-sw--hcity-old', strong: 'Asiento trasladado o abandonado', long: ': atenuado; deja de estar activo tras su traslado o abandono', short: ': ya no activo' },
  region_documentada: { sw: 'sx-sw--hregion', strong: 'Asiento regional', long: ': región documentada con sitio desconocido; el rótulo no marca un emplazamiento', short: ': región, sitio desconocido' },
  vinculo_red: { sw: 'sx-sw--hlink-red', strong: 'Vínculo de red', long: ': relación institucional y regional entre ciudades; no es una ruta ni prueba el origen de una expedición', short: ': no es una ruta' },
  traslado: { sw: 'sx-sw--hlink-traslado', strong: 'Traslado', long: ': arco esquemático entre el asiento anterior y el nuevo; itinerario desconocido', short: ': sin itinerario' },
  separacion: { sw: 'sx-sw--hlink-sep', strong: 'Separación o cambio de dependencia', long: ': relación documentada entre sedes; esquema, no frontera ni recorrido', short: ': esquema entre sedes' },
};
const ORDER: Array<Exclude<CategoriaLeyenda, 'sin_ubicar'>> = ['organizacion', 'organizacion_plan', 'ciudad_vigente', 'ciudad_atenuada', 'region_documentada', 'vinculo_red', 'traslado', 'separacion'];

export function LeyendaHistorica({ capas, open }: { capas: CapasHistoricas; open: boolean }) {
  const present = new Set(capas.categorias);
  return (
    <>
      {ORDER.filter((c) => present.has(c)).map((c) => {
        const r = ROWS[c];
        return (
          <p key={c} className="sx-legend__row" data-testid={`legend-h-${c}`} data-mobile={r.mobile ? 'true' : undefined}>
            <i className={`sx-sw ${r.sw}`} aria-hidden="true" /> <span><strong>{r.strong}</strong><span className="sx-legend__desc"><span className="sx-long">{r.long}</span><span className="sx-short">{r.short}</span></span></span>
          </p>
        );
      })}
      {open && capas.redes.map((r) => (
        <p key={r.id} className="sx-legend__row" data-testid={`legend-h-red-${r.id}`}><i className="sx-sw sx-sw--hlink-red" aria-hidden="true" /> <span><strong>{r.rotulo}</strong> <span className="sx-legend__desc">{r.nota}</span></span></p>
      ))}
      {open && capas.sinUbicar.length > 0 && (
        <p className="sx-legend__row sx-legend__row--hnote" data-testid="legend-h-sin-ubicar">
          <i className="sx-sw sx-sw--hnone" aria-hidden="true" /> <span><strong>Sin ubicar en el mapa</strong> <span className="sx-legend__desc">(vigentes o nombrados en esta escena, sin punto registrado; no se inventa uno): {capas.sinUbicar.map((s) => s.nombre).join(' · ')}</span></span>
        </p>
      )}
    </>
  );
}

import type { CapasHistoricas, CategoriaLeyenda } from '../../domain/territorios';
import type { Prioridad } from '../../temporal/consulta';

/** Filas de la leyenda para las capas históricas (E18/E19): solo las categorías PRESENTES en la consulta. Cada estilo es distinto del de una
 *  delimitación reconstruida (atribución censal): ninguna sede ni vínculo usa la línea blanca continua de un límite. E19: cada fila declara su
 *  prioridad (P0 imprescindible · P1 contexto sustentado · P2 secundaria); en pantallas angostas solo se muestran P0 y P1 marcadas. */
const ROWS: Record<Exclude<CategoriaLeyenda, 'sin_ubicar'>, { sw: string; strong: string; long: string; short: string; mobile?: boolean; p: Prioridad }> = {
  organizacion: { sw: 'sx-sw--horg', strong: 'Sede de organización', long: ': aro de tamaño fijo en la sede documentada; sin límites trazados: no indica extensión ni control efectivo', short: ': sede, sin límites', mobile: true, p: 'P1' },
  sede_posible: { sw: 'sx-sw--horg-posible', strong: 'Sede posible', long: ': aro punteado; la sede consta como probable o candidata en fuentes secundarias, no como documentada', short: ': sede no documentada', mobile: true, p: 'P1' },
  organizacion_plan: { sw: 'sx-sw--horg-plan', strong: 'Organización proyectada', long: ': plan con sede prevista, no instalada', short: ': plan no instalado', p: 'P1' },
  ciudad_vigente: { sw: 'sx-sw--hcity', strong: 'Ciudad existente en la fecha', long: ': desde su fundación o primera referencia; punto de la ciudad actual (◇ emplazamiento histórico comprobado)', short: ': punto de la ciudad actual', p: 'P1' },
  continuidad_sin_clasificar: { sw: 'sx-sw--hnone', strong: 'Continuidad sin clasificar', long: ': la ciudad se muestra como contexto desde su fundación; su continuidad posterior aún no está documentada en el atlas (no equivale a «hasta hoy»)', short: ': continuidad sin documentar', p: 'P2' },
  ciudad_atenuada: { sw: 'sx-sw--hcity-old', strong: 'Asiento trasladado o abandonado', long: ': atenuado durante el traslado o el abandono; después deja de estar activo', short: ': ya no activo', p: 'P0' },
  region_documentada: { sw: 'sx-sw--hregion', strong: 'Asiento regional', long: ': región documentada con sitio desconocido; el rótulo no marca un emplazamiento', short: ': región, sitio desconocido', p: 'P1' },
  vinculo_red: { sw: 'sx-sw--hlink-red', strong: 'Vínculo de red', long: ': relación institucional y regional entre ciudades; no es una ruta ni prueba el origen de una expedición', short: ': no es una ruta', p: 'P2' },
  traslado: { sw: 'sx-sw--hlink-traslado', strong: 'Traslado', long: ': conexión esquemática entre el asiento anterior y el nuevo de una misma ciudad; itinerario desconocido', short: ': sin itinerario', mobile: true, p: 'P0' },
  separacion: { sw: 'sx-sw--hlink-sep', strong: 'Separación o cambio de dependencia', long: ': relación documentada entre sedes; esquema, no frontera ni recorrido', short: ': esquema entre sedes', p: 'P2' },
};
const ORDER: Array<Exclude<CategoriaLeyenda, 'sin_ubicar'>> = ['traslado', 'ciudad_atenuada', 'organizacion', 'sede_posible', 'organizacion_plan', 'ciudad_vigente', 'region_documentada', 'continuidad_sin_clasificar', 'vinculo_red', 'separacion'];

export function LeyendaHistorica({ capas, open }: { capas: CapasHistoricas; open: boolean }) {
  const present = new Set(capas.categorias);
  return (
    <>
      {ORDER.filter((c) => present.has(c) && (open || ROWS[c].p !== 'P2' || c === 'vinculo_red' || c === 'separacion')).map((c) => {
        const r = ROWS[c];
        return (
          <p key={c} className="sx-legend__row" data-testid={`legend-h-${c}`} data-prioridad={r.p} data-mobile={r.mobile ? 'true' : undefined}>
            <i className={`sx-sw ${r.sw}`} aria-hidden="true" /> <span><strong>{r.strong}</strong><span className="sx-legend__desc"><span className="sx-long">{r.long}</span><span className="sx-short">{r.short}</span></span></span>
          </p>
        );
      })}
      {open && capas.redes.map((r) => (
        <p key={r.id} className="sx-legend__row" data-testid={`legend-h-red-${r.id}`} data-prioridad="P2"><i className="sx-sw sx-sw--hlink-red" aria-hidden="true" /> <span><strong>{r.rotulo}</strong> <span className="sx-legend__desc">{r.nota}</span></span></p>
      ))}
      {open && capas.sinUbicar.length > 0 && (
        <p className="sx-legend__row sx-legend__row--hnote" data-testid="legend-h-sin-ubicar" data-prioridad="P2">
          <i className="sx-sw sx-sw--hnone" aria-hidden="true" /> <span><strong>Sin ubicar en el mapa</strong> <span className="sx-legend__desc">(vigentes o nombrados en esta fecha, sin punto registrado; no se inventa uno): {capas.sinUbicar.map((s) => s.nombre).join(' · ')}</span></span>
        </p>
      )}
    </>
  );
}

import type {SceneEvent} from '../scenes';
import type {TerritoriosDoc} from '../../domain/territorios';
import type {GeoBase} from '../../domain/geoBase';
import type {NarrativeProcess} from './narrativeProcesses';

/** Referencias físicas YA presentes en la compilación. Su posición no acredita un sitio histórico,
 * un territorio indígena, una concesión o un itinerario. No importa un catálogo privado alternativo. */
export function earlyRegionalProcess(event: SceneEvent, doc: TerritoriosDoc | null, base?: GeoBase | null): NarrativeProcess | null {
  const expedition = doc?.expediciones?.find(x=>x.eventos.includes(event.key));
  let reference = base?.referencias.find(x=>x.id==='altiplano');
  let label='',precision='',landDirection: NarrativeProcess['landDirection'];
  let radius=8;
  if (event.key==='6R:magallanes-san-julian-1520' && expedition) {
    reference=base?.referencias.find(x=>x.id==='patagonia');
    label='Contacto Aónikenk · referencia patagónica';
    precision='Región aproximada; no territorio ni sitio de contacto'; radius=12;
  } else if(event.key==='6R:almagro-noa-1535-1536' && expedition) {
    label='Almagro · Noroeste hacia Chile';
    precision='Dirección terrestre ilustrativa; sin pasos ni itinerario';landDirection='hacia_chile';
  } else if(event.key==='6R:rojas-entrada-1543-1546' && expedition) {
    label='Entrada de Rojas, Gutiérrez y Heredia';
    precision='Puna y valles: referencia regional; sin recorrido';landDirection='entrada_desde_el_norte';
  } else if(event.key==='6S:T04' && event.record.history?.entities.some(x=>x.id==='6S:E-PERU')) {
    label='Contexto andino de las dependencias';
    precision='Referencia geográfica; no sede ni límites virreinales';radius=22;
  } else return null;
  if(!reference) return null;
  // El valle documentado orienta las entradas del Noroeste, sin anticipar la presencia del Barco II.
  const valley=landDirection ? doc?.asentamientos.find(x=>x.id==='barco-ii')?.ubicaciones.find(x=>x.punto?.clase==='region_documentada')?.punto : null;
  const anchor: [number,number] = valley ? [valley.lon,valley.lat] : reference.at;
  return {id:`${event.key}:referencia-regional`,eventId:event.key,family:event.key==='6S:T04'?'administracion':'exploracion',
    anchor,anchorId:valley?'referencia-fisica-valle-calchaqui':`referencia-fisica-${reference.id}`,regional:true,label,precision,
    basis:`referencia-regional:${expedition?.segun ?? event.key}; orientación física existente`,maritimeDirection:false,
    ...(landDirection?{landDirection}:{}),frameRadius:radius};
}

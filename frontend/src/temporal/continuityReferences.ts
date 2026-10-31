import type {VistaEstado} from './estadoAtlas';
export interface ContinuityReference {entidad:string;nombre:string;grupo:string;corte:number;desde:string;hasta:string}
/** El marco principal parcial-v1 no mezcla portadores. Una referencia complementaria conserva,
 * por separado, un grupo del MISMO estado que sigue aplicable a TODA la consulta. No es un nuevo marco. */
export function continuityReferences(v:VistaEstado|null):ContinuityReference[]{
 if(!v?.fecha||!v.parcial||v.resultado.consulta.tipo==='censo')return [];
 const {desde,hasta}=v.fecha;
 return v.parcial.entidades.flatMap(e=>{
  if(e.motivo!=='aplicable_en_otro_portador')return [];
  const t=e.tramos.filter(t=>t.desde<=desde&&hasta<=t.hasta).sort((a,b)=>Math.abs(Number(a.portador.slice(-4))-Number(desde.slice(0,4)))-Math.abs(Number(b.portador.slice(-4))-Number(desde.slice(0,4)))||a.portador.localeCompare(b.portador))[0];
  return t?[{entidad:e.entidad,nombre:e.nombre,grupo:t.grupo,corte:Number(t.portador.slice(-4)),desde:t.desde,hasta:t.hasta}]:[];
 });
}

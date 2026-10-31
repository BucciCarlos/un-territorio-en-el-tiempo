import type {CSSProperties} from 'react';
import type {Scene} from '../scenes';
import type {FechaMapa,TerritoriosDoc} from '../../domain/territorios';
export interface EarlyDiagram {kind:'concesiones'|'institucion'|'traslados';title:string;note:string;nodes:Array<{id:string;label:string;detail:string;previous:boolean}>}
/** Diagramas de relaciones sin coordenadas: ni sus nodos ni sus vínculos localizan un sitio o límite. */
export function earlyDiagram(scene:Scene|null,focus:string|null,futuros:ReadonlySet<string>,_doc:TerritoriosDoc|null,fecha:FechaMapa|null):EarlyDiagram|null{
 if(!scene||scene.excluded||!fecha)return null;
 const events=scene.events.filter(e=>!futuros.has(e.key)&&!e.retained&&!e.record.retained&&(!focus||focus===e.key));
 const concessions=events.filter(e=>e.record.history?.kind==='concesion');
 if(concessions.length)return {kind:'concesiones',title:'Concesiones nominales de la Corona',note:'Esquema no geográfico · conceder no es ocupar; sin límites reconstruidos',nodes:concessions.flatMap(e=>(e.record.history?.entities??[]).map(x=>({id:e.key,label:x.title,detail:'Pretensión jurídica · no ciudad ni viaje',previous:false})))};
 const peru=events.find(e=>e.key==='6S:T04'&&e.record.history?.entities.some(x=>x.id==='6S:E-PERU'));
 if(peru)return {kind:'institucion',title:'Creación ≠ instalación',note:'Esquema institucional no geográfico · sin sede puntual ni frontera',nodes:[{id:peru.key,label:'Virreinato del Perú',detail:'Lima: sede documental; instalación en otro momento',previous:false}]};
 return null;
}
export function EarlyProcessDiagram({diagram,style}:{diagram:EarlyDiagram;style?:CSSProperties}){
 const n=diagram.nodes.length,width=460,height=106,step=(width-44)/Math.max(n,1);
 return <aside className="sx-early-diagram" data-testid="early-process-diagram" data-kind={diagram.kind} style={style} aria-label={diagram.title}>
 <strong>{diagram.title}</strong>
 <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${diagram.title}. ${diagram.note}`}>
 {diagram.nodes.map((node,i)=>{const x=22+step*(i+.5),y=20;return <g key={node.id} data-node={node.id} data-previous={node.previous}>
 {i>0&&diagram.kind==='traslados'&&<g className="sx-early-diagram__link"><line x1={x-step+17} x2={x-17} y1={y} y2={y}/><path d={`M${x-24} ${y-4} L${x-17} ${y} L${x-24} ${y+4}`}/></g>}
 <circle cx={x} cy={y} r={diagram.kind==='traslados'?9:17}/>
 {diagram.kind!=='traslados'&&<path d={`M${x-9} ${y-2} H${x+9} L${x} ${y-9} Z M${x-9} ${y+9} H${x+9} M${x-6} ${y} V${y+7} M${x} ${y} V${y+7} M${x+6} ${y} V${y+7}`}/>}
 <text x={x} y={y+30} textAnchor="middle">{node.label.split(':')[0]}</text>
 <text className="sx-early-diagram__detail" x={x} y={y+47} textAnchor="middle">{diagram.kind==='traslados'?node.detail.split(' · ')[0]:node.label.split(':')[1]??node.detail.split(';')[0]}</text>
 <text className="sx-early-diagram__detail" x={x} y={y+63} textAnchor="middle">{diagram.kind==='traslados'?node.detail.split(' · ')[1]:diagram.kind==='concesiones'?'Pretensión jurídica, no ocupación':'Instalación en otro momento'}</text>
 </g>})}
 </svg><small>{diagram.note}</small></aside>;
}

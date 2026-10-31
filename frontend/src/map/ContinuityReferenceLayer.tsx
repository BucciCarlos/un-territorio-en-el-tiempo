import {useId,useMemo}from'react';import type{GeoProjection}from'd3-geo';
import type{FetchLike}from'../data/loader';import{useAttribution}from'../story/useAttribution';import{buildAttributionPaths}from'./attributionPaths';
import type{ContinuityReference}from'../temporal/continuityReferences';
/** Rellenos independientes, sin arcos ni costuras entre portadores. La trama los distingue del marco principal. */
export function ContinuityReferenceLayer({corte,file,items,projection,dataBase,fetchImpl}:{corte:number;file:string;items:ContinuityReference[];projection:GeoProjection;dataBase:string;fetchImpl?:FetchLike}){
 const {doc}=useAttribution(dataBase,fetchImpl,corte,file);const key=items.map(x=>x.grupo).sort().join('|');const id=`continuidad-${useId().replace(/:/g,'')}`;
 const built=useMemo(()=>doc?buildAttributionPaths(doc,p=>projection(p)as[number,number]|null,new Set(key.split('|'))):null,[doc,projection,key]);
 if(!doc||!built)return null;
 return <g data-testid="continuity-reference-layer" data-layer-role="retrospective_context_reference" data-corte={corte} data-boundaries="not_joined" pointerEvents="none" aria-hidden="true">
 <defs><pattern id={id} patternUnits="userSpaceOnUse" width="7" height="7"><path d="M-1 1 L1 -1 M0 7 L7 0 M6 8 L8 6" fill="none" stroke="#cbb779" strokeWidth=".8" opacity=".65"/></pattern></defs>
 {built.groups.map(g=>g.d&&<path key={g.id} d={g.d} fill={`url(#${id})`} fillRule="evenodd" data-context-group={g.id}><title>{items.find(x=>x.grupo===g.id)?.nombre}: referencia retrospectiva de {corte}; sin ensamblar límites</title></path>)}
 </g>;
}

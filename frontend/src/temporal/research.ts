/** 6Q-C: conecta el detalle documental 6R/6S al contrato temporal 6Q-A.
 * El catálogo es de revisión. La distribución pública continúa exclusivamente en 6P.
 */
import type { NarrativeEventsPackage } from '../domain/narrativeEvents';
import type { Provenance, TemporalCatalog, TerritorialEntity, SettlementEntity } from './model';
import { adaptEventDate, pendingPublication } from './adapters';
import { unknownDate, unknownInterval } from './time';
export function adaptResearchCatalog(pkg: NarrativeEventsPackage): TemporalCatalog {
  const catalog: TemporalCatalog = { sources: [], entities: [], events: [], relations: [], geometries: [], layers: [] };
  const usedSources = new Set<string>();
  const entities = new Map<string, TerritorialEntity | SettlementEntity>();
  const relations = new Set<string>();
  const license = { name: 'Síntesis factual; derechos de reproducciones pendientes según fuente', status: 'pending' as const };
  const provenance = (ids: string[], unit: string, supports: string): Provenance => {
    ids.forEach(id=>usedSources.add(id));
    return { evidence: ids.map(sourceId=>({sourceId, locator: pkg.fuentes[sourceId]?.lectura || 'Pasajes y reservas de la ficha documental', supports})), license,
      publication: pendingPublication(['event:'+unit]) };
  };
  const precision = (note: string) => ({kind:'unknown' as const, datum:null, errorMeters:null, note: note || 'Sin localización puntual'});
  for (const e of Object.values(pkg.events)) {
    const h=e.history; if(!h || e.retained)continue;
    const sourceIds=[...new Set(e.sources?.map(s=>s.ref)??[])];
    const prov=provenance(sourceIds,e.key,e.summary??e.title);
    const representation={kind:'none' as const,reason:h.representation.reason,documentSourceIds:sourceIds};
    const owned=[];
    for(const r of h.entities) {
      const interval=unknownInterval('Etapa documental; no equivale a vigencia geométrica');
      interval.start=r.start?adaptEventDate(r.start):unknownDate('Inicio sin documentar');interval.end=r.end?adaptEventDate(r.end):unknownDate('Fin sin documentar');
      const id='entity:'+r.id;
      entities.set(id,{...provenance(r.sourceIds,e.key,r.title),id,title:r.title,summary:r.claim,limitations:[r.limitations],time:{entityInterval:interval},representation:{...representation,documentSourceIds:r.sourceIds},precision:precision(r.precision),kind:'territory',entityType:'jurisdiction',claim:'nominal'});
      owned.push(id);
    }
    if(h.continuity) {
      const id='settlement:'+e.id;
      entities.set(id,{...prov,id,title:e.title,summary:e.summary??e.title,limitations:e.reservas??[],time:{},representation,precision:precision(h.locationPrecision),kind:'settlement',continuityGroup:h.continuity.group});
      owned.push(id);
    }
    for(const r of h.relations) {
      if(relations.has(r.id))continue;
      relations.add(r.id);
      // Un extremo nombrado en una relación no recibe fechas, control ni precisión de otra entidad.
      const entityId=(x: {id:string;label:string})=>{
        const id=(x.id.startsWith('6S:')?'entity:':'settlement:')+x.id;
        if(!entities.has(id))entities.set(id,{...provenance(r.sourceIds,e.key,r.type),id,title:x.label,summary:r.type,limitations:[r.description||'Alcance limitado al vínculo documentado'],time:{},representation:{...representation,documentSourceIds:r.sourceIds},precision:precision('Extremo documental sin localización'),kind:'territory',entityType:'other',claim:'unspecified'});
        return id;
      };
      catalog.relations.push({...provenance(r.sourceIds,e.key,r.type),id:'relation:'+r.id,fromIds:r.from.map(entityId),toIds:r.to.map(entityId),eventId:'research-event:'+e.key,time:{eventDate:adaptEventDate(r.date)},description:r.description||r.type,sourceRelationType:r.type,originContinuity:r.originContinues?'continues':'ends-phase',relationType:r.type.includes('traslado')?'relocation':'other',spatialOperation:'none'});
    }
    catalog.events.push({...prov,id:'research-event:'+e.key,title:e.title,summary:e.summary??e.title,limitations:e.reservas??[],time:h.entities.length?{legalDate:adaptEventDate(h.start)}:{eventDate:adaptEventDate(h.start)},representation,precision:precision(h.locationPrecision),kind:'event',eventType:h.entities.length?'legal':h.continuity?'relocation':'other',entityIds:owned,thread:'main'});
  }
  catalog.entities=[...entities.values()];
  catalog.sources=[...usedSources].map(id=>({id,title:pkg.fuentes[id]?.title||id,url:pkg.fuentes[id]?.url||null,license,documentDate:unknownDate('Fecha de producción distinta de la fecha del acontecimiento')}));
  return catalog;
}

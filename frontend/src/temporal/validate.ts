import type { GeometryRecord, Provenance, Representation, TemporalCatalog, TemporalEvidence } from './model';
import { validDate, validInterval } from './time';

/** Coherencia del contrato, nunca certificación histórica, jurídica o de publicación. */
export function validateTemporalCatalog(catalog: TemporalCatalog): string[] {
  const errors: string[] = [];
  const collections = [catalog.sources, catalog.entities, catalog.events, catalog.relations, catalog.geometries, catalog.layers];
  const allIds = new Set<string>();
  for (const rows of collections) for (const row of rows) {
    if (!row.id || allIds.has(row.id)) errors.push('ID vacío o duplicado: ' + row.id);
    allIds.add(row.id);
  }
  const sources = new Set(catalog.sources.map((s) => s.id));
  const entities = new Set(catalog.entities.map((e) => e.id));
  const events = new Set(catalog.events.map((e) => e.id));
  const records = new Set([...entities, ...events]);
  const geometries = new Map(catalog.geometries.map((g) => [g.id, g]));
  const checkRef = (id: string, target: Set<string>, owner: string) => {
    if (!target.has(id)) errors.push('Referencia rota: ' + owner + ' → ' + id);
  };
  const provenance = (owner: string, p: Provenance) => {
    if (!p.evidence.length) errors.push('Falta evidencia: ' + owner);
    for (const e of p.evidence) {
      checkRef(e.sourceId, sources, owner);
      if (!e.locator || !e.supports) errors.push('Evidencia sin pasaje o alcance: ' + owner);
    }
    if (!p.license.name || !['verified', 'pending', 'restricted'].includes(p.license.status)) errors.push('Licencia inválida: ' + owner);
    if (p.publication.publicable !== false || !['pending', 'excluded'].includes(p.publication.status) || !p.publication.reason)
      errors.push('Aprobación no autorizada en 6Q-A: ' + owner);
  };
  const temporal = (owner: string, time: TemporalEvidence) => {
    for (const [key, value] of Object.entries(time)) {
      if (!value) continue;
      const valid = ['sceneInterval', 'entityInterval', 'relationInterval', 'geometryValidity'].includes(key) ? validInterval(value) : validDate(value);
      if (!valid) errors.push('Tiempo inválido: ' + owner + '.' + key);
    }
  };
  const precision = (owner: string, p: GeometryRecord['precision']) => {
    if (!p.note || (p.errorMeters !== null && (!Number.isFinite(p.errorMeters) || p.errorMeters < 0))) errors.push('Precisión inválida: ' + owner);
  };
  const representation = (owner: string, r: Representation) => {
    if (r.kind === 'none') {
      if (!r.reason) errors.push('Falta motivo sin geometría: ' + owner);
      for (const id of r.documentSourceIds) checkRef(id, sources, owner);
      return;
    }
    const g = geometries.get(r.geometryId);
    if (!g) { errors.push('Geometría ausente: ' + owner); return; }
    if (r.kind === 'historical-point' && (g.shape !== 'point' || g.quality !== 'verified' || g.role === 'current-reference')) errors.push('Punto histórico sin verificar: ' + owner);
    if (r.kind === 'contextual-region' && (g.role !== 'contextual-region' || g.quality !== 'contextual')) errors.push('Región contextual incompatible: ' + owner);
    if (r.kind === 'verified-geometry' && (g.quality !== 'verified' || g.role === 'contextual-region')) errors.push('Geometría histórica incompatible: ' + owner);
  };
  for (const source of catalog.sources) {
    if (!source.title || !source.license.name || !validDate(source.documentDate)) errors.push('Fuente inválida: ' + source.id);
  }
  for (const record of [...catalog.entities, ...catalog.events]) {
    provenance(record.id, record); temporal(record.id, record.time); precision(record.id, record.precision);
    representation(record.id, record.representation);
  }
  for (const event of catalog.events) for (const id of event.entityIds) checkRef(id, entities, event.id);
  for (const relation of catalog.relations) {
    provenance(relation.id, relation);
    if (!relation.fromIds.length || !relation.toIds.length) errors.push('Relación sin extremos: ' + relation.id);
    for (const id of [...relation.fromIds, ...relation.toIds]) checkRef(id, entities, relation.id);
    if (relation.eventId !== null) checkRef(relation.eventId, events, relation.id);
    temporal(relation.id, relation.time);
    if (!relation.description || !relation.sourceRelationType) errors.push('Relación sin alcance: ' + relation.id);
    if (relation.spatialOperation !== 'none') errors.push('Operación espacial inferida: ' + relation.id);
  }
  for (const g of catalog.geometries) {
    provenance(g.id, g); precision(g.id, g.precision);
    if (!g.interpretation || !g.resource.href || g.resource.href.startsWith('/') || g.resource.href.includes('://')
      || g.resource.href.split('/').includes('..')) errors.push('Recurso o alcance inválido: ' + g.id);
    if (g.validity && !validInterval(g.validity)) errors.push('Vigencia geométrica inválida: ' + g.id);
    if (!['candidate', 'contextual', 'statistical-reconstruction', 'current-reference', 'verified'].includes(g.quality)) errors.push('Calidad inválida: ' + g.id);
    if (!['census-divisions', 'current-reference', 'contextual-region'].includes(g.role) && !['verified', 'candidate'].includes(g.quality)) errors.push('Geometría temática sin verificar: ' + g.id);
    if (g.quality === 'verified' && !g.validity) errors.push('Falta vigencia documentada: ' + g.id);
    if (g.role === 'census-divisions' && g.quality !== 'statistical-reconstruction') errors.push('Censo reclasificado: ' + g.id);
    if (g.role === 'current-reference' && g.quality !== 'current-reference') errors.push('Referencia actual reclasificada: ' + g.id);
    if (g.role === 'contextual-region' && g.quality !== 'contextual') errors.push('Contexto reclasificado: ' + g.id);
  }
  for (const layer of catalog.layers) {
    provenance(layer.id, layer); temporal(layer.id, layer.time); precision(layer.id, layer.precision);
    if (layer.defaultEnabled !== false) errors.push('Capa activada sin elección: ' + layer.id);
    if (!layer.interpretation.represents || !layer.interpretation.doesNotRepresent) errors.push('Alcance incompleto: ' + layer.id);
    if (layer.kind === 'census-divisions' && !layer.time.censusReference) errors.push('Censo sin referencia temporal: ' + layer.id);
    for (const id of layer.recordIds) checkRef(id, records, layer.id);
    for (const id of layer.geometryIds) {
      const g = geometries.get(id);
      if (!g) { errors.push('Geometría ausente: ' + layer.id); continue; }
      const contextual = g.role === 'contextual-region' && ['nominal-jurisdiction', 'documented-control', 'indigenous-presence', 'settlements', 'expeditions-relocations'].includes(layer.kind);
      if (g.role !== layer.kind && !contextual) errors.push('Uso geométrico incompatible: ' + layer.id);
      if (layer.kind === 'historical-boundary' && (g.quality !== 'verified' || g.shape !== 'polygon')) errors.push('Frontera sin polígono verificado: ' + layer.id);
      if (layer.kind === 'settlements' && !contextual && g.shape !== 'point') errors.push('Asentamiento sin punto: ' + layer.id);
      if (layer.kind === 'expeditions-relocations' && !contextual && g.shape !== 'line') errors.push('Expedición sin ruta documentada: ' + layer.id);
    }
  }
  return errors;
}

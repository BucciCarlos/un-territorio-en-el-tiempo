import type { EventRecord, NarrativeEventsPackage } from '../domain/narrativeEvents';
import { RefSources } from './EventViews';

const kindLabel: Record<string, string> = {
  context: 'Contexto histórico', foundation: 'Fundación urbana', 'foundation-and-relocation': 'Fundación y traslado',
  'foundation-and-abandonment': 'Establecimiento y abandono', settlement: 'Establecimiento temporal',
  'refoundation-and-relocation': 'Refundación y traslado', relocation: 'Traslado', jurisdiction: 'Cambio de jurisdicción',
  'administrative-reform': 'Reorganización administrativa', 'maritime-exploration': 'Exploración marítima',
  'maritime-river-exploration': 'Exploración marítima y fluvial', 'overland-expedition': 'Entrada terrestre',
  'political-transition': 'Cambio de autoridad',
};
function precisionLabel(value: string) {
  if (value.startsWith('year') || value === 'anio') return 'Año; no se afirma un día exacto';
  if (value === 'dia') return 'Día citado por la fuente; ver reservas documentales';
  if (value.startsWith('day') || value === 'documented-days-in-secondary-edition') return 'Día referido por bibliografía; cotejo documental según las reservas';
  if (value === 'mes' || value === 'month') return 'Mes';
  if (value === 'broad-period') return 'Período amplio, sin fecha única';
  if (value === 'interval-years') return 'Intervalo anual';
  if (value === 'provisional-creation-and-confirmation') return 'Creación provisional y confirmación en actos separados';
  if (value === 'law-date-and-implementation-period') return 'Fecha de la norma distinta del período de aplicación';
  if (value === 'foundation-day reported; relocation interval') return 'Día referido de fundación e intervalo de traslado';
  return value;
}
const locationLabels: Record<string, string> = { B: 'Referencia regional, sin sitio puntual verificado', C: 'Referencia contextual, sin emplazamiento histórico verificado', D: 'Información documental sin localización verificada' };
const locationLabel = (value: string) => locationLabels[value] ?? value;

/**
 * Relaciones tipográficas, sin traducción espacial. Todo el contenido procede de la unidad de acontecimiento.
 * En la escena (`compact`) se ve qué cambió —fecha, tipo y de → a— y las precisiones (continuidad, tipo de relación, reservas) quedan en un
 * desplegable; en la pestaña de evidencia se muestra completa.
 */
export function Transformation({ record, compact = false }: { record: EventRecord; compact?: boolean }) {
  const h = record.history;
  if (!h) return null;
  const rel = h.relations[0];
  const detail = rel ? `${rel.date} · ${rel.type}. ${rel.originContinues ? 'La entidad de origen conserva continuidad.' : 'Cambia una etapa o relación institucional.'}` : null;
  return <div className="sx-transformation" data-testid="historical-transformation">
    <p><strong>{h.start}</strong> · {kindLabel[h.kind] ?? h.kind.replaceAll('_', ' ')}</p>
    {rel && <div key={rel.id} className="sx-transformation__relation" data-relation-id={rel.id}>
      <p>{rel.from.map(e => e.label).join(' · ')} <span aria-label="se relaciona con">→</span> {rel.to.map(e => e.label).join(' · ')}</p>
      {!compact && <p className="muted">{detail}</p>}
    </div>}
    {compact
      ? <details className="sx-transformation__more"><summary>Continuidad y reservas</summary>{detail && <p className="muted">{detail}</p>}<p className="muted">{h.representation.reason}</p></details>
      : <p className="muted">{h.representation.reason}</p>}
  </div>;
}

export function HistoricalEvidence({ rec, pkg }: { rec: EventRecord; pkg: NarrativeEventsPackage }) {
  const h = rec.history;
  if (!h) return null;
  const sources = (ids: string[]) => <RefSources refs={ids.map(ref => ({ ref, locators: [], lectura: null }))} catalog={pkg.fuentes} />;
  return <section data-testid="historical-evidence" aria-label="Relaciones y evidencia histórica">
    <Transformation record={rec} />
    <p><strong>Precisión temporal:</strong> {precisionLabel(h.precision)}. <strong>Localización:</strong> {locationLabel(h.locationPrecision)}.</p>
    {h.relations.length > 0 && <details data-testid="historical-relations"><summary>Relaciones y cambios ({h.relations.length})</summary>
      {h.relations.map(r => <article key={r.id} className="source"><h4>{r.from.map(x=>x.label).join(' · ')} → {r.to.map(x=>x.label).join(' · ')}</h4><p>{r.date} · {r.type}. {r.description}</p><p>Relación conceptual; no representa una ruta ni una operación sobre superficies.</p>{sources(r.sourceIds)}</article>)}
    </details>}
    {h.entities.length > 0 && <details data-testid="historical-entities"><summary>Entidades y dependencias ({h.entities.length})</summary>
      {h.entities.map(e => <article key={e.id} className="source"><h4>{e.title}</h4><p>{e.claim}. Autoridad: {e.authority}. {e.seat && `Sede: ${e.seat}.`}</p><p>Etapa documental: {e.start || 'inicio sin precisar'}{e.end && ` — ${e.end}`}. Estas fechas no afirman vigencia de una geometría.</p><p>{e.limitations}</p>{sources(e.sourceIds)}</article>)}
    </details>}
    {h.expeditions.map(e => <details key={e.id}><summary>Expedición: {e.actors}</summary><p>{e.period}. Procedencia indicada: {e.origin}. Región mencionada: {e.region}.</p><p>{e.outcome}. {e.limitations}. Itinerario desconocido; sin ruta trazada.</p>{sources(e.sourceIds)}</details>)}
    {h.connections?.map(c => <details key={c.destination} data-testid="colonial-connection"><summary>{c.origin} y {c.destination}: relación indirecta</summary><p>{c.date}. {c.type}.</p><p>{c.note} Origen de la expedición: no acreditado en las fuentes integradas.</p>{c.actors.length > 0 && <p>Actores: {c.actors.join('; ')}.</p>}{sources(c.sourceIds)}</details>)}
    {h.presence?.map(p => <details key={p.people} data-testid="indigenous-evidence"><summary>Presencia documentada: {p.people}</summary><p>{p.evidence}</p><p>{p.period}. {p.location}: {p.precision}.</p><p>{p.uncertainty}</p>{sources(p.sourceIds)}</details>)}
  </section>;
}

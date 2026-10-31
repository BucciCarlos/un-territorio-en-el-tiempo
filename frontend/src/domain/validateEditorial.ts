import type { EditorialData } from './editorial';
import type { AtlasData } from './types';
import type { IntegrityIssue } from './validate';

/**
 * Verificación del paquete editorial provisional. Impide, entre otras cosas:
 * promoverlo a «validado», mostrar acontecimientos no sólidos, inventar ubicaciones o relaciones con
 * geometrías, citar fuentes inexistentes o con licencia restringida, y poner fechas en el hilo de Malvinas.
 */
export function validateEditorial(ed: EditorialData, atlas?: Pick<AtlasData, 'layers' | 'census'>): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  const sources = new Map(ed.sources.map((s) => [s.id, s]));
  const periodIds = new Set(ed.periods.map((p) => p.id));
  const eventIds = new Set(ed.events.map((e) => e.id));

  for (const [kind, records] of [['event', ed.events], ['period', ed.periods], ['thread', ed.threads]] as const) {
    for (const r of records) if (r.validation.status === 'not_applicable') {
      err('validation-not-applicable', `${kind}:${r.id}`, '«No aplicable» se reserva a ranuras cartográficas vacías, no a contenidos editoriales.');
    }
  }

  for (const s of ed.sources) {
    if (s.license.status === 'restricted') err('ed-license', `source:${s.id}`, 'Fuente con licencia restringida en el prototipo.');
    if (s.synthetic) err('ed-synthetic', `source:${s.id}`, 'Fuente sintética en datos publicables.');
  }
  for (const e of ed.events) {
    const w = `event:${e.id}`;
    if (e.validation.status === 'validated') err('ed-validated', w, 'Un acontecimiento editorial no puede figurar «validado» sin revisión humana registrada.');
    if (e.reviewStatus !== 'en_revision' || e.provisional !== true) err('ed-review', w, 'Debe estar rotulado como provisional y en revisión.');
    if (e.editorial?.estado !== 'solida') err('ed-estado', w, 'Solo se muestran acontecimientos con estado «sólido»; los condicionados quedan retenidos.');
    if (!periodIds.has(e.grandPeriodId)) err('ed-period', w, `Gran período inexistente: ${e.grandPeriodId}.`);
    else if (!ed.periods.find((p) => p.id === e.grandPeriodId)!.eventIds.includes(e.id)) err('ed-period', w, 'El gran período no lista el acontecimiento.');
    if (e.location.status === 'documented' && e.location.locationSourceIds.length === 0) err('ed-location', w, 'Ubicación documentada sin fuente de ubicación.');
    if (e.location.status === 'documented') err('ed-location', w, 'La investigación 4C no documenta ubicaciones: no se admite ninguna en este paquete.');
    for (const id of [...e.sourceIds, e.editorial.fuentePrincipal.sourceId, ...e.editorial.fuentes.map((f) => f.sourceId)]) {
      if (!sources.has(id)) err('ed-source', w, `Fuente inexistente: ${id}.`);
    }
    if (!e.editorial.fuentePrincipal.locator.trim()) err('ed-locator', w, 'Falta el localizador de la fuente principal.');
    if (e.actDate.year === null) err('ed-date', w, 'Falta el año del acto.');
    const r = e.cartographicRelation;
    if (r.status === 'documented') {
      const layer = atlas?.layers.find((l) => l.id === r.layerId);
      if (!layer || !sources.has(r.sourceId) || r.featureIds.length === 0 || !r.basis.trim()) {
        err('ed-relation', w, 'La relación con una geometría exige capa existente, unidades, fuente y fundamento.');
      }
    }
  }
  for (const p of ed.periods) {
    const w = `period:${p.id}`;
    if (p.validation.status === 'validated') err('ed-validated', w, 'Un período editorial no puede figurar «validado».');
    if (p.cartography.status !== 'sin_cartografia_verificada') err('ed-cartography', w, 'Ningún gran período tiene cartografía verificada en esta versión.');
    if (p.relato.status === 'borrador_en_revision' && (p.relato.texts.length === 0 || !p.relato.extractedFrom)) err('ed-relato', w, 'Un relato en borrador exige texto y su procedencia.');
    for (const id of p.eventIds) if (!eventIds.has(id)) err('ed-period-event', w, `Acontecimiento inexistente: ${id}.`);
    for (const id of p.sourceIds) if (!sources.has(id)) err('ed-source', w, `Fuente inexistente: ${id}.`);
    if (p.pending.length === 0) err('ed-pending', w, 'Cada período declara qué le falta.');
  }
  if (ed.excluded.conditioned.length === 0) err('ed-excluded', 'excluded', 'Debe registrar los acontecimientos condicionados retenidos.');
  for (const c of ed.excluded.conditioned) if (eventIds.has(c.id)) err('ed-excluded', `excluded:${c.id}`, 'Un acontecimiento condicionado no puede estar publicado como hecho.');
  for (const t of ed.threads) {
    const w = `thread:${t.id}`;
    if (t.status !== 'pendiente_de_fuentes') err('ed-thread', w, 'El hilo solo puede estar «pendiente de fuentes» mientras no haya fuentes verificadas.');
    if (t.validation.status === 'validated') err('ed-validated', w, 'Un hilo no puede figurar «validado».');
    for (const st of t.steps) {
      // El título nombra el TEMA propuesto (p. ej. «Guerra de 1982»); el contenido (qué se necesita) no puede afirmar fechas.
      if (/(^|\D)(1[5-9]|20)\d{2}(\D|$)/.test(st.needs)) err('ed-thread-date', `${w}:${st.id}`, 'Un paso sin fuentes verificadas no puede afirmar fechas.');
      if ('date' in st || 'actDate' in st) err('ed-thread-date', `${w}:${st.id}`, 'Un paso sin fuentes verificadas no puede llevar fecha.');
    }
  }
  return issues;
}

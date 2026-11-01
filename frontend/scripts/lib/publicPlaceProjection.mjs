/** Selección editorial explícita, todavía sujeta a aprobación por hash.
 * Copia solo registros existentes: no modifica coordenadas, fechas, fuentes ni estados.
 * Las hipótesis extensas permanecen íntegramente en el catálogo de revisión.
 */
export function publicPlaceProjection(original) {
  const { publicationSelection: selection, ...place } = original;
  if (!selection) return original;
  if (place.layer === 'indigena' || place.indigenous) throw new Error('No se admite esta selección para lugares indígenas');
  const select = (ids, records, label) => {
    if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) throw new Error(`Selección inválida de ${label}`);
    return ids.map(id => {
      const record = records.find(r => r.id === id);
      if (!record) throw new Error(`Registro inexistente: ${label}/${id}`);
      return record;
    });
  };
  const hypotheses = select(selection.hypotheses, place.hypotheses, 'hipótesis');
  if (hypotheses.some(h => (!(h.kind === 'region_aproximada' && h.status === 'documentada') && h.kind !== 'emplazamiento_desconocido') || h.coordinates !== undefined || h.uncertaintyMeters !== undefined)) throw new Error('La selección solo admite regiones documentadas y emplazamientos declarados desconocidos, sin coordenadas de hipótesis');
  const references = select(selection.references, place.references, 'referencias');
  if (references.some(r => r.kind !== 'referencia_contemporanea')) throw new Error('La selección solo admite referencias contemporáneas existentes');
  if (!selection.scope?.trim()) throw new Error('Falta el alcance de la selección pública');
  return { ...place, hypotheses, references, publicScope: selection.scope };
}

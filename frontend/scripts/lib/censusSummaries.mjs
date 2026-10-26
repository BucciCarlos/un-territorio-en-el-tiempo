/** Precondiciones de los borradores E7-P2. Puro: no lee ni escribe archivos. */
export function indexCensusSummaries(document, years, geometryHashes) {
  const problems = [];
  const byId = new Map();
  const rows = Array.isArray(document?.cortes) ? document.cortes : [];
  if (document?.schemaVersion !== 1 || !Array.isArray(document?.cortes)) problems.push('Resúmenes censales: esquema inválido');
  for (const s of rows) {
    if (!s || typeof s !== 'object') { problems.push('Resumen censal inválido'); continue; }
    if (!years.includes(s.year) || s.periodId !== `corte-${s.year}` || byId.has(s.periodId)) problems.push(`Resumen censal inesperado o repetido: ${s.periodId}`);
    if (typeof s.summary !== 'string' || !s.summary.trim() || s.summaryStatus !== 'drafted') problems.push(`${s.periodId}: se exige un resumen de borrador no vacío`);
    // Se conserva el estado declarado: el generador nunca convierte pending
    // en verified. Una ratificación futura sigue necesitando evidencia y ledger.
    if (!['pending', 'verified', 'restricted'].includes(s.license?.status) || !String(s.license?.name ?? '').trim()) problems.push(`${s.periodId}: licencia propia ausente o incompleta`);
    if (!geometryHashes.has(s.year) || s.geometrySha256 !== geometryHashes.get(s.year)) problems.push(`${s.periodId}: el resumen no corresponde a la geometría examinada`);
    byId.set(s.periodId, s);
  }
  if (byId.size !== years.length) problems.push('Resúmenes censales: se requieren los diez cortes examinados');
  if (problems.length) throw new Error('Los resúmenes no corresponden al paquete:\n' + problems.map(p => '  - ' + p).join('\n'));
  return byId;
}

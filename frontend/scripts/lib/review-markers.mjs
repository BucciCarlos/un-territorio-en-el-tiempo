/** Solo para la inspección de la vista de revisión. No interviene en la compuerta pública.
 * Una licencia NC declarada en una ficha de cita no es un recurso NC incorporado.
 * La excepción se limita a los términos de licencia de dos campos documentales:
 * no oculta marcadores en relatos, URLs, assets, geometrías ni otros campos.
 */
export function reviewMarkerText(rel, raw, layerSourceIds) {
  // Aclaración negativa («no se usan… IPUMS… INDEC 2022»): no es un recurso incorporado.
  let text = raw.replace(/no se usan los archivos (?:separados )?IPUMS ni la capa INDEC 2022 del paquete/i, '');
  if (rel === 'sources.json' && layerSourceIds instanceof Set) return citedSourcesText(text, layerSourceIds);
  if (rel !== 'narrative/eventos.json') return text;
  const doc = JSON.parse(text);
  for (const source of Object.values(doc.fuentes ?? {})) {
    if (!source?.title || !source.author || !/^https:\/\//.test(source.url ?? '')) continue;
    if (!/no se incorpora|sin reproducir|no se reproduce/i.test(source.licencia ?? '')) continue;
    for (const key of ['licencia', 'cautela']) {
      if (typeof source[key] === 'string') source[key] = source[key].replace(/(?:CC\s+)?BY-NC(?:-SA|-ND)?(?:\s+\d\.\d)?|NC-ND/gi, '[condiciones de la obra citada]');
    }
  }
  return JSON.stringify(doc);
}

/**
 * `sources.json`: la licencia NC/ND de una obra meramente CITADA no es un recurso NC incorporado.
 * Solo se neutraliza `license.name` y `license.url` de una fuente `bibliographic` con URL https, que
 * ninguna capa usa como insumo (`sourceIds` ni `candidateSourceIds`; sin ese conjunto no hay excepción) y cuyas
 * condiciones declaran que solo se cita y no se incorpora. Id, título, URL, notas, atribución y cualquier
 * otra fuente conservan sus marcadores.
 */
function citedSourcesText(text, layerSourceIds) {
  const doc = JSON.parse(text);
  if (!Array.isArray(doc)) return text;
  for (const source of doc) {
    const conditions = (source?.license?.conditions ?? []).join(' ');
    if (source?.kind !== 'bibliographic' || layerSourceIds.has(source.id) || !/^https:\/\//.test(source.url ?? '')) continue;
    if (source.license?.status === 'restricted' || !/solo se cita|exclusivamente bibliogr/i.test(conditions) || !/no se incorpora/i.test(conditions)) continue;
    if (typeof source.license.name === 'string') source.license.name = source.license.name.replace(/(?:CC\s+)?BY-NC(?:-SA|-ND)?(?:\s+\d\.\d(?:\s+AR)?)?|NC-ND/gi, '[condiciones de la obra citada]');
    if (typeof source.license.url === 'string') source.license.url = source.license.url.replace(/by-nc(?:-sa|-nd)?/gi, '[condiciones]');
  }
  return JSON.stringify(doc);
}

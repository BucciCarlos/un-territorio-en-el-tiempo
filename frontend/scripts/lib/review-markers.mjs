/** Solo para la inspección de la vista de revisión. No interviene en la compuerta pública.
 * Una licencia NC declarada en una ficha de cita no es un recurso NC incorporado.
 * La excepción se limita a los términos de licencia de dos campos documentales:
 * no oculta marcadores en relatos, URLs, assets, geometrías ni otros campos.
 */
export function reviewMarkerText(rel, raw) {
  let text = raw.replace(/no se usan los archivos IPUMS ni la capa INDEC 2022 del paquete/i, '');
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

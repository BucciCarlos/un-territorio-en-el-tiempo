/**
 * E18 · Textos de datos que la edición pública no debe mostrar tal cual.
 *
 * Algunos campos de datos (localizadores, derechos) arrastran marcas de la maquinaria de revisión: códigos de fase («6C candidato preservado»),
 * pistas de navegación interna («Ver fuentes y acontecimientos asociados») o valores de enumeración («organizacion_institucional_por_corroborar»).
 * En la edición pública la interfaz las omite; en la vista de revisión se muestran tal cual (son parte de lo que se revisa).
 * Los datos NO se editan acá: la corrección de fondo está en sus campos de origen (ver `research/e18/AGENTE-P.md`).
 * Solo se descartan segmentos con una marca interna inequívoca; un localizador con páginas o una advertencia histórica se conserva.
 */

/** Marca interna inequívoca dentro de un segmento de localizador. */
const INTERNAL_SEGMENT = /(?:^|[^\p{L}\d])[567][A-Z](?![\p{L}\d])|Ver fuentes y acontecimientos asociados|Candidato heredado|candidato preservado|^[a-z]+(?:_[a-z]+)+$/u;

/** Localizador listo para el lector público: sin segmentos internos. `null` si no queda nada. En revisión se devuelve igual. */
export function cleanLocator(locator: string, publicBuild: boolean = __BUILD_MODE__ === 'public'): string | null {
  if (!publicBuild) return locator;
  const keep = locator.split(/\s*;\s*|\s+·\s+/).filter((seg) => seg.trim() && !INTERNAL_SEGMENT.test(seg.trim()));
  return keep.length ? keep.join('; ') : null;
}

export function cleanLocators(locators: readonly string[], publicBuild: boolean = __BUILD_MODE__ === 'public'): string[] {
  return locators.map((l) => cleanLocator(l, publicBuild)).filter((l): l is string => !!l);
}

/** Frases de estado interno del campo «derechos» (el estado de la licencia de los textos del proyecto lo declara «Sobre este atlas»). */
const RIGHTS_INTERNAL = /\s*Licencia de publicaci[oó]n del proyecto pendiente\.?/i;

/** Derechos listos para el lector público: se omite la nota interna «Licencia de publicación del proyecto pendiente». `''` si no queda nada. */
export function cleanRights(rights: string, publicBuild: boolean = __BUILD_MODE__ === 'public'): string {
  return publicBuild ? rights.replace(RIGHTS_INTERNAL, '').trim() : rights;
}

/** Edición pública: compilación pública o contexto `public` (la vista de revisión es la única que muestra rótulos y textos de revisión). */
export const isPublicView = (review: boolean): boolean => __BUILD_MODE__ === 'public' || !review;

/** «Lectura» de una fuente: se omite en la edición pública si nombra una fase interna («registro 5H leido no nuevo cotejo»). */
export function cleanLectura(lectura: string | null | undefined, publicBuild: boolean = __BUILD_MODE__ === 'public'): string | null {
  if (!lectura) return null;
  return publicBuild && /(?:^|[^\p{L}\d])[567][A-Z](?![\p{L}\d])/u.test(lectura.replace(/_/g, ' ')) ? null : lectura;
}
